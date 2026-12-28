# RnB Dancehall Lovers: Android and iOS apps

Two native apps live next to the web app:

| Folder | Platform | Built with |
| --- | --- | --- |
| `android/` | Android 8.0+ (API 26+) | Kotlin, Jetpack Compose, Material 3 |
| `ios/` | iOS 17+ (iPhone) | Swift, SwiftUI |

Both read the same live data as the web app: `https://rnbdancehalllovers.co.zw/api/app` (events, tickets, merch, site details) and `/api/app/photos` (every event photo). The last good copy is saved on the phone, so the apps open offline.

## What is in both apps

- **Start screen** with the logo, "Old is the new vibe" and event photos drifting behind it.
- **Onboarding**: four slides with real event photos, then three questions (sound, city, plans) over a photo from the nights.
- **Home**: the website's header video as the banner, upcoming events, recent nights, about.
- **Tickets**: photo-slideshow banner, events by country, ticket tiers with sold-out state. "Get tickets" opens the real Megaticket page in an in-app browser. "My tickets" explains that Megaticket sends tickets by email and SMS (no fake tickets).
- **Event page**: flyer, date and time, venue, tiers, about, photos, directions, share.
- **Map**: every upcoming night (MapLibre + OpenFreeMap on Android, Apple Maps on iOS), "near me".
- **Feed**: people's posts and every website photo (15 per post) with likes, comments, report and block (one copy on the website, `/api/app/feed`), YouTube Shorts reels (one player at a time), playlists.
- **Official account**: every photo in a three-column grid.
- **Merch**: photo-slideshow banner, categories, product pages. Buying opens the website's real Paynow checkout in an in-app browser; WhatsApp enquiry.
- **Profile**: your sound and city, saved posts, the official account, contact links, terms, privacy and refunds pages.
- **Deep links**: `https://rnbdancehalllovers.co.zw/events/<id>` and `/shop?item=<id>` open in the app.

## Security and privacy

- HTTPS only (Android network security config, iOS App Transport Security defaults). No API keys or secrets in either app.
- The website's own account (email and password); the phone keeps only its token. No tracking. Saved posts and onboarding answers stay on the phone. Accounts can be deleted in Profile. iOS privacy manifest (`PrivacyInfo.xcprivacy`) declares what is collected.
- Released apps send crashes to Sentry (organisation `siweni`, projects `rnb-android` and `rnb-iphone`; the web app uses `rnb-web-app` through `js/errors.js`). Nothing personal is attached. Test builds send nothing.
- Android: backups and device transfer are switched off; release builds are minified and obfuscated (R8).
- Payments never happen inside the apps: Megaticket and the website's Paynow checkout run on their own secure pages.

## Build Android

Requirements: JDK 17+ and the Android SDK (Android Studio installs both). `compileSdk`/`targetSdk` are **36** (Google Play requires API 36 for new apps and updates since 31 Aug 2026).

1. Open the `android/` folder in Android Studio; it downloads Gradle and the libraries on first sync.
2. Run on a phone or emulator with the green Run button.
3. Release build for the Play Store (the upload key already exists, see below):
   `./gradlew bundleRelease` produces `app/build/outputs/bundle/release/app-release.aab`.
4. Unit tests: `./gradlew test`.
5. CI: tag `android-v*` (or run the `Android Release` workflow manually) to build a signed `.aab` on GitHub Actions.

Upload key (already created, keep it safe and back it up):
- Keystore: `<workspace>/secrets/rdl-upload.jks` (alias `rdl-upload`). Credentials are in `secrets/README-KEYSTORE.txt`.
- `android/keystore.properties` (git-ignored) points at it for local builds.
- CI reads the environment variables `RDL_STOREFILE`, `RDL_STOREPASSWORD`, `RDL_KEYALIAS`, `RDL_KEYPASSWORD` (or a `keystore.properties` file). Upload the `.aab` under Play App Signing.

## Build iOS (needs macOS + Xcode 26; cannot be built on Windows)

Apple requires every upload since 28 Apr 2026 to be built with **Xcode 26 / the iOS 26 SDK**. There is no way to build or install an iOS app from Windows.

Cloud Mac route (recommended, no Mac needed): push a tag `ios-v*` (or run the `iOS TestFlight` workflow manually). GitHub Actions builds on a macOS runner and uploads to **TestFlight**; install it on your iPhone from the TestFlight app. Add the secrets listed in `.github/workflows/ios-testflight.yml`.

Local Mac route:
1. Install Xcode 26 and XcodeGen (`brew install xcodegen`).
2. In `ios/`, run `xcodegen generate`, then open `RnBDancehallLovers.xcodeproj`.
3. Set your Apple Developer Team in `project.yml` (`DEVELOPMENT_TEAM`) or in Xcode's Signing tab.
4. Optional: add DM Sans (`DMSans-Regular.ttf` etc. from Google Fonts) to `RnBDancehallLovers/Resources/` and list it under `UIAppFonts` in Info.plist. Without it the app uses the system font.
5. Product > Archive, then upload to App Store Connect.

## Website changes the apps need

- **`/api/app/photos`** (ready, waiting to be deployed): without it the apps show up to 40 photos per event instead of all of them.
- **App links**: to open event and shop links in the apps, publish on the website:
  - `/.well-known/assetlinks.json` with the Android package `zw.co.rnbdancehalllovers.app` and the release key's SHA-256 fingerprint.
  - `/.well-known/apple-app-site-association` with `<TEAMID>.zw.co.rnbdancehalllovers.app` and paths `/events/*` and `/shop*`.

## Still to do before the stores

- **Android**: verified to build here (debug APK and a signed release AAB, target API 36). Test on a real phone; complete the Play Console Data safety form, content rating and store listing.
- **iOS**: not yet compiled (needs macOS / the CI workflow); the first cloud build will surface any Swift fixes. Then complete App Privacy answers, the age rating (nightlife content, expect 17+) and the store listing.
- Store listings: screenshots, description, privacy answers (no data collected), support URL and a **hosted privacy policy** (both stores require one).
- Website (separate repo): deploy `/api/app/photos`, `/.well-known/assetlinks.json` and `/.well-known/apple-app-site-association`.
- Real payments: the website's Paynow checkout is currently **simulated**; wire the real gateway before advertising purchases. Tickets are sold on Megaticket, so no Google Play Billing / Apple IAP is needed (physical goods and live-event tickets are exempt).
- Push notifications (FCM and APNs) and in-app QR tickets need the ticketing backend.
- **Zimbabwe**: register as a Data Controller with POTRAZ under the Cyber and Data Protection Act (S.I. 155 of 2024), appoint a DPO, and publish the privacy policy.
- Venue coordinates on the website, so pins sit on the venue instead of the city centre.

The full, dated store/legal checklist (Play Console forms, App Store Connect, assets, POTRAZ) lives in `STORE-CHECKLIST.md`.
