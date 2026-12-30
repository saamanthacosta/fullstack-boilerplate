# Frontend Boilerplate

A copyable starter for new frontend projects with an optional full-stack layer. It ships one semantic token system, **24 color themes for light and dark mode**, a responsive breakpoint scale, 25 accessible `Base*` primitives, a live showcase, and checks that fail when the UI contract drifts.

**Frontend stack:** React 19 **and** Vue 3 · TypeScript · Vite 8 · Tailwind CSS v4 · Radix UI (React) · lucide icons via one registry per framework · React Router + Vue Router · TanStack Query (React + Vue) · Zustand + Pinia · Vitest + Testing Library / Vue Test Utils + jest-axe · MSW · Playwright · Storybook · ESLint + Prettier + Husky + lint-staged.

**Full-stack stack:** Node (Hono) API server · Zod contracts shared by server and clients · Prisma 7 + SQLite (`better-sqlite3` adapter) · migrations + seed script · typed fetch client · Dockerfile · GitHub Actions CI · Renovate.

## Quick start

```bash
npm install
cp .env.example .env
npm run db:deploy  # apply Prisma migrations to server/dev.db
npm run db:seed    # optional seed data (Aurora, Lumen, Meridian)
npm run dev:full   # Node API on :8787 + Vite on :5173 (proxies /api)
npm run dev        # Vite only: React at / and Vue at /vue.html
npm run dev:api    # Node API only (tsx watch)
npm run test       # 300+ tests with axe + 80% per-file coverage gate
npm run test:e2e   # Playwright against the built app + real API + SQLite
npm run check      # prisma generate + typecheck + lint + format + theme + patterns + coverage + build + budget
```

Open `/projects` on either app to see TanStack Query calling the Node API through the shared Zod contract and Prisma. Set `VITE_USE_MOCKS=true` in `.env` to serve the same endpoints from MSW in the browser instead of running the API server.

## Start a new project

From the `Personal/` workspace root, either run the scaffold skill or copy the folder yourself:

```bash
node .agents/skills/new-frontend/scripts/scaffold.mjs ../my-new-app --name my-new-app --framework react
cd ../my-new-app && cp .env.example .env && npm install && npm run db:deploy && npm run check
```

`--framework react` keeps only the React app, `--framework vue` keeps only the Vue app (promoted to `index.html` at `/`), and `--framework both` (default) keeps both. Pruning removes the other framework's source, tests, dependencies, scripts, and config, so every scaffolded project still passes `npm run check`. The check scripts, tooling tests, and e2e spec adapt to whichever framework is present.

Or manually:

```bash
rsync -a --exclude node_modules --exclude dist --exclude coverage frontend-boilerplate/ ../my-new-app/
cd ../my-new-app
# rename "frontend-boilerplate" in package.json, package-lock.json, and index.html <title>
npm install
```

Then make it yours:

1. Update `index.html` title/description and `public/favicon.svg`.
2. Retune raw color values in `src/styles/theme.css` (keep the light/dark pair names identical) and the page copy in `src/showcase/`.
3. Replace `src/showcase/ShowcasePage.tsx` with the real product shell; keep `ThemeProvider`, `src/components/theme/`, `src/lib/palettes.ts`, `src/components/ui/`, `src/styles/theme.css`, and `scripts/`.
4. Delete showcase sections as real screens replace them. Keep the primitives, theme controls, and checks.

If the new folder is inside `Personal/` and is its own git repo, register it in `personal.code-workspace` and add it to the root `.gitignore` (see `docs/workspace.md`).

## The UI contract

These five rules are enforced by `npm run check`, so new screens cannot silently drift:

