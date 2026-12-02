#!/usr/bin/env -S node
import type { Contract as End } from "../../snapshots/2fa054a0bd0e4d84ee777ab397c03857db3fd8650a577ae0627945943b4da793/contract";
import endContract from "../../snapshots/2fa054a0bd0e4d84ee777ab397c03857db3fd8650a577ae0627945943b4da793/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  lit,
  primaryKey,
  sql,
} from "@prisma/orm-postgres/migration";

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: "public" }),
      this.createTable({
        schema: "public",
        table: "Post",
        columns: [
          col("authorId", "uuid", {
            notNull: true,
            codecRef: { codecId: "pg/uuid@1" },
          }),
          col("body", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("createdAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("id", "uuid", {
            notNull: true,
            codecRef: { codecId: "pg/uuid@1" },
          }),
          col("published", "bool", {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: "pg/bool@1" },
          }),
          col("title", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("updatedAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
        ],
        constraints: [primaryKey(["id"])],
      }),
      this.createTable({
        schema: "public",
        table: "RefreshToken",
        columns: [
          col("createdAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("expiresAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("family", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("id", "uuid", {
            notNull: true,
            codecRef: { codecId: "pg/uuid@1" },
          }),
          col("ipAddress", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("replacedByHash", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("revokedAt", "timestamptz(3)", {
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("tokenHash", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("userAgent", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("userId", "uuid", {
            notNull: true,
            codecRef: { codecId: "pg/uuid@1" },
          }),
        ],
        constraints: [primaryKey(["id"])],
      }),
      this.createTable({
        schema: "public",
        table: "User",
        columns: [
          col("createdAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("email", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("id", "uuid", {
            notNull: true,
            codecRef: { codecId: "pg/uuid@1" },
          }),
          col("name", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("passwordHash", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("role", "text", {
            notNull: true,
            default: lit("USER"),
            codecRef: { codecId: "pg/text@1" },
          }),
          col("updatedAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          checkExpression(
            "User_role_check_1954e8c0",
            sql`"role" IN ('USER', 'ADMIN')`,
          ),
        ],
      }),
      this.addUnique({
        schema: "public",
        table: "RefreshToken",
        constraint: "RefreshToken_tokenHash_key",
        columns: ["tokenHash"],
      }),
      this.addUnique({
        schema: "public",
        table: "User",
        constraint: "User_email_key",
        columns: ["email"],
      }),
      this.createIndex({
        schema: "public",
        table: "Post",
        index: "Post_authorId_idx_e47547ed",
        columns: ["authorId"],
      }),
      this.createIndex({
        schema: "public",
        table: "Post",
        index: "Post_createdAt_idx_9575dbd7",
        columns: ["createdAt"],
      }),
      this.createIndex({
        schema: "public",
        table: "RefreshToken",
        index: "RefreshToken_family_idx_5d0f3de6",
        columns: ["family"],
      }),
      this.createIndex({
        schema: "public",
        table: "RefreshToken",
        index: "RefreshToken_userId_idx_a489d58a",
        columns: ["userId"],
      }),
      this.addForeignKey({
        schema: "public",
        table: "Post",
        foreignKey: {
          name: "Post_authorId_fkey",
          columns: ["authorId"],
          references: { schema: "public", table: "User", columns: ["id"] },
          onDelete: "cascade",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "RefreshToken",
        foreignKey: {
          name: "RefreshToken_userId_fkey",
          columns: ["userId"],
          references: { schema: "public", table: "User", columns: ["id"] },
          onDelete: "cascade",
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
