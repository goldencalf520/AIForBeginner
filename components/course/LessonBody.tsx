import ReactMarkdown from "react-markdown";

// 课程正文（Markdown 渲染）。用 Tailwind 基础排版，无需 typography 插件。
export function LessonBody({ markdown }: { markdown: string }) {
  return (
    <div className="space-y-4 text-[15px] leading-7 text-neutral-800 dark:text-neutral-200">
      <ReactMarkdown
        components={{
          h1: (p) => <h1 className="mt-2 text-2xl font-bold" {...p} />,
          h2: (p) => <h2 className="mt-6 text-xl font-semibold" {...p} />,
          h3: (p) => <h3 className="mt-4 text-lg font-semibold" {...p} />,
          p: (p) => <p className="my-3" {...p} />,
          ul: (p) => <ul className="my-3 list-disc space-y-1 pl-6" {...p} />,
          ol: (p) => <ol className="my-3 list-decimal space-y-1 pl-6" {...p} />,
          a: (p) => <a className="underline underline-offset-2" {...p} />,
          code: (p) => (
            <code
              className="rounded bg-black/[0.06] px-1.5 py-0.5 text-[13px] dark:bg-white/10"
              {...p}
            />
          ),
          pre: (p) => (
            <pre
              className="my-4 overflow-x-auto rounded-lg bg-black/[0.06] p-4 text-[13px] dark:bg-white/10"
              {...p}
            />
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
