# UI Polish Pass — Modern Cards, Dark Mode, Chart.js

**Date:** 2026-07-20
**Scope:** `frontend/` only
**Status:** Approved (direction confirmed via visual mockup)

---

## 1. Goal

Elevate the frontend from "stock shadcn" to a modern, intentional look, without changing
the product's visual identity. The app is already shadcn-based (CVA + Radix + lucide +
HSL-token theming); this pass adds depth, a dark theme, a redesigned card system, a
refreshed app shell, the missing polish-tier primitives, and swaps the charting library.

Direction was approved from an interactive mockup showing the modern cards, shell, dark
mode, and Chart.js-style graphs in the existing palette.

## 2. Constraints (locked with the user)

- **Palette unchanged.** Keep the navy/slate identity plus the `success` / `warning` /
  `danger` signal colors exactly. No new brand accent color.
- **Scope = shell + shared primitives + dashboard.** These ripple: because feature
  screens reuse the shared card/table/badge/skeleton/empty primitives, they upgrade
  automatically. No per-screen bespoke redesigns this pass.
- **Charts move to Chart.js** (`chart.js` + `react-chartjs-2`), replacing Recharts.
- **Dark mode is in scope**, using the same hues, with a header toggle that persists.

## 3. Non-goals (deliberate cuts — YAGNI)

- Command-palette global search (`cmdk`). The header search keeps routing to
  `/borrowers?search=…`.
- Bespoke redesign of individual feature screens (borrowers/loans/repayments/imports/
  reports/admin) beyond what the shared primitives give them.
- Any backend change. This is frontend-only per `CLAUDE.md`.
- New product functionality, new colors, or new routes.

## 4. Architecture

### 4.1 Theming foundation (enables dark mode, keeps colors)

- **Tokens.** `app/globals.css` currently defines only light tokens under `:root`. Add a
  parallel `.dark` block with the **same hues**; only surface/foreground lightness inverts
  (deep navy-slate surfaces, light text). Signal colors are nudged brighter for contrast
  on dark but stay recognizably the same hue. New tokens introduced:
  - Page background becomes a subtle slate (`--background` light = ~`210 40% 97%`) while
    `--card` stays white — this separation is what gives cards depth. In dark, background
    is the deepest surface and cards sit one step lighter.
  - Add `--surface-2` (subtle inset/secondary surface), `--border-strong`, and two shadow
    tokens (`--shadow-card`, `--shadow-hover`) so elevation is token-driven and theme-aware.
  - Chart tokens: `--chart-grid`, `--chart-axis` (see 4.3).
  - Bump card radius: introduce `--radius-lg` (~`0.75rem`) for cards while `--radius`
    (`0.5rem`) stays for inputs/buttons/controls.
- **Provider.** Add **`next-themes`** (shadcn-standard). Wrap the tree in `app/providers.tsx`
  with `ThemeProvider attribute="class" defaultTheme="system" enableSystem`. Add
  `suppressHydrationWarning` on `<html>` in `app/layout.tsx` to avoid the theme-class
  hydration mismatch. `darkMode: ["class"]` is already set in `tailwind.config.ts`.
- **Toggle.** A `ThemeToggle` client component (sun/moon, `dropdown-menu`: Light / Dark /
  System) in the header. Renders a stable placeholder until mounted to avoid SSR flash.
- **Tailwind color mappings.** Extend `tailwind.config.ts` to expose the new tokens
  (`surface-2`, `border-strong`) so components can use `bg-surface-2` etc. Existing token
  mappings are unchanged.

### 4.2 Card system

- **`components/ui/card.tsx`.** Refine the base `Card`: `--radius-lg`, `--shadow-card`,
  `border` in `--border`, and a hover variant (opt-in via prop or class) that lifts
  (`-translate-y-[3px]`) to `--shadow-hover`. Respect `prefers-reduced-motion`.
- **`components/dashboard/MetricCard.tsx`.** Rebuild to the approved layout:
  - Optional **tinted icon chip** (tone-colored bg at low alpha + tone-colored `lucide` icon).
  - Uppercase, letter-spaced, muted **label**.
  - Large `tabular-nums` **value**; tone-colored when the metric is itself a signal
    (e.g. overdue → danger).
  - Optional **footer**: a delta pill (`▲/▼/→`, success/danger/warning tint) + a muted note.
  - Optional slot for a **sparkline**, **progress bar**, or nothing.
  - Backward-compatible: existing `{ label, value, tone, sublabel }` callers keep working;
    new props (`icon`, `delta`, `children`) are additive and optional.
- The 16 dashboard cards adopt the new props. Cards elsewhere inherit the base `Card`
  refinements automatically.

### 4.3 Chart.js migration

- Add `chart.js` + `react-chartjs-2`; register only the used controllers/elements/scales
  (tree-shakeable) in a small `lib/charts/register.ts`. Remove `recharts` after migration.
- Convert the three Recharts components:
  - `components/dashboard/TrendChart.tsx` → line
  - `components/dashboard/MaturityByMonthChart.tsx` → bar (brand tone)
  - `components/dashboard/MonthlyCollectionsChart.tsx` → bar (success tone)
  Keep the same props/consumers so `DashboardClient` is untouched structurally.
- **Theme-aware colors (`lib/charts/useChartTheme.ts`).** Chart.js draws on canvas and
  cannot resolve `hsl(var(--brand))`. The hook reads the *computed* CSS variables off the
  document root via `getComputedStyle` and returns resolved color strings for series, grid,
  axis, and tooltip. It re-computes when the theme flips, keyed on `next-themes`
  `resolvedTheme`, so charts recolor on toggle. Charts consume this hook for all colors and
  set `maintainAspectRatio: false` inside a fixed-height wrapper.
