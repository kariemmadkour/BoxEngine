import { NextResponse } from "next/server";

import { aiEnvDefaults } from "@/lib/ai/env-defaults";
import { getAiSettings, setAiSettings } from "@/lib/ai/settings-store";
import { requireAdmin } from "@/lib/auth/require-admin";
import { AiSettingsInputSchema } from "@/lib/schemas/ai-settings";

export async function GET() {
  const settings = await getAiSettings();
  return NextResponse.json({
    ...settings,
    // Whether the deploy-time safety flag is actually set -- the console
    // needs this to warn an admin before they pick "claude" as the
    // provider and then have ingestion runs fail.
    claudeEnabledEnv: aiEnvDefaults.claudeEnabled,
    anthropicKeyConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
  });
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = AiSettingsInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const updated = await setAiSettings(parsed.data, admin.email ?? admin.uid);
  return NextResponse.json(updated);
}
