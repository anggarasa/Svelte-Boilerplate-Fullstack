<script lang="ts">
	import type { SVGAttributes } from 'svelte/elements';
	import { cn } from '../utils/cn';
	import { icons, type IconName } from './registry';

	interface Props extends Omit<SVGAttributes<SVGSVGElement>, 'name'> {
		/** Iconoir icon name from `registry.ts`. */
		name: IconName;
		/** Pixel size (width & height). */
		size?: number | string;
		/** Accessible label. When omitted the icon is hidden from screen readers. */
		label?: string;
	}

	let { name, size = 20, label, class: className, ...rest }: Props = $props();

	// Iconoir ships 24x24 stroked SVGs that use `currentColor`; strip the outer <svg> and reuse the paths.
	const inner = $derived(
		(icons[name] ?? '').replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '')
	);
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke-width="1.5"
	class={cn('inline-block shrink-0', className)}
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : true}
	{...rest}
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- trusted SVG markup bundled from the `iconoir` package -->
	{@html inner}
</svg>
