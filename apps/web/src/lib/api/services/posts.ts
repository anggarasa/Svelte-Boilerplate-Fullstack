import { api, type RequestOptions } from '../client';
import type { CreatePostInput, ListPostsQuery, Paginated, Post, UpdatePostInput } from '../types';

type Opts = Omit<RequestOptions, 'body'>;

/** Resource service for `/api/v1/posts`. */
export const postsService = {
	list: (params: ListPostsQuery = {}, options?: Opts) =>
		api.get<Paginated<Post>>('/posts', { ...options, params: { ...params } }),
	get: (id: string, options?: Opts) => api.get<Post>(`/posts/${id}`, options),
	create: (input: CreatePostInput, options?: Opts) => api.post<Post>('/posts', input, options),
	update: (id: string, input: UpdatePostInput, options?: Opts) =>
		api.patch<Post>(`/posts/${id}`, input, options),
	remove: (id: string, options?: Opts) => api.delete<void>(`/posts/${id}`, options)
};
