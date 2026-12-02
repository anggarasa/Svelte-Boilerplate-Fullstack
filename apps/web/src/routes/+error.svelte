<script lang="ts">
	import { page } from '$app/state';
	import { Button, Container } from '#lib/components/index.ts';
</script>

<svelte:head><title>{page.status} — Error</title></svelte:head>

<Container size="sm" class="py-32 text-center">
	<p class="text-sm font-semibold text-primary">{page.status}</p>
	<h1 class="mt-2 text-4xl font-bold tracking-tight">
		{page.status === 404 ? 'Page not found' : 'Something went wrong'}
	</h1>
	<p class="mt-4 text-muted">{page.error?.message}</p>
	<Button href="/" class="mt-8" icon="home">Back home</Button>
</Container>
