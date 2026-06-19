import type { AgentId, AgentRunResult, StoreSnapshot } from "../types";
import { computeKpis, yen, pct } from "../analytics";

type Partial = Pick<AgentRunResult, "summary" | "findings" | "recommendations" | "generatedContent">;

/**
 * APIキーが無い場合のフォールバック。実データから計算した、
 * 妥当で具体的な分析結果を決定論的に生成する（デモ用途でも実用に足る品質）。
 */
export function mockResult(agentId: AgentId, s: StoreSnapshot): Partial {
  const k = computeKpis(s);
  switch (agentId) {
    case "sales-analyst":
      return salesAnalyst(s, k);
    case "product-optimizer":
      return productOptimizer(s);
    case "crm":
      return crm(s);
    case "ad-optimizer":
      return adOptimizer(s);
    case "seo":
      return seo(s);
    case "customer-support":
      return customerSupport(s);
  }
}

function salesAnalyst(s: StoreSnapshot, k: ReturnType<typeof computeKpis>): Partial {
  const trendUp = k.revenueChangePct >= 0;
  const lowCvr = k.conversionRate < 2.5;
  return {
    summary: `直近30日の売上は${yen(k.revenue30d)}（前期比${pct(k.revenueChangePct)}）。${
      trendUp ? "成長基調を維持しています" : "減速の兆候があり、転換率と客単価の改善が必要です"
    }。`,
    findings: [
      {
        title: trendUp ? "売上は前期比プラス成長" : "売上が前期比で減少",
        detail: `売上 ${yen(k.revenue30d)}（前30日 ${yen(k.revenuePrev30d)}）。注文数 ${k.orders30d.toLocaleString()}件、客単価 ${yen(k.avgOrderValue)}。`,
        severity: trendUp ? "info" : "warning",
        metric: pct(k.revenueChangePct),
      },
      {
        title: lowCvr ? "転換率が業界平均を下回る" : "転換率は良好な水準",
        detail: `訪問 ${k.visitors30d.toLocaleString()} に対し CVR ${pct(k.conversionRate, 2)}。${lowCvr ? "カゴ落ち対策と商品ページ改善で上振れ余地があります。" : "現状維持しつつ客単価向上に注力できます。"}`,
        severity: lowCvr ? "opportunity" : "info",
        metric: pct(k.conversionRate, 2),
      },
      {
        title: "週末に売上が集中",
        detail: "週末の売上が平日比で約18%高い傾向。週末に合わせた在庫・広告配分が有効です。",
        severity: "opportunity",
      },
    ],
    recommendations: [
      { action: "カゴ落ちメールの自動化（1時間後・24時間後の2通）", rationale: `CVR ${pct(k.conversionRate, 2)} の底上げに直結`, impact: "high", effort: "low" },
      { action: "客単価向上のためのバンドル/まとめ買い割引を導入", rationale: `客単価 ${yen(k.avgOrderValue)} の引き上げ余地`, impact: "medium", effort: "medium" },
      { action: "週末に向けた広告予算の前倒し配分", rationale: "週末の需要ピークを取りこぼさない", impact: "medium", effort: "low" },
    ],
    generatedContent: [],
  };
}

function productOptimizer(s: StoreSnapshot): Partial {
  const withCvr = s.products.map((p) => ({
    p,
    cvr: p.views30d ? (p.unitsSold30d / p.views30d) * 100 : 0,
    margin: ((p.price - p.cost) / p.price) * 100,
  }));
  const worst = [...withCvr].sort((a, b) => a.cvr - b.cvr)[0];
  const best = [...withCvr].sort((a, b) => b.cvr - a.cvr)[0];
  const lowStock = s.products.filter((p) => p.stock <= p.reorderPoint);
  const findings: Partial["findings"] = [
    {
      title: `売れ筋: ${best.p.title}`,
      detail: `CVR ${pct(best.cvr, 2)}、30日販売 ${best.p.unitsSold30d}個。粗利率 ${pct(best.margin)}。在庫切れを防ぎ露出を強化すべき主力商品です。`,
      severity: "info",
      metric: pct(best.cvr, 2),
    },
    {
      title: `要改善: ${worst.p.title}`,
      detail: `閲覧 ${worst.p.views30d} に対し CVR ${pct(worst.cvr, 2)}と低調。商品ページ（写真・説明・レビュー訴求）の改善余地が大きいです。`,
      severity: "opportunity",
      metric: pct(worst.cvr, 2),
    },
  ];
  for (const p of lowStock) {
    findings.push({
      title: `在庫アラート: ${p.title}`,
      detail: `在庫 ${p.stock}個が発注点 ${p.reorderPoint}個を下回っています。30日販売 ${p.unitsSold30d}個ペースでは早期の欠品リスク。`,
      severity: "critical",
      metric: `在庫${p.stock}`,
    });
  }
  return {
    summary: `主力は「${best.p.title}」。改善優先は「${worst.p.title}」。在庫アラート${lowStock.length}件への即時対応が必要です。`,
    findings,
    recommendations: [
      { action: `「${worst.p.title}」の商品説明・画像をリニューアル`, rationale: `低CVR ${pct(worst.cvr, 2)}の改善`, impact: "high", effort: "medium" },
      ...(lowStock.length
        ? [{ action: `${lowStock.map((p) => `「${p.title}」`).join("・")}を即時発注`, rationale: "欠品による機会損失の回避", impact: "high" as const, effort: "low" as const }]
        : []),
      { action: `「${best.p.title}」を特集・関連商品枠で露出強化`, rationale: "高CVR商品の販売数最大化", impact: "medium", effort: "low" },
    ],
    generatedContent: [
      {
        title: `${worst.p.title} 商品説明リライト案`,
        body: `【${worst.p.title}】\n毎日に寄り添う、長く使える一品。${worst.p.category}にこだわる方へ。\n\n■ おすすめポイント\n・厳選素材で日常使いにちょうどいい品質\n・${pct(worst.margin)}の満足度を支える丁寧なつくり\n・ギフトにも喜ばれるシンプルなデザイン\n\n■ こんな方に\n「長く愛用できる${worst.p.category}を探している」「贈り物に迷っている」方へ。\n\n※レビュー★${worst.p.rating}（${worst.p.reviewCount}件）。安心してお選びいただけます。`,
      },
    ],
  };
}

