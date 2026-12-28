# Store & compliance checklist

Everything that must be done **outside the code** before the Android and iOS apps can go
live. The code side is done (see `NATIVE.md`); this file is the paperwork and asset side.

Status key: `[ ]` to do · `[x]` done

---

## 1. Google Play Console (Android)

### 1.1 App content (Console → Policy → App content)
- [ ] **Privacy policy URL** — mandatory for every app. Must be a live, public, HTTPS page
      (e.g. `https://rnbdancehalllovers.co.zw/privacy`). The page must exist — the app links to it.
- [ ] **Data safety form** — answer *honestly for the developer's own collection*:
  - Collected, linked to the account, for the app to work: **name, email, photos and videos you share, comments and likes**. **Crash logs**, not linked to the person (sent to Sentry). With notifications switched on, Google Firebase gets an **ID for that phone** (device or other IDs, for app functionality). No analytics, no ads. Saved posts and onboarding answers stay on the device.
  - Shared: **none** by us.
  - Note in the form/notes that the app embeds **YouTube** videos and loads **map tiles from
    OpenFreeMap**; those third parties see the user's IP per their own policies.
  - Data in transit: encrypted (HTTPS only — enforced by `network_security_config.xml`).
  - Data deletion: yes, inside the app: Profile → Delete my account.
- [ ] **Content rating questionnaire (IARC)** — complete it; expect **Mature 17+** given
      nightlife / event / alcohol-adjacent content. The questionnaire result is authoritative.
- [ ] **Target audience** — declare the app is **not primarily for children**.
- [ ] **Ads** — declare **no ads**.
- [ ] **Sensitive permissions** — the app uses only `ACCESS_COARSE_LOCATION` (for "Near me"),
      `INTERNET`, `ACCESS_NETWORK_STATE` and `POST_NOTIFICATIONS` (asked only when somebody switches event news on). No precise-location declaration needed today.
      *(From 27 Jan 2027 Play asks for a declaration for **precise** location — N/A as long as you stay coarse-only.)*
- [ ] **Government / news / financial / health** declarations — all **No**.
- [ ] **Account deletion** — in the app (Profile → Delete my account). Play also asks for a web link: use the website's contact page.
- [ ] **User posts** — the app has report, block and team review (CRM → Photos → Posts from the app). Say so in the questionnaire.

### 1.2 Store listing (Console → Grow → Store presence → Main store listing)
- [ ] App name (max 30 chars), **short description** (max 80), **full description** (max 4000).
- [x] **App icon** 512×512: `store/google-play/icon-512.png`
- [x] **Feature graphic** 1024×500: `store/google-play/feature-graphic.png`
- [x] **Phone screenshots** (1080×1920; Play refuses anything taller than 2:1): `store/google-play/1-…` to `5-…`, made from the real app
- [ ] **Tablet screenshots** — optional now, becoming expected.
- [ ] **Foldable screenshots (3 required from April 2027)** — plan the captures now.
- [ ] Category, tags, contact email (required), website, support URL.

### 1.3 Release & signing
- [ ] Complete **Agreements, Tax, Banking** (free app still needs the free agreements).
- [ ] **Enroll in Play App Signing**; upload the AAB signed with the existing upload key
      (`secrets/rdl-upload.jks`, alias `rdl-upload` — see `secrets/README-KEYSTORE.txt`).
      *Play App Signing replaces the signing key, so update `assetlinks.json` with the
      **Play App Signing** SHA-256 afterwards (Console → Release → App integrity).*
- [ ] Confirm the uploaded bundle **targets API 36+** (already set — `targetSdk = 36`).
- [ ] Add release notes.
- [ ] **16 KB page size**: already verified aligned. *(Becomes enforced from ~Feb 2027.)*

---

## 2. App Store Connect (iOS)

- [ ] **Apple Developer Program membership** — USD 99/year, required. Nothing can be uploaded
      without it. Enroll as **Organization** if the seller name should be the company
      (needs a free **D-U-N-S number** + legal entity + domain website + work email).
