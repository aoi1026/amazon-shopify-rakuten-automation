import { cn } from "@/lib/utils";

const SEVERITY: Record<string, { label: string; cls: string }> = {
  info: { label: "情報", cls: "bg-slate-100 text-slate-600" },
  opportunity: { label: "機会", cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
  warning: { label: "注意", cls: "bg-amber-50 text-amber-700 border border-amber-200" },
  critical: { label: "緊急", cls: "bg-rose-50 text-rose-700 border border-rose-200" },
};

const LEVEL: Record<string, { label: string; cls: string }> = {
  high: { label: "高", cls: "bg-indigo-50 text-indigo-700 border border-indigo-200" },
  medium: { label: "中", cls: "bg-slate-100 text-slate-600" },
  low: { label: "低", cls: "bg-slate-50 text-slate-500 border border-slate-200" },
};

export function SeverityBadge({ severity }: { severity: string }) {
  const s = SEVERITY[severity] ?? SEVERITY.info;
  return <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", s.cls)}>{s.label}</span>;
}

export function LevelBadge({ kind, level }: { kind: "impact" | "effort"; level: string }) {
  const l = LEVEL[level] ?? LEVEL.medium;
  return (
    <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", l.cls)}>
      {kind === "impact" ? "効果" : "工数"} {l.label}
    </span>
  );
}

export function StatusDot({ status }: { status: "connected" | "mock" | "error" }) {
  const map = {
    connected: { cls: "bg-emerald-500", label: "連携済み" },
    mock: { cls: "bg-amber-400", label: "デモデータ" },
    error: { cls: "bg-rose-500", label: "要対応" },
  } as const;
  const s = map[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
      <span className={cn("h-2 w-2 rounded-full", s.cls)} />
      {s.label}
    </span>
  );
}
