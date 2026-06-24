import "dotenv/config";

// 在 Vercel build 阶段运行：把 drizzle/ 下的迁移应用到 DATABASE_URL 指向的库。
// 迁移是幂等的——已应用过的会被 __drizzle_migrations 记录并自动跳过。
// 无 DATABASE_URL 时静默跳过（方便本地无库也能 build）。
// 注意：这里只建/改表，绝不灌种子数据（seed 会清空重灌，不能放进部署流程）。
async function run() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.warn("[migrate] 跳过：未设置 DATABASE_URL");
    return;
  }
  const driver = (process.env.DB_DRIVER ?? "neon").toLowerCase();
  const migrationsFolder = "./drizzle";

  if (driver === "postgres") {
    // Supabase / 自托管 Postgres
    const postgres = (await import("postgres")).default;
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    const client = postgres(url, { max: 1 });
    await migrate(drizzle(client), { migrationsFolder });
    await client.end();
  } else {
    // 默认 Neon（Vercel 自带）
    const { neon } = await import("@neondatabase/serverless");
    const { drizzle } = await import("drizzle-orm/neon-http");
    const { migrate } = await import("drizzle-orm/neon-http/migrator");
    await migrate(drizzle(neon(url)), { migrationsFolder });
  }
  console.log("[migrate] 完成 ✅");
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[migrate] 失败：", err);
    process.exit(1);
  });
