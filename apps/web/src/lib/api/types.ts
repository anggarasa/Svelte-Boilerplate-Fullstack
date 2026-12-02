/** Shared API response shapes matching the Express + Prisma backend contract. */
export type UserRole = 'USER' | 'ADMIN';

export interface User {
	id: string;
	email: string;
	name: string;
	role: UserRole;
	createdAt: string;
	updatedAt: string;
}

export interface AuthResponse {
	user: User;
	accessToken: string;
	refreshToken: string;
}

export interface RegisterInput {
	email: string;
	name: string;
	password: string;
}

export interface LoginInput {
	email: string;
	password: string;
}

export interface PostAuthor {
	id: string;
	name: string;
	email: string;
}

export interface Post {
	id: string;
	title: string;
	body: string;
	published: boolean;
	authorId: string;
	author: PostAuthor;
	createdAt: string;
	updatedAt: string;
}

export interface Paginated<T> {
	data: T[];
	meta: {
		total: number;
		page: number;
		limit: number;
		totalPages: number;
	};
}

export interface ListPostsQuery {
	page?: number;
	limit?: number;
	search?: string;
	mine?: boolean;
}

export interface CreatePostInput {
	title: string;
	body: string;
	published?: boolean;
}

export type UpdatePostInput = Partial<CreatePostInput>;
