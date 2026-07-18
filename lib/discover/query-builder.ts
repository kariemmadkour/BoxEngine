import { KEYWORD_SEARCH_FOCUS_CATEGORIES } from "@/config/discoverProfiles";
import { getSearchProfiles, resolveProfile } from "@/lib/discover/profiles-store";
import type { DiscoverQuery } from "@/lib/discover/providers/types";

const SINCE_HOURS = 24;

export interface BuildQueryInput {
  mode: "country" | "keyword";
  countryCode: string;
  countryName: string;
  region?: string;
  /** Required for mode "keyword", ignored for mode "country". */
  keyword?: string;
}

/** Mode 1 (Country Feed) uses the resolved profile's categories as-is. Mode
 * 2 (Keyword Search) layers the fixed keyword-search focus categories on
 * top, so a search still gets the country's own context (e.g. USA's
 * Politics/Sports) plus the announcement/legal/market angles the spec
 * calls out for keyword mode specifically. */
export async function buildDiscoverQuery(input: BuildQueryInput): Promise<DiscoverQuery> {
  const profiles = await getSearchProfiles();
  const profile = resolveProfile(profiles, input.countryCode, input.region);

  const categories =
    input.mode === "keyword"
      ? Array.from(new Set([...KEYWORD_SEARCH_FOCUS_CATEGORIES, ...profile.categories]))
      : profile.categories;

  return {
    mode: input.mode,
    countryCode: input.countryCode,
    countryName: input.countryName,
    keyword: input.mode === "keyword" ? input.keyword?.trim() : undefined,
    profileId: profile.id,
    categories,
    sinceHours: SINCE_HOURS,
  };
}
