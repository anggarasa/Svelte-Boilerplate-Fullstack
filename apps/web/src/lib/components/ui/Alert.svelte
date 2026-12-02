<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Icon, type IconName } from '../../icons';
	import { cn } from '../../utils/cn';

	type Variant = 'info' | 'success' | 'warning' | 'danger';

	interface Props {
		variant?: Variant;
		title?: string;
		dismissible?: boolean;
		class?: string;
		children?: Snippet;
	}

	let {
		variant = 'info',
		title,
		dismissible = false,
		class: className,
		children
	}: Props = $props();
	let open = $state(true);

	const styles: Record<Variant, { box: string; icon: IconName }> = {
		info: { box: 'border-info/30 bg-info/10 text-info', icon: 'info-circle' },
		success: { box: 'border-success/30 bg-success/10 text-success', icon: 'check-circle' },
		warning: { box: 'border-warning/40 bg-warning/10 text-warning', icon: 'warning-triangle' },
		danger: { box: 'border-danger/30 bg-danger/10 text-danger', icon: 'xmark-circle' }
	};
</script>

{#if open}
	<div role="alert" class={cn('flex gap-3 rounded-xl border p-4', styles[variant].box, className)}>
		<Icon name={styles[variant].icon} size={20} class="mt-0.5" />
		<div class="min-w-0 flex-1 text-sm text-foreground">
			{#if title}<p class="font-semibold">{title}</p>{/if}
			{#if children}<div class={cn(title && 'mt-0.5 text-muted')}>{@render children()}</div>{/if}
		</div>
		{#if dismissible}
			<button
				type="button"
				class="cursor-pointer text-muted hover:text-foreground"
				aria-label="Dismiss"
				onclick={() => (open = false)}
			>
				<Icon name="xmark" size={18} />
			</button>
		{/if}
	</div>
{/if}
