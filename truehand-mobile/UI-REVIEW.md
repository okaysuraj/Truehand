Mobile UI overhaul completed on 23 October 2026 using [the repository’s Apple design skill](../.agents/skills/apple-design/SKILL.md).

The Expo app now has a dedicated Discover screen with bundled craft imagery, collection browsing and live product discovery. Discover remains useful when the catalog service is unavailable. The tab bar separates Discover, Explore, Bag and You, with safe-area spacing and an iOS frosted material. Android and reduced-transparency settings use an opaque surface.

System typography replaces the custom font loading gate. Shared screen, field, button, row, notice and empty-state components establish consistent hierarchy and touch targets of at least 44 points. Primary actions respond on press; sheet movement follows the grabber and settles with a spring, using release velocity to choose dismissal. Reduced motion uses opacity transitions. Accessibility preferences update while the app is running; decorative icons are excluded from spoken labels.

Shopping now uses responsive product cards, a filter and sort sheet with inline validation, a horizontal product gallery, explicit variant choices and a persistent purchase action. The bag has compact product rows, stock-aware quantity controls, save/remove actions and a visible subtotal and checkout action. Account, authentication, checkout, seller, support, delivery and shared feature screens use the same controls and screen structure. Existing API, cart, payment and permission contracts remain in place, including saved-list removal and seller record actions.

The craft photographs are bundled in `assets/`. They reuse the existing storefront assets; provenance and the original generation prompt are recorded in [CRAFT-ASSETS.md](../frontend/public/images/CRAFT-ASSETS.md).

Verification results and limits:

- iOS and Android production exports completed successfully with Metro/Hermes.
- A browser harness renders the actual mobile screen components through React Native Web, with local API, authentication, navigation and native-module adapters. It checked 183 views: 19 representative screens at 320, 390, 768 and 1024 pixels; eight screens with 180% text and reduced motion; and all 99 shared feature definitions. No runtime errors, blank screens or document overflow were detected.
- Six additional views covered address entry, artisan signup and payment information at 320 pixels with normal and enlarged text.
- Interaction checks covered catalog search, applying/resetting filters, inline filter errors, nested category selection, sheet drag dismissal/reopening, reduced-motion dismissal, guest cart additions/quantity/removal, variant stock and pricing, password visibility, sign-in errors/success, recovery confirmation, API retry and address-to-payment navigation.
- Formatting and `git diff --check` passed. The ignored `.audit-build/mobile-preview/` directory contains the harness, captures and JSON results; native exports are in `.audit-build/mobile-ios/` and `.audit-build/mobile-android/`.

The browser harness does not replace native device testing. Native navigation gestures, VoiceOver/TalkBack, keyboard/safe-area behaviour, blur performance and touch feel need an iOS/Android device or simulator pass. Live authentication, payment processing, push delivery, location and backend mutations were not exercised.

Run locally from `truehand-mobile` with `npm start` and open a compatible Expo development build. This app includes Stripe, maps and speech recognition native modules; an installed development build is needed for those capabilities.
