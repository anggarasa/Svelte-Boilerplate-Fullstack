# Svelte Boilerplate (Frontend)

Frontend-only starter: **Svelte 5 + SvelteKit 3** (static SPA), **Tailwind CSS v4**, **TypeScript**, a custom component kit,
**Iconoir** icons, **GSAP**, **Motion** and **Lenis** smooth scrolling, plus a typed API layer.

## Getting started

```bash
pnpm install
cp .env.example .env     # set API_URL etc.
pnpm dev                 # http://localhost:5173
```

| Script         | What it does                                       |
| -------------- | -------------------------------------------------- |
| `pnpm dev`     | Dev server                                         |
| `pnpm build`   | Static build → `build/` (SPA, `200.html` fallback) |
| `pnpm preview` | Serve the production build                         |
| `pnpm check`   | `svelte-check` type checking                       |
| `pnpm lint`    | Prettier + ESLint                                  |
| `pnpm format`  | Format everything                                  |
| `pnpm test`    | Vitest (unit + browser component tests)            |

> Browser component tests need Chromium: `pnpm exec playwright install chromium`.

## Structure

```
src/
  env.ts                  # env var declarations (SvelteKit 3)
  routes/                 # pages: / , /components , /api-demo
  lib/
    api/                  # fetch client, errors, types, services/
    components/ui/        # Button, Input, Select, Modal, Tabs, Table, Toaster, ...
    components/layout/    # Navbar, Footer, Container, ThemeToggle
    icons/                # <Icon name="home" /> + registry of Iconoir icons
    animations/           # GSAP setup, Lenis smooth scroll, motion actions
    stores/               # theme, toast, auth (Svelte 5 runes)
    hooks/                # createQuery (reactive data fetching)
    utils/                # cn(), formatters
```

Everything is re-exported from `#lib`:

```svelte
<script lang="ts">
	import { Button, Input, Icon, toast, createQuery, postsService } from '#lib/index.ts';
</script>
```

## API integration

Set `API_URL` in `.env` (declared in `src/env.ts`). Add a service per resource in `src/lib/api/services/`
(see `posts.ts`) and fetch reactively:

```ts
let page = $state(1);
const posts = createQuery((signal) => postsService.list({ _page: page }, { signal }));
// posts.data · posts.loading · posts.error · posts.refetch()
```

The client (`src/lib/api/client.ts`) adds JSON handling, query params, timeouts, cancellation, typed `ApiError`s and a
bearer token from the `auth` store; a 401 triggers the `setupAuth` callback in the root layout.

## Icons (Iconoir)

Only icons listed in `src/lib/icons/registry.ts` are bundled. To add one, import its SVG from
`iconoir/icons/regular/<name>.svg?raw` and add it to the `icons` map; `IconName` updates automatically.

## Animations

- **GSAP** – `import { gsap, ScrollTrigger } from '#lib/animations/index.ts'` (see the hero in `routes/+page.svelte`).
- **Motion** – Svelte actions `use:reveal`, `use:revealChildren` (scroll-in animations); `animate` is used in `Modal`.
- **Lenis** – started in the root layout via `initSmoothScroll()`; it is synced with GSAP's ticker/ScrollTrigger.
- All of them respect `prefers-reduced-motion`.

## Theming

Design tokens live in `src/routes/layout.css` (`--primary`, `--surface`, …) and map to Tailwind colours
(`bg-primary`, `text-muted`, `border-border`, …). Dark mode is class-based and managed by `stores/theme.svelte.ts`.
