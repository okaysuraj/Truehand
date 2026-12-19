# TrueHand Mobile

Expo React Native iOS and Android client sharing domain contracts and feature definitions with `frontend/` via `../shared/`.

## Stack

- **Expo SDK:** `58.0.7` (pinned)
- **React Native:** `0.88.2` (stable 0.88 release; `expo@58.0.7` originally listed `0.88.0-rc.4`, which fails non-prerelease peer checks on `react-native-maps@1.29.0`)
- **React:** `19.3.0`
- **Typography & Theme:** **EB Garamond** (`@expo-google-fonts/eb-garamond`) for display/headings and **Hanken Grotesk** (`@expo-google-fonts/hanken-grotesk`) for body/labels, loaded at startup in `App.js` alongside the shared `#163428` / `#2d4b3e` / `#97472a` / `#fcf9f8` / `#2f2f2c` / `#727974` editorial palette (`src/theme/theme.js`) for 1:1 parity with web
- **Navigation:** React Navigation 7 (`native` 7.5.4, `bottom-tabs` 7.23.0, `stack` 7.12.4) with deep links for `verify-email`, `reset-password`, `seller/signup`, and `seller/kyc`
- **State & HTTP:** Zustand 5.1.0, Axios 1.22.0
- **Native Modules:** `@stripe/stripe-react-native` 0.76.0, `react-native-maps` 1.29.0, `react-native-gesture-handler` 3.2.1, `react-native-screens` 4.28.0, `react-native-safe-area-context` 5.9.1, `expo-speech-recognition` 58.x, `expo-location`, `expo-notifications`, `expo-image-picker`, `expo-document-picker`
- **Auth:** Firebase JS SDK 13.5.1 (using AsyncStorage persistence)

> **Expo SDK 58 note:** This project pins `expo` to `58.0.7` explicitly. If you later move to the latest SDK 58 patch (`58.1.4`), run `npx expo install --fix` to bump companion native modules in lockstep.

## Commands

```bash
cp .env.example .env
npm install
npm start            # Start Metro / Expo dev server
npm run android      # Launch on Android device/emulator
npm run ios          # Launch on iOS device/simulator
npm run config:check # Validate resolved public Expo config
npm run export       # Export production bundles via Metro/Hermes
```

## Environment Variables

See `.env.example`:

- `EXPO_PUBLIC_API_URL` — Reachable backend API URL (use LAN IP or HTTPS URL on physical devices)
- `EXPO_PUBLIC_FIREBASE_*` — Firebase client configuration
- `EXPO_PUBLIC_STRIPE_KEY` — Stripe publishable key
- `EXPO_PUBLIC_EAS_PROJECT_ID` — EAS project UUID (required for Expo Push notifications)
- `EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_API_KEY` — Restricted Google Maps key for embedded Android maps
- `TRUEHAND_ANDROID_PACKAGE` / `TRUEHAND_IOS_BUNDLE_ID` — Native identifiers (default `com.truehand.app`)

## Auth & Hardened Seller Onboarding (1:1 with Web)

- `SellerSignup` (`truehand://seller/signup`) registers new `SELLER` accounts with 8+ char password, show/hide toggle, and Artisan Terms consent, then navigates to `OTPVerification` (`truehand://verify-email`).
- `OTPVerification` verifies Firebase `oobCode`/`token` email links automatically via `applyActionCode` (and provides a manual link/code paste fallback).
- Once signed in with a verified email, `SellerKYC` (`truehand://seller/kyc`, or authenticated `SellerSignup`) loads current status from `GET /api/seller/{id}/kyc` and runs the hardened 2-step PAN/GSTIN/IFSC & confirmed bank account verification flow (`POST /api/seller/{id}/kyc`).

## Native Builds

Because this app includes Stripe, Maps, and Speech Recognition native modules, an **Expo development build** (or EAS production build) is required to exercise all device features. See [UI-REVIEW.md](UI-REVIEW.md) for the UI review and verification details.
