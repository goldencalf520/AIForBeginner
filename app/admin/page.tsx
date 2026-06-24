import Link from "next/link";
import { getCourseOutline } from "@/lib/db/queries";
import { isAdminViewer } from "@/lib/access";
import { VideoUpload } from "@/components/admin/VideoUpload";
import {
  createCourse,
  createLesson,
  deleteCourse,
  deleteLesson,
  updateCourse,
  updateLesson,
} from "./actions";

export const dynamic = "force-dynamic";

const fieldCls =
  "w-full rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/15";
const btnPrimary =
  "rounded-md bg-black px-3 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-black";
const btnGhost =
  "rounded-md border border-black/15 px-3 py-1.5 text-sm font-medium dark:border-white/20";

export default async function AdminPage() {
  if (!(await isAdminViewer())) {
    return (
      <div className="space-y-3">
        <h1 className="text-xl font-semibold">无权访问</h1>
        <p className="text-sm text-neutral-500">
          需要管理员账号（邮箱在 ADMIN_EMAILS 白名单中）。
        </p>
        <Link href="/" className="text-sm underline">
          返回首页
        </Link>
      </div>
    );
  }

  const courses = await getCourseOutline();

  return (
    <div className="space-y-10">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">内容管理</h1>
        <nav className="flex gap-4 text-sm">
          <Link href="/admin/settings" className="underline">
            设置
          </Link>
          <Link href="/" className="underline">
            查看站点
          </Link>
        </nav>
      </header>

      {/* 新建课程 */}
      <section className="rounded-xl border border-black/10 p-5 dark:border-white/10">
        <h2 className="mb-3 text-sm font-semibold">新建课程</h2>
        <form action={createCourse} className="grid gap-3 sm:grid-cols-2">
          <input name="title" placeholder="课程标题" required className={fieldCls} />
          <input name="slug" placeholder="slug（URL 唯一标识）" required className={fieldCls} />
          <input
            name="sortOrder"
            type="number"
            placeholder="排序（数字越小越靠前）"
            defaultValue={courses.length + 1}
            className={fieldCls}
          />
          <input name="description" placeholder="课程简介" className={fieldCls} />
          <div className="sm:col-span-2">
            <button type="submit" className={btnPrimary}>
              创建课程
            </button>
          </div>
        </form>
      </section>

      {/* 课程列表 + 编辑 */}
      {courses.map((course) => (
        <section
          key={course.id}
          className="space-y-5 rounded-xl border border-black/10 p-5 dark:border-white/10"
        >
          <form action={updateCourse} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="id" value={course.id} />
            <input name="title" defaultValue={course.title} className={fieldCls} />
            <input name="slug" defaultValue={course.slug} className={fieldCls} />
            <input
              name="sortOrder"
              type="number"
              defaultValue={course.sortOrder}
              className={fieldCls}
            />
            <input name="description" defaultValue={course.description} className={fieldCls} />
            <div className="flex gap-2 sm:col-span-2">
              <button type="submit" className={btnPrimary}>
                保存课程
              </button>
            </div>
          </form>
          <form action={deleteCourse}>
            <input type="hidden" name="id" value={course.id} />
            <button type="submit" className="text-xs text-red-600 hover:underline">
              删除整门课程（连同其全部节）
            </button>
          </form>

          {/* 节列表 */}
          <div className="space-y-4 border-t border-black/10 pt-4 dark:border-white/10">
            <h3 className="text-sm font-semibold">章节（{course.lessons.length}）</h3>
            {course.lessons.map((lesson) => (
              <details
                key={lesson.id}
                className="rounded-lg border border-black/10 p-3 dark:border-white/10"
              >
                <summary className="cursor-pointer text-sm">
                  {lesson.sortOrder}. {lesson.title}
                </summary>
                <form action={updateLesson} className="mt-3 space-y-3">
                  <input type="hidden" name="id" value={lesson.id} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input name="title" defaultValue={lesson.title} className={fieldCls} />
                    <input name="slug" defaultValue={lesson.slug} className={fieldCls} />
                    <input
                      name="sortOrder"
                      type="number"
                      defaultValue={lesson.sortOrder}
                      className={fieldCls}
                    />
                    <input
                      name="durationSec"
                      type="number"
                      placeholder="时长（秒，可空）"
                      defaultValue={lesson.durationSec ?? undefined}
                      className={fieldCls}
                    />
                  </div>
                  <textarea
                    name="bodyMd"
                    defaultValue={lesson.bodyMd}
                    rows={8}
                    placeholder="正文（Markdown）"
                    className={`${fieldCls} font-mono`}
                  />
                  <VideoUpload initialUrl={lesson.videoUrl} />
                  <div className="flex gap-2">
                    <button type="submit" className={btnPrimary}>
                      保存本节
                    </button>
                  </div>
                </form>
                <form action={deleteLesson} className="mt-2">
                  <input type="hidden" name="id" value={lesson.id} />
                  <button type="submit" className="text-xs text-red-600 hover:underline">
                    删除本节
                  </button>
                </form>
              </details>
            ))}

            {/* 新增节 */}
            <details className="rounded-lg border border-dashed border-black/20 p-3 dark:border-white/20">
              <summary className="cursor-pointer text-sm font-medium">+ 新增一节</summary>
              <form action={createLesson} className="mt-3 space-y-3">
                <input type="hidden" name="courseId" value={course.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input name="title" placeholder="节标题" required className={fieldCls} />
                  <input name="slug" placeholder="slug" required className={fieldCls} />
                  <input
                    name="sortOrder"
                    type="number"
                    placeholder="排序"
                    defaultValue={course.lessons.length + 1}
                    className={fieldCls}
                  />
                  <input
                    name="durationSec"
                    type="number"
                    placeholder="时长（秒，可空）"
                    className={fieldCls}
                  />
                </div>
                <textarea
                  name="bodyMd"
                  rows={6}
                  placeholder="正文（Markdown）"
                  className={`${fieldCls} font-mono`}
                />
                <VideoUpload />
                <button type="submit" className={btnGhost}>
                  添加本节
                </button>
              </form>
            </details>
          </div>
        </section>
      ))}
    </div>
  );
}
