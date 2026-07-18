import { DEFAULT_SEARCH_PROFILES } from "@/config/discoverProfiles";
import { adminDb } from "@/lib/firebase/admin";
import { SearchProfileSchema, type SearchProfile } from "@/lib/schemas/discover";

const COLLECTION = "discoverProfiles";

async function seedDefaults(): Promise<void> {
  const batch = adminDb.batch();
  for (const profile of DEFAULT_SEARCH_PROFILES) {
    batch.set(adminDb.collection(COLLECTION).doc(profile.id), profile);
  }
  await batch.commit();
}

/** Firestore-backed so profiles can be added/edited without a redeploy —
 * lazily seeds the collection with the built-in defaults the first time
 * it's empty, then always reads from Firestore after that. */
export async function getSearchProfiles(): Promise<SearchProfile[]> {
  const snap = await adminDb.collection(COLLECTION).get();
  if (snap.empty) {
    await seedDefaults();
    return DEFAULT_SEARCH_PROFILES;
  }

  return snap.docs
    .map((doc) => SearchProfileSchema.safeParse(doc.data()))
    .filter((result) => result.success)
    .map((result) => result.data);
}

/** Resolution order: exact country match, then region match, then the
 * "global" profile as the ultimate fallback — so any of the ~190 countries
 * in the app's country list gets a sensible profile even without its own
 * dedicated preset. */
export function resolveProfile(
  profiles: SearchProfile[],
  countryCode: string,
  region: string | undefined,
): SearchProfile {
  const byCountry = profiles.find(
    (p) => p.countryCode?.toLowerCase() === countryCode.toLowerCase(),
  );
  if (byCountry) return byCountry;

  const byRegion = region && profiles.find((p) => p.region === region);
  if (byRegion) return byRegion;

  const global = profiles.find((p) => p.id === "global");
  if (global) return global;

  return DEFAULT_SEARCH_PROFILES[0];
}