| Rule                               | What it means                                                                                                                                                                                                                                                             | Enforced by                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| **Semantic color only**            | Components use `bg-surface`, `text-foreground`, `border-border`, … Never raw hex or Tailwind palette utilities like `bg-white` / `text-slate-700`. Add or change colors only in `src/styles/theme.css`.                                                                   | `check:patterns`, `check:theme` |
| **Mode × palette are independent** | Light/dark/system mode and the color palette are separate settings persisted under `ui-theme` and `ui-palette`. Every one of the 24 palettes works in both light and dark via `data-palette` tokens.                                                                      | `check:theme`, tests            |
| **AA contrast everywhere**         | Every foreground/background pair the components render is checked against WCAG AA (4.5:1 text, 3:1 inputs/rings) in base light/dark **and in every palette in both modes** — 1,800 pair checks.                                                                           | `check:theme`                   |
| **Shared breakpoints**             | `--breakpoint-*` in `theme.css` and `BREAKPOINTS` in `src/lib/breakpoints.ts` must match. Components are mobile-first; `BaseContainer`, typography, grids, and `BaseModal` use the tokens.                                                                                | `check:theme`                   |
| **Compose the base layer**         | Product code composes `Base*` components from `src/components/ui/` (React) or `src/vue/components/ui/` (Vue). Icon-library imports live only in each framework's `icons.ts`; render icons through `BaseIcon`. Every source file must have a mirrored test under `tests/`. | `check:patterns`, tests         |

### Breakpoints

| Token | Min width      | Typical layout                                                   |
| ----- | -------------- | ---------------------------------------------------------------- |
| base  | 0              | single column, compact gutters                                   |
| `xs`  | 480px (30rem)  | larger phones / compact labels                                   |
| `sm`  | 640px (40rem)  | 2-column grids begin, larger gutters                             |
| `md`  | 768px (48rem)  | tablet portrait adjustments, desktop theme menus appear          |
| `lg`  | 1024px (64rem) | desktop nav, 3-column grids, **modal becomes a centered dialog** |
| `xl`  | 1280px (80rem) | wide layouts, 4-column palette picker                            |
| `2xl` | 1536px (96rem) | extra-wide layouts                                               |

`BaseModal` is intentionally a **full-height right-side drawer below `lg` (mobile and tablet)** and a **centered, viewport-bounded dialog at `lg+` (desktop)**.

## Themes: mode × color palette

Mode and color are two independent choices. The default is **System mode** + **Forest (Green / Classic)**.

### Color modes

`light`, `dark`, and `system` (follows `prefers-color-scheme` and reacts to OS changes). `ThemeProvider` writes `<html class="dark">` and `<html data-theme="…">`, and `index.html` applies the stored values before first paint so there is no theme flash.

### Color palettes

8 color families × 3 types (**Soft**, **Classic**, **Bold**) = **24 palettes**. Every palette has a tuned light block and a tuned dark block.

| Family           | Soft     | Classic              | Bold    |
| ---------------- | -------- | -------------------- | ------- |
| **Blue**         | Sky      | Ocean                | Cobalt  |
| **Green**        | Mint     | **Forest** (default) | Emerald |
| **Red**          | Coral    | Crimson              | Cherry  |
| **Yellow**       | Lemon    | Gold                 | Honey   |
| **Orange**       | Peach    | Tangerine            | Ember   |
| **Pink**         | Blush    | Rose                 | Magenta |
| **Purple**       | Lavender | Violet               | Plum    |
| **Black / Grey** | Silver   | Graphite             | Onyx    |

Each palette overrides seven brand tokens: `--primary`, `--primary-hover`, `--primary-foreground`, `--secondary`, `--accent`, `--accent-foreground`, and `--ring`. Surfaces, borders, inputs, and status colors (`destructive`, `success`, `warning`, `info`) stay constant so errors always read as errors and red/yellow themes never weaken system feedback.

### Using the theme layer

```tsx
import { ThemeProvider, useTheme } from '@/providers/ThemeProvider';

// Optional: choose project defaults. Both are still user-switchable at runtime.
<ThemeProvider defaultTheme="system" defaultPalette="green-forest">
  <App />
</ThemeProvider>;

const { theme, resolvedTheme, setTheme, palette, setPalette, paletteDefinition } = useTheme();
setTheme('dark'); // 'light' | 'dark' | 'system'
setPalette('blue-cobalt'); // any PaletteId from src/lib/palettes.ts
```

Two reusable UI pieces live in `src/components/theme/`:

- **`ThemeControls`** — header-ready menus. At `md+` it shows a **Color palette** menu (grouped by family, 24 options) and a **Color mode** menu; below `md` it collapses into one **Theme** menu (mode + all palettes) so the phone header stays clean.
- **`ThemePanel`** — full appearance picker: color-mode radios plus all 8 families in a responsive grid of 24 palette tiles. Each tile carries its own `data-palette`, so its chips and selected border preview that palette live in the current mode, without any hardcoded colors. Used in the showcase’s Foundations section; reuse it on a settings page.

