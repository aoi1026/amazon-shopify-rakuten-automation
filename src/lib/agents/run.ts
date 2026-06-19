import type { AgentId, AgentRunResult, StoreSnapshot } from "../types";
import { callClaude, extractJson, hasApiKey, MODEL } from "../ai";
import { computeKpis, yen, pct } from "../analytics";
import { AGENTS } from "./definitions";
import { buildContext } from "./context";
import { mockResult } from "./mock-result";

interface RawResult {
  summary: string;
  findings: AgentRunResult["findings"];
  recommendations: AgentRunResult["recommendations"];
  generatedContent?: AgentRunResult["generatedContent"];
}

/**
 * 指定エージェントを実データに対して実行する。
 * APIキーがあれば Claude を呼び出し、無ければ決定論的なモック結果を返す。
 */
export async function runAgent(
  agentId: AgentId,
  snapshot: StoreSnapshot,
): Promise<AgentRunResult> {
  const agent = AGENTS[agentId];
  const now = new Date("2026-06-19T09:00:00Z").toISOString();

  if (!hasApiKey()) {
    return { ...mockResult(agentId, snapshot), agentId, storeId: snapshot.store.id, source: "mock", model: MODEL, createdAt: now };
  }

  try {
    const context = buildContext(agentId, snapshot);
    const text = await callClaude({
      system: agent.systemPrompt,
      user: `次の店舗データを分析し、指定のJSON形式で回答してください。\n\n${context}`,
    });
    const parsed = extractJson<RawResult>(text);
    if (!parsed || !parsed.summary) {
      // パース失敗時はモックへフォールバック
      return { ...mockResult(agentId, snapshot), agentId, storeId: snapshot.store.id, source: "mock", model: MODEL, createdAt: now };
    }
    return {
      agentId,
      storeId: snapshot.store.id,
      summary: parsed.summary,
      findings: parsed.findings ?? [],
      recommendations: parsed.recommendations ?? [],
      generatedContent: parsed.generatedContent?.filter((c) => c.body) ?? [],
      source: "claude",
      model: MODEL,
      createdAt: now,
    };
  } catch (err) {
    console.error(`[agent:${agentId}] Claude呼び出し失敗、モックへフォールバック`, err);
    return { ...mockResult(agentId, snapshot), agentId, storeId: snapshot.store.id, source: "mock", model: MODEL, createdAt: now };
  }
}

export { computeKpis, yen, pct };
