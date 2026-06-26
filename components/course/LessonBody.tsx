import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.min.css";

// 课程正文（Markdown 渲染）。深色主题排版 + 代码块语法高亮。
export function LessonBody({ markdown }: { markdown: string }) {
  return (
    <div className="lesson-body space-y-4 text-[15px] leading-7 text-text-secondary">
      <ReactMarkdown
        rehypePlugins={[rehypeHighlight]}
        components={{
          h1: (p) => <h1 className="heading-display mt-2 text-2xl text-text-primary" {...p} />,
          h2: (p) => <h2 className="mt-6 text-xl font-semibold text-text-primary" {...p} />,
          h3: (p) => <h3 className="mt-4 text-lg font-semibold text-text-primary" {...p} />,
          p: (p) => <p className="my-3" {...p} />,
          strong: (p) => <strong className="font-semibold text-text-primary" {...p} />,
          ul: (p) => <ul className="my-3 list-disc space-y-1 pl-6 marker:text-primary" {...p} />,
          ol: (p) => <ol className="my-3 list-decimal space-y-1 pl-6 marker:text-primary" {...p} />,
          a: (p) => (
            <a
              className="text-primary underline underline-offset-2 hover:text-primary-hover"
              {...p}
            />
          ),
          code: ({ className, children, ...props }) => {
            const isBlock = className?.includes("language-");
            if (isBlock) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="rounded bg-card-hover px-1.5 py-0.5 font-mono text-[13px] text-accent"
                {...props}
              >
                {children}
              </code>
            );
          },
          pre: (p) => (
            <pre
              className="my-4 overflow-x-auto rounded-lg border border-border bg-card p-4 font-mono text-[13px]"
              {...p}
            />
          ),
          blockquote: (p) => (
            <blockquote className="my-4 border-l-2 border-primary/50 pl-4 text-text-muted" {...p} />
          ),
          img: ({ alt, ...props }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={alt ?? "课程笔记插图"}
              className="my-4 w-full rounded-xl border border-border bg-card object-contain"
              loading="lazy"
              {...props}
            />
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
