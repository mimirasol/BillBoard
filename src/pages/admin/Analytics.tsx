import { useData } from "../../context/DataContext";
import { PageHeader, Panel, StatCard } from "../../components/dashboard/ui";
import { BarChart, HBarList, LineChart } from "../../components/dashboard/Charts";
import {
  avgCtr,
  distributionByCategory,
  sumBookmarks,
  sumClicks,
  sumImpressions,
  sumRevenue,
  topPerforming,
} from "../../lib/stats";
import { fmtCompact, fmtCurrency, fmtPct } from "../../lib/format";
import { MoneyIcon, EyeIcon, ChartIcon, HeartIcon } from "../../components/dashboard/icons";

export default function AdminAnalytics() {
  const { ads, brands, payments, analytics, adsByBrand, paymentsByBrand } = useData();

  const topAdvertisers = brands
    .map((b) => ({
      label: b.businessName,
      value: sumRevenue(paymentsByBrand(b.id)),
      sub: `${adsByBrand(b.id).length} ads`,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Platform-wide performance & revenue." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Revenue" value={fmtCurrency(sumRevenue(payments))} icon={<MoneyIcon className="h-5 w-5" />} accent="pink" />
        <StatCard label="Impressions" value={fmtCompact(sumImpressions(ads))} icon={<EyeIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Clicks" value={fmtCompact(sumClicks(ads))} icon={<ChartIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Bookmarks" value={fmtCompact(sumBookmarks(ads))} icon={<HeartIcon className="h-5 w-5" />} accent="pink" />
        <StatCard label="CTR" value={fmtPct(avgCtr(ads))} accent="yolk" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="Revenue by month">
          <LineChart data={analytics.revenueByMonth.map((r) => ({ label: r.month, value: r.revenue }))} format={(v) => fmtCurrency(v)} />
        </Panel>
        <Panel title="Impressions by month">
          <BarChart data={analytics.impressionsByMonth.map((r) => ({ label: r.month, value: r.impressions }))} color="#0A0A0B" format={(v) => fmtCompact(v)} />
        </Panel>
        <Panel title="Highest performing advertisements">
          <HBarList items={topPerforming(ads, 6)} format={(v) => fmtCompact(v)} />
        </Panel>
        <Panel title="Most popular categories">
          <BarChart data={distributionByCategory(ads)} color="#FF2E93" />
        </Panel>
        <Panel title="Top advertisers" className="lg:col-span-2">
          <HBarList items={topAdvertisers} color="#FFB800" format={(v) => fmtCurrency(v)} />
        </Panel>
      </div>
    </div>
  );
}
