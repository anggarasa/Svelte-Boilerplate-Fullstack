<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cn } from '../../utils/cn';

	type Variant = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

	let {
		variant = 'neutral',
		class: className,
		children
	}: { variant?: Variant; class?: string; children: Snippet } = $props();

	const variants: Record<Variant, string> = {
		neutral: 'bg-surface-muted text-foreground',
		primary: 'bg-primary/12 text-primary',
		success: 'bg-success/15 text-success',
		warning: 'bg-warning/20 text-warning',
		danger: 'bg-danger/15 text-danger',
		info: 'bg-info/15 text-info'
	};
</script>

<span
	class={cn(
		'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
		variants[variant],
		className
	)}
>
	{@render children()}
</span>
