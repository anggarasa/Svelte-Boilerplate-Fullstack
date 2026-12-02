<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import { cn } from '../../utils/cn';
	import { uid } from '../../utils/format';
	import Field from './Field.svelte';

	interface Props extends Omit<HTMLTextareaAttributes, 'id' | 'required'> {
		id?: string;
		required?: boolean;
		value?: string | null;
		label?: string;
		hint?: string;
		error?: string;
	}

	let {
		value = $bindable(),
		label,
		hint,
		error,
		id = uid('textarea'),
		required,
		rows = 4,
		class: className,
		...rest
	}: Props = $props();
</script>

<Field {id} {label} {hint} {error} {required}>
	<textarea
		{id}
		{rows}
		bind:value
		{required}
		aria-invalid={error ? true : undefined}
		aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
		class={cn(
			'w-full rounded-lg border bg-surface px-3 py-2 text-sm shadow-xs transition-colors placeholder:text-muted',
			'focus:border-primary focus:ring-4 focus:ring-ring focus:outline-none',
			'disabled:cursor-not-allowed disabled:opacity-50',
			error && 'border-danger focus:border-danger',
			className
		)}
		{...rest}></textarea>
</Field>
