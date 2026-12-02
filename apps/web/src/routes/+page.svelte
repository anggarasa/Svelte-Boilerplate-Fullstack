<script lang="ts">
	import { onMount } from 'svelte';
	import { Badge, Button, Card, Container } from '#lib/components/index.ts';
	import {
		countUp,
		gsap,
		prefersReducedMotion,
		reveal,
		revealChildren
	} from '#lib/animations/index.ts';
	import { Icon, type IconName } from '#lib/icons/index.ts';
	import { config } from '#lib/config/env.ts';
	import { auth } from '#lib/stores/index.ts';

	let hero = $state<HTMLElement>();

	// GSAP: orchestrated hero entrance + floating blob.
	onMount(() => {
		if (!hero || prefersReducedMotion()) return;
		const ctx = gsap.context(() => {
			gsap
				.timeline({ defaults: { ease: 'power3.out' } })
				.from('[data-hero]', { y: 32, opacity: 0, duration: 0.8, stagger: 0.12 });
			gsap.to('[data-blob]', {
				y: -18,
				duration: 3,
				ease: 'sine.inOut',
				yoyo: true,
				repeat: -1,
				stagger: 0.6
			});
		}, hero);
		return () => ctx.revert();
	});

	const features: { icon: IconName; title: string; text: string }[] = [
		{
			icon: 'flash',
			title: 'SvelteKit + Svelte 5',
			text: 'Runes, snippets and file-based routing, configured as a static SPA.'
		},
		{
			icon: 'palette',
			title: 'Tailwind CSS v4',
			text: 'Design tokens, class-based dark mode and a custom component kit.'
		},
		{
			icon: 'lock',
			title: 'JWT Access & Refresh',
			text: 'Short-lived Bearer JWTs paired with rotated httpOnly refresh cookies and reuse detection.'
		},
		{
			icon: 'database',
			title: 'Prisma ORM + PostgreSQL',
			text: 'Type-safe schema, migrations, seeding and transactions backed by PostgreSQL.'
		},
		{
			icon: 'globe',
			title: 'Express + TypeScript API',
			text: 'Zod request validation, Helmet, CORS, rate limiting and centralized error handling.'
		},
		{
			icon: 'play',
			title: 'GSAP, Motion, Lenis & Iconoir',
			text: 'Timelines, scroll-reveal actions, smooth scrolling and 1,300+ Iconoir icons.'
		}
	];

	const stats = [
		{ value: 28, label: 'UI components' },
		{ value: 1300, label: 'Iconoir icons' },
		{ value: 100, label: 'TypeScript end-to-end, %' }
	];
</script>

<svelte:head>
	<title>{config.appName}</title>
</svelte:head>

<section bind:this={hero} class="relative overflow-hidden">
	<div
		data-blob
		class="absolute -top-24 left-1/4 -z-10 size-96 rounded-full bg-primary/20 blur-3xl"
	></div>
	<div
		data-blob
		class="absolute top-32 right-1/4 -z-10 size-72 rounded-full bg-info/20 blur-3xl"
	></div>

	<Container class="py-24 text-center sm:py-32">
		<div data-hero class="mb-6 flex justify-center">
			<Badge variant="primary"><Icon name="rocket" size={14} /> Fullstack boilerplate</Badge>
		</div>
		<h1
			data-hero
			class="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl"
		>
			Ship your next Svelte + Express app <span class="text-primary">faster</span>
		</h1>
		<p data-hero class="mx-auto mt-6 max-w-2xl text-lg text-pretty text-muted">
			Svelte 5, SvelteKit, Tailwind CSS and TypeScript connected to a Node.js + Express backend with
			JWT access &amp; refresh tokens, Prisma ORM and PostgreSQL.
		</p>
		<div data-hero class="mt-10 flex flex-wrap justify-center gap-3">
			<Button href="/api-demo" size="lg" icon="database" iconRight="arrow-right">
				Try PostgreSQL &amp; API demo
			</Button>
			{#if !auth.isAuthenticated}
				<Button href="/login" size="lg" variant="outline" icon="log-in">Sign in</Button>
			{/if}
			<Button href="/components" size="lg" variant="ghost" icon="app-window">
				Browse components
			</Button>
			<Button href="/docs" size="lg" variant="ghost" icon="terminal">Read docs</Button>
		</div>
	</Container>
</section>

<Container class="mt-4">
	<dl class="grid grid-cols-1 gap-4 sm:grid-cols-3" use:revealChildren>
		{#each stats as stat (stat.label)}
			<Card class="text-center">
				<dt class="order-2 text-sm text-muted">{stat.label}</dt>
				<dd class="mt-1 text-4xl font-bold tracking-tight tabular-nums">
					<span use:countUp={stat.value}>0</span>
				</dd>
			</Card>
		{/each}
	</dl>
</Container>

<Container class="mt-24">
	<div class="mb-10 text-center" use:reveal>
		<h2 class="text-3xl font-bold tracking-tight">Everything included</h2>
		<p class="mt-2 text-muted">Frontend UI, auth flow and PostgreSQL backend wired together.</p>
	</div>
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" use:revealChildren={{ stagger: 0.07 }}>
		{#each features as f (f.title)}
			<Card interactive>
				<span
					class="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary/12 text-primary"
				>
					<Icon name={f.icon} size={22} />
				</span>
				<h3 class="font-semibold">{f.title}</h3>
				<p class="mt-1 text-sm text-muted">{f.text}</p>
			</Card>
		{/each}
	</div>
</Container>
