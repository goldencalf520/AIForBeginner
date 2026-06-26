"use client";

import { upload } from "@vercel/blob/client";
import { useRef, useState } from "react";
import { blobPathname } from "@/lib/blob-pathname";

// 图片直传 Vercel Blob（背景图等）。上传成功后把 URL 回填到 name 指定的 input，随表单提交。
export function ImageUpload({
  initialUrl,
  inputName = "bgImageUrl",
}: {
  initialUrl?: string | null;
  inputName?: string;
}) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPick() {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      const pathname = blobPathname(file.name, "images");
      const blob = await upload(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/admin/blob-upload",
        contentType: file.type || undefined,
        onUploadProgress: (e) => setProgress(Math.round(e.percentage)),
      });
      setUrl(blob.url);
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
      setProgress(null);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <input ref={fileRef} type="file" accept="image/*" onChange={onPick} className="text-sm" />
        {progress !== null && progress < 100 && (
          <span className="text-xs text-text-secondary">上传中 {progress}%</span>
        )}
        {url && progress === 100 && <span className="text-xs text-success">✓ 已上传</span>}
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
      <input
        type="text"
        name={inputName}
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="背景图 URL（上传后自动填入，也可手填外链）"
        className="field"
      />
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="背景预览" className="h-32 w-full rounded-lg border border-border object-cover" />
      )}
    </div>
  );
}
