import type { Category } from "../types";

/**
 * The public billboard now sources all ad data from the mock database
 * (see src/db + src/lib/algorithm.ts) so the storefront, Advertiser Portal
 * and Admin Console stay perfectly in sync. Only the shared category list
 * lives here since it is pure presentation metadata.
 */
export const CATEGORIES: Category[] = [
  "Food",
  "Fashion",
  "Tech",
  "Beauty",
  "Travel",
  "Fitness",
  "Home",
];
