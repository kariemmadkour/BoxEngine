# Ingestion pipeline

Source → normalize → dedupe → Claude refine → Firestore → UI. Everything
below is the real, currently-running pipeline (`lib/engine/*`), not a
target design — it's been live since Phase 1.

```
 ┌─────────────────────┐
 │  Vercel Cron         │  */5 * * * * → POST /api/engine/run
 │  (vercel.json)       │  (or a manual POST with {sourceIds, force})
 └──────────┬───────────┘
            │
 ┌──────────▼───────────┐
 │  runEngine()          │  lib/engine/runEngine.ts
 │  fan-out over sources │  config/sources.ts: 13 RSS + 6 keyed-API sources
 └──────────┬───────────┘
            │  per source, in parallel
 ┌──────────▼───────────┐
 │  rate limiter check   │  lib/engine/rateLimiter.ts
 │  (skip unless force)  │  minIntervalMinutes (RSS: 12min) / rateLimitPerDay (APIs)
 └──────────┬───────────┘
            │
 ┌──────────▼───────────┐
 │  SURF                 │  lib/engine/connectors/*
 │  connector.fetch()    │  RSS (rss-parser) or keyed REST API →
 │                       │  normalizes into RawArticle{title,link,
 │                       │  publishedAt,rawSummary,sourceId}
 └──────────┬───────────┘
            │
 ┌──────────▼───────────┐
 │  GREP                 │  lib/engine/dedup.ts + articleId.ts
 │  dedupe                │  computeArticleId() hashes title+link → stable
 │                       │  id; isDuplicate() checks Firestore for that id
 │                       │  (plus an in-run Set guard for same-fetch repeats)
 └──────────┬───────────┘
            │  new articles only
 ┌──────────▼───────────┐
 │  REFINE                │  lib/engine/refine.ts
 │  Claude call           │  claude-sonnet-5, exact system/user prompt from
 │                       │  Phase 1, temperature omitted (this model rejects
 │                       │  it — a live 400 during Phase 1 confirmed this).
 │                       │  Retry once on failure; fall back to source
 │                       │  defaults (country/language/category) for fields
 │                       │  Claude didn't return; reject if still incomplete
 │                       │  after fallback (RejectReason: claude_call_failed_
 │                       │  twice | invalid_after_fallback | empty_content)
 └──────────┬───────────┘
            │  validated ClaudeExtraction
 ┌──────────▼───────────┐
 │  STORE                 │  lib/engine/store.ts
 │  storeArticle()        │  ArticleSchema.parse() (zod) → adminDb
 │                       │  .collection("articles").doc(id).set()
 │  updateSourceRunState()│  writes lastSyncAt/lastError/quotaUsedToday/
 │                       │  errorsToday/dailyQuotaCap onto the source's doc
 │  persistRunLog()       │  writes the whole run's SourceRunLog[] + totals
 │                       │  to `runs` (admin-claim-gated read), pruned to
 │                       │  the most recent 50 runs
 └──────────┬───────────┘
            │  Firestore: articles / sources / runs
 ┌──────────▼───────────┐
 │  UI                    │  lib/hooks/use-articles.ts, use-sources.ts,
 │  client SDK reads      │  use-analytics.ts, use-admin-logs.ts (React
 │                       │  Query, subject to firestore.rules)
 └───────────────────────┘
```

## Key real-world details

- **RawArticle → Article schema boundary.** `ClaudeExtractionSchema` (the
  fields Claude fills in) is separate from `ArticleSchema` (the full stored
  document) precisely because a first-pass Claude response can be partial —
  `refine.ts` fills gaps from source defaults before the strict
  `ArticleSchema.parse()` that actually gates what reaches Firestore.
- **CategoryId vs. CategoryLabel.** Claude returns a Title-Case label (e.g.
  `"Technology"`) matching `config/categories.ts`'s `CATEGORIES[].label`;
  the UI's `FilterState` and `CategoryBadge` use the lowercase `CategoryId`
  (`"technology"`). Every Firestore query and every render boundary
  translates explicitly (`getCategory(id).label` one way,
  `getCategoryIdByLabel(label)` the other) — this was a real bug (0 results
  for "Technology" filter despite 45 matching real documents) until it was
  fixed in Phase 4's `use-articles.ts`.
- **Daily quota reset.** `quotaUsedToday` / `errorsToday` on each source
  doc compare a stored `quotaResetDate` against `todayKey()` (UTC
  `YYYY-MM-DD`) and reset to 1 on a new day rather than accumulating
  forever — both `store.ts`'s `updateSourceRunState` and the rate limiter's
  `getDailyQuotaCap` rely on this.
- **RSS-only, for now.** All 13 RSS sources are live and writing real
  articles. The 6 keyed API sources (Guardian, NYTimes, NewsAPI, GNews,
  Currents, Mediastack) are fully wired end-to-end but unconfigured — no
  API keys are set, so each shows a real `Missing <VAR>_API_KEY` error on
  its source doc rather than being silently skipped. See
  [`docs/api-quotas.md`](api-quotas.md) for the real quota numbers and
  [`docs/enterprise-upgrade-path.md`](enterprise-upgrade-path.md) for how
  to raise them.
- **Claude billing is a real, separate failure mode.** The REFINE step's
  retry/fallback/reject logic handles *malformed* Claude responses; it
  doesn't and can't paper over the underlying API call failing outright
  (e.g. an exhausted credit balance) — in that case every article from that
  run gets rejected with `claude_call_failed_twice`, which is real,
  visible, honest signal in the run log and Connectors page rather than a
  silent gap.
