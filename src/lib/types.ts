// ===== EC運営自動化プラットフォーム 型定義 =====

export type Platform = "shopify" | "rakuten" | "amazon";

export interface StoreConnection {
  id: string;
  name: string;
  platform: Platform;
  /** 連携状態。connected=API連携済み, mock=デモデータ, error=要対応 */
  status: "connected" | "mock" | "error";
  lastSyncedAt: string;
  url: string;
}

export interface SalesPoint {
  date: string; // YYYY-MM-DD
  revenue: number;
  orders: number;
  visitors: number;
}

export interface Product {
  id: string;
  storeId: string;
  sku: string;
  title: string;
  price: number;
  cost: number;
  stock: number;
  /** 安全在庫水準。これを下回ると在庫アラート */
  reorderPoint: number;
  unitsSold30d: number;
  views30d: number;
  rating: number;
  reviewCount: number;
  category: string;
  imageEmoji: string;
}

export interface CustomerTicket {
  id: string;
  storeId: string;
  channel: "email" | "chat" | "review" | "phone";
  customerName: string;
  subject: string;
  message: string;
  sentiment: "positive" | "neutral" | "negative";
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
  orderId?: string;
}

export interface AdCampaign {
  id: string;
  storeId: string;
  platform: Platform;
  name: string;
  spend: number;
  revenue: number;
  clicks: number;
  impressions: number;
  conversions: number;
  status: "active" | "paused";
}

export interface StoreSnapshot {
  store: StoreConnection;
  sales: SalesPoint[];
  products: Product[];
  tickets: CustomerTicket[];
  campaigns: AdCampaign[];
}

// ===== AIエージェント =====

export type AgentId =
  | "sales-analyst"
  | "product-optimizer"
  | "crm"
  | "ad-optimizer"
  | "seo"
  | "customer-support";

export interface AgentDefinition {
  id: AgentId;
  /** 表示名（日本語） */
  name: string;
  /** 一文の説明 */
  tagline: string;
  /** 詳細説明 */
  description: string;
  /** lucide-react のアイコン名 */
  icon: string;
  /** テーマカラー（Tailwind系） */
  accent: string;
  /** 主な能力 */
  capabilities: string[];
  /** Claudeへ渡すシステムプロンプト */
  systemPrompt: string;
}

/** エージェント実行結果（構造化出力） */
export interface AgentRunResult {
  agentId: AgentId;
  storeId: string;
  /** 1〜2文のエグゼクティブサマリー */
  summary: string;
  /** 重要な所見 */
  findings: AgentFinding[];
  /** 具体的なアクション提案 */
  recommendations: AgentRecommendation[];
  /** 任意で生成したコンテンツ（商品説明・返信文など） */
  generatedContent?: { title: string; body: string }[];
  /** AI由来 or モックフォールバック */
  source: "claude" | "mock";
  model: string;
  createdAt: string;
}

export interface AgentFinding {
  title: string;
  detail: string;
  severity: "info" | "opportunity" | "warning" | "critical";
  metric?: string;
}

export interface AgentRecommendation {
  action: string;
  rationale: string;
  /** 想定インパクト（高/中/低） */
  impact: "high" | "medium" | "low";
  /** 実行難易度（高/中/低） */
  effort: "high" | "medium" | "low";
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
