import type { AdRecord, PaymentRecord } from "../db/types";
import { ctr, priorityScore, trendingScore } from "./scoring";

export function adCounts(ads: AdRecord[]) {
  const by = (s: string) => ads.filter((a) => a.status === s).length;
  return {
    total: ads.length,
    active: by("active"),
    pending: by("pending"),
    approved: by("approved"),
    scheduled: by("scheduled"),
    expired: by("expired"),
    paused: by("paused"),
    rejected: by("rejected"),
  };
}

export function sumRevenue(payments: PaymentRecord[]): number {
  return payments
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);
}

export function sumClicks(ads: AdRecord[]): number {
  return ads.reduce((s, a) => s + a.clicks, 0);
}
export function sumImpressions(ads: AdRecord[]): number {
  return ads.reduce((s, a) => s + a.impressions, 0);
}
export function sumBookmarks(ads: AdRecord[]): number {
  return ads.reduce((s, a) => s + a.bookmarks, 0);
}

export function avgCtr(ads: AdRecord[]): number {
  const imp = sumImpressions(ads);
  if (!imp) return 0;
  return (sumClicks(ads) / imp) * 100;
}

export function distributionByTier(ads: AdRecord[]) {
  return (["hero", "featured", "swipe"] as const).map((t) => ({
    label: t[0].toUpperCase() + t.slice(1),
    value: ads.filter((a) => a.tier === t).length,
  }));
}

export function distributionByCategory(ads: AdRecord[]) {
  const map = new Map<string, number>();
  ads.forEach((a) => map.set(a.category, (map.get(a.category) ?? 0) + 1));
  return Array.from(map, ([label, value]) => ({ label, value })).sort(
    (a, b) => b.value - a.value
  );
}

export function topPerforming(ads: AdRecord[], limit = 5) {
  return [...ads]
    .filter((a) => a.impressions > 0)
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, limit)
    .map((a) => ({
      label: a.productName,
      value: a.clicks,
      sub: `${ctr(a).toFixed(1)}% CTR`,
      ad: a,
    }));
}

export function trendingRanked(ads: AdRecord[], limit = 5) {
  return [...ads]
    .filter((a) => trendingScore(a) > 0)
    .sort((a, b) => trendingScore(b) - trendingScore(a))
    .slice(0, limit)
    .map((a) => ({
      label: a.productName,
      value: Math.round(trendingScore(a)),
      sub: a.businessName,
      ad: a,
    }));
}

export function priorityRanked(ads: AdRecord[], limit = 5) {
  return [...ads]
    .sort((a, b) => priorityScore(b) - priorityScore(a))
    .slice(0, limit)
    .map((a) => ({
      label: a.productName,
      value: Math.round(priorityScore(a)),
      sub: a.tier,
      ad: a,
    }));
}
