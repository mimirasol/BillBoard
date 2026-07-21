import type { MediaAsset } from "../types";

export type Tier = "hero" | "featured" | "swipe";

export type AdStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "scheduled"
  | "active"
  | "expired"
  | "paused"
  | "archived";

export type PaymentStatus = "paid" | "pending" | "failed" | "refunded";

export type VerificationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export interface Premium {
  bigBanner: boolean;
  highlighted: boolean;
}

export interface UserRecord {
  id: string;
  brandId: string;
  email: string;
  password: string;
  role: "advertiser";
  createdAt: string;
}

export interface BrandRecord {
  id: string;
  userId: string;
  businessName: string;
  ownerName: string;
  email: string;
  contactNumber: string;
  address: string;
  website: string;
  facebook: string;
  instagram: string;
  registrationNumber: string;
  verificationStatus: VerificationStatus;
  logo: string;
  createdAt: string;
}

export type Accent = "pink" | "yolk" | "ink";

export interface AdRecord {
  id: string;
  brandId: string;
  businessName: string;
  productName: string;
  /** punchy display headline used on the public billboard (falls back to productName) */
  headline?: string;
  description: string;
  category: string;
  tier: Tier;
  media: MediaAsset[];
  ctaUrl: string;
  ctaLabel: string;
  price: number;
  premium: Premium;
  /** accent color used by the public cards */
  accent?: Accent;
  bookingDates: string[];
  startDate: string;
  endDate: string;
  location: string;
  tags: string[];
  paymentStatus: PaymentStatus;
  status: AdStatus;
  clicks: number;
  impressions: number;
  bookmarks: number;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  referenceNumber: string;
  receiptNumber: string;
  brandId: string;
  businessName: string;
  adId: string;
  adName: string;
  tier: Tier;
  amount: number;
  status: PaymentStatus;
  method: string;
  date: string;
}

export interface HeroBooking {
  date: string;
  adId: string;
  brandId: string;
  businessName: string;
  productName: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  emoji: string;
  adCount: number;
}

export interface AnalyticsSeed {
  revenueByMonth: { month: string; revenue: number }[];
  impressionsByMonth: { month: string; impressions: number }[];
  totals: { impressions: number; clicks: number; bookmarks: number };
}
