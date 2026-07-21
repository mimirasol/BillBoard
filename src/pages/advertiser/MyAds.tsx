import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import {
  EmptyState,
  Modal,
  PageHeader,
  StatusBadge,
  TierBadge,
} from "../../components/dashboard/ui";
import AdForm, { initialValues, type AdFormValues } from "../../components/dashboard/AdForm";
import { priorityScore, ctr } from "../../lib/scoring";
import { fmtCompact, fmtCurrency, fmtDate } from "../../lib/format";
import type { AdRecord, AdStatus } from "../../db/types";
import { newPaymentId, newReceipt, newReference } from "../../lib/ids";
import {
  CopyIcon,
  EditIcon,
  EyeIcon,
  PlusIcon,
  RefreshIcon,
  TrashIcon,
} from "../../components/dashboard/icons";

const FILTERS: (AdStatus | "all")[] = [
  "all",
  "active",
  "scheduled",
  "pending",
  "approved",
  "paused",
  "expired",
  "rejected",
];

export default function MyAds() {
  const { brand } = useAuth();
  const {
    adsByBrand,
    categories,
    deleteAd,
    duplicateAd,
    updateAd,
    addPayment,
    ads: allAds,
    heroSchedule,
    syncHeroBookings,
  } = useData();
  const [filter, setFilter] = useState<AdStatus | "all">("all");
  const [viewAd, setViewAd] = useState<AdRecord | null>(null);
  const [editAd, setEditAd] = useState<AdRecord | null>(null);
  const [editValues, setEditValues] = useState<AdFormValues>(initialValues());
  const [confirmDel, setConfirmDel] = useState<AdRecord | null>(null);

  const ads = brand ? adsByBrand(brand.id) : [];
  const visible = useMemo(
    () => (filter === "all" ? ads : ads.filter((a) => a.status === filter)),
    [ads, filter]
  );

  if (!brand) return null;

  const openEdit = (ad: AdRecord) => {
    setEditAd(ad);
    setEditValues(initialValues(ad));
  };

  // Hero dates reserved by *other* ads/schedule — greyed out in the edit calendar.
  const takenHeroDates = useMemo(() => {
    if (!editAd || editAd.tier !== "hero") return [];
    const s = new Set<string>();
    heroSchedule.forEach((h) => {
      if (h.adId !== editAd.id) s.add(h.date);
    });
    allAds
      .filter((a) => a.tier === "hero" && a.id !== editAd.id)
      .forEach((a) => a.bookingDates?.forEach((d) => s.add(d)));
    return [...s];
  }, [editAd, allAds, heroSchedule]);

  const saveEdit = () => {
    if (!editAd) return;
    updateAd(editAd.id, {
      ...editValues,
      status: editAd.status === "rejected" ? "pending" : editAd.status,
    });
    if (editAd.tier === "hero") {
      syncHeroBookings(editAd.id, [...editValues.bookingDates].sort(), {
        brandId: editAd.brandId,
        businessName: editAd.businessName,
        productName: editValues.productName || editAd.productName,
      });
    }
    setEditAd(null);
  };

  const renew = (ad: AdRecord) => {
    const today = new Date();
    const end = new Date();
    end.setDate(today.getDate() + (ad.tier === "hero" ? 3 : 14));
    updateAd(ad.id, {
      startDate: today.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
      status: "pending",
      paymentStatus: "paid",
    });
    addPayment({
      id: newPaymentId(),
      referenceNumber: newReference(),
      receiptNumber: newReceipt(),
      brandId: ad.brandId,
      businessName: ad.businessName,
      adId: ad.id,
      adName: ad.productName,
      tier: ad.tier,
      amount: ad.price,
      status: "paid",
      method: "GCash",
      date: new Date().toISOString(),
    });
  };

  return (
    <div>
      <PageHeader
        title="My Advertisements"
        subtitle="View, edit, duplicate, renew or remove your campaigns."
        action={
          <Link to="/advertiser/dashboard/create" className="btn-primary">
            <PlusIcon className="h-4 w-4" /> Create ad
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border-2 border-ink px-3.5 py-1.5 text-sm font-semibold capitalize transition-colors ${
              filter === f ? "bg-ink text-white" : "bg-white hover:bg-cloud"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No advertisements here"
          subtitle="Create your first campaign to get on the billboard."
          action={
            <Link to="/advertiser/dashboard/create" className="btn-primary">
              <PlusIcon className="h-4 w-4" /> Create advertisement
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((ad) => (
            <div key={ad.id} className="flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-white shadow-[4px_4px_0_0_#0A0A0B]">
              <div className="relative h-40">
                <img src={ad.media[0]?.src} alt="" className="h-full w-full object-cover" />
                <div className="absolute left-3 top-3"><TierBadge tier={ad.tier} /></div>
                <div className="absolute right-3 top-3"><StatusBadge status={ad.status} /></div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center gap-2 text-xs text-ink/50">
                  {ad.category} · {ad.location}
                </div>
                <h3 className="display mt-1 text-lg leading-tight">{ad.productName}</h3>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
                  <Metric label="Clicks" value={fmtCompact(ad.clicks)} />
                  <Metric label="Saves" value={fmtCompact(ad.bookmarks)} />
                  <Metric label="Priority" value={String(Math.round(priorityScore(ad)))} />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-ink/50">
                  <span>{fmtCurrency(ad.price)}</span>
                  <span>{ctr(ad).toFixed(1)}% CTR</span>
                </div>

                <div className="mt-auto grid grid-cols-5 gap-1.5 pt-4">
                  <Act title="View" onClick={() => setViewAd(ad)}><EyeIcon className="h-4 w-4" /></Act>
                  <Act title="Edit" onClick={() => openEdit(ad)}><EditIcon className="h-4 w-4" /></Act>
                  <Act title="Duplicate" onClick={() => duplicateAd(ad.id)}><CopyIcon className="h-4 w-4" /></Act>
                  <Act title="Renew" onClick={() => renew(ad)}><RefreshIcon className="h-4 w-4" /></Act>
                  <Act title="Delete" danger onClick={() => setConfirmDel(ad)}><TrashIcon className="h-4 w-4" /></Act>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View modal */}
      <Modal open={!!viewAd} onClose={() => setViewAd(null)} title={viewAd?.productName} maxW="max-w-2xl">
        {viewAd && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {viewAd.media.map((m, i) => (
                <img key={i} src={m.src} alt="" className="h-28 w-full rounded-xl border-2 border-ink object-cover" />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <TierBadge tier={viewAd.tier} />
              <StatusBadge status={viewAd.status} />
              <StatusBadge status={viewAd.paymentStatus} />
            </div>
            <p className="text-sm text-ink/70">{viewAd.description}</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Category" value={viewAd.category} />
              <Info label="Location" value={viewAd.location} />
              <Info label="Destination" value={viewAd.ctaUrl} />
              <Info label="CTA" value={viewAd.ctaLabel} />
              <Info label="Runs" value={`${fmtDate(viewAd.startDate)} → ${fmtDate(viewAd.endDate)}`} />
              <Info label="Priority score" value={String(Math.round(priorityScore(viewAd)))} />
            </div>
            <a href={viewAd.ctaUrl} target="_blank" rel="noreferrer" className="btn-dark w-full">
              Open destination
            </a>
          </div>
        )}
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editAd} onClose={() => setEditAd(null)} title="Edit advertisement" maxW="max-w-2xl">
        {editAd && (
          <AdForm
            tier={editAd.tier}
            categories={categories.map((c) => c.name)}
            values={editValues}
            onChange={setEditValues}
            onSubmit={saveEdit}
            submitLabel="Save changes"
            takenDates={takenHeroDates}
          />
        )}
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!confirmDel} onClose={() => setConfirmDel(null)} title="Delete advertisement?">
        {confirmDel && (
          <div>
            <p className="text-sm text-ink/70">
              This will permanently remove <b>{confirmDel.productName}</b>. This can't be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirmDel(null)} className="btn-ghost">Cancel</button>
              <button
                onClick={() => {
                  deleteAd(confirmDel.id);
                  setConfirmDel(null);
                }}
                className="btn bg-red-500 text-white px-6 py-3 hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-cloud py-1.5">
      <div className="display text-base leading-none">{value}</div>
      <div className="text-[10px] font-semibold uppercase text-ink/45">{label}</div>
    </div>
  );
}
function Act({ title, onClick, children, danger }: { title: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`grid h-9 place-items-center rounded-lg border-2 border-ink transition-colors ${
        danger ? "hover:bg-red-500 hover:text-white hover:border-red-500" : "hover:bg-yolk"
      }`}
    >
      {children}
    </button>
  );
}
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-wide text-ink/40">{label}</div>
      <div className="truncate font-semibold">{value}</div>
    </div>
  );
}
