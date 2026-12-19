# TrueHand

TrueHand is a full-stack marketplace for authentic handmade goods connecting customers, artisans (sellers), delivery partners, and administrators across **Web**, **iOS/Android (Expo React Native)**, and a **Spring Boot** API backed by **PostgreSQL**.

## Repository Structure

| Path | Description | Primary Stack |
| --- | --- | --- |
| `backend/` | REST API, WebSocket tracking handler, Flyway migrations, Stripe/Firebase/Cloudinary/SMTP integrations | Java 25, Spring Boot 4.2.1, Spring Security 7.2.1, Hibernate 7.4.18, Jackson 3.1.10, Flyway 12.11.0, PostgreSQL |
| `frontend/` | Storefront and account/seller/delivery/admin web application (Netlify-ready) | React 19.3.1, Vite 8.4.4, React Router 7.18.8, Tailwind CSS 3.4.19, Stripe JS 10.5.1, Firebase 13.5.1, Leaflet 1.9.4 |
| `truehand-mobile/` | iOS & Android application (Expo development build) | Expo SDK 58.0.7, React Native 0.88.2, React 19.3.0, React Navigation 7, Zustand 5.1.0, Firebase 13.5.1, `@stripe/stripe-react-native` 0.76.0 |
| `shared/` | Shared contracts, API session helpers, cart/order/promo state, feature definitions (`marketplace-features.json`) | ES Modules / JSON |

> **Note on TypeScript & Prisma:** This codebase uses JavaScript/JSX (clients & `shared/`) and Java Spring Data JPA / Hibernate + Flyway (backend). It does **not** use TypeScript or Prisma.

## Web & Mobile 1:1 Parity Overview

Both Web and Mobile share the same domain contracts in `shared/` (including all 99 feature definitions in `shared/marketplace-features.json`), connect directly to the same Spring Boot backend API, and enforce **identical features, security flows, UI design palette, and typography (`EB Garamond` + `Hanken Grotesk`)**:

- **Design System & Typography:** Both platforms use **EB Garamond** for editorial display/headings and **Hanken Grotesk** for body, labels, and controls (`@expo-google-fonts/eb-garamond` + `@expo-google-fonts/hanken-grotesk` loaded on mobile startup alongside Google Fonts on web), paired with the same brand palette (`#163428` forest green, `#2d4b3e` primary container, `#97472a` terracotta, `#fcf9f8` surface linen, `#2f2f2c` charcoal, `#727974` outline).
- **Authentication & Email Link Verification:** Firebase Authentication + `/api/auth/firebase-login` with role-based access (`USER`, `SELLER`, `DELIVERY`, `ADMIN`). Passwords require at least 8 characters with explicit terms acceptance and show/hide controls. Both web (`/verify-email`) and mobile (`OTPVerification` / deep link `truehand://verify-email` and `https://truehand.app/verify-email`) validate Firebase `oobCode`/`token` email verification links via `applyActionCode`, with a manual link/code paste fallback when needed.
- **Hardened Seller Onboarding (Signup → Email Verification → 2-Step KYC):** Both web and mobile follow the exact same hardened sequence:
  1. Prospective artisans register a new `SELLER` account (full name, studio name, email, 8+ char password, Artisan Terms & Privacy consent) via `/seller/signup` (web) or `SellerSignup` (mobile).
  2. Firebase sends a verification email link; unverified sessions are signed out and blocked until the link is verified through `/verify-email` / `OTPVerification`.
  3. After signing in with the verified account, artisans complete the 2-step studio verification & payout bank KYC flow (`/seller/kyc` on web, `SellerKYC` / authenticated `SellerSignup` on mobile) with live status retrieval (`GET /api/seller/{id}/kyc`), PAN/GSTIN/IFSC validation, confirmed bank account entry, and encrypted server-side storage (`POST /api/seller/{id}/kyc`).
