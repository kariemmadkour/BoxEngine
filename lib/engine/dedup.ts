import { adminDb } from "@/lib/firebase/admin";
import { computeArticleId } from "@/lib/engine/articleId";
import type { RawArticle } from "@/lib/engine/types";

/** GREP step: checks Firestore before any Claude call is spent on this article. */
export async function isDuplicate(raw: RawArticle): Promise<boolean> {
  const id = computeArticleId(raw);
  const snap = await adminDb.collection("articles").doc(id).get();
  return snap.exists;
}
