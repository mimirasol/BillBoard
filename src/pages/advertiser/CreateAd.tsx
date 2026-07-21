import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { PageHeader } from "../../components/dashboard/ui";
import AdForm, { initialValues, type AdFormValues } from "../../components/dashboard/AdForm";
import type { AdRecord, Premium, Tier } from "../../db/types";
import { fmtCurrency } from "../../lib/format";
import { newAdId, newPaymentId, newReceipt, newReference } from "../../lib/ids";
import { BoltIcon, CheckIcon, SwipeIcon } from "../../components/icons";
import { ArrowRight, CardIcon, CheckCircle } from "../../components/dashboard/icons";

interface Plan {
  id: Tier;
  name: string;
  tag: string;
  base: number;
  duration: number;
  blurb: string;
  perks: string[];
  best?: boolean;
}

const PLANS: Plan[] = [
  { id: "swipe", name: "Swipe", tag: "TIER 3", base: 300, duration: 30, blurb: "Dating-app style discovery feed.", perks: ["30-day rotation", "Category & location targeting", "Trending boost from saves"] },
  { id: "featured", name: "Featured", tag: "TIER 2", base: 1800, duration: 14, blurb: "Prime spot in the main scroll.", perks: ["Up to 14-day host", "Optional big-banner / highlight", "Media expand + Visit button"], best: true },
  { id: "hero", name: "Hero", tag: "TIER 1", base: 4800, duration: 3, blurb: "Full-width top-of-page takeover.", perks: ["Booked by the day", "Bypasses the feed algorithm", "3-asset autoplay carousel"] },
];

const UPGRADE = { bigBanner: 600, highlighted: 400 };

