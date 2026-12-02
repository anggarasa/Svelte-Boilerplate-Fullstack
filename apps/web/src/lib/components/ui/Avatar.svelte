<script lang="ts">
	import { cn } from '../../utils/cn';
	import { initials } from '../../utils/format';

	interface Props {
		name: string;
		src?: string;
		size?: 'sm' | 'md' | 'lg';
		class?: string;
	}

	let { name, src, size = 'md', class: className }: Props = $props();
	let failed = $state(false);

	const sizes = { sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-lg' };
</script>

<span
	class={cn(
		'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 font-semibold text-primary',
		sizes[size],
		className
	)}
	title={name}
>
	{#if src && !failed}
		<img {src} alt={name} class="size-full object-cover" onerror={() => (failed = true)} />
	{:else}
		{initials(name)}
	{/if}
</span>
