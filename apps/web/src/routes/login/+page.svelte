<script lang="ts">
	import { goto } from '$app/navigation';
	import { getErrorMessage } from '#lib/api/errors.ts';
	import { Alert, Button, Card, Container, Input } from '#lib/components/index.ts';
	import { auth, toast } from '#lib/stores/index.ts';

	let email = $state('');
	let password = $state('');
	let errorMessage = $state<string | null>(null);

	$effect(() => {
		if (auth.isAuthenticated) {
			void goto('/api-demo');
		}
	});

	function fillDemo() {
		email = 'demo@example.com';
		password = 'Password123!';
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;
		try {
			const user = await auth.login({ email, password });
			toast.success('Welcome back', `Signed in as ${user.name}.`);
			await goto('/api-demo');
		} catch (e) {
			errorMessage = getErrorMessage(e);
		}
	}
</script>

<svelte:head><title>Sign in</title></svelte:head>

<Container size="sm" class="py-16">
	<Card
		title="Sign in"
		description="Authenticate against POST /api/v1/auth/login and receive a JWT access token + httpOnly refresh cookie."
	>
		<form class="flex flex-col gap-4" onsubmit={submit}>
			{#if errorMessage}
				<Alert variant="danger" title="Sign in failed">{errorMessage}</Alert>
			{/if}

			<Input
				label="Email"
				type="email"
				icon="mail"
				placeholder="demo@example.com"
				autocomplete="email"
				bind:value={email}
				required
			/>

			<Input
				label="Password"
				type="password"
				icon="lock"
				placeholder="••••••••"
				autocomplete="current-password"
				bind:value={password}
				required
			/>

			<div class="flex flex-wrap items-center justify-between gap-2 pt-1">
				<Button type="button" variant="ghost" size="sm" onclick={fillDemo}>
					Use seeded demo user
				</Button>
				<Button type="submit" loading={auth.loading} icon="log-in">Sign in</Button>
			</div>
		</form>

		{#snippet footer()}
			<p class="text-sm text-muted">
				Don't have an account?
				<a href="/register" class="font-medium text-primary hover:underline">Create one</a>
			</p>
		{/snippet}
	</Card>
</Container>
