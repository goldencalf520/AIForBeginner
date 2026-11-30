export interface CourseAttachment {
  title: string;
  url: string;
  sizeLabel?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseCourseAttachments(value: unknown): CourseAttachment[] {
  let parsed = value;
  if (typeof value === "string") {
    if (!value.trim()) return [];
    try {
      parsed = JSON.parse(value);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(parsed)) return [];

  return parsed.flatMap((item) => {
    if (!isRecord(item)) return [];
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const url = typeof item.url === "string" ? item.url.trim() : "";
    const sizeLabel =
      typeof item.sizeLabel === "string" && item.sizeLabel.trim()
        ? item.sizeLabel.trim()
        : undefined;
    if (!title || !url) return [];
    return [{ title, url, ...(sizeLabel ? { sizeLabel } : {}) }];
  });
}

export function stringifyCourseAttachments(value: unknown): string {
  const attachments = parseCourseAttachments(value);
  return attachments.length ? JSON.stringify(attachments, null, 2) : "";
}
