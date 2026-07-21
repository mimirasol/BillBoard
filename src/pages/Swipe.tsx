import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getSwipeStack } from "../lib/algorithm";
import { CATEGORIES } from "../data/ads";
import type { Category } from "../types";
import SwipeCard from "../components/SwipeCard";
import { useBookmarks } from "../context/BookmarksContext";
import { HeartIcon, XIcon, ArrowUpRight } from "../components/icons";

const LOCATIONS = ["All", "Local", "Online", "Sale"] as const;
type Loc = (typeof LOCATIONS)[number];

export default function Swipe() {
  const [cats, setCats] = useState<Category[]>([]);
  const [loc, setLoc] = useState<Loc>("All");
  const [index, setIndex] = useState(0);
  const [command, setCommand] = useState<"left" | "right" | null>(null);
  const [savedCount, setSavedCount] = useState(0);
  const { add } = useBookmarks();

  const stack = useMemo(
    () => getSwipeStack({ categories: cats, location: loc }),
    [cats, loc]
  );

  const resetStack = () => {
    setIndex(0);
    setCommand(null);
  };

  const toggleCat = (c: Category) => {
    setCats((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
    resetStack();
  };

  const onDecision = (dir: "left" | "right") => {
    const ad = stack[index];
    if (ad && dir === "left") {
      add(ad.id);
      setSavedCount((n) => n + 1);
    }
    setCommand(null);
    setIndex((i) => i + 1);
  };

  const done = index >= stack.length;
  const remaining = stack.length - index;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      {/* header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="pill bg-ink text-white">TIER 3 · SWIPE FEED</span>
          <h1 className="display mt-3 text-4xl sm:text-5xl">
            Find your <span className="text-pink">next</span> obsession.
          </h1>
        </div>
        <div className="flex items-center gap-3 text-sm font-semibold">
          <span className="pill bg-pink text-white">
            <HeartIcon className="h-4 w-4" filled /> {savedCount} saved
          </span>
          <span className="pill border-2 border-ink">{Math.max(remaining, 0)} left</span>
        </div>
      </div>

      {/* FILTERS */}
      <div className="mb-6 rounded-3xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_0_#0A0A0B]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-ink/50 mr-1">
            Category
          </span>
          {CATEGORIES.map((c) => {
            const on = cats.includes(c);
            return (
              <button
                key={c}
                onClick={() => toggleCat(c)}
                className={`rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  on ? "bg-yolk text-ink" : "bg-white text-ink hover:bg-cloud"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink/15 pt-3">
          <span className="text-xs font-bold uppercase tracking-wide text-ink/50 mr-1">
            Type
          </span>
          {LOCATIONS.map((l) => (
            <button
              key={l}
              onClick={() => {
                setLoc(l);
                resetStack();
              }}
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                loc === l
                  ? "bg-pink text-white"
                  : "border-2 border-ink bg-white text-ink hover:bg-cloud"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* CARD STAGE */}
      <div className="relative mx-auto h-[560px] w-full max-w-sm">
        {done ? (
          <EmptyState hasStack={stack.length > 0} onReset={resetStack} savedCount={savedCount} />
        ) : (
          stack.slice(index, index + 3).map((ad, i) => (
            <SwipeCard
              key={ad.id}
              ad={ad}
              active={i === 0}
              offset={i}
              command={i === 0 ? command : null}
              onDecision={onDecision}
            />
          ))
        )}
      </div>

      {/* ACTION BUTTONS */}
      {!done && (
        <div className="mt-8 flex items-center justify-center gap-6">
          <button
            onClick={() => setCommand("left")}
            className="grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-pink text-white shadow-[4px_4px_0_0_#0A0A0B] transition-transform hover:-translate-y-1 active:translate-y-0"
            aria-label="Save (swipe left)"
          >
            <HeartIcon className="h-7 w-7" filled />
          </button>
          <div className="text-center text-xs font-semibold text-ink/50">
            <div>← save · skip →</div>
            <div>drag or tap</div>
          </div>
          <button
            onClick={() => setCommand("right")}
            className="grid h-16 w-16 place-items-center rounded-full border-2 border-ink bg-white text-ink shadow-[4px_4px_0_0_#0A0A0B] transition-transform hover:-translate-y-1 active:translate-y-0"
            aria-label="Skip (swipe right)"
          >
            <XIcon className="h-7 w-7" />
          </button>
        </div>
      )}
    </div>
  );
}

function EmptyState({
  hasStack,
  onReset,
  savedCount,
}: {
  hasStack: boolean;
  onReset: () => void;
  savedCount: number;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-ink/30 bg-white p-8 text-center">
      <div className="display text-3xl">
        {hasStack ? "That's the whole stack!" : "No ads match those filters"}
      </div>
      <p className="mt-2 text-ink/60">
        {savedCount > 0
          ? `You saved ${savedCount} brand${savedCount > 1 ? "s" : ""}.`
          : "Try loosening your filters to see more."}
      </p>
      <div className="mt-6 flex gap-3">
        <button onClick={onReset} className="btn-primary">
          Swipe again
        </button>
        <Link to="/bookmarks" className="btn-ghost">
          View bookmarks <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
