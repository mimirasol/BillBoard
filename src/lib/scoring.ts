import type { AdRecord, Tier } from "../db/types";
import { MaxHeap } from "./heap";

export const TIER_WEIGHT: Record<Tier, number> = {
  hero: 3,
  featured: 2,
  swipe: 1,
};

/** Click-through rate as a percentage (0–100). */
export function ctr(ad: Pick<AdRecord, "clicks" | "impressions">): number {
  if (!ad.impressions) return 0;
  return (ad.clicks / ad.impressions) * 100;
}

/**
 * TRENDING SCORE = (Bookmarks × 3) + (Clicks × 2) + (CTR × 5)
 * Higher trending scores earn a temporary ranking boost.
 */
export function trendingScore(ad: AdRecord): number {
  return ad.bookmarks * 3 + ad.clicks * 2 + ctr(ad) * 5;
}

/** Trending bonus folded into the priority score (capped so it can't dominate). */
export function trendingBonus(ad: AdRecord): number {
  return Math.min(Math.round(trendingScore(ad) / 20), 150);
}

/** Number of premium upgrades applied (0–2). */
export function premiumUpgrades(ad: AdRecord): number {
  return (ad.premium?.bigBanner ? 1 : 0) + (ad.premium?.highlighted ? 1 : 0);
}

/**
 * PRIORITY SCORE
 *   = (Tier Weight × 100)
 *   + (Premium Upgrade × 30)
 *   + (Bookmarks × 2)
 *   + (CTR × 10)
 *   + Trending Bonus
 */
export function priorityScore(ad: AdRecord): number {
  return (
    TIER_WEIGHT[ad.tier] * 100 +
    premiumUpgrades(ad) * 30 +
    ad.bookmarks * 2 +
    ctr(ad) * 10 +
    trendingBonus(ad)
  );
}

/**
 * Rank ads by inserting them into a Max Heap keyed on priority score and
 * draining highest-first. This is the placement engine the homepage &
 * featured sections would pull from.
 */
export function rankByPriority(ads: AdRecord[]): AdRecord[] {
  const heap = new MaxHeap<AdRecord>();
  for (const ad of ads) heap.insert(ad, priorityScore(ad));
  return heap.toSortedArray();
}

/** Ads considered "trending" — top quartile by trending score (min 1). */
export function trendingAds(ads: AdRecord[], limit = 5): AdRecord[] {
  return [...ads]
    .filter((a) => trendingScore(a) > 0)
    .sort((a, b) => trendingScore(b) - trendingScore(a))
    .slice(0, limit);
}
