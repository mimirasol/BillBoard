import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { EmptyState, PageHeader, Panel, StatCard } from "../../components/dashboard/ui";
import { BarChart, DonutChart, HBarList } from "../../components/dashboard/Charts";
import {
  avgCtr,
  distributionByCategory,
  distributionByTier,
  sumBookmarks,
  sumClicks,
  sumImpressions,
  topPerforming,
  trendingRanked,
} from "../../lib/stats";
import { fmtCompact, fmtPct } from "../../lib/format";
import { ChartIcon, EyeIcon, HeartIcon } from "../../components/dashboard/icons";

export default function Analytics() {
  const { brand } = useAuth();
  const { adsByBrand } = useData();
  if (!brand) return null;
  const ads = adsByBrand(brand.id);
  const withData = ads.filter((a) => a.impressions > 0);

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Performance across all your campaigns." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Impressions" value={fmtCompact(sumImpressions(ads))} icon={<EyeIcon className="h-5 w-5" />} accent="ink" />
        <StatCard label="Clicks" value={fmtCompact(sumClicks(ads))} icon={<ChartIcon className="h-5 w-5" />} accent="pink" />
        <StatCard label="Bookmarks" value={fmtCompact(sumBookmarks(ads))} icon={<HeartIcon className="h-5 w-5" />} accent="pink" />
        <StatCard label="Avg CTR" value={fmtPct(avgCtr(ads))} accent="yolk" />
      </div>

      {withData.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No engagement yet" subtitle="Once your ads go live, performance charts will appear here." />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Panel title="Clicks by advertisement">
            <BarChart data={topPerforming(ads, 6).map((t) => ({ label: t.label.slice(0, 8), value: t.value }))} format={(v) => fmtCompact(v)} />
          </Panel>
          <Panel title="Ads by tier">
            <DonutChart data={distributionByTier(ads).filter((d) => d.value > 0)} />
          </Panel>
          <Panel title="Top performing">
            <HBarList items={topPerforming(ads, 5)} format={(v) => fmtCompact(v)} />
          </Panel>
          <Panel title="Trending (engagement)">
            <HBarList items={trendingRanked(ads, 5)} color="#FFB800" format={(v) => fmtCompact(v)} />
          </Panel>
          <Panel title="Ads by category" className="lg:col-span-2">
            <BarChart data={distributionByCategory(ads)} color="#0A0A0B" />
          </Panel>
        </div>
      )}
    </div>
  );
}
