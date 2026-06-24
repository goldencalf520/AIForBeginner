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

  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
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
      }),
      // 直传完成后的回调（本地无公网回调，忽略即可；URL 由前端从 upload() 返回值获取）。
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(json);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "upload failed" },
      { status: 400 }
    );
  }
}
