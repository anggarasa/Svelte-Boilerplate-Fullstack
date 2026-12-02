<script lang="ts">
	import { cn } from '../../utils/cn';
	import { uid } from '../../utils/format';

	interface Props {
		checked?: boolean;
		label?: string;
		disabled?: boolean;
		id?: string;
		class?: string;
		onchange?: (checked: boolean) => void;
	}

	let {
		checked = $bindable(false),
		label,
		disabled = false,
		id = uid('switch'),
		class: className,
		onchange
	}: Props = $props();

	function toggle() {
		checked = !checked;
		onchange?.(checked);
	}
</script>

<div class={cn('inline-flex items-center gap-3', className)}>
	<button
		{id}
		type="button"
		role="switch"
		aria-checked={checked}
		aria-label={label ? undefined : 'Toggle'}
		aria-labelledby={label ? `${id}-label` : undefined}
		{disabled}
		onclick={toggle}
		class={cn(
			'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50',
			checked ? 'bg-primary' : 'bg-border'
		)}
	>
		<span
			class={cn(
				'inline-block size-5 rounded-full bg-white shadow transition-transform duration-200',
				checked ? 'translate-x-5.5' : 'translate-x-0.5'
			)}
		></span>
	</button>
	{#if label}<span id="{id}-label" class="text-sm font-medium">{label}</span>{/if}
</div>
