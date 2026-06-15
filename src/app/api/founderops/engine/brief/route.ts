/**
 * POST /api/founderops/engine/brief
 *
 * Generates a daily morning brief for the founder.
 *
 * Body: { instanceId?: string }
 * Returns: { success: boolean, brief: string }
 */

import { generateDailyBrief } from "../../../../../founderops/engine/prompts/daily-brief.js";

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await parseRequestBody(request);
    const instanceId = body.instanceId;

    if (!instanceId) {
      return jsonResponse(
        { error: "instanceId is required." },
        400
      );
    }

    const brief = await generateDailyBrief(instanceId);

    return jsonResponse({
      success: true,
      brief,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[API] /engine/brief error:", error);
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

async function parseRequestBody(request: Request): Promise<{ instanceId?: string }> {
  try {
    return (await request.json()) as { instanceId?: string };
  } catch {
    return {};
  }
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
