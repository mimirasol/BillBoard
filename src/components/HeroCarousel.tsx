import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Ad } from "../types";
import { useMediaModal } from "../context/MediaModalContext";
import { ArrowUpRight, ExpandIcon, PlayIcon, BoltIcon } from "./icons";

/**
 * TIER 1 — HERO carousel. Autoplays through up to 3 assets. Clicking any
 * asset enlarges it full-screen. Ordered by price (highest first).
 */
export default function HeroCarousel({ ads }: { ads: Ad[] }) {
  const [adIdx, setAdIdx] = useState(0);
  const [mediaIdx, setMediaIdx] = useState(0);
  const { open } = useMediaModal();

  const ad = ads[adIdx];
  const assets = ad?.media ?? [];

  // autoplay through media assets, then advance to the next hero ad
  useEffect(() => {
    if (!ad) return;
    const t = setTimeout(() => {
      if (mediaIdx < assets.length - 1) {
        setMediaIdx((i) => i + 1);
      } else {
        setMediaIdx(0);
        setAdIdx((i) => (i + 1) % ads.length);
      }
    }, 3200);
    return () => clearTimeout(t);
  }, [ad, mediaIdx, assets.length, ads.length]);

  if (!ad) return null;
  const asset = assets[mediaIdx];

  const accentBg =
    ad.accent === "pink" ? "bg-pink" : ad.accent === "yolk" ? "bg-yolk" : "bg-ink";
  const accentText = ad.accent === "yolk" ? "text-ink" : "text-white";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr] items-stretch">
      {/* Left — copy */}
      <div className="flex flex-col justify-between rounded-[2rem] border-2 border-ink bg-white p-7 sm:p-10 shadow-[8px_8px_0_0_#0A0A0B]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="pill bg-ink text-white">
              <BoltIcon className="h-3.5 w-3.5 text-yolk" /> TIER 1 · HERO
            </span>
            <span className={`pill ${accentBg} ${accentText}`}>Booked today</span>
            <span className="pill border-2 border-ink text-ink">{ad.category}</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.h1
              key={ad.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.4 }}
              className="display mt-6 text-5xl sm:text-6xl xl:text-7xl whitespace-pre-line"
            >
              {ad.headline}
            </motion.h1>
          </AnimatePresence>

          <p className="mt-5 max-w-md text-lg text-ink/70">{ad.blurb}</p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href={ad.ctaUrl} target="_blank" rel="noreferrer" className="btn-primary">
            {ad.ctaLabel}
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <div className="flex items-center gap-3">
            <img src={ad.logo} alt="" className="h-11 w-11 rounded-xl border-2 border-ink" />
            <div className="leading-tight">
              <div className="font-bold">{ad.brand}</div>
              <div className="text-xs text-ink/50">Sponsored · {ad.durationDays}-day slot</div>
            </div>
          </div>
        </div>

        {/* hero ad selector dots */}
        <div className="mt-8 flex items-center gap-2">
          {ads.map((a, i) => (
            <button
              key={a.id}
              onClick={() => {
                setAdIdx(i);
                setMediaIdx(0);
              }}
              className={`h-2.5 rounded-full transition-all ${
                i === adIdx ? "w-10 bg-pink" : "w-2.5 bg-ink/20 hover:bg-ink/40"
              }`}
              aria-label={`Show ${a.brand}`}
            />
          ))}
        </div>
      </div>

      {/* Right — media stage */}
      <div className="relative">
        <button
          type="button"
          onClick={() => open(assets, mediaIdx, ad.brand)}
          className="group relative block h-[360px] w-full overflow-hidden rounded-[2rem] border-2 border-ink shadow-[8px_8px_0_0_#FF2E93] sm:h-[440px] lg:h-full"
          aria-label="Expand hero media"
        >
          <AnimatePresence mode="popLayout">
            <motion.div
              key={`${ad.id}-${mediaIdx}`}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0"
            >
              {asset.kind === "video" ? (
                <video
                  src={asset.videoSrc}
                  poster={asset.src}
                  className="h-full w-full object-cover"
                  muted
                  loop
                  autoPlay
                  playsInline
                />
              ) : (
                <img src={asset.src} alt={asset.alt} className="h-full w-full object-cover" />
              )}
            </motion.div>
          </AnimatePresence>

          <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />

          <span className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold uppercase text-ink backdrop-blur">
            {asset.kind === "video" && <PlayIcon className="h-3 w-3" />}
            {asset.kind} · {mediaIdx + 1}/{assets.length}
          </span>

          <span className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink opacity-0 transition-opacity group-hover:opacity-100">
            <ExpandIcon className="h-4 w-4" />
          </span>

          {/* media progress bar */}
          <div className="absolute bottom-4 left-4 right-4 flex gap-1.5">
            {assets.map((_, i) => (
              <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/40">
                <span
                  className={`block h-full rounded-full bg-yolk transition-all duration-300 ${
                    i < mediaIdx ? "w-full" : i === mediaIdx ? "w-full animate-none" : "w-0"
                  }`}
                />
              </span>
            ))}
          </div>
        </button>
      </div>
    </div>
  );
}
