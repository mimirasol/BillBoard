import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useData } from "../../context/DataContext";
import {
  Modal,
  PageHeader,
  Panel,
  StatusBadge,
  TierBadge,
} from "../../components/dashboard/ui";
import AdForm, { initialValues, type AdFormValues } from "../../components/dashboard/AdForm";
import { priorityScore } from "../../lib/scoring";
import { fmtCurrency, fmtDate } from "../../lib/format";
import type { AdRecord, AdStatus } from "../../db/types";
import {
  SearchIcon,
  EyeIcon,
  CheckCircle,
  XCircle,
  EditIcon,
  TrashIcon,
  PauseIcon,
  PlayCircle,
  ArchiveIcon,
} from "../../components/dashboard/icons";

const todayISO = () => new Date().toISOString().slice(0, 10);

function approvedStatus(ad: AdRecord): AdStatus {
  const t = todayISO();
  if (ad.startDate > t) return "scheduled";
  if (ad.endDate < t) return "expired";
  return "active";
}

const STATUS_FILTERS: (AdStatus | "all")[] = [
  "all", "pending", "active", "scheduled", "approved", "paused", "expired", "rejected", "archived",
];

export default function AdminAds() {
  const { ads, categories, setAdStatus, updateAd, deleteAd } = useData();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<AdStatus | "all">("all");
  const [tier, setTier] = useState<string>("all");
  const [editAd, setEditAd] = useState<AdRecord | null>(null);
  const [editValues, setEditValues] = useState<AdFormValues>(initialValues());
  const [confirmDel, setConfirmDel] = useState<AdRecord | null>(null);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return ads
      .filter((a) => (filter === "all" ? true : a.status === filter))
      .filter((a) => (tier === "all" ? true : a.tier === tier))
      .filter(
        (a) =>
          !term ||
          a.productName.toLowerCase().includes(term) ||
          a.businessName.toLowerCase().includes(term) ||
          a.id.toLowerCase().includes(term)
      )
      .sort((a, b) => priorityScore(b) - priorityScore(a));
  }, [ads, q, filter, tier]);

  const openEdit = (ad: AdRecord) => {
    setEditAd(ad);
    setEditValues(initialValues(ad));
  };

  return (
    <div>
      <PageHeader title="Advertisement Management" subtitle={`${ads.length} total · ranked by priority score`} />

      <Panel
        title={
          <div className="flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-1.5">
            <SearchIcon className="h-4 w-4 text-ink/50" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search id, product or business…"
              className="w-56 bg-transparent text-sm outline-none"
            />
          </div>
        }
        action={
          <select value={tier} onChange={(e) => setTier(e.target.value)} className="input !w-auto !py-2">
            <option value="all">All tiers</option>
            <option value="hero">Hero</option>
            <option value="featured">Featured</option>
            <option value="swipe">Swipe</option>
          </select>
        }
      >
        <div className="mb-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-bold capitalize transition-colors ${
                filter === f ? "bg-ink text-white" : "bg-white hover:bg-cloud"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-sm">
            <thead>
              <tr className="border-b-2 border-ink/10 text-left text-xs uppercase tracking-wide text-ink/45">
                <Th>ID</Th><Th>Business</Th><Th>Product</Th><Th>Tier</Th><Th>Category</Th>
                <Th>Priority</Th><Th>Payment</Th><Th>Status</Th><Th>Booking</Th><Th>Expires</Th><Th>Price</Th><Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-b border-ink/5 hover:bg-cloud/60">
                  <Td className="font-mono text-xs">{a.id}</Td>
                  <Td className="font-semibold">{a.businessName}</Td>
                  <Td>{a.productName}</Td>
                  <Td><TierBadge tier={a.tier} /></Td>
                  <Td className="text-ink/60">{a.category}</Td>
                  <Td><span className="display text-base">{Math.round(priorityScore(a))}</span></Td>
                  <Td><StatusBadge status={a.paymentStatus} /></Td>
                  <Td><StatusBadge status={a.status} /></Td>
                  <Td className="text-ink/55 whitespace-nowrap">{fmtDate(a.startDate)}</Td>
                  <Td className="text-ink/55 whitespace-nowrap">{fmtDate(a.endDate)}</Td>
                  <Td className="font-bold whitespace-nowrap">{fmtCurrency(a.price)}</Td>
                  <Td>
                    <div className="flex items-center gap-1">
                      <IconBtn title="View" to={`/admin/ads/${a.id}`}><EyeIcon className="h-4 w-4" /></IconBtn>
                      {a.status === "pending" && (
                        <>
                          <IconBtn title="Approve" onClick={() => setAdStatus(a.id, approvedStatus(a))} tone="green"><CheckCircle className="h-4 w-4" /></IconBtn>
                          <IconBtn title="Reject" onClick={() => setAdStatus(a.id, "rejected")} tone="red"><XCircle className="h-4 w-4" /></IconBtn>
                        </>
                      )}
                      {(a.status === "active" || a.status === "scheduled") && (
                        <IconBtn title="Pause" onClick={() => setAdStatus(a.id, "paused")}><PauseIcon className="h-4 w-4" /></IconBtn>
                      )}
                      {a.status === "paused" && (
                        <IconBtn title="Resume" onClick={() => setAdStatus(a.id, approvedStatus(a))} tone="green"><PlayCircle className="h-4 w-4" /></IconBtn>
                      )}
                      <IconBtn title="Edit" onClick={() => openEdit(a)}><EditIcon className="h-4 w-4" /></IconBtn>
                      <IconBtn title="Archive" onClick={() => setAdStatus(a.id, "archived")}><ArchiveIcon className="h-4 w-4" /></IconBtn>
                      <IconBtn title="Delete" onClick={() => setConfirmDel(a)} tone="red"><TrashIcon className="h-4 w-4" /></IconBtn>
                    </div>
                  </Td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={12} className="py-10 text-center text-ink/50">No advertisements match.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={!!editAd} onClose={() => setEditAd(null)} title="Edit advertisement" maxW="max-w-2xl">
        {editAd && (
          <AdForm
            tier={editAd.tier}
            categories={categories.map((c) => c.name)}
            values={editValues}
            onChange={setEditValues}
            onSubmit={() => {
              updateAd(editAd.id, editValues);
              setEditAd(null);
            }}
            submitLabel="Save changes"
          />
        )}
      </Modal>

      <Modal open={!!confirmDel} onClose={() => setConfirmDel(null)} title="Delete advertisement?">
        {confirmDel && (
          <div>
            <p className="text-sm text-ink/70">
              Permanently remove <b>{confirmDel.productName}</b> ({confirmDel.id})?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirmDel(null)} className="btn-ghost">Cancel</button>
              <button onClick={() => { deleteAd(confirmDel.id); setConfirmDel(null); }} className="btn bg-red-500 text-white px-6 py-3 hover:bg-red-600">Delete</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-3 py-2 font-bold">{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-3 ${className}`}>{children}</td>;
}
function IconBtn({
  title,
  onClick,
  to,
  children,
  tone,
}: {
  title: string;
  onClick?: () => void;
  to?: string;
  children: React.ReactNode;
  tone?: "green" | "red";
}) {
  const cls = `grid h-8 w-8 place-items-center rounded-lg border-2 border-ink transition-colors ${
    tone === "green" ? "hover:bg-green-500 hover:text-white hover:border-green-500" : tone === "red" ? "hover:bg-red-500 hover:text-white hover:border-red-500" : "hover:bg-yolk"
  }`;
  if (to) return <Link to={to} title={title} className={cls}>{children}</Link>;
  return <button title={title} onClick={onClick} className={cls}>{children}</button>;
}
