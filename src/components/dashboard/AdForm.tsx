import { useState } from "react";
import type { MediaAsset, MediaKind } from "../../types";
import type { AdRecord, Tier } from "../../db/types";
import { PlusIcon, TrashIcon } from "./icons";

export interface AdFormValues {
  productName: string;
  description: string;
  category: string;
  media: MediaAsset[];
  ctaUrl: string;
  ctaLabel: string;
  bookingDates: string[];
  location: string;
  tags: string[];
}

const STOCK = [
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
  "https://images.unsplash.com/photo-1556228720-195a672e8a03",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
  "https://images.unsplash.com/photo-1499636136210-6f4ee915583e",
  "https://images.unsplash.com/photo-1560958089-b8a1929cea89",
  "https://images.unsplash.com/photo-1503220317375-aaad61436b1b",
];

const withParams = (u: string) =>
  u.includes("?") ? u : `${u}?auto=format&fit=crop&w=1200&h=1200&q=80`;

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

export function initialValues(ad?: AdRecord): AdFormValues {
  return {
    productName: ad?.productName ?? "",
    description: ad?.description ?? "",
    category: ad?.category ?? "Food",
    media: ad?.media ?? [],
    ctaUrl: ad?.ctaUrl ?? "",
    ctaLabel: ad?.ctaLabel ?? "Visit",
    bookingDates: ad?.bookingDates ?? [],
    location: ad?.location ?? "Online",
    tags: ad?.tags ?? [],
  };
}

