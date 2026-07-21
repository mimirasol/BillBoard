import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import type { Ad } from "../types";
import { useMediaModal } from "../context/MediaModalContext";
import { ArrowUpRight, ExpandIcon, HeartIcon, PlayIcon } from "./icons";
import { formatCount } from "../lib/algorithm";

interface Props {
  ad: Ad;
  active: boolean;
  /** dir: "left" = bookmark, "right" = dismiss */
  onDecision: (dir: "left" | "right") => void;
  /** stacking offset for cards behind the top card */
  offset: number;
  /** external command to fly the card out (from the action buttons) */
  command: "left" | "right" | null;
}

const SWIPE_THRESHOLD = 110;

export default function SwipeCard({ ad, active, onDecision, offset, command }: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-260, 260], [-16, 16]);
  const saveOpacity = useTransform(x, [-140, -40], [1, 0]);
  const skipOpacity = useTransform(x, [40, 140], [0, 1]);
  const { open } = useMediaModal();

  const asset = ad.media[0];

  const flyOut = (dir: "left" | "right") => {
    animate(x, dir === "left" ? -640 : 640, {
      type: "spring",
      stiffness: 300,
      damping: 34,
      onComplete: () => onDecision(dir),
    });
  };

  // react to action-button commands
  useEffect(() => {
    if (active && command) flyOut(command);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command, active]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -SWIPE_THRESHOLD) flyOut("left");
    else if (info.offset.x > SWIPE_THRESHOLD) flyOut("right");
  };

  return (
    <motion.div
      className="absolute inset-0"
      style={{
        x: active ? x : 0,
        rotate: active ? rotate : 0,
        zIndex: 10 - offset,
      }}
      drag={active ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      initial={false}
    >
      <motion.div
        animate={{
          scale: 1 - offset * 0.05,
          y: offset * 18,
          opacity: offset > 2 ? 0 : 1,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="h-full w-full"
      >
        <div className="relative h-full w-full overflow-hidden rounded-[2rem] border-2 border-ink bg-white shadow-[8px_8px_0_0_#0A0A0B]">
          {/* media */}
          <div className="relative h-[64%] w-full">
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

            <span className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase text-ink">
              {asset.kind === "video" && <PlayIcon className="h-3 w-3" />}
              {asset.kind}
            </span>

            <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-yolk px-3 py-1 text-xs font-bold text-ink">
              <HeartIcon className="h-3 w-3" filled /> {formatCount(ad.swipeLefts)}
            </span>

            {active && (
              <button
                onClick={() => open(ad.media, 0, ad.brand)}
                onPointerDownCapture={(e) => e.stopPropagation()}
                className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-lg hover:bg-pink hover:text-white transition-colors"
                aria-label="Expand media"
              >
                <ExpandIcon className="h-5 w-5" />
              </button>
            )}

            {/* SAVE / SKIP stamps */}
            <motion.div
              style={{ opacity: active ? saveOpacity : 0 }}
              className="absolute left-5 top-16 -rotate-12 rounded-xl border-4 border-pink px-4 py-1.5 text-2xl font-extrabold uppercase text-pink"
            >
              Save
            </motion.div>
            <motion.div
              style={{ opacity: active ? skipOpacity : 0 }}
              className="absolute right-5 top-16 rotate-12 rounded-xl border-4 border-ink px-4 py-1.5 text-2xl font-extrabold uppercase text-ink"
            >
              Skip
            </motion.div>
          </div>

          {/* body */}
          <div className="flex h-[36%] flex-col p-5">
            <div className="flex items-center gap-2">
              <span className="pill border-2 border-ink px-3 py-1 text-xs">{ad.category}</span>
              {ad.location && (
                <span className="pill bg-pink px-3 py-1 text-xs text-white">{ad.location}</span>
              )}
            </div>
            <h3 className="display mt-2 text-2xl leading-tight">{ad.headline}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-ink/60">{ad.blurb}</p>

            <div className="mt-auto flex items-center justify-between pt-3">
              <div className="flex items-center gap-2">
                <img src={ad.logo} alt="" className="h-9 w-9 rounded-lg border-2 border-ink" />
                <span className="text-sm font-bold">{ad.brand}</span>
              </div>
              <a
                href={ad.ctaUrl}
                target="_blank"
                rel="noreferrer"
                onPointerDownCapture={(e) => e.stopPropagation()}
                className="btn-dark !px-4 !py-2 text-sm"
              >
                Visit <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