- Empty-state message when a series has no data (parity with today's Recharts behavior).

### 4.4 App shell

- **`components/layout/Sidebar.tsx`.** Refined spacing and typography; active-item accent
  bar; a small section label for the Admin group; a footer showing the signed-in user
  (`avatar` + name + role). Navigation, RBAC filtering, and routes are unchanged.
- **Mobile nav.** Today the sidebar is `hidden lg:block` — there is no mobile navigation.
  Add a `sheet` primitive; a hamburger button in the header opens the same nav in a
  slide-over on small screens.
- **`components/layout/Header.tsx`.** Replace the bare logout icon with a **user dropdown**
  (`avatar` + name + role → Profile / Log out) and place the `ThemeToggle` beside it. Keep
  `GlobalSearch` on the left; add the mobile hamburger before it.

### 4.5 Shared primitives to add (shadcn)

Add canonical shadcn wrappers (Radix deps noted; install where missing):

| Primitive | Radix dep | Status |
| :--- | :--- | :--- |
| `skeleton` | none | new |
| `dropdown-menu` | `@radix-ui/react-dropdown-menu` | dep already installed |
| `avatar` | `@radix-ui/react-avatar` | install |
| `tooltip` | `@radix-ui/react-tooltip` | install |
| `separator` | `@radix-ui/react-separator` | install |
| `sheet` | `@radix-ui/react-dialog` | dep already installed |

- **`components/ui/empty-state.tsx`** — a shared empty-state (icon + title + description +
  optional action) to replace ad-hoc empty text.
- **Loading states.** Introduce skeleton-based loading for the dashboard cards/charts and
  the `DataTable` (skeleton rows while `isLoading`). This is where lists across the app get
  a nicer loading experience for free.

## 5. File-level change list

**New**
- `components/ui/{skeleton,dropdown-menu,avatar,tooltip,separator,sheet,empty-state}.tsx`
- `components/layout/ThemeToggle.tsx`
- `components/layout/MobileNav.tsx` (sheet-wrapped nav; may share a `NavItems` extraction with `Sidebar`)
- `lib/charts/{register.ts,useChartTheme.ts}`
- `frontend/docs/superpowers/specs/2026-07-20-ui-polish-shadcn-design.md` (this doc)

**Edited**
- `app/globals.css` — dark tokens, new surface/shadow/chart/radius tokens
- `tailwind.config.ts` — expose new tokens
- `app/providers.tsx` — `next-themes` ThemeProvider
- `app/layout.tsx` — `suppressHydrationWarning`
- `components/ui/card.tsx` — refined base + hover variant
- `components/dashboard/MetricCard.tsx` — new card anatomy (backward compatible)
- `components/dashboard/{TrendChart,MaturityByMonthChart,MonthlyCollectionsChart}.tsx` — Chart.js
- `components/dashboard/DashboardClient.tsx` — adopt new MetricCard props; skeleton loading
- `components/layout/{Sidebar,Header}.tsx` — shell refresh
- `components/data-table/DataTable.tsx` — skeleton loading rows; empty-state
- `package.json` — add `chart.js`, `react-chartjs-2`, `next-themes`, `@radix-ui/react-{avatar,tooltip,separator}`; remove `recharts`

## 6. Testing impact

- All **83 existing tests stay green**. The chart-touching tests
  (`components/dashboard/__tests__/DashboardClient.test.tsx` and its Recharts `jest.mock`)
  swap the Recharts mock for a `react-chartjs-2` mock — canvas does not render in jsdom, so
  the chart components are stubbed to simple elements, mirroring the existing mocking
  pattern. Assertions on metric values/labels remain valid.
- **New focused tests:**
  - `ThemeToggle` — toggling sets the theme; renders both states.
  - `skeleton` / `empty-state` — render smoke tests.
  - `MetricCard` — renders icon chip, delta pill, and children slot; tone applies to value;
    existing `{label,value,tone,sublabel}` signature still renders.
  - Header user dropdown — Profile link + Log out action present.
- **Verification gates:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`
  all clean before "done".

## 7. Risks / watch-items

- **Hydration flash.** `next-themes` needs `suppressHydrationWarning` and a mounted-guard
  in the toggle; otherwise SSR renders light and flips on mount.
- **Chart color resolution.** `getComputedStyle` returns whatever the browser computes; the
  hook must run client-side after mount and re-run on `resolvedTheme` change. Guard against
  SSR (no `document`).
- **`color-mix` / backdrop-filter** used for the sticky header translucency in the mockup
  are progressive enhancements; provide a solid fallback so older engines still render a
  readable header.
- **Recharts removal.** Confirm no component outside the three charts imports `recharts`
  before removing the dep.

## 8. Definition of Done

- [ ] Dark mode works via header toggle; persists; no hydration flash; same hues.
- [ ] Card system redesigned; dashboard adopts it; other screens inherit base refinements.
- [ ] All three charts render via Chart.js and recolor correctly on theme toggle.
- [ ] Shell refreshed; mobile nav works; header has user dropdown + theme toggle.
- [ ] New shadcn primitives added; loading uses skeletons; empty states use `EmptyState`.
- [ ] `recharts` removed; no dangling imports.
- [ ] `typecheck` / `lint` / `test` (existing 83 + new) / `build` all green.
