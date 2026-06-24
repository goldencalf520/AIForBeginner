// 视频播放器。仅在 lessonAccess === "full" 时渲染（调用方保证）。
// 视频文件托管在 Vercel Blob，DB 只存其公开 URL。
export function VideoPlayer({ src, title }: { src: string; title?: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-black">
      <video
        controls
        preload="metadata"
        className="aspect-video w-full"
        src={src}
        aria-label={title ? `视频：${title}` : "课程视频"}
      >
        你的浏览器不支持视频播放。
      </video>
    </div>
  );
}