export default function CreateAd() {
  const { brand } = useAuth();
  const { categories, ads, heroSchedule, addAd, addPayment, syncHeroBookings } = useData();

  // Dates already reserved by any Hero ad or the admin schedule — shown greyed.
  const takenHeroDates = useMemo(() => {
    const s = new Set<string>();
    heroSchedule.forEach((h) => s.add(h.date));
    ads
      .filter((a) => a.tier === "hero")
      .forEach((a) => a.bookingDates?.forEach((d) => s.add(d)));
    return [...s];
  }, [ads, heroSchedule]);

  const [step, setStep] = useState(0);
  const [tier, setTier] = useState<Tier>("featured");
  const [premium, setPremium] = useState<Premium>({ bigBanner: false, highlighted: false });
  const [method, setMethod] = useState("GCash");
  const [values, setValues] = useState<AdFormValues>(initialValues());
  const [createdId, setCreatedId] = useState<string>();

  if (!brand) return null;
  const plan = PLANS.find((p) => p.id === tier)!;
  const heroPremium: Premium = tier === "hero" ? { bigBanner: true, highlighted: true } : premium;
  const amount =
    plan.base +
    (tier === "featured"
      ? (premium.bigBanner ? UPGRADE.bigBanner : 0) + (premium.highlighted ? UPGRADE.highlighted : 0)
      : 0);

  const submit = () => {
    const id = newAdId();
    const today = new Date().toISOString().slice(0, 10);

    let startDate: string;
    let endDate: string;
    let bookingDates = values.bookingDates;

    if (tier === "hero") {
      const sorted = [...values.bookingDates].sort();
      startDate = sorted[0] ?? today;
      endDate = sorted[sorted.length - 1] ?? startDate;
      bookingDates = sorted;
    } else {
      startDate = values.bookingDates[0] || today;
      const end = new Date(startDate);
      end.setDate(end.getDate() + plan.duration);
      endDate = end.toISOString().slice(0, 10);
    }

    const ad: AdRecord = {
      id,
      brandId: brand.id,
      businessName: brand.businessName,
      productName: values.productName,
      description: values.description,
      category: values.category,
      tier,
      media: values.media,
      ctaUrl: values.ctaUrl,
      ctaLabel: values.ctaLabel,
      price: amount,
      premium: heroPremium,
      bookingDates,
      startDate,
      endDate,
      location: values.location,
      tags: values.tags,
      paymentStatus: "paid",
      status: "pending",
      clicks: 0,
      impressions: 0,
      bookmarks: 0,
      createdAt: new Date().toISOString(),
    };
    addAd(ad);

    // Reserve each booked day so the slot can't be double-booked (one Hero/day).
    if (tier === "hero") {
      syncHeroBookings(id, bookingDates, {
        brandId: brand.id,
        businessName: brand.businessName,
        productName: values.productName,
      });
    }
    addPayment({
      id: newPaymentId(),
      referenceNumber: newReference(),
      receiptNumber: newReceipt(),
      brandId: brand.id,
      businessName: brand.businessName,
      adId: id,
      adName: values.productName,
      tier,
      amount,
      status: "paid",
      method,
      date: new Date().toISOString(),
    });
    setCreatedId(id);
    setStep(3);
  };

  const steps = ["Tier & pricing", "Payment", "Ad details"];

  return (
    <div>
      <PageHeader title="Create Advertisement" subtitle="Select a tier, pay, then submit your ad for approval." />

      {step < 3 && (
        <div className="mb-8 flex max-w-xl items-center">
          {steps.map((s, i) => (
            <div key={s} className="flex flex-1 items-center last:flex-none">
              <div className="flex items-center gap-2">
                <span className={`grid h-8 w-8 place-items-center rounded-full border-2 border-ink text-sm font-bold ${i <= step ? "bg-pink text-white" : "bg-white"}`}>
                  {i < step ? <CheckIcon className="h-4 w-4" /> : i + 1}
                </span>
                <span className={`hidden sm:block text-sm font-semibold ${i <= step ? "text-ink" : "text-ink/40"}`}>{s}</span>
              </div>
              {i < steps.length - 1 && <span className={`mx-2 h-0.5 flex-1 ${i < step ? "bg-pink" : "bg-ink/15"}`} />}
            </div>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* STEP 0 — TIER */}
        {step === 0 && (
          <Wrap key="tier">
            <div className="grid gap-5 lg:grid-cols-3">
              {PLANS.map((p) => {
                const sel = tier === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setTier(p.id)}
                    className={`relative flex flex-col rounded-2xl border-2 border-ink bg-white p-6 text-left transition-all ${sel ? "shadow-[6px_6px_0_0_#FF2E93] -translate-y-1" : "shadow-[4px_4px_0_0_#0A0A0B]"}`}
                  >
                    {p.best && <span className="absolute -top-3 right-5 pill bg-yolk text-ink text-xs">POPULAR</span>}
                    <span className={`pill text-xs ${p.id === "hero" ? "bg-yolk text-ink" : p.id === "featured" ? "bg-pink text-white" : "bg-ink text-white"}`}>
                      {p.id === "hero" ? <BoltIcon className="h-3.5 w-3.5" /> : p.id === "swipe" ? <SwipeIcon className="h-3.5 w-3.5" /> : <CardIcon className="h-3.5 w-3.5" />} {p.tag}
                    </span>
                    <h3 className="display mt-4 text-3xl">{p.name}</h3>
                    <div className="mt-1 display text-3xl">{fmtCurrency(p.base)}</div>
                    <div className="text-sm font-semibold text-pink">{p.duration}-day host</div>
                    <p className="mt-2 text-sm text-ink/55">{p.blurb}</p>
                    <ul className="mt-4 space-y-2 text-sm">
                      {p.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink text-white"><CheckIcon className="h-2.5 w-2.5" /></span>
                          {perk}
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            {tier === "featured" && (
              <div className="mt-6 rounded-2xl border-2 border-ink bg-white p-5">
                <div className="text-sm font-bold uppercase tracking-wide text-ink/50">Premium upgrades</div>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Upgrade label={`Big banner (+${fmtCurrency(UPGRADE.bigBanner)})`} on={premium.bigBanner} onClick={() => setPremium((p) => ({ ...p, bigBanner: !p.bigBanner }))} />
                  <Upgrade label={`Highlighted border (+${fmtCurrency(UPGRADE.highlighted)})`} on={premium.highlighted} onClick={() => setPremium((p) => ({ ...p, highlighted: !p.highlighted }))} />
                </div>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between rounded-2xl border-2 border-ink bg-ink p-5 text-white">
              <div>
                <div className="text-sm text-white/60">Total due</div>
                <div className="display text-3xl text-yolk">{fmtCurrency(amount)}</div>
              </div>
              <button onClick={() => setStep(1)} className="btn-primary">Proceed to payment <ArrowRight className="h-4 w-4" /></button>
            </div>
          </Wrap>
        )}

        {/* STEP 1 — PAYMENT (mock) */}
        {step === 1 && (
          <Wrap key="pay">
            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              <div className="rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_0_#0A0A0B]">
                <div className="flex items-center gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-pink text-white"><CardIcon className="h-5 w-5" /></span>
                  <div>
                    <h2 className="display text-xl leading-none">Mock Payment</h2>
                    <p className="text-xs text-ink/50">Demo checkout — no real charge.</p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {["GCash", "Card"].map((m) => (
                    <button key={m} onClick={() => setMethod(m)} className={`rounded-xl border-2 border-ink px-4 py-3 text-sm font-bold transition-colors ${method === m ? "bg-yolk" : "bg-white hover:bg-cloud"}`}>
                      {m.split(" ")[0]}
                    </button>
                  ))}
                </div>

                <div className="mt-5 space-y-4">
                  <L label="Name on account"><input className="input" defaultValue={brand.ownerName} /></L>
                  {method.startsWith("Card") ? (
                    <>
                      <L label="Card number"><input className="input" placeholder="4343 4343 4343 4345" defaultValue="4343 4343 4343 4345" /></L>
                      <div className="grid grid-cols-2 gap-3">
                        <L label="Expiry"><input className="input" placeholder="12 / 28" defaultValue="12 / 28" /></L>
                        <L label="CVC"><input className="input" placeholder="123" defaultValue="123" /></L>
                      </div>
                    </>
                  ) : (
                    <L label="GCash mobile number"><input className="input" placeholder="+63 917 000 0000" defaultValue={brand.contactNumber} /></L>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <button onClick={() => setStep(0)} className="btn-ghost">Back</button>
                  <button onClick={() => setStep(2)} className="btn-primary">Pay {fmtCurrency(amount)} <ArrowRight className="h-4 w-4" /></button>
                </div>
              </div>

              <aside className="rounded-2xl border-2 border-ink bg-ink p-6 text-white shadow-[4px_4px_0_0_#FFE500]">
                <h3 className="display text-lg">Order summary</h3>
                <Row label={`${plan.name} placement`} value={plan.tag} />
                <Row label="Base price" value={fmtCurrency(plan.base)} />
                {tier === "featured" && premium.bigBanner && <Row label="Big banner" value={fmtCurrency(UPGRADE.bigBanner)} />}
                {tier === "featured" && premium.highlighted && <Row label="Highlight" value={fmtCurrency(UPGRADE.highlighted)} />}
                <Row label="Hosting" value={`${plan.duration} days`} />
                <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-4">
                  <span className="display">Total</span>
                  <span className="display text-2xl text-yolk">{fmtCurrency(amount)}</span>
                </div>
              </aside>
            </div>
          </Wrap>
        )}

        {/* STEP 2 — FORM */}
        {step === 2 && (
          <Wrap key="form">
            <div className="rounded-2xl border-2 border-ink bg-white p-6 shadow-[4px_4px_0_0_#0A0A0B]">
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-green-100 px-4 py-2.5 text-sm font-semibold text-green-700">
                <CheckCircle className="h-5 w-5" /> Payment complete — {fmtCurrency(amount)} via {method}. Now build your ad.
              </div>
              <AdForm
                tier={tier}
                categories={categories.map((c) => c.name)}
                values={values}
                onChange={setValues}
                onSubmit={submit}
                takenDates={takenHeroDates}
                maxHeroDates={plan.duration}
                footer={
                  <div className="flex items-center justify-between">
                    <button type="button" onClick={() => setStep(1)} className="btn-ghost">Back</button>
                    <button type="submit" className="btn-primary">Submit for approval <ArrowRight className="h-4 w-4" /></button>
                  </div>
                }
              />
            </div>
          </Wrap>
        )}

        {/* STEP 3 — SUCCESS */}
        {step === 3 && (
          <Wrap key="done">
            <div className="mx-auto max-w-lg rounded-2xl border-2 border-ink bg-white p-10 text-center shadow-[6px_6px_0_0_#0A0A0B]">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-yolk text-ink">
                <CheckIcon className="h-10 w-10" />
              </motion.div>
              <h2 className="display mt-6 text-3xl">Submitted!</h2>
              <p className="mt-2 text-ink/60">
                Your <b>{plan.name}</b> ad is <b>Pending Approval</b>. Payment is marked <b>Paid</b>.
                It goes live once an admin approves it.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link to="/advertiser/dashboard/ads" className="btn-primary">View my ads</Link>
                <button onClick={() => { setStep(0); setValues(initialValues()); setCreatedId(undefined); }} className="btn-ghost">Create another</button>
              </div>
              {createdId && <p className="mt-4 text-xs text-ink/40">Ad ID: {createdId}</p>}
            </div>
          </Wrap>
        )}
      </AnimatePresence>
    </div>
  );
}

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
      {children}
    </motion.div>
  );
}
function Upgrade({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`rounded-xl border-2 border-ink px-4 py-2.5 text-sm font-semibold transition-colors ${on ? "bg-pink text-white" : "bg-white hover:bg-cloud"}`}>
      {on ? "✓ " : "+ "}{label}
    </button>
  );
}
function L({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-ink/50">{label}</span>
      {children}
    </label>
  );
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-3 flex items-center justify-between text-sm text-white/70">
      <span>{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}
