<script lang="ts">
	import './layout.css';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import favicon from '#lib/assets/favicon.svg';
	import { Footer, Navbar, Toaster } from '#lib/components/index.ts';
	import { initSmoothScroll } from '#lib/animations/index.ts';
	import { auth, setupAuth, theme, toast } from '#lib/stores/index.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const links = [
		{ href: '/', label: 'Home' },
		{ href: '/components', label: 'Components' },
		{ href: '/api-demo', label: 'Posts & API' },
		{ href: '/docs', label: 'Docs' }
	];

	onMount(() => {
		const stopTheme = theme.init();
		const stopScroll = initSmoothScroll();
		setupAuth(() => {
			toast.warning('Session expired', 'Please sign in again.');
			void goto(resolve('/login'));
		});
		void auth.init();
		return () => {
			stopTheme();
			stopScroll();
		};
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="flex min-h-dvh flex-col">
	<Navbar {links} />
	<main class="flex-1">
		{@render children()}
	</main>
	<Footer />
</div>
<Toaster />