`ThemeControls` and `ThemePanel` are wired into the showcase header and Foundations section. Tests cover selecting palettes, switching modes without losing the palette, persistence, fallback for unknown stored ids, and the 24-tile catalog.

### Scoped palette previews

Because palette tokens are plain CSS custom properties, any subtree can opt into a palette:

```tsx
<div data-palette="purple-plum">
  <BaseButton>This button uses Plum in the current light/dark mode</BaseButton>
</div>
```

Selectors are `[data-palette="<id>"]` for light and `.dark[data-palette="<id>"], .dark [data-palette="<id>"]` for dark.

## What is included

All primitives live in `src/components/ui/` and are exported from `src/components/ui/index.ts`.

| Component        | Purpose / notable behavior                                                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BaseTypography` | Display/title/heading/lead/body/caption/eyebrow/label; headings require a semantic `level`; `label` renders a real `<label htmlFor>`.                   |
| `BaseContainer`  | Centered responsive container with `sm`/`md`/`lg`/`xl`/`full` max widths and fluid gutters.                                                             |
| `BaseButton`     | 5 variants, 3 text sizes, icon-only mode with compile-time accessible name, loading keeps focus and suppresses activation, 44px coarse-pointer targets. |
| `BaseLink`       | Inline/standalone/block/nav variants; new-tab links require `newTabLabel` and receive safe `rel`.                                                       |
| `BaseIcon`       | Typed wrapper around the central `icons.ts` registry; decorative by default, labeled via `label`.                                                       |
| `BaseInput`      | Label/hint/error wiring, leading icon, trailing action slot, disabled/read-only/error states.                                                           |
| `BaseTextarea`   | Same field contract as `BaseInput`, resizable multiline input.                                                                                          |
| `BaseSelect`     | Radix Select with groups, controlled/uncontrolled value, label/hint/error wiring, viewport-capped popover.                                              |
| `BaseDropdown`   | Radix DropdownMenu with groups, separators, selectable (checkbox) items, destructive/disabled items, keyboard + Tab handling.                           |
| `BaseSwitch`     | Radix Switch settings row with label/description, 44px coarse-pointer hit area.                                                                         |
| `BaseCheckbox`   | Radix Checkbox with label, description, error, and indeterminate support.                                                                               |
| `BaseRadioGroup` | Radix RadioGroup with vertical/horizontal orientation, option descriptions, hint/error wiring.                                                          |
| `BaseForm`       | Form wrapper with submit button and focused error summary that links to field ids.                                                                      |
| `BaseCard`       | Static surface with header/body/footer slots; never a clickable `div` (no `onClick`/`role`/`tabIndex`).                                                 |
| `BaseImage`      | Responsive `<img>` with ratio frames, `cover`/`contain`, token radii, hairline outline that flips in dark mode.                                         |
| `BaseModal`      | Radix Dialog: drawer below `lg`, dialog at `lg+`; focus trap/restore, Escape/overlay close, scroll lock, loading state blocks close.                    |
| `BaseBadge`      | Six semantic tones, optional status dot; text always carries the meaning.                                                                               |
| `BaseAlert`      | Info/success/warning/danger panels with icon + title + body; warning/danger default to `role="alert"`.                                                  |
| `BaseTab`        | Radix Tabs: horizontal/vertical, automatic/manual activation, wraps long labels, always has an active tab by default.                                   |
| `BaseAccordion`  | Radix Accordion: single/collapsible or multiple, configurable heading level, reduced-motion chevron.                                                    |
| `BaseTooltip`    | Self-contained Radix Tooltip; hover/focus, Escape close, trigger keeps its own accessible name.                                                         |
| `BaseTable`      | Typed generic table: caption, sortable headers, empty state, loading skeletons with status, keyboard-scrollable mobile wrapper.                         |
| `BaseSeparator`  | Decorative or semantic divider, horizontal/vertical.                                                                                                    |
| `BaseSkeleton`   | Layout-stable text/title/circle/rect placeholders, reduced-motion safe.                                                                                 |
| `BaseLoader`     | Status spinner with required label or decorative spinner for buttons.                                                                                   |

### Other pieces

- **Tokens and theme:** `src/styles/theme.css` holds base light/dark values, `@theme inline` mappings, and the 24 light/dark palette blocks; `src/lib/palettes.ts` is the typed palette catalog (families, types, names, descriptions, `DEFAULT_PALETTE_ID`, `isPaletteId`).
- **Theme provider:** `src/providers/ThemeProvider.tsx` persists mode + palette, follows OS changes, and updates `<html class="dark" data-theme="…" data-palette="…">`; `index.html` applies both before first paint.
- **Theme UI:** `src/components/theme/ThemeControls.tsx` (responsive header menus) and `src/components/theme/ThemePanel.tsx` (full mode + 24-palette picker with live scoped previews).
- **Breakpoints + hooks:** `src/lib/breakpoints.ts` mirrors the CSS tokens; `src/hooks/useMediaQuery.ts` exposes `useMediaQuery` and `useBreakpoint`.
- **Icons:** add icons to `src/components/ui/icons.ts` only, then render with `<BaseIcon name="…" />`.
- **Showcase:** `src/showcase/` exercises the React components; `src/vue/App.vue` exercises the Vue components. Both full pages are covered by axe tests.
- **Motion:** `BaseModal` and its Vue twin use shared `.modal-overlay` / `.modal-content` animations from `theme.css` (drawer on mobile, dialog on desktop, reduced-motion safe), and buttons/tiles have active click-scale feedback (`active:scale-*`).

## React + Vue starters

The boilerplate ships both framework implementations side by side with shared semantic tokens, palettes, breakpoints, and check scripts:

- **React:** `index.html` → `src/main.tsx` → `src/App.tsx`, primitives in `src/components/ui/`, theme layer in `src/providers/` + `src/components/theme/`.
- **Vue:** `vue.html` → `src/vue/main.ts` → `src/vue/App.vue`, SFC primitives in `src/vue/components/ui/` with matching names and props (`BaseButton`, `BaseModal`, `BaseTable`, …), and a Vue theme provider/controls/panel.
- `npm run dev` serves both; `npm run build` builds both pages in one Vite output.
- React uses Radix primitives; the Vue starter uses native semantic controls (native select/checkbox/radio, fieldset/legend, focus-trapped modal, tabs, accordion, dropdown, tooltip, table) so it has no extra UI runtime dependency.
- Both starters share the app shell pattern: header navigation, a mobile nav toggle (Zustand on React, Pinia on Vue), an error boundary, a router table, a `/projects` page, and a 404 page. Vue Router uses hash history so the production server can serve both `/` and `/vue.html` without extra fallback rules.

## Full-stack starter (Node API + Prisma + Zod + TanStack Query)

- **API server** (`server/`): Hono app in `server/app.ts` with `GET /api/health`, `GET /api/projects`, `POST /api/projects`, and `DELETE /api/projects/:id`. `server/index.ts` boots `@hono/node-server` and, when `NODE_ENV=production`, serves the built `dist/` alongside the API. `server/env.ts` validates `PORT`, `NODE_ENV`, and `DATABASE_URL` with Zod. Errors always return `{ error: { code, message, issues? } }`.
- **Prisma 7 + SQLite**: `prisma/schema.prisma` defines `Project`; `prisma.config.ts` resolves `DATABASE_URL` the same way at CLI and runtime; migrations live in `prisma/migrations/` and `prisma/seed.ts` is idempotent. `server/db.ts` builds the client with `@prisma/adapter-better-sqlite3`. Scripts: `db:generate`, `db:migrate`, `db:deploy`, `db:seed`, `db:studio`. Switch to Postgres by changing the datasource provider + adapter and regenerating migrations.
- **Shared contract** (`src/lib/api/contracts.ts`): Zod schemas and inferred types for projects, create input, list/response envelopes, and API errors. The server imports the same schemas the clients use, so response parsing in `src/lib/api/client.ts` catches drift at runtime.
- **Typed client**: `projectsApi.list/create/remove` with an `ApiError` carrying `status` and `code`; base URL comes from validated `env.apiUrl` (`src/lib/env.ts`, Zod).
- **TanStack Query**: React uses `createQueryClient()` from `src/lib/reactQueryClient.ts`; Vue creates its own `@tanstack/vue-query` client with the shared `queryClientOptions`. Both `/projects` pages show loading, empty, error + retry, create, delete, and accessible status announcements. Queries invalidate after mutations.
- **Stores**: `useUiStore` in `src/stores/uiStore.ts` (Zustand) and `src/vue/stores/ui.ts` (Pinia) own the mobile navigation state used by each shell.
- **Errors + i18n**: React `ErrorBoundary` and Vue `ErrorBoundary.vue` catch render errors with a retry fallback; `src/lib/i18n.ts` is a typed English dictionary with `{placeholder}` interpolation to swap for next-intl / vue-i18n later.
- **MSW**: `src/mocks/handlers.ts` mirrors the API for tests and dev mocks; `src/mocks/enable.ts` starts the browser worker only when `DEV` and `VITE_USE_MOCKS=true`; `public/mockServiceWorker.js` is checked in. `tests/helpers/server.ts` exposes the node server used by component tests.
- **CORS / deployment**: dev uses the Vite `/api` proxy; production mounts both API and built assets on the same origin and serves `dist/index.html` as the SPA fallback. `Dockerfile` builds the app and runs migrations + the Node server on port 8787 (`.env` is never baked into the image).

## Testing, coverage, and accessibility

- Every source file has a mirrored unit test: `src/components/ui/BaseBadge.tsx` → `tests/components/ui/BaseBadge.test.ts`; `src/vue/components/ui/BaseBadge.vue` → `tests/vue/components/ui/BaseBadge.test.ts`. This mapping is enforced by `npm run check:patterns`.
- Every component/app test includes an `expectNoAxeViolations(...)` (`jest-axe`) check in addition to behavior tests (roles, labels, keyboard interaction, focus restoration, errors, disabled/loading states).
- `npm run test` runs Vitest with V8 coverage and fails below **80% statements, branches, functions, and lines for every file** (`perFile: true`). Coverage reports are written to `coverage/`. Server tests (`tests/server/`) run in the node environment (`// @vitest-environment node`) and cover the Hono routes, repositories, env parsing, and a real Prisma + SQLite migration round-trip in a temp file.
- API-backed component tests start MSW's node server (`tests/helpers/server.ts`) and assert loading, empty, error, create, delete, and retry flows; the mock handlers are themselves tested.
- **E2E:** `npm run test:e2e` runs Playwright (`e2e/app.spec.ts`) against the production build served by the Node server with the real Prisma/SQLite database: showcase render with axe, project create/delete round-trip, 404 navigation, and an axe scan on `/projects`, for both React and Vue. `playwright.config.ts` rebuilds, resets `server/e2e.db`, migrates, seeds, and starts the server as its `webServer`.
- **Storybook:** `npm run storybook` (port 6006) and `npm run build:storybook` (outputs `storybook-static/`) serve stories in `stories/` with the same theme CSS and fonts.
- **Bundle budget:** `npm run check:budget` runs after `npm run build` inside `npm run check` and fails when any JS chunk exceeds 200 KB gzip, total JS exceeds 500 KB gzip, or a CSS chunk exceeds 30 KB gzip (tune `BUDGETS` in `scripts/check-budget.mjs`).