- [ ] **Create the app record** with bundle ID `zw.co.rnbdancehalllovers.app` (exact match).
- [ ] **Agreements, Tax, Banking** — accept the free-app agreement.
- [ ] **App Privacy questionnaire** — must match `PrivacyInfo.xcprivacy`: no tracking; name, email, user ID, photos or videos and other user content, linked to the person, for app functionality; crash data, not linked to the person.
- [ ] **Age rating questionnaire** — Apple's new system; complete for every app.
- [ ] **Screenshots** — required for the **6.9"** and **6.5"** iPhone sizes (and iPad sizes if you enable iPad).
- [ ] **App information** — name (30), subtitle (30), description, keywords, support URL, marketing URL.
- [ ] **Privacy policy URL** — required.
- [ ] **Export compliance** — already answered in `Info.plist`
      (`ITSAppUsesNonExemptEncryption = false`).
- [ ] **Build must be made with Xcode 26 / iOS 26 SDK** (required since 28 Apr 2026) — the
      GitHub Actions workflow uses `latest-stable` Xcode 26, so this is handled.
- [ ] **Deployment target ≥ iOS 13** (required since 9 Sep 2026) — currently iOS 17.0.
- [ ] **Universal Links** — deploy `apple-app-site-association` (replace `TEAMID` with the real Team ID).
- [ ] **Test login for the reviewer** — an ordinary account made in the app, entered in App Review information.
- [ ] Submit for review; then use **TestFlight** for internal testers.

---

## 3. Legal — Zimbabwe (national standard)

- [ ] **POTRAZ Data Controller registration** under the Cyber and Data Protection Act
      [Chapter 12:07] and S.I. 155 of 2024.
- [ ] **Appoint a Data Protection Officer (DPO)** and publish their contact.
- [ ] **Privacy policy** published on the website covering:
  - What the apps/website collect (in-app, with an account: name, email, posts, comments and likes).
  - Third parties that receive data: hosting/CDN, **OpenFreeMap** (map tiles),
    **YouTube** (embedded players), email/SMS for ticket delivery (**Megaticket**), **Paynow** (payments).
  - User rights (access, correction, deletion) and how to exercise them.
  - Contact details and the DPO.
- [ ] Cookie/consent notice on the website where required.

---

## 4. Backend / deploy tasks

- [ ] Publish the two Digital Asset Links files (see `deploy/well-known/README.md`):
  - [ ] `https://rnbdancehalllovers.co.zw/.well-known/assetlinks.json` (Android)
  - [ ] `https://rnbdancehalllovers.co.zw/.well-known/apple-app-site-association` (iOS, no `.json` extension)
- [ ] Deploy **`/api/app/photos`** (the apps' photo feed endpoint).
- [x] Checkout goes through the website; card payments open when the Pesepay keys are saved in the CRM.
- [ ] Confirm the website serves **`/privacy`, `/terms`, `/returns`** — the app's Profile links to them.
- [ ] Remove the third-party **`api.country.is`** IP lookup from the web checkout, or disclose it
      in the privacy policy (it transmits the visitor's IP to a third party).

---

## 5. Assets to prepare (one folder to gather)

- [x] Play icon, feature graphic and phone screenshots: `store/google-play/`
- [ ] Android foldable screenshots (3) · tablet screenshots
- [ ] iOS screenshots (6.9" and 6.5")
- [x] Store text: `STORE-LISTING.md`
- [ ] Live privacy policy URL

---

## Verified in code already (no action)

| Item | Where |
| --- | --- |
| Android targets API 36 | `android/app/build.gradle.kts` |
| 16 KB page alignment | verified with `zipalign -c -P 16` |
| HTTPS-only networking | `res/xml/network_security_config.xml` |
| Backups / device transfer off | `AndroidManifest.xml` |
| Coarse location only (no precise) | `AndroidManifest.xml` |
| iOS privacy manifest | `ios/.../PrivacyInfo.xcprivacy` |
| iOS icon has no alpha | `AppIcon.appiconset/icon-1024.png` |
| No API keys or secrets in either app | both projects |
