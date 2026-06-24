import "dotenv/config";
import { db } from "./index";
import { seedDemoCourses } from "./demo-data";

// CLI 入口：`npm run db:seed`。与 /admin/settings 的「生成演示数据」按钮共用同一份逻辑。
async function main() {
  console.log("写入演示数据（会清空现有课程）…");
  const { courses, lessons } = await seedDemoCourses(db);
  console.log(`✅ seed 完成：${courses} 门课 / ${lessons} 节`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
