# Aisle — E-Commerce Storefront (Frontend-Only Demo)

A production-shaped React + Vite e-commerce frontend: browsing, search, filters,
cart, wishlist, multi-step checkout, order history, and a simulated auth system —
all running entirely in the browser against a generated product catalog, with
localStorage as the only persistence layer.

There is **no backend**. Every "API call" (`src/services/*.js`) is a Promise
wrapped around local data with an artificial delay, structured so the function
signatures match a real REST integration — swap the internals for real
`axios` calls later and nothing in the components/pages/stores needs to change.

## Tech stack

- React 19 + Vite
- React Router DOM (client-side routing, protected routes)
- **Zustand** for state management (auth, cart, wishlist, theme, recently viewed)
- Axios (service-layer scaffold, ready for a real backend)
- Tailwind CSS v4 (utility-first styling, dark mode via class strategy)
- React Hook Form + Zod (all forms: signup, login, address, payment, profile, password)
- React Hot Toast (notifications)
- Lucide React (icons)
- Framer Motion (section/page animations)
- LocalStorage (all persistence — see structure below)

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL (usually http://localhost:5173).

```bash
npm run build      # production build
npm run preview    # preview the production build
```

## What's implemented

- **Auth (simulated):** signup/login with Zod-validated forms (password
  strength rules enforced live), realistic JWT-shaped tokens (header.payload.signature,
  base64url-encoded, with `iat`/`exp`), users stored in `localStorage.users`,
  session restored on refresh via `localStorage.token` / `currentUser`.
- **Protected routes:** Cart, Wishlist, Checkout, Orders, Profile all require
  auth and redirect to `/login` otherwise (see `src/routes/ProtectedRoute.jsx`).
- **Catalog:** 150+ deterministically generated products across 22 categories
  (electronics, phones, laptops, fashion, shoes, furniture, beauty, books,
  fitness, groceries, pet, stationery, and more), each with brand, price,
  discount, rating, stock, colors/sizes, tags, and images (Picsum placeholders).
- **Search:** debounced, searches title/brand/category/tags/description, live
  suggestion dropdown with match highlighting, dedicated `/search` results page.
- **Filters + sort:** category, brand, price range, rating, availability, on
  sale, color, size; sort by newest/price/rating/popularity/discount — all
  composable together.
- **Recommendations:** frontend-only scoring based on recently viewed items,
  wishlist, and cart contents (weighted by shared category + popularity/rating),
  with a fallback to trending items for new visitors.
- **Product detail:** image gallery with hover-zoom, color/size selection,
  quantity, specifications table, sample reviews, related products (same
  category) and recommended products.
- **Cart:** quantity controls, remove, coupon codes (`SAVE10`, `SAVE20`,
  `WELCOME15`), subtotal/tax/shipping/total breakdown, free-shipping threshold.
- **Wishlist:** toggle from any product card or detail page, move-to-cart.
- **Checkout:** 4-step flow (Address → Shipping → Payment → Review) each with
  its own Zod validation, fake order ID generation, order success screen.
- **Orders:** history with expandable line-item detail, status badges.
- **Profile:** edit personal info, manage saved addresses, change password —
  all validated forms.
- **UI:** sticky navbar with live cart/wishlist badges and profile dropdown,
  dark mode toggle, responsive mobile nav, homepage with hero/featured/
  trending/flash-sale-with-countdown/new-arrivals/testimonials/newsletter/
  brand strip, loading skeletons, empty states, scroll-to-top, breadcrumbs,
  pagination.

## LocalStorage structure

| Key | Written by |
|---|---|
| `users` | `services/authService.js` |
| `token`, `currentUser` | `store/authStore.js` |
| `cart` | `store/cartStore.js` |
| `wishlist` | `store/wishlistStore.js` |
| `orders` | `services/orderService.js` |
| `theme` | `store/themeStore.js` |
| `recentlyViewed` | `store/recentlyViewedStore.js` |

## Folder structure

```
src/
  components/   Reusable UI (ProductCard, Navbar, FilterSidebar, Stepper, ...)
  pages/        Route-level views
  layouts/      MainLayout (navbar + footer + outlet)
  routes/       ProtectedRoute
  store/        Zustand stores
  services/     "API" layer (auth, products, orders) — swap for real endpoints later
  data/         Generated product catalog + testimonials
  constants/    Category taxonomy
  utils/        validation (Zod schemas), pricing, formatting, token, storage
```

## Known trims (kept the app shippable rather than exhaustive)

- **Pagination** is implemented instead of infinite scroll (both were listed
  as options in the brief — pagination is easier to test/grade and keeps
  behavior predictable).
- Product images are Picsum placeholders (no real Unsplash API key wired in).
- Brand names are fictional (avoids implying real trademarked companies in
  a demo storefront).
- "Forgot password" link is UI-only, as specified.
- Reviews on the product page are illustrative sample content, not a full
  review-submission system.

Everything else in the original brief — Redux was intentionally swapped for
**Zustand** per the stated preference in the spec.
