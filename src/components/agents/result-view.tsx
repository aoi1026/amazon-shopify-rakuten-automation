"use client";

import { useState } from "react";
import { Lightbulb, ListChecks, FileText, Copy, Check, Cpu } from "lucide-react";
import type { AgentRunResult } from "@/lib/types";
import { SeverityBadge, LevelBadge } from "@/components/ui/badges";

export function ResultView({ result }: { result: AgentRunResult }) {
  return (
    <div className="space-y-5 animate-fade-up">
      {/* サマリー */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-slate-900">エグゼクティブサマリー</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">
            <Cpu className="h-3 w-3" />
            {result.source === "claude" ? `Claude (${result.model})` : "デモ生成"}
          </span>
        </div>
        <p className="text-slate-700 leading-relaxed">{result.summary}</p>
      </div>

      {/* 所見 */}
      {result.findings.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
            <Lightbulb className="h-4 w-4 text-amber-500" /> 主要な所見
          </h3>
          <div className="space-y-3">
            {result.findings.map((f, i) => (
              <div key={i} className="rounded-xl border p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="font-medium text-slate-800">{f.title}</div>
                  <div className="flex shrink-0 items-center gap-2">
                    {f.metric && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-600">{f.metric}</span>}
                    <SeverityBadge severity={f.severity} />
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{f.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 推奨アクション */}
      {result.recommendations.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
            <ListChecks className="h-4 w-4 text-emerald-500" /> 推奨アクション
          </h3>
          <div className="space-y-3">
            {result.recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl border p-3.5">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-500/10 text-xs font-bold text-brand-600">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-800">{r.action}</span>
                    <LevelBadge kind="impact" level={r.impact} />
                    <LevelBadge kind="effort" level={r.effort} />
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{r.rationale}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 生成コンテンツ */}
      {result.generatedContent && result.generatedContent.length > 0 && (
        <div className="card p-5">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-900">
            <FileText className="h-4 w-4 text-violet-500" /> 生成コンテンツ
          </h3>
          <div className="space-y-3">
            {result.generatedContent.map((c, i) => (
              <GeneratedBlock key={i} title={c.title} body={c.body} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function GeneratedBlock({ title, body }: { title: string; body: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* noop */
    }
  };
  return (
    <div className="rounded-xl border bg-slate-50 p-3.5">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium text-slate-700">{title}</span>
        <button onClick={copy} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-500 hover:bg-slate-200 transition-colors">
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "コピー済" : "コピー"}
        </button>
      </div>
      <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed">{body}</pre>
    </div>
  );
}
