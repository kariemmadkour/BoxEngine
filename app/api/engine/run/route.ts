import { NextResponse } from "next/server";

import { runEngine } from "@/lib/engine/runEngine";

/** Vercel Cron hits this on schedule (see vercel.json); each source's own
 * rate limiter decides whether it's actually due, so an over-eager cron
 * interval can't burn through a source's daily quota. */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
  }
  return runAndRespond({});
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const sourceIds: string[] | undefined = Array.isArray(body.sourceIds)
    ? body.sourceIds
    : undefined;
  const force: boolean = body.force === true;

  return runAndRespond({ sourceIds, force });
}

async function runAndRespond(options: {
  sourceIds?: string[];
  force?: boolean;
}) {
  const log = await runEngine(options);

  console.log(
    `[box-engine] run ${log.startedAt} -> ${log.finishedAt} (${log.durationMs}ms)`,
  );
  console.log(`[box-engine] totals:`, log.totals);
  for (const s of log.sources) {
    const status = s.skippedRateLimit
      ? "skipped (rate limit)"
      : s.error
        ? `error: ${s.error}`
        : "ok";
    console.log(
      `[box-engine]   ${s.sourceId}: fetched=${s.fetched} dup=${s.duplicatesSkipped} ` +
        `claude=${s.claudeCallsMade}/${s.claudeCallsSucceeded}ok/${s.claudeCallsFailed}fail ` +
        `written=${s.articlesWritten} rejected=${s.articlesRejected.length} [${status}]`,
    );
  }

  return NextResponse.json(log);
}
