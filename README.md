# BILLBOARD — The Digital Billboard

A playful, modern marketing platform where brands host visual ads and users
"window-shop" the internet. *Pinterest meets a dating app*, built with strong
Poppins typography and a vibrant pink + yellow palette.

## Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS** (custom pink/yolk/ink palette, Poppins display type)
- **React Router** (4 pages)
- **Framer Motion** (hero carousel, swipe deck, modal, transitions)

## Run it

```bash
npm install
npm run dev      # start dev server (http://localhost:5173)
npm run build    # type-check + production build
npm run preview  # preview the build
```

## Pages

| Route         | Page                | Highlights                                                        |
| ------------- | ------------------- | ---------------------------------------------------------------- |
| `/`           | Main Billboard      | Tier 1 hero carousel (autoplay, click-to-expand) + Tier 2 scroll  |
| `/swipe`      | Swipe Feed          | Tier 3 dating-app deck — **left = save**, **right = skip**, filters |
| `/bookmarks`  | Bookmarks           | Dark grid of saved ads (persisted to `localStorage`)              |
| `/post`       | Advertise           | 3-tier pricing → payment → ad-submission wizard                   |

## The placement & feed algorithm

Lives in `src/lib/algorithm.ts`. Core rule: **an ad's lifespan and priority are
tied to payment** — higher payment = longer host + front of view.

- **Tier 1 (Hero):** `getHeroAds()` bypasses the feed; surfaces ads booked for
  *today* and orders by price (highest on top).
- **Tier 2 (Featured):** `getFeaturedAds()` ranks premium upgrades first
  (big banner + highlighted border), then by a payment/duration/buzz score.
- **Tier 3 (Swipe):** `getSwipeStack()` filters by the user's chosen categories
  & location, then sorts by left-swipe count so trending ads rise — the
  "organically pushed forward" effect.

## Interactive logic

- **Media expansion:** clicking any photo / video / GIF opens a full-screen modal.
- **Brand redirection:** the CTA button links out to the brand's destination URL.
- **Swipe mechanics:** drag or tap the action buttons — left bookmarks, right dismisses.

## Advertiser Portal & Admin Console

The public site stays open to everyone. Advertising now runs through two new
modules (the old "Post an ad" flow redirects to `/advertiser`).

| Route                     | Module            | Notes                                              |
| ------------------------- | ----------------- | -------------------------------------------------- |
| `/advertiser`             | Login / Sign Up   | Mock auth. Demo login: `team@crumb.com` / `crumb123` |
| `/advertiser/dashboard`   | Advertiser area   | Overview · My Ads · Create Ad · Payments · Analytics · Profile |
| `/admin`                  | Admin console     | Dashboard · Ads · Advertisers · Payments · Scheduling · Analytics · Settings |

- **Create Ad flow:** Select Tier → Pricing → Mock payment checkout → Submission
  form → ad saved as *Pending Approval* / payment *Paid*.
- **Admin** approves/rejects/pauses/archives ads and advertisers, manages the Hero
  booking calendar (one Hero per day, drag-and-drop reschedule), and reviews payments.

### Priority & trending algorithms (`src/lib/`)

- `heap.ts` — a generic **Max Heap** priority queue.
- `scoring.ts` — `priorityScore = tierWeight×100 + premium×30 + bookmarks×2 + CTR×10 + trendingBonus`
  and `trendingScore = bookmarks×3 + clicks×2 + CTR×5`. `rankByPriority()` builds a
  heap and drains it highest-first for placement.

### Mock JSON database (`src/db/`)

`users.json`, `brands.json`, `advertisements.json`, `payments.json`,
`heroSchedule.json`, `analytics.json`, `categories.json` are the seed database.
`store.ts` copies each collection into `localStorage` on first load, then all CRUD
(via `DataContext`) reads & writes that copy — so the JSON files behave like a
writable mock DB. **Admin → Settings → Reset database** restores the seeds.

## Structure

```
src/
  components/   Navbar, Layout, HeroCarousel, FeaturedCard, SwipeCard, Media, MediaModal, icons
  context/      BookmarksContext (localStorage), MediaModalContext
  data/         ads.ts (mock brands across 3 tiers)
  lib/          algorithm.ts (tier routing + feed ranking)
  pages/        Home, Swipe, Bookmarks, PostAd
```

> Ad imagery is loaded from Unsplash and brand logos from DiceBear; the payment
> gateway is a demo only (no real charge).
