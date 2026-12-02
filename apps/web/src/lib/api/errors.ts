export class ApiError extends Error {
	readonly status: number;
	readonly data: unknown;

	constructor(message: string, status: number, data?: unknown) {
		super(message);
		this.name = 'ApiError';
		this.status = status;
		this.data = data;
	}

	get isUnauthorized() {
		return this.status === 401;
	}
	get isForbidden() {
		return this.status === 403;
	}
	get isNotFound() {
		return this.status === 404;
	}
	get isValidation() {
		return this.status === 400 || this.status === 422;
	}
	get isServer() {
		return this.status >= 500;
	}
}

export class NetworkError extends Error {
	constructor(message = 'Network error. Please check your connection.') {
		super(message);
		this.name = 'NetworkError';
	}
}

export class TimeoutError extends Error {
	constructor(message = 'The request timed out.') {
		super(message);
		this.name = 'TimeoutError';
	}
}

/** Extract a human-friendly message from any thrown value. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === 'string') return error;
	return fallback;
}
