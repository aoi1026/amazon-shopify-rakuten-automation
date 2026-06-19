import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  sub,
  changePct,
  icon: Icon,
  accentCls = "text-brand-600 bg-brand-500/10",
}: {
  label: string;
  value: string;
  sub?: string;
  changePct?: number;
  icon: LucideIcon;
  accentCls?: string;
}) {
  const up = (changePct ?? 0) >= 0;
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <span className="text-sm text-slate-500">{label}</span>
        <span className={cn("grid h-8 w-8 place-items-center rounded-lg", accentCls)}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 text-2xl font-bold text-slate-900 tracking-tight">{value}</div>
      <div className="mt-1 flex items-center gap-2 text-xs">
        {changePct !== undefined && (
          <span className={cn("inline-flex items-center gap-0.5 font-medium", up ? "text-emerald-600" : "text-rose-600")}>
            {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(changePct).toFixed(1)}%
          </span>
        )}
        {sub && <span className="text-slate-400">{sub}</span>}
      </div>
    </div>
  );
}
