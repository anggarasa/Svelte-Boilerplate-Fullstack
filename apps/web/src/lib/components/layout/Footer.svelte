<script lang="ts">
	import { config } from '../../config/env';
	import Container from './Container.svelte';
</script>

<footer class="mt-24 border-t py-8">
	<Container
		size="xl"
		class="flex flex-col items-center justify-between gap-2 text-sm text-muted sm:flex-row"
	>
		<p>© {new Date().getFullYear()} {config.appName}. Built with SvelteKit.</p>
		<p>
			Icons by <a
				class="underline underline-offset-4 hover:text-foreground"
				href="https://iconoir.com"
				target="_blank"
				rel="noreferrer"
			>
				Iconoir
			</a>
		</p>
	</Container>
</footer>
