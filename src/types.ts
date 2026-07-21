export type Tier = "hero" | "featured" | "swipe";

export type Category =
  | "Food"
  | "Fashion"
  | "Tech"
  | "Beauty"
  | "Travel"
  | "Fitness"
  | "Home";

export type MediaKind = "photo" | "video" | "gif";

export interface MediaAsset {
  kind: MediaKind;
  /** image poster / photo url, or gif url */
  src: string;
  /** video source (mp4) when kind === 'video' */
  videoSrc?: string;
  alt: string;
}

/** Premium add-ons that influence Tier 2 ordering. */
export interface Premium {
  /** larger banner takes 2 columns */
  bigBanner?: boolean;
  /** highlighted neon border */
  highlighted?: boolean;
}

export interface Ad {
  id: string;
  brand: string;
  logo: string;
  category: Category;
  tier: Tier;
  /** short, bold headline-style description */
  headline: string;
  blurb: string;
  media: MediaAsset[];
  /** external destination for the CTA redirect */
  ctaUrl: string;
  ctaLabel: string;
  /** amount paid — higher = longer duration + higher priority */
  price: number;
  /** hosting duration in days (scales with price) */
  durationDays: number;
  /** specific days booked for hero placement (Tier 1) */
  bookedDays?: string[];
  /** engagement metric: number of left-swipes (bookmarks) from the crowd */
  swipeLefts: number;
  premium?: Premium;
  location?: "Local" | "Online" | "Sale";
  accent: "pink" | "yolk" | "ink";
}
