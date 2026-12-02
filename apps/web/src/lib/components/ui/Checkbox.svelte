<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { cn } from '../../utils/cn';
	import { uid } from '../../utils/format';

	interface Props extends Omit<HTMLInputAttributes, 'type' | 'children'> {
		checked?: boolean;
		label?: string;
		description?: string;
		children?: Snippet;
	}

	let {
		checked = $bindable(false),
		label,
		description,
		id = uid('checkbox'),
		class: className,
		children,
		...rest
	}: Props = $props();
</script>

<div class={cn('flex items-start gap-3', className)}>
	<input
		{id}
		type="checkbox"
		bind:checked
		class="mt-0.5 size-4.5 cursor-pointer rounded border text-primary focus:ring-4 focus:ring-ring focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
		{...rest}
	/>
	{#if label || children}
		<label for={id} class="cursor-pointer text-sm leading-snug">
			<span class="font-medium">{label}{@render children?.()}</span>
			{#if description}<span class="block text-muted">{description}</span>{/if}
		</label>
	{/if}
</div>
