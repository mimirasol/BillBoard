import { useState } from "react";
import { useData } from "../../context/DataContext";
import { PageHeader, Panel } from "../../components/dashboard/ui";
import { resetDatabase } from "../../db/store";

interface Algo {
  name: string;
  tag: string;
  accent: "pink" | "yolk" | "ink";
  desc: string;
  formula?: string;
}

const ALGORITHMS: Algo[] = [
  {
    name: "Priority Score",
    tag: "Placement",
    accent: "pink",
    desc: "The master ranking each advertisement is scored on. It decides who sits higher in the Featured scroll and the overall placement queue — payment tier dominates, then premium upgrades, engagement and freshness refine it.",
    formula:
      "priorityScore =\n  (tierWeight × 100)\n+ (premiumUpgrade × 30)\n+ (bookmarks × 2)\n+ (CTR × 10)\n+ trendingBonus",
  },
  {
    name: "Max Heap (Priority Queue)",
    tag: "Data structure",
    accent: "ink",
    desc: "A binary max-heap is the placement engine: every ad is inserted keyed on its priority score, then drained highest-first. This keeps ranking at O(log n) per insert/extract instead of re-sorting the whole list.",
    formula: "insert(ad, priorityScore) → extractMax() … drain highest first",
  },
  {
    name: "Trending Score & Bonus",
    tag: "Engagement",
    accent: "yolk",
    desc: "Measures live buzz from crowd interaction. The score powers the “Trending” lists, and a capped bonus feeds back into the Priority Score so hot ads get a temporary lift without overpowering paid tiers.",
    formula:
      "trendingScore =\n  (bookmarks × 3) + (clicks × 2) + (CTR × 5)\n\ntrendingBonus = min( round(trendingScore ÷ 20), 150 )",
  },
  {
    name: "Click-Through Rate (CTR)",
    tag: "Metric",
    accent: "ink",
    desc: "The efficiency of each ad — how often an impression turns into a click. It is a shared input into both the Priority and Trending scores, and is reported across the analytics dashboards.",
    formula: "CTR = (clicks ÷ impressions) × 100",
  },
  {
    name: "Tier Weights",
    tag: "Pricing tiers",
    accent: "pink",
    desc: "Paid tier is the strongest ranking signal. Each tier carries a fixed weight that multiplies into the Priority Score, guaranteeing Hero placements outrank Featured, which outrank Swipe.",
    formula: "Hero = 3   ·   Featured = 2   ·   Swipe = 1",
  },
  {
    name: "Feed Placement Rules",
    tag: "Storefront",
    accent: "yolk",
    desc: "How the public billboard is assembled per tier: Hero shows only the ad booked for today (by price); Featured sorts by premium upgrades then Priority Score; Swipe is a trending queue ordered by bookmarks (left-swipes).",
    formula:
      "Hero  → booked-for-today, price desc\nFeatured → premium weight, then priorityScore\nSwipe → bookmarks (left-swipes) desc",
  },
  {
    name: "Hero Scheduling (one-per-day)",
    tag: "Calendar",
    accent: "ink",
    desc: "The Hero slot is exclusive: a booking date can hold exactly one Hero ad. The scheduler rejects conflicting bookings and drag-and-drop reschedules, guaranteeing a single takeover per day.",
    formula: "book(date) allowed only if no existing Hero on that date",
  },
  {
    name: "Lifecycle Status Derivation",
    tag: "Automation",
    accent: "pink",
    desc: "Ads auto activate and expire from their booking window. Manual states (pending, rejected, paused, archived) are respected; otherwise the status is computed from the start/end dates on every load.",
    formula:
      "endDate < today            → expired\nstartDate > today          → scheduled\nstart ≤ today ≤ end        → active",
  },
];

export default function Settings() {
  const { categories, ads, brands, payments } = useData();
  const [confirming, setConfirming] = useState(false);

  const doReset = () => {
    resetDatabase();
    try {
      localStorage.removeItem("billboard.session.v1");
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Platform configuration & mock database controls." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Categories">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <span key={c.id} className="pill border-2 border-ink px-3 py-1 text-sm">
                {c.emoji} {c.name}
              </span>
            ))}
          </div>
        </Panel>

        <Panel title="Mock database">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Stat label="Advertisers" value={brands.length} />
            <Stat label="Advertisements" value={ads.length} />
            <Stat label="Payments" value={payments.length} />
            <Stat label="Categories" value={categories.length} />
          </div>
          <div className="mt-5 rounded-xl border-2 border-red-300 bg-red-50 p-4">
            <div className="font-bold text-red-600">Reset database</div>
            <p className="mt-1 text-sm text-red-500/80">
              Restores all JSON seed data and clears local changes & session.
            </p>
            {confirming ? (
              <div className="mt-3 flex gap-2">
                <button onClick={doReset} className="btn bg-red-500 text-white px-5 py-2.5 hover:bg-red-600">Yes, reset everything</button>
                <button onClick={() => setConfirming(false)} className="btn-ghost">Cancel</button>
              </div>
            ) : (
              <button onClick={() => setConfirming(true)} className="btn border-2 border-red-400 text-red-600 mt-3 px-5 py-2.5 hover:bg-red-500 hover:text-white">
                Reset to seed data
              </button>
            )}
          </div>
        </Panel>
      </div>

      <div className="mt-8">
        <h2 className="display text-2xl">Algorithms</h2>
        <p className="mt-1 text-sm text-ink/55">
          The engines that rank, schedule and manage advertisements across the platform.
        </p>

        <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {ALGORITHMS.map((a) => (
            <AlgoBox key={a.name} algo={a} />
          ))}
        </div>
      </div>
    </div>
  );
}

function AlgoBox({ algo }: { algo: Algo }) {
  const tagBg =
    algo.accent === "pink"
      ? "bg-pink text-white"
      : algo.accent === "yolk"
      ? "bg-yolk text-ink"
      : "bg-ink text-white";
  return (
    <div className="flex flex-col rounded-2xl border-2 border-ink bg-white p-5 shadow-[4px_4px_0_0_#0A0A0B]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="display text-lg leading-tight">{algo.name}</h3>
        <span className={`pill shrink-0 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${tagBg}`}>
          {algo.tag}
        </span>
      </div>
      <p className="mt-2 text-sm text-ink/60">{algo.desc}</p>
      {algo.formula && (
        <pre className="mt-3 overflow-x-auto rounded-xl bg-ink p-4 text-xs leading-relaxed text-white">
{algo.formula}
        </pre>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-cloud p-3">
      <div className="display text-2xl">{value}</div>
      <div className="text-xs font-semibold text-ink/50">{label}</div>
    </div>
  );
}
