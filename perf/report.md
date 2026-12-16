# Performance report

## Speed pass, 2026-12-15 (public pages)

Live since 2026-12-16 (3828bf7), together with 62f4a38 (`WarmLink`, lighter homepage on phones).

### Before and after, same machine

Production build, phone screen (412 px), CPU slowed 4x, 200 KB/s. LCP = when the main heading or
photo is on screen. "Photos" is the whole page scrolled to the end. One run per page, so FCP and
LCP vary by about 100 ms between runs; only larger changes mean anything.

| Page | LCP ms | Script KB | Font KB | Photos KB |
|---|---|---|---|---|
| / | 976 → 1108 | 244 → 246 | 84 → 73 | 474 → 388 |
| /events | 1036 → 1052 | 261 → 242 | 70 → 59 | 378 → 400 |
| /teams | 940 → 980 | 267 → 250 | 82 → 71 | 99 → 99 |
| /about | 1472 → 1276 | 271 → 249 | 96 → 85 | 1137 → 850 |
| /members | 2056 → 2036 | 232 → 210 | 70 → 59 | 1672 → 1389 |
| /alumni | 1048 → 980 | 255 → 233 | 70 → 59 | 1136 → 653 |
| /achievements | not measured | not measured | not measured | 836 → 491 |
| /blog | 5672 → 1080 | 234 → 212 | 307 → 264 | 155 → 118 |
| /blog/mridul… | 5400 → 1120 | 234 → 212 | 434 → 354 | not measured |

/events: time the page was frozen while loading (long tasks over 50 ms) 254 → about 65 ms.
CLS stays at 0.005 or less on all of these.

### Live before and after (https://nsusc.org, mobile, 2026-12-15 → 2026-12-16)

FCP, LCP and TBT are Lighthouse's simulated slow phone; "Seen LCP" is what the browser recorded
before that simulation. One run each; /about, /members and /teams were run twice, same result.

| Page | Score | FCP ms | LCP ms | Seen LCP ms | TBT ms | Total KB |
|---|---|---|---|---|---|---|
| / | 87 → 80 | 1586 → 1628 | 3644 → 3948 | 2139 → 1295 | 84 → 309 | 662 → 605 |
| /events | 75 → 87 | 1575 → 1244 | 4169 → 3944 | 1347 → 1458 | 384 → 109 | 593 → 559 |
| /teams | 85 → 83 | 1475 → 1252 | 4250 → 4627 | 1395 → 1181 | 7 → 57 | 693 → 649 |
| /about | 79 → 76 | 2512 → 1543 | 4547 → 5968 | 1475 → 1438 | 14 → 69 | 1074 → 860 |
| /members | 82 → 82 | 2224 → 1239 | 4199 → 4764 | 2123 → 1264 | 30 → 69 | 716 → 629 |
| /alumni | 82 → 80 | 2001 → 1311 | 4390 → 4611 | 1783 → 857 | 92 → 202 | 1349 → 993 |
| /blog | 74 → 83 | 1526 → 1567 | 6197 → 4492 | 3667 → 952 | 34 → 47 | 917 → 812 |

Open: the simulated LCP rose on /about (twice), /members and /teams although those pages got
lighter and first paint came sooner. Cause not found. With the connection and CPU really slowed
(200 KB/s, 4x), live /about shows its main text at 2.9 s and /blog its headline at 2.5 s.

### What changed

- **Blog headline:** the paper sheet was invisible in the HTML until the animation code loaded.
  It is now visible from the first paint and lands with a CSS animation (`.gz-land`) that follows
  the same spring. The only difference is that it no longer fades in over the first 0.2 s.
- **Events wall:** each year's row measured itself on load, which made the browser lay out all ten
  at once. A row is now measured just before it scrolls into view.
- **Homepage code on every page:** Next 14 merges chunk lists for the `app` route group, so plain
  server-side `next/link` / `next/image` in the footer and the 404 page (embedded in every page)
  pulled in the homepage's chunks. Both are client components now. **Keep it that way:** no
  server-rendered links, images or lucide icons in the (site) layout, `Footer` or `not-found`.
  Links use `components/ui/WarmLink`, which fetches a page when it's pointed at, not on load.
- **Fonts:** Inter and Newsreader trimmed to weights 400 to 800 (`app/fonts/README.md`).
- **Photo sizes:** album and alumni cards ask for the width their crop is really drawn at
  (`cropSizes` in `lib/portrait.ts`); the Gazette, trophy ledger, club reel and About photos no
  longer ask for the full screen width.
- **Crest:** 160 px and 640 px WebP copies replace the 60 KB PNG, and a file in `/public` has one
  address at every width, so it no longer downloads twice.

