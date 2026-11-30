import { Download, FileText, Lock } from "lucide-react";
import type { CourseAttachment } from "@/lib/course-attachments";

interface CourseAttachmentLink extends CourseAttachment {
  href?: string;
}

export function CourseAttachments({
  attachments,
  unlocked,
}: {
  attachments: CourseAttachmentLink[];
  unlocked: boolean;
}) {
  if (attachments.length === 0) return null;

  return (
    <section className="glass-card space-y-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-text-primary">附件资料</h2>
        </div>
        {!unlocked && (
          <span className="inline-flex items-center gap-1 text-xs text-text-muted">
            <Lock className="h-3.5 w-3.5" /> 需解锁
          </span>
        )}
      </div>

      <div className="grid gap-2">
        {attachments.map((attachment) =>
          unlocked && attachment.href ? (
            <a
              key={attachment.url}
              href={attachment.href}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm transition-colors hover:border-primary/40 hover:bg-card-hover"
            >
              <span className="min-w-0">
                <span className="block truncate text-text-primary group-hover:text-primary">
                  {attachment.title}
                </span>
                {attachment.sizeLabel && (
                  <span className="text-xs text-text-muted">{attachment.sizeLabel}</span>
                )}
              </span>
              <Download className="h-4 w-4 shrink-0 text-text-muted group-hover:text-primary" />
            </a>
          ) : (
            <div
              key={attachment.url}
              className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-sm text-text-muted"
            >
              <span className="min-w-0">
                <span className="block truncate">{attachment.title}</span>
                {attachment.sizeLabel && (
                  <span className="text-xs text-text-muted">{attachment.sizeLabel}</span>
                )}
              </span>
              <Lock className="h-4 w-4 shrink-0" />
            </div>
          )
        )}
      </div>
    </section>
  );
}
