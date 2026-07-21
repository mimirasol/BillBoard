import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { BookmarksProvider } from "./context/BookmarksContext";
import { MediaModalProvider } from "./context/MediaModalContext";
import { DataProvider } from "./context/DataContext";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Swipe from "./pages/Swipe";
import Bookmarks from "./pages/Bookmarks";
import ScrollToTop from "./components/ScrollToTop";

// Advertiser portal — code-split so the public site stays lightweight.
const AuthPage = lazy(() => import("./pages/advertiser/AuthPage"));
const AdvertiserLayout = lazy(() => import("./pages/advertiser/AdvertiserLayout"));
const Overview = lazy(() => import("./pages/advertiser/Overview"));
const MyAds = lazy(() => import("./pages/advertiser/MyAds"));
const CreateAd = lazy(() => import("./pages/advertiser/CreateAd"));
const AdvPayments = lazy(() => import("./pages/advertiser/Payments"));
const AdvAnalytics = lazy(() => import("./pages/advertiser/Analytics"));
const Profile = lazy(() => import("./pages/advertiser/Profile"));

// Admin console — code-split (gated behind an admin passkey).
const AdminGate = lazy(() => import("./pages/admin/AdminGate"));
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminAds = lazy(() => import("./pages/admin/Ads"));
const AdDetail = lazy(() => import("./pages/admin/AdDetail"));
const Advertisers = lazy(() => import("./pages/admin/Advertisers"));
const AdminPayments = lazy(() => import("./pages/admin/Payments"));
const Scheduling = lazy(() => import("./pages/admin/Scheduling"));
const AdminAnalytics = lazy(() => import("./pages/admin/Analytics"));
const Settings = lazy(() => import("./pages/admin/Settings"));

function PageLoader() {
  return (
    <div className="grid min-h-screen place-items-center bg-cloud">
      <div className="flex flex-col items-center gap-3">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-ink/15 border-t-pink" />
        <span className="display text-sm text-ink/50">Loading…</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <DataProvider>
        <AuthProvider>
          <BookmarksProvider>
            <MediaModalProvider>
              <ScrollToTop />
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public website (unchanged) */}
                  <Route element={<Layout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/swipe" element={<Swipe />} />
                    <Route path="/bookmarks" element={<Bookmarks />} />
                  </Route>

                  {/* Post-an-ad now routes into the Advertiser Portal */}
                  <Route path="/post" element={<Navigate to="/advertiser" replace />} />

                  {/* Advertiser Portal */}
                  <Route path="/advertiser" element={<AuthPage mode="login" />} />
                  <Route path="/advertiser/signup" element={<AuthPage mode="signup" />} />
                  <Route path="/advertiser/dashboard" element={<AdvertiserLayout />}>
                    <Route index element={<Overview />} />
                    <Route path="ads" element={<MyAds />} />
                    <Route path="create" element={<CreateAd />} />
                    <Route path="payments" element={<AdvPayments />} />
                    <Route path="analytics" element={<AdvAnalytics />} />
                    <Route path="profile" element={<Profile />} />
                  </Route>

                  {/* Admin Console — gated behind an admin passkey */}
                  <Route path="/admin" element={<AdminGate />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="ads" element={<AdminAds />} />
                    <Route path="ads/:id" element={<AdDetail />} />
                    <Route path="advertisers" element={<Advertisers />} />
                    <Route path="payments" element={<AdminPayments />} />
                    <Route path="scheduling" element={<Scheduling />} />
                    <Route path="analytics" element={<AdminAnalytics />} />
                    <Route path="settings" element={<Settings />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </MediaModalProvider>
          </BookmarksProvider>
        </AuthProvider>
      </DataProvider>
    </BrowserRouter>
  );
}