## Tooling: ESLint, Prettier, Husky, CI, Docker, Renovate

- **ESLint:** `eslint.config.js` (flat config) applies TypeScript, React Hooks, jsx-a11y, Vue, and Vue accessibility rules. Run `npm run lint`.
- **Prettier:** `.prettierrc.json` + `.prettierignore`; run `npm run format` or verify with `npm run format:check`.
- **Husky + lint-staged:** `npm run prepare` installs hooks. `.husky/pre-commit` runs `npx lint-staged` (ESLint `--fix` + Prettier on staged files), and `.husky/pre-push` runs `npm run typecheck` and `npm run test`. The full `npm run check` runs in CI.
- **CI:** `.github/workflows/ci.yml` runs `npm ci` + `npm run check` on push to `main` and every PR, plus a separate Playwright job with Chromium and report artifact on failure.
- **Docker:** `Dockerfile` is a multi-stage build (deps → build → runtime) running Prisma migrate deploy and the Hono server on port 8787, serving the built app; `.dockerignore` excludes `.env`, SQLite files, generated client, and reports.
- **Renovate:** `renovate.json` groups Prisma, TanStack Query, Storybook, and ESLint updates on a Monday-morning schedule.
- **License:** MIT (`LICENSE`).

## Project structure

```
frontend-boilerplate/
├── index.html                    # React entry + pre-paint theme script
├── vue.html                      # Vue entry + pre-paint theme script
├── eslint.config.js              # ESLint flat config (TS, React, Vue, a11y)
├── .prettierrc.json / ignore     # Prettier config
├── .husky/pre-commit, pre-push   # lint-staged on commit; typecheck + tests on push
├── .github/workflows/ci.yml      # CI: npm run check + Playwright E2E
├── Dockerfile / .dockerignore    # production image (API + dist)
├── renovate.json / LICENSE       # dependency updates + MIT license
├── .env.example                  # DATABASE_URL, PORT, VITE_API_URL, VITE_USE_MOCKS
├── playwright.config.ts / e2e/   # Playwright against real API + Prisma
├── .storybook/ / stories/        # React component stories + theme preview
├── prisma.config.ts / prisma/    # Prisma 7 config, schema, migrations, seed
├── server/                       # Hono API: app.ts, index.ts, db.ts, env.ts, repository.ts
├── scripts/
│   ├── check-theme.mjs           # parity + 24 palettes + 1,800 contrast checks + breakpoints
│   ├── check-patterns.mjs        # components, Vue parity, semantic colors, icons, per-file tests
│   └── check-budget.mjs          # gzip bundle budgets for dist/assets
├── src/
│   ├── App.tsx / main.tsx        # React starter (router, providers, MSW bootstrap)
│   ├── routes.tsx                # React route table (/, /projects, *)
│   ├── components/
│   │   ├── ErrorBoundary.tsx
│   │   ├── layout/AppLayout.tsx  # shell header + nav + main outlet
│   │   ├── theme/                # React ThemeControls, ThemePanel
│   │   └── ui/                   # 25 React Base* primitives + icons.ts + index.ts
│   ├── hooks/useMediaQuery.ts
│   ├── lib/
│   │   ├── api/{contracts,client}.ts   # Zod schemas + typed fetch client
│   │   ├── {breakpoints,cn,i18n,palettes,env,queryClient,reactQueryClient}.ts
│   ├── mocks/{handlers,browser,enable}.ts  # MSW handlers + dev worker bootstrap
│   ├── pages/{ProjectsPage,NotFoundPage}.tsx
│   ├── providers/ThemeProvider.tsx
│   ├── stores/uiStore.ts         # Zustand UI store
│   ├── showcase/                 # React living showcase
│   ├── styles/theme.css          # semantic tokens, 24 palettes, modal/click motion
│   ├── vue/
│   │   ├── App.vue / main.ts     # Vue shell (Pinia, Router, Vue Query, MSW)
│   │   ├── router.ts
│   │   ├── stores/ui.ts          # Pinia UI store
│   │   ├── views/                # ShowcaseView, ProjectsView, NotFoundView
│   │   ├── components/ErrorBoundary.vue
│   │   ├── components/theme/     # Vue ThemeControls, ThemePanel
│   │   ├── components/ui/        # 25 Vue Base*.vue primitives + icons.ts + field.ts + index.ts
│   │   └── providers/            # Vue theme provider/store
│   └── test/                     # Vitest setup + axe helper
└── tests/                        # Mirrors src/ 1:1; every *.tsx/*.vue/*.ts/*.css has a test
    ├── components/ui/BaseBadge.test.ts
    ├── vue/components/ui/BaseBadge.test.ts
    ├── server/                   # Hono routes, repositories, env, Prisma SQLite round-trip
    ├── pages/ routes.test.tsx App.test.ts main.test.ts
    ├── lib/ mocks/ stores/ helpers/ showcase/ styles/ test/ scripts/ config/
    └── ...
```

