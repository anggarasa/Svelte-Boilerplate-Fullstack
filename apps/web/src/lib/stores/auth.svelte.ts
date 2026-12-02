import { browser } from '$app/env';
import { configureApiClient } from '../api/client';
import { authService } from '../api/services/auth';
import type { AuthResponse, LoginInput, RegisterInput, User } from '../api/types';

const SESSION_FLAG_KEY = 'has_session';

/**
 * Auth store holding the in-memory JWT access token and current user.
 * Refresh tokens live in an httpOnly cookie managed by the Express backend.
 */
class AuthStore {
	accessToken = $state<string | null>(null);
	user = $state<User | null>(null);
	initialized = $state(false);
	loading = $state(false);
	isAuthenticated = $derived(!!this.accessToken && !!this.user);

	private applySession(res: AuthResponse) {
		this.accessToken = res.accessToken;
		this.user = res.user;
		if (browser) localStorage.setItem(SESSION_FLAG_KEY, '1');
	}

	clearSession() {
		this.accessToken = null;
		this.user = null;
		if (browser) localStorage.removeItem(SESSION_FLAG_KEY);
	}

	/** Restore session on startup using the httpOnly refresh cookie if a session was recorded. */
	async init(): Promise<void> {
		if (!browser) {
			this.initialized = true;
			return;
		}
		if (localStorage.getItem(SESSION_FLAG_KEY) !== '1') {
			this.initialized = true;
			return;
		}

		this.loading = true;
		try {
			const res = await authService.refresh();
			this.applySession(res);
		} catch {
			this.clearSession();
		} finally {
			this.loading = false;
			this.initialized = true;
		}
	}

	async register(input: RegisterInput): Promise<User> {
		this.loading = true;
		try {
			const res = await authService.register(input);
			this.applySession(res);
			return res.user;
		} finally {
			this.loading = false;
		}
	}

	async login(input: LoginInput): Promise<User> {
		this.loading = true;
		try {
			const res = await authService.login(input);
			this.applySession(res);
			return res.user;
		} finally {
			this.loading = false;
		}
	}

	async refresh(): Promise<string | null> {
		try {
			const res = await authService.refresh();
			this.applySession(res);
			return res.accessToken;
		} catch {
			this.clearSession();
			return null;
		}
	}

	async logout(): Promise<void> {
		try {
			await authService.logout();
		} catch {
			// Clear client session even if the server cookie was already invalid.
		} finally {
			this.clearSession();
		}
	}

	async logoutAll(): Promise<void> {
		try {
			await authService.logoutAll();
		} finally {
			this.clearSession();
		}
	}
}

export const auth = new AuthStore();

/** Connect the store to the API client (Bearer header, automatic refresh rotation, 401 fallback). */
export function setupAuth(onUnauthorized?: () => void) {
	configureApiClient({
		getToken: () => auth.accessToken,
		onRefreshToken: () => auth.refresh(),
		onUnauthorized: () => {
			auth.clearSession();
			onUnauthorized?.();
		}
	});
}
