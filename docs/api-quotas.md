# API quota usage

Snapshot as of 2026-07-14, after the Phase 4 live-ingestion run. Source of truth
is the `sources` Firestore collection (`quotaUsedToday`, `dailyQuotaCap`,
`lastError`, `errorsToday`) — this file is a point-in-time summary, not a live
dashboard; check the [Connectors page](/connectors) for current state.

## RSS sources (13) — keyless, self-throttled

No API key or published quota; the engine throttles itself via
`minIntervalMinutes` (12 min/source), which implies a daily cap of
`floor(1440 / 12) = 120` requests/source/day (`getDailyQuotaCap` in
[`lib/engine/rateLimiter.ts`](../lib/engine/rateLimiter.ts)).

| Source | Real articles stored | Notes |
|---|---|---|
| Reuters | 60 | Native RSS discontinued (2020) — sourced via Google News RSS scoped to `site:reuters.com` |
| BBC News | 47 | |
| Al Jazeera English | 25 | Hit a transient `ETIMEDOUT` this session |
| France24 | 32 | |
| DW | 59 | |
| CNBC | 38 | |
| TechCrunch | 26 | |
| The Verge | 11 | |
| Ars Technica | 23 | |
| ESPN | 38 | Hit a transient `Unable to parse XML` this session (feed briefly malformed) |
| BBC Sport | 54 | |
| Al Ahram English | 53 | Native `/rss` paths 404 — sourced via Google News RSS scoped to `site:english.ahram.org.eg` |
| Middle East Eye | 20 | Hit a transient `ECONNRESET` this session |

All 13 feeds have written real, Claude-refined articles at least once. The
three transient errors above are per-run network/parse hiccups (visible live
on the Connectors page as `lastError`) — not persistent outages; a later run
would very likely succeed on retry.

## Keyed APIs (6) — scaffolded, unconfigured

Per the Phase 4 scope decision, these run RSS-only: no `*_API_KEY` values are
set in `.env.local`, so each source's `lastError` reads
`Missing <VAR>_API_KEY — set it in .env.local to enable <Name>` and
`quotaUsedToday` stays unset. The connectors are fully wired (rate limiter,
schema, refine pipeline) — flipping them on is just adding a key.

| Source | Configured cap (this app) | Published free-tier limit | Status |
|---|---|---|---|
| The Guardian | 500/day | 5,000/day (Developer tier) | Not configured — `GUARDIAN_API_KEY` unset |
| The New York Times | 500/day, 5/min | 500/day, 5/min (Developer tier) | Not configured — `NYTIMES_API_KEY` unset |
| NewsAPI.org | 100/day | 100/day (Developer plan; localhost only, 24h-delayed articles, non-commercial) | Not configured — `NEWSAPI_KEY` unset |
| GNews.io | 100/day | 100/day (free plan) | Not configured — `GNEWS_API_KEY` unset |
| Currents API | 20/day | ~20/day (free plan) | Not configured — `CURRENTS_API_KEY` unset |
| Mediastack | 16/day | 500/month ≈ 16/day (free plan) | Not configured — `MEDIASTACK_API_KEY` unset |

The Guardian's configured cap (500/day) is more conservative than its
published Developer-tier limit (5,000/day) — worth revisiting in
[`config/sources.ts`](../config/sources.ts) once a key is obtained, but left
as-is since it was set in an earlier phase and this doc's job is to record
current state, not change it.

## Anthropic (Claude Sonnet 5) — refinement, not ingestion

Every fetched article (after dedup) makes one Claude call, with one retry on
failure before falling back to source defaults and rejecting if still
incomplete. This session's ingestion run hit a real, unrelated blocker: **the
configured Anthropic API key's credit balance was too low**, and every Claude
call in that run failed with `Your credit balance is too low to access the
Anthropic API. Please go to Plans & Billing to upgrade or purchase credits.`
An earlier run in the same session succeeded and wrote 70 new real articles
before the balance ran out. This is an account billing state, not a code
issue — add credits at [console.anthropic.com](https://console.anthropic.com)
to resume ingestion.
