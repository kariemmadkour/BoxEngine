# Architecture

## Stack

Next.js 15 App Router, React 19, TypeScript strict mode, Tailwind CSS v4,
Firebase (Firestore + Auth), Anthropic Claude API (`claude-sonnet-5`),
`@tanstack/react-query` for client data fetching, `next-intl` for i18n/RTL,
Recharts + custom SVG + ReactFlow for visualization, `zod` for runtime
validation at every Firestore read/write boundary.

`three` / `@react-three/fiber` / `@react-three/drei` are installed but
**unused anywhere in the codebase** — likely scaffolded for a future 3D
globe on the World Map that was never built. Safe to remove if that's
confirmed dead, or leave if it's still planned.

## Route structure

```
app/
├── layout.tsx                 root layout: fonts, next-intl provider,
│                               ThemeProvider, Providers (React Query +
│                               MotionConfig + Toast)
├── login/page.tsx              standalone, outside the dashboard shell
├── design-system/              standalone style-guide route
├── api/
│   ├── engine/run/             POST/GET — triggers ingestion (Vercel Cron
│   │                           hits this every 5 min; see ingestion doc)
│   ├── engine/seed-sources/    one-time: writes config/sources.ts into
│   │                           the `sources` Firestore collection
│   ├── ai/search/               streaming AI search stub
│   └── admin/
│       ├── secrets-status/     presence-only env var check (no values)
│       └── build-info/         real git commit/branch/Next version
└── (dashboard)/                the 4-zone shell (TopNav, Sidebar,
    ├── layout.tsx              AIPanel, StatusBar) wraps every route below
    ├── page.tsx                 Overview
    ├── live/, breaking/, map/, clusters/, trending/, topics/, entities/,
    │   companies/, countries/, sports/, markets/, social/, publishers/
    ├── ai-analysis/, analytics/, search/, reports/
    ├── article/[id]/
    ├── sources/, connectors/, admin/, settings/, alerts/
```

The `(dashboard)` route group means every page in it shares
`app/(dashboard)/layout.tsx`'s 4-zone shell without that segment appearing
in the URL. `/login` and `/design-system` sit outside the group
deliberately — neither should render inside the app chrome.

## Data flow: server vs. client

Two independent Firebase SDKs, kept strictly apart by where they can run:

- **`lib/firebase/admin.ts`** (Firebase Admin SDK, service-account
  credential) — server-only. Used by `lib/engine/*` (ingestion) and the
  `/api/admin/*` routes. Bypasses Firestore security rules entirely.
- **`lib/firebase/client.ts`** (Firebase client SDK, public web API key) —
  browser-safe. Used by every `lib/hooks/use-*.ts` hook. Subject to
  `firestore.rules` on every read.

Firestore security rules (`firestore.rules`) are the actual enforcement
layer, not just the Administration console's UI gate: `articles` /
`sources` / `clusters` are public-read, `runs` requires
`request.auth.token.admin == true`, and every collection is
`allow write: if false` for clients — all real writes go through the Admin
SDK.

## Client state management

No global client-state library (no Redux/Zustand/Jotai). Three layers:

1. **Server data** — `@tanstack/react-query`. Every `lib/hooks/use-*.ts`
   hook wraps a Firestore read (or, for `/admin`, a small internal API
   route) in `useQuery`, with `staleTime` tuned per data's real volatility
   (30–60s for most collections). `lib/hooks/use-query-client.ts` provides
   a single `QueryClient` via `getQueryClient()`, wired in
   `components/shared/providers.tsx`.
2. **URL-adjacent UI state** — plain `useState` at the page level for
   things like `FilterState` (category/country/date/etc — `lib/filters/
   types.ts`), lifted just high enough to be shared between a `FilterBar`
   and the list/chart/table that consumes it. Not persisted to the URL;
   resets on navigation by design.
3. **Auth state** — `lib/hooks/use-auth.ts`'s `useAuth()` wraps Firebase
   Auth's `onAuthStateChanged`, decoding the `admin` custom claim off the
   ID token on every change. No context provider — each caller (`AdminGate`,
   `/login`) calls the hook directly; Firebase's own singleton `Auth`
   instance is the actual shared state.

Real Firestore data compounds this: `use-analytics.ts`, `use-report-data.ts`,
and the Overview KPIs all derive from the *same* underlying `useArticles()`
query (up to 300 most recent real articles) rather than each running their
own Firestore query — React Query's cache means navigating between Live
Intelligence, Analytics, and Overview reuses one fetch instead of
triggering three.

## Component hierarchy (typical data page)

```
app/(dashboard)/<route>/page.tsx        "use client", owns filter state
├── FilterBar                            shared, lifts FilterState up
├── use<Something>() hook                 React Query, real Firestore/API data
├── isLoading → Skeleton
├── isError   → ErrorState
├── empty     → EmptyState
└── content   → feature components (ChartCard, DataTable, FeedItem, ...)
```

Charts follow their own two-layer split: `components/analytics/*-dashboard.tsx`
are pure layout (grid of `ChartCard`s, given `AnalyticsData` as a prop, no
data fetching of their own), and `components/charts/*` are the actual
Recharts/SVG/ReactFlow renderers, each taking typed data and nothing else —
this keeps every chart independently reusable and testable in isolation
from the Firestore layer.

## Code-splitting

Mapbox GL (`WorldMap`) and ReactFlow (`ClusterGraph`, `ArticleClusterEmbed`,
`SourceCategoryNetwork`) are each loaded via `next/dynamic(..., {ssr:
false})` at their point of use rather than statically imported, since
they're large, client-only, and not every visitor to a page that embeds
them (e.g. every article) actually needs the graph. Same pattern for the
Reports page's PDF/PPTX/XLSX generators (`jspdf`, `pptxgenjs`, `exceljs`) —
each is a dynamic `import()` inside its export button's click handler, cut
that route's First Load JS from ~920KB to ~400KB.
