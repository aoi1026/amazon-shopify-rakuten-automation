import type {
  AdCampaign,
  CustomerTicket,
  Product,
  SalesPoint,
  StoreConnection,
  StoreSnapshot,
} from "./types";

// 決定論的な疑似乱数（SSRとクライアントで一致させ、ハイドレーション不整合を防ぐ）
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// レポートの基準日（固定）。相対日付ではなく絶対日付で安定させる
const BASE_DATE = new Date("2026-06-19T00:00:00Z");

function dateNDaysAgo(n: number): string {
  const d = new Date(BASE_DATE);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

export const STORES: StoreConnection[] = [
  {
    id: "store-aoi",
    name: "葵スタジオ公式ストア",
    platform: "shopify",
    status: "mock",
    lastSyncedAt: dateNDaysAgo(0),
    url: "https://aoi-studio.example.myshopify.com",
  },
  {
    id: "store-rakuten-kurashi",
    name: "暮らし良品 楽天市場店",
    platform: "rakuten",
    status: "mock",
    lastSyncedAt: dateNDaysAgo(0),
    url: "https://rakuten.co.jp/kurashi-ryohin",
  },
  {
    id: "store-amazon-tech",
    name: "テックギア Amazon店",
    platform: "amazon",
    status: "mock",
    lastSyncedAt: dateNDaysAgo(1),
    url: "https://amazon.co.jp/shops/techgear",
  },
];

const CATALOG: Record<
  string,
  Array<Omit<Product, "id" | "storeId" | "unitsSold30d" | "views30d" | "stock">>
> = {
  "store-aoi": [
    { sku: "AOI-TEE-01", title: "オーガニックコットン ロゴTシャツ", price: 4800, cost: 1600, reorderPoint: 40, rating: 4.6, reviewCount: 128, category: "アパレル", imageEmoji: "👕" },
    { sku: "AOI-HOODIE-02", title: "ヘビーウェイト パーカー", price: 9800, cost: 3400, reorderPoint: 25, rating: 4.4, reviewCount: 86, category: "アパレル", imageEmoji: "🧥" },
    { sku: "AOI-CAP-03", title: "刺繍ロゴ キャップ", price: 3600, cost: 980, reorderPoint: 50, rating: 4.1, reviewCount: 44, category: "アクセサリー", imageEmoji: "🧢" },
    { sku: "AOI-BAG-04", title: "キャンバス トートバッグ", price: 5200, cost: 1500, reorderPoint: 30, rating: 4.8, reviewCount: 203, category: "バッグ", imageEmoji: "👜" },
  ],
  "store-rakuten-kurashi": [
    { sku: "KUR-TOWEL-01", title: "今治タオル ギフトセット", price: 6800, cost: 2900, reorderPoint: 35, rating: 4.7, reviewCount: 512, category: "日用品", imageEmoji: "🧺" },
    { sku: "KUR-MUG-02", title: "美濃焼 ペアマグカップ", price: 3200, cost: 1100, reorderPoint: 60, rating: 4.3, reviewCount: 188, category: "キッチン", imageEmoji: "☕" },
    { sku: "KUR-CANDLE-03", title: "アロマソイキャンドル 3個セット", price: 2800, cost: 720, reorderPoint: 80, rating: 4.5, reviewCount: 96, category: "雑貨", imageEmoji: "🕯️" },
    { sku: "KUR-APRON-04", title: "リネン エプロン", price: 4400, cost: 1300, reorderPoint: 20, rating: 4.2, reviewCount: 37, category: "キッチン", imageEmoji: "🧑‍🍳" },
  ],
  "store-amazon-tech": [
    { sku: "TG-EARBUD-01", title: "ワイヤレスイヤホン NoiseFree Pro", price: 12800, cost: 4800, reorderPoint: 40, rating: 4.2, reviewCount: 1420, category: "オーディオ", imageEmoji: "🎧" },
    { sku: "TG-CHARGER-02", title: "65W GaN 急速充電器", price: 4980, cost: 1600, reorderPoint: 70, rating: 4.5, reviewCount: 880, category: "充電器", imageEmoji: "🔌" },
    { sku: "TG-HUB-03", title: "USB-C 7in1 ハブ", price: 6480, cost: 2200, reorderPoint: 45, rating: 3.9, reviewCount: 312, category: "周辺機器", imageEmoji: "🔗" },
    { sku: "TG-STAND-04", title: "アルミ ノートPCスタンド", price: 3980, cost: 980, reorderPoint: 55, rating: 4.6, reviewCount: 540, category: "周辺機器", imageEmoji: "💻" },
  ],
};

const STORE_BASELINE: Record<string, { revenue: number; trend: number; seed: number }> = {
  "store-aoi": { revenue: 380000, trend: 1.0008, seed: 11 },
  "store-rakuten-kurashi": { revenue: 720000, trend: 0.9994, seed: 22 },
  "store-amazon-tech": { revenue: 1250000, trend: 1.0015, seed: 33 },
};

function buildSales(storeId: string): SalesPoint[] {
  const base = STORE_BASELINE[storeId];
  const rand = mulberry32(base.seed);
  const points: SalesPoint[] = [];
  for (let i = 89; i >= 0; i--) {
    const dayOfWeek = (new Date(dateNDaysAgo(i)).getUTCDay() + 6) % 7; // 0=月
    const weekendBoost = dayOfWeek >= 5 ? 1.18 : 1;
    const noise = 0.82 + rand() * 0.4;
    const trendFactor = Math.pow(base.trend, 89 - i);
    const revenue = Math.round(base.revenue * trendFactor * weekendBoost * noise);
    const aov = 5200 + Math.round(rand() * 2600);
    const orders = Math.max(1, Math.round(revenue / aov));
    const cvr = 0.018 + rand() * 0.012;
    const visitors = Math.round(orders / cvr);
    points.push({ date: dateNDaysAgo(i), revenue, orders, visitors });
  }
  return points;
}

function buildProducts(storeId: string): Product[] {
  const rand = mulberry32(STORE_BASELINE[storeId].seed + 7);
  return CATALOG[storeId].map((p, idx) => {
    const unitsSold30d = Math.round(40 + rand() * 320);
    const views30d = Math.round(unitsSold30d * (18 + rand() * 40));
    // 一部の商品はあえて在庫を低くして在庫アラートを発生させる
    const lowStock = idx === 2;
    const stock = lowStock
      ? Math.round(p.reorderPoint * (0.3 + rand() * 0.4))
      : Math.round(p.reorderPoint * (1.5 + rand() * 2.5));
    return {
      ...p,
      id: `${storeId}-${p.sku}`,
      storeId,
      unitsSold30d,
      views30d,
      stock,
    };
  });
}

const TICKET_TEMPLATES: Array<Omit<CustomerTicket, "id" | "storeId" | "createdAt">> = [
  { channel: "email", customerName: "田中 美咲", subject: "配送日について", message: "注文した商品の到着予定日を教えてください。週末までに必要です。", sentiment: "neutral", status: "open", orderId: "#10241" },
  { channel: "review", customerName: "佐藤 健", subject: "サイズが小さい", message: "Mサイズを購入しましたが思ったより小さめでした。交換は可能でしょうか。", sentiment: "negative", status: "open", orderId: "#10198" },
  { channel: "chat", customerName: "鈴木 あや", subject: "ラッピング希望", message: "プレゼント用にギフトラッピングをお願いできますか？", sentiment: "positive", status: "in_progress", orderId: "#10255" },
  { channel: "email", customerName: "高橋 大輔", subject: "不良品の報告", message: "届いた商品に傷がありました。写真を添付します。返金を希望します。", sentiment: "negative", status: "open", orderId: "#10177" },
  { channel: "review", customerName: "伊藤 さくら", subject: "とても満足です", message: "リピート購入です。品質も発送も毎回素晴らしいです。", sentiment: "positive", status: "resolved" },
  { channel: "phone", customerName: "渡辺 翔", subject: "領収書の発行", message: "経費精算で領収書が必要です。宛名を会社名でお願いします。", sentiment: "neutral", status: "in_progress", orderId: "#10260" },
];

function buildTickets(storeId: string): CustomerTicket[] {
  return TICKET_TEMPLATES.map((t, i) => ({
    ...t,
    id: `${storeId}-T${i + 1}`,
    storeId,
    createdAt: dateNDaysAgo(i),
  }));
}

function buildCampaigns(storeId: string): AdCampaign[] {
  const rand = mulberry32(STORE_BASELINE[storeId].seed + 99);
  const platform = STORES.find((s) => s.id === storeId)!.platform;
  const names = ["新規顧客獲得", "リターゲティング", "ブランド指名", "季節セール"];
  return names.map((name, i) => {
    const spend = Math.round(80000 + rand() * 420000);
    const roas = i === 1 ? 1.4 + rand() * 0.6 : 2.4 + rand() * 3.5; // リタゲは低ROASにして改善余地
    const revenue = Math.round(spend * roas);
    const clicks = Math.round(spend / (60 + rand() * 80));
    const impressions = Math.round(clicks / (0.008 + rand() * 0.02));
    const conversions = Math.round(revenue / (6000 + rand() * 4000));
    return {
      id: `${storeId}-C${i + 1}`,
      storeId,
      platform,
      name,
      spend,
      revenue,
      clicks,
      impressions,
      conversions,
      status: i === 3 ? "paused" : "active",
    };
  });
}

export function getStores(): StoreConnection[] {
  return STORES;
}

export function getSnapshot(storeId: string): StoreSnapshot | null {
  const store = STORES.find((s) => s.id === storeId);
  if (!store) return null;
  return {
    store,
    sales: buildSales(storeId),
    products: buildProducts(storeId),
    tickets: buildTickets(storeId),
    campaigns: buildCampaigns(storeId),
  };
}

export function getAllSnapshots(): StoreSnapshot[] {
  return STORES.map((s) => getSnapshot(s.id)!).filter(Boolean);
}
