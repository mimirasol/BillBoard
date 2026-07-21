import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { load, save } from "../db/store";
import type {
  AdRecord,
  AdStatus,
  AnalyticsSeed,
  BrandRecord,
  CategoryRecord,
  HeroBooking,
  PaymentRecord,
  UserRecord,
} from "../db/types";
import usersSeed from "../db/users.json";
import brandsSeed from "../db/brands.json";
import adsSeed from "../db/advertisements.json";
import paymentsSeed from "../db/payments.json";
import heroSeed from "../db/heroSchedule.json";
import categoriesSeed from "../db/categories.json";
import analyticsSeed from "../db/analytics.json";
import { newAdId } from "../lib/ids";

const todayISO = () => new Date().toISOString().slice(0, 10);

/** Derive an ad's lifecycle status from its booking window. */
function lifecycleStatus(ad: AdRecord): AdStatus {
  const t = todayISO();
  // manual / terminal states are respected
  if (
    ad.status === "pending" ||
    ad.status === "rejected" ||
    ad.status === "paused" ||
    ad.status === "archived"
  ) {
    return ad.status;
  }
  if (ad.endDate && ad.endDate < t) return "expired";
  if (ad.startDate && ad.startDate > t) return "scheduled";
  if (ad.startDate && ad.startDate <= t && (!ad.endDate || ad.endDate >= t))
    return "active";
  return ad.status;
}

interface DataValue {
  users: UserRecord[];
  brands: BrandRecord[];
  ads: AdRecord[];
  payments: PaymentRecord[];
  heroSchedule: HeroBooking[];
  categories: CategoryRecord[];
  analytics: AnalyticsSeed;

  // users / brands
  addAccount: (user: UserRecord, brand: BrandRecord) => void;
  updateBrand: (id: string, patch: Partial<BrandRecord>) => void;
  setVerification: (brandId: string, status: BrandRecord["verificationStatus"]) => void;
  updateUser: (id: string, patch: Partial<UserRecord>) => void;

  // ads
  addAd: (ad: AdRecord) => void;
  updateAd: (id: string, patch: Partial<AdRecord>) => void;
  deleteAd: (id: string) => void;
  duplicateAd: (id: string) => AdRecord | undefined;
  setAdStatus: (id: string, status: AdStatus) => void;

  // payments
  addPayment: (p: PaymentRecord) => void;

  // hero scheduling
  bookHero: (booking: HeroBooking) => void;
  rescheduleHero: (adId: string, fromDate: string, toDate: string) => boolean;
  heroConflict: (date: string, exceptAdId?: string) => HeroBooking | undefined;
  syncHeroBookings: (
    adId: string,
    dates: string[],
    meta: { brandId: string; businessName: string; productName: string }
  ) => void;

  // selectors
  brandById: (id: string) => BrandRecord | undefined;
  adsByBrand: (brandId: string) => AdRecord[];
  paymentsByBrand: (brandId: string) => PaymentRecord[];
}

