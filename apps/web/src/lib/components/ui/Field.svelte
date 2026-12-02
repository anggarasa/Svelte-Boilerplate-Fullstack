<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../utils/cn';

	interface Props {
		/** Must match the `id` of the control rendered inside. */
		id: string;
		label?: string;
		hint?: string;
		error?: string;
		required?: boolean;
		class?: string;
		children: Snippet;
	}

	let { id, label, hint, error, required, class: className, children }: Props = $props();
</script>

<div class={cn('flex flex-col gap-1.5', className)}>
	{#if label}
		<label for={id} class="text-sm font-medium">
			{label}{#if required}<span class="ml-0.5 text-danger" aria-hidden="true">*</span>{/if}
		</label>
	{/if}
	{@render children()}
	{#if error}
		<p id="{id}-error" class="text-sm text-danger" role="alert">{error}</p>
	{:else if hint}
		<p id="{id}-hint" class="text-sm text-muted">{hint}</p>
	{/if}
</div>
