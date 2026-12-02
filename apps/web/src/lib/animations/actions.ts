import { animate, inView, stagger } from 'motion';
import type { Action } from 'svelte/action';
import { gsap, prefersReducedMotion } from './gsap';

export interface RevealOptions {
	/** Seconds. */
	delay?: number;
	duration?: number;
	/** Initial vertical offset in px. */
	y?: number;
	/** Initial horizontal offset in px. */
	x?: number;
	/** Re-run each time the element re-enters the viewport. */
	once?: boolean;
}

/**
 * Fade/slide an element in when it scrolls into view (powered by `motion`).
 * `<div use:reveal={{ y: 24, delay: 0.1 }}>`
 */
export const reveal: Action<HTMLElement, RevealOptions | undefined> = (node, options = {}) => {
	if (prefersReducedMotion()) return;
	const { delay = 0, duration = 0.6, y = 24, x = 0, once = true } = options;

	node.style.opacity = '0';
	const stop = inView(
		node,
		() => {
			animate(
				node,
				{ opacity: [0, 1], transform: [`translate(${x}px, ${y}px)`, 'translate(0px, 0px)'] },
				{ duration, delay, ease: [0.22, 1, 0.36, 1] }
			);
			return once ? undefined : () => void (node.style.opacity = '0');
		},
		{ amount: 0.2 }
	);

	return { destroy: () => stop() };
};

/**
 * Stagger-reveal the direct children of an element (powered by `motion`).
 * `<ul use:revealChildren>`
 */
export const revealChildren: Action<HTMLElement, { stagger?: number; y?: number } | undefined> = (
	node,
	options = {}
) => {
	if (prefersReducedMotion()) return;
	const children = Array.from(node.children) as HTMLElement[];
	children.forEach((c) => (c.style.opacity = '0'));

	const stop = inView(
		node,
		() => {
			animate(
				children,
				{ opacity: [0, 1], transform: [`translateY(${options.y ?? 20}px)`, 'translateY(0px)'] },
				{ duration: 0.5, delay: stagger(options.stagger ?? 0.08), ease: [0.22, 1, 0.36, 1] }
			);
		},
		{ amount: 0.15 }
	);
	return { destroy: () => stop() };
};

/**
 * Count a number up to `value` when it enters the viewport (powered by GSAP).
 * `<span use:countUp={1280}>0</span>`
 */
export const countUp: Action<HTMLElement, number> = (node, value) => {
	const format = (n: number) => Math.round(n).toLocaleString('en-US');
	if (prefersReducedMotion()) {
		node.textContent = format(value);
		return;
	}

	const state = { n: 0 };
	let tween: gsap.core.Tween | undefined;
	const stop = inView(node, () => {
		tween = gsap.to(state, {
			n: value,
			duration: 1.6,
			ease: 'power3.out',
			onUpdate: () => void (node.textContent = format(state.n))
		});
	});

	return {
		destroy() {
			stop();
			tween?.kill();
		}
	};
};
