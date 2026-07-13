import type { SourceConfig } from "@/lib/schemas/source";

export function requireApiKey(source: SourceConfig): string {
  const envVar = source.apiKeyEnvVar;
  if (!envVar) {
    throw new Error(`API source ${source.id} has no apiKeyEnvVar configured`);
  }
  const key = process.env[envVar];
  if (!key) {
    throw new Error(
      `Missing ${envVar} — set it in .env.local to enable ${source.name}`,
    );
  }
  return key;
}
