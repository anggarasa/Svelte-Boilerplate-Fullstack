import { API_TIMEOUT, API_URL, APP_NAME } from '$app/env/public';

/** Typed access to public environment variables (declared in `src/env.ts`, values in `.env`). */
export const config = {
	appName: APP_NAME,
	apiUrl: API_URL,
	apiTimeout: API_TIMEOUT
} as const;
