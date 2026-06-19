import { NextResponse } from "next/server";
import { getAllSnapshots } from "@/lib/mock-data";
import { computeKpis } from "@/lib/analytics";

export function GET() {
  const stores = getAllSnapshots().map((snap) => ({
    ...snap.store,
    kpis: computeKpis(snap),
  }));
  return NextResponse.json({ stores });
}
