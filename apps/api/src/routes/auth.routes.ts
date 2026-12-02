import { Router, type Request, type Response } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  getCurrentUser,
  loginUser,
  logoutAllSessions,
  logoutSession,
  refreshSession,
  registerUser,
  type SessionMeta,
} from "../services/auth.service.js";
import { AppError } from "../utils/errors.js";

export const authRouter = Router();

const REFRESH_COOKIE = "refresh_token";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === "test" ? 1000 : 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    code: "RATE_LIMITED",
    message: "Too many authentication attempts, try again later.",
  },
});

function setRefreshCookie(res: Response, token: string, expires: Date) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: "lax",
    path: "/api/v1/auth",
    expires,
  });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: "lax",
    path: "/api/v1/auth",
  });
}

function getSessionMeta(req: Request): SessionMeta {
  return {
    userAgent: req.get("user-agent"),
    ipAddress: req.ip,
  };
}

const registerSchema = z.object({
  email: z.email(),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

const refreshBodySchema = z
  .object({
    refreshToken: z.string().min(1).optional(),
  })
  .optional();

authRouter.post(
  "/register",
  authLimiter,
  validate({ body: registerSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof registerSchema>;
      const result = await registerUser(body, getSessionMeta(req));
      setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);
      res.status(201).json({
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post(
  "/login",
  authLimiter,
  validate({ body: loginSchema }),
  async (req, res, next) => {
    try {
      const body = req.body as z.infer<typeof loginSchema>;
      const result = await loginUser(body, getSessionMeta(req));
      setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);
      res.json({
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });
    } catch (err) {
      next(err);
    }
  },
);

function getRefreshTokenFromRequest(
  req: Request,
  bodyToken?: string,
): string | undefined {
  const cookies = req.cookies as Record<string, unknown> | undefined;
  const cookieToken = cookies?.[REFRESH_COOKIE];
  return typeof cookieToken === "string" && cookieToken.length > 0
    ? cookieToken
    : bodyToken;
}

authRouter.post(
  "/refresh",
  authLimiter,
  validate({ body: refreshBodySchema }),
  async (req, res, next) => {
    try {
      const body = (req.body as z.infer<typeof refreshBodySchema>) ?? {};
      const rawToken = getRefreshTokenFromRequest(req, body.refreshToken);
      if (!rawToken) {
        throw AppError.unauthorized("Refresh token missing");
      }

      const result = await refreshSession(rawToken, getSessionMeta(req));
      setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);
      res.json({
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });
    } catch (err) {
      clearRefreshCookie(res);
      next(err);
    }
  },
);

authRouter.post(
  "/logout",
  validate({ body: refreshBodySchema }),
  async (req, res, next) => {
    try {
      const body = (req.body as z.infer<typeof refreshBodySchema>) ?? {};
      const rawToken = getRefreshTokenFromRequest(req, body.refreshToken);
      if (rawToken) {
        await logoutSession(rawToken);
      }
      clearRefreshCookie(res);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

authRouter.post("/logout-all", requireAuth, async (req, res, next) => {
  try {
    await logoutAllSessions(req.user!.sub);
    clearRefreshCookie(res);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user!.sub);
    res.json({ user });
  } catch (err) {
    next(err);
  }
});
