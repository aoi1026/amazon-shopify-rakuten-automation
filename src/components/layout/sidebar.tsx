"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Store, Sparkles, Bot } from "lucide-react";
import { AGENT_LIST } from "@/lib/agents/definitions";
import { AgentIcon } from "@/components/ui/agent-icon";
import { accent } from "@/components/ui/accents";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-ink-900 text-slate-300">
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-white/5">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-lg">
          <Bot className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-bold text-white">EC Auto Agents</div>
          <div className="text-[11px] text-slate-400">運営自動化プラットフォーム</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <NavItem href="/" active={isActive("/")} icon={<LayoutDashboard className="h-4 w-4" />}>
            ダッシュボード
          </NavItem>
          <NavItem href="/stores" active={isActive("/stores")} icon={<Store className="h-4 w-4" />}>
            店舗一覧
          </NavItem>
        </div>

        <div>
          <div className="px-3 mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <Sparkles className="h-3 w-3" />
            AIエージェント
          </div>
          <div className="space-y-1">
            {AGENT_LIST.map((a) => {
              const href = `/agents/${a.id}`;
              const active = isActive(href);
              const ac = accent(a.accent);
              return (
                <Link
                  key={a.id}
                  href={href}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white", ac.gradient)}>
                    <AgentIcon name={a.icon} className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate">{a.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="px-4 py-3 border-t border-white/5 text-[11px] text-slate-500">
        90サイト以上の運営支援を自動化
      </div>
    </aside>
  );
}

function NavItem({
  href,
  active,
  icon,
  children,
}: {
  href: string;
  active: boolean;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
      )}
    >
      {icon}
      {children}
    </Link>
  );
}
