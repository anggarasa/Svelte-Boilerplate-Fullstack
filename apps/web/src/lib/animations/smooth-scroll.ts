import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap';

let instance: Lenis | null = null;

/** The active Lenis instance (null until `initSmoothScroll()` ran or when motion is reduced). */
export function getLenis() {
	return instance;
}

/**
 * Start Lenis smooth scrolling and keep GSAP ScrollTrigger in sync with it.
 * Returns a cleanup function — call it from `onMount`'s return.
 */
export function initSmoothScroll(options: ConstructorParameters<typeof Lenis>[0] = {}) {
	if (typeof window === 'undefined' || prefersReducedMotion()) return () => {};

	const lenis = (instance = new Lenis({ lerp: 0.1, smoothWheel: true, ...options }));
	lenis.on('scroll', () => ScrollTrigger.update());

	const tick = (time: number) => lenis.raf(time * 1000);
	gsap.ticker.add(tick);
	gsap.ticker.lagSmoothing(0);

	return () => {
		gsap.ticker.remove(tick);
		lenis.destroy();
		if (instance === lenis) instance = null;
	};
}

/** Smooth-scroll to a selector / element / pixel offset (falls back to native scrolling). */
export function scrollTo(target: string | HTMLElement | number, offset = 0) {
	if (instance) {
		instance.scrollTo(target, { offset });
		return;
	}
	if (typeof target === 'number')
		return window.scrollTo({ top: target + offset, behavior: 'smooth' });
	const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
	el?.scrollIntoView({ behavior: 'smooth' });
}
