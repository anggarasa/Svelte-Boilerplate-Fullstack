<script lang="ts">
	import { goto } from '$app/navigation';
	import { getErrorMessage } from '#lib/api/errors.ts';
	import { Alert, Button, Card, Container, Input } from '#lib/components/index.ts';
	import { auth, toast } from '#lib/stores/index.ts';

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let errorMessage = $state<string | null>(null);

	$effect(() => {
		if (auth.isAuthenticated) {
			void goto('/api-demo');
		}
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = null;
		try {
			const user = await auth.register({ name, email, password });
			toast.success('Account created', `Signed in as ${user.name}.`);
			await goto('/api-demo');
		} catch (e) {
			errorMessage = getErrorMessage(e);
		}
	}
</script>

<svelte:head><title>Create account</title></svelte:head>

<Container size="sm" class="py-16">
	<Card
		title="Create account"
		description="Register a new PostgreSQL user via POST /api/v1/auth/register."
	>
		<form class="flex flex-col gap-4" onsubmit={submit}>
			{#if errorMessage}
				<Alert variant="danger" title="Registration failed">{errorMessage}</Alert>
			{/if}

			<Input
				label="Full name"
				icon="user"
				placeholder="Alex Rivera"
				autocomplete="name"
				minlength={2}
				maxlength={80}
				bind:value={name}
				required
			/>

			<Input
				label="Email"
				type="email"
				icon="mail"
				placeholder="alex@example.com"
				autocomplete="email"
				bind:value={email}
				required
			/>

			<Input
				label="Password"
				type="password"
				icon="lock"
				hint="At least 8 characters."
				placeholder="••••••••"
				autocomplete="new-password"
				minlength={8}
				maxlength={128}
				bind:value={password}
				required
			/>

			<div class="flex justify-end pt-1">
				<Button type="submit" loading={auth.loading} icon="plus">Create account</Button>
			</div>
		</form>

		{#snippet footer()}
			<p class="text-sm text-muted">
				Already have an account?
				<a href="/login" class="font-medium text-primary hover:underline">Sign in</a>
			</p>
		{/snippet}
	</Card>
</Container>
