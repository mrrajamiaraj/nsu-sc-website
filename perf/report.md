# Performance report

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
