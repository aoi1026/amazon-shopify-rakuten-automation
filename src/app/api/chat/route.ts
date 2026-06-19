import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getSnapshot } from "@/lib/mock-data";
import { getAgent } from "@/lib/agents/definitions";
import { buildContext } from "@/lib/agents/context";
import { hasApiKey, MODEL } from "@/lib/ai";
import type { AgentId, ChatMessage } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const agentId: string = body.agentId;
  const storeId: string = body.storeId;
  const messages: ChatMessage[] = Array.isArray(body.messages) ? body.messages : [];

  const agent = getAgent(agentId);
  const snapshot = storeId ? getSnapshot(storeId) : null;
  if (!agent || !snapshot) {
    return NextResponse.json({ error: "エージェントまたは店舗が見つかりません" }, { status: 400 });
  }

  if (!hasApiKey()) {
    const last = messages.at(-1)?.content ?? "";
    return NextResponse.json({
      reply: `（デモ応答 / APIキー未設定）「${agent.name}」です。ご質問「${last}」について、現在の${snapshot.store.name}のデータに基づくと、まずはダッシュボードの分析実行で全体像を確認することをおすすめします。ANTHROPIC_API_KEY を設定すると、Claude による対話分析が有効になります。`,
      source: "mock",
    });
  }

  try {
    const client = new Anthropic();
    const context = buildContext(agentId as AgentId, snapshot);
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 2048,
      thinking: { type: "adaptive" },
      system: `${agent.systemPrompt}\n\nこの対話では、JSONではなく自然な日本語で簡潔に回答してください。以下が対象店舗の最新データです:\n\n${context}`,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });
    const reply = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    return NextResponse.json({ reply, source: "claude" });
  } catch (err) {
    console.error("[chat] 失敗", err);
    return NextResponse.json({ reply: "申し訳ありません。応答の生成に失敗しました。時間をおいて再度お試しください。", source: "error" });
  }
}
