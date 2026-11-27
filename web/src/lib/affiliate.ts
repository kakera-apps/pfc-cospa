/**
 * 環境変数テンプレートによるアフィリエイトリンク生成ヘルパー
 * Cloudflare Workers の Build variables を設定するだけでコード変更なしに収益化を有効化できます。
 */

function fillTemplate(template: string, url: string, keyword: string): string {
  return template
    .replace(/\{url\}/g, encodeURIComponent(url))
    .replace(/\{keyword\}/g, encodeURIComponent(keyword));
}

export function getAmazonSearchUrl(keyword: string): string {
  const tag = process.env.NEXT_PUBLIC_AMAZON_TAG?.trim();
  const baseUrl = `https://www.amazon.co.jp/s?k=${encodeURIComponent(keyword)}${
    tag ? `&tag=${encodeURIComponent(tag)}` : ""
  }`;
  const template = process.env.NEXT_PUBLIC_AMAZON_AFFILIATE_TEMPLATE?.trim();
  if (template) {
    return fillTemplate(template, baseUrl, keyword);
  }
  return baseUrl;
}

export function getRakutenSearchUrl(keyword: string): string {
  const baseUrl = `https://search.rakuten.co.jp/search/mall/${encodeURIComponent(
    keyword
  )}/`;
  const template = process.env.NEXT_PUBLIC_RAKUTEN_AFFILIATE_TEMPLATE?.trim();
  if (template) {
    return fillTemplate(template, baseUrl, keyword);
  }
  return baseUrl;
}

export function getProteinOfferUrl(): string {
  const custom = process.env.NEXT_PUBLIC_PROTEIN_AFFILIATE_URL?.trim();
  if (custom) return custom;
  return getAmazonSearchUrl("ホエイプロテイン 1kg コスパ");
}

export function getDeliveryOfferUrl(): string {
  const custom = process.env.NEXT_PUBLIC_DELIVERY_AFFILIATE_URL?.trim();
  if (custom) return custom;
  return getRakutenSearchUrl("高タンパク 冷凍弁当 宅配");
}
