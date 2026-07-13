import { NextResponse } from "next/server";

import { adminDb } from "@/lib/firebase/admin";
import { ALL_SOURCES } from "@/config/sources";

/** Idempotent upsert of config/sources.ts into the `sources` Firestore collection. */
export async function POST() {
  const batch = adminDb.batch();

  for (const source of ALL_SOURCES) {
    const ref = adminDb.collection("sources").doc(source.id);
    // merge: true so re-seeding after config changes never clobbers lastSyncAt/lastError
    // already written by real engine runs.
    batch.set(ref, source, { merge: true });
  }

  await batch.commit();

  return NextResponse.json({ seeded: ALL_SOURCES.map((s) => s.id) });
}
