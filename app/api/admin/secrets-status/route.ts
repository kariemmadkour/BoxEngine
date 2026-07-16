import { NextResponse } from "next/server";

/** Server-only secret names the Administration console checks presence for.
 * Never returns values — only whether each is set in the running process. */
const SECRET_KEYS = [
  "FIREBASE_ADMIN_PROJECT_ID",
  "FIREBASE_ADMIN_CLIENT_EMAIL",
  "FIREBASE_ADMIN_PRIVATE_KEY",
  "ANTHROPIC_API_KEY",
  "NEWSAPI_KEY",
  "GNEWS_API_KEY",
  "NYTIMES_API_KEY",
  "GUARDIAN_API_KEY",
  "CURRENTS_API_KEY",
  "MEDIASTACK_API_KEY",
  "CRON_SECRET",
  "NEXT_PUBLIC_MAPBOX_TOKEN",
] as const;

export async function GET() {
  const status = Object.fromEntries(
    SECRET_KEYS.map((key) => [key, Boolean(process.env[key]?.trim())]),
  );
  return NextResponse.json({ status });
}
