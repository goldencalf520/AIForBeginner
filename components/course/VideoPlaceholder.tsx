import { Clapperboard } from "lucide-react";

// 本节已解锁但尚未上传视频时的占位。避免空白区域让用户以为页面出错。
export function VideoPlaceholder() {
  return (
    <div
      className="flex aspect-video flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card/60 px-6 text-center"
      role="status"
      aria-label="视频制作中"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
        <Clapperboard className="h-5 w-5" />
      </div>
      <p className="text-sm font-medium text-text-primary">视频制作中</p>
      <p className="max-w-sm text-xs leading-relaxed text-text-muted">
        可先阅读下方正文跟着操作；视频上线后会自动显示在此处。
      </p>
    </div>
  );
}
