import crypto from "node:crypto";
import { env } from "../config/env.js";
import { db } from "../prisma/db.js";
import { AppError } from "../utils/errors.js";
import {
  hashToken,
  parseDurationMs,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

export interface SessionMeta {
  userAgent?: string;
  ipAddress?: string;
}

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

const PUBLIC_USER_FIELDS = [
  "id",
  "email",
  "name",
  "role",
  "createdAt",
  "updatedAt",
] as const;

async function issueTokenPair(
  user: Pick<SafeUser, "id" | "email" | "role">,
  family: string,
  meta: SessionMeta = {},
): Promise<AuthTokens> {
  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });
  const jti = crypto.randomUUID();
  const refreshToken = signRefreshToken({ sub: user.id, family, jti });
  const expiresAt = new Date(
    Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN),
  );

  await db.orm.public.RefreshToken.create({
    tokenHash: hashToken(refreshToken),
    family,
    userId: user.id,
    expiresAt,
    userAgent: meta.userAgent ?? null,
    ipAddress: meta.ipAddress ?? null,
  });

  return { accessToken, refreshToken, refreshExpiresAt: expiresAt };
}

export async function registerUser(
  input: { email: string; name: string; password: string },
  meta: SessionMeta = {},
): Promise<{ user: SafeUser } & AuthTokens> {
  const email = input.email.trim().toLowerCase();
  const existing = await db.orm.public.User.select("id")
    .where({ email })
    .first();
  if (existing) {
    throw AppError.conflict("An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await db.orm.public.User.select(...PUBLIC_USER_FIELDS).create({
    email,
    name: input.name.trim(),
    passwordHash,
    role: "USER",
  });

  const tokens = await issueTokenPair(user, crypto.randomUUID(), meta);
  return { user, ...tokens };
}

export async function loginUser(
  input: { email: string; password: string },
  meta: SessionMeta = {},
): Promise<{ user: SafeUser } & AuthTokens> {
  const email = input.email.trim().toLowerCase();
  const record = await db.orm.public.User.where({ email }).first();
  if (!record || !(await verifyPassword(input.password, record.passwordHash))) {
    throw AppError.unauthorized("Invalid email or password");
  }

  const user: SafeUser = {
    id: record.id,
    email: record.email,
    name: record.name,
    role: record.role,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };

  const tokens = await issueTokenPair(user, crypto.randomUUID(), meta);
  return { user, ...tokens };
}

/**
 * Rotate a refresh token. If an already-revoked token is presented (token reuse),
 * revoke the entire token family immediately to block stolen sessions.
 */
export async function refreshSession(
  rawRefreshToken: string,
  meta: SessionMeta = {},
): Promise<{ user: SafeUser } & AuthTokens> {
  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw AppError.unauthorized("Invalid or expired refresh token");
  }

  const tokenHash = hashToken(rawRefreshToken);
  const stored = await db.orm.public.RefreshToken.where({ tokenHash }).first();
  if (!stored) {
    throw AppError.unauthorized("Refresh token not recognized");
  }

  if (stored.revokedAt) {
    // Reuse detected — revoke all tokens in the same family.
    await db.orm.public.RefreshToken.where({ family: stored.family })
      .where((t) => t.revokedAt.isNull())
      .updateAll({ revokedAt: new Date() });
    throw AppError.unauthorized(
      "Refresh token reuse detected; session revoked",
    );
  }

  if (stored.expiresAt.getTime() <= Date.now()) {
    await db.orm.public.RefreshToken.where({ id: stored.id }).update({
      revokedAt: new Date(),
    });
    throw AppError.unauthorized("Refresh token has expired");
  }

  const user = await db.orm.public.User.select(...PUBLIC_USER_FIELDS)
    .where({ id: decoded.sub })
    .first();
  if (!user) {
    throw AppError.unauthorized("User account no longer exists");
  }

  const jti = crypto.randomUUID();
  const nextRefreshToken = signRefreshToken({
    sub: user.id,
    family: stored.family,
    jti,
  });
  const nextHash = hashToken(nextRefreshToken);
  const nextExpiresAt = new Date(
    Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN),
  );

  await db.transaction(async (tx) => {
    await tx.orm.public.RefreshToken.where({ id: stored.id }).update({
      revokedAt: new Date(),
      replacedByHash: nextHash,
    });

    await tx.orm.public.RefreshToken.create({
      tokenHash: nextHash,
      family: stored.family,
      userId: user.id,
      expiresAt: nextExpiresAt,
      userAgent: meta.userAgent ?? null,
      ipAddress: meta.ipAddress ?? null,
    });
  });

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    user,
    accessToken,
    refreshToken: nextRefreshToken,
    refreshExpiresAt: nextExpiresAt,
  };
}

export async function logoutSession(rawRefreshToken: string): Promise<void> {
  const tokenHash = hashToken(rawRefreshToken);
  await db.orm.public.RefreshToken.where({ tokenHash })
    .where((t) => t.revokedAt.isNull())
    .updateAll({ revokedAt: new Date() });
}

export async function logoutAllSessions(userId: string): Promise<void> {
  await db.orm.public.RefreshToken.where({ userId })
    .where((t) => t.revokedAt.isNull())
    .updateAll({ revokedAt: new Date() });
}

export async function getCurrentUser(userId: string): Promise<SafeUser> {
  const user = await db.orm.public.User.select(...PUBLIC_USER_FIELDS)
    .where({ id: userId })
    .first();
  if (!user) throw AppError.notFound("User not found");
  return user;
}