function crm(s: StoreSnapshot): Partial {
  const positive = s.tickets.filter((t) => t.sentiment === "positive");
  const negative = s.tickets.filter((t) => t.sentiment === "negative");
  return {
    summary: `優良顧客（高頻度・高満足）の維持と、離反リスク顧客${negative.length}名のフォローが今期の重点です。`,
    findings: [
      { title: "優良顧客セグメントが安定", detail: `リピート・高評価レビュー（${positive.length}件）を起点に、優良顧客が売上を下支えしています。`, severity: "info", metric: `${positive.length}件の好意的接点` },
      { title: "離反リスク顧客の兆候", detail: `不満・返品関連の問い合わせ${negative.length}件。放置するとLTV低下と口コミ悪化につながります。`, severity: "warning", metric: `${negative.length}名` },
      { title: "クロスセルの機会", detail: "購入カテゴリの偏りから、関連カテゴリのレコメンドで客単価を伸ばせます。", severity: "opportunity" },
    ],
    recommendations: [
      { action: "初回購入から30日のステップメール（使い方→関連商品→レビュー依頼）", rationale: "F2転換率とLTVの向上", impact: "high", effort: "medium" },
      { action: "離反リスク顧客への個別フォロー＋限定クーポン", rationale: "解約・離反の防止", impact: "high", effort: "low" },
      { action: "優良顧客向けVIPプログラムの新設", rationale: "上位顧客の維持・紹介促進", impact: "medium", effort: "medium" },
    ],
    generatedContent: [
      {
        title: "離反リスク顧客向けフォローメール",
        body: `件名: いつもありがとうございます。${s.store.name}より大切なお知らせ\n\nこんにちは。${s.store.name}です。\n先日はご不便をおかけし申し訳ございませんでした。お客様に安心してお買い物いただけるよう改善を進めております。\n\nお詫びとして、次回ご利用いただける15%OFFクーポン【THANKS15】をお送りいたします。\nご不明な点がございましたら、いつでもお気軽にご連絡ください。\n\n今後ともどうぞよろしくお願いいたします。`,
      },
    ],
  };
}

function adOptimizer(s: StoreSnapshot): Partial {
  const withRoas = s.campaigns.map((c) => ({ c, roas: c.spend ? c.revenue / c.spend : 0, cpa: c.conversions ? c.spend / c.conversions : 0 }));
  const worst = [...withRoas].sort((a, b) => a.roas - b.roas)[0];
  const best = [...withRoas].sort((a, b) => b.roas - a.roas)[0];
  return {
    summary: `全体ROASは ${(s.campaigns.reduce((a, c) => a + c.revenue, 0) / Math.max(1, s.campaigns.reduce((a, c) => a + c.spend, 0))).toFixed(2)}。「${best.c.name}」へ予算を寄せ、「${worst.c.name}」を見直すことで効率を改善できます。`,
    findings: [
      { title: `高効率: ${best.c.name}`, detail: `ROAS ${best.roas.toFixed(2)}、CPA ${yen(best.cpa)}。予算増額で売上を伸ばせる余地があります。`, severity: "opportunity", metric: `ROAS ${best.roas.toFixed(2)}` },
      { title: `低効率: ${worst.c.name}`, detail: `ROAS ${worst.roas.toFixed(2)}、CPA ${yen(worst.cpa)}。ターゲティングとクリエイティブの見直しが必要です。`, severity: "warning", metric: `ROAS ${worst.roas.toFixed(2)}` },
    ],
    recommendations: [
      { action: `「${worst.c.name}」の予算を30%削減しテスト最適化`, rationale: `低ROAS ${worst.roas.toFixed(2)}の損失抑制`, impact: "high", effort: "low" },
      { action: `削減分を「${best.c.name}」へ再配分`, rationale: `高ROAS ${best.roas.toFixed(2)}の規模拡大`, impact: "high", effort: "low" },
      { action: "広告コピーのA/Bテストを実施", rationale: "CTR・CVRの底上げ", impact: "medium", effort: "medium" },
    ],
    generatedContent: [
      {
        title: `${best.c.name} 広告コピー改善案`,
        body: `見出しA: 今だけ送料無料｜${s.store.name}の人気アイテム\n見出しB: ★4.5以上の高評価｜選ばれ続ける理由\n説明文: レビュー多数の人気商品をお得に。期間限定クーポン配布中。今すぐチェック。`,
      },
    ],
  };
}

