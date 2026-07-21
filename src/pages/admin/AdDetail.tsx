import { Link, useParams } from "react-router-dom";
import { useData } from "../../context/DataContext";
import { Panel, StatusBadge, TierBadge } from "../../components/dashboard/ui";
import {
  ctr,
  premiumUpgrades,
  priorityScore,
  trendingScore,
  TIER_WEIGHT,
  trendingBonus,
} from "../../lib/scoring";
import { fmtCurrency, fmtDate, fmtDateTime, fmtNumber, fmtPct } from "../../lib/format";
import {
  CheckCircle,
  XCircle,
  PauseIcon,
  PlayCircle,
  ArchiveIcon,
  ArrowRight,
} from "../../components/dashboard/icons";
import type { AdStatus } from "../../db/types";

export default function AdDetail() {
  const { id } = useParams();
  const { ads, brandById, payments, setAdStatus } = useData();
  const ad = ads.find((a) => a.id === id);

  if (!ad)
    return (
      <div className="py-20 text-center">
        <div className="display text-2xl">Advertisement not found</div>
        <Link to="/admin/ads" className="btn-primary mt-6">Back to ads</Link>
      </div>
    );

  const brand = brandById(ad.brandId);
  const pay = payments.find((p) => p.adId === ad.id);
  const today = new Date().toISOString().slice(0, 10);
  const approved: AdStatus =
    ad.startDate > today ? "scheduled" : ad.endDate < today ? "expired" : "active";

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/ads" className="text-sm font-bold text-ink/50 hover:text-pink">← Advertisements</Link>
          <h1 className="display mt-1 text-3xl">{ad.productName}</h1>
          <div className="mt-2 flex items-center gap-2">
            <TierBadge tier={ad.tier} /><StatusBadge status={ad.status} /><StatusBadge status={ad.paymentStatus} />
            <span className="font-mono text-xs text-ink/40">{ad.id}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {ad.status === "pending" && (
            <>
              <button onClick={() => setAdStatus(ad.id, approved)} className="btn bg-green-500 text-white px-5 py-2.5 hover:bg-green-600"><CheckCircle className="h-4 w-4" /> Approve</button>
              <button onClick={() => setAdStatus(ad.id, "rejected")} className="btn bg-red-500 text-white px-5 py-2.5 hover:bg-red-600"><XCircle className="h-4 w-4" /> Reject</button>
            </>
          )}
          {(ad.status === "active" || ad.status === "scheduled") && (
            <button onClick={() => setAdStatus(ad.id, "paused")} className="btn-ghost"><PauseIcon className="h-4 w-4" /> Pause</button>
          )}
          {ad.status === "paused" && (
            <button onClick={() => setAdStatus(ad.id, approved)} className="btn bg-green-500 text-white px-5 py-2.5 hover:bg-green-600"><PlayCircle className="h-4 w-4" /> Resume</button>
          )}
          <button onClick={() => { setAdStatus(ad.id, "archived"); }} className="btn-ghost"><ArchiveIcon className="h-4 w-4" /> Archive</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Preview + media */}
        <div className="lg:col-span-2 space-y-6">
          <Panel title="Advertisement preview">
            <div className="overflow-hidden rounded-2xl border-2 border-ink">
              <div className="relative h-64">
                {ad.media[0]?.kind === "video" ? (
                  <video src={ad.media[0].videoSrc} poster={ad.media[0].src} className="h-full w-full object-cover" muted loop autoPlay playsInline />
                ) : (
                  <img src={ad.media[0]?.src} alt="" className="h-full w-full object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="display text-2xl">{ad.productName}</div>
                  <p className="text-sm text-white/80">{ad.description}</p>
                </div>
              </div>
            </div>
          </Panel>

          <Panel title={`Uploaded media (${ad.media.length})`}>
            <div className="grid grid-cols-3 gap-3">
              {ad.media.map((m, i) => (
                <div key={i} className="relative overflow-hidden rounded-xl border-2 border-ink">
                  <img src={m.src} alt={m.alt} className="h-28 w-full object-cover" />
                  <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-bold uppercase text-white">{m.kind}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Description & destination">
            <p className="text-sm text-ink/70">{ad.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {ad.tags.map((t) => <span key={t} className="pill bg-cloud px-3 py-1 text-xs">#{t}</span>)}
            </div>
            <a href={ad.ctaUrl} target="_blank" rel="noreferrer" className="btn-dark mt-4">
              {ad.ctaLabel}: {ad.ctaUrl} <ArrowRight className="h-4 w-4" />
            </a>
          </Panel>
        </div>

        {/* Sidebar info */}
        <div className="space-y-6">
          <Panel title="Business information">
            {brand ? (
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <img src={brand.logo} alt="" className="h-12 w-12 rounded-xl border-2 border-ink" />
                  <div>
                    <div className="font-bold">{brand.businessName}</div>
                    <StatusBadge status={brand.verificationStatus} />
                  </div>
                </div>
                <Info label="Owner" value={brand.ownerName} />
                <Info label="Email" value={brand.email} />
                <Info label="Phone" value={brand.contactNumber} />
                <Info label="Address" value={brand.address} />
                <Link to="/admin/advertisers" className="text-sm font-bold text-pink hover:underline">View advertiser →</Link>
              </div>
            ) : <p className="text-sm text-ink/50">Unknown business.</p>}
          </Panel>

          <Panel title="Booking dates">
            <Info label="Start" value={fmtDate(ad.startDate)} />
            <Info label="End" value={fmtDate(ad.endDate)} />
            <Info label="Location" value={ad.location} />
            {ad.bookingDates.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ad.bookingDates.map((d) => <span key={d} className="pill bg-yolk text-ink px-2.5 py-0.5 text-xs">{fmtDate(d)}</span>)}
              </div>
            )}
          </Panel>

          <Panel title="Payment details">
            {pay ? (
              <div className="space-y-2 text-sm">
                <Info label="Payment ID" value={pay.id} />
                <Info label="Reference" value={pay.referenceNumber} />
                <Info label="Receipt" value={pay.receiptNumber} />
                <Info label="Method" value={pay.method} />
                <Info label="Amount" value={fmtCurrency(pay.amount)} />
                <Info label="Date" value={fmtDateTime(pay.date)} />
                <StatusBadge status={pay.status} />
              </div>
            ) : <p className="text-sm text-ink/50">No payment on record.</p>}
          </Panel>

          <Panel title="Ranking information">
            <div className="space-y-2 text-sm">
              <Info label="Priority score" value={String(Math.round(priorityScore(ad)))} />
              <Info label="Trending score" value={String(Math.round(trendingScore(ad)))} />
              <div className="rounded-xl bg-cloud p-3 text-xs leading-relaxed text-ink/60">
                <div>Tier weight × 100 = <b>{TIER_WEIGHT[ad.tier] * 100}</b></div>
                <div>Premium × 30 = <b>{premiumUpgrades(ad) * 30}</b></div>
                <div>Bookmarks × 2 = <b>{ad.bookmarks * 2}</b></div>
                <div>CTR × 10 = <b>{(ctr(ad) * 10).toFixed(0)}</b></div>
                <div>Trending bonus = <b>{trendingBonus(ad)}</b></div>
              </div>
              <Info label="Impressions" value={fmtNumber(ad.impressions)} />
              <Info label="Clicks" value={fmtNumber(ad.clicks)} />
              <Info label="CTR" value={fmtPct(ctr(ad))} />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-xs font-bold uppercase tracking-wide text-ink/40">{label}</span>
      <span className="text-right font-semibold break-all">{value}</span>
    </div>
  );
}
