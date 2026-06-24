import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

// 单一连接串 DATABASE_URL；按 DB_DRIVER 选驱动：
//   neon     → Vercel Neon（HTTP serverless 驱动，默认）
//   postgres → Supabase / 自托管 Postgres（postgres.js 驱动）
// 业务代码只 import { db, schema }，切库零改动。两种驱动的 drizzle 查询 API
// 一致，这里统一暴露为 PostgresJsDatabase 类型以消除联合类型摩擦。
export type AppDb = PostgresJsDatabase<typeof schema>;

function buildDb(): AppDb {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("缺少 DATABASE_URL（在 .env.local 配置 Neon 或 Supabase 连接串）");
  }
  const driver = (process.env.DB_DRIVER ?? "neon").toLowerCase();

  if (driver === "postgres") {
    // Supabase / 自托管：postgres.js（pooler 下关闭 prepared statements）
    const client = postgres(url, { prepare: false });
    return drizzlePg(client, { schema });
  }

  // 默认 Neon（Vercel 自带）：HTTP serverless
  const sql = neon(url);
  return drizzleNeon(sql, { schema }) as unknown as AppDb;
}

// 进程内单例（dev 热重载不重复建连）
const globalForDb = globalThis as unknown as { __afbDb?: AppDb };
export const db: AppDb = globalForDb.__afbDb ?? buildDb();
if (process.env.NODE_ENV !== "production") globalForDb.__afbDb = db;

export { schema };
