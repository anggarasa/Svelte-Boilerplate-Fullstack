<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import { cn } from '../../utils/cn';
	import { uid } from '../../utils/format';
	import Field from './Field.svelte';

	export interface SelectOption {
		value: string | number;
		label: string;
		disabled?: boolean;
	}

	interface Props extends Omit<HTMLSelectAttributes, 'value' | 'id' | 'required'> {
		id?: string;
		required?: boolean;
		value?: string | number | null;
		options: SelectOption[];
		placeholder?: string;
		label?: string;
		hint?: string;
		error?: string;
	}

	let {
		value = $bindable(),
		options,
		placeholder,
		label,
		hint,
		error,
		id = uid('select'),
		required,
		class: className,
		...rest
	}: Props = $props();
</script>

<Field {id} {label} {hint} {error} {required}>
	<select
		{id}
		bind:value
		{required}
		aria-invalid={error ? true : undefined}
		class={cn(
			'h-10 w-full rounded-lg border bg-surface py-0 pr-9 pl-3 text-sm shadow-xs transition-colors',
			'focus:border-primary focus:ring-4 focus:ring-ring focus:outline-none',
			'disabled:cursor-not-allowed disabled:opacity-50',
			error && 'border-danger',
			className
		)}
		{...rest}
	>
		{#if placeholder}<option value="" disabled selected={value == null || value === ''}>
				{placeholder}
			</option>{/if}
		{#each options as option (option.value)}
			<option value={option.value} disabled={option.disabled}>{option.label}</option>
		{/each}
	</select>
</Field>
