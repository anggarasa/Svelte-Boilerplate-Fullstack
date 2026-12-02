import { or } from "@prisma/orm-postgres/orm-client";
import { db } from "../prisma/db.js";
import { AppError } from "../utils/errors.js";

export interface ListPostsParams {
  page: number;
  limit: number;
  search?: string;
  published?: boolean;
  authorId?: string;
}

export async function listPosts(params: ListPostsParams) {
  const { page, limit, search, published, authorId } = params;
  const offset = (page - 1) * limit;

  let base = db.orm.public.Post;
  if (published !== undefined) {
    base = base.where((p) => p.published.eq(published));
  }
  if (authorId) {
    base = base.where((p) => p.authorId.eq(authorId));
  }
  if (search?.trim()) {
    const q = `%${search.trim()}%`;
    base = base.where((p) => or(p.title.ilike(q), p.body.ilike(q)));
  }

  const [{ total }, data] = await Promise.all([
    base.aggregate((agg) => ({ total: agg.count() })),
    base
      .include("author", (author) => author.select("id", "name", "email"))
      .orderBy((p) => p.createdAt.desc())
      .limit(limit)
      .offset(offset)
      .all(),
  ]);

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getPostById(id: string) {
  const post = await db.orm.public.Post.where({ id })
    .include("author", (author) => author.select("id", "name", "email"))
    .first();
  if (!post) throw AppError.notFound("Post not found");
  return post;
}

export async function createPost(
  authorId: string,
  input: { title: string; body: string; published?: boolean },
) {
  const created = await db.orm.public.Post.create({
    title: input.title.trim(),
    body: input.body.trim(),
    published: input.published ?? true,
    authorId,
  });
  return getPostById(created.id);
}

export async function updatePost(
  id: string,
  actor: { sub: string; role: "USER" | "ADMIN" },
  input: { title?: string; body?: string; published?: boolean },
) {
  const existing = await db.orm.public.Post.where({ id }).first();
  if (!existing) throw AppError.notFound("Post not found");
  if (existing.authorId !== actor.sub && actor.role !== "ADMIN") {
    throw AppError.forbidden("You can only edit your own posts");
  }

  await db.orm.public.Post.where({ id }).update({
    ...(input.title !== undefined ? { title: input.title.trim() } : {}),
    ...(input.body !== undefined ? { body: input.body.trim() } : {}),
    ...(input.published !== undefined ? { published: input.published } : {}),
  });

  return getPostById(id);
}

export async function deletePost(
  id: string,
  actor: { sub: string; role: "USER" | "ADMIN" },
): Promise<void> {
  const existing = await db.orm.public.Post.where({ id }).first();
  if (!existing) throw AppError.notFound("Post not found");
  if (existing.authorId !== actor.sub && actor.role !== "ADMIN") {
    throw AppError.forbidden("You can only delete your own posts");
  }

  await db.orm.public.Post.where({ id }).delete();
}
