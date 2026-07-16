# Design system — "Glass & Light"

Living reference. The canonical interactive version of most of this lives at
[`/design-system`](../app/design-system/page.tsx) (buttons, cards, badges,
inputs, tables, overlays, feedback, timeline sections) — this doc is the
text-searchable companion, not a duplicate source of truth. Token values
live in exactly one place: [`app/globals.css`](../app/globals.css).

## Tokens

Every token is defined twice — once under `:root` (light) and once under
`.dark` (dark) — with identical variable names and inverted values. There is
no "default" mode; both blocks are equally first-class, and the active one
is chosen at runtime by toggling the `.dark` class on `<html>`
(`components/shared/theme-provider.tsx`).

| Token | Role |
|---|---|
| `--bg` | Page background |
| `--surface-glass` | Translucent panel fill (the "glass" in Glass & Light) |
| `--surface-solid` | Opaque panel fill (dropdowns, tooltips — anywhere text must never show through) |
| `--surface-hover` | Hover/active state wash |
| `--text-primary` / `--text-secondary` | The only two text colors in the app |
| `--border` | The only border color |
| `--success` / `--warning` / `--danger` | Status semantics — never reused for category meaning |
| `--category-{world,politics,business,technology,markets,sports,science,health,entertainment,other}` | The 10-category palette, contrast-tuned per mode (see [`docs/accessibility.md`](accessibility.md) for the real ratios) |
| `--chart-1`..`--chart-5` | A 5-color subset of the category palette, reused for charts that need a short qualitative palette (sentiment mix, etc.) rather than category-keyed colors |
| `--radius-control` / `--radius-panel` | The only two corner radii — controls/inputs vs. cards/panels |

Components reference tokens via Tailwind utilities (`bg-bg`,
`text-text-secondary`, `bg-category-world`) or `var(--token)` in inline
styles when a library (Recharts, ReactFlow) needs a raw CSS color string.
Hardcoding a hex value anywhere outside `globals.css` is the one rule this
system doesn't bend on — see `components/charts/*` for the Recharts pattern
(`chart-theme.ts` centralizes axis/tooltip/grid styling so every chart
looks like one system).

## The one glass implementation

`components/shared/glass-card.tsx` is the single `backdrop-filter` +
`border` + `shadow` implementation for the whole app. Every card, panel,
dialog, and popover surface is built on it. It carries an optional
`interactive` prop (hover lift + reflection sweep) and a `padding` scale
(`none | sm | md | lg`). Never re-declare the glass look ad hoc — if a
surface needs glass, it wraps `GlassCard`.

## Component layers

- **`components/ui/*`** — the primitive layer, mostly thin wrappers around
  Base UI (`@base-ui/react`) primitives (Button, Select/Combobox, Dialog,
  Popover, Sheet, Tabs, Toast, Table, Slider, Progress) styled with the
  tokens above. These carry no app-specific logic.
- **`components/shared/*`** — cross-cutting app components: `GlassCard`,
  `CategoryBadge`, `MetricCard`, `RateLimitMeter`, `EmptyState`,
  `ErrorState`, `Skeleton`-based loading patterns, `ThemeProvider`.
- **`components/{layout,dashboard,filters,charts,analytics,article,
  clusters,map,connectors,admin,analysis}/*`** — feature-scoped components,
  one directory per app section.

## States every data-driven view implements

Every real-data page (Live Intelligence, Analytics, Reports,
Administration, Connectors, Article Detail) follows the same four-state
pattern against its React Query hook's `{data, isLoading, isError}`:

1. **Loading** — `Skeleton` blocks matching the eventual layout's shape, not
   a generic spinner.
2. **Error** — `ErrorState` (or an inline `text-danger` message for smaller
   sub-sections), naming what failed to load in plain language.
3. **Empty** — `EmptyState` when the query succeeded but returned nothing,
   with a description of how to get data (widen filters, run ingestion).
4. **Content** — the real thing.

## Motion

Framer Motion is the only animation library actually in use (`gsap` is an
installed-but-unused dependency — see [`docs/architecture.md`](architecture.md)).
Every `motion.*` component in the app is wrapped by a root-level
`MotionConfig reducedMotion="user"` (`components/shared/providers.tsx`), so
`prefers-reduced-motion: reduce` collapses all Framer animations to their
end state automatically — no per-component opt-in needed. A matching global
CSS rule in `globals.css` does the same for plain Tailwind transitions and
`@keyframes` (glass hover sweep, live/breaking pulse dots, map marker ping)
that live outside Framer's reach.

Standard easing is `cubic-bezier(0.16, 1, 0.3, 1)` ("Apple ease" —
`APPLE_EASE` in the handful of files that animate directly), short
durations (0.25–0.3s) for state changes, no animation longer than a few
seconds outside the Hero's decorative aurora background (which itself now
respects reduced motion).
