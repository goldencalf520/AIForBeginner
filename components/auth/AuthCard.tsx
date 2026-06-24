"use client";

import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}

// 极简卡片容器。用 Tailwind 类，无第三方 UI 依赖；可按项目设计体系替换。
export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center p-5">
      <div className="flex w-full max-w-sm flex-col items-center">
        <div className="glass-card relative w-full overflow-hidden p-7 shadow-2xl">
          <div className="bg-radial-glow pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative">
            <div className="mb-6 space-y-1.5 text-center">
              <h1 className="heading-display text-2xl tracking-wide">{title}</h1>
              {subtitle && <p className="text-sm text-text-secondary">{subtitle}</p>}
            </div>
            {children}
          </div>
        </div>
        {footer && <div className="mt-6 text-center text-sm text-text-secondary">{footer}</div>}
      </div>
    </div>
  );
}
