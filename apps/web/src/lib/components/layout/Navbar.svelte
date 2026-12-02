<script lang="ts">
	import { slide } from 'svelte/transition';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { config } from '../../config/env';
	import { Icon } from '../../icons';
	import { auth } from '../../stores/auth.svelte';
	import { toast } from '../../stores/toast.svelte';
	import { cn } from '../../utils/cn';
	import Avatar from '../ui/Avatar.svelte';
	import Button from '../ui/Button.svelte';
	import Dropdown, { type DropdownItem } from '../ui/Dropdown.svelte';
	import IconButton from '../ui/IconButton.svelte';
	import Container from './Container.svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	interface NavLink {
		href: string;
		label: string;
	}

	let { links }: { links: NavLink[] } = $props();
	let menuOpen = $state(false);

	const isActive = (href: string) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);

	async function handleLogout(allDevices = false) {
		if (allDevices) {
			await auth.logoutAll();
			toast.info('Signed out', 'All active sessions have been revoked.');
		} else {
			await auth.logout();
			toast.info('Signed out', 'Your session has been closed.');
		}
		menuOpen = false;
	}

	const userMenuItems: DropdownItem[] = [
		{
			label: 'Posts & API demo',
			icon: 'database',
			onselect: () => void goto('/api-demo')
		},
		{
			label: 'Sign out',
			icon: 'log-out',
			onselect: () => void handleLogout(false)
		},
		{
			label: 'Sign out all devices',
			icon: 'lock',
			danger: true,
			onselect: () => void handleLogout(true)
		}
	];

	// Close the mobile menu after navigating.
	$effect(() => {
		void page.url.pathname;
		menuOpen = false;
	});
</script>

<header class="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
	<Container size="xl" class="flex h-16 items-center justify-between">
		<a href="/" class="flex items-center gap-2 font-semibold tracking-tight">
			<span
				class="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
			>
				<Icon name="flash" size={18} />
			</span>
			{config.appName}
		</a>

		<nav class="hidden items-center gap-1 md:flex" aria-label="Main">
			{#each links as link (link.href)}
				<a
					href={link.href}
					aria-current={isActive(link.href) ? 'page' : undefined}
					class={cn(
						'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
						isActive(link.href)
							? 'bg-surface-muted text-foreground'
							: 'text-muted hover:text-foreground'
					)}
				>
					{link.label}
				</a>
			{/each}
		</nav>

		<div class="flex items-center gap-2">
			<ThemeToggle />

			{#if auth.isAuthenticated && auth.user}
				<div class="hidden md:block">
					<Dropdown align="right" items={userMenuItems}>
						{#snippet trigger({ toggle, open, id })}
							<button
								type="button"
								onclick={toggle}
								aria-expanded={open}
								aria-controls={id}
								class="flex cursor-pointer items-center gap-2 rounded-lg border bg-surface px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-surface-muted"
							>
								<Avatar name={auth.user!.name} size="sm" class="size-6 text-[11px]" />
								<span class="max-w-28 truncate">{auth.user!.name}</span>
								<Icon name="nav-arrow-down" size={14} class="text-muted" />
							</button>
						{/snippet}
					</Dropdown>
				</div>
			{:else if auth.initialized}
				<div class="hidden items-center gap-1.5 md:flex">
					<Button href="/login" variant="ghost" size="sm">Sign in</Button>
					<Button href="/register" size="sm">Get started</Button>
				</div>
			{/if}

			<IconButton
				class="md:hidden"
				icon={menuOpen ? 'xmark' : 'menu'}
				label={menuOpen ? 'Close menu' : 'Open menu'}
				aria-expanded={menuOpen}
				onclick={() => (menuOpen = !menuOpen)}
			/>
		</div>
	</Container>

	{#if menuOpen}
		<nav transition:slide={{ duration: 200 }} class="border-t md:hidden" aria-label="Mobile">
			<Container size="xl" class="flex flex-col gap-1 py-3">
				{#each links as link (link.href)}
					<a
						href={link.href}
						class={cn(
							'rounded-lg px-3 py-2.5 text-sm font-medium',
							isActive(link.href) ? 'bg-surface-muted' : 'text-muted'
						)}
					>
						{link.label}
					</a>
				{/each}
				<div class="mt-2 border-t pt-2">
					{#if auth.isAuthenticated && auth.user}
						<div class="flex items-center justify-between px-3 py-2">
							<div class="flex items-center gap-2 text-sm font-medium">
								<Avatar name={auth.user.name} size="sm" />
								<span>{auth.user.name}</span>
							</div>
							<Button variant="ghost" size="sm" icon="log-out" onclick={() => handleLogout(false)}>
								Sign out
							</Button>
						</div>
					{:else}
						<div class="flex gap-2 px-1">
							<Button href="/login" variant="outline" size="sm" class="flex-1">Sign in</Button>
							<Button href="/register" size="sm" class="flex-1">Get started</Button>
						</div>
					{/if}
				</div>
			</Container>
		</nav>
	{/if}
</header>
