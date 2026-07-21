import { Link } from "react-router-dom";
import { useData } from "../../context/DataContext";
import { PageHeader, Panel, StatCard } from "../../components/dashboard/ui";
import { BarChart, DonutChart, HBarList, LineChart } from "../../components/dashboard/Charts";
import {
  adCounts,
  avgCtr,
  distributionByCategory,
  distributionByTier,
  sumBookmarks,
  sumClicks,
  sumRevenue,
  topPerforming,
  trendingRanked,
} from "../../lib/stats";
import { fmtCompact, fmtCurrency, fmtPct } from "../../lib/format";
import {
  ListIcon,
  UsersIcon,
  MoneyIcon,
  ChartIcon,
  HeartIcon,
  CalendarIcon,
} from "../../components/dashboard/icons";

export default function Dashboard() {
  const { ads, brands, payments, analytics } = useData();
  const c = adCounts(ads);

  return (
    <div>
      <PageHeader
        title="Platform Dashboard"
        subtitle="A live snapshot of the whole billboard."
        action={
          <Link to="/admin/ads" className="btn-dark">Manage ads</Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total advertisements" value={c.total} icon={<ListIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Active" value={c.active} icon={<ChartIcon className="h-5 w-5" />} accent="green" />
        <StatCard label="Pending approval" value={c.pending} icon={<ListIcon className="h-5 w-5" />} accent="yolk" />
        <StatCard label="Scheduled" value={c.scheduled} icon={<CalendarIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Expired" value={c.expired} icon={<ListIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Total advertisers" value={brands.length} icon={<UsersIcon className="h-5 w-5" />} accent="pink" />
        <StatCard label="Mock revenue" value={fmtCurrency(sumRevenue(payments))} icon={<MoneyIcon className="h-5 w-5" />} accent="pink" />
        <StatCard label="Total clicks" value={fmtCompact(sumClicks(ads))} icon={<ChartIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Total bookmarks" value={fmtCompact(sumBookmarks(ads))} icon={<HeartIcon className="h-5 w-5" />} accent="pink" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Revenue by month" className="lg:col-span-2">
          <LineChart
            data={analytics.revenueByMonth.map((r) => ({ label: r.month, value: r.revenue }))}
            format={(v) => fmtCurrency(v)}
          />
        </Panel>
        <Panel title="Platform CTR">
          <div className="flex h-full flex-col items-center justify-center py-4">
            <div className="display text-6xl text-pink">{fmtPct(avgCtr(ads))}</div>
            <p className="mt-2 text-sm text-ink/50">avg click-through rate</p>
            <div className="mt-4 grid w-full grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-cloud p-3">
                <div className="display text-xl">{fmtCompact(sumClicks(ads))}</div>
                <div className="text-xs text-ink/50">clicks</div>
              </div>
              <div className="rounded-xl bg-cloud p-3">
                <div className="display text-xl">{fmtCompact(sumBookmarks(ads))}</div>
                <div className="text-xs text-ink/50">bookmarks</div>
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Advertisements by tier">
          <DonutChart data={distributionByTier(ads).filter((d) => d.value > 0)} />
        </Panel>
        <Panel title="Advertisements by category">
          <BarChart data={distributionByCategory(ads)} color="#0A0A0B" />
        </Panel>
        <Panel title="Top performing advertisements">
          <HBarList items={topPerforming(ads, 5)} format={(v) => fmtCompact(v)} />
        </Panel>
        <Panel title="Trending advertisements">
          <HBarList items={trendingRanked(ads, 5)} color="#FFB800" format={(v) => fmtCompact(v)} />
        </Panel>
      </div>
    </div>
  );
}
