import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Neon 与 Supabase 都是标准 Postgres，迁移用 postgresql dialect 即可（通过 DATABASE_URL）。
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
});
