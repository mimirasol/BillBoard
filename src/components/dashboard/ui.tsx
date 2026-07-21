import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

/* --------------------------------- Modal ---------------------------------- */
export function Modal({
  open,
  onClose,
  title,
  children,
  maxW = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  maxW?: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`my-8 w-full ${maxW} rounded-2xl border-2 border-ink bg-white shadow-[6px_6px_0_0_#0A0A0B]`}
            initial={{ scale: 0.96, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            {title && (
              <div className="flex items-center justify-between border-b-2 border-ink/10 px-5 py-4">
                <h3 className="display text-lg">{title}</h3>
                <button
                  onClick={onClose}
                  className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink text-sm font-bold hover:bg-pink hover:text-white"
                >
                  ✕
                </button>
              </div>
            )}
            <div className="p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------- Status badge ------------------------------- */
const STATUS_STYLES: Record<string, string> = {
  // ad status
  active: "bg-green-100 text-green-700 border-green-300",
  approved: "bg-green-100 text-green-700 border-green-300",
  scheduled: "bg-blue-100 text-blue-700 border-blue-300",
  pending: "bg-yolk/30 text-ink border-yolk-deep",
  rejected: "bg-red-100 text-red-600 border-red-300",
  expired: "bg-gray-100 text-gray-500 border-gray-300",
  paused: "bg-orange-100 text-orange-600 border-orange-300",
  archived: "bg-gray-100 text-gray-500 border-gray-300",
  // payment status
  paid: "bg-green-100 text-green-700 border-green-300",
  failed: "bg-red-100 text-red-600 border-red-300",
  refunded: "bg-purple-100 text-purple-600 border-purple-300",
  // verification
  suspended: "bg-red-100 text-red-600 border-red-300",
};

export function StatusBadge({ status }: { status: string }) {
  const cls = STATUS_STYLES[status] ?? "bg-gray-100 text-gray-600 border-gray-300";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${cls}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}

const TIER_STYLES: Record<string, string> = {
  hero: "bg-yolk text-ink",
  featured: "bg-pink text-white",
  swipe: "bg-ink text-white",
};

export function TierBadge({ tier }: { tier: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
        TIER_STYLES[tier] ?? "bg-gray-200 text-ink"
      }`}
    >
      {tier}
    </span>
  );
}

/* --------------------------------- StatCard --------------------------------- */
export function StatCard({
  label,
  value,
  sub,
  icon,
  accent = "ink",
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  accent?: "pink" | "yolk" | "ink" | "green";
}) {
  const accentBg =
    accent === "pink"
      ? "bg-pink text-white"
      : accent === "yolk"
      ? "bg-yolk text-ink"
      : accent === "green"
      ? "bg-green-500 text-white"
      : "bg-ink text-white";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border-2 border-ink bg-white p-5 shadow-[4px_4px_0_0_#0A0A0B]"
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-bold uppercase tracking-wide text-ink/50">
          {label}
        </span>
        {icon && (
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${accentBg}`}>
            {icon}
          </span>
        )}
      </div>
      <div className="mt-3 display text-3xl">{value}</div>
      {sub && <div className="mt-1 text-xs font-semibold text-ink/50">{sub}</div>}
    </motion.div>
  );
}

/* --------------------------------- Panels ---------------------------------- */
export function Panel({
  title,
  action,
  children,
  className = "",
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border-2 border-ink bg-white shadow-[4px_4px_0_0_#0A0A0B] ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b-2 border-ink/10 px-5 py-4">
          {title && <h3 className="display text-lg">{title}</h3>}
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

export function EmptyState({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ink/25 bg-white p-12 text-center">
      <div className="display text-xl">{title}</div>
      {subtitle && <p className="mt-1 max-w-sm text-sm text-ink/55">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-3xl sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 text-ink/55">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
