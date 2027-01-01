# RnB Dancehall Lovers: Android and iOS apps

The phone apps are the web app in `public/`, packed inside the app when it is built, with the phone's own parts around it.

| Folder | What it is |
| --- | --- |
| `public/` | Every screen. Change a screen here and both phones have it in their next version |
| `phone/` | The bridge between the web app and the phone: `phone.js` (the same file in Mukoto) and `app.js` (this app only) |
| `android/` | Android 8.0+ (API 26+), Kotlin: `MainActivity.kt`, `WebFiles.kt`, `Phone.kt`, `util/Push.kt` |
| `ios/` | iOS 17+ (iPhone), Swift: `App/WebScreen.swift`, `App/WebFiles.swift`, `App/Phone.swift` |

The apps open without internet, because their files are inside. Events, tickets, photos and people come live from `https://rnbdancehalllovers.co.zw/api/app`, as in the web app.

**What the phone does itself:** back button and edge swipe, location (asked for on the map), camera and photos, the phone's own share list, saving files, event notifications and ticket reminders (Android), the clock's colour, and website links (`/events/<id>`, `/shop?item=<id>`) that open the app. Other websites open in the in-app browser; WhatsApp, maps, calls and the stores open their own app.

## Security and privacy

- HTTPS only (Android network security config, iOS App Transport Security defaults). No API keys or secrets in either app.
- The website's own account (email and password); the phone keeps only its token. No tracking. Onboarding answers stay on the phone. Accounts can be deleted in Profile. iOS privacy manifest (`PrivacyInfo.xcprivacy`) declares what is collected.
- Released apps send crashes to Sentry (organisation `siweni`, projects `rnb-android` and `rnb-iphone`; the screens use `rnb-web-app` through `js/errors.js`). Nothing personal is attached. Test builds send nothing.
- Android: backups and device transfer are switched off; release builds are minified and obfuscated (R8).
- Payments never happen inside the apps: Megaticket and the website's Paynow checkout run on their own secure pages.

## Build Android

Requirements: JDK 17+ and the Android SDK (Android Studio installs both). `compileSdk`/`targetSdk` are **36** (Google Play requires API 36 for new apps and updates since 31 Aug 2026).

1. Open the `android/` folder in Android Studio; it downloads Gradle and the libraries on first sync.
2. Run on a phone or emulator with the green Run button.
3. Release build for the Play Store (the upload key already exists, see below):
   `./gradlew bundleRelease` produces `app/build/outputs/bundle/release/app-release.aab`.
4. CI: tag `android-v*` (or run the `Android Release` workflow manually) to build a signed `.aab` on GitHub Actions.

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
