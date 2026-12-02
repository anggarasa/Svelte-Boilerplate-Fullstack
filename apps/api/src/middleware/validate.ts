import type { NextFunction, Request, Response } from "express";
import { type ZodType } from "zod";
import { AppError } from "../utils/errors.js";

interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

/**
 * Validate `req.body`, `req.query`, and/or `req.params` with Zod.
 * Parsed values replace `req.body` (and are placed on `res.locals.validated` for query/params).
 */
export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction) => {
    const issues: Record<string, unknown> = {};

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) issues.body = result.error.flatten().fieldErrors;
      else req.body = result.data;
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) issues.query = result.error.flatten().fieldErrors;
      else res.locals.query = result.data;
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) issues.params = result.error.flatten().fieldErrors;
      else res.locals.params = result.data;
    }

    if (Object.keys(issues).length > 0) {
      return next(AppError.badRequest("Validation failed", issues));
    }

    next();
  };
}
