import { useMemo, useState } from "react";
import { useData } from "../../context/DataContext";
import { PageHeader, Panel, StatCard, StatusBadge, TierBadge } from "../../components/dashboard/ui";
import { fmtCurrency, fmtDateTime } from "../../lib/format";
import type { PaymentStatus } from "../../db/types";

const FILTERS: (PaymentStatus | "all")[] = ["all", "paid", "pending", "failed", "refunded"];

export default function AdminPayments() {
  const { payments } = useData();
  const [filter, setFilter] = useState<PaymentStatus | "all">("all");

  const rows = useMemo(
    () =>
      [...payments]
        .filter((p) => (filter === "all" ? true : p.status === filter))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [payments, filter]
  );

  const sum = (s: PaymentStatus) =>
    payments.filter((p) => p.status === s).reduce((t, p) => t + p.amount, 0);

  return (
    <div>
      <PageHeader title="Payments" subtitle="All mock payment transactions across the platform." />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Paid" value={fmtCurrency(sum("paid"))} sub={`${payments.filter((p) => p.status === "paid").length} txns`} accent="green" />
        <StatCard label="Pending" value={fmtCurrency(sum("pending"))} accent="yolk" />
        <StatCard label="Failed" value={fmtCurrency(sum("failed"))} accent="ink" />
        <StatCard label="Refunded" value={fmtCurrency(sum("refunded"))} accent="pink" />
      </div>

      <Panel>
        <div className="mb-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold capitalize transition-colors ${
                filter === f ? "bg-pink text-white" : "bg-white hover:bg-cloud"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b-2 border-ink/10 text-left text-xs uppercase tracking-wide text-ink/45">
                <Th>Payment ID</Th><Th>Reference</Th><Th>Receipt</Th><Th>Business</Th><Th>Advertisement</Th><Th>Tier</Th><Th>Amount</Th><Th>Method</Th><Th>Status</Th><Th>Date</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b border-ink/5 hover:bg-cloud/60">
                  <Td className="font-mono text-xs">{p.id}</Td>
                  <Td className="font-mono text-xs">{p.referenceNumber}</Td>
                  <Td className="font-mono text-xs">{p.receiptNumber}</Td>
                  <Td className="font-semibold">{p.businessName}</Td>
                  <Td>{p.adName}</Td>
                  <Td><TierBadge tier={p.tier} /></Td>
                  <Td className="font-bold">{fmtCurrency(p.amount)}</Td>
                  <Td className="text-ink/60">{p.method}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td className="text-ink/55 whitespace-nowrap">{fmtDateTime(p.date)}</Td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={10} className="py-10 text-center text-ink/50">No payments.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-3 py-2 font-bold">{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-3 ${className}`}>{children}</td>;
}
