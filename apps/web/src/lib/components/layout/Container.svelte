<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../utils/cn';

	let {
		size = 'lg',
		class: className,
		children
	}: { size?: 'sm' | 'md' | 'lg' | 'xl'; class?: string; children: Snippet } = $props();

	const sizes = { sm: 'max-w-3xl', md: 'max-w-5xl', lg: 'max-w-6xl', xl: 'max-w-7xl' };
</script>

<div class={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', sizes[size], className)}>
	{@render children()}
</div>
