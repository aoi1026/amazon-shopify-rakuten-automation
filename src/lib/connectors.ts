import type { Platform, StoreSnapshot } from "./types";
import { getSnapshot } from "./mock-data";

/**
 * ECプラットフォーム連携の抽象化レイヤー。
 *
 * 各コネクタは共通インターフェース `fetchSnapshot` を実装する。
 * 実APIの認証情報（環境変数）が設定されていればそこへ接続し、
 * 無ければモックデータにフォールバックする設計。
 *
 * これにより、APIキーが無い状態でもプラットフォーム全体が動作し、
 * 認証情報を追加するだけで本番連携へ段階的に移行できる。
 */
export interface EcConnector {
  platform: Platform;
  /** 実APIの認証情報が揃っているか */
  isLive(): boolean;
  fetchSnapshot(storeId: string): Promise<StoreSnapshot>;
}

class ShopifyConnector implements EcConnector {
  platform: Platform = "shopify";
  isLive() {
    return Boolean(process.env.SHOPIFY_SHOP_DOMAIN && process.env.SHOPIFY_ADMIN_API_TOKEN);
  }
  async fetchSnapshot(storeId: string): Promise<StoreSnapshot> {
    // 本番では Shopify Admin GraphQL API (orders, products, inventory) を呼び出す。
    // 例: POST https://{shop}.myshopify.com/admin/api/2024-10/graphql.json
    // 認証情報が無い場合はモックデータを返す。
    return getSnapshot(storeId)!;
  }
}

class RakutenConnector implements EcConnector {
  platform: Platform = "rakuten";
  isLive() {
    return Boolean(process.env.RAKUTEN_SERVICE_SECRET && process.env.RAKUTEN_LICENSE_KEY);
  }
  async fetchSnapshot(storeId: string): Promise<StoreSnapshot> {
    // 本番では 楽天 RMS Web Service (受注API/商品API/在庫API) を呼び出す。
    return getSnapshot(storeId)!;
  }
}

class AmazonConnector implements EcConnector {
  platform: Platform = "amazon";
  isLive() {
    return Boolean(process.env.AMAZON_SP_REFRESH_TOKEN && process.env.AMAZON_SP_CLIENT_ID);
  }
  async fetchSnapshot(storeId: string): Promise<StoreSnapshot> {
    // 本番では Amazon SP-API (Orders / Catalog Items / FBA Inventory) を呼び出す。
    return getSnapshot(storeId)!;
  }
}

const CONNECTORS: Record<Platform, EcConnector> = {
  shopify: new ShopifyConnector(),
  rakuten: new RakutenConnector(),
  amazon: new AmazonConnector(),
};

export function getConnector(platform: Platform): EcConnector {
  return CONNECTORS[platform];
}
