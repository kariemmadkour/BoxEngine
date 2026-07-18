import { NextResponse } from "next/server";
import { z } from "zod";

import { logDiscoverEvent } from "@/lib/discover/discover-log";
import { rewriteStory } from "@/lib/discover/rewrite-story";
import { RankedStorySchema } from "@/lib/schemas/discover";

const RewriteRequestSchema = z.object({ story: RankedStorySchema });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = RewriteRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  try {
    const rewrite = await rewriteStory(parsed.data.story);
    await logDiscoverEvent({ type: "rewrite_success" });
    return NextResponse.json(rewrite);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await logDiscoverEvent({ type: "rewrite_failure", error: message });
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
