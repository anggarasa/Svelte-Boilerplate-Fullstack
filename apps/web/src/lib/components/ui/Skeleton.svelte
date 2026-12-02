<script lang="ts">
	import { cn } from '../../utils/cn';

	let { class: className }: { class?: string } = $props();
</script>

<div class={cn('animate-pulse rounded-md bg-surface-muted', className)} aria-hidden="true"></div>
