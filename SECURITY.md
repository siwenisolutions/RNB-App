# Security notes: RnB Dancehall Lovers app

The app is a static site with no backend yet. Everything below marked **client-side** is defence in depth only: a determined attacker controls their own browser, so every rule that protects money, tickets or accounts must also be enforced on a server before launch.

## Already in the app

| Area | What is in place |
| --- | --- |
| Content Security Policy | `<meta>` CSP in `index.html`. It allows scripts only from this site plus the two music APIs, blocks plugins (`object-src`), locks `base-uri` and `form-action`, and upgrades insecure requests. There are no inline scripts or inline event handlers. |
| Security headers | Listed in `render.yaml`. Add them in the Render dashboard (Settings > Headers) unless the service is moved to a Blueprint. |
| Clickjacking | The app will not render inside another site's frame (frame-buster in `js/security.js`). The real fix is `frame-ancestors 'none'` / `X-Frame-Options: DENY` from the headers. |
| XSS | All user text is HTML-escaped on render. Third-party music data is cleaned and its links are host-allowlisted. Profile links must be http(s). |
| Spoofing | Names, captions, comments and messages have control characters, invisible characters and right-to-left overrides stripped. Brand, staff and admin usernames are reserved. |
| Passwords (client-side) | PBKDF2-SHA256 with 210,000 rounds and a random 16-byte salt. Old hashes are upgraded on the next login. Rules: at least 10 characters, not a common password, not containing the email or name. Comparison runs in constant time. |
| Brute force (client-side) | 5 wrong passwords triggers a lockout of 30 s, then 1 min, 5 min, 15 min and 1 h. Phone codes are crypto-random, expire after 10 minutes, allow 5 tries and have a 30 s resend cooldown and 3 sends per 10 minutes. |
| Account enumeration | Login and password-reset messages never say whether an email has an account. |
| Bots | Honeypot field and minimum fill time on the sign-in forms. |
| Spam and scams | Rate limits on comments (6/min, 40/h), messages (10/min), posts (5 per 10 min), follows (30/min), checkouts and payments. Scam phrases and links are blocked, as are duplicate messages and all-caps shouting. |
| Scalping (client-side) | At most 10 tickets per event per account. |
| Sessions | Sessions expire after 30 days, or after 14 days of not opening the app. Logging out clears messages and per-session data. |
| Uploads | Allowlisted types (JPG, PNG, WebP, HEIC, GIF, MP4, MOV, WebM) with size limits. SVG and HTML are refused. Photos are re-encoded, which strips EXIF data such as GPS location. |
| Card form | Test mode only. Inputs have `autocomplete=off`. Card data is held in memory only, never stored, and wiped when the sheet closes or the page is hidden. |
| Storage hygiene | Oversized or corrupted `rdl_*` keys are discarded at start-up. |
| Supply chain | All libraries are vendored and served from this site (MapLibre 4.7.1, qrcode). The unused jsQR scanner library was removed. |
| Self-XSS | A console warning tells users not to paste code from strangers. |

## Must be built before real users and real money (blocking)

1. **Ticket signing key is public.** `js/qr.js` signs QR codes with an HMAC key that ships in the browser and sits in a public GitHub repo, so anyone can forge tickets. Move signing to the server (Ed25519 private key in an environment variable). Gate devices verify with the public key and redeem each ticket once against the database.
2. **Accounts are device-local.** Use a real identity provider with the server-side session cookie set to `HttpOnly; Secure; SameSite=Lax`. Options: Supabase Auth, Neon Auth, Clerk or Auth0. Social logins and SMS codes are demo-only until then.
3. **Payments are simulated.** Integrate Paynow and/or Stripe on a server. Card numbers must go into the provider's hosted fields or hosted page, never this app's own form. Confirm payment with server-to-server webhooks that are signature-checked and idempotent. Issue tickets only after a confirmed webhook.
4. **Server-side enforcement** of every client-side limit above: rate limits per account and per IP, ticket caps per event, lockouts, content filters and moderation queues.
5. **Bot protection** on sign-up, login and checkout with Cloudflare Turnstile or hCaptcha, verified on the server.
6. **Security headers** set at the host (see `render.yaml`).
7. **Organiser roles.** Organiser accounts (events, ticket tiers, merch) are switched on per device today. On the server, only staff-verified accounts may publish, and every publish, edit and cancellation must be checked against that role and logged.
8. **Refunds.** Ticket cancellation marks the ticket void in the app. Real refunds must go through the payment provider's refund API, and gates must reject voided tickets.
9. **Repository hygiene:** make the GitHub repo private, enable secret scanning and Dependabot, and protect the `main` branch.

## Reporting

Before launch, publish `/.well-known/security.txt` with a monitored security contact address.
