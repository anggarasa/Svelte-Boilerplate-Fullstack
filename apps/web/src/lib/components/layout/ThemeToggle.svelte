<script lang="ts">
	import { theme } from '../../stores/theme.svelte';
	import IconButton from '../ui/IconButton.svelte';
</script>

<IconButton
	icon={theme.resolved === 'dark' ? 'sun-light' : 'half-moon'}
	label={theme.resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
	onclick={() => theme.toggle()}
/>
