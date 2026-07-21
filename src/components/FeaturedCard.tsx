import { motion } from "framer-motion";
import type { Ad } from "../types";
import Media from "./Media";
import { ArrowUpRight, HeartIcon, BoltIcon } from "./icons";
import { useBookmarks } from "../context/BookmarksContext";
import { formatCount } from "../lib/algorithm";

export default function FeaturedCard({ ad }: { ad: Ad }) {
  const { isBookmarked, toggle } = useBookmarks();
  const big = ad.premium?.bigBanner;
  const highlighted = ad.premium?.highlighted;
  const saved = isBookmarked(ad.id);

  const accentBg =
    ad.accent === "pink" ? "bg-pink" : ad.accent === "yolk" ? "bg-yolk" : "bg-ink";
  const accentText = ad.accent === "yolk" ? "text-ink" : "text-white";

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45 }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border-2 bg-white ${
        big ? "sm:col-span-2" : ""
      } ${
        highlighted
          ? "border-pink shadow-[6px_6px_0_0_#FF2E93]"
          : "border-ink shadow-[6px_6px_0_0_#0A0A0B]"
      }`}
    >
      {highlighted && (
        <span className="absolute right-4 top-4 z-10 flex items-center gap-1 rounded-full bg-pink px-3 py-1 text-xs font-bold text-white">
          <BoltIcon className="h-3 w-3 text-yolk" /> FEATURED
        </span>
      )}

      <div className={`flex-1 ${big ? "grid sm:grid-cols-2" : "flex flex-col"}`}>
        <Media
          assets={ad.media}
          brand={ad.brand}
          rounded=""
          className={big ? "h-56 sm:h-full" : "h-52"}
        />

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-2">
            <span className="pill border-2 border-ink px-3 py-1 text-xs">{ad.category}</span>
            {ad.location && (
              <span className={`pill px-3 py-1 text-xs ${accentBg} ${accentText}`}>
                {ad.location}
              </span>
            )}
          </div>

          <h3 className={`display mt-3 ${big ? "text-3xl" : "text-2xl"}`}>{ad.headline}</h3>
          <p className="mt-2 text-sm text-ink/60">{ad.blurb}</p>

          <div className="mt-auto flex items-center justify-between pt-5">
            <div className="flex items-center gap-2">
              <img src={ad.logo} alt="" className="h-9 w-9 rounded-lg border-2 border-ink" />
              <div className="text-sm font-bold">{ad.brand}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggle(ad.id)}
                className={`grid h-10 w-10 place-items-center rounded-full border-2 border-ink transition-colors ${
                  saved ? "bg-pink text-white" : "text-ink hover:bg-pink hover:text-white"
                }`}
                aria-label="Bookmark"
              >
                <HeartIcon className="h-4 w-4" filled={saved} />
              </button>
              <a
                href={ad.ctaUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-dark !px-4 !py-2.5 text-sm"
              >
                {ad.ctaLabel}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 border-t-2 border-dashed border-ink/15 px-5 py-2 text-xs text-ink/50">
        <HeartIcon className="h-3.5 w-3.5 text-pink" filled />
        {formatCount(ad.swipeLefts)} saves · hosted {ad.durationDays} days
      </div>
    </motion.article>
  );
}
