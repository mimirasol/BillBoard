import { useState, type ReactNode } from "react";
import { NavLink, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LogoutIcon, MenuIcon } from "./icons";

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

export function DashboardShell({
  kind,
  title,
  subtitle,
  nav,
  children,
  footer,
  onLogout,
}: {
  kind: "advertiser" | "admin";
  title: string;
  subtitle?: string;
  nav: NavItem[];
  children: ReactNode;
  footer?: ReactNode;
  onLogout?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const isAdmin = kind === "admin";

  const sidebar = (
    <div
      className={`flex h-full flex-col ${
        isAdmin ? "bg-ink text-white" : "bg-white text-ink border-r-2 border-ink"
      }`}
    >
      <Link to="/" className="flex items-center gap-2 px-6 py-6">
        <span
          className={`grid h-9 w-9 place-items-center rounded-xl ${
            isAdmin ? "bg-white" : "bg-ink"
          }`}
        >
          <span className={`block h-4 w-4 rounded-sm ${isAdmin ? "bg-pink" : "bg-yolk"}`} />
        </span>
        <span className="display text-lg leading-none">
          BILL<span className="text-pink">BOARD</span>
        </span>
      </Link>

      <div className="px-6 pb-4">
        <div className="text-xs font-bold uppercase tracking-wide opacity-50">{title}</div>
        {subtitle && <div className="mt-0.5 text-sm font-semibold truncate">{subtitle}</div>}
      </div>

      <nav className="flex-1 space-y-1 px-3 overflow-y-auto no-scrollbar">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? isAdmin
                    ? "bg-pink text-white"
                    : "bg-ink text-white"
                  : isAdmin
                  ? "text-white/60 hover:bg-white/10 hover:text-white"
                  : "text-ink/60 hover:bg-cloud"
              }`
            }
          >
            <span className="h-5 w-5">{n.icon}</span>
            {n.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3">
        {footer}
        {onLogout && (
          <button
            onClick={onLogout}
            className={`mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              isAdmin ? "text-white/60 hover:bg-white/10" : "text-ink/60 hover:bg-cloud"
            }`}
          >
            <LogoutIcon className="h-5 w-5" />
            Log out
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cloud text-ink">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {/* mobile top bar */}
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b-2 border-ink bg-white px-4 py-3">
        <Link to="/" className="display text-lg">
          BILL<span className="text-pink">BOARD</span>
        </Link>
        <button
          onClick={() => setOpen(true)}
          className="grid h-10 w-10 place-items-center rounded-xl border-2 border-ink"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
      </div>

      {/* mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-ink/50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* content */}
      <div className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-6 lg:py-10">
          {children}
        </div>
      </div>
    </div>
  );
}
