<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { Icon, type IconName } from '../../icons';
	import { cn } from '../../utils/cn';

	interface Props extends HTMLButtonAttributes {
		icon: IconName;
		/** Required accessible name, since there is no visible text. */
		label: string;
		size?: 'sm' | 'md' | 'lg';
		variant?: 'ghost' | 'outline' | 'solid';
	}

	let {
		icon,
		label,
		size = 'md',
		variant = 'ghost',
		type = 'button',
		class: className,
		...rest
	}: Props = $props();

	const sizes = { sm: 'size-8', md: 'size-10', lg: 'size-12' };
	const variants = {
		ghost: 'hover:bg-surface-muted',
		outline: 'border border-border bg-surface hover:bg-surface-muted',
		solid: 'bg-primary text-primary-foreground hover:bg-primary-hover'
	};
</script>

<button
	{type}
	aria-label={label}
	title={label}
	class={cn(
		'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:pointer-events-none disabled:opacity-50',
		sizes[size],
		variants[variant],
		className
	)}
	{...rest}
>
	<Icon name={icon} size={size === 'sm' ? 16 : 20} />
</button>
