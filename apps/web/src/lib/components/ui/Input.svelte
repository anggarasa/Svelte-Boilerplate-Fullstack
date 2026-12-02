<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { Icon, type IconName } from '../../icons';
	import { cn } from '../../utils/cn';
	import { uid } from '../../utils/format';
	import Field from './Field.svelte';

	interface Props extends Omit<HTMLInputAttributes, 'size' | 'id' | 'required'> {
		id?: string;
		required?: boolean;
		value?: string | number | null;
		label?: string;
		hint?: string;
		error?: string;
		/** Leading Iconoir icon. */
		icon?: IconName;
	}

	let {
		value = $bindable(),
		label,
		hint,
		error,
		icon,
		id = uid('input'),
		required,
		class: className,
		...rest
	}: Props = $props();
</script>

<Field {id} {label} {hint} {error} {required}>
	<div class="relative">
		{#if icon}
			<Icon
				name={icon}
				size={18}
				class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
			/>
		{/if}
		<input
			{id}
			bind:value
			{required}
			aria-invalid={error ? true : undefined}
			aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
			class={cn(
				'h-10 w-full rounded-lg border bg-surface px-3 text-sm shadow-xs transition-colors placeholder:text-muted',
				'focus:border-primary focus:ring-4 focus:ring-ring focus:outline-none',
				'disabled:cursor-not-allowed disabled:opacity-50',
				icon && 'pl-10',
				error && 'border-danger focus:border-danger',
				className
			)}
			{...rest}
		/>
	</div>
</Field>
