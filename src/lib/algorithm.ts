import type { Ad, Category } from "../types";
import type { AdRecord, AdStatus, BrandRecord } from "../db/types";
import { load } from "../db/store";
import adsSeed from "../db/advertisements.json";
import brandsSeed from "../db/brands.json";

/**
 * THE DIGITAL BILLBOARD — placement & feed algorithm
 * --------------------------------------------------
 * Single source of truth: the public billboard reads the SAME mock database
 * (src/db + localStorage) that powers the Advertiser Portal and Admin Console.
 * That means an ad only appears publicly once it has been paid for, approved,
 * and is inside its live booking window — exactly what the admin sees.
 *
 * Core rule: an ad's lifespan and priority are strictly tied to payment.
 * Higher payment => higher tier / longer duration => pushed to the front.
 */

const todayKey = (d = new Date()) => d.toISOString().slice(0, 10);

/** Mirror of DataContext.lifecycleStatus so the feed agrees with the admin. */
function effectiveStatus(rec: AdRecord): AdStatus {
  const t = todayKey();
  if (
    rec.status === "pending" ||
    rec.status === "rejected" ||
    rec.status === "paused" ||
    rec.status === "archived"
  ) {
    return rec.status;
  }
  if (rec.endDate && rec.endDate < t) return "expired";
  if (rec.startDate && rec.startDate > t) return "scheduled";
  if (rec.startDate && rec.startDate <= t && (!rec.endDate || rec.endDate >= t))
    return "active";
  return rec.status;
}

/** Live to the public = paid + currently active. */
function isLive(rec: AdRecord): boolean {
  return rec.paymentStatus === "paid" && effectiveStatus(rec) === "active";
}

function daysBetween(start?: string, end?: string): number {
  if (!start || !end) return 1;
  const ms = new Date(end).getTime() - new Date(start).getTime();
  if (Number.isNaN(ms)) return 1;
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

/** Pull the current records straight from the mock DB (seed → localStorage). */
function records(): AdRecord[] {
  return load("ads", adsSeed as AdRecord[]);
}
function brands(): BrandRecord[] {
  return load("brands", brandsSeed as BrandRecord[]);
}

/** Adapt a DB AdRecord into the public-facing Ad shape the UI expects. */
function toAd(rec: AdRecord, brandList: BrandRecord[]): Ad {
  const brand = brandList.find((b) => b.id === rec.brandId);
  return {
    id: rec.id,
    brand: rec.businessName,
    logo:
      brand?.logo ??
      `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(
        rec.businessName
      )}&backgroundType=gradientLinear`,
    category: rec.category as Category,
    tier: rec.tier,
    headline: rec.headline || rec.productName,
    blurb: rec.description,
    media: rec.media,
    ctaUrl: rec.ctaUrl,
    ctaLabel: rec.ctaLabel,
    price: rec.price,
    durationDays: daysBetween(rec.startDate, rec.endDate),
    bookedDays: rec.bookingDates,
    swipeLefts: rec.bookmarks,
    premium: {
      bigBanner: rec.premium?.bigBanner,
      highlighted: rec.premium?.highlighted,
    },
    location: rec.location as Ad["location"],
    accent: rec.accent ?? "pink",
  };
}

function liveAds(): Ad[] {
  const brandList = brands();
  return records()
    .filter(isLive)
    .map((rec) => toAd(rec, brandList));
}

/** Priority score used across tiers. Payment dominates; duration & buzz refine. */
export function priorityScore(ad: Ad): number {
  return ad.price * 1 + ad.durationDays * 5 + ad.swipeLefts * 0.2;
}

/**
 * TIER 1 — HERO
 * Bypasses the standard feed. Hard-coded to the top for the specific days the
 * brand booked. We surface only heroes booked for `today` (one per day per the
 * scheduling rule), falling back to any live hero so the slot is never empty.
 */
export function getHeroAds(today = new Date()): Ad[] {
  const key = todayKey(today);
  const heroes = liveAds().filter((a) => a.tier === "hero");
  const booked = heroes.filter((a) => a.bookedDays?.includes(key));
  const pool = booked.length ? booked : heroes;
  return [...pool].sort((a, b) => b.price - a.price);
}

/**
 * TIER 2 — FEATURED SCROLL
 * Populates the main body under the hero. Ordering prioritizes premium
 * upgrades (big banner + highlighted border) then raw priority score.
 */
export function getFeaturedAds(): Ad[] {
  const upgradeWeight = (ad: Ad) =>
    (ad.premium?.bigBanner ? 2 : 0) + (ad.premium?.highlighted ? 1 : 0);

  return liveAds()
    .filter((a) => a.tier === "featured")
    .sort((a, b) => {
      const up = upgradeWeight(b) - upgradeWeight(a);
      if (up !== 0) return up;
      return priorityScore(b) - priorityScore(a);
    });
}

export interface SwipeFilter {
  categories: Category[];
  location?: "Local" | "Online" | "Sale" | "All";
}

/**
 * TIER 3 — SWIPE FEED
 * 1. Filter the stack by the user's chosen categories (& optional location).
 * 2. Apply the dating-app engagement metric: ads with more left-swipes
 *    (bookmarks) are organically pushed forward => a "trending" effect.
 */
export function getSwipeStack(filter?: SwipeFilter): Ad[] {
  let stack = liveAds().filter((a) => a.tier === "swipe");

  if (filter?.categories?.length) {
    stack = stack.filter((a) => filter.categories.includes(a.category));
  }
  if (filter?.location && filter.location !== "All") {
    stack = stack.filter((a) => a.location === filter.location);
  }

  // Trending: most-bookmarked ads rise to the top of the queue.
  return stack.sort((a, b) => b.swipeLefts - a.swipeLefts);
}

/** Look up a single ad by id across the whole catalogue (any status). */
export function getAdById(id: string): Ad | undefined {
  const rec = records().find((a) => a.id === id);
  return rec ? toAd(rec, brands()) : undefined;
}

/** Format engagement counts like 1.8k for the "trending" badges. */
export function formatCount(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}
