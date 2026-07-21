import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useBookmarks } from "../context/BookmarksContext";
import { getAdById } from "../lib/algorithm";
import Media from "../components/Media";
import type { Ad, Category } from "../types";
import { ArrowUpRight, HeartIcon, XIcon } from "../components/icons";

export default function Bookmarks() {
  const { ids, remove, clear } = useBookmarks();
  const [filter, setFilter] = useState<Category | "All">("All");

  const ads = useMemo(
    () => ids.map(getAdById).filter((a): a is Ad => Boolean(a)),
    [ids]
  );

  const cats = useMemo(() => {
    const set = new Set<Category>();
    ads.forEach((a) => set.add(a.category));
    return Array.from(set);
  }, [ads]);

  const visible = filter === "All" ? ads : ads.filter((a) => a.category === filter);

  return (
    <div className="relative">
      <div className="absolute inset-0 grid-paper-dark opacity-40" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {/* header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="pill bg-yolk text-ink">
              <HeartIcon className="h-4 w-4" filled /> YOUR COLLECTION
            </span>
            <h1 className="display mt-4 text-5xl sm:text-6xl text-white">
              Saved &<br />
              <span className="text-pink">swipe-left</span> loved.
            </h1>
            <p className="mt-3 max-w-md text-white/60">
              Every brand you swiped left on lives here. Tap a card to enlarge, or
              jump straight to their page.
            </p>
          </div>
          {ads.length > 0 && (
            <button
              onClick={clear}
              className="btn border-2 border-white/30 text-white px-5 py-3 hover:border-pink hover:text-pink"
            >
              Clear all
            </button>
          )}
        </div>

        {ads.length === 0 ? (
          <Empty />
        ) : (
          <>
            {/* category filter */}
            <div className="mt-8 flex flex-wrap items-center gap-2">
              {(["All", ...cats] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setFilter(c)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                    filter === c
                      ? "bg-pink text-white"
                      : "border-2 border-white/25 text-white/80 hover:border-white"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* grid */}
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((ad) => (
                <motion.article
                  key={ad.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="group overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur"
                >
                  <div className="relative">
                    <Media assets={ad.media} brand={ad.brand} rounded="" className="h-52" />
                    <button
                      onClick={() => remove(ad.id)}
                      className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-ink/70 text-white opacity-0 backdrop-blur transition-opacity hover:bg-pink group-hover:opacity-100"
                      aria-label="Remove bookmark"
                    >
                      <XIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="pill bg-white/10 px-3 py-1 text-xs text-white">
                        {ad.category}
                      </span>
                      {ad.location && (
                        <span className="pill bg-yolk px-3 py-1 text-xs text-ink">
                          {ad.location}
                        </span>
                      )}
                    </div>
                    <h3 className="display mt-2 text-lg leading-snug text-white line-clamp-2">
                      {ad.headline}
                    </h3>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <img src={ad.logo} alt="" className="h-8 w-8 rounded-lg" />
                        <span className="text-sm font-bold text-white">{ad.brand}</span>
                      </div>
                      <a
                        href={ad.ctaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="grid h-9 w-9 place-items-center rounded-full bg-pink text-white hover:bg-pink-deep"
                        aria-label={`Visit ${ad.brand}`}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Empty() {
  return (
    <div className="mt-12 flex flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-white/20 bg-white/5 p-14 text-center">
      <div className="grid h-20 w-20 place-items-center rounded-full bg-pink/20 text-pink">
        <HeartIcon className="h-10 w-10" />
      </div>
      <h2 className="display mt-6 text-3xl text-white">No bookmarks yet</h2>
      <p className="mt-2 max-w-sm text-white/60">
        Head to the Swipe Feed and swipe left on brands you love — they&apos;ll
        show up here.
      </p>
      <Link to="/swipe" className="btn-yolk mt-6">
        Start swiping <ArrowUpRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
