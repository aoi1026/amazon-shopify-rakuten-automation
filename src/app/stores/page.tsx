import { AlertTriangle, ExternalLink, Package } from "lucide-react";
import { getAllSnapshots } from "@/lib/mock-data";
import { computeKpis, yen, compactYen, pct } from "@/lib/analytics";
import { PageHeader } from "@/components/layout/page-header";
import { StatusDot } from "@/components/ui/badges";

const PLATFORM_LABEL: Record<string, string> = { shopify: "Shopify", rakuten: "楽天市場", amazon: "Amazon" };

export default function StoresPage() {
  const snapshots = getAllSnapshots();

  return (
    <div className="pb-12">
      <PageHeader title="店舗一覧" subtitle={`連携中の${snapshots.length}店舗。各プラットフォームのデータを横断管理。`} />

      <div className="px-6 lg:px-8 pt-6 space-y-6">
        {snapshots.map((snap) => {
          const k = computeKpis(snap);
          const lowStock = snap.products.filter((p) => p.stock <= p.reorderPoint);
          return (
            <div key={snap.store.id} className="card overflow-hidden">
              {/* ヘッダー */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-slate-50/60 px-5 py-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-slate-900">{snap.store.name}</h2>
                    <span className="rounded-md bg-slate-200/70 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {PLATFORM_LABEL[snap.store.platform]}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3">
                    <StatusDot status={snap.store.status} />
                    <a href={snap.store.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-brand-600">
                      {snap.store.url.replace(/^https?:\/\//, "")} <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-slate-900">{yen(k.revenue30d)}</div>
                  <div className={`text-xs ${k.revenueChangePct >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                    前30日比 {k.revenueChangePct >= 0 ? "+" : ""}{k.revenueChangePct.toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* KPIストリップ */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-px bg-[var(--border)]">
                <Stat label="注文数" value={k.orders30d.toLocaleString()} />
                <Stat label="客単価" value={yen(k.avgOrderValue)} />
                <Stat label="転換率" value={pct(k.conversionRate, 2)} />
                <Stat label="ROAS" value={k.roas.toFixed(2)} />
                <Stat label="未対応問合せ" value={`${k.openTickets}件`} />
                <Stat label="在庫アラート" value={`${k.lowStockCount}件`} alert={k.lowStockCount > 0} />
              </div>

              {/* 在庫アラート */}
              {lowStock.length > 0 && (
                <div className="border-t bg-rose-50/40 px-5 py-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-rose-700">
                    <AlertTriangle className="h-4 w-4" />
                    在庫アラート: {lowStock.map((p) => `${p.title}（残${p.stock}）`).join(" / ")}
                  </div>
                </div>
              )}

              {/* 商品テーブル */}
              <div className="px-5 py-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Package className="h-4 w-4 text-slate-400" /> 商品（{snap.products.length}）
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-slate-400 border-b">
                        <th className="py-2 pr-3 font-medium">商品</th>
                        <th className="py-2 px-3 font-medium text-right">価格</th>
                        <th className="py-2 px-3 font-medium text-right">粗利率</th>
                        <th className="py-2 px-3 font-medium text-right">30日販売</th>
                        <th className="py-2 px-3 font-medium text-right">CVR</th>
                        <th className="py-2 px-3 font-medium text-right">在庫</th>
                        <th className="py-2 pl-3 font-medium text-right">評価</th>
                      </tr>
                    </thead>
                    <tbody>
                      {snap.products.map((p) => {
                        const cvr = p.views30d ? (p.unitsSold30d / p.views30d) * 100 : 0;
                        const margin = ((p.price - p.cost) / p.price) * 100;
                        const low = p.stock <= p.reorderPoint;
                        return (
                          <tr key={p.id} className="border-b last:border-0 hover:bg-slate-50/60">
                            <td className="py-2.5 pr-3">
                              <div className="flex items-center gap-2">
                                <span className="text-lg">{p.imageEmoji}</span>
                                <div>
                                  <div className="font-medium text-slate-800">{p.title}</div>
                                  <div className="text-xs text-slate-400">{p.sku} · {p.category}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-right tabular-nums">{compactYen(p.price)}</td>
                            <td className="py-2.5 px-3 text-right tabular-nums">{pct(margin)}</td>
                            <td className="py-2.5 px-3 text-right tabular-nums">{p.unitsSold30d}</td>
                            <td className="py-2.5 px-3 text-right tabular-nums">{pct(cvr, 2)}</td>
                            <td className={`py-2.5 px-3 text-right tabular-nums font-medium ${low ? "text-rose-600" : "text-slate-700"}`}>
                              {p.stock}{low && " ⚠"}
                            </td>
                            <td className="py-2.5 pl-3 text-right tabular-nums text-slate-600">★{p.rating}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value, alert }: { label: string; value: string; alert?: boolean }) {
  return (
    <div className="bg-white px-4 py-3">
      <div className="text-xs text-slate-400">{label}</div>
      <div className={`mt-0.5 font-semibold ${alert ? "text-rose-600" : "text-slate-900"}`}>{value}</div>
    </div>
  );
}
