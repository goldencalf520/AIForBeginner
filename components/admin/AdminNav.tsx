import Link from "next/link";
import { BookOpen, ExternalLink, Settings } from "lucide-react";

interface AdminNavProps {
  active: "content" | "settings";
}

export function AdminNav({ active }: AdminNavProps) {
  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-text-muted">Admin</p>
          <h1 className="text-2xl font-bold tracking-tight">
            {active === "content" ? "内容管理" : "站点设置"}
          </h1>
        </div>
        <Link
          href="/"
          className="btn-ghost inline-flex items-center gap-1.5 text-sm"
        >
          查看站点
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <nav className="flex gap-1 rounded-xl border border-border bg-card/50 p-1">
        <AdminTab
          href="/admin"
          active={active === "content"}
          icon={<BookOpen className="h-4 w-4" />}
          label="内容管理"
        />
        <AdminTab
          href="/admin/settings"
          active={active === "settings"}
          icon={<Settings className="h-4 w-4" />}
          label="站点设置"
        />
      </nav>
    </header>
  );
}

function AdminTab({
  href,
  active,
  icon,
  label,
}: {
  href: string;
  active: boolean;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors sm:flex-none sm:justify-start ${
        active
          ? "bg-primary/10 text-text-primary ring-1 ring-primary/25"
          : "text-text-secondary hover:bg-card-hover hover:text-text-primary"
      }`}
    >
      <span className={active ? "text-primary" : "text-text-muted"}>{icon}</span>
      {label}
    </Link>
  );
}
