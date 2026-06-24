"use client";

import { upload } from "@vercel/blob/client";
import { useRef, useState } from "react";

// 视频直传 Vercel Blob。上传成功后把 Blob URL 回填到指定的隐藏 input（name=videoUrl），
// 随表单一起 submit 入库。直传不经服务器，适合大文件。
export function VideoUpload({
  initialUrl,
  inputName = "videoUrl",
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
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/admin/blob-upload",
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
        <input
          ref={fileRef}
          type="file"
          accept="video/*"
          onChange={onPick}
          className="text-sm"
        />
        {progress !== null && progress < 100 && (
          <span className="text-xs text-neutral-500">上传中 {progress}%</span>
        )}
        {url && progress === 100 && (
          <span className="text-xs text-emerald-600">✓ 已上传</span>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <input
        type="text"
        name={inputName}
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="视频 URL（上传后自动填入，也可手填外链）"
        className="w-full rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-black/40 dark:border-white/15"
      />
      {url && (
        <video src={url} controls className="aspect-video w-full rounded-md border border-black/10" />
      )}
    </div>
  );
}
