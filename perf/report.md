# Performance report

Before → after on a production build, measured with `node perf/measure.mjs` (Lighthouse 12, simulated throttling: **mobile** = Moto G Power on slow 4G, **desktop** = desktop preset). The baseline is commit 3f12d97, before any performance work; see [baseline.md](baseline.md). "Server ms" is the response time from localhost (render or cache), so it shows render cost, not network distance.

The **final** column ran with sized images switched on (`NEXT_PUBLIC_IMAGE_VARIANTS=1`), served from a local copy of the bucket with the same immutable cache header, because writing the copies to the production bucket is waiting on the admin (see "Still to do"). Everything else is the code as committed.

## Before → after (mobile unless marked)

| Route | Score mobile | Score desktop | Server ms | FCP ms | LCP ms | CLS | TBT ms | HTML gz KB | JS KB | Image KB | Font KB |
|---|---|---|---|---|---|---|---|---|---|---|---|
| / | 65 → 72 | 91 → 97 | 379 → 19 | 4071 → 3318 | 9246 → 5799 | 0 → 0 | 41 → 29 | 21 → 22 | 197 → 243 | 1661 → 368 | 483 → 351 |
| /events | 73 → 75 | 95 → 98 | 332 → 33 | 2566 → 1812 | 5933 → 3917 | 0 → 0 | 94 → 422 | 50 → 54 | 233 → 242 | 455 → 78 | 195 → 63 |
| /events/nsu-chess-carrom-2026 | 81 → 92 | 99 → 100 | 312 → 9 | 1960 → 1512 | 4847 → 3324 | 0 → 0 | 1 → 3 | 10 → 11 | 220 → 243 | 175 → 3 | 143 → 78 |
| /teams | 73 → 90 | 96 → 100 | 310 → 12 | 2412 → 1511 | 6600 → 3625 | 0 → 0.001 | 27 → 7 | 21 → 22 | 215 → 255 | 1062 → 90 | 195 → 63 |
| /teams/football-men | 68 → 75 | 78 → 98 | 344 → 19 | 2411 → 1668 | 17852 → 7093 | 0 → 0 | 42 → 65 | 34 → 41 | 219 → 254 | 2271 → 599 | 128 → 63 |
| /achievements | 73 → 85 | 95 → 99 | 307 → 10 | 2410 → 1811 | 6450 → 4172 | 0 → 0 | 16 → 4 | 23 → 24 | 234 → 240 | 1220 → 534 | 195 → 63 |
| /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026 | 74 → 85 | 95 → 100 | 298 → 10 | 2109 → 1661 | 7102 → 4217 | 0 → 0 | 2 → 7 | 14 → 15 | 225 → 242 | 1005 → 172 | 125 → 60 |
| /about | 69 → 84 | 79 → 98 | 475 → 25 | 2561 → 1961 | 15726 → 4304 | 0 → 0 | 23 → 33 | 35 → 45 | 220 → 224 | 2213 → 170 | 210 → 78 |
| /alumni | 86 → 82 | 92 → 98 | 331 → 14 | 2260 → 1662 | 3920 → 4743 | 0 → 0 | 3 → 19 | 34 → 36 | 222 → 251 | 2207 → 1021 | 195 → 63 |
| /members | 73 → 74 | 69 → 89 | 456 → 21 | 1960 → 1814 | 7817 → 4667 | 0 → 0 | 44 → 345 | 35 → 35 | 217 → 222 | 1293 → 533 | 128 → 63 |
| /blog | 69 → 73 | 93 → 98 | 306 → 21 | 3311 → 3312 | 7565 → 5337 | 0 → 0 | 31 → 8 | 20 → 21 | 217 → 227 | 398 → 146 | 319 → 302 |
| /blog/mridul-futsal-league-bangladesh-2026 | 66 → 68 | 93 → 97 | 432 → 8 | 3911 → 3761 | 8803 → 6611 | 0 → 0 | 0 → 7 | 14 → 15 | 214 → 227 | 612 → 208 | 446 → 429 |
| /contact | 73 → 83 | 94 → 99 | 427 → 23 | 2561 → 2411 | 6820 → 4157 | 0 → 0 | 0 → 38 | 23 → 29 | 226 → 233 | 421 → 28 | 234 → 169 |

## By phase (mobile, ms)