## Checks

```bash
npm run db:generate     # prisma generate (also runs on postinstall)
npm run typecheck       # React tsconfig + server tsconfig + vue-tsc for Vue SFCs/tests
npm run lint            # ESLint (TS, React, Vue, a11y)
npm run format:check    # Prettier check
npm run check:theme     # parity, palette catalog/CSS parity, 1,800 contrast pairs, breakpoints
npm run check:patterns  # React+Vue components (framework-aware), no hex/palette utilities, icons, per-file tests
npm run test            # Vitest: 300+ tests, axe checks, 80% per-file coverage thresholds
npm run build           # typecheck + production Vite build for React and Vue entries
npm run check:budget    # gzip budgets for dist/assets
npm run check           # all of the above, in order
npm run test:e2e        # Playwright: build, reset/migrate/seed e2e.db, serve, test React + Vue
npm run storybook       # Storybook dev server (port 6006)
npm run build:storybook # static Storybook build
```

`node scripts/check-theme.mjs --list`, `node scripts/check-patterns.mjs --list`, and `node scripts/check-budget.mjs --list` print inventories for debugging.

`check:theme` fails when: light and dark token names differ; an inline color mapping is unresolved; any of the 24 palettes is missing a light/dark block; a palette block omits or adds a brand token; a palette id/family/type is unknown; the eight required families or three types are incomplete; base `:root`/`.dark` drift from the default palette; any contrast pair fails in any mode; or breakpoints drift.

