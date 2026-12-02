<script lang="ts">
	import { scrollTo } from '#lib/animations/index.ts';
	import {
		Accordion,
		Alert,
		Badge,
		Button,
		Card,
		Container,
		IconButton,
		Table,
		Tabs,
		type AccordionItem,
		type Column,
		type TabItem
	} from '#lib/components/index.ts';
	import { config } from '#lib/config/env.ts';
	import { Icon, type IconName } from '#lib/icons/index.ts';
	import { toast } from '#lib/stores/index.ts';

	interface SectionLink {
		id: string;
		label: string;
		icon: IconName;
	}

	const sections: SectionLink[] = [
		{ id: 'quick-start', label: 'Quick start', icon: 'rocket' },
		{ id: 'architecture', label: 'Monorepo layout', icon: 'app-window' },
		{ id: 'auth-flow', label: 'JWT & refresh tokens', icon: 'lock' },
		{ id: 'api-reference', label: 'REST API reference', icon: 'globe' },
		{ id: 'database', label: 'Prisma ORM & Postgres', icon: 'database' },
		{ id: 'frontend', label: 'Frontend & UI kit', icon: 'palette' },
		{ id: 'faq', label: 'FAQ', icon: 'info-circle' }
	];

	interface ScriptRow {
		command: string;
		scope: string;
		description: string;
	}

	const scriptColumns: Column<ScriptRow>[] = [
		{ key: 'command', header: 'Command', cell: commandCell },
		{ key: 'scope', header: 'Scope' },
		{ key: 'description', header: 'What it does' }
	];

	const scriptRows: ScriptRow[] = [
		{
			command: 'pnpm dev',
			scope: 'Monorepo',
			description: 'Run apps/api and apps/web concurrently'
		},
		{
			command: 'pnpm build',
			scope: 'Monorepo',
			description: 'Compile Express dist/ and static web build/'
		},
		{
			command: 'pnpm check',
			scope: 'Monorepo',
			description: 'Run tsc --noEmit (API) and svelte-check (Web)'
		},
		{
			command: 'pnpm lint',
			scope: 'Monorepo',
			description: 'Run ESLint & Prettier across all apps'
		},
		{
			command: 'pnpm test',
			scope: 'Monorepo',
			description: 'Run Vitest + Supertest API and Web server tests'
		},
		{
			command: 'pnpm db:generate',
			scope: 'Prisma 8',
			description: 'Emit contract.json & contract.d.ts from contract.prisma'
		},
		{
			command: 'pnpm db:migrate',
			scope: 'Prisma 8',
			description: 'Apply pending migrations to PostgreSQL'
		},
		{
			command: 'pnpm db:seed',
			scope: 'Database',
			description: 'Seed demo@example.com and sample posts'
		},
		{
			command: 'pnpm db:studio',
			scope: 'Prisma 8',
			description: 'Open Prisma Studio database browser'
		}
	];

	interface EndpointRow {
		method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
		path: string;
		auth: string;
		summary: string;
	}

	const endpointColumns: Column<EndpointRow>[] = [
		{ key: 'method', header: 'Method', cell: methodCell },
		{ key: 'path', header: 'Endpoint', cell: pathCell },
		{ key: 'auth', header: 'Auth' },
		{ key: 'summary', header: 'Description' }
	];

	const authEndpoints: EndpointRow[] = [
		{
			method: 'POST',
			path: '/api/v1/auth/register',
			auth: 'Public',
			summary: 'Create user (bcryptjs hash), set httpOnly refresh cookie, return accessToken + user'
		},
		{
			method: 'POST',
			path: '/api/v1/auth/login',
			auth: 'Public',
			summary:
				'Verify credentials, start token family, set refresh cookie, return accessToken + user'
		},
		{
			method: 'POST',
			path: '/api/v1/auth/refresh',
			auth: 'Cookie / Body',
			summary: 'Rotate refresh token in a DB transaction; revokes family if reuse is detected'
		},
		{
			method: 'POST',
			path: '/api/v1/auth/logout',
			auth: 'Cookie / Body',
			summary: 'Revoke current refresh token and clear refresh_token cookie'
		},
		{
			method: 'POST',
			path: '/api/v1/auth/logout-all',
			auth: 'Bearer JWT',
			summary: 'Revoke all active refresh tokens for the authenticated user'
		},
		{
			method: 'GET',
			path: '/api/v1/auth/me',
			auth: 'Bearer JWT',
			summary: 'Return the authenticated user profile from PostgreSQL'
		}
	];

	const postEndpoints: EndpointRow[] = [
		{
			method: 'GET',
			path: '/api/v1/posts',
			auth: 'Optional JWT',
			summary: 'Paginated list (?page, ?limit, ?search, ?mine=true) with author info'
		},
		{
			method: 'GET',
			path: '/api/v1/posts/:id',
			auth: 'Public',
			summary: 'Fetch single post by UUID with author details'
		},
		{
			method: 'POST',
			path: '/api/v1/posts',
			auth: 'Bearer JWT',
			summary: 'Create post (title, body, published?) for current user'
		},
		{
			method: 'PATCH',
			path: '/api/v1/posts/:id',
			auth: 'Owner / ADMIN',
			summary: 'Update title, body, or published flag'
		},
		{
			method: 'DELETE',
			path: '/api/v1/posts/:id',
			auth: 'Owner / ADMIN',
			summary: 'Delete post from PostgreSQL (returns 204)'
		}
	];

	const healthEndpoints: EndpointRow[] = [
		{
			method: 'GET',
			path: '/api/v1/health',
			auth: 'Public',
			summary: 'Run a lightweight PostgreSQL query and return { status, database, timestamp }'
		}
	];

	const apiTabs: TabItem[] = [
		{ id: 'auth', label: 'Auth (/auth)', icon: 'lock' },
		{ id: 'posts', label: 'Posts (/posts)', icon: 'database' },
		{ id: 'health', label: 'Health (/health)', icon: 'check-circle' }
	];

	let activeApiTab = $state('auth');

	const setupCommands = `pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev`;

	const monorepoTree = `svelte-boilerplate-fullstack/
├── package.json              # Workspace scripts & concurrently runner
├── pnpm-workspace.yaml       # apps/* workspace config
└── apps/
    ├── api/                  # Express 5 + TypeScript + Prisma ORM 8 + PostgreSQL
    │   ├── .env              # PORT=3001, DATABASE_URL, JWT secrets
    │   ├── src/
    │   │   ├── app.ts        # Helmet, CORS, cookie-parser, rate limit, routes
    │   │   ├── server.ts     # HTTP listener + graceful db.close() shutdown
    │   │   ├── config/env.ts # Zod-validated environment schema
    │   │   ├── middleware/   # auth.ts, validate.ts, error-handler.ts
    │   │   ├── prisma/       # contract.prisma, db.ts, migrations/, seed.ts
    │   │   ├── routes/       # health.routes.ts, auth.routes.ts, posts.routes.ts
    │   │   ├── services/     # auth.service.ts, posts.service.ts
    │   │   └── utils/        # errors.ts, jwt.ts, password.ts
    │   └── tests/api.test.ts # Vitest + Supertest integration suite
    └── web/                  # Svelte 5 + SvelteKit 3 SPA + Tailwind CSS v4
        ├── .env              # API_URL=http://localhost:3001/api/v1
        └── src/
            ├── env.ts        # defineEnvVars ($app/env/public)
            ├── lib/api/      # Fetch client with 401 single-flight refresh retry
            ├── lib/stores/   # auth.svelte.ts, theme.svelte.ts, toast.svelte.ts
            ├── lib/components/
            └── routes/       # /, /components, /api-demo, /login, /register, /docs`;

	const prismaSnippet = `// apps/api/src/prisma/contract.prisma (Prisma ORM 8)
enum Role { USER ADMIN }

model User {
  id            Uuid               @id @onCreate(uuid(7))
  email         String             @unique
  name          String
  passwordHash  String
  role          Role               @default(USER)
  posts         Post[]
  refreshTokens RefreshToken[]
}

model RefreshToken {
  id             Uuid      @id @onCreate(uuid(7))
  tokenHash      String    @unique
  family         String
  userId         Uuid
  expiresAt      DateTime
  revokedAt      DateTime?
  replacedByHash String?
}`;

	const refreshClientSnippet = `// apps/web/src/lib/api/client.ts
if (response.status === 401 && !skipAuth && !skipRefresh && hooks.onRefreshToken) {
  const refreshed = await tryRefreshToken(); // deduplicated single-flight refresh
  if (refreshed) {
    return request<T>(method, path, { ...options, skipRefresh: true });
  }
}`;

	const faqItems: AccordionItem[] = [
		{
			title: 'How does JWT refresh token rotation & reuse detection work?',
			content:
				'Each login creates a token family UUID. Calling POST /api/v1/auth/refresh revokes the current hashed RefreshToken row and inserts a replacement in a single database transaction. If a previously revoked token is ever presented again, the API immediately revokes every active token in that family and returns 401.',
			open: true
		},
		{
			title: 'Why is the access token stored in memory instead of localStorage?',
			content:
				'Storing the short-lived access token (15m) in reactive Svelte state protects it from persistent XSS reads, while the 7-day refresh token stays in an httpOnly, SameSite=Lax cookie scoped to /api/v1/auth. On page reload, auth.init() checks a non-sensitive session flag and silently restores the session via /auth/refresh.'
		},
		{
			title: 'What should I change before deploying to HTTPS production?',
			content:
				'Set NODE_ENV=production, COOKIE_SECURE=true, strong 32+ character JWT_ACCESS_SECRET and JWT_REFRESH_SECRET values, your production frontend origin in CORS_ORIGIN, and your production API_URL in apps/web/.env.'
		},
		{
			title: 'How do Prisma ORM 8 contract changes work?',
			content:
				'Edit apps/api/src/prisma/contract.prisma, run pnpm --filter api db:generate to emit contract.json and contract.d.ts, run pnpm --filter api db:plan --name <change> to generate SQL migrations under migrations/app/, and apply with pnpm db:migrate.'
		}
	];

	async function copyText(text: string, label: string) {
		try {
			await navigator.clipboard.writeText(text);
			toast.success('Copied', `${label} copied to clipboard.`);
		} catch {
			toast.error('Copy failed', 'Clipboard access is unavailable in this context.');
		}
	}
