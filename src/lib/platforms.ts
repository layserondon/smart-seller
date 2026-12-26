export const AFFILIATE_PLATFORMS = [
  { value: "shopee", label: "Shopee" },
  { value: "amazon", label: "Amazon" },
  { value: "mercado_livre", label: "Mercado Livre" },
  { value: "magalu", label: "Magalu" },
  { value: "aliexpress", label: "AliExpress" },
  { value: "tiktok_shop", label: "TikTok Shop" },
] as const;

export type PlatformKey = (typeof AFFILIATE_PLATFORMS)[number]["value"];

export function isPlatformKey(value: string): value is PlatformKey {
  return AFFILIATE_PLATFORMS.some((platform) => platform.value === value);
}
