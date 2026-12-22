# Svelte Fullstack Boilerplate

A production-ready fullstack monorepo combining **Svelte 5 + SvelteKit 3 + Tailwind CSS v4 + TypeScript** on the frontend with **Node.js + Express 5 + TypeScript + Prisma ORM 8 + PostgreSQL** and **JWT access & refresh token authentication** on the backend.

## Workspace Structure

```text
svelte-boilerplate-fullstack/
├── apps/
│   ├── api/                 # Express 5 + TypeScript + Prisma ORM 8 + PostgreSQL
│   │   ├── src/
│   │   │   ├── config/      # Zod-validated environment configuration
│   │   │   ├── middleware/  # Auth (JWT), Zod validation, centralized error handler
│   │   │   ├── prisma/      # contract.prisma, migrations, singleton db, seed
│   │   │   ├── routes/      # /api/v1/health, /api/v1/auth, /api/v1/posts
│   │   │   ├── services/    # Auth (rotation + reuse detection) & Posts business logic
│   │   │   └── utils/       # AppError, JWT helpers, scrypt password hashing
│   │   └── tests/           # Vitest + Supertest integration tests against PostgreSQL
│   └── web/                 # Svelte 5 + SvelteKit 3 SPA + Tailwind CSS v4
│       └── src/
│           ├── env.ts       # SvelteKit 3 defineEnvVars ($app/env/public)
│           ├── lib/
│           │   ├── animations/  # GSAP, Motion, Lenis smooth scroll
│           │   ├── api/         # Typed fetch client with 401 single-flight refresh retry
│           │   ├── components/  # 28 custom UI & layout components
│           │   ├── icons/       # Iconoir SVG icon registry
│           │   └── stores/      # Auth, theme, and toast Svelte 5 rune stores
│           └── routes/          # /, /components, /api-demo, /login, /register
└── package.json             # pnpm workspace scripts
```

## Quick Start

1. **Install dependencies**

```bash
pnpm install
```

2. **Configure environment files**

- Backend (`apps/api/.env` — copy from `apps/api/.env.example`):
  - `DATABASE_URL="postgresql://postgres:GANTI_SANDI@127.0.0.1:5432/svelte_boilerplate_fullstack"`
  - `CORS_ORIGIN=http://localhost:5173`
  - `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (at least 16 characters each)
- Frontend (`apps/web/.env` — copy from `apps/web/.env.example`):
  - `API_URL=http://localhost:3001/api/v1`

3. **Prepare PostgreSQL & Prisma**

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

Seeded demo account: `demo@example.com` / `Password123!`

4. **Run frontend and backend together**

```bash
pnpm dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3001/api/v1`

## Useful Scripts

- `pnpm dev` — Run `apps/api` and `apps/web` concurrently
- `pnpm check` — TypeScript + `svelte-check` across all apps
- `pnpm lint` — ESLint & Prettier checks across all apps
- `pnpm build` — Build both backend (`dist/`) and frontend (`build/`)
- `pnpm test` — Run API integration tests and frontend unit tests
- `pnpm db:studio` — Open Prisma Studio
