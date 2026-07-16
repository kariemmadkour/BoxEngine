# Paid / enterprise upgrade path

Reference for a future scale-up phase. Nothing here is implemented —
this documents how the *current* architecture (`config/sources.ts`,
`lib/engine/connectors/*`, `lib/schemas/source.ts`) extends without a
rewrite once real volume or licensing budget shows up.

## Raising the existing free-tier APIs to paid tiers

All 6 keyed API sources are already fully wired (schema, rate limiter,
refine pipeline) — going paid is a config change, not new code, for each:

| Source | Free tier (current config) | Paid tier | What changes |
|---|---|---|---|
| The Guardian | 500/day (see note below) | 5,000+/day (Developer), custom (Bespoke) | `rateLimitPerDay` in `config/sources.ts` |
| NYTimes | 500/day, 5/min | Enterprise tier raises both caps | `rateLimitPerDay` + `rateLimitPerMinute` |
| NewsAPI.org | 100/day, localhost-only, 24h-delayed | Business plan: real-time, production domains, higher volume | `rateLimitPerDay`; also drop the free tier's implicit dev-only restriction |
| GNews.io | 100/day | Paid plans scale by request volume | `rateLimitPerDay` |
| Currents API | ~20/day | Paid plans raise both rate and article recency | `rateLimitPerDay` |
| Mediastack | ~16/day (500/month) | Paid plans add HTTPS + higher volume | `rateLimitPerDay` |

The Guardian's configured cap (500/day) is already more conservative than
its published free Developer-tier limit (5,000/day) — worth correcting to
5,000 independent of any paid upgrade; see `docs/api-quotas.md`.

In every case, `lib/engine/rateLimiter.ts`'s `getDailyQuotaCap()` and
`shouldSkipForRateLimit()` already read `rateLimitPerDay`/
`rateLimitPerMinute` off the source config — raising a number in
`config/sources.ts` (and setting the corresponding `*_API_KEY` in
`.env.local`/deployment secrets) is the entire change. No connector code,
schema, or UI change needed.

## Adding enterprise-licensed wire services

Reuters Connect, Bloomberg Enterprise, AP News, and similar
enterprise-licensed feeds all fit the existing `SourceConfig` shape
(`lib/schemas/source.ts`) as a new `connectorType`. Two realistic
integration shapes, both already anticipated by the RSS/API split:

- **REST/webhook feeds** (most enterprise wire APIs): implement a new
  connector in `lib/engine/connectors/` matching the existing `Connector`
  interface (`fetch(source): Promise<RawArticle[]>`), same contract as
  today's RSS and keyed-API connectors. `resolveConnector()` in
  `lib/engine/connectors/index.ts` returns the shared RSS connector for
  `connectorType: "rss"`, or looks the source up by id in
  `API_CONNECTORS_BY_SOURCE_ID` for `connectorType: "api"` — a new
  enterprise connector registers in that same lookup table.
- **Push/webhook-delivered** (some enterprise feeds push rather than being
  polled): would need a new `/api/ingest/webhook` route that validates a
  signature/secret and calls the same `refineArticle()` → `storeArticle()`
  path `runSource()` already uses, bypassing the cron-poll cadence for that
  source. The REFINE and STORE steps don't care how a `RawArticle` arrived.

Licensing terms for wire services typically restrict redistribution,
require attribution formatting, and cap retention — none of that is
enforced by the current schema, so it'd need explicit fields
(`licenseTier`, `retentionDays`, `attributionRequired`) added to
`SourceConfig` and respected wherever articles are displayed or exported
(Live Intelligence, Reports).

## Claude API at scale

`lib/engine/refine.ts` already runs Claude calls at
`REFINE_CONCURRENCY = 5` per source per run — for materially higher article
volume, the two real levers are: (1) prompt-cache the system prompt (same
instructions every call — Claude API prompt caching would cut token cost
meaningfully at volume), and (2) raise `REFINE_CONCURRENCY` alongside a
real Anthropic usage tier increase, since the current 5-way concurrency was
sized for the free-tier RSS volume, not enterprise wire-service throughput.
