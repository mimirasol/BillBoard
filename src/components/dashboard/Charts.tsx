import { motion } from "framer-motion";

const PALETTE = ["#FF2E93", "#FFE500", "#0A0A0B", "#FF6FB5", "#8B5CF6", "#22C55E", "#38BDF8"];

/* ------------------------------- Bar chart ------------------------------- */
export function BarChart({
  data,
  color = "#FF2E93",
  format = (v: number) => String(v),
  height = 180,
}: {
  data: { label: string; value: number }[];
  color?: string;
  format?: (v: number) => string;
  height?: number;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-3" style={{ height }}>
      {data.map((d, i) => (
        <div key={d.label + i} className="flex flex-1 flex-col items-center gap-2">
          <div className="flex w-full flex-1 items-end">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(d.value / max) * 100}%` }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              className="group relative w-full rounded-t-lg border-2 border-ink"
              style={{ background: color, minHeight: 4 }}
            >
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold text-white opacity-0 transition-opacity group-hover:opacity-100">
                {format(d.value)}
              </span>
            </motion.div>
          </div>
          <span className="text-[11px] font-semibold text-ink/50">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ Line / area ------------------------------ */
export function LineChart({
  data,
  color = "#FF2E93",
  height = 200,
  format = (v: number) => String(v),
}: {
  data: { label: string; value: number }[];
  color?: string;
  height?: number;
  format?: (v: number) => string;
}) {
  const w = 100;
  const h = 100;
  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value), 0);
  const range = max - min || 1;
  const pts = data.map((d, i) => {
    const x = (i / Math.max(data.length - 1, 1)) * w;
    const y = h - ((d.value - min) / range) * (h - 10) - 5;
    return { x, y, ...d };
  });
  const line = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `0,${h} ${line} ${w},${h}`;

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: "100%", height }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.polygon
          points={area}
          fill="url(#areaGrad)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        />
        <motion.polyline
          points={line}
          fill="none"
          stroke={color}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9 }}
        />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={1.6} fill={color} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="mt-2 flex justify-between text-[11px] font-semibold text-ink/50">
        {data.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>
      <div className="mt-1 text-right text-xs font-bold text-ink/60">
        Peak {format(max)}
      </div>
    </div>
  );
}

/* ------------------------------- Donut ------------------------------- */
export function DonutChart({
  data,
  size = 180,
}: {
  data: { label: string; value: number }[];
  size?: number;
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const radius = 42;
  const circ = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex items-center gap-6">
      <svg width={size} height={size} viewBox="0 0 100 100" className="shrink-0">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#EEE" strokeWidth="12" />
        {data.map((d, i) => {
          const frac = d.value / total;
          const dash = frac * circ;
          const el = (
            <motion.circle
              key={d.label}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={PALETTE[i % PALETTE.length]}
              strokeWidth="12"
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 50 50)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.08 }}
            />
          );
          offset += dash;
          return el;
        })}
        <text x="50" y="47" textAnchor="middle" className="fill-ink" style={{ fontSize: 13, fontWeight: 800 }}>
          {total}
        </text>
        <text x="50" y="60" textAnchor="middle" className="fill-ink/50" style={{ fontSize: 7, fontWeight: 700 }}>
          TOTAL
        </text>
      </svg>
      <ul className="space-y-2">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2 text-sm">
            <span
              className="h-3 w-3 rounded-full"
              style={{ background: PALETTE[i % PALETTE.length] }}
            />
            <span className="font-semibold">{d.label}</span>
            <span className="text-ink/50">
              {d.value} ({Math.round((d.value / total) * 100)}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------- Horizontal bar list --------------------------- */
export function HBarList({
  items,
  color = "#FF2E93",
  format = (v: number) => String(v),
}: {
  items: { label: string; value: number; sub?: string }[];
  color?: string;
  format?: (v: number) => string;
}) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="space-y-3">
      {items.map((it, i) => (
        <li key={it.label + i}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="font-semibold">
              <span className="text-ink/40 mr-2">{i + 1}</span>
              {it.label}
              {it.sub && <span className="ml-2 text-xs text-ink/45">{it.sub}</span>}
            </span>
            <span className="font-bold">{format(it.value)}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink/10">
            <motion.div
              className="h-full rounded-full"
              style={{ background: color }}
              initial={{ width: 0 }}
              animate={{ width: `${(it.value / max) * 100}%` }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
