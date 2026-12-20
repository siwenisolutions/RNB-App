# Deep-link files to publish on the website

Copy these to the **website** (rnbdancehalllovers.co.zw), served from the site root so the URLs are:

- `https://rnbdancehalllovers.co.zw/.well-known/assetlinks.json`
- `https://rnbdancehalllovers.co.zw/.well-known/apple-app-site-association`

Rules both stores enforce:
- Served over HTTPS with **no redirects**.
- `assetlinks.json` -> `Content-Type: application/json`.
- `apple-app-site-association` -> `Content-Type: application/json`, **no** `.json` extension, no redirects.

Before publishing:
1. `assetlinks.json` already contains the **release** signing certificate SHA-256 fingerprint:
   `20:4E:52:76:9B:22:F5:16:D1:D4:AB:F2:A6:12:AC:70:F4:04:FA:1D:C6:05:53:8D:0A:00:7C:F1:4B:15:B3:D1`
   If you switch to **Play App Signing**, Google re-signs the app with its own key — replace this
   fingerprint with the one shown in Play Console -> Release -> Setup -> App signing
   (add **both** the upload-key and the app-signing-key fingerprints).
2. `apple-app-site-association` still has the placeholder `TEAMID` — replace it with your
   10-character Apple Developer Team ID.
