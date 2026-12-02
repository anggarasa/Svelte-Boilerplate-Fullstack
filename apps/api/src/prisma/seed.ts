import "dotenv/config";
import { db } from "./db.js";
import { hashPassword } from "../utils/password.js";

async function seed() {
  const email = "demo@example.com";
  let user = await db.orm.public.User.where({ email }).first();

  if (!user) {
    const passwordHash = await hashPassword("Password123!");
    user = await db.orm.public.User.create({
      email,
      name: "Demo User",
      passwordHash,
      role: "USER",
    });
    console.log(`Created demo user: ${email} (password: Password123!)`);
  } else {
    console.log(`Demo user already exists: ${email}`);
  }

  const existingPosts = await db.orm.public.Post.where({
    authorId: user.id,
  }).all();
  if (existingPosts.length === 0) {
    const samples = [
      {
        title: "Welcome to Svelte 5 + Express + Prisma 8",
        body: "This post is stored in your local PostgreSQL database and served by Node.js + Express through Prisma ORM 8.",
      },
      {
        title: "JWT Access & Refresh Token Rotation",
        body: "Access tokens stay short-lived in memory/client state while httpOnly refresh tokens rotate automatically and revoke families on reuse.",
      },
      {
        title: "Tailwind v4 + Custom Component Kit",
        body: "The SvelteKit SPA ships with 28 reusable UI components, Iconoir icons, GSAP timelines, Motion scroll actions, and Lenis smooth scrolling.",
      },
    ];
    for (const sample of samples) {
      await db.orm.public.Post.create({
        ...sample,
        published: true,
        authorId: user.id,
      });
    }
    console.log(`Seeded ${samples.length} sample posts.`);
  }
}

try {
  await seed();
} finally {
  await db.close();
}
