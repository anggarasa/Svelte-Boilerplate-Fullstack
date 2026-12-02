<script lang="ts">
	import { Icon } from '../../icons';
	import { cn } from '../../utils/cn';

	interface Props {
		page?: number;
		totalPages: number;
		/** Max number buttons shown around the current page. */
		siblings?: number;
		onchange?: (page: number) => void;
		class?: string;
	}

	let {
		page = $bindable(1),
		totalPages,
		siblings = 1,
		onchange,
		class: className
	}: Props = $props();

	const pages = $derived.by(() => {
		const wanted = [1, totalPages];
		for (let i = page - siblings; i <= page + siblings; i++) wanted.push(i);
		const sorted = [...new Set(wanted)]
			.filter((n) => n >= 1 && n <= totalPages)
			.sort((a, b) => a - b);
		const out: (number | '…')[] = [];
		sorted.forEach((n, i) => {
			if (i > 0 && n - sorted[i - 1] > 1) out.push('…');
			out.push(n);
		});
		return out;
	});

	function go(next: number) {
		if (next < 1 || next > totalPages || next === page) return;
		page = next;
		onchange?.(next);
	}

	const btn =
		'inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-40';
</script>

<nav aria-label="Pagination" class={cn('flex items-center gap-1', className)}>
	<button
		type="button"
		class={cn(btn, 'hover:bg-surface-muted')}
		disabled={page <= 1}
		aria-label="Previous page"
		onclick={() => go(page - 1)}
	>
		<Icon name="nav-arrow-left" size={18} />
	</button>
	{#each pages as p, i (i)}
		{#if p === '…'}
			<span class="px-1 text-muted">…</span>
		{:else}
			<button
				type="button"
				class={cn(
					btn,
					p === page ? 'bg-primary text-primary-foreground' : 'hover:bg-surface-muted'
				)}
				aria-current={p === page ? 'page' : undefined}
				onclick={() => go(p)}
			>
				{p}
			</button>
		{/if}
	{/each}
	<button
		type="button"
		class={cn(btn, 'hover:bg-surface-muted')}
		disabled={page >= totalPages}
		aria-label="Next page"
		onclick={() => go(page + 1)}
	>
		<Icon name="nav-arrow-right" size={18} />
	</button>
</nav>
