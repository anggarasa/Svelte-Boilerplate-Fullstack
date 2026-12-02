<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Icon, type IconName } from '../../icons';

	interface Props {
		icon?: IconName;
		title: string;
		description?: string;
		children?: Snippet;
	}

	let { icon = 'database', title, description, children }: Props = $props();
</script>

<div class="flex flex-col items-center gap-3 px-6 py-12 text-center">
	<span class="flex size-12 items-center justify-center rounded-full bg-surface-muted text-muted">
		<Icon name={icon} size={24} />
	</span>
	<h3 class="font-semibold">{title}</h3>
	{#if description}<p class="max-w-sm text-sm text-muted">{description}</p>{/if}
	{@render children?.()}
</div>
