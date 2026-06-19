import type { StoreSnapshot } from "./types";

export interface StoreKpis {
  revenue30d: number;
  revenuePrev30d: number;
  revenueChangePct: number;
  orders30d: number;
  visitors30d: number;
  conversionRate: number;
  avgOrderValue: number;
  adSpend: number;
  adRevenue: number;
  roas: number;
  openTickets: number;
  lowStockCount: number;
}

export function computeKpis(snapshot: StoreSnapshot): StoreKpis {
  const { sales, campaigns, tickets, products } = snapshot;
  const last30 = sales.slice(-30);
  const prev30 = sales.slice(-60, -30);

  const sum = (arr: typeof sales, key: "revenue" | "orders" | "visitors") =>
    arr.reduce((a, p) => a + p[key], 0);

  const revenue30d = sum(last30, "revenue");
  const revenuePrev30d = sum(prev30, "revenue");
  const orders30d = sum(last30, "orders");
  const visitors30d = sum(last30, "visitors");

  const adSpend = campaigns.reduce((a, c) => a + c.spend, 0);
  const adRevenue = campaigns.reduce((a, c) => a + c.revenue, 0);

  return {
    revenue30d,
    revenuePrev30d,
    revenueChangePct: revenuePrev30d ? ((revenue30d - revenuePrev30d) / revenuePrev30d) * 100 : 0,
    orders30d,
    visitors30d,
    conversionRate: visitors30d ? (orders30d / visitors30d) * 100 : 0,
    avgOrderValue: orders30d ? Math.round(revenue30d / orders30d) : 0,
    adSpend,
    adRevenue,
    roas: adSpend ? adRevenue / adSpend : 0,
    openTickets: tickets.filter((t) => t.status !== "resolved").length,
    lowStockCount: products.filter((p) => p.stock <= p.reorderPoint).length,
  };
}

export const yen = (n: number) =>
  "¥" + Math.round(n).toLocaleString("ja-JP");

export const compactYen = (n: number) => {
  if (n >= 1_0000_0000) return "¥" + (n / 1_0000_0000).toFixed(1) + "億";
  if (n >= 1_0000) return "¥" + (n / 1_0000).toFixed(1) + "万";
  return "¥" + Math.round(n).toLocaleString("ja-JP");
};

export const pct = (n: number, digits = 1) => `${n.toFixed(digits)}%`;
