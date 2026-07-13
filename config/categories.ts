export type CategoryId =
  | "world"
  | "politics"
  | "business"
  | "technology"
  | "markets"
  | "sports"
  | "science"
  | "health"
  | "entertainment"
  | "other";

export interface CategoryDef {
  id: CategoryId;
  label: string;
  /** Tailwind color token name, maps to --category-{id} in globals.css */
  token: string;
}

export const CATEGORIES: CategoryDef[] = [
  { id: "world", label: "World", token: "category-world" },
  { id: "politics", label: "Politics", token: "category-politics" },
  { id: "business", label: "Business", token: "category-business" },
  { id: "technology", label: "Technology", token: "category-technology" },
  { id: "markets", label: "Markets", token: "category-markets" },
  { id: "sports", label: "Sports", token: "category-sports" },
  { id: "science", label: "Science", token: "category-science" },
  { id: "health", label: "Health", token: "category-health" },
  {
    id: "entertainment",
    label: "Entertainment",
    token: "category-entertainment",
  },
  { id: "other", label: "Other", token: "category-other" },
];

export function getCategory(id: CategoryId): CategoryDef {
  const found = CATEGORIES.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown category: ${id}`);
  return found;
}

/** The engine (Phase 1) stores Claude's Title-Case label, not the lowercase id. */
export function getCategoryIdByLabel(label: string): CategoryId {
  const found = CATEGORIES.find((c) => c.label === label);
  return found?.id ?? "other";
}