Screenshots before and after (home, About, blog, a story, members) differ by 0.05% of pixels or less.

## Speed pass, 2026-12-01 (admin auth, dashboard, fonts)

Commits 01ae632, 4cb8727, 27f9aad, 00c9f3b, cc5c369. Migration 0037 is applied in production.
Live since December 2026; "live after" was measured on 2026-12-15. The admin pages are still untimed.

### How it was measured

- **Local:** `PERF_ROUTES=... node perf/measure.mjs` on a production build on :3100.
  - Before = a3bed0a, after = cc5c369, same machine and settings.
  - Lighthouse 12, mobile = Moto G Power on slow 4G (simulated).
  - Built on Windows, these builds have no font preloads (an empty `next-font-manifest`; the
    Linux build on Vercel has them) and full-size photos (`NEXT_PUBLIC_IMAGE_VARIANTS` unset
    locally). Absolute numbers are therefore worse than production; the before/after
    difference is what counts.
- **Live:** the same script against https://nsusc.org (one mobile + one desktop load per
  route). PageSpeed Insights was out of its shared daily quota.
- **Cache:** `curl` twice per route. The second response is `X-Vercel-Cache: HIT` on all four
  routes; time after the TLS handshake on a HIT is 75–110 ms from Dhaka.

### Public pages (mobile)

| Route | Score local | FCP ms local | LCP ms local | Font KB local | Live before: score / FCP / LCP ms | Live after |
|---|---|---|---|---|---|---|
| / | 65 → 76 | 4064 → 1962 | 10668 → 6045 | 490 → 366* | 67 / 3391 / 7019 | 87 / 1586 / 3644 |
| /events | 66 → 82 | 2711 → 2110 | 7315 → 4223 | 198 → 75 | 72 / 2339 / 5776 | 75 / 1575 / 4169 |
| /teams | 71 → 76 | 2711 → 1960 | 8249 → 6516 | 212 → 88 | 76 / 2123 / 5606 | 85 / 1475 / 4250 |
| /members | 68 → 67 | 2560 → 1960 | 10531 → 7825 | 198 → 75 | 70 / 1583 / 5333 | 82 / 2224 / 4199 |

\* Lighthouse lays out the whole page for its full-page screenshot, so it still loads the
homepage Gazette's Newsreader (270 KB). Real visitors now load it only when they scroll to the
Gazette (checked in Chrome: `document.fonts` shows it unloaded until then).

TTFB is 9–18 ms locally and the pages are served from the CDN cache live, so the remaining
mobile LCP is download and render time, not the server:
- **LCP element:** the big heading text on /, /events and /teams; a member portrait on /members.
- **Images:** all come from the rate-limited `pub-….r2.dev` host (see "Still to do").

### Admin

Admin pages need a signed-in, two-step-verified session, so they couldn't be timed here: the
Chrome used for testing wasn't signed in, and Claude doesn't type passwords. These are the
**round trips** a page waits on, counted from the code:

