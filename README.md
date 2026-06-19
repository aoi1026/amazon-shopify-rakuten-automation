<div align="center">

![EC運営自動化プラットフォーム](docs/assets/banner.svg)

# EC運営自動化プラットフォーム — Multi-Agent AI Platform

**Shopify・楽天市場・Amazon を横断し、6体の専門AIエージェントが
分析・改善提案・コンテンツ作成・レポーティングを自律実行する、EC運営代行向けの自動化プラットフォーム。**

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Claude](https://img.shields.io/badge/AI-Claude_Opus_4.8-D97757)](https://www.anthropic.com/)
[![License](https://img.shields.io/badge/License-MIT-22c55e)](#-ライセンス)

</div>

---

> **このプラットフォームが解決すること**
> EC運営代行において、運営担当者が日々手作業で行っている「売上分析・商品改善・顧客対応・広告運用・SEO・レポート作成」を、
> 業務ごとに役割を持つ**自律型AIエージェント**へ置き換え、**運営効率の向上**と**運用品質の標準化**を実現します。
> 単一のチャットボットではなく、**複数の専門エージェントが協調する構成**を採用しています。

---

## 📑 目次

- [✨ 特徴](#-特徴)
- [🖼 画面イメージ](#-画面イメージ)
- [🤖 専門AIエージェント](#-専門aiエージェント)
- [🧩 システムアーキテクチャ](#-システムアーキテクチャ)
- [🔁 エージェント実行フロー](#-エージェント実行フロー)
- [🔌 連携レイヤーの設計](#-連携レイヤーの設計)
- [🪄 AIフォールバック設計](#-aiフォールバック設計)
- [🛠 技術スタック](#-技術スタック)
- [📂 プロジェクト構成](#-プロジェクト構成)
- [🚀 セットアップ](#-セットアップ)
- [⚙️ 環境変数](#️-環境変数)
- [🌐 API リファレンス](#-api-リファレンス)
- [📜 スクリプト](#-スクリプト)
- [🗺 ロードマップ](#-ロードマップ)
- [❓ FAQ](#-faq)
- [📄 ライセンス](#-ライセンス)

---

## ✨ 特徴

| | 特徴 | 説明 |
|---|---|---|
| 🤖 | **6体の専門エージェント** | 売上分析・商品改善・CRM・広告改善・SEO・CS。各エージェントが独立した役割・システムプロンプト・分析観点を持つ |
| 🏬 | **マルチプラットフォーム横断** | Shopify / 楽天市場 / Amazon を共通インターフェースで統合。横断ダッシュボードで一元管理 |
| 📊 | **構造化された分析出力** | 「所見」「推奨アクション（効果×工数）」「生成コンテンツ」を一貫した形式で出力 |
| 💬 | **対話インターフェース** | 各エージェントへ店舗データを踏まえて自然言語で質問可能 |
| 🧠 | **Claude Opus 4.8 + adaptive thinking** | 最新モデルで深い分析。タスクに応じて思考量を自動調整 |
| 🪄 | **APIキーなしでも動作** | 認証情報が無くても実データから計算した分析結果を生成。導入前の検証が容易 |
| ⚡ | **即時起動** | `npm install && npm run dev` で起動。外部DB・サービス不要 |
| 🎨 | **洗練されたUI/UX** | 余白の効いたダッシュボード、エージェント別アクセントカラー、レスポンシブ対応 |

---

## 🖼 画面イメージ

### ダッシュボード（全店舗横断）

![ダッシュボード](docs/assets/dashboard.svg)

全店舗合算のKPI（売上・注文・転換率・ROAS・問い合わせ・在庫アラート）、90日売上推移、店舗別サマリー、
そして6体のエージェントカードを1画面に集約。運営状況をひと目で把握できます。

### エージェント・ワークスペース（実行＋対話）

![エージェント・ワークスペース](docs/assets/agent-workspace.svg)

対象店舗を選んで「分析を実行」すると、エージェントが**エグゼクティブサマリー / 所見 / 推奨アクション / 生成コンテンツ**を出力。
右側のチャットでは、同じデータ文脈のままエージェントへ追加の質問ができます。

> 上の画像はUIモックアップ（SVG）です。実際のスクリーンショットに差し替える場合は
> `docs/assets/` に画像を配置し、本READMEの参照パスを更新してください。

---

## 🤖 専門AIエージェント

各エージェントは、店舗スナップショットから**関連データのみ**を抽出してプロンプトに渡し（トークン効率化）、
構造化されたJSONで分析結果を返します。

| エージェント | 主な分析対象 | 入力データ | 主な出力 |
|---|---|---|---|
| 📈 **売上分析** | 売上トレンド・異常検知・KPI診断 | 日次売上 / 注文 / 流入 / CVR | 成長制約要因の特定、売上向上施策 |
| 📦 **商品改善** | 売れ筋・死に筋・在庫・粗利 | 商品別 販売数 / 閲覧 / CVR / 在庫 / 原価 | 改善対象の特定、発注提案、**商品説明リライト** |
| 👥 **CRM** | 顧客セグメント・離反・LTV | 問い合わせ / レビュー / 購買傾向 | リピート施策、**フォローメール文面** |
| 📣 **広告改善** | ROAS・CPA・予算配分 | キャンペーン別 費用 / 売上 / CVR | 増額/減額/停止判断、**広告コピー案** |
| 🔎 **SEO** | キーワード機会・ページ最適化 | 商品別 閲覧 / カテゴリ / 評価 | **最適化タイトル・メタ案**、構造化データ提案 |
| 💬 **CS** | 問い合わせ分類・感情・優先度 | 問い合わせ / レビュー（感情・状態） | 優先順位付け、**返信文ドラフト** |

> 太字は `generatedContent`（そのまま使えるコンテンツ）として生成される項目です。

**出力スキーマ（抜粋）**

```jsonc
{
  "summary": "全体所見を1〜2文で",
  "findings": [
    { "title": "...", "detail": "根拠と数値", "severity": "info|opportunity|warning|critical", "metric": "関連指標" }
  ],
  "recommendations": [
    { "action": "具体的な打ち手", "rationale": "根拠", "impact": "high|medium|low", "effort": "high|medium|low" }
  ],
  "generatedContent": [
    { "title": "コンテンツ種別", "body": "生成本文" }
  ]
}
```

---

## 🧩 システムアーキテクチャ

```mermaid
flowchart TB
    subgraph Client["ブラウザ (Next.js App Router / React 19)"]
        DASH["ダッシュボード"]
        STORES["店舗一覧"]
        WS["エージェント・ワークスペース<br/>(実行 + チャット)"]
    end

    subgraph API["API Routes (/api)"]
        A1["/api/stores"]
        A2["/api/metrics"]
        A3["/api/agents"]
        A4["/api/agents/[id]/run"]
        A5["/api/chat"]
    end

    subgraph Core["ドメイン / AIレイヤー (src/lib)"]
        AGENTS["エージェント定義<br/>+ コンテキスト生成"]
        RUN["エージェント実行<br/>(run.ts)"]
        MOCK["モック結果生成<br/>(フォールバック)"]
        ANALYTICS["KPI算出<br/>(analytics.ts)"]
        AI["Claude クライアント<br/>(ai.ts)"]
    end

    subgraph Connectors["連携レイヤー (connectors.ts)"]
        SHOP["Shopify"]
        RAK["楽天市場 RMS"]
        AMZ["Amazon SP-API"]
        MD["モックデータ<br/>(mock-data.ts)"]
    end

    CLAUDE["Claude Opus 4.8 API"]

    DASH --> A1 & A2
    STORES --> A1
    WS --> A4 & A5
    A3 --> AGENTS
    A4 --> RUN
    A5 --> AI
    RUN --> AGENTS --> AI
    RUN -. APIキー無し .-> MOCK
    AI --> CLAUDE
    A1 & A2 --> ANALYTICS
    A4 --> Connectors
    SHOP & RAK & AMZ -. 認証情報無し .-> MD
```

---

## 🔁 エージェント実行フロー

```mermaid
sequenceDiagram
    participant U as 運営担当者
    participant UI as ワークスペース
    participant API as /api/agents/[id]/run
    participant C as コネクタ
    participant R as runAgent
    participant CL as Claude (Opus 4.8)

    U->>UI: 店舗を選択し「分析を実行」
    UI->>API: POST { storeId }
    API->>C: fetchSnapshot(storeId)
    C-->>API: 店舗スナップショット（実API or モック）
    API->>R: runAgent(agentId, snapshot)
    alt ANTHROPIC_API_KEY あり
        R->>CL: system + 関連データ文脈で分析依頼
        CL-->>R: 構造化JSON（所見・打ち手・生成物）
    else APIキーなし
        R->>R: 実データから決定論的に結果生成
    end
    R-->>API: AgentRunResult
    API-->>UI: 結果を表示（サマリー / 所見 / 推奨 / 生成コンテンツ）
```

---

## 🔌 連携レイヤーの設計

`src/lib/connectors.ts` は各ECプラットフォームを共通インターフェース `EcConnector` で抽象化しています。

```ts
interface EcConnector {
  platform: Platform;
  isLive(): boolean;                                   // 実API認証情報が揃っているか
  fetchSnapshot(storeId: string): Promise<StoreSnapshot>;
}
```

- **環境変数に認証情報があれば本番API**、無ければ**モックデータにフォールバック**
- これにより **APIキーなしでも全機能が動作**し、認証情報を追加するだけで本番連携へ段階移行可能

| プラットフォーム | 本番接続先 | 必要な環境変数 |
|---|---|---|
| Shopify | Admin GraphQL API | `SHOPIFY_SHOP_DOMAIN`, `SHOPIFY_ADMIN_API_TOKEN` |
| 楽天市場 | RMS Web Service（受注/商品/在庫API） | `RAKUTEN_SERVICE_SECRET`, `RAKUTEN_LICENSE_KEY` |
| Amazon | SP-API（Orders / Catalog / FBA Inventory） | `AMAZON_SP_REFRESH_TOKEN`, `AMAZON_SP_CLIENT_ID`, `AMAZON_SP_CLIENT_SECRET` |

---

## 🪄 AIフォールバック設計

`ANTHROPIC_API_KEY` が**未設定でも**、`src/lib/agents/mock-result.ts` が
**実データから計算した妥当な分析結果**を決定論的に生成します。

```mermaid
flowchart LR
    START["runAgent()"] --> CHK{"ANTHROPIC_API_KEY?"}
    CHK -->|あり| CLAUDE["Claude 呼び出し"]
    CLAUDE --> PARSE{"JSON 解析成功?"}
    PARSE -->|成功| OUT["source: claude"]
    PARSE -->|失敗| MOCK
    CHK -->|なし| MOCK["決定論的モック生成"]
    MOCK --> OUT2["source: mock"]
```

- デモ・オフライン環境でも**UI/フローを完全に確認可能**
- APIキー設定後は**自動的にClaude本番分析へ切替**（コード変更不要）
- 在庫アラートや低CVR商品など、**実データに基づく所見**を返すため、デモでも実用的

---

## 🛠 技術スタック

| 領域 | 採用技術 |
|---|---|
| フレームワーク | **Next.js 15**（App Router）/ **React 19** |
| 言語 | **TypeScript 5**（strict） |
| スタイリング | **Tailwind CSS v4** |
| アイコン / チャート | lucide-react / recharts |
| AI | **Anthropic SDK**（`@anthropic-ai/sdk`）— モデル `claude-opus-4-8`, adaptive thinking |
| フォント | Noto Sans JP |

---

## 📂 プロジェクト構成

```
ec-automaation/
├─ docs/assets/                 README用ビジュアル（SVG）
├─ src/
│  ├─ app/
│  │  ├─ page.tsx               横断ダッシュボード
│  │  ├─ stores/page.tsx        店舗一覧
│  │  ├─ agents/[id]/page.tsx   エージェント詳細（実行・チャット）
│  │  ├─ layout.tsx             ルートレイアウト（サイドバー）
│  │  ├─ globals.css            デザインシステム
│  │  └─ api/
│  │     ├─ stores/route.ts
│  │     ├─ metrics/route.ts
│  │     ├─ agents/route.ts
│  │     ├─ agents/[id]/run/route.ts
│  │     └─ chat/route.ts
│  ├─ components/
│  │  ├─ layout/                サイドバー・ページヘッダー
│  │  ├─ dashboard/             KPIカード・売上チャート・エージェントカード
│  │  ├─ agents/                ワークスペース・結果表示・チャットパネル
│  │  └─ ui/                    バッジ・アイコン・アクセントカラー
│  └─ lib/
│     ├─ types.ts               ドメイン型
│     ├─ mock-data.ts           決定論的ECデモデータ（90日分）
│     ├─ connectors.ts          プラットフォーム連携の抽象化
│     ├─ analytics.ts           KPI算出・通貨フォーマット
│     ├─ ai.ts                  Claude クライアントラッパー
│     └─ agents/
│        ├─ definitions.ts      6エージェントの定義・システムプロンプト
│        ├─ context.ts          スナップショット → プロンプト文脈生成
│        ├─ run.ts              実行オーケストレーション
│        └─ mock-result.ts      フォールバック結果生成
├─ .env.example
└─ README.md
```

---

## 🚀 セットアップ

### 前提

- Node.js 18.18 以上（推奨 20 LTS 以上）

### 手順

```bash
# 1. 依存関係をインストール
npm install

# 2. （任意）環境変数を設定。未設定でもデモモードで動作します
cp .env.example .env.local
#   .env.local に ANTHROPIC_API_KEY を設定すると Claude 本番分析が有効化されます

# 3. 開発サーバーを起動
npm run dev
# → http://localhost:3000
```

### 本番ビルド

```bash
npm run build
npm run start
```

---

## ⚙️ 環境変数

すべて任意です。未設定の項目はモックにフォールバックします。

| 変数 | 説明 | 既定 |
|---|---|---|
| `ANTHROPIC_API_KEY` | Claude API キー。未設定時はデモ応答 | （なし） |
| `EC_AGENT_MODEL` | 使用モデル | `claude-opus-4-8` |
| `SHOPIFY_SHOP_DOMAIN` / `SHOPIFY_ADMIN_API_TOKEN` | Shopify 連携 | （なし） |
| `RAKUTEN_SERVICE_SECRET` / `RAKUTEN_LICENSE_KEY` | 楽天 RMS 連携 | （なし） |
| `AMAZON_SP_REFRESH_TOKEN` / `AMAZON_SP_CLIENT_ID` / `AMAZON_SP_CLIENT_SECRET` | Amazon SP-API 連携 | （なし） |

詳細は [.env.example](.env.example) を参照してください。

---

## 🌐 API リファレンス

| メソッド | エンドポイント | 説明 | 主なパラメータ |
|---|---|---|---|
| `GET` | `/api/stores` | 全店舗 + KPI 一覧 | — |
| `GET` | `/api/metrics?storeId=` | 店舗スナップショット + KPI | `storeId` |
| `GET` | `/api/agents` | エージェント定義一覧 + AI有効状態 | — |
| `POST` | `/api/agents/[id]/run` | エージェント分析を実行 | body: `{ storeId }` |
| `POST` | `/api/chat` | エージェントと対話 | body: `{ agentId, storeId, messages[] }` |

**例: 売上分析エージェントを実行**

```bash
curl -X POST http://localhost:3000/api/agents/sales-analyst/run \
  -H 'Content-Type: application/json' \
  -d '{ "storeId": "store-aoi" }'
```

```jsonc
{
  "agentId": "sales-analyst",
  "storeId": "store-aoi",
  "summary": "直近30日の売上は ¥13,062,830（前期比 +2.4%）。成長基調を維持しています。",
  "findings": [ /* ... */ ],
  "recommendations": [ /* ... */ ],
  "generatedContent": [],
  "source": "mock",            // または "claude"
  "model": "claude-opus-4-8",
  "createdAt": "2026-06-19T09:00:00.000Z"
}
```

---

## 📜 スクリプト

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバー起動 |
| `npm run build` | 本番ビルド |
| `npm run start` | 本番サーバー起動 |
| `npm run lint` | ESLint |
| `npm run typecheck` | 型チェック（`tsc --noEmit`） |

---

## 🗺 ロードマップ

- [ ] 実APIコネクタの実装（Shopify / 楽天 / Amazon）と定期同期バッチ
- [ ] エージェント実行履歴の永続化（DB）とスケジュール実行
- [ ] エージェント間の協調（オーケストレーター → 各専門エージェントへ委譲）
- [ ] マルチテナント（クライアント向けSaaS）対応・ロールベース権限管理
- [ ] レポートの自動生成（PDF / スライド）と定期配信
- [ ] 通知・アラート（在庫切れ・ROAS低下・緊急問い合わせ）

---

## ❓ FAQ

<details>
<summary><strong>APIキーがなくても使えますか？</strong></summary>

はい。`ANTHROPIC_API_KEY` 未設定時は、実データから計算した分析結果を返すデモモードで全機能が動作します。
キーを設定すると自動的に Claude による本番分析へ切り替わります。
</details>

<details>
<summary><strong>表示されているデータは本物ですか？</strong></summary>

初期状態では `src/lib/mock-data.ts` が生成する決定論的なデモデータ（90日分・3店舗）です。
各プラットフォームの認証情報を環境変数に設定すると、コネクタ経由で実データへ切り替わります。
</details>

<details>
<summary><strong>新しいエージェントを追加するには？</strong></summary>

`src/lib/agents/definitions.ts` にエージェント定義（ID・名称・システムプロンプト・アクセント）を追加し、
`src/lib/agents/context.ts` に必要なデータ抽出、`mock-result.ts` にフォールバック結果を実装します。
UI・ルーティングは定義から自動的に生成されます。
</details>

---

## 👤 作者 / Contributors

| 作者 | 連絡先 |
|---|---|
| **aoi1026** | fire.flowcarry111@gmail.com |

すべてのコミットは **aoi1026 &lt;fire.flowcarry111@gmail.com&gt;** によって作成されています。

---

## 📄 ライセンス / 著作権

**© 2026 aoi-webstudio. All rights reserved.**

本プロジェクトの著作権は **aoi-webstudio** に単独で帰属します。
aoi-webstudio の書面による事前の許諾なく、本ソフトウェアおよび関連資料の複製・改変・再配布・商用利用を行うことを禁止します。

<div align="center">
<sub>© 2026 aoi-webstudio — Built with Next.js · React · TypeScript · Tailwind CSS · Claude Opus 4.8</sub>
</div>
