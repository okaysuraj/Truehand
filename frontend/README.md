# TrueHand Web Frontend

Editorial React storefront and role-based workspace (Customer, Seller, Delivery Partner, Admin) sharing domain contracts with `truehand-mobile/` via `../shared/`.

## Stack

- **React:** 19.3.1
- **Bundler:** Vite 8.4.4 (`"type": "module"`, `@vitejs/plugin-react` 6.3.1)
- **Routing:** React Router 7.18.8 (lazy-loaded route chunks)
- **Styling & Typography:** Tailwind CSS 3.4.19 + shared editorial design tokens (`src/index.css`, `src/polish.css`) using **EB Garamond** (display/headings) and **Hanken Grotesk** (body/labels), matching mobile 1:1
- **Payments:** `@stripe/stripe-js` 10.5.1, `@stripe/react-stripe-js` 8.0.1
- **Auth & Push:** Firebase JS SDK 13.5.1 (`public/firebase-messaging-sw.js` pinned to `13.5.1`)
- **Maps & HTTP:** Leaflet 1.9.4, React Leaflet 5.0.0, Axios 1.22.0

## Commands

```bash
cp .env.example .env
npm install
npm run dev       # Dev server on port 3000 with /api and /ws proxy to localhost:8080
npm run build     # Production build to dist/
npm run preview   # Preview production build locally
```

## Environment Variables

See `.env.example`:

- `VITE_API_URL` — Backend API base URL (e.g. `http://localhost:8080/api`)
- `VITE_WS_URL` — WebSocket tracking endpoint (e.g. `ws://localhost:8080/ws/tracking`)
- `VITE_FIREBASE_*` — Firebase web app config & `VITE_FIREBASE_VAPID_KEY` for web push
- `VITE_STRIPE_PUBLIC_KEY` — Stripe publishable key

## Deployment (Netlify)

Configured in the repository root [netlify.toml](../netlify.toml):

- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `dist`
- SPA redirect: `/* -> /index.html (200)`

## Notes

- All protected routes enforce authentication and role guards (`ADMIN`, `SELLER`, `DELIVERY`) in `src/routes/*.js` and `PrivateRoute`.
- Seller onboarding follows the hardened 1:1 flow: `/seller/signup` (new `SELLER` account with 8+ char password & terms) → `/verify-email` (Firebase `oobCode`/`token` link verification with manual paste fallback) → `/seller/kyc` (2-step studio & bank verification with status retrieval and PAN/GSTIN/IFSC validation).
- UI errors are caught cleanly by `src/components/ErrorBoundary.jsx`, and cart/checkout/order confirmations use accessible inline banners instead of blocking browser dialogs.
- See [UI-REVIEW.md](UI-REVIEW.md) for visual/accessibility review history and [../README.md](../README.md) for full cross-platform parity details.
