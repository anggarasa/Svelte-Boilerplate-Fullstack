<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Icon, type IconName } from '../../icons';
	import { cn } from '../../utils/cn';
	import { uid } from '../../utils/format';

	export interface TabItem {
		id: string;
		label: string;
		icon?: IconName;
	}

	interface Props {
		items: TabItem[];
		value?: string;
		class?: string;
		/** Renders the panel for the active tab id. */
		panel: Snippet<[string]>;
	}

	let { items, value = $bindable(items[0]?.id ?? ''), class: className, panel }: Props = $props();
	const base = uid('tabs');

	function onkeydown(event: KeyboardEvent) {
		const index = items.findIndex((i) => i.id === value);
		let next: number;
		if (event.key === 'ArrowRight') next = (index + 1) % items.length;
		else if (event.key === 'ArrowLeft') next = (index - 1 + items.length) % items.length;
		else if (event.key === 'Home') next = 0;
		else if (event.key === 'End') next = items.length - 1;
		else return;
		event.preventDefault();
		value = items[next].id;
		document.getElementById(`${base}-tab-${value}`)?.focus();
	}
</script>

<div class={className}>
	<div role="tablist" tabindex="-1" class="flex gap-1 border-b" {onkeydown}>
		{#each items as item (item.id)}
			{@const active = item.id === value}
			<button
				id="{base}-tab-{item.id}"
				type="button"
				role="tab"
				aria-selected={active}
				aria-controls="{base}-panel-{item.id}"
				tabindex={active ? 0 : -1}
				onclick={() => (value = item.id)}
				class={cn(
					'-mb-px inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
					active
						? 'border-primary text-primary'
						: 'border-transparent text-muted hover:text-foreground'
				)}
			>
				{#if item.icon}<Icon name={item.icon} size={18} />{/if}
				{item.label}
			</button>
		{/each}
	</div>
	<div
		id="{base}-panel-{value}"
		role="tabpanel"
		aria-labelledby="{base}-tab-{value}"
		tabindex="0"
		class="pt-4"
	>
		{@render panel(value)}
	</div>
</div>
