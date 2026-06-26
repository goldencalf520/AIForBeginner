import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono, Bebas_Neue } from "next/font/google";
import "./globals.css";
import { SiteHeader, SiteHeaderShell } from "@/components/SiteHeader";
import { getSiteConfig } from "@/lib/settings";

function themeBootScript(siteTheme: string): string {
  return `(function(){try{var site=${JSON.stringify(siteTheme)};var s=localStorage.getItem("afb:theme");var choice="site";if(s){var p=JSON.parse(s);if(p.choice)choice=p.choice;}var id=choice==="site"?site:choice;var modes={ember:"dark",midnight:"dark",forest:"dark",daybreak:"light",paper:"light",snow:"light"};document.documentElement.dataset.theme=id;document.documentElement.style.colorScheme=modes[id]||"dark";}catch(e){}})();`;
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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

  return (
    <html
      lang="zh-CN"
      data-theme={config.siteTheme}
      className={`${geistSans.variable} ${geistMono.variable} ${bebas.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript(config.siteTheme) }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Suspense fallback={<SiteHeaderShell siteTitle={config.siteTitle} />}>
          <SiteHeader />
        </Suspense>
        <main className="container-pad flex-1 py-10 md:py-14">{children}</main>
        <footer className="border-t border-border py-6 text-center text-xs text-text-muted">
          AI 小白课堂 · 用 Claude / Codex 从零开始
        </footer>
      </body>
    </html>
  );
}