## Extending

### Add a color token

1. Add `--my-token` to both `:root` and `.dark` in `src/styles/theme.css` with the same name.
2. Add `--color-my-token: var(--my-token);` to the `@theme inline` block.
3. If it is used as text/background or a control boundary, add the pair(s) to `PAIRS` in `scripts/check-theme.mjs`.
4. If the token is brand-related and must change per palette, add it to `PALETTE_TOKENS` and to every palette block (light + dark).
5. Run `npm run check:theme`. Use the new utility (`bg-my-token`) in components; never raw values.

### Add a color palette

1. Add an entry to `PALETTES` in `src/lib/palettes.ts` with a unique kebab-case `id` (`<family>-<name>`), `name`, `family`, `variant` (`soft` / `classic` / `bold`), and `description`.
2. Add a light block and a paired dark block in `src/styles/theme.css`:

   ```css
   [data-palette='blue-cobalt'] {
     /* seven brand tokens */
   }

   .dark[data-palette='blue-cobalt'],
   .dark [data-palette='blue-cobalt'] {
     /* seven dark brand tokens */
   }
   ```

3. Run `npm run check:theme`; it reports any missing token, unresolvable color, or contrast failure per mode.
4. The header menus and `ThemePanel` pick up the new palette automatically from `PALETTES`. A new family also needs an entry in `PALETTE_FAMILIES`, and the checker requires one palette per family × type.

