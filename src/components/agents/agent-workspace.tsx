"use client";

import { useState } from "react";
import { Play, Loader2, Sparkles } from "lucide-react";
import type { AgentDefinition, AgentRunResult, StoreConnection } from "@/lib/types";
import { ResultView } from "./result-view";
import { ChatPanel } from "./chat-panel";
import { accent } from "@/components/ui/accents";
import { cn } from "@/lib/utils";

const SUGGESTIONS: Record<string, string[]> = {
  "sales-analyst": ["直近で売上が落ちた要因は？", "客単価を上げる打ち手を教えて", "週末の売上を最大化するには？"],
  "product-optimizer": ["改善すべき商品はどれ？", "在庫切れリスクのある商品は？", "粗利を上げる価格戦略は？"],
  crm: ["離反しそうな顧客への施策は？", "リピート率を上げるには？", "優良顧客向けの企画を提案して"],
  "ad-optimizer": ["予算をどう再配分すべき？", "停止すべきキャンペーンは？", "ROASを上げる方法は？"],
  seo: ["流入を伸ばせる商品は？", "タイトルの改善案を出して", "今すぐできるSEO施策は？"],
  "customer-support": ["最優先で対応すべき問い合わせは？", "返信文を作って", "問い合わせを減らすには？"],
};

export function AgentWorkspace({ agent, stores }: { agent: AgentDefinition; stores: StoreConnection[] }) {
  const [storeId, setStoreId] = useState(stores[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AgentRunResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ac = accent(agent.accent);

  const run = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/agents/${agent.id}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId }),
      });
      if (!res.ok) throw new Error("実行に失敗しました");
      setResult(await res.json());
    } catch {
      setError("分析の実行に失敗しました。時間をおいて再度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-5">
        {/* 実行コントロール */}
        <div className="card p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[220px]">
              <label className="mb-1.5 block text-xs font-medium text-slate-500">対象店舗</label>
              <select
                value={storeId}
                onChange={(e) => {
                  setStoreId(e.target.value);
                  setResult(null);
                }}
                className="w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15"
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}（{s.platform}）
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={run}
              disabled={loading}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl bg-gradient-to-r px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:shadow disabled:opacity-60",
                ac.gradient,
                loading && "animate-pulse-ring",
              )}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              {loading ? "分析中..." : "分析を実行"}
            </button>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
            <Sparkles className="h-3.5 w-3.5" />
            選択した店舗の最新データをエージェントが分析し、所見・推奨アクション・生成コンテンツを出力します。
          </p>
        </div>

        {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

        {!result && !loading && (
          <div className="card grid place-items-center p-12 text-center">
            <span className={cn("mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-white", ac.gradient)}>
              <Play className="h-6 w-6" />
            </span>
            <p className="text-slate-600 font-medium">「分析を実行」で{agent.name}を起動</p>
            <p className="mt-1 text-sm text-slate-400 max-w-md">{agent.description}</p>
          </div>
        )}

        {loading && (
          <div className="card grid place-items-center p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-500 mb-3" />
            <p className="text-slate-600 font-medium">{agent.name}が分析しています...</p>
            <p className="mt-1 text-sm text-slate-400">店舗データを読み込み、所見と打ち手を生成中</p>
          </div>
        )}

        {result && <ResultView result={result} />}
      </div>

      {/* チャット */}
      <div className="lg:col-span-1">
        <div className="lg:sticky lg:top-24">
          <ChatPanel agentId={agent.id} agentName={agent.name} storeId={storeId} suggestions={SUGGESTIONS[agent.id] ?? []} />
        </div>
      </div>
    </div>
  );
}