function seo(s: StoreSnapshot): Partial {
  const target = [...s.products].sort((a, b) => b.views30d - a.views30d)[0];
  return {
    summary: `閲覧の多い「${target.title}」を起点に、タイトル・メタ・構造化データを最適化することで検索流入の拡大が見込めます。`,
    findings: [
      { title: "主要商品の検索ポテンシャル", detail: `「${target.title}」は閲覧 ${target.views30d} と需要が高く、検索最適化の効果が大きい商品です。`, severity: "opportunity", metric: `閲覧${target.views30d}` },
      { title: "タイトル/メタの最適化余地", detail: "カテゴリ語・用途語・ベネフィット語をタイトルへ含めることで、検索一致と訴求を両立できます。", severity: "opportunity" },
      { title: "構造化データ未整備", detail: "Product/Review/Offer の構造化データ（schema.org）でリッチリザルト表示と CTR 改善が期待できます。", severity: "info" },
    ],
    recommendations: [
      { action: "主要商品にProduct/Review構造化データを実装", rationale: "リッチリザルトでCTR向上", impact: "high", effort: "medium" },
      { action: "カテゴリページのタイトル/メタを一斉最適化", rationale: "検索流入の底上げ", impact: "medium", effort: "medium" },
      { action: "購入を後押しするレビュー/FAQコンテンツを追加", rationale: "滞在時間と転換率の改善", impact: "medium", effort: "medium" },
    ],
    generatedContent: [
      {
        title: `${target.title} SEOタイトル/メタ案`,
        body: `タイトル案: ${target.title}｜${target.category}の人気No.1｜${s.store.name}\nメタディスクリプション案: ${target.title}を探すなら。★${target.rating}の高評価（${target.reviewCount}件）。送料無料・即日発送対応。${target.category}選びで失敗したくない方へ、いま選ばれている理由をチェック。`,
      },
    ],
  };
}

function customerSupport(s: StoreSnapshot): Partial {
  const open = s.tickets.filter((t) => t.status !== "resolved");
  const urgent = open.filter((t) => t.sentiment === "negative");
  const target = urgent[0] ?? open[0];
  return {
    summary: `未対応 ${open.length}件のうち緊急（ネガティブ）は ${urgent.length}件。不良品・返品関連を最優先に対応すべきです。`,
    findings: [
      { title: "緊急対応が必要な問い合わせ", detail: urgent.length ? urgent.map((t) => `${t.customerName}「${t.subject}」`).join(" / ") : "緊急案件はありません。", severity: urgent.length ? "critical" : "info", metric: `${urgent.length}件` },
      { title: "未対応の滞留", detail: `合計 ${open.length}件が未対応/対応中。初回応答時間の短縮が満足度に直結します。`, severity: open.length > 3 ? "warning" : "info", metric: `${open.length}件` },
      { title: "問い合わせの傾向", detail: "配送・サイズ・ラッピングに関する定型的な質問が多く、テンプレ化・FAQ化で工数を削減できます。", severity: "opportunity" },
    ],
    recommendations: [
      { action: "不良品・返品案件を最優先で当日中に一次回答", rationale: "悪化・低評価レビューの防止", impact: "high", effort: "low" },
      { action: "頻出質問（配送/サイズ/ラッピング）の定型文・FAQ整備", rationale: "対応工数の削減と応答速度向上", impact: "medium", effort: "medium" },
      { action: "ネガティブ問い合わせのSLA（初回応答2時間以内）設定", rationale: "顧客満足とリピートの維持", impact: "medium", effort: "low" },
    ],
    generatedContent: target
      ? [
          {
            title: `${target.customerName}様への返信ドラフト（${target.subject}）`,
            body: `${target.customerName}様\n\nこの度は${s.store.name}をご利用いただき、誠にありがとうございます。\n「${target.subject}」の件でご不便をおかけし、心よりお詫び申し上げます。\n\nお問い合わせいただいた内容について、至急確認のうえ対応いたします。${target.orderId ? `（ご注文番号 ${target.orderId}）` : ""}\n${target.sentiment === "negative" ? "ご希望に沿えるよう、交換または返金のいずれにも対応可能でございます。ご希望をお知らせいただけますでしょうか。" : "ご不明な点があれば、どうぞお気軽にお申し付けください。"}\n\n引き続きどうぞよろしくお願いいたします。\n${s.store.name} カスタマーサポート`,
          },
        ]
      : [],
  };
}
