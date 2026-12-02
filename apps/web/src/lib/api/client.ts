import { config } from '../config/env';
import { ApiError, NetworkError, TimeoutError } from './errors';

export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue | QueryValue[]>;

export interface RequestOptions extends Omit<RequestInit, 'body' | 'method'> {
	/** Query string parameters; `null` / `undefined` values are skipped. */
	params?: QueryParams;
	/** JSON-serialised unless it is FormData / Blob / URLSearchParams / string. */
	body?: unknown;
	/** Per-request timeout in ms (defaults to `API_TIMEOUT`). */
	timeout?: number;
	/** Skip the `Authorization` header for this request. */
	skipAuth?: boolean;
	/** Skip automatic refresh-token retry on 401. */
	skipRefresh?: boolean;
}

export interface ClientHooks {
	/** Return the bearer access token to send, if any. */
	getToken?: () => string | null | undefined;
	/** Attempt to refresh the access token on 401; return new token or null. */
	onRefreshToken?: () => Promise<string | null>;
	/** Called when a 401 cannot be recovered via refresh. */
	onUnauthorized?: (error: ApiError) => void;
}

const hooks: ClientHooks = {};
let refreshInFlight: Promise<string | null> | null = null;

/** Register auth callbacks once (see `stores/auth.svelte.ts`). */
export function configureApiClient(next: ClientHooks) {
	Object.assign(hooks, next);
}

function buildUrl(path: string, params?: QueryParams): string {
	const base = /^https?:\/\//.test(path) ? path : `${config.apiUrl}/${path.replace(/^\/+/, '')}`;
	if (!params) return base;

	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params)) {
		for (const item of Array.isArray(value) ? value : [value]) {
			if (item !== null && item !== undefined) search.append(key, String(item));
		}
	}
	const qs = search.toString();
	return qs ? `${base}${base.includes('?') ? '&' : '?'}${qs}` : base;
}

function isRawBody(body: unknown): body is BodyInit {
	return (
		typeof body === 'string' ||
		body instanceof FormData ||
		body instanceof Blob ||
		body instanceof URLSearchParams ||
		body instanceof ArrayBuffer
	);
}

async function parseBody(response: Response): Promise<unknown> {
	if (response.status === 204 || response.status === 205) return undefined;
	const type = response.headers.get('content-type') ?? '';
	if (type.includes('application/json')) return response.json().catch(() => undefined);
	const text = await response.text();
	return text || undefined;
}

async function tryRefreshToken(): Promise<string | null> {
	if (!hooks.onRefreshToken) return null;
	if (!refreshInFlight) {
		refreshInFlight = hooks.onRefreshToken().finally(() => {
			refreshInFlight = null;
		});
	}
	return refreshInFlight;
}

export async function request<T>(
	method: string,
	path: string,
	options: RequestOptions = {}
): Promise<T> {
	const {
		params,
		body,
		timeout = config.apiTimeout,
		skipAuth,
		skipRefresh,
		headers,
		signal,
		credentials = 'include',
		...init
	} = options;

	const finalHeaders = new Headers(headers);
	finalHeaders.set('Accept', 'application/json');

	let payload: BodyInit | undefined;
	if (body !== undefined && body !== null) {
		if (isRawBody(body)) {
			payload = body;
		} else {
			payload = JSON.stringify(body);
			if (!finalHeaders.has('Content-Type')) finalHeaders.set('Content-Type', 'application/json');
		}
	}

	const token = skipAuth ? null : hooks.getToken?.();
	if (token && !finalHeaders.has('Authorization')) {
		finalHeaders.set('Authorization', `Bearer ${token}`);
	}

	const timeoutController = new AbortController();
	const timer = setTimeout(() => timeoutController.abort(), timeout);
	const combined = signal
		? AbortSignal.any([signal, timeoutController.signal])
		: timeoutController.signal;

	let response: Response;
	try {
		response = await fetch(buildUrl(path, params), {
			...init,
			method,
			credentials,
			headers: finalHeaders,
			body: payload,
			signal: combined
		});
	} catch (error) {
		if (signal?.aborted) throw error;
		if (timeoutController.signal.aborted) throw new TimeoutError();
		throw new NetworkError();
	} finally {
		clearTimeout(timer);
	}

	if (response.status === 401 && !skipAuth && !skipRefresh && hooks.onRefreshToken) {
		const refreshed = await tryRefreshToken();
		if (refreshed) {
			return request<T>(method, path, { ...options, skipRefresh: true });
		}
	}

	const data = await parseBody(response);

	if (!response.ok) {
		const apiMessage =
			data && typeof data === 'object' && 'message' in data ? String(data.message) : '';
		const message =
			apiMessage || response.statusText || `Request failed with status ${response.status}`;
		const error = new ApiError(message, response.status, data);
		if (error.isUnauthorized && !skipAuth) hooks.onUnauthorized?.(error);
		throw error;
	}

	return data as T;
}

type BodylessOptions = Omit<RequestOptions, 'body'>;

/** Thin, typed wrapper around `fetch` with automatic JWT refresh retry. */
export const api = {
	get: <T>(path: string, options?: BodylessOptions) => request<T>('GET', path, options),
	post: <T>(path: string, body?: unknown, options?: BodylessOptions) =>
		request<T>('POST', path, { ...options, body }),
	put: <T>(path: string, body?: unknown, options?: BodylessOptions) =>
		request<T>('PUT', path, { ...options, body }),
	patch: <T>(path: string, body?: unknown, options?: BodylessOptions) =>
		request<T>('PATCH', path, { ...options, body }),
	delete: <T>(path: string, options?: BodylessOptions) => request<T>('DELETE', path, options)
};
