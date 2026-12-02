import { api, type RequestOptions } from '../client';
import type { AuthResponse, LoginInput, RegisterInput, User } from '../types';

type Opts = Omit<RequestOptions, 'body'>;

/** Auth service wired to `/api/v1/auth/*` (JWT access token + httpOnly refresh cookie). */
export const authService = {
	register: (input: RegisterInput, options?: Opts) =>
		api.post<AuthResponse>('/auth/register', input, {
			...options,
			skipAuth: true,
			skipRefresh: true
		}),
	login: (input: LoginInput, options?: Opts) =>
		api.post<AuthResponse>('/auth/login', input, { ...options, skipAuth: true, skipRefresh: true }),
	refresh: (refreshToken?: string, options?: Opts) =>
		api.post<AuthResponse>('/auth/refresh', refreshToken ? { refreshToken } : undefined, {
			...options,
			skipAuth: true,
			skipRefresh: true
		}),
	logout: (refreshToken?: string, options?: Opts) =>
		api.post<void>('/auth/logout', refreshToken ? { refreshToken } : undefined, {
			...options,
			skipAuth: true,
			skipRefresh: true
		}),
	logoutAll: (options?: Opts) => api.post<void>('/auth/logout-all', undefined, options),
	me: (options?: Opts) => api.get<{ user: User }>('/auth/me', options)
};
