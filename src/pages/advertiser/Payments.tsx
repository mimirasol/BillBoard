import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { EmptyState, PageHeader, Panel, StatCard, StatusBadge, TierBadge } from "../../components/dashboard/ui";
import { fmtCurrency, fmtDateTime } from "../../lib/format";
import { MoneyIcon, CardIcon } from "../../components/dashboard/icons";

export default function Payments() {
  const { brand } = useAuth();
  const { paymentsByBrand } = useData();
  if (!brand) return null;
  const payments = [...paymentsByBrand(brand.id)].sort((a, b) => b.date.localeCompare(a.date));
  const paid = payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);

  return (
    <div>
      <PageHeader title="Payment History" subtitle="Every completed and pending mock transaction." />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total paid" value={fmtCurrency(paid)} icon={<MoneyIcon className="h-5 w-5" />} accent="pink" />
        <StatCard label="Transactions" value={payments.length} icon={<CardIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Refunded" value={payments.filter((p) => p.status === "refunded").length} accent="ink" />
      </div>

      <Panel title="Transactions">
        {payments.length === 0 ? (
          <EmptyState title="No payments yet" subtitle="Payments appear here after you launch a campaign." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b-2 border-ink/10 text-left text-xs uppercase tracking-wide text-ink/45">
                  <Th>Payment ID</Th><Th>Reference</Th><Th>Receipt</Th><Th>Advertisement</Th><Th>Tier</Th><Th>Amount</Th><Th>Status</Th><Th>Date</Th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-ink/5 hover:bg-cloud/60">
                    <Td className="font-mono text-xs">{p.id}</Td>
                    <Td className="font-mono text-xs">{p.referenceNumber}</Td>
                    <Td className="font-mono text-xs">{p.receiptNumber}</Td>
                    <Td className="font-semibold">{p.adName}</Td>
                    <Td><TierBadge tier={p.tier} /></Td>
                    <Td className="font-bold">{fmtCurrency(p.amount)}</Td>
                    <Td><StatusBadge status={p.status} /></Td>
                    <Td className="text-ink/55">{fmtDateTime(p.date)}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
