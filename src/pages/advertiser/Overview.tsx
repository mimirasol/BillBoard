import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { PageHeader, Panel, StatCard, StatusBadge, TierBadge } from "../../components/dashboard/ui";
import { HBarList } from "../../components/dashboard/Charts";
import {
  adCounts,
  sumBookmarks,
  sumClicks,
  trendingRanked,
} from "../../lib/stats";
import { fmtCompact, fmtCurrency } from "../../lib/format";
import { ListIcon, PlusIcon, MoneyIcon, HeartIcon, ChartIcon, ArrowUpRight } from "../../components/dashboard/icons";

export default function Overview() {
  const { brand } = useAuth();
  const { adsByBrand, paymentsByBrand } = useData();
  if (!brand) return null;

  const ads = adsByBrand(brand.id);
  const payments = paymentsByBrand(brand.id);
  const c = adCounts(ads);
  const totalPaid = payments.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const trending = trendingRanked(ads, 4);
  const recent = [...ads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <div>
      <PageHeader
        title={`Hi, ${brand.ownerName.split(" ")[0]} 👋`}
        subtitle="Here's how your campaigns are performing."
        action={
          <Link to="/advertiser/dashboard/create" className="btn-primary">
            <PlusIcon className="h-4 w-4" /> Create ad
          </Link>
        }
      />

      {brand.verificationStatus === "pending" && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border-2 border-yolk-deep bg-yolk/20 px-5 py-4">
          <span className="text-sm font-semibold text-ink">
            Your business is <b>Pending Verification</b>. You can create ads now —
            they'll go live once an admin approves your account & ads.
          </span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total ads" value={c.total} icon={<ListIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Active" value={c.active} sub={`${c.scheduled} scheduled`} icon={<ChartIcon className="h-5 w-5" />} accent="green" />
        <StatCard label="Pending approval" value={c.pending} icon={<PlusIcon className="h-5 w-5" />} accent="yolk" />
        <StatCard label="Expired" value={c.expired} icon={<ListIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Total paid" value={fmtCurrency(totalPaid)} icon={<MoneyIcon className="h-5 w-5" />} accent="pink" />
        <StatCard label="Total clicks" value={fmtCompact(sumClicks(ads))} icon={<ChartIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Total bookmarks" value={fmtCompact(sumBookmarks(ads))} icon={<HeartIcon className="h-5 w-5" />} accent="pink" />
        <StatCard label="Approved" value={c.approved} sub={`${c.paused} paused`} icon={<ListIcon className="h-5 w-5" />} accent="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel
          title="Recent advertisements"
          className="lg:col-span-2"
          action={
            <Link to="/advertiser/dashboard/ads" className="text-sm font-bold text-pink hover:underline">
              View all
            </Link>
          }
        >
          {recent.length === 0 ? (
            <p className="text-sm text-ink/50">No advertisements yet.</p>
          ) : (
            <div className="divide-y divide-ink/10">
              {recent.map((ad) => (
                <div key={ad.id} className="flex items-center gap-3 py-3">
                  <img src={ad.media[0]?.src} alt="" className="h-12 w-12 rounded-lg border-2 border-ink object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold">{ad.productName}</div>
                    <div className="flex items-center gap-2 text-xs text-ink/50">
                      <TierBadge tier={ad.tier} /> {ad.category}
                    </div>
                  </div>
                  <StatusBadge status={ad.status} />
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Your trending ads">
          {trending.length === 0 ? (
            <p className="text-sm text-ink/50">No engagement data yet.</p>
          ) : (
            <HBarList items={trending} format={(v) => fmtCompact(v)} />
          )}
          <Link
            to="/advertiser/dashboard/analytics"
            className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-pink hover:underline"
          >
            Full analytics <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Panel>
      </div>
    </div>
  );
}