- **Shopping:** Discover/Home, catalog search & filters, voice search, image search, categories, artisan profiles, product detail & variants, gallery, reviews, Q&A, wishlist/saved items, cart & save-for-later.
- **Checkout & Payments:** Saved addresses, promo code quotes, gift order toggle (`specialInstructions`), server-authoritative order creation & pricing, Stripe card checkout (`PaymentIntent` + webhook verification), order success, order detail, resume/cancel unpaid orders.
- **Fulfillment & Tracking:** Live delivery tracking with polling & GPS broadcasting, handover code delivery via email, proof of delivery, exceptions, and route planning.
- **Account, Seller & Admin:** Profile, settings, notification preferences/devices, wallet, bank accounts, payouts, support requests & live conversation, product editor, bulk CSV import, catalog assistance, tax reports, admin approvals, disputes, fraud, banners, campaigns, and revenue analytics.

### Backend Capability Notes (Shared by Both Clients)

- **Saved payment methods:** Not supported on the backend yet; both web and mobile direct users to Stripe card checkout at order time.
- **Live tracking transport:** Both clients poll the backend every 10 seconds via `shared/delivery-tracking.js`; the `/ws/tracking` WebSocket endpoint is registered on the server and available for future push-streaming adoption.
- **SMS notifications:** Disabled server-side (`MarketplaceFeatureService` rejects SMS opt-in); handover codes and notifications use email and push channels.

## Prerequisites

- **Java 25 LTS** and **Apache Maven 3.9+** (for `backend/`)
- **Node.js 22.13+ / 24.3+ / 26+** and **npm 10+** (for `frontend/` and `truehand-mobile/`)
- **PostgreSQL** (Neon or local)
- Configured **Firebase**, **Stripe**, **Cloudinary**, and **SMTP** credentials for live integrations

## Quick Start

### 1. Backend (`backend/`)

```bash
cd backend
cp .env.example .env
# Edit .env with PostgreSQL, Firebase, Stripe, Cloudinary, SMTP, and DATA_ENCRYPTION_KEY values
SPRING_PROFILES_ACTIVE=local mvn spring-boot:run
```

Build the production JAR:

```bash
mvn -f backend/pom.xml -DskipTests package
```

See [backend/README.md](backend/README.md) for Docker builds, Flyway migrations, legacy Hibernate schema adoption, and production environment requirements.

### 2. Web Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev       # http://localhost:3000
npm run build     # production build to frontend/dist
```

See [frontend/README.md](frontend/README.md) for Netlify deployment and configuration details.

### 3. Mobile App (`truehand-mobile/`)

```bash
cd truehand-mobile
cp .env.example .env
npm install
npm start         # Expo Dev Server
npm run config:check
npm run export    # Production Hermes/Metro export check
```

See [truehand-mobile/README.md](truehand-mobile/README.md) for Expo SDK 58.0.7 notes and native development build requirements.

## Production Deployment

- **Backend (Render):** Build `backend/Dockerfile` (`eclipse-temurin:25-jre`), set `SPRING_PROFILES_ACTIVE=prod`, supply all required env vars listed in `backend/README.md`, and configure `/actuator/health/readiness` as the health check.
- **Frontend (Netlify):** Configured via [netlify.toml](netlify.toml) (`base = "frontend"`, `publish = "dist"`, `command = "npm run build"`, SPA fallback redirect).
- **Mobile (EAS Build):** Configure `EXPO_PUBLIC_EAS_PROJECT_ID` and native platform keys in `truehand-mobile/app.config.js` / EAS secrets. Because the app includes Stripe, Maps, and Speech Recognition native modules, use an Expo development/production build rather than Expo Go for full functionality.

## Verification Status

Before going live in production, run end-to-end smoke checks against your staging backend with real PostgreSQL, Firebase Auth, Stripe test keys/webhooks, Cloudinary, SMTP, and physical iOS/Android devices (especially VoiceOver/TalkBack, native gestures, push delivery, and GPS sharing).
