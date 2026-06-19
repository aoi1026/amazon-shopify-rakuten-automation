import Anthropic from "@anthropic-ai/sdk";

export const MODEL = process.env.EC_AGENT_MODEL || "claude-opus-4-8";

let client: Anthropic | null = null;

export function hasApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function getClient(): Anthropic {
  if (!client) client = new Anthropic();
  return client;
}

export interface ClaudeCallOptions {
  system: string;
  user: string;
  maxTokens?: number;
}

/** Claude を1回呼び出し、本文テキストを返す。adaptive thinking を有効化。 */
export async function callClaude({ system, user, maxTokens = 4096 }: ClaudeCallOptions): Promise<string> {
  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    thinking: { type: "adaptive" },
    system,
    messages: [{ role: "user", content: user }],
  });

  // refusal を含むあらゆる stop_reason に備え、テキストブロックのみを連結する
  return response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}

/** ```json ... ``` のフェンスやノイズを取り除いて JSON を抽出する */
export function extractJson<T>(text: string): T | null {
  if (!text) return null;
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
