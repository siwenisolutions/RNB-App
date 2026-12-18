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
- **Feed**: Instagram-style posts of every website photo (15 per post), YouTube Shorts reels (one player at a time), playlists.
- **Official account**: every photo in a three-column grid.
- **Merch**: photo-slideshow banner, categories, product pages. Buying opens the website's real Paynow checkout in an in-app browser; WhatsApp enquiry.
- **Profile**: your sound and city, saved posts, the official account, contact links, terms, privacy and refunds pages.
- **Deep links**: `https://rnbdancehalllovers.co.zw/events/<id>` and `/shop?item=<id>` open in the app.

## Security and privacy

- HTTPS only (Android network security config, iOS App Transport Security defaults). No API keys or secrets in either app.
- No sign-in, no tracking, no personal data collected. Likes, saves and onboarding answers stay on the phone. iOS privacy manifest (`PrivacyInfo.xcprivacy`) declares this.
- Android: backups and device transfer are switched off; release builds are minified and obfuscated (R8).
- Payments never happen inside the apps: Megaticket and the website's Paynow checkout run on their own secure pages.

## Build Android

1. Install Android Studio (latest stable) and open the `android/` folder. It downloads Gradle and the libraries on first sync.
2. Run on a phone or emulator with the green Run button.
3. Release build for the Play Store:
   - Create an upload key once: `keytool -genkey -v -keystore rdl-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload`
   - Create `android/keystore.properties` (never commit it):
     ```
     storeFile=/full/path/rdl-upload.jks
     storePassword=...
     keyAlias=upload
     keyPassword=...
     ```
   - `./gradlew bundleRelease` gives `app/build/outputs/bundle/release/app-release.aab` to upload to Google Play.
4. Unit tests: `./gradlew test`.

## Build iOS (needs a Mac)

1. Install Xcode 16+ and XcodeGen: `brew install xcodegen`.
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

- First build and test on real phones (these projects were written without an Android or Xcode toolchain, so they have not been compiled yet).
- Store listings: screenshots, description, privacy answers (no data collected), age rating, and a support URL.
- Push notifications (Firebase Cloud Messaging and Apple Push) need a small server to send them; not included yet.
- Our own ticket checkout and in-app tickets with QR codes need the ticketing backend (Paynow merchant account first).
- Venue coordinates on the website, so pins sit on the venue instead of the city centre.
