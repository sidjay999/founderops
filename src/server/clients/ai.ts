/**
 * AI / LLM client stub.
 *
 * In the main FounderOps codebase, this wraps the NVIDIA NIM agent client
 * and Composio tool-calling interface. For standalone development, we provide
 * the same export signatures so the engine code compiles.
 *
 * When merging: DELETE this file, update imports to point at the real ai client.
 */

import { env } from "../../env.js";

/** Response shape from the LLM endpoint */
export interface LLMResponse {
  content: string;
  model?: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

/**
 * Call the LLM with a system prompt and user message.
 * Returns the raw text response from the model.
 */
export async function callLLM(
  systemPrompt: string,
  userPrompt: string,
  options?: {
    temperature?: number;
    maxTokens?: number;
    jsonMode?: boolean;
  }
): Promise<string> {
  const url = `${env.NIM_API_URL}/chat/completions`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.NIM_API_KEY}`,
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: options?.temperature ?? 0.1,
        max_tokens: options?.maxTokens ?? 4096,
        ...(options?.jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[AI] LLM call failed (${response.status}):`, errorText);
      return "[]"; // safe fallback for JSON-expecting callers
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    return data.choices?.[0]?.message?.content ?? "[]";
  } catch (error) {
    console.error("[AI] LLM call error:", error);
    return "[]";
  }
}

/**
 * Call a Composio/TrustClaw tool by name.
 * The exact invocation pattern will match whatever the main codebase's
 * agent client uses (e.g., NIM function-calling or direct Composio API).
 */
export async function callTool(
  toolName: string,
  args: Record<string, unknown>
): Promise<unknown> {
  console.log(`[AI STUB] callTool("${toolName}") →`, JSON.stringify(args));

  // In production, this would:
  // 1. Call the NIM agent with the tool_name + args as a function call
  // 2. Or call the Composio API directly: POST /api/v1/actions/{toolName}/execute
  //
  // For standalone dev, return empty data so adapters get exercised.

  const emptyResponses: Record<string, unknown> = {
    GMAIL_FETCH_EMAILS: { emails: [] },
    SLACK_LIST_MESSAGES: { messages: [] },
    SLACK_FETCH_MESSAGES: { messages: [] },
    NOTION_SEARCH_PAGES: { results: [] },
    NOTION_GET_PAGE_CONTENT: { blocks: [] },
    GOOGLECALENDAR_FIND_EVENT: { events: [] },
    STRIPE_LIST_EVENTS: { events: [] },
  };

  return emptyResponses[toolName] ?? {};
}

/**
 * Generate an embedding vector for a given text.
 * Used by the record linker for semantic similarity.
 *
 * Stubbed to return a zero vector — when pgvector is wired up,
 * this should call the embedding endpoint.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  console.log(`[AI STUB] generateEmbedding for ${text.slice(0, 50)}...`);
  // Return 1536-dim zero vector (matches common embedding model dimensions)
  return new Array(1536).fill(0) as number[];
}
