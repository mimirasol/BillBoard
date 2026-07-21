import { useState } from "react";
import { Link } from "react-router-dom";
import { useData } from "../../context/DataContext";
import { Modal, PageHeader, Panel, StatusBadge, TierBadge } from "../../components/dashboard/ui";
import { fmtCurrency, fmtDate } from "../../lib/format";
import { sumRevenue } from "../../lib/stats";
import type { BrandRecord } from "../../db/types";
import { CheckCircle, XCircle, EyeIcon } from "../../components/dashboard/icons";

export default function Advertisers() {
  const { brands, adsByBrand, paymentsByBrand, setVerification } = useData();
  const [view, setView] = useState<BrandRecord | null>(null);

  return (
    <div>
      <PageHeader title="Advertiser Management" subtitle={`${brands.length} registered businesses`} />

      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b-2 border-ink/10 text-left text-xs uppercase tracking-wide text-ink/45">
                <Th>Business</Th><Th>Owner</Th><Th>Email</Th><Th>Phone</Th><Th>Verification</Th><Th>Ads</Th><Th>Revenue</Th><Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {brands.map((b) => {
                const ads = adsByBrand(b.id);
                const revenue = sumRevenue(paymentsByBrand(b.id));
                return (
                  <tr key={b.id} className="border-b border-ink/5 hover:bg-cloud/60">
                    <Td>
                      <div className="flex items-center gap-2">
                        <img src={b.logo} alt="" className="h-9 w-9 rounded-lg border-2 border-ink" />
                        <span className="font-bold">{b.businessName}</span>
                      </div>
                    </Td>
                    <Td>{b.ownerName}</Td>
                    <Td className="text-ink/60">{b.email}</Td>
                    <Td className="text-ink/60">{b.contactNumber}</Td>
                    <Td><StatusBadge status={b.verificationStatus} /></Td>
                    <Td className="font-bold">{ads.length}</Td>
                    <Td className="font-bold">{fmtCurrency(revenue)}</Td>
                    <Td>
                      <div className="flex items-center gap-1">
                        <IconBtn title="View" onClick={() => setView(b)}><EyeIcon className="h-4 w-4" /></IconBtn>
                        {b.verificationStatus !== "approved" && (
                          <IconBtn title="Approve" tone="green" onClick={() => setVerification(b.id, "approved")}><CheckCircle className="h-4 w-4" /></IconBtn>
                        )}
                        {b.verificationStatus === "pending" && (
                          <IconBtn title="Reject" tone="red" onClick={() => setVerification(b.id, "rejected")}><XCircle className="h-4 w-4" /></IconBtn>
                        )}
                        {b.verificationStatus !== "suspended" ? (
                          <button onClick={() => setVerification(b.id, "suspended")} className="rounded-lg border-2 border-ink px-2 py-1 text-xs font-bold hover:bg-red-500 hover:text-white hover:border-red-500">Suspend</button>
                        ) : (
                          <button onClick={() => setVerification(b.id, "approved")} className="rounded-lg border-2 border-ink px-2 py-1 text-xs font-bold hover:bg-green-500 hover:text-white hover:border-green-500">Reactivate</button>
                        )}
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={!!view} onClose={() => setView(null)} title={view?.businessName} maxW="max-w-3xl">
        {view && <AdvertiserDetail brand={view} />}
      </Modal>
    </div>
  );
}

function AdvertiserDetail({ brand }: { brand: BrandRecord }) {
  const { adsByBrand, paymentsByBrand } = useData();
  const ads = adsByBrand(brand.id);
  const payments = [...paymentsByBrand(brand.id)].sort((a, b) => b.date.localeCompare(a.date));
  const [tab, setTab] = useState<"ads" | "payments">("ads");

  return (
    <div>
      <div className="flex items-center gap-4">
        <img src={brand.logo} alt="" className="h-16 w-16 rounded-2xl border-2 border-ink" />
        <div>
          <div className="display text-xl">{brand.businessName}</div>
          <div className="text-sm text-ink/55">{brand.ownerName} · {brand.email}</div>
          <div className="mt-1"><StatusBadge status={brand.verificationStatus} /></div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Kpi label="Phone" value={brand.contactNumber} />
        <Kpi label="Reg. no." value={brand.registrationNumber || "—"} />
        <Kpi label="Total ads" value={String(ads.length)} />
        <Kpi label="Revenue" value={fmtCurrency(payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0))} />
      </div>

      <div className="mt-5 inline-flex rounded-full border-2 border-ink p-1">
        {(["ads", "payments"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm font-bold capitalize ${tab === t ? "bg-ink text-white" : ""}`}>
            {t === "ads" ? "Advertisements" : "Payment history"}
          </button>
        ))}
      </div>

      <div className="mt-4 max-h-72 overflow-y-auto">
        {tab === "ads" ? (
          <div className="space-y-2">
            {ads.map((a) => (
              <Link key={a.id} to={`/admin/ads/${a.id}`} className="flex items-center gap-3 rounded-xl border-2 border-ink/10 p-2 hover:bg-cloud">
                <img src={a.media[0]?.src} alt="" className="h-10 w-10 rounded-lg object-cover" />
                <span className="flex-1 font-semibold">{a.productName}</span>
                <TierBadge tier={a.tier} />
                <StatusBadge status={a.status} />
              </Link>
            ))}
            {ads.length === 0 && <p className="text-sm text-ink/50">No advertisements.</p>}
          </div>
        ) : (
          <div className="space-y-2">
            {payments.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl border-2 border-ink/10 p-2 text-sm">
                <span className="font-mono text-xs">{p.receiptNumber}</span>
                <span className="flex-1">{p.adName}</span>
                <span className="font-bold">{fmtCurrency(p.amount)}</span>
                <StatusBadge status={p.status} />
                <span className="text-ink/50">{fmtDate(p.date)}</span>
              </div>
            ))}
            {payments.length === 0 && <p className="text-sm text-ink/50">No payments.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-3 py-2 font-bold">{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-3 ${className}`}>{children}</td>;
}
function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-cloud p-3">
      <div className="text-[10px] font-bold uppercase tracking-wide text-ink/40">{label}</div>
      <div className="font-bold truncate">{value}</div>
    </div>
  );
}
function IconBtn({ title, onClick, children, tone }: { title: string; onClick: () => void; children: React.ReactNode; tone?: "green" | "red" }) {
  return (
    <button title={title} onClick={onClick} className={`grid h-8 w-8 place-items-center rounded-lg border-2 border-ink transition-colors ${tone === "green" ? "hover:bg-green-500 hover:text-white hover:border-green-500" : tone === "red" ? "hover:bg-red-500 hover:text-white hover:border-red-500" : "hover:bg-yolk"}`}>
      {children}
    </button>
  );
}
