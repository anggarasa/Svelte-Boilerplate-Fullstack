<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '../../utils/cn';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
		title?: string;
		description?: string;
		/** Lift on hover — useful for clickable cards. */
		interactive?: boolean;
		header?: Snippet;
		footer?: Snippet;
		children?: Snippet;
	}

	let {
		title,
		description,
		interactive = false,
		header,
		footer,
		class: className,
		children,
		...rest
	}: Props = $props();
</script>

<div
	class={cn(
		'rounded-card border bg-surface shadow-xs',
		interactive && 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg',
		className
	)}
	{...rest}
>
	{#if header}
		<div class="border-b px-6 py-4">{@render header()}</div>
	{:else if title}
		<div class="px-6 pt-6">
			<h3 class="text-lg font-semibold tracking-tight">{title}</h3>
			{#if description}<p class="mt-1 text-sm text-muted">{description}</p>{/if}
		</div>
	{/if}
	{#if children}
		<div class="p-6">{@render children()}</div>
	{/if}
	{#if footer}
		<div class="border-t px-6 py-4">{@render footer()}</div>
	{/if}
</div>
