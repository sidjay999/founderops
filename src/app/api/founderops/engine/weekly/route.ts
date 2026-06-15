/**
 * POST /api/founderops/engine/weekly
 *
 * Generates a weekly review for the founder.
 *
 * Body: { instanceId?: string }
 * Returns: { success: boolean, review: string }
 */

import { generateWeeklyReview } from "../../../../../founderops/engine/prompts/weekly-review.js";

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

    const review = await generateWeeklyReview(instanceId);

    return jsonResponse({
      success: true,
      review,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[API] /engine/weekly error:", error);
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