const DataContext = createContext<DataValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<UserRecord[]>(() =>
    load("users", usersSeed as UserRecord[])
  );
  const [brands, setBrands] = useState<BrandRecord[]>(() =>
    load("brands", brandsSeed as BrandRecord[])
  );
  const [ads, setAds] = useState<AdRecord[]>(() =>
    load("ads", adsSeed as AdRecord[])
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(() =>
    load("payments", paymentsSeed as PaymentRecord[])
  );
  const [heroSchedule, setHeroSchedule] = useState<HeroBooking[]>(() =>
    load("heroSchedule", heroSeed as HeroBooking[])
  );
  const [categories] = useState<CategoryRecord[]>(() =>
    load("categories", categoriesSeed as CategoryRecord[])
  );
  const analytics = analyticsSeed as AnalyticsSeed;

  // persist
  useEffect(() => save("users", users), [users]);
  useEffect(() => save("brands", brands), [brands]);
  useEffect(() => save("ads", ads), [ads]);
  useEffect(() => save("payments", payments), [payments]);
  useEffect(() => save("heroSchedule", heroSchedule), [heroSchedule]);

  // run lifecycle sweep once on mount (auto activate / expire)
  useEffect(() => {
    setAds((prev) =>
      prev.map((ad) => {
        const next = lifecycleStatus(ad);
        return next === ad.status ? ad : { ...ad, status: next };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addAccount = useCallback((user: UserRecord, brand: BrandRecord) => {
    setUsers((p) => [...p, user]);
    setBrands((p) => [...p, brand]);
  }, []);

  const updateBrand = useCallback((id: string, patch: Partial<BrandRecord>) => {
    setBrands((p) => p.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }, []);

  const setVerification = useCallback(
    (brandId: string, status: BrandRecord["verificationStatus"]) => {
      setBrands((p) =>
        p.map((b) => (b.id === brandId ? { ...b, verificationStatus: status } : b))
      );
    },
    []
  );

  const updateUser = useCallback((id: string, patch: Partial<UserRecord>) => {
    setUsers((p) => p.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  }, []);

  const addAd = useCallback((ad: AdRecord) => setAds((p) => [ad, ...p]), []);

  const updateAd = useCallback((id: string, patch: Partial<AdRecord>) => {
    setAds((p) => p.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }, []);

  const deleteAd = useCallback((id: string) => {
    setAds((p) => p.filter((a) => a.id !== id));
    setHeroSchedule((p) => p.filter((h) => h.adId !== id));
  }, []);

  const duplicateAd = useCallback(
    (id: string): AdRecord | undefined => {
      const src = ads.find((a) => a.id === id);
      if (!src) return undefined;
      const copy: AdRecord = {
        ...src,
        id: newAdId(),
        productName: `${src.productName} (Copy)`,
        status: "pending",
        paymentStatus: "pending",
        clicks: 0,
        impressions: 0,
        bookmarks: 0,
        bookingDates: [],
        createdAt: new Date().toISOString(),
      };
      setAds((p) => [copy, ...p]);
      return copy;
    },
    [ads]
  );

  const setAdStatus = useCallback((id: string, status: AdStatus) => {
    setAds((p) => p.map((a) => (a.id === id ? { ...a, status } : a)));
  }, []);

  const addPayment = useCallback(
    (p: PaymentRecord) => setPayments((prev) => [p, ...prev]),
    []
  );

  const heroConflict = useCallback(
    (date: string, exceptAdId?: string) =>
      heroSchedule.find((h) => h.date === date && h.adId !== exceptAdId),
    [heroSchedule]
  );

  const bookHero = useCallback((booking: HeroBooking) => {
    setHeroSchedule((p) => {
      if (p.some((h) => h.date === booking.date)) return p; // no conflict overwrite
      return [...p, booking].sort((a, b) => a.date.localeCompare(b.date));
    });
  }, []);

  const syncHeroBookings = useCallback(
    (
      adId: string,
      dates: string[],
      meta: { brandId: string; businessName: string; productName: string }
    ) => {
      setHeroSchedule((p) => {
        const others = p.filter((h) => h.adId !== adId);
        const takenByOthers = new Set(others.map((h) => h.date));
        const additions = dates
          .filter((d) => !takenByOthers.has(d))
          .map((date) => ({
            date,
            adId,
            brandId: meta.brandId,
            businessName: meta.businessName,
            productName: meta.productName,
          }));
        return [...others, ...additions].sort((a, b) =>
          a.date.localeCompare(b.date)
        );
      });
    },
    []
  );

  const rescheduleHero = useCallback(
    (adId: string, fromDate: string, toDate: string): boolean => {
      let ok = false;
      setHeroSchedule((p) => {
        const taken = p.some((h) => h.date === toDate && h.adId !== adId);
        if (taken) return p;
        ok = true;
        return p
          .map((h) =>
            h.adId === adId && h.date === fromDate ? { ...h, date: toDate } : h
          )
          .sort((a, b) => a.date.localeCompare(b.date));
      });
      return ok;
    },
    []
  );

  const brandById = useCallback(
    (id: string) => brands.find((b) => b.id === id),
    [brands]
  );
  const adsByBrand = useCallback(
    (brandId: string) => ads.filter((a) => a.brandId === brandId),
    [ads]
  );
  const paymentsByBrand = useCallback(
    (brandId: string) => payments.filter((p) => p.brandId === brandId),
    [payments]
  );

  const value = useMemo<DataValue>(
    () => ({
      users,
      brands,
      ads,
      payments,
      heroSchedule,
      categories,
      analytics,
      addAccount,
      updateBrand,
      setVerification,
      updateUser,
      addAd,
      updateAd,
      deleteAd,
      duplicateAd,
      setAdStatus,
      addPayment,
      bookHero,
      rescheduleHero,
      heroConflict,
      syncHeroBookings,
      brandById,
      adsByBrand,
      paymentsByBrand,
    }),
    [
      users,
      brands,
      ads,
      payments,
      heroSchedule,
      categories,
      analytics,
      addAccount,
      updateBrand,
      setVerification,
      updateUser,
      addAd,
      updateAd,
      deleteAd,
      duplicateAd,
      setAdStatus,
      addPayment,
      bookHero,
      rescheduleHero,
      heroConflict,
      syncHeroBookings,
      brandById,
      adsByBrand,
      paymentsByBrand,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData(): DataValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
