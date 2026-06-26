import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdminViewer } from "@/lib/access";

export const runtime = "nodejs";

// 客户端直传 Vercel Blob 的令牌签发端点（@vercel/blob/client 的 upload() 会先打这里）。
// 仅管理员可用；上传的视频 URL 由前端拿到后写入 lessons.video_url。
export async function POST(request: Request): Promise<NextResponse> {
  if (!(await isAdminViewer())) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return NextResponse.json(
      {
        error:
          "BLOB_READ_WRITE_TOKEN 未配置。请在 Vercel 控制台 → Storage → Blob 创建存储并关联本项目，然后重新部署。",
      },
      { status: 503 }
    );
  }

  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      token,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [
          // 视频（课程）
          "video/mp4",
          "video/webm",
          "video/quicktime",
          "video/x-m4v",
          // 图片（背景设置等）
          "image/png",
          "image/jpeg",
          "image/webp",
          "image/gif",
          "image/svg+xml",
        ],
        maximumSizeInBytes: 1024 * 1024 * 1024, // 1GB
        addRandomSuffix: true,
        // 大视频 multipart 上传可能超过默认 30 分钟窗口
        validUntil: Date.now() + 2 * 60 * 60 * 1000,
      }),
    });
    return NextResponse.json(json);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "upload failed" },
      { status: 400 }
    );
  }
}