</script>

<svelte:head>
	<title>Documentation — {config.appName}</title>
</svelte:head>

<Container size="xl" class="py-12">
	<div class="border-b pb-8">
		<Badge variant="primary"><Icon name="terminal" size={14} /> Fullstack Boilerplate Docs</Badge>
		<h1 class="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
			{config.appName} Documentation
		</h1>
		<p class="mt-3 max-w-2xl text-base text-muted">
			Architecture, JWT access &amp; refresh token flow, REST API reference, Prisma ORM 8 +
			PostgreSQL setup, and Svelte 5 frontend guide.
		</p>
		<div class="mt-6 flex flex-wrap gap-3">
			<Button href="/api-demo" icon="database">Try live PostgreSQL demo</Button>
			<Button href="/login" variant="outline" icon="log-in">Sign in</Button>
			<Button href="/components" variant="ghost" icon="app-window">Component gallery</Button>
		</div>
	</div>

	<div class="mt-10 grid gap-10 lg:grid-cols-[15rem_1fr]">
		<aside class="hidden lg:block">
			<nav class="sticky top-24 space-y-1" aria-label="Documentation sections">
				<p class="px-3 pb-2 text-xs font-semibold tracking-wider text-muted uppercase">
					On this page
				</p>
				{#each sections as sec (sec.id)}
					<button
						type="button"
						onclick={() => scrollTo(`#${sec.id}`, -88)}
						class="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
					>
						<Icon name={sec.icon} size={16} />
						{sec.label}
					</button>
				{/each}
			</nav>
		</aside>

		<div class="min-w-0 space-y-14">
			<section id="quick-start" class="scroll-mt-24 space-y-5">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">Quick start</h2>
					<p class="mt-1 text-sm text-muted">
						Bootstrap dependencies, Prisma contract, PostgreSQL migrations, seed data, and run both
						apps together.
					</p>
				</div>

				<Alert variant="info" title="Seeded demo account">
					Running <code>pnpm db:seed</code> creates <code>demo@example.com</code> with password
					<code>Password123!</code> and 3 sample posts in PostgreSQL.
				</Alert>

				<Card>
					<div class="flex items-center justify-between gap-2 pb-3">
						<span class="text-xs font-medium text-muted">Workspace setup</span>
						<IconButton
							icon="copy"
							label="Copy setup commands"
							size="sm"
							onclick={() => copyText(setupCommands, 'Setup commands')}
						/>
					</div>
					<pre
						class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
							>{setupCommands}</code
						></pre>
				</Card>

				<Table columns={scriptColumns} rows={scriptRows} rowKey={(r: ScriptRow) => r.command} />
			</section>

			<section id="architecture" class="scroll-mt-24 space-y-4">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">Monorepo layout</h2>
					<p class="mt-1 text-sm text-muted">
						Two pnpm workspace apps: <code>apps/api</code> (port 3001) and <code>apps/web</code> (port
						5173).
					</p>
				</div>

				<Card>
					<div class="flex items-center justify-between gap-2 pb-3">
						<span class="text-xs font-medium text-muted">Directory structure</span>
						<IconButton
							icon="copy"
							label="Copy monorepo layout"
							size="sm"
							onclick={() => copyText(monorepoTree, 'Monorepo layout')}
						/>
					</div>
					<pre
						class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
							>{monorepoTree}</code
						></pre>
				</Card>
			</section>

			<section id="auth-flow" class="scroll-mt-24 space-y-5">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">JWT access &amp; refresh token flow</h2>
					<p class="mt-1 text-sm text-muted">
						Stateless short-lived access JWTs combined with stateful, rotated refresh tokens stored
						hashed in PostgreSQL.
					</p>
				</div>

				<div class="grid gap-4 sm:grid-cols-3">
					<Card title="1. Access token (15m)">
						<p class="text-sm text-muted">
							Signed with <code>JWT_ACCESS_SECRET</code>, held in memory in
							<code>auth.svelte.ts</code>, and sent via
							<code>Authorization: Bearer &lt;token&gt;</code>.
						</p>
					</Card>
					<Card title="2. Refresh cookie (7d)">
						<p class="text-sm text-muted">
							Signed with <code>JWT_REFRESH_SECRET</code>, stored as an <code>httpOnly</code> cookie
							scoped to <code>/api/v1/auth</code>, and persisted as a SHA-256 hash in PostgreSQL.
						</p>
					</Card>
					<Card title="3. Auto-retry &amp; rotation">
						<p class="text-sm text-muted">
							On a <code>401</code> response, <code>client.ts</code> deduplicates a single
							<code>/auth/refresh</code> call and retries the original request seamlessly.
						</p>
					</Card>
				</div>

				<Card>
					<div class="flex items-center justify-between gap-2 pb-3">
						<span class="text-xs font-medium text-muted">Single-flight 401 refresh retry</span>
						<IconButton
							icon="copy"
							label="Copy refresh retry snippet"
							size="sm"
							onclick={() => copyText(refreshClientSnippet, 'Refresh retry snippet')}
						/>
					</div>
					<pre
						class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
							>{refreshClientSnippet}</code
						></pre>
				</Card>
			</section>

			<section id="api-reference" class="scroll-mt-24 space-y-4">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">REST API reference</h2>
					<p class="mt-1 text-sm text-muted">
						Base URL: <code>{config.apiUrl}</code>. All payloads are validated with Zod and errors
						return structured JSON <code>{`{ code, message, details? }`}</code>.
					</p>
				</div>

				<Card>
					<Tabs items={apiTabs} bind:value={activeApiTab}>
						{#snippet panel(tabId)}
							{#if tabId === 'auth'}
								<Table
									columns={endpointColumns}
									rows={authEndpoints}
									rowKey={(r: EndpointRow) => r.path}
								/>
							{:else if tabId === 'posts'}
								<Table
									columns={endpointColumns}
									rows={postEndpoints}
									rowKey={(r: EndpointRow) => `${r.method}:${r.path}`}
								/>
							{:else}
								<Table
									columns={endpointColumns}
									rows={healthEndpoints}
									rowKey={(r: EndpointRow) => r.path}
								/>
							{/if}
						{/snippet}
					</Tabs>
				</Card>
			</section>

			<section id="database" class="scroll-mt-24 space-y-4">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">Prisma ORM 8 &amp; PostgreSQL</h2>
					<p class="mt-1 text-sm text-muted">
						Contract-first workflow using <code>contract.prisma</code> and
						<code>@prisma/orm-postgres</code> namespace-qualified queries (<code>
							db.orm.public.*
						</code>).
					</p>
				</div>

				<Card>
					<div class="flex items-center justify-between gap-2 pb-3">
						<span class="text-xs font-medium text-muted">apps/api/src/prisma/contract.prisma</span>
						<IconButton
							icon="copy"
							label="Copy Prisma schema"
							size="sm"
							onclick={() => copyText(prismaSnippet, 'Prisma schema')}
						/>
					</div>
					<pre
						class="overflow-x-auto rounded-lg bg-surface-muted p-4 font-mono text-xs leading-relaxed"><code
							>{prismaSnippet}</code
						></pre>
				</Card>
			</section>

			<section id="frontend" class="scroll-mt-24 space-y-4">
				<div class="flex flex-wrap items-end justify-between gap-3">
					<div>
						<h2 class="text-2xl font-bold tracking-tight">Frontend stack &amp; UI kit</h2>
						<p class="mt-1 text-sm text-muted">
							Svelte 5 runes, SvelteKit 3 static SPA, Tailwind CSS v4 tokens, 28 custom components,
							Iconoir icons, GSAP, Motion, and Lenis.
						</p>
					</div>
					<Button href="/components" variant="outline" size="sm" iconRight="arrow-right">
						Browse 28 components
					</Button>
				</div>

				<div class="grid gap-4 sm:grid-cols-2">
					<Card title="Routes included">
						<ul class="space-y-2 text-sm text-muted">
							<li><code>/</code> — Hero landing page with GSAP &amp; countUp stats</li>
							<li><code>/components</code> — Interactive showcase for all UI components</li>
							<li><code>/api-demo</code> — Authenticated PostgreSQL posts CRUD + JWT tools</li>
							<li>
								<code>/login</code> &amp; <code>/register</code> — Auth forms with demo quick-fill
							</li>
							<li><code>/docs</code> — Fullstack documentation page</li>
						</ul>
					</Card>
					<Card title="Libraries &amp; tooling">
						<ul class="space-y-2 text-sm text-muted">
							<li>
								<strong>Icons</strong> — Curated Iconoir SVG registry (<code>&lt;Icon /&gt;</code>)
							</li>
							<li>
								<strong>Animations</strong> — GSAP timelines, Motion actions, Lenis smooth scroll
							</li>
							<li>
								<strong>State</strong> — Svelte 5 rune stores (<code>auth</code>,
								<code>theme</code>, <code>toast</code>)
							</li>
							<li><strong>Testing</strong> — Vitest + Supertest (API) &amp; Vitest (Web)</li>
						</ul>
					</Card>
				</div>
			</section>

			<section id="faq" class="scroll-mt-24 space-y-4">
				<div>
					<h2 class="text-2xl font-bold tracking-tight">Frequently asked questions</h2>
				</div>
				<Accordion items={faqItems} />
			</section>
		</div>
	</div>
</Container>

{#snippet commandCell(row: ScriptRow)}
	<code class="rounded bg-surface-muted px-2 py-0.5 font-mono text-xs font-medium">
		{row.command}
	</code>
{/snippet}

{#snippet methodCell(row: EndpointRow)}
	<Badge
		variant={row.method === 'GET'
			? 'info'
			: row.method === 'POST'
				? 'success'
				: row.method === 'PATCH'
					? 'warning'
					: 'danger'}
	>
		{row.method}
	</Badge>
{/snippet}

{#snippet pathCell(row: EndpointRow)}
	<code class="font-mono text-xs font-medium">{row.path}</code>
{/snippet}
