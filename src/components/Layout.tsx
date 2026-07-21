import { Outlet, useLocation, Link } from "react-router-dom";
import Navbar from "./Navbar";
import MediaModal from "./MediaModal";
import { PlusIcon } from "./icons";

export default function Layout() {
  const { pathname } = useLocation();
  const dark = pathname === "/bookmarks";

  return (
    <div className={dark ? "min-h-screen bg-ink text-white" : "min-h-screen bg-cloud text-ink"}>
      <Navbar />
      <main className="pb-24 md:pb-0">
        <Outlet />
      </main>

      {/* Floating global Post-an-ad CTA (desktop) → Advertiser Portal */}
      <Link
        to="/advertiser"
        className="hidden md:flex fixed bottom-7 right-7 z-40 items-center gap-2 rounded-full bg-pink px-6 py-4 font-bold text-white shadow-soft hover:bg-pink-deep transition-colors animate-pulseRing"
      >
        <PlusIcon className="h-5 w-5" />
        Post an ad
      </Link>

      <Footer dark={dark} />
      <MediaModal />
    </div>
  );
}

function Footer({ dark }: { dark: boolean }) {
  const { pathname } = useLocation();
  if (pathname === "/swipe") return null;
  return (
    <footer
      className={`mt-10 border-t-2 ${
        dark ? "border-white/15" : "border-ink"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="display text-2xl">
            BILL<span className="text-pink">BOARD</span>
          </div>
          <p className={`mt-1 text-sm ${dark ? "text-white/60" : "text-ink/60"}`}>
            Where brands come alive. Window-shop the internet.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm font-semibold">
          <Link to="/" className="hover:text-pink">Billboard</Link>
          <Link to="/swipe" className="hover:text-pink">Swipe Feed</Link>
          <Link to="/bookmarks" className="hover:text-pink">Bookmarks</Link>
          <Link to="/advertiser" className="hover:text-pink">Advertise</Link>
        </div>
      </div>
    </footer>
  );
}
