import { getErrorMessage } from '../api/errors';

export interface QueryOptions<T> {
	/** Skip the automatic fetching (call `refetch()` yourself). */
	lazy?: boolean;
	initialData?: T;
}

/**
 * Reactive data-fetching helper for Svelte 5. Call it during component initialisation.
 *
 * Any reactive state read *synchronously* inside the fetcher is tracked, so the query
 * re-runs (and cancels the in-flight request) whenever it changes:
 *
 * ```ts
 * let page = $state(1);
 * const posts = createQuery((signal) => postsService.list({ _page: page }, { signal }));
 * // posts.data, posts.loading, posts.error, posts.refetch(), posts.cancel()
 * ```
 */
export function createQuery<T>(
	fetcher: (signal: AbortSignal) => Promise<T>,
	options: QueryOptions<T> = {}
) {
	let data = $state<T | undefined>(options.initialData);
	let error = $state<string | null>(null);
	let loading = $state(!options.lazy);
	let controller: AbortController | undefined;

	async function execute(): Promise<void> {
		controller?.abort();
		const current = (controller = new AbortController());
		loading = true;
		error = null;
		try {
			// The synchronous part of `fetcher` runs inside the effect below, which is what tracks its dependencies.
			const result = await fetcher(current.signal);
			if (current.signal.aborted) return;
			data = result;
		} catch (e) {
			if (current.signal.aborted) return;
			error = getErrorMessage(e);
		} finally {
			if (controller === current) loading = false;
		}
	}

	if (!options.lazy) {
		$effect(() => {
			void execute();
			return () => controller?.abort();
		});
	}

	return {
		get data() {
			return data;
		},
		get error() {
			return error;
		},
		get loading() {
			return loading;
		},
		refetch: execute,
		cancel: () => controller?.abort()
	};
}
