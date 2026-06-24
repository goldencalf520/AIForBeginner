import type { Metadata } from "next";
import { Geist, Geist_Mono, Bebas_Neue } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { getSiteConfig } from "@/lib/settings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 展示字体（大标题）：Bebas Neue，呼应 FightFlow 的硬朗风格。
const bebas = Bebas_Neue({
  variable: "--font-bebas",
  weight: "400",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { siteTitle } = await getSiteConfig();
  return {
    title: siteTitle,
    description: "面向 AI 小白的软件开发与 AI 工具实战课程",
    icons: {
      icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
      shortcut: ["/icon.svg"],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const config = await getSiteConfig();
  // 背景设置：纯色 / 图片 / 默认（沿用 globals.css 的主题色）。
  const bodyStyle: React.CSSProperties =
    config.bgType === "color"
      ? { background: config.bgColor }
      : config.bgType === "image" && config.bgImageUrl
        ? {
            backgroundImage: `url(${config.bgImageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed",
          }
        : {};

  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} ${bebas.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col" style={bodyStyle}>
        <SiteHeader />
        <main className="container-pad flex-1 py-10 md:py-14">{children}</main>
        <footer className="border-t border-border py-6 text-center text-xs text-text-muted">
          AI 小白课堂 · 用 Claude / Codex 从零开始
        </footer>
      </body>
    </html>
  );
}
