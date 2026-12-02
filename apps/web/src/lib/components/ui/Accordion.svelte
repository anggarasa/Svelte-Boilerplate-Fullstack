<script lang="ts">
	import { Icon } from '../../icons';
	import { cn } from '../../utils/cn';

	export interface AccordionItem {
		title: string;
		content: string;
		open?: boolean;
	}

	let { items, class: className }: { items: AccordionItem[]; class?: string } = $props();
</script>

<div class={cn('divide-y rounded-xl border', className)}>
	{#each items as item (item.title)}
		<details class="group" open={item.open}>
			<summary
				class="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-medium marker:hidden [&::-webkit-details-marker]:hidden"
			>
				{item.title}
				<Icon
					name="nav-arrow-down"
					size={18}
					class="text-muted transition-transform duration-200 group-open:rotate-180"
				/>
			</summary>
			<p class="px-5 pb-4 text-sm leading-relaxed text-muted">{item.content}</p>
		</details>
	{/each}
</div>
