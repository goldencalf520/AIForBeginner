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

// 进程内单例（dev 热重载不重复建连）。
// 懒加载：首次真正查询时才建连，避免 next build「collect page data」阶段
// 仅导入模块就因缺 DATABASE_URL 而报错（线上运行时 env 齐全，照常工作）。
const globalForDb = globalThis as unknown as { __afbDb?: AppDb };

function getDb(): AppDb {
  if (!globalForDb.__afbDb) globalForDb.__afbDb = buildDb();
  return globalForDb.__afbDb;
}

export const db = new Proxy({} as AppDb, {
  get(_target, prop, receiver) {
    const real = getDb() as unknown as Record<string | symbol, unknown>;
    const value = Reflect.get(real, prop, receiver);
    return typeof value === "function" ? value.bind(real) : value;
  },
}) as AppDb;

export { schema };
