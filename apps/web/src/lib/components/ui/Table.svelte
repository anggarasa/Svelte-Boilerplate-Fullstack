<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export interface Column<R> {
		key: string;
		header: string;
		class?: string;
		/** Custom cell renderer; defaults to `row[key]`. */
		cell?: Snippet<[R]>;
	}
</script>

<script lang="ts" generics="T extends object">
	import { cn } from '../../utils/cn';

	interface Props {
		columns: Column<T>[];
		rows: T[];
		rowKey?: (row: T, index: number) => string | number;
		empty?: string;
		class?: string;
	}

	let {
		columns,
		rows,
		rowKey = (_, i) => i,
		empty = 'No data',
		class: className
	}: Props = $props();
</script>

<div class={cn('overflow-x-auto rounded-xl border', className)}>
	<table class="w-full text-left text-sm">
		<thead class="bg-surface-muted text-xs tracking-wide text-muted uppercase">
			<tr>
				{#each columns as col (col.key)}
					<th scope="col" class={cn('px-4 py-3 font-medium', col.class)}>{col.header}</th>
				{/each}
			</tr>
		</thead>
		<tbody class="divide-y">
			{#each rows as row, i (rowKey(row, i))}
				<tr class="transition-colors hover:bg-surface-muted/60">
					{#each columns as col (col.key)}
						<td class={cn('px-4 py-3', col.class)}>
							{#if col.cell}{@render col.cell(row)}{:else}{(row as Record<string, unknown>)[
									col.key
								] ?? '—'}{/if}
						</td>
					{/each}
				</tr>
			{:else}
				<tr><td colspan={columns.length} class="px-4 py-10 text-center text-muted">{empty}</td></tr>
			{/each}
		</tbody>
	</table>
</div>
