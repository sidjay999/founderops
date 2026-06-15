/**
 * Engine Index — re-exports all public APIs
 *
 * Single import point for the rest of the codebase:
 *   import { runIngestionCycle, generateDailyBrief, ... } from "./founderops/engine"
 */

// Core types
export type {
  RawEvent,
  ExtractedRecord,
  ExtractedDecision,
  ExtractedCommitment,
  ExtractedBlocker,
  ExtractedMetric,
  SourceName,
  MemoryType,
  IngestionResult,
  SourceAdapter,
  AdapterRegistration,
  MemoryDetails,
  DecisionDetails,
  CommitmentDetails,
  BlockerDetails,
  MetricDetails,
  EngineLogger,
} from "./types.js";

export { logger } from "./types.js";

// Module 1: Ingestion
export { ingestAll, getRegisteredSources, isSourceEnabled } from "./ingest/index.js";
export { ingestGmail } from "./ingest/gmail.js";
export { ingestSlack } from "./ingest/slack.js";
export { ingestNotion } from "./ingest/notion.js";
export { ingestCalendar } from "./ingest/calendar.js";
export { ingestStripe } from "./ingest/stripe.js";

// Module 2: Signal Filter
export { filterSignals } from "./signal-filter.js";

// Module 3: Extractor
export { extractFromEvent } from "./extractor.js";

// Module 4: Linker
export { linkRecords } from "./linker.js";

// Module 5: Prompt Engine
export { generateDailyBrief } from "./prompts/daily-brief.js";
export { generateWeeklyReview } from "./prompts/weekly-review.js";
export { recoverDecision } from "./prompts/decision-recovery.js";

// Module 6: Orchestrator
export { runIngestionCycle } from "./orchestrator.js";

// Module 8: Scheduler
export {
  DAILY_BRIEF_CRON,
  HOURLY_INGEST_CRON,
  WEEKLY_REVIEW_CRON,
  ENGINE_SCHEDULES,
} from "./scheduler.js";
export type { ScheduleEntry } from "./scheduler.js";
