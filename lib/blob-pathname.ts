/** Blob 存储路径：只用 ASCII，避免中文文件名导致上传 API 异常。 */
export function blobPathname(
  originalName: string,
  folder: "videos" | "images"
): string {
  const dot = originalName.lastIndexOf(".");
  const ext =
    dot >= 0
      ? originalName
          .slice(dot + 1)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
      : "";
  const fallback = folder === "videos" ? "mp4" : "png";
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${folder}/${id}.${ext || fallback}`;
}
