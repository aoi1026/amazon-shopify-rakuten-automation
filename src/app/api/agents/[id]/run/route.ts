import { NextRequest, NextResponse } from "next/server";
import { getSnapshot } from "@/lib/mock-data";
import { getConnector } from "@/lib/connectors";
import { getAgent } from "@/lib/agents/definitions";
import { runAgent } from "@/lib/agents/run";
import type { AgentId } from "@/lib/types";

// Claude呼び出しが数十秒かかる場合に備える
export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agent = getAgent(id);
  if (!agent) {
    return NextResponse.json({ error: "不明なエージェントです" }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const storeId: string | undefined = body.storeId;
  const base = storeId ? getSnapshot(storeId) : null;
  if (!base) {
    return NextResponse.json({ error: "店舗が見つかりません" }, { status: 400 });
  }

  // コネクタ経由でスナップショットを取得（実APIキーがあれば本番、無ければモック）
  const snapshot = await getConnector(base.store.platform).fetchSnapshot(base.store.id);
  const result = await runAgent(agent.id as AgentId, snapshot);
  return NextResponse.json(result);
}
