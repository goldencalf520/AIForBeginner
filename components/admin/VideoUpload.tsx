"use client";

import { upload } from "@vercel/blob/client";
import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { BLOB_MULTIPART_UPLOAD_MIN_BYTES } from "@/lib/blob-upload-policy";
import { blobPathname } from "@/lib/blob-pathname";

// 视频直传 Vercel Blob。选文件后点「上传」→ URL 回填 → 再点表单「保存本节」入库。
export function VideoUpload({
  initialUrl,
  inputName = "videoUrl",
}: {
  initialUrl?: string | null;
  inputName?: string;
}) {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [fileName, setFileName] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function onFileChange() {
    const file = fileRef.current?.files?.[0];
    setFileName(file?.name ?? null);
    setError(null);
    setProgress(null);
  }

  async function handleUpload() {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("请先选择视频文件");
      return;
    }
    setError(null);
    setUploading(true);
    setProgress(0);
    try {
      const pathname = blobPathname(file.name, "videos");
      const blob = await upload(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/admin/blob-upload",
        contentType: file.type || undefined,
        multipart: file.size > BLOB_MULTIPART_UPLOAD_MIN_BYTES,
        onUploadProgress: (e) => setProgress(Math.round(e.percentage)),
      });
      setUrl(blob.url);
      setProgress(100);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "上传失败";
      const hint =
        msg.includes("Failed to fetch") || msg.includes("client token")
          ? "（请确认 Vercel 项目已配置 BLOB_READ_WRITE_TOKEN 并重新部署）"
          : "";
      setError(`${msg}${hint}`);
      setProgress(null);
    } finally {
      setUploading(false);
    }
  }

  const hasUrl = Boolean(url);

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card/30 p-4">
      <div className="space-y-1">
        <p className="text-xs font-medium text-text-secondary">课程视频</p>
        <p className="text-xs text-text-muted">
          支持 MP4 / WebM 等，单文件最大 1GB。需配置 <code className="text-accent">BLOB_READ_WRITE_TOKEN</code>。
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/x-m4v,video/*"
          onChange={onFileChange}
          disabled={uploading}
          className="max-w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-card-hover file:px-3 file:py-1.5 file:text-sm file:text-text-primary"
        />
        <button
          type="button"
          onClick={handleUpload}
          disabled={uploading || !fileName}
          className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm"
        >
          <Upload className="h-4 w-4" />
          {uploading ? "上传中…" : "上传视频"}
        </button>
      </div>

      {fileName && !uploading && progress !== 100 && (
        <p className="text-xs text-text-muted">已选文件：{fileName}（点「上传视频」开始上传）</p>
      )}

      {uploading && progress !== null && (
        <div className="space-y-1">
          <div className="h-2 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-text-secondary">上传中 {progress}%</p>
        </div>
      )}

      {!uploading && hasUrl && progress === 100 && (
        <p className="text-xs text-success">✓ 上传成功，记得点击下方「保存本节」写入数据库</p>
      )}

      {error && <p className="text-xs text-danger">{error}</p>}

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-text-secondary">视频 URL</span>
        <input
          type="text"
          name={inputName}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="上传后自动填入；也可手填七牛 / 其它 CDN 外链"
          className="field"
        />
      </label>

      {hasUrl && (
        <video src={url} controls className="aspect-video w-full rounded-lg border border-border" />
      )}
    </div>
  );
}
