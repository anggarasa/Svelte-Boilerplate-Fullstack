<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../utils/cn';
	import { uid } from '../../utils/format';

	interface Props {
		text: string;
		side?: 'top' | 'bottom';
		children: Snippet;
	}

	let { text, side = 'top', children }: Props = $props();
	const id = uid('tooltip');
</script>

<span class="group relative inline-flex" aria-describedby={id}>
	{@render children()}
	<span
		{id}
		role="tooltip"
		class={cn(
			'pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 shadow-md transition-opacity duration-150',
			'group-focus-within:opacity-100 group-hover:opacity-100',
			side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
		)}
	>
		{text}
	</span>
</span>
