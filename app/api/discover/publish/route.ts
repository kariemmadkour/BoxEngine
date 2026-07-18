import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth/require-admin";
import { adminDb } from "@/lib/firebase/admin";
import { DiscoverPanelSchema, RankedStorySchema, RewriteResponseSchema } from "@/lib/schemas/discover";

const PublishRequestSchema = z.object({
  story: RankedStorySchema,
  rewrite: RewriteResponseSchema,
  panel: DiscoverPanelSchema.optional(),
});

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = PublishRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { story, rewrite, panel } = parsed.data;
  const id = randomUUID();
  const now = new Date().toISOString();

  const doc = {
    id,
    title: rewrite.title,
    body: rewrite.body,
    sourceUrl: rewrite.source_url,
    sourceName: story.source,
    panel: panel ?? story.panel,
    category: story.category,
    country: story.country,
    importanceScore: story.importance_score,
    breaking: story.breaking,
    originalPublishedAt: story.published_at,
    publishedAt: now,
    publishedBy: admin.email ?? admin.uid,
  };

  await adminDb.collection("published_stories").doc(id).set(doc);
  return NextResponse.json(doc);
}
