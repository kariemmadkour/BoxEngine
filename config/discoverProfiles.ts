import type { SearchProfile } from "@/lib/schemas/discover";

/** Default seed for the `discoverProfiles` Firestore collection — only used
 * the first time that collection is empty (see lib/discover/profiles-store.ts).
 * After that, profiles live in Firestore and can be edited/added there
 * without a redeploy. */
export const DEFAULT_SEARCH_PROFILES: SearchProfile[] = [
  {
    id: "global",
    label: "Global",
    searchFocus: "Major international headlines",
    categories: ["World", "Politics", "Business", "Technology"],
  },
  {
    id: "egypt",
    label: "Egypt",
    searchFocus: "Politics, economy, local news, sports, culture",
    categories: ["Politics", "Economy", "Local News", "Sports", "Culture"],
    countryCode: "eg",
  },
  {
    id: "usa",
    label: "USA",
    searchFocus: "Politics, business, technology, markets, sports",
    categories: ["Politics", "Business", "Technology", "Markets", "Sports"],
    countryCode: "us",
  },
  {
    id: "uk",
    label: "UK",
    searchFocus: "Politics, economy, technology, health",
    categories: ["Politics", "Economy", "Technology", "Health"],
    countryCode: "gb",
  },
  {
    id: "uae",
    label: "UAE",
    searchFocus: "Economy, government, tourism, finance",
    categories: ["Economy", "Government", "Tourism", "Finance"],
    countryCode: "ae",
  },
  {
    id: "saudi-arabia",
    label: "Saudi Arabia",
    searchFocus: "Government, Vision 2030, energy, business",
    categories: ["Government", "Vision 2030", "Energy", "Business"],
    countryCode: "sa",
  },
  {
    id: "europe",
    label: "Europe",
    searchFocus: "EU policy, economy, technology",
    categories: ["EU Policy", "Economy", "Technology"],
    region: "Europe",
  },
  {
    id: "asia",
    label: "Asia",
    searchFocus: "Economy, geopolitics, technology",
    categories: ["Economy", "Geopolitics", "Technology"],
    region: "Asia",
  },
  {
    id: "africa",
    label: "Africa",
    searchFocus: "Economy, politics, development",
    categories: ["Economy", "Politics", "Development"],
    region: "Africa",
  },
];

/** Fixed classification hints for Mode 2 (Keyword Search), on top of
 * whichever country profile is selected — a keyword search for "Tesla" in
 * the US should still get Politics/Sports hints from the USA profile, but
 * these make sure Ollama also considers the keyword-specific angles the
 * spec calls out. */
export const KEYWORD_SEARCH_FOCUS_CATEGORIES = [
  "Breaking News",
  "Announcements",
  "Financial News",
  "Technology",
  "Market Impact",
  "Government Actions",
  "Legal Cases",
  "Product Releases",
  "Executive Statements",
];
