import { NextResponse } from "next/server";
import { AGENT_LIST } from "@/lib/agents/definitions";
import { hasApiKey, MODEL } from "@/lib/ai";

export function GET() {
  return NextResponse.json({
    agents: AGENT_LIST,
    aiEnabled: hasApiKey(),
    model: MODEL,
  });
}
