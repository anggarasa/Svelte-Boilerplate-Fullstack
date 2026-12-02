import { defineEnvVars } from '@sveltejs/kit/env';

/**
 * Environment variables (SvelteKit 3). Values come from `.env` / `process.env`
 * and are imported from `$app/env/public`.
 */
export const variables = defineEnvVars({
	API_URL: {
		public: true,
		static: true,
		description: 'Base URL of the Express backend API (no trailing slash)',
		schema: (value) => (value || 'http://localhost:3001/api/v1').replace(/\/+$/, '')
	},
	API_TIMEOUT: {
		public: true,
		static: true,
		description: 'Request timeout in milliseconds',
		schema: (value) => Number(value) || 15_000
	},
	APP_NAME: {
		public: true,
		static: true,
		description: 'Application name shown in the UI',
		schema: (value) => value || 'Svelte Fullstack'
	}
});
