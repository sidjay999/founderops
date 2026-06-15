/**
 * Environment configuration stub.
 *
 * In the main FounderOps codebase, this is replaced by the real env module
 * (e.g., using t3-env or similar). For standalone development, we read
 * directly from process.env with typed defaults.
 *
 * When merging: DELETE this file, update imports to point at the real env module.
 */

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  /** NVIDIA NIM / LLM endpoint URL */
  NIM_API_URL: requireEnv("NIM_API_URL", "http://localhost:8000/v1"),

  /** API key for the LLM endpoint */
  NIM_API_KEY: requireEnv("NIM_API_KEY", "stub-key"),

  /** PostgreSQL connection string */
  DATABASE_URL: requireEnv("DATABASE_URL", "postgresql://localhost:5432/founderops"),

  /** Composio API key for tool integrations */
  COMPOSIO_API_KEY: requireEnv("COMPOSIO_API_KEY", "stub-composio-key"),

  /** Current Node environment */
  NODE_ENV: requireEnv("NODE_ENV", "development"),
} as const;
