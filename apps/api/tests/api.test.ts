import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { db } from "../src/prisma/db.js";

interface AuthResponseBody {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    passwordHash?: string;
  };
  accessToken: string;
  refreshToken: string;
}

interface PostBody {
  id: string;
  title: string;
  body: string;
  author: { id: string; email: string; name: string };
}

const app = createApp();
const createdEmails: string[] = [];

afterAll(async () => {
  for (const email of createdEmails) {
    await db.orm.public.User.where({ email }).delete();
  }
  await db.close();
});

describe("API integration (Express + Prisma 8 + PostgreSQL)", () => {
  const email = `test-${Date.now()}@example.com`;
  const password = "Password123!";
  createdEmails.push(email);

  let accessToken = "";
  let refreshToken = "";
  let postId = "";

  it("GET /api/v1/health reports ok and connected database", async () => {
    const res = await request(app).get("/api/v1/health");
    const body = res.body as { status: string; database: string };
    expect(res.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.database).toBe("connected");
  });

  it("POST /api/v1/auth/register creates user and returns access & refresh tokens", async () => {
    const res = await request(app).post("/api/v1/auth/register").send({
      email,
      name: "Test Runner",
      password,
    });
    const body = res.body as AuthResponseBody;

    expect(res.status).toBe(201);
    expect(body.user.email).toBe(email);
    expect(body.user.passwordHash).toBeUndefined();
    expect(typeof body.accessToken).toBe("string");
    expect(typeof body.refreshToken).toBe("string");
    expect(res.headers["set-cookie"]).toBeDefined();

    accessToken = body.accessToken;
    refreshToken = body.refreshToken;
  });

  it("GET /api/v1/auth/me requires valid access token and returns current user", async () => {
    const unauth = await request(app).get("/api/v1/auth/me");
    expect(unauth.status).toBe(401);

    const me = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${accessToken}`);
    const body = me.body as { user: AuthResponseBody["user"] };
    expect(me.status).toBe(200);
    expect(body.user.email).toBe(email);
  });

  it("POST /api/v1/auth/refresh rotates refresh token and detects reuse", async () => {
    const firstRefresh = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refreshToken });
    const firstBody = firstRefresh.body as AuthResponseBody;

    expect(firstRefresh.status).toBe(200);
    const rotatedRefresh = firstBody.refreshToken;
    expect(rotatedRefresh).not.toBe(refreshToken);

    // Reusing the old refresh token should fail AND revoke the token family.
    const reuseAttempt = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refreshToken });
    expect(reuseAttempt.status).toBe(401);

    // Even the previously-issued rotated token is now revoked because family was compromised.
    const revokedFamilyAttempt = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refreshToken: rotatedRefresh });
    expect(revokedFamilyAttempt.status).toBe(401);
  });

  it("POST /api/v1/auth/login issues fresh session tokens", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email, password });
    const body = res.body as AuthResponseBody;
    expect(res.status).toBe(200);
    accessToken = body.accessToken;
    refreshToken = body.refreshToken;
  });

  it("CRUD /api/v1/posts creates, lists, updates, and deletes a post", async () => {
    const created = await request(app)
      .post("/api/v1/posts")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        title: "Integration Test Post",
        body: "Stored in Postgres via Prisma 8",
      });
    const createdBody = created.body as PostBody;
    expect(created.status).toBe(201);
    postId = createdBody.id;
    expect(createdBody.author.email).toBe(email);

    const list = await request(app).get("/api/v1/posts?search=Integration");
    const listBody = list.body as { data: PostBody[] };
    expect(list.status).toBe(200);
    expect(Array.isArray(listBody.data)).toBe(true);
    expect(listBody.data.some((p) => p.id === postId)).toBe(true);

    const updated = await request(app)
      .patch(`/api/v1/posts/${postId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ title: "Updated Integration Post" });
    const updatedBody = updated.body as PostBody;
    expect(updated.status).toBe(200);
    expect(updatedBody.title).toBe("Updated Integration Post");

    const deleted = await request(app)
      .delete(`/api/v1/posts/${postId}`)
      .set("Authorization", `Bearer ${accessToken}`);
    expect(deleted.status).toBe(204);
  });

  it("POST /api/v1/auth/logout revokes the refresh token", async () => {
    const logout = await request(app)
      .post("/api/v1/auth/logout")
      .send({ refreshToken });
    expect(logout.status).toBe(204);

    const afterLogout = await request(app)
      .post("/api/v1/auth/refresh")
      .send({ refreshToken });
    expect(afterLogout.status).toBe(401);
  });
});
