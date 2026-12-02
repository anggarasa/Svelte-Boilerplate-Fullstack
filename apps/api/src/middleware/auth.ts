import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/errors.js";
import { verifyAccessToken, type AccessTokenPayload } from "../utils/jwt.js";

export type AuthenticatedUser = Pick<
  AccessTokenPayload,
  "sub" | "email" | "role"
>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    return next(AppError.unauthorized("Missing authorization token"));
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { sub: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch {
    next(AppError.unauthorized("Invalid or expired access token"));
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) return next();

  try {
    const payload = verifyAccessToken(token);
    req.user = { sub: payload.sub, email: payload.email, role: payload.role };
  } catch {
    // Ignore invalid optional tokens; downstream routes treat the request as anonymous.
  }
  next();
}
