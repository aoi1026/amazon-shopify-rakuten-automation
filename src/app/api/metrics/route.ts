import { NextRequest, NextResponse } from "next/server";
import { getSnapshot } from "@/lib/mock-data";
import { computeKpis } from "@/lib/analytics";

export function GET(req: NextRequest) {
  const storeId = req.nextUrl.searchParams.get("storeId");
  if (!storeId) {
    return NextResponse.json({ error: "storeId が必要です" }, { status: 400 });
  }
  const snapshot = getSnapshot(storeId);
  if (!snapshot) {
    return NextResponse.json({ error: "店舗が見つかりません" }, { status: 404 });
  }
  return NextResponse.json({ snapshot, kpis: computeKpis(snapshot) });
}
