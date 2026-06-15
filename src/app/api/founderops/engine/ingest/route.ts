/**
 * POST /api/founderops/engine/ingest
 *
 * Triggers a full ingestion cycle: fetch → filter → extract → link.
 * This is the endpoint that TrustClaw's scheduler hits hourly.
 *
 * Body: { instanceId?: string }
 * Returns: IngestionResult stats JSON
 */

import { runIngestionCycle } from "../../../../../founderops/engine/orchestrator.js";

// ── Next.js 15 App Router handler ────────────────────────────────

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await parseRequestBody(request);
    const instanceId = resolveInstanceId(body);

    if (!instanceId) {
      return jsonResponse(
        { error: "instanceId is required. Provide it in the request body or via session." },
        400
      );
    }

    const result = await runIngestionCycle(instanceId);

    return jsonResponse({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("[API] /engine/ingest error:", error);
    return jsonResponse(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      500
    );
  }
}

// ── Helpers ──────────────────────────────────────────────────────

interface IngestRequestBody {
  instanceId?: string;
}

async function parseRequestBody(request: Request): Promise<IngestRequestBody> {
  try {
    return (await request.json()) as IngestRequestBody;
  } catch {
    return {};
  }
}

/**
 * Resolve the instanceId from the request body.
 *
 * In the main codebase, this should also check the authenticated session
 * and fall back to the session user's instanceId if not provided in body.
 *
 * TODO: Wire into real auth/session middleware on merge.
 */
function resolveInstanceId(body: IngestRequestBody): string | null {
  return body.instanceId ?? null;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
