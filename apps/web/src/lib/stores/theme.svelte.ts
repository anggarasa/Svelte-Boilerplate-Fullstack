import { browser } from '$app/env';

export type ThemeMode = 'light' | 'dark' | 'system';

class ThemeStore {
	mode = $state<ThemeMode>('system');
	/** Resolved theme actually applied to the page. */
	resolved = $state<'light' | 'dark'>('light');

	#media: MediaQueryList | undefined;

	/** Call once on the client (see root layout). Returns a cleanup function. */
	init() {
		if (!browser) return () => {};
		const stored = localStorage.getItem('theme') as ThemeMode | null;
		this.mode = stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';

		this.#media = window.matchMedia('(prefers-color-scheme: dark)');
		const onChange = () => this.#apply();
		this.#media.addEventListener('change', onChange);
		this.#apply();
		return () => this.#media?.removeEventListener('change', onChange);
	}

	set(mode: ThemeMode) {
		this.mode = mode;
		if (browser) localStorage.setItem('theme', mode);
		this.#apply();
	}

	toggle() {
		this.set(this.resolved === 'dark' ? 'light' : 'dark');
	}

	#apply() {
		if (!browser) return;
		const dark = this.mode === 'dark' || (this.mode === 'system' && !!this.#media?.matches);
		this.resolved = dark ? 'dark' : 'light';
		document.documentElement.classList.toggle('dark', dark);
	}
}

export const theme = new ThemeStore();
