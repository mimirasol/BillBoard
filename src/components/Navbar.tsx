import { NavLink, Link, useLocation } from "react-router-dom";
import { HeartIcon, PlusIcon } from "./icons";
import { useBookmarks } from "../context/BookmarksContext";

const links = [
  { to: "/", label: "Billboard", end: true },
  { to: "/swipe", label: "Swipe" },
  { to: "/bookmarks", label: "Bookmarks" },
];

export default function Navbar() {
  const { ids } = useBookmarks();
  const { pathname } = useLocation();
  const onSwipe = pathname === "/swipe";

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
        <nav
          className={`flex items-center justify-between gap-3 rounded-full border-2 border-ink px-3 sm:px-4 py-2.5 backdrop-blur-md ${
            onSwipe ? "bg-white/90" : "bg-white/85"
          } shadow-[3px_3px_0_0_#0A0A0B]`}
        >
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 pl-1 pr-2 shrink-0">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink">
              <span className="block h-4 w-4 rounded-sm bg-yolk" />
            </span>
            <span className="display text-xl leading-none">
              BILL<span className="text-pink">BOARD</span>
            </span>
          </Link>

          {/* Center links */}
          <div className="hidden md:flex items-center gap-1 rounded-full bg-cloud/70 p-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `relative rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                    isActive ? "bg-ink text-white" : "text-ink/70 hover:text-ink"
                  }`
                }
              >
                {l.label}
                {l.to === "/bookmarks" && ids.length > 0 && (
                  <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-pink px-1 text-[10px] font-bold text-white">
                    {ids.length}
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Link
              to="/bookmarks"
              className="md:hidden relative grid h-10 w-10 place-items-center rounded-full border-2 border-ink text-ink"
              aria-label="Bookmarks"
            >
              <HeartIcon className="h-5 w-5" filled={ids.length > 0} />
              {ids.length > 0 && (
                <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-pink px-1 text-[10px] font-bold text-white">
                  {ids.length}
                </span>
              )}
            </Link>
            <Link to="/advertiser" className="btn-primary !px-4 !py-2.5 text-sm">
              <PlusIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Post an ad</span>
              <span className="sm:hidden">Post</span>
            </Link>
          </div>
        </nav>
      </div>

      {/* Mobile bottom tab bar */}
      <div className="md:hidden fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
        <div className="flex items-center gap-1 rounded-full border-2 border-ink bg-white p-1 shadow-[3px_3px_0_0_#0A0A0B]">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  isActive ? "bg-pink text-white" : "text-ink/70"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      </div>
    </header>
  );
}
