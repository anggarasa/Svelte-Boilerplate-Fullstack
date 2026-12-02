import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { db } from "./prisma/db.js";

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(
    `API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`,
  );
});

let shuttingDown = false;
function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\nReceived ${signal}, shutting down gracefully...`);
  server.close(() => {
    void db.close().finally(() => process.exit(0));
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
