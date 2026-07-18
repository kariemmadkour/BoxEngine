/** Reads an API key env var without throwing — lets a provider's
 * `isConfigured()` check presence cleanly so the orchestrator can skip it
 * instead of surfacing a "missing key" error on every request. */
export function getEnvKey(envVar: string): string | null {
  const value = process.env[envVar];
  return value && value.trim().length > 0 ? value : null;
}

export function requireEnvKey(envVar: string, providerLabel: string): string {
  const value = getEnvKey(envVar);
  if (!value) {
    throw new Error(`${providerLabel} called without ${envVar} configured`);
  }
  return value;
}
