/**
 * Gmail ingestion adapter.
 *
 * Fetches recent emails via the Composio GMAIL_FETCH_EMAILS tool,
 * deduplicates against existing records, and normalizes into RawEvents.
 */

import { db } from "../../../server/clients/db.js";
import { callTool } from "../../../server/clients/ai.js";
import type { RawEvent } from "../types.js";
import { logger } from "../types.js";

/** Shape we expect back from the Composio Gmail tool (adapt as needed) */
interface GmailEmailResponse {
  emails?: Array<{
    id?: string;
    messageId?: string;
    from?: string;
    sender?: string;
    subject?: string;
    snippet?: string;
    body?: string;
    date?: string;
    internalDate?: string;
    labelIds?: string[];
    threadId?: string;
  }>;
  [key: string]: unknown;
}

/** Max emails to fetch per ingestion cycle */
const FETCH_LIMIT = 20;

/**
 * Ingest recent Gmail emails for the given instance.
 *
 * 1. Calls GMAIL_FETCH_EMAILS to fetch latest emails
 * 2. Checks each against the DB to skip already-processed messages
 * 3. Returns normalized RawEvent array
 */
export async function ingestGmail(instanceId: string): Promise<RawEvent[]> {
  logger.info("Gmail adapter: starting ingestion", { instanceId });

  const response = (await callTool("GMAIL_FETCH_EMAILS", {
    max_results: FETCH_LIMIT,
    label_ids: ["INBOX"],
  })) as GmailEmailResponse;

  const emails = response?.emails ?? [];

  if (emails.length === 0) {
    logger.info("Gmail adapter: no emails returned");
    return [];
  }

  const events: RawEvent[] = [];

  for (const email of emails) {
    const messageId = email.messageId ?? email.id;
    if (!messageId) continue;

    // Dedup: skip if we've already ingested this message
    const existing = await db.founderMemory.findFirst({
      where: { instanceId, messageId },
    });

    if (existing) {
      continue;
    }

    const author = email.from ?? email.sender ?? "Unknown";
    const subject = email.subject ?? "(no subject)";
    const body = email.body ?? email.snippet ?? "";
    const contentPreview = body.length > 1000 ? body.slice(0, 1000) : body;

    const occurredAt = parseDate(email.date ?? email.internalDate);

    events.push({
      id: messageId,
      source: "Gmail",
      author,
      content: `${subject}\n\n${contentPreview}`.trim(),
      occurredAt,
      linkToSource: `https://mail.google.com/mail/#inbox/${email.threadId ?? messageId}`,
      rawContent: body,
      metadata: {
        subject,
        labels: email.labelIds,
        threadId: email.threadId,
      },
    });
  }

  logger.info(`Gmail adapter: ${events.length} new events from ${emails.length} emails`);
  return events;
}

/** Parse a date string with fallback to current time */
function parseDate(dateStr: string | undefined): Date {
  if (!dateStr) return new Date();
  const parsed = new Date(dateStr);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}
