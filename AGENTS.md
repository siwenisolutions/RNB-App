# Read this first if you are an AI working on this code

These are the **R&B Dancehall Lovers** apps: the web app in `public/`, Android in `android/` and iPhone in `ios/`, built by Siweni Innovative Solutions.

## The rules, in order

1. **Change only what was asked.** Do not restyle, rename, move, tidy or "improve" anything else. Working code, content, data and screens stay exactly as they are.
2. **Read before you write.** Find the code that already does the job and extend it. If a helper exists, use it. Never add a second copy of something.
3. **When you replace something, delete the old version in the same commit**: markup, styles, scripts, settings, routes. No commented-out code, no `old`/`v2` files, no overrides stacked on top of old rules. An old rule left behind comes back later, and that has already happened here.
4. **Search the whole repo for a colour, class, label or function before and after changing it.** Every place that shows it must match.
5. **One design.** Use the colours, fonts, spacing, buttons, tags, pop-ups and icons that are already there. Do not bring in a new library or a second style of the same component.
6. **Never mix databases.** Each project has its own (see below). Never point one project at another's database, copy tables across, or create a second database because the first is hard to reach.
7. **Never delete or overwrite live data** (rows, tables, photos, tickets, orders) unless the owner names exactly what must go. Database changes only add: `ADD COLUMN IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`.
8. **No fake things.** No sample data, test tickets, pretend payments, invented numbers or reviews, and no "coming soon". If something cannot work yet, leave it out and tell the owner.
9. **No secrets in the code.** Keys, passwords and tokens live in the hosting dashboard. Never print, commit or paste one. Card numbers never touch our servers.
10. **Test before you publish**, on a phone size (390 wide) and a computer (1440 wide), and look at the pictures. Then check that the publish itself succeeded: a push is not live until the build is green.

## How it must look and read

- No shadows, except on buttons and pop-ups. Rounded button edges. No emojis: line icons only, and real company logos.
- Real photos of the brand only. Never stock pictures.
- Plain words. Short labels. No technical words on any screen, and no hints or subheadings that nobody needs.
- Messages slide in at the top and go away. Important questions open in the middle.
- People stay inside the product: outside pages open in the in-app browser.
- Every tap target is at least 44 pixels high. Nothing may scroll sideways on a phone.

## Seasonal themes

`season.js` picks the theme from the date in Zimbabwe (New Year, Christmas, Valentine's, Easter, Independence Day, Halloween). It only adds decoration; it never changes layout or brand colours. The same file is used in the website, the R&B app and Mukoto. Change it in one place and copy it to the others. Preview any season with `?season=christmas`.

## This project

| | |
|---|---|
| Database | None of its own. Everything comes from the website's API (`/api/app`), which reads the Neon project **rnb**. Never give the app its own copy of events, prices or tickets. |
| Three apps, one look | A change people can see in the web app must also be made in Android and iPhone in the same piece of work. |
| Version | Raise every `?v=` in `public/index.html` together, or phones keep the old app. Store versions: `versionCode` (Android) and `CURRENT_PROJECT_VERSION` (iPhone). |
| Login | The website's own account, email and password, through `/api/app`. No pretend sign-ins: Google, Apple or phone may only be added when they really work. |
| Tickets and payments | One page, the website's `/account?view=payments`, opened from all three apps. |
| Paying | The website's own checkout, opened inside the app. Never build a second one. |
| Publish | Web app: push to `main`. Cloudflare (account rnbdance, Worker `rnb-app`) publishes it to app.rnbdancehalllovers.co.zw. Android and iPhone: the tests run on every push that touches them. |

### Things that must stay as they are

- Likes, comments and people's posts have one copy, on the website (`/api/app/feed`, `likes`, `comments`, `posts`). Web: `social.js`. Android: `Social.kt`. iPhone: `Social.swift`. Never keep them on the phone, and never change how a post's key is made (`keyOf` in `social.js`).
- Follows, blocks, saved posts, tags, profiles and alerts live on the website (`people.js` there), never only on the phone. A team member acts as R&B Dancehall Lovers by switching account (`S.as` in `social.js`).
- **The look is Mukoto's**, chosen by the owner on 28 December 2026: black, white and grey, the system font, Mukoto's icons, the black bottom bar with a white circle, the logo top left and round buttons top right (back is on the right too). Buttons, chips and rings stay black. Words carry the R&B colours: big titles through `hue()`, section headings through `secHead`; the colours are `--w1` to `--w5` in index.html, deep on light screens and bright on dark ones. Music follows Spotify's layout in light colours (never its logo); the player (player.js) has the controls first, then live chat, lyrics, artist and song details, and only the listening room is dark. Never put lyrics text in the app without a licence, notifications follow Instagram's list, and the feed's search bar opens Explore (explore.js).
- **The business side** (business.js) has Mukoto's five tabs: Home, Map, Reels, Orders and Business Hub. It opens only for people the team invited (CRM, Vendors) and for the R&B team; nobody else sees a way in. A business is an account of its own: on the business side `actingAs()` (social.js) is `business`, so the profile, posts, likes and followers are the business's, never the person's. Its figures come only from `/api/app/organiser`; never add sample numbers.
- **Picture banners** are in banner.js, one list per screen, with real photos only.
- **Reels must play inside the app.** Instagram does not allow that, so its links are left out. The start screen has no slogan. Build new screens from `topBar`, `pageTitle`, `secHead`, `roundBtn` (app.js), `.htags`, `.hc`, `.evc`, `.pr`. Android and iPhone still have the older look.
- Items without a price open WhatsApp. Items with a price open the checkout.
