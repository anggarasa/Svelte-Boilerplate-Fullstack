<script lang="ts">
	import { animate } from 'motion';
	import type { Snippet } from 'svelte';
	import { getLenis } from '../../animations/smooth-scroll';
	import { prefersReducedMotion } from '../../animations/gsap';
	import { cn } from '../../utils/cn';
	import IconButton from './IconButton.svelte';

	interface Props {
		open?: boolean;
		title?: string;
		description?: string;
		size?: 'sm' | 'md' | 'lg';
		/** Close when the backdrop is clicked. */
		dismissible?: boolean;
		onclose?: () => void;
		children?: Snippet;
		footer?: Snippet;
	}

	let {
		open = $bindable(false),
		title,
		description,
		size = 'md',
		dismissible = true,
		onclose,
		children,
		footer
	}: Props = $props();

	let dialog = $state<HTMLDialogElement>();
	const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) {
			dialog.showModal();
			getLenis()?.stop();
			if (!prefersReducedMotion()) {
				animate(
					dialog,
					{ opacity: [0, 1], transform: ['scale(0.96) translateY(8px)', 'scale(1) translateY(0)'] },
					{ duration: 0.25, ease: 'easeOut' }
				);
			}
		} else if (!open && dialog.open) {
			dialog.close();
		}
		return () => getLenis()?.start();
	});

	function handleClose() {
		open = false;
		onclose?.();
	}

	function handleBackdrop(event: MouseEvent) {
		if (dismissible && event.target === dialog) dialog?.close();
	}
</script>

<dialog
	bind:this={dialog}
	onclose={handleClose}
	onclick={handleBackdrop}
	data-lenis-prevent
	class={cn(
		'm-auto w-[calc(100%-2rem)] rounded-2xl border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm',
		sizes[size]
	)}
>
	<div class="flex items-start justify-between gap-4 p-6 pb-0">
		<div>
			{#if title}<h2 class="text-lg font-semibold tracking-tight">{title}</h2>{/if}
			{#if description}<p class="mt-1 text-sm text-muted">{description}</p>{/if}
		</div>
		<IconButton icon="xmark" label="Close" size="sm" onclick={() => dialog?.close()} />
	</div>
	{#if children}<div class="p-6">{@render children()}</div>{/if}
	{#if footer}
		<div class="flex justify-end gap-2 border-t px-6 py-4">{@render footer()}</div>
	{/if}
</dialog>
