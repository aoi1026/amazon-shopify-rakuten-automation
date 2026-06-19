import type { AgentId, StoreSnapshot } from "../types";
import { computeKpis, yen, pct } from "../analytics";

/**
 * 店舗スナップショットを、エージェントの種類に応じて
 * 必要十分なテキストコンテキストへ要約する。
 * （トークン節約のため、各エージェントに関連するデータのみを渡す）
 */
export function buildContext(agentId: AgentId, snapshot: StoreSnapshot): string {
  const k = computeKpis(snapshot);
  const { store, sales, products, tickets, campaigns } = snapshot;

  const header = `【店舗】${store.name}（${store.platform} / 基準日 ${sales.at(-1)?.date}）
【全体KPI（直近30日）】
- 売上: ${yen(k.revenue30d)}（前30日比 ${pct(k.revenueChangePct)}）
- 注文数: ${k.orders30d.toLocaleString()} / 客単価: ${yen(k.avgOrderValue)}
- 訪問者: ${k.visitors30d.toLocaleString()} / 転換率: ${pct(k.conversionRate, 2)}
- 広告費: ${yen(k.adSpend)} / 広告売上: ${yen(k.adRevenue)} / ROAS: ${k.roas.toFixed(2)}
- 未対応問い合わせ: ${k.openTickets}件 / 在庫アラート: ${k.lowStockCount}件`;

  const sections: string[] = [header];

  if (agentId === "sales-analyst") {
    const recent = sales.slice(-14);
    sections.push(
      "【直近14日の売上推移（日付: 売上 / 注文 / 訪問）】\n" +
        recent.map((p) => `${p.date}: ${yen(p.revenue)} / ${p.orders} / ${p.visitors}`).join("\n"),
    );
  }

  if (agentId === "product-optimizer" || agentId === "seo") {
    sections.push(
      "【商品一覧】\n" +
        products
          .map((p) => {
            const cvr = p.views30d ? (p.unitsSold30d / p.views30d) * 100 : 0;
            const margin = ((p.price - p.cost) / p.price) * 100;
            return `- ${p.title}（${p.sku} / ${p.category}）価格${yen(p.price)} 粗利率${pct(margin)} 在庫${p.stock}(発注点${p.reorderPoint}) 30日販売${p.unitsSold30d} 閲覧${p.views30d} CVR${pct(cvr, 2)} 評価${p.rating}(${p.reviewCount}件)`;
          })
          .join("\n"),
    );
  }

  if (agentId === "ad-optimizer") {
    sections.push(
      "【広告キャンペーン】\n" +
        campaigns
          .map((c) => {
            const roas = c.spend ? c.revenue / c.spend : 0;
            const cpa = c.conversions ? c.spend / c.conversions : 0;
            const cvr = c.clicks ? (c.conversions / c.clicks) * 100 : 0;
            return `- ${c.name}（${c.status}）費用${yen(c.spend)} 売上${yen(c.revenue)} ROAS${roas.toFixed(2)} CPA${yen(cpa)} クリック${c.clicks} CVR${pct(cvr, 2)}`;
          })
          .join("\n"),
    );
  }

  if (agentId === "crm" || agentId === "customer-support") {
    sections.push(
      "【顧客問い合わせ・レビュー】\n" +
        tickets
          .map(
            (t) =>
              `- [${t.status}/${t.channel}/感情:${t.sentiment}] ${t.customerName}「${t.subject}」: ${t.message}${t.orderId ? `（注文${t.orderId}）` : ""}`,
          )
          .join("\n"),
    );
  }

  return sections.join("\n\n");
}
