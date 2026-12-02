<script lang="ts" module>
	export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
	export type ButtonSize = 'sm' | 'md' | 'lg';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
	import { Icon, type IconName } from '../../icons';
	import { cn } from '../../utils/cn';
	import Spinner from './Spinner.svelte';

	type Props = Omit<HTMLButtonAttributes, 'children'> &
		Omit<HTMLAnchorAttributes, 'children' | 'type'> & {
			variant?: ButtonVariant;
			size?: ButtonSize;
			loading?: boolean;
			icon?: IconName;
			iconRight?: IconName;
			/** Renders an <a> instead of a <button>. */
			href?: string;
			children?: Snippet;
		};

	let {
		variant = 'primary',
		size = 'md',
		loading = false,
		icon,
		iconRight,
		href,
		disabled,
		type = 'button',
		class: className,
		children,
		...rest
	}: Props = $props();

	const variants: Record<ButtonVariant, string> = {
		primary: 'bg-primary text-primary-foreground hover:bg-primary-hover shadow-sm',
		secondary: 'bg-surface-muted text-foreground hover:bg-border',
		outline: 'border border-border bg-surface text-foreground hover:bg-surface-muted',
		ghost: 'text-foreground hover:bg-surface-muted',
		danger: 'bg-danger text-white hover:brightness-110 shadow-sm'
	};
	const sizes: Record<ButtonSize, string> = {
		sm: 'h-8 gap-1.5 px-3 text-sm',
		md: 'h-10 gap-2 px-4 text-sm',
		lg: 'h-12 gap-2 px-6 text-base'
	};
	const iconSize = $derived(size === 'lg' ? 20 : 18);

	const classes = $derived(
		cn(
			'inline-flex cursor-pointer items-center justify-center rounded-lg font-medium whitespace-nowrap transition-all duration-150 select-none active:scale-[0.98]',
			'disabled:pointer-events-none disabled:opacity-50',
			variants[variant],
			sizes[size],
			className
		)
	);
</script>

{#snippet content()}
	{#if loading}
		<Spinner size={iconSize} />
	{:else if icon}
		<Icon name={icon} size={iconSize} />
	{/if}
	{@render children?.()}
	{#if iconRight && !loading}
		<Icon name={iconRight} size={iconSize} />
	{/if}
{/snippet}

{#if href && !disabled}
	<a {href} class={classes} {...rest as HTMLAnchorAttributes}>{@render content()}</a>
{:else}
	<button {type} class={classes} disabled={disabled || loading} {...rest as HTMLButtonAttributes}>
		{@render content()}
	</button>
{/if}
