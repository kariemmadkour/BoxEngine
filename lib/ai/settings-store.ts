import { adminDb } from "@/lib/firebase/admin";
import { aiEnvDefaults } from "@/lib/ai/env-defaults";
import { AiSettingsSchema, type AiSettings, type AiSettingsInput } from "@/lib/schemas/ai-settings";

const SETTINGS_DOC = adminDb.collection("settings").doc("ai");

function envDefaultSettings(): AiSettings {
  return {
    aiEnabled: aiEnvDefaults.aiEnabled,
    provider: aiEnvDefaults.provider,
    ollamaModel: aiEnvDefaults.ollamaModel,
    updatedAt: new Date(0).toISOString(),
    updatedBy: null,
  };
}

/** Live settings, server-only (Admin SDK). Falls back to env var defaults
 * the first time nobody has ever saved a setting from the Administration
 * console -- so a fresh deployment behaves exactly like the env vars say
 * until an admin actually changes something. */
export async function getAiSettings(): Promise<AiSettings> {
  const snap = await SETTINGS_DOC.get();
  if (snap.exists) {
    const parsed = AiSettingsSchema.safeParse(snap.data());
    if (parsed.success) return parsed.data;
  }
  return envDefaultSettings();
}

export async function setAiSettings(input: AiSettingsInput, updatedBy: string): Promise<AiSettings> {
  const value: AiSettings = {
    ...input,
    updatedAt: new Date().toISOString(),
    updatedBy,
  };
  await SETTINGS_DOC.set(value);
  return value;
}
