import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getHeroAds, getFeaturedAds } from "../lib/algorithm";
import HeroCarousel from "../components/HeroCarousel";
import FeaturedCard from "../components/FeaturedCard";
import { CATEGORIES } from "../data/ads";
import type { Category } from "../types";
import { ArrowUpRight, BoltIcon, SwipeIcon } from "../components/icons";

const marqueeItems = [
  "NEW DROPS DAILY",
  "★",
  "BOOK YOUR SLOT",
  "★",
  "WINDOW-SHOP THE INTERNET",
  "★",
  "BRANDS COME ALIVE",
  "★",
];

export default function Home() {
  const heroAds = getHeroAds();
  const featured = getFeaturedAds();
  const [activeCat, setActiveCat] = useState<Category | "All">("All");

  const shownFeatured = useMemo(
    () =>
      activeCat === "All"
        ? featured
        : featured.filter((ad) => ad.category === activeCat),
    [featured, activeCat]
  );

  return (
    <div>
      {/* HERO / TIER 1 */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-paper" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-10 pb-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="pill bg-yolk text-ink">
                <BoltIcon className="h-4 w-4" /> THE DIGITAL BILLBOARD
              </span>
              <h2 className="display mt-4 text-4xl sm:text-5xl">
                Today&apos;s <span className="text-pink">headline</span> acts.
              </h2>
            </div>
            <p className="max-w-xs text-sm text-ink/60">
              Prime, full-width slots — hard-booked by brands for the day. Highest
              bid sits on top.
            </p>
          </div>

          <HeroCarousel ads={heroAds} />
        </div>
      </section>

      {/* MARQUEE */}
      <div className="border-y-2 border-ink bg-ink py-3 overflow-hidden">
        <div className="flex w-max animate-marquee gap-6 whitespace-nowrap">
          {[...marqueeItems, ...marqueeItems].map((t, i) => (
            <span
              key={i}
              className={`display text-xl ${t === "★" ? "text-yolk" : "text-white"}`}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* CATEGORY STRIP */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pt-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-ink/50">Browse:</span>
          {(["All", ...CATEGORIES] as const).map((c) => {
            const active = activeCat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setActiveCat(c)}
                aria-pressed={active}
                className={`pill border-2 border-ink px-4 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-ink text-white"
                    : "bg-white hover:bg-yolk"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </section>

      {/* FEATURED / TIER 2 */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="pill bg-pink text-white">TIER 2 · FEATURED</span>
            <h2 className="display mt-4 text-4xl sm:text-5xl">
              The featured scroll.
            </h2>
            <p className="mt-2 max-w-lg text-ink/60">
              Premium placements — bigger banners and highlighted borders rank
              first, then payment &amp; buzz decide the order.
            </p>
          </div>
          <Link to="/post" className="btn-ghost">
            Get featured <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {shownFeatured.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 [grid-auto-flow:dense]">
            {shownFeatured.map((ad) => (
              <FeaturedCard key={ad.id} ad={ad} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-ink/25 bg-white p-12 text-center">
            <p className="display text-xl">No featured ads in {activeCat}.</p>
            <button
              type="button"
              onClick={() => setActiveCat("All")}
              className="btn-ghost mt-4"
            >
              Show all categories
            </button>
          </div>
        )}
      </section>

      {/* SWIPE TEASER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-16">
        <div className="relative overflow-hidden rounded-[2rem] border-2 border-ink bg-ink p-8 sm:p-12 text-white shadow-[8px_8px_0_0_#FFE500]">
          <div className="absolute inset-0 grid-paper-dark opacity-40" />
          <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="pill bg-yolk text-ink">
                <SwipeIcon className="h-4 w-4" /> TIER 3 · SWIPE FEED
              </span>
              <h2 className="display mt-4 text-4xl sm:text-5xl">
                Swipe left to <span className="text-pink">save</span>.<br />
                Right to <span className="text-yolk">skip</span>.
              </h2>
              <p className="mt-3 max-w-md text-white/70">
                Discover brands one card at a time — dating-app style. Filtered by
                your taste, ranked by what&apos;s trending.
              </p>
            </div>
            <Link to="/swipe" className="btn-yolk text-lg !px-8 !py-4">
              Start swiping <ArrowUpRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
