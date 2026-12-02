<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fly } from 'svelte/transition';
	import { Icon, type IconName } from '../../icons';
	import { cn } from '../../utils/cn';
	import { uid } from '../../utils/format';

	export interface DropdownItem {
		label: string;
		icon?: IconName;
		danger?: boolean;
		disabled?: boolean;
		onselect?: () => void;
	}

	interface Props {
		items: DropdownItem[];
		align?: 'left' | 'right';
		/** Receives `{ toggle, open }` so you can build any trigger. */
		trigger: Snippet<[{ toggle: () => void; open: boolean; id: string }]>;
	}

	let { items, align = 'left', trigger }: Props = $props();
	let open = $state(false);
	const id = uid('menu');
	let root = $state<HTMLElement>();

	function select(item: DropdownItem) {
		if (item.disabled) return;
		open = false;
		item.onselect?.();
	}

	function onwindowkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') open = false;
	}

	function onwindowclick(event: MouseEvent) {
		if (open && root && !root.contains(event.target as Node)) open = false;
	}
</script>

<svelte:window onclick={onwindowclick} onkeydown={onwindowkeydown} />

<div class="relative inline-block" bind:this={root}>
	{@render trigger({ toggle: () => (open = !open), open, id })}
	{#if open}
		<div
			{id}
			role="menu"
			transition:fly={{ y: -6, duration: 150 }}
			class={cn(
				'absolute z-40 mt-2 min-w-48 rounded-xl border bg-surface p-1 shadow-lg',
				align === 'right' ? 'right-0' : 'left-0'
			)}
		>
			{#each items as item (item.label)}
				<button
					type="button"
					role="menuitem"
					disabled={item.disabled}
					onclick={() => select(item)}
					class={cn(
						'flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50',
						item.danger ? 'text-danger hover:bg-danger/10' : 'hover:bg-surface-muted'
					)}
				>
					{#if item.icon}<Icon name={item.icon} size={18} />{/if}
					{item.label}
				</button>
			{/each}
		</div>
	{/if}
</div>
