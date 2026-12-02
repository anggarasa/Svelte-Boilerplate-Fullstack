<script lang="ts">
	import { cn } from '../../utils/cn';

	interface Props {
		value: number;
		max?: number;
		label?: string;
		class?: string;
	}

	let { value, max = 100, label, class: className }: Props = $props();
	const percent = $derived(Math.min(100, Math.max(0, (value / max) * 100)));
</script>

<div class={cn('w-full', className)}>
	{#if label}
		<div class="mb-1.5 flex justify-between text-sm">
			<span class="font-medium">{label}</span>
			<span class="text-muted">{Math.round(percent)}%</span>
		</div>
	{/if}
	<div
		class="h-2 overflow-hidden rounded-full bg-surface-muted"
		role="progressbar"
		aria-valuenow={value}
		aria-valuemin={0}
		aria-valuemax={max}
		aria-label={label}
	>
		<div
			class="h-full rounded-full bg-primary transition-[width] duration-500"
			style:width="{percent}%"
		></div>
	</div>
</div>
