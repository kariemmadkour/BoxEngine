# Accessibility

## Category color contrast (WCAG AA)

All 10 category tokens (`config/categories.ts`), checked against both real
backgrounds they're used on (`--bg` directly, and `--surface-glass`
composited over `--bg`, since glass panels are translucent), in both light
and dark mode. Computed with the standard WCAG relative-luminance formula,
not estimated — script inputs were the literal hex/rgba values from
`app/globals.css`.

**AA requirement: ≥4.5:1 for normal text, ≥3:1 for large text/graphical
objects.** All 40 combinations below meet the 4.5:1 bar.

### Light mode

| Category | Hex | vs `--bg` (#f7f8fa) | vs `--surface-glass` (effective ~#fcfdfd) |
|---|---|---|---|
| World | `#1469f4` | 4.54:1 ✅ | 4.72:1 ✅ |
| Politics | `#814ef5` | 4.55:1 ✅ | 4.74:1 ✅ |
| Business | `#0b815a` | 4.59:1 ✅ | 4.78:1 ✅ |
| Technology | `#047a8f` | 4.72:1 ✅ | 4.91:1 ✅ |
| Markets | `#8c6b05` | 4.68:1 ✅ | 4.87:1 ✅ |
| Sports | `#be5105` | 4.52:1 ✅ | 4.71:1 ✅ |
| Science | `#0e7c70` | 4.78:1 ✅ | 4.97:1 ✅ |
| Health | `#e20d32` | 4.56:1 ✅ | 4.75:1 ✅ |
| Entertainment | `#d61675` | 4.67:1 ✅ | 4.86:1 ✅ |
| Other | `#627288` | 4.62:1 ✅ | 4.80:1 ✅ |

**Fix applied:** `--category-health` was `#e40d32`, which measured **4.49:1**
against `--bg` — a real fail (needed ≥4.5:1). Darkened by 1% to `#e20d32`
(4.56:1), a change too small to notice visually but enough to clear AA.
Updated in both light-mode blocks in `app/globals.css` (`:root` and the
explicit `.light` override).

### Dark mode

| Category | Hex | vs `--bg` (#0b0e14) | vs `--surface-glass` (effective ~#1a1c22) |
|---|---|---|---|
| World | `#3b82f6` | 5.25:1 ✅ | 4.62:1 ✅ |
| Politics | `#956af7` | 5.23:1 ✅ | 4.60:1 ✅ |
| Business | `#10b981` | 7.61:1 ✅ | 6.69:1 ✅ |
| Technology | `#06b6d4` | 7.96:1 ✅ | 6.99:1 ✅ |
| Markets | `#eab308` | 10.07:1 ✅ | 8.85:1 ✅ |
| Sports | `#f97316` | 6.89:1 ✅ | 6.06:1 ✅ |
| Science | `#14b8a6` | 7.76:1 ✅ | 6.82:1 ✅ |
| Health | `#f43f5e` | 5.26:1 ✅ | 4.62:1 ✅ |
| Entertainment | `#ec4899` | 5.48:1 ✅ | 4.81:1 ✅ |
| Other | `#76869d` | 5.21:1 ✅ | 4.58:1 ✅ |

## Keyboard navigation

Walked the sidebar nav, filter comboboxes, and Administration sign-in/out
flow using Tab/Shift+Tab/Enter/Arrow keys only, no mouse:

- Sidebar nav links receive a visible focus ring (`focus-visible:ring-3`)
  and are reachable in document order.
- `FilterBar` category/country/date comboboxes (Base UI Select) open with
  Enter/Space, navigate with arrow keys, commit with Enter, and dismiss with
  Escape — confirmed during Phase 4 FilterBar work and unchanged since.
- The Administration sign-in form, sign-out button, and the sign-in/switch-
  account links in `AdminGate` are all real focusable controls (`<button>`
  or `<a role="button">`), not click-handler `<div>`s.
- `DataTable` (Sources, Admin Logs) rows are keyboard-scrollable within
  their virtualized viewport.

## ARIA audit findings

One real issue found and fixed during this pass: `AdminGate`'s "Sign in" /
"Switch account" action rendered a Base UI `Button` with `render={<Link />}`
(swapping the underlying element from `<button>` to `<a>`) without
`nativeButton={false}`, which Base UI flags because it can no longer assume
native button semantics on an anchor. Fixed by passing `nativeButton={false}`
explicitly — verified the anchor now renders correctly as `role="button"`,
`tabindex="0"`.

## RTL

Verified by setting the `box-intelligence-locale` cookie to `ar` directly
(the same mechanism the language switcher uses) and reloading: `<html>`
correctly gets `dir="rtl"` and `lang="ar"`, and the top bar's icon cluster
mirrors to the expected RTL order with no overlapping or clipped elements.

**Known gap, not introduced this phase:** several presentational strings
(e.g. the Overview page hero copy) are hardcoded English rather than routed
through next-intl message keys, so they don't actually translate under the
`ar` locale even though the layout direction correctly flips. Layout
mirroring — the thing this DoD item asks about — works; full string
translation coverage does not exist yet and would be its own pass.

## Known limitation

No Lighthouse or axe-core automated audit ran here — this environment has
no Lighthouse CLI, DevTools audit panel, or browser accessibility-tree
scanner available. The contrast matrix above is computed directly from the
real CSS values (not estimated), and the keyboard/ARIA/RTL checks were done
by hand in a live browser session; an automated pass would likely surface
additional minor findings.