| Route | LCP base | LCP ph1 | LCP ph1–4 | LCP final | FCP base | FCP ph1 | FCP ph1–4 | FCP final |
|---|---|---|---|---|---|---|---|---|
| / | 9246 | 9324 | 8550 | 5799 | 4071 | 4074 | 3323 | 3318 |
| /events | 5933 | 5982 | 5217 | 3917 | 2566 | 2561 | 1814 | 1812 |
| /events/nsu-chess-carrom-2026 | 4847 | 5296 | 4854 | 3324 | 1960 | 1966 | 1667 | 1512 |
| /teams | 6600 | 6342 | 6056 | 3625 | 2412 | 2413 | 1960 | 1511 |
| /teams/football-men | 17852 | 17241 | 14668 | 7093 | 2411 | 1964 | 1907 | 1668 |
| /achievements | 6450 | 8737 | 6227 | 4172 | 2410 | 2114 | 2835 | 1811 |
| /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026 | 7102 | 7301 | 7455 | 4217 | 2109 | 2110 | 1660 | 1661 |
| /about | 15726 | 15824 | 15113 | 4304 | 2561 | 2559 | 1959 | 1961 |
| /alumni | 3920 | 8298 | 8194 | 4743 | 2260 | 2261 | 1509 | 1662 |
| /members | 7817 | 7925 | 7654 | 4667 | 1960 | 1961 | 1660 | 1814 |
| /blog | 7565 | 7725 | 7730 | 5337 | 3311 | 3311 | 3163 | 3312 |
| /blog/mridul-futsal-league-bangladesh-2026 | 8803 | 9214 | 9074 | 6611 | 3911 | 3914 | 3760 | 3761 |
| /contact | 6820 | 6918 | 6410 | 4157 | 2561 | 2562 | 2410 | 2411 |

("ph1–4" is phases 1, 2 and 4 with full-size images; "final" adds the sized images.)

/alumni is the one page whose mobile LCP got slower (3.9 s → 4.7 s). Before phase 2 the line-up was hidden until scripts ran, so Lighthouse picked a smaller element; now the large line-up cut-outs (1 MB in all, the heaviest images left) are the visible LCP. Pre-cropped line-up figures, or loading only the active panel's photos, would bring it down.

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

## Budget check (final, mobile)

| Budget | Result |
|---|---|
| TTFB < 200 ms (cached) | **Met** on every page (4–17 ms from cache; on Vercel this is a CDN hit) |
| CLS < 0.05 | **Met** on every page (max 0.001) |
| HTML < 60 KB gzip | **Met** on every page (max 54 KB, /events) |
| Fonts < 120 KB | **Met** on 10 of 13 pages (60–78 KB). Not met: the homepage (351 KB, fixed after this run: the Gazette serif is no longer preloaded there) and the blog pages (302–429 KB, the Gazette's own display fonts) |
| LCP < 2.0 s, FCP < 1.2 s | **Not met.** LCP 3.3–7.1 s, FCP 1.5–3.8 s (from 3.9–17.9 s and 2.0–4.1 s). What remains is JavaScript and large hero and cut-out photos |
| JS < 130 KB | **Not met** (222–255 KB). Next's own runtime is about 160 KB and framer-motion about 44 KB on every page; getting under 130 KB means replacing framer-motion in the site's animations |
| TBT < 150 ms | **Met** on 11 of 13. /events (422) and /members (345) start their stadium and deck animations at load |
| Lighthouse ≥ 90 mobile / ≥ 98 desktop | Desktop 97–100 on 12 of 13 (Members 89). Mobile 68–92 (from 65–86) |

## Checks

- Repeat requests are cache HITs (`x-nextjs-cache: HIT`, `s-maxage=300|3600, stale-while-revalidate`).
- Image requests no longer go to the full-size r2.dev files once the sized copies are on. The r2.dev host still appears in the HTML as data (the stored URLs) until `NEXT_PUBLIC_MEDIA_URL` is set.
- At most 2 font families on every page except the Gazette (blog) pages.
- No above-the-fold element starts at opacity 0 in the server HTML. The remaining `opacity:0` matches are below-the-fold or hover-only elements.

## Still to do

- **Run the image backfill** (needs the admin; see ADMIN-NOTE.md), then set `NEXT_PUBLIC_IMAGE_VARIANTS=1` on Vercel. Until then the live site serves full-size originals.
- **Custom domain for the bucket**: connect R2 to a domain such as media.nsusc.org in Cloudflare and set `NEXT_PUBLIC_MEDIA_URL`. pub-….r2.dev is rate-limited.
- **framer-motion**: moving to `motion/react` with LazyMotion was not done. The site uses layout animations and drag (domMax), so the saving is small for the risk. Getting under 130 KB of JS means rewriting most animations in CSS.
- **/events and /members TBT**: start the stadium calendar and the shuffling deck after idle.
- **Region**: keep Vercel functions near the Supabase project (its region couldn't be read from here). Since pages are served from the CDN, this only affects background rebuilds.
- **Database indexes**: run `docs/proposals/perf-indexes.sql` (a small gain now that reads are cached).
