<script lang="ts">
	import { flip } from 'svelte/animate';
	import { fly } from 'svelte/transition';
	import { Icon, type IconName } from '../../icons';
	import { toast, type ToastVariant } from '../../stores/toast.svelte';
	import { cn } from '../../utils/cn';

	const styles: Record<ToastVariant, { icon: IconName; color: string }> = {
		info: { icon: 'info-circle', color: 'text-info' },
		success: { icon: 'check-circle', color: 'text-success' },
		warning: { icon: 'warning-triangle', color: 'text-warning' },
		danger: { icon: 'xmark-circle', color: 'text-danger' }
	};
</script>

<div
	class="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
	aria-live="polite"
>
	{#each toast.items as item (item.id)}
		<div
			role="status"
			animate:flip={{ duration: 200 }}
			transition:fly={{ x: 24, duration: 250 }}
			class="pointer-events-auto flex items-start gap-3 rounded-xl border bg-surface p-4 shadow-lg"
		>
			<Icon
				name={styles[item.variant].icon}
				size={20}
				class={cn('mt-0.5', styles[item.variant].color)}
			/>
			<div class="min-w-0 flex-1 text-sm">
				<p class="font-semibold">{item.title}</p>
				{#if item.description}<p class="mt-0.5 text-muted">{item.description}</p>{/if}
			</div>
			<button
				type="button"
				class="cursor-pointer text-muted hover:text-foreground"
				aria-label="Dismiss"
				onclick={() => toast.dismiss(item.id)}
			>
				<Icon name="xmark" size={16} />
			</button>
		</div>
	{/each}
</div>