export default function AdForm({
  tier,
  categories,
  values,
  onChange,
  onSubmit,
  submitLabel = "Submit",
  footer,
  takenDates = [],
  maxHeroDates,
}: {
  tier: Tier;
  categories: string[];
  values: AdFormValues;
  onChange: (v: AdFormValues) => void;
  onSubmit: () => void;
  submitLabel?: string;
  footer?: React.ReactNode;
  /** Hero dates already reserved by other brands — shown greyed & unclickable. */
  takenDates?: string[];
  /** Optional cap on how many Hero days can be selected (e.g. the tier duration). */
  maxHeroDates?: number;
}) {
  const [tagInput, setTagInput] = useState("");
  const [dateError, setDateError] = useState<string>();
  const maxAssets = tier === "hero" ? 3 : 1;
  const set = (patch: Partial<AdFormValues>) => onChange({ ...values, ...patch });

  const addMedia = () => {
    if (values.media.length >= maxAssets) return;
    const src = withParams(STOCK[values.media.length % STOCK.length]);
    set({ media: [...values.media, { kind: "photo", src, alt: "Ad media" }] });
  };
  const updateMedia = (i: number, patch: Partial<MediaAsset>) =>
    set({ media: values.media.map((m, idx) => (idx === i ? { ...m, ...patch } : m)) });
  const removeMedia = (i: number) =>
    set({ media: values.media.filter((_, idx) => idx !== i) });

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !values.tags.includes(t)) set({ tags: [...values.tags, t] });
    setTagInput("");
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (tier === "hero" && values.bookingDates.length === 0) {
          setDateError("Pick at least one available date for your Hero booking.");
          return;
        }
        onSubmit();
      }}
      className="space-y-5"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <F label="Product name">
          <input className="input" required value={values.productName} onChange={(e) => set({ productName: e.target.value })} placeholder="Hyper-Green Drop" />
        </F>
        <F label="Category">
          <select className="input" value={values.category} onChange={(e) => set({ category: e.target.value })}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </F>
      </div>

      <F label="Description">
        <textarea className="input min-h-[80px] resize-none" required value={values.description} onChange={(e) => set({ description: e.target.value })} placeholder="A punchy line about your offer." />
      </F>

      <div className="grid gap-4 md:grid-cols-2">
        <F label="Destination URL (CTA redirect)">
          <input className="input" type="url" required value={values.ctaUrl} onChange={(e) => set({ ctaUrl: e.target.value })} placeholder="https://yourbrand.com" />
        </F>
        <F label="CTA button label">
          <input className="input" required value={values.ctaLabel} onChange={(e) => set({ ctaLabel: e.target.value })} placeholder="Shop now" />
        </F>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <F label="Location / Type">
          <select className="input" value={values.location} onChange={(e) => set({ location: e.target.value })}>
            {["Online", "Local", "Sale"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </F>
        {tier !== "hero" && (
          <F label="Booking start date">
            <input
              className="input"
              type="date"
              min={ymd(new Date())}
              value={values.bookingDates[0] ?? ""}
              onChange={(e) => {
                const d = e.target.value;
                set({ bookingDates: d ? [d] : [] });
              }}
            />
          </F>
        )}
      </div>

      {tier === "hero" && (
        <F label="Booking dates (Hero — one brand per day)">
          <HeroCalendar
            value={values.bookingDates}
            onChange={(dates) => {
              if (dateError) setDateError(undefined);
              set({ bookingDates: dates });
            }}
            takenDates={takenDates}
            maxDates={maxHeroDates}
          />
          {dateError && (
            <p className="mt-2 rounded-lg border-2 border-red-300 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
              {dateError}
            </p>
          )}
        </F>
      )}

      {/* media */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wide text-ink/50">
            Media ({values.media.length}/{maxAssets}) — photo, video or GIF
          </span>
          <button type="button" onClick={addMedia} disabled={values.media.length >= maxAssets} className="btn-ghost !px-3 !py-1.5 text-xs">
            <PlusIcon className="h-3.5 w-3.5" /> Add media
          </button>
        </div>
        <div className="space-y-2">
          {values.media.map((m, i) => (
            <div key={i} className="flex items-center gap-2 rounded-xl border-2 border-ink/15 p-2">
              <img src={m.src} alt="" className="h-12 w-12 rounded-lg object-cover" />
              <select className="input !py-2 !w-28" value={m.kind} onChange={(e) => updateMedia(i, { kind: e.target.value as MediaKind })}>
                <option value="photo">Photo</option>
                <option value="video">Video</option>
                <option value="gif">GIF</option>
              </select>
              <input className="input !py-2 flex-1" value={m.src} onChange={(e) => updateMedia(i, { src: e.target.value })} placeholder="Media URL" />
              <button type="button" onClick={() => removeMedia(i)} className="grid h-9 w-9 place-items-center rounded-lg border-2 border-ink text-ink hover:bg-red-500 hover:text-white hover:border-red-500">
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
          {values.media.length === 0 && (
            <p className="rounded-xl border-2 border-dashed border-ink/20 p-4 text-center text-sm text-ink/40">
              No media yet — add up to {maxAssets}.
            </p>
          )}
        </div>
      </div>

      {/* tags */}
      <F label="Tags">
        <div className="flex flex-wrap items-center gap-2">
          {values.tags.map((t) => (
            <span key={t} className="pill bg-ink text-white px-3 py-1 text-xs">
              #{t}
              <button type="button" onClick={() => set({ tags: values.tags.filter((x) => x !== t) })} className="ml-1">✕</button>
            </span>
          ))}
          <input
            className="input !w-40 !py-2"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="Add tag + Enter"
          />
        </div>
      </F>

      {footer ?? (
        <button type="submit" className="btn-primary w-full !py-3.5 text-base">
          {submitLabel}
        </button>
      )}
    </form>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/50">{label}</span>
      {children}
    </label>
  );
}

function HeroCalendar({
  value,
  onChange,
  takenDates = [],
  maxDates,
}: {
  value: string[];
  onChange: (dates: string[]) => void;
  takenDates?: string[];
  maxDates?: number;
}) {
  const now = new Date();
  const todayStr = ymd(now);
  const initial = value[0] ? new Date(`${value[0]}T00:00:00`) : now;
  const [view, setView] = useState(() => ({
    y: initial.getFullYear(),
    m: initial.getMonth(),
  }));

  const taken = new Set(takenDates);
  const selected = new Set(value);

  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
  const startWeekday = new Date(view.y, view.m, 1).getDay();
  const monthLabel = new Date(view.y, view.m, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const cells: (string | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(
      `${view.y}-${String(view.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
    );
  }

  const shift = (delta: number) =>
    setView((v) => {
      const total = v.y * 12 + v.m + delta;
      return { y: Math.floor(total / 12), m: ((total % 12) + 12) % 12 };
    });

  const canGoPrev =
    view.y > now.getFullYear() ||
    (view.y === now.getFullYear() && view.m > now.getMonth());

  const atLimit = Boolean(maxDates && value.length >= maxDates);

  const toggle = (dateStr: string) => {
    if (selected.has(dateStr)) {
      onChange(value.filter((d) => d !== dateStr));
    } else {
      if (atLimit) return;
      onChange([...value, dateStr].sort());
    }
  };

  return (
    <div className="rounded-xl border-2 border-ink/15 p-3">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={!canGoPrev}
          className="grid h-8 w-8 place-items-center rounded-lg border-2 border-ink text-lg leading-none hover:bg-cloud disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Previous month"
        >
          ‹
        </button>
        <span className="display text-sm">{monthLabel}</span>
        <button
          type="button"
          onClick={() => shift(1)}
          className="grid h-8 w-8 place-items-center rounded-lg border-2 border-ink text-lg leading-none hover:bg-cloud"
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-ink/40">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((dateStr, i) => {
          if (!dateStr) return <div key={i} />;
          const day = Number(dateStr.slice(-2));
          const isPast = dateStr < todayStr;
          const isTaken = taken.has(dateStr);
          const isSelected = selected.has(dateStr);
          const disabled = isPast || isTaken;
          const blockedByLimit = !isSelected && atLimit;
          return (
            <button
              key={i}
              type="button"
              disabled={disabled || blockedByLimit}
              onClick={() => toggle(dateStr)}
              title={
                isTaken
                  ? "Already booked by another brand"
                  : isPast
                  ? "Past date"
                  : undefined
              }
              className={[
                "h-9 rounded-lg text-sm font-semibold transition-colors",
                isSelected
                  ? "bg-pink text-white"
                  : isTaken
                  ? "cursor-not-allowed bg-ink/5 text-ink/25 line-through"
                  : isPast
                  ? "cursor-not-allowed text-ink/20"
                  : blockedByLimit
                  ? "cursor-not-allowed border-2 border-ink/10 text-ink/30"
                  : "border-2 border-ink/15 hover:border-ink hover:bg-cloud",
              ].join(" ")}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink/50">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-pink" /> Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-ink/10" /> Taken
        </span>
        {maxDates ? (
          <span className="ml-auto font-semibold">
            {value.length}/{maxDates} days
          </span>
        ) : (
          value.length > 0 && (
            <span className="ml-auto font-semibold">{value.length} selected</span>
          )
        )}
      </div>
    </div>
  );
}
