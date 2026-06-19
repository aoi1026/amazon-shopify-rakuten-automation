import Link from "next/link";
import { Banknote, ShoppingCart, MousePointerClick, Megaphone, AlertTriangle, Inbox, Sparkles, ArrowRight } from "lucide-react";
import { getAllSnapshots } from "@/lib/mock-data";
import { computeKpis, yen, compactYen, pct } from "@/lib/analytics";
import { AGENT_LIST } from "@/lib/agents/definitions";
import { hasApiKey, MODEL } from "@/lib/ai";
import type { SalesPoint } from "@/lib/types";
import { PageHeader } from "@/components/layout/page-header";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { AgentCard } from "@/components/dashboard/agent-card";
import { StatusDot } from "@/components/ui/badges";

export default function DashboardPage() {
  const snapshots = getAllSnapshots();
  const kpis = snapshots.map((s) => ({ store: s.store, k: computeKpis(s) }));

  const totalRevenue = kpis.reduce((a, x) => a + x.k.revenue30d, 0);
  const totalPrevRevenue = kpis.reduce((a, x) => a + x.k.revenuePrev30d, 0);
  const revenueChange = totalPrevRevenue ? ((totalRevenue - totalPrevRevenue) / totalPrevRevenue) * 100 : 0;
  const totalOrders = kpis.reduce((a, x) => a + x.k.orders30d, 0);
  const totalVisitors = kpis.reduce((a, x) => a + x.k.visitors30d, 0);
  const avgCvr = totalVisitors ? (totalOrders / totalVisitors) * 100 : 0;
  const totalAdSpend = kpis.reduce((a, x) => a + x.k.adSpend, 0);
  const totalAdRevenue = kpis.reduce((a, x) => a + x.k.adRevenue, 0);
  const roas = totalAdSpend ? totalAdRevenue / totalAdSpend : 0;
  const openTickets = kpis.reduce((a, x) => a + x.k.openTickets, 0);
  const lowStock = kpis.reduce((a, x) => a + x.k.lowStockCount, 0);

  // 全店舗合算の日次売上
  const byDate = new Map<string, SalesPoint>();
  for (const snap of snapshots) {
    for (const p of snap.sales) {
      const cur = byDate.get(p.date) ?? { date: p.date, revenue: 0, orders: 0, visitors: 0 };
      cur.revenue += p.revenue;
      cur.orders += p.orders;
      cur.visitors += p.visitors;
      byDate.set(p.date, cur);
    }
  }
  const aggregateSales = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="pb-12">
      <PageHeader title="ダッシュボード" subtitle={`${snapshots.length}店舗を横断したリアルタイム運営ビュー`}>
        <span className="inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-xs font-medium text-slate-600">
          <Sparkles className="h-3.5 w-3.5 text-brand-600" />
          {hasApiKey() ? `AI連携: 有効 (${MODEL})` : "AI連携: デモモード"}
        </span>
      </PageHeader>

      <div className="px-6 lg:px-8 pt-6 space-y-8">
        {/* KPI */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <KpiCard label="総売上 (30日)" value={compactYen(totalRevenue)} changePct={revenueChange} sub="前30日比" icon={Banknote} accentCls="text-emerald-600 bg-emerald-500/10" />
          <KpiCard label="総注文数" value={totalOrders.toLocaleString()} sub="30日合計" icon={ShoppingCart} accentCls="text-blue-600 bg-blue-500/10" />
          <KpiCard label="平均転換率" value={pct(avgCvr, 2)} sub="全店平均" icon={MousePointerClick} accentCls="text-violet-600 bg-violet-500/10" />
          <KpiCard label="広告ROAS" value={roas.toFixed(2)} sub={`広告費 ${compactYen(totalAdSpend)}`} icon={Megaphone} accentCls="text-amber-600 bg-amber-500/10" />
          <KpiCard label="未対応問い合わせ" value={`${openTickets}件`} sub="全店合計" icon={Inbox} accentCls="text-cyan-600 bg-cyan-500/10" />
          <KpiCard label="在庫アラート" value={`${lowStock}件`} sub="発注点割れ" icon={AlertTriangle} accentCls="text-rose-600 bg-rose-500/10" />
        </div>

        {/* チャート + 店舗 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="card p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="font-semibold text-slate-900">売上推移（全店舗合算・90日）</h2>
                <p className="text-xs text-slate-500">日次の総売上</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-slate-900">{yen(totalRevenue)}</div>
                <div className="text-xs text-slate-400">直近30日</div>
              </div>
            </div>
            <RevenueChart data={aggregateSales} />
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-slate-900">店舗</h2>
              <Link href="/stores" className="text-xs font-medium text-brand-600 hover:underline inline-flex items-center gap-1">
                すべて見る <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {kpis.map(({ store, k }) => (
                <Link key={store.id} href="/stores" className="block rounded-xl border p-3 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <div className="font-medium text-slate-800 text-sm truncate">{store.name}</div>
                      <div className="mt-0.5"><StatusDot status={store.status} /></div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <div className="font-semibold text-slate-900 text-sm">{compactYen(k.revenue30d)}</div>
                      <div className={`text-xs ${k.revenueChangePct >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                        {k.revenueChangePct >= 0 ? "+" : ""}{k.revenueChangePct.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* エージェント */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">専門AIエージェント</h2>
              <p className="text-sm text-slate-500">各業務を自律実行する6体のエージェント。クリックして起動します。</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {AGENT_LIST.map((a) => (
              <AgentCard key={a.id} agent={a} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
