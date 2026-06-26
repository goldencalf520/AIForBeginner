import Link from "next/link";
import { ChevronRight, Lock, PlayCircle } from "lucide-react";
import type { CourseCatalog as CourseCatalogData, CourseWithLessons } from "@/lib/db/queries";
import { lessonBadge, type AccessViewer } from "@/lib/access-rules";
import type { Viewer } from "@/lib/access";

const LESSON_PREVIEW_LIMIT = 5;

export function CourseCatalog({
  catalog,
  viewer,
}: {
  catalog: CourseCatalogData;
  viewer: Viewer | null;
}) {
  const v = viewer ?? { loggedIn: false, inviteValid: false };
  const activeCategories = catalog.categories.filter((c) => c.courses.length > 0);

  if (activeCategories.length === 0 && catalog.uncategorized.length === 0) {
    return null;
  }

  return (
    <div className="space-y-10">
      {activeCategories.length > 1 && (
        <nav className="flex flex-wrap gap-2">
          {activeCategories.map((cat) => (
            <a
              key={cat.id}
              href={`#category-${cat.slug}`}
              className="chip border-border text-text-secondary transition-colors hover:border-primary/40 hover:text-text-primary"
            >
              {cat.title}
              <span className="ml-1 font-mono text-[10px] text-text-muted">{cat.courses.length}</span>
            </a>
          ))}
          {catalog.uncategorized.length > 0 && (
            <a
              href="#category-other"
              className="chip border-border text-text-secondary transition-colors hover:border-primary/40 hover:text-text-primary"
            >
              其他
            </a>
          )}
        </nav>
      )}

      {activeCategories.map((cat) => (
        <section key={cat.id} id={`category-${cat.slug}`} className="scroll-mt-24 space-y-4">
          <div className="space-y-1">
            <h3 className="text-xl font-semibold tracking-tight">{cat.title}</h3>
            {cat.description && (
              <p className="max-w-3xl text-sm text-text-secondary">{cat.description}</p>
            )}
          </div>
          <CourseGrid courses={cat.courses} viewer={v} />
        </section>
      ))}

      {catalog.uncategorized.length > 0 && (
        <section id="category-other" className="scroll-mt-24 space-y-4">
          <div className="space-y-1">
            <h3 className="text-xl font-semibold tracking-tight">其他课程</h3>
            <p className="text-sm text-text-secondary">尚未归入分类的课程。</p>
          </div>
          <CourseGrid courses={catalog.uncategorized} viewer={v} />
        </section>
      )}
    </div>
  );
}

function CourseGrid({
  courses,
  viewer,
}: {
  courses: CourseWithLessons[];
  viewer: AccessViewer;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {courses.map((course, ci) => (
        <section key={course.id} className="glass-card card-hover relative overflow-hidden p-6">
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-20" />
          <div className="relative">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-primary">
                {String(ci + 1).padStart(2, "0")}
              </span>
              <h2 className="text-lg font-semibold">
                <Link href={`/courses/${course.slug}`} className="hover:text-primary">
                  {course.title}
                </Link>
              </h2>
            </div>
            <p className="mb-4 text-sm text-text-secondary">{course.description}</p>

            <ol className="space-y-1.5">
              {course.lessons.slice(0, LESSON_PREVIEW_LIMIT).map((lesson, i) => {
                const badge = lessonBadge(viewer, i === 0);
                return (
                  <li key={lesson.id}>
                    <Link
                      href={`/courses/${course.slug}/${lesson.slug}`}
                      className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-text-secondary transition-colors hover:bg-card-hover hover:text-text-primary"
                    >
                      <span className="font-mono text-xs text-text-muted">{i + 1}.</span>
                      <span className="flex-1">{lesson.title}</span>
                      {badge === "trial" ? (
                        <span className="chip border-success/40 text-success">
                          <PlayCircle className="h-3 w-3" /> 试看
                        </span>
                      ) : badge === "watchable" ? (
                        <span className="inline-flex items-center gap-1 text-xs text-success">
                          <PlayCircle className="h-3 w-3" /> 可观看
                        </span>
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-text-muted" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>

            {course.lessons.length > LESSON_PREVIEW_LIMIT && (
              <Link
                href={`/courses/${course.slug}`}
                className="mt-3 inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-card-hover"
              >
                更多
                <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

/** 流式 fallback：未登录态渲染分类大纲 */
export function CourseCatalogFallback({ catalog }: { catalog: CourseCatalogData }) {
  return <CourseCatalog catalog={catalog} viewer={null} />;
}