### Add a base component

1. Create `src/components/ui/BaseName.tsx` using semantic tokens and existing primitives; put interactive/overlay behavior on an accessible primitive (Radix) rather than hand-rolling focus management.
2. Export it and its prop types from `src/components/ui/index.ts`.
3. If it is part of the mandatory UI contract, add it to `REQUIRED_COMPONENTS` in `scripts/check-patterns.mjs`.
4. Add `tests/components/ui/BaseName.test.ts` including `expectNoAxeViolations`. Mirror Vue additions in `src/vue/components/ui/` and `tests/vue/components/ui/`.
5. If it needs an icon, register it in `icons.ts`; never import `lucide-react` elsewhere.

### Use it in a non-Vite React app (for example Next.js)

Copy `src/components/ui/`, `src/components/theme/`, `src/styles/theme.css`, `src/providers/ThemeProvider.tsx`, `src/lib/`, and `src/hooks/useMediaQuery.ts`. Add `'use client';` to the interactive components and to the theme provider. Keep the same Tailwind v4 `@theme inline` / `@custom-variant dark` setup and the two check scripts.

## Notes

- Base primitives contain no built-in UI copy. Labels, placeholders, error messages, loading labels, and close labels are required props so the host app can localize them (for example with `next-intl`, `vue-i18n`, or a tiny dictionary). The palette names/descriptions in `palettes.ts` and the showcase copy are English defaults; move them through your i18n layer if you need multiple locales.
- The showcase references a few real product-ish strings (WCAG URL, demo data); replace them with your product copy/i18n keys.
- Test IDs are intentionally left to the host project; add your own convention (for example `scope.component.element`) when product tests need them.
- Fonts are self-hosted through `@fontsource-variable`; swap the imports in `main.tsx` and the `--font-*` tokens in `theme.css` if you prefer a different pairing.
- Dependency updates: `@types/node` and `lucide-react` are on their latest majors. ESLint stays on 9 because `eslint-plugin-jsx-a11y` (latest) only declares `eslint ^9`; TypeScript stays on 5.9 because `typescript-eslint` and `vue-tsc` do not yet accept TypeScript 7. Renovate will open PRs when those peers catch up.
- SQLite files (`server/*.db`), `.env`, `server/generated/`, `storybook-static/`, and Playwright reports are gitignored. Commit the Prisma migration folder, not the database.
