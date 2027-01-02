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
- Real photos of the brand only. Never stock pictures (only the party game cards may use outside photos).
- Plain words. Short labels. No technical words on any screen, and no hints or subheadings that nobody needs.
- Messages slide in at the top and go away. Important questions open in the middle.
- People stay inside the product: outside pages open in the in-app browser.
- Every tap target is at least 44 pixels high. Nothing may scroll sideways on a phone.

## Seasonal themes

`season.js` picks the theme from the date in Zimbabwe (Christmas, Valentine's, Easter, Independence Day, Halloween). It only adds decoration; it never changes layout or brand colours. The same file is used in the website, the R&B app and Mukoto. Change it in one place and copy it to the others. Preview any season with `?season=christmas`.

## This project

| | |
|---|---|
| Database | None of its own. Everything comes from the website's API (`/api/app`), which reads the Neon project **rnb**. Never give the app its own copy of events, prices or tickets. |
| Three apps, one look | **The phone apps show the web app itself** (the owner's choice, 1 January 2027: everything 1:1). `public/` is packed inside both apps when they are built, so a screen is changed once, in `public/`. Never build a second copy of a screen in Kotlin or Swift. |
| What the phones add | Only what a browser cannot do there: back button and edge swipe, location, camera, files, sharing, saving, notifications, the clock's colour and links that open the app. The bridge is `phone/phone.js` (the same file in Mukoto: change one, copy it to the other) and `phone/app.js` (this app only). Android: `MainActivity.kt`, `WebFiles.kt`, `Phone.kt`. iPhone: `ios/RnBDancehallLovers/App/`. |
| Version | Raise every `?v=` in `public/index.html` together, or phones keep the old app. Store versions: `versionCode` (Android) and `CURRENT_PROJECT_VERSION` (iPhone). People on phones get a change to the web app with the next version in the stores. |
| Login | The website's own account, email and password, through `/api/app`. No pretend sign-ins: Google, Apple or phone may only be added when they really work. |
| Tickets and payments | One page, the website's `/account?view=payments`, opened from all three apps. |
| Paying | The website's own checkout, opened inside the app. Never build a second one. |
| Publish | Web app: push to `main`. Cloudflare (account rnbdance, Worker `rnb-app`) publishes it to app.rnbdancehalllovers.co.zw. Android and iPhone: both are built and then used like a tester would on every push that touches them or `public/` (`.github/scripts/android-walk.py`, `ios/RnBDancehallLoversUITests/Walkthrough.swift`). Read `tester.txt` and look at the pictures on the branches `app-test-android` and `app-test-iphone`. |

### Things that must stay as they are

- Likes, comments and people's posts have one copy, on the website (`/api/app/feed`, `likes`, `comments`, `posts`). They are in `social.js`. Never keep them on the phone, and never change how a post's key is made (`keyOf` in `social.js`).
- Follows, blocks, saved posts, tags, profiles and alerts live on the website (`people.js` there), never only on the phone. A team member acts as R&B Dancehall Lovers by switching account (`S.as` in `social.js`).
- **The look is Mukoto's layout in bright R&B colours**, chosen by the owner on 28 December 2026: light screens, a white bottom bar with a lime circle, the logo top left and round buttons top right (back is on the right too). **No black buttons**: main buttons are lime with black words, selected tags are yellow, round shortcuts and game cards go through the six colours `--yel --pink --sky --org --mint --lil`. Words are black on light and white on dark; only icons carry `--w1` to `--w5`. Boxes in a form never touch (12px or more). Never put lyrics text in the app without a licence. Headings, their icons and the line under them are all black. Every search bar is the same one (`askBar`). Merch cards have no button, the card itself opens the piece. **Every block on a page has a heading with an icon and one line under it saying what it is for** (`secHead`). **Home, Feed, Tickets and Merch open with a picture header** (the owner's choice, 29 December 2026; `heroTop` in app.js): a photo of our nights, the logo with no page name beside it, white words, pink for the main or chosen button, white for the others, one lime circle, and the light page curving over its foot. Nothing sits between that curve and the first heading: the header gives up its last 22px. Feed runs Search, Stories, Highlights, Posts for you. Every piece of merch has a like (the same one as on its post, key `m<id>`), and the last three added are marked New in (`newIn` in app.js). Notifications follow Instagram's list, and the feed's search bar opens Explore (explore.js).
- **Music** (songs.js draws it, music.js finds and plays it): the page goes featured playlists (Spotify), the fan of covers (`fanHTML`, the first of `SHELVES`), round playlist cards, numbered picks, artists, a wall of albums (`openAlbums`: albums and playlists, search, sort, two sizes), then a row for each remaining Deezer playlist in `SHELVES`; lists load more as people scroll; the search uses Apple's catalogue, R&B, soul, reggae and dancehall only. A song keeps its number in `RDLMusic.tracks`, so only ever add with `RDLMusic.add`. Deezer links expire in 15 minutes and are renewed when played. The mini player, player and live chat take their colours from the cover (`songVars`). The live chat is light, with a colour for each person.
- **Reels show only R&B Dancehall Lovers**: the website's video, the CRM's TikTok and YouTube links, and what the R&B account posts. Members' reels stay on their own profiles.
- **Party games** (games.js) are made and run by others and open in a frame. Each card is filled by a real photo of what the game is like, from Unsplash (`im`): the owner's choice, and the one place where outside photos are used. Never drawings, never event photos. Only games from established makers (the owner's choice; small unknown sites were taken out on 29 December 2026). 2048 (MIT) and Hextris (GPL v3) are open source and kept in `public/games` with their licence files, which must stay, as must the makers' names; adverts, tracking and share links were taken out. `/games/*` has its own rules in `_headers`: our app may frame it and it may load nothing from outside. To add one, find its photo, name its maker at the foot of the page, check that it opens and plays inside another site and needs no account, and add its address to `frame-src` in both `_headers` and index.html. Left out after testing: StopotS (cut off on a narrow screen), Ludo King and Smash Karts (would not load in the test browser), gartic.io, Akinator, Quick Draw, Blooket and cardgames.io (block other sites). Do not add without the maker's permission or a paid plan: PlayingCards.io (its terms forbid framing), papergames.io (sells use inside other apps), GameDistribution (needs the owner's own publisher account, and does not allow native apps). **People choose: play online, or download the maker's own app** (`d`, checked store ids; Codenames, Kahoot and Little Alchemy 2). Never link to a copy: the "Gartic Phone" app in the App Store is by another company. 2048 and Hextris are inside the Android app and play without internet. The terms of the other framed games say nothing clear about use inside a business's app: the owner should ask the makers.
- **`RDLMend`** (errors.js) fetches every file fresh and reopens the app, once per visit, when files from two versions got mixed. That mix is what stopped Tickets from opening.
- **Social links on profiles** (links.js) use each company's real logo. The website cleans and keeps them (`sociallinks.js`); the boxes on Edit profile show once it sends `links`. R&B starts with the links set in the CRM.
- **Only R&B Dancehall Lovers posts merch and tickets** (`canPromo` in create.js, and the website enforces it): the Merch and Tickets modes, the two tag rows and the ticket sticker show only when acting as that account. No other account, businesses included, may add events or merch.
- Picture headers (the owner's choice, 2 January 2027): all the same height as Home's, no row of buttons on any of them, and the words stand at the foot, level with Home's green Map button (`.hrow`). Each page's buttons are the first thing under its header or its search bar: What's on, My tickets and Map on Tickets, Posts, Reels, Music and Find people on Feed (`feedBtns`), the Merch types above Featured.
- The feed has no All posts and Following tags. It is one feed of everyone's posts, ordered by taste.js: who you follow, people who like what you like, then what is new and liked. It only changes the order and never leaves a post out.
- Suggested people come from the website (`taste.js` there): music, reels and posts in common, with the reason in words. A private account is never suggested, and Settings and privacy has the switch.
- Accounts work like Instagram's: one person per username, email and phone number (the website enforces it), log in with any of the three, and several accounts stay logged in on one phone (`accounts`, `use` in auth.js; Switch accounts, Add account). When two profiles share an email or number the app asks once which to use (`sameDetails` in organiser.js). Never show another person's full username there.
- The start screen and the pages after it use daytime photos only, and no photo twice (`OB` in onboarding.js). The photos blur as the logo comes up.
- Tickets are sold by us only. Megaticket was taken out on 2 January 2027.
- Changing account is in the menu on the profile, Switch accounts. Nothing on the profile itself.
- An approved business adds its own products (+ button, Product). The team puts each one live in the CRM.
- **Vendors** (vendors.js) closes the Merch and Tickets pages. It lists only what the website sends in `vendors`: stalls and business accounts the team approved in the CRM. With none, only the Apply card shows. Never add sample vendors, phone numbers or emails.
- **The business side** (business.js) has Mukoto's five tabs: Home, Map, Reels, Orders and Business Hub. It opens only for people the team invited (CRM, Vendors) and for the R&B team; nobody else sees a way in. A business is an account of its own: on the business side `actingAs()` (social.js) is `business`, so the profile, posts, likes and followers are the business's, never the person's. Its figures come only from `/api/app/organiser`; never add sample numbers.
- **Picture banners** are in banner.js, one list per screen, with real photos only.
- **Reels must play inside the app.** Instagram does not allow that, so its links are left out. The start screen (onboarding.js) is drifting photos of our nights with the logo, no slogan; it stays up with Get started and Log in until someone is logged in. After it come four bright pages, then three questions whose answers (`S.prefs`) order Home and pick the music. Build new screens from `topBar`, `pageTitle`, `secHead`, `roundBtn` (app.js), `.htags`, `.hc`, `.evc`, `.pr`.
- Items without a price open WhatsApp. Items with a price open the checkout.

## Added 2 January 2027
- Every `<script>` in `public/index.html` has `defer`, so they download together instead of one after the other. Keep it, and keep their order.
- Browsers keep `/js/*` for a year. A change only reaches people when every `?v=` in `public/index.html` is raised.
- Any text from the website or from another person goes through `esc()` where it is shown. Post media sends `k`; add it to the picture's address (`mediaOf` in `social.js`).