| | Before (a3bed0a) | After |
|---|---|---|
| Middleware | `getUser()`: 1 Auth server call | `getClaims()`: 0 (JWT checked locally against the ES256 keys; the key list is cached) |
| Layout + guards | `getUser()` ×3, `is_admin()`, admins row: 5 calls, one after another | admins row: 1 query, shared by the layout, page and actions (React cache) |
| Pages calling `adminProfile()` again | + `getUser()` + admins row: 2 more | 0 (cached) |
| Control Room data | panel, then 16 queries in parallel (2 waves), then record titles | 1 summary call + events + stands + feed in one parallel wave, then record titles |
| Fitness check | 5 queries (every story's full text, all events, teams, all players) + role + backup: 3 waves, blocking the page | registration + backup; summary and events reused; streams in under Suspense |
| Navigation | blank until the server answers | the route's skeleton (loading.tsx) at once |

From Tokyo (Vercel hnd1 → Supabase ap-northeast-1), an Auth `getUser()` is typically 20–60 ms
and a PostgREST query 5–20 ms. The six serial calls removed before any page data should take
roughly 100–250 ms off every admin page.

**To be measured after deploy**, with the browser's Navigation Timing in a signed-in tab:
`/admin/dashboard/home`, `/admin/dashboard/members`, `/admin/dashboard/events`, and an edit page.

### Targets

| Target | Status |
|---|---|
| Admin TTFB < 400 ms | expected; to be confirmed after deploy |
| Skeleton < 100 ms on navigation | done: every admin route has loading.tsx (shown without a server round trip) |
| Public TTFB < 200 ms cached | met: CDN HIT on every route, 75–110 ms after the handshake from Dhaka |
| Public LCP < 2.0 s mobile (Lighthouse) | **not met**: 4.2–7.8 s locally (pessimistic, see above), 5.3–7.0 s live before deploy. The rest needs a media domain on Cloudflare's cache (see "Still to do"), and smaller JS on /members. |

### What changed

- **Admin session** (`lib/admin/session.ts`): `getAdminSession()` runs once per request.
  - The user and MFA level come from `getClaims()`.
  - "Is an admin" is the account's own admins row.
  - `adminGate`, `adminProfile`, `requireAdmin`, the layout, `/admin`, Admins and the history
    actions all read it.
  - The middleware only refreshes the session and redirects signed-out visitors.
- **Dashboard:** `admin_dashboard_summary()` (migration 0037, security invoker, signed-in only)
  replaces ~20 queries. The Control Room and the Fitness check share it and one events query.
- **Admin lists:**
  - explicit columns on members, alumni, class years, Gazette, panels, partners and the Home
    event menu;
  - members loads its panel and members together;
  - Restore and Undo no longer call `router.refresh()`;
  - the palette search waits 250 ms.
  - Not changed, on purpose:
    - edit pages fetch one whole row, which the form needs;
    - /events reads full rows for the hub's status and results logic;
    - grouped, drag-ordered lists (members by tier, alumni by panel, players by squad) aren't
      paginated, because reordering needs the whole group, and the largest has 143 rows. The
      audit log is already paginated.
- **Fonts:**
  - Noto Sans Bengali from Google (two files, 131 KB on every page) is replaced by an 8.5 KB
    subset (`app/fonts/`). It renders identically (screenshots compared).
  - The homepage Gazette uses `content-visibility: auto`, and its headline wipe counts lines
    only near the screen, so Newsreader no longer loads with the page.
- **Region:** `vercel.json` pins `hnd1`, which the project already used.

### Checked, no change needed

- Every public route is static or ISR and served from cache. There are no `cookies()` or
  `headers()` calls or cookie clients on public routes; the middleware runs only on `/admin`.
- Above-the-fold content renders without JavaScript (tested with JS off). The only elements
  starting at `opacity: 0` are decorative: card glare, a hover hint, the nav glass.
- Admin list thumbnails use the 96 px stored copy through the image loader.
- Fonts: Inter and Barlow Condensed on every page. Anton appears only in the /teams and
  /achievements headings. Newsreader is used only by the Gazette and the blog. All are woff2,
  Latin subset.

### Still to do

- **After deploy:**
  - time the four admin pages in a signed-in tab.
- **Code, optional:**
  - AVIF copies (the stored sizes are WebP, with no optimizer);
  - Newsreader's optical-size axis (a smaller file, but a slight change in letter shapes, so
    it's left alone).


Before → after on a production build, measured with `node perf/measure.mjs` (Lighthouse 12, simulated throttling: **mobile** = Moto G Power on slow 4G, **desktop** = desktop preset). The baseline is commit 3f12d97, before any performance work; see [baseline.md](baseline.md). "Server ms" is the response time from localhost (render or cache), so it shows render cost, not network distance.

The **final** column (after commit 0636b1c) ran with sized images switched on (`NEXT_PUBLIC_IMAGE_VARIANTS=1`), served from a local copy of the bucket with the same immutable cache header, because writing the copies to the production bucket is waiting on the admin (see "Still to do"). Everything else is the code as committed.

## Before → after (mobile unless marked)

| Route | Score mobile | Score desktop | Server ms | FCP ms | LCP ms | CLS | TBT ms | HTML gz KB | JS KB | Image KB | Font KB |
|---|---|---|---|---|---|---|---|---|---|---|---|
| / | 65 → 71 | 91 → 97 | 379 → 18 | 4071 → 3311 | 9246 → 5864 | 0 → 0.005 | 41 → 68 | 21 → 23 | 197 → 243 | 1661 → 347 | 483 → 351 |
| /events | 73 → 84 | 95 → 99 | 332 → 30 | 2566 → 1809 | 5933 → 4034 | 0 → 0 | 94 → 146 | 50 → 56 | 233 → 260 | 455 → 78 | 195 → 63 |
| /events/ncc/2026 | 81 → 87 | 99 → 99 | 312 → 11 | 1960 → 1960 | 4847 → 3776 | 0 → 0 | 1 → 19 | 10 → 22 | 220 → 261 | 175 → 34 | 143 → 75 |
| /teams | 73 → 82 | 96 → 98 | 310 → 12 | 2412 → 1959 | 6600 → 4476 | 0 → 0.001 | 27 → 85 | 21 → 23 | 215 → 265 | 1062 → 180 | 195 → 75 |
| /teams/football-men | 68 → 85 | 78 → 99 | 344 → 25 | 2411 → 1659 | 17852 → 4334 | 0 → 0 | 42 → 10 | 34 → 39 | 219 → 264 | 2271 → 368 | 128 → 63 |
| /achievements | 73 → 85 | 95 → 99 | 307 → 14 | 2410 → 1808 | 6450 → 4239 | 0 → 0 | 16 → 4 | 23 → 24 | 234 → 247 | 1220 → 402 | 195 → 63 |
| /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026 | 74 → 82 | 95 → 100 | 298 → 24 | 2109 → 1809 | 7102 → 4595 | 0 → 0.071 | 2 → 22 | 14 → 16 | 225 → 249 | 1005 → 140 | 125 → 60 |
| /about | 69 → 83 | 79 → 98 | 475 → 21 | 2561 → 1958 | 15726 → 4332 | 0 → 0 | 23 → 30 | 35 → 46 | 220 → 232 | 2213 → 170 | 210 → 78 |
| /alumni | 86 → 86 | 92 → 99 | 331 → 15 | 2260 → 1659 | 3920 → 4145 | 0 → 0 | 3 → 8 | 34 → 36 | 222 → 253 | 2207 → 819 | 195 → 63 |
| /members | 73 → 73 | 69 → 97 | 456 → 19 | 1960 → 1658 | 7817 → 4896 | 0 → 0 | 44 → 362 | 35 → 36 | 217 → 229 | 1293 → 413 | 128 → 63 |
| /blog | 69 → 74 | 93 → 98 | 306 → 26 | 3311 → 3160 | 7565 → 5410 | 0 → 0 | 31 → 20 | 20 → 21 | 217 → 235 | 398 → 114 | 319 → 302 |
| /blog/mridul-futsal-league-bangladesh-2026 | 66 → 68 | 93 → 97 | 432 → 8 | 3911 → 3910 | 8803 → 6535 | 0 → 0 | 0 → 10 | 14 → 15 | 214 → 235 | 612 → 154 | 446 → 429 |
| /contact | 73 → 82 | 94 → 99 | 427 → 17 | 2561 → 2409 | 6820 → 4301 | 0 → 0 | 0 → 19 | 23 → 30 | 226 → 241 | 421 → 28 | 234 → 169 |

## By phase (mobile, ms)

| Route | LCP base | LCP ph1 | LCP ph1–4 | LCP final | FCP base | FCP ph1 | FCP ph1–4 | FCP final |
|---|---|---|---|---|---|---|---|---|
| / | 9246 | 9324 | 8550 | 5864 | 4071 | 4074 | 3323 | 3311 |
| /events | 5933 | 5982 | 5217 | 4034 | 2566 | 2561 | 1814 | 1809 |
| /events/ncc/2026 | 4847 | 5296 | 4854 | 3776 | 1960 | 1966 | 1667 | 1960 |
| /teams | 6600 | 6342 | 6056 | 4476 | 2412 | 2413 | 1960 | 1959 |
| /teams/football-men | 17852 | 17241 | 14668 | 4334 | 2411 | 1964 | 1907 | 1659 |
| /achievements | 6450 | 8737 | 6227 | 4239 | 2410 | 2114 | 2835 | 1808 |
| /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026 | 7102 | 7301 | 7455 | 4595 | 2109 | 2110 | 1660 | 1809 |
| /about | 15726 | 15824 | 15113 | 4332 | 2561 | 2559 | 1959 | 1958 |
| /alumni | 3920 | 8298 | 8194 | 4145 | 2260 | 2261 | 1509 | 1659 |
| /members | 7817 | 7925 | 7654 | 4896 | 1960 | 1961 | 1660 | 1658 |
| /blog | 7565 | 7725 | 7730 | 5410 | 3311 | 3311 | 3163 | 3160 |
| /blog/mridul-futsal-league-bangladesh-2026 | 8803 | 9214 | 9074 | 6535 | 3911 | 3914 | 3760 | 3910 |
| /contact | 6820 | 6918 | 6410 | 4301 | 2561 | 2562 | 2410 | 2409 |

("ph1–4" is phases 1, 2 and 4 with full-size images; "final" adds the sized images.)

## What changed, by phase

| Phase | Commit | Change |
|---|---|---|
| 0 | 2d8b3eb | Speed Insights (real-user LCP/INP/CLS/TTFB by route), bundle analyzer, `perf/measure.mjs`, Lighthouse CI on pull requests with the budget as assertions |
| 1 | e16846f | Every public page is static with ISR (events and home 5 min, the rest hourly) and generateStaticParams. Public reads use a cookie-less cached client with tags; every admin save and every congrats/clap revalidates its tag. Address-bar state is read in the browser. Server response 300–475 ms → 4–17 ms; all pages cache HITs with `s-maxage … stale-while-revalidate` |
| 2 | 4f626b2, a22386f | Nothing above the fold starts at opacity 0 (the route fade runs only on in-app navigation; CSS reveals only hide sections that start below the fold). Fixed the trophy room rendering only in the browser (CLS 0.86 → 0) |
| 3 | c536c53 | Uploads stored at 96–1280 px with immutable caching; custom next/image loader; backfill script; `NEXT_PUBLIC_MEDIA_URL` for a custom domain |
| 4 | 2cf931e | Two families on every page (Inter + Barlow 600–800); the Geist Sans/Mono .woff files are gone; the Gazette serif and Bengali load only where used |
| 5 | 12ca5ac | Member contact details load when a card is opened, not in the Members page HTML |
| 6 | 0819ce5 | Navbar and footer prefetch on hover/touch, not all nine pages at load |
| 7 | 4d81d37 | Proposed indexes (`docs/proposals/perf-indexes.sql`) |
| 9 | 0636b1c | Framer Motion features load after hydration (LazyMotion; first-load JS about 14 KB lighter); the events scoreboard and members deck wait for idle and pause off screen; compositor-only dimming, SVG grain, no phone foil drift; one high-priority image per page; a 960px image size; the blog's mono font isn't preloaded. /events TBT 422 → 146 ms |

## Budget check (final, mobile)

| Budget | Result |
|---|---|
| TTFB < 200 ms (cached) | **Met** on every page (6–16 ms from cache; on Vercel this is a CDN hit) |
| CLS < 0.05 | **Met** on 12 of 13. The achievement report measured 0.071 here (0 in the previous run; it varies) |
| HTML < 60 KB gzip | **Met** on every page (max 56 KB, /events) |
| Fonts < 120 KB | **Met** on 10 of 13 pages (60–78 KB). Not met: the homepage (351 KB) and the blog pages (302–429 KB), which carry the Gazette's own display and serif fonts |
| LCP < 2.0 s, FCP < 1.2 s | **Not met.** LCP 3.8–6.5 s, FCP 1.7–3.9 s (from 3.9–17.9 s and 2.0–4.1 s) |
| JS < 130 KB | **Not met.** First-load JS from the build is 167–185 KB (was 181–205 KB); Lighthouse counts 229–265 KB because it includes the animation chunk that loads after hydration. Next's own runtime is about 88 KB of that on every page |
| TBT < 150 ms | **Met** on 12 of 13 (most under 35 ms). /members is 362 ms: ninety album cards hydrating |
| Lighthouse ≥ 90 mobile / ≥ 98 desktop | Desktop 97–100 on every page. Mobile 68–87 (from 65–86) |

## Checks

- Repeat requests are cache HITs (`x-nextjs-cache: HIT`, `s-maxage=300|3600, stale-while-revalidate`).
- Image requests no longer go to the full-size r2.dev files once the sized copies are on. The r2.dev host still appears in the HTML as data (the stored URLs) until `NEXT_PUBLIC_MEDIA_URL` is set.
- At most 2 font families on every page except the Gazette (blog) pages.
- No above-the-fold element starts at opacity 0 in the server HTML. The remaining `opacity:0` matches are below-the-fold or hover-only elements.

## Still to do

- **Run the image backfill** (needs the admin; see ADMIN-NOTE.md), then set `NEXT_PUBLIC_IMAGE_VARIANTS=1` on Vercel. Until then the live site serves full-size originals.
- **Custom domain for the bucket**: connect R2 to a domain such as media.nsusc.org in Cloudflare and set `NEXT_PUBLIC_MEDIA_URL`. pub-….r2.dev is rate-limited.
- **JS under 130 KB**: framer-motion already loads lazily (domMax after hydration). Getting further means rewriting the remaining animations in CSS, or splitting the Members album so its ninety cards hydrate as they scroll into view.
- **Gazette fonts**: the blog and the homepage Gazette use four extra families (blackletter masthead, Playfair, JetBrains Mono, Newsreader). Trimming their weights would bring those pages under the font budget.
- **Region**: keep Vercel functions near the Supabase project (its region couldn't be read from here). Since pages are served from the CDN, this only affects background rebuilds.
- **Database indexes**: run `docs/proposals/perf-indexes.sql` (a small gain now that reads are cached).
