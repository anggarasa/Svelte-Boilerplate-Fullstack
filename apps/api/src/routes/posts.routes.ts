import { Router } from "express";
import { z } from "zod";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  createPost,
  deletePost,
  getPostById,
  listPosts,
  updatePost,
} from "../services/posts.service.js";

export const postsRouter = Router();

const idParamsSchema = z.object({
  id: z.uuid(),
});

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(100).optional(),
  mine: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v === "true"),
});

const createPostSchema = z.object({
  title: z.string().trim().min(3).max(160),
  body: z.string().trim().min(1).max(10_000),
  published: z.boolean().optional(),
});

const updatePostSchema = createPostSchema
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "Provide at least one field to update",
  });

postsRouter.get(
  "/",
  optionalAuth,
  validate({ query: listQuerySchema }),
  async (req, res, next) => {
    try {
      const query = res.locals.query as z.infer<typeof listQuerySchema>;
      const result = await listPosts({
        page: query.page,
        limit: query.limit,
        search: query.search,
        authorId: query.mine && req.user ? req.user.sub : undefined,
        published: query.mine && req.user ? undefined : true,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

postsRouter.get(
  "/:id",
  validate({ params: idParamsSchema }),
  async (_req, res, next) => {
    try {
      const { id } = res.locals.params as z.infer<typeof idParamsSchema>;
      const post = await getPostById(id);
      res.json(post);
    } catch (err) {
      next(err);
    }
  },
);

postsRouter.post(
  "/",
  requireAuth,
  validate({ body: createPostSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof createPostSchema>;
      const post = await createPost(req.user!.sub, body);
      res.status(201).json(post);
    } catch (err) {
      next(err);
    }
  },
);

postsRouter.patch(
  "/:id",
  requireAuth,
  validate({ params: idParamsSchema, body: updatePostSchema }),
  async (req, res, next) => {
    try {
      const { id } = res.locals.params as z.infer<typeof idParamsSchema>;
      const body = req.body as z.infer<typeof updatePostSchema>;
      const post = await updatePost(id, req.user!, body);
      res.json(post);
    } catch (err) {
      next(err);
    }
  },
);

postsRouter.delete(
  "/:id",
  requireAuth,
  validate({ params: idParamsSchema }),
  async (req, res, next) => {
    try {
      const { id } = res.locals.params as z.infer<typeof idParamsSchema>;
      await deletePost(id, req.user!);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
