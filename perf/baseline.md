# Performance baseline

Measured 2026-11-28 on a production build (`next build && next start`) of commit 3f12d97, before any performance work, with `node perf/measure.mjs` (Lighthouse 12, simulated throttling). Mobile = Moto G Power on slow 4G; desktop = Lighthouse desktop preset. TTFB here is from localhost, so it shows server render time, not network distance.

## Lighthouse, mobile

| Route | Score | TTFB ms | FCP ms | LCP ms | CLS | TBT ms | JS KB | Img KB | Font KB | DOM |
|---|---|---|---|---|---|---|---|---|---|---|
| / | 65 | 438 | 4071 | 9246 | 0 | 41 | 197 | 1661 | 483 | 1185 |
| /events | 73 | 316 | 2566 | 5933 | 0 | 94 | 233 | 455 | 195 | 1989 |
| /events/nsu-chess-carrom-2026 | 81 | 310 | 1960 | 4847 | 0 | 1 | 220 | 175 | 143 | 322 |
| /teams | 73 | 395 | 2412 | 6600 | 0 | 27 | 215 | 1062 | 195 | 760 |
| /teams/football-men | 68 | 315 | 2411 | 17852 | 0 | 42 | 219 | 2271 | 128 | 1268 |
| /achievements | 73 | 290 | 2410 | 6450 | 0 | 16 | 234 | 1220 | 195 | 663 |
| /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026 | 74 | 298 | 2109 | 7102 | 0 | 2 | 225 | 1005 | 125 | 442 |
| /about | 69 | 451 | 2561 | 15726 | 0 | 23 | 220 | 2213 | 210 | 1144 |
| /alumni | 86 | 340 | 2260 | 3920 | 0 | 3 | 222 | 2207 | 195 | 774 |
| /members | 73 | 461 | 1960 | 7817 | 0 | 44 | 217 | 1293 | 128 | 1592 |
| /blog | 69 | 322 | 3311 | 7565 | 0 | 31 | 217 | 398 | 319 | 666 |
| /blog/mridul-futsal-league-bangladesh-2026 | 66 | 428 | 3911 | 8803 | 0 | 0 | 214 | 612 | 446 | 358 |
| /contact | 73 | 440 | 2561 | 6820 | 0 | 0 | 226 | 421 | 234 | 961 |

## Lighthouse, desktop

| Route | Score | TTFB ms | FCP ms | LCP ms | CLS | TBT ms | JS KB | Img KB | Font KB | DOM |
|---|---|---|---|---|---|---|---|---|---|---|
| / | 91 | 727 | 778 | 1762 | 0 | 0 | 197 | 1661 | 483 | 1183 |
| /events | 95 | 369 | 573 | 1321 | 0 | 96 | 233 | 1175 | 195 | 1994 |
| /events/nsu-chess-carrom-2026 | 99 | 365 | 451 | 970 | 0 | 0 | 220 | 175 | 143 | 327 |
| /teams | 96 | 383 | 534 | 1371 | 0 | 0 | 215 | 1062 | 195 | 765 |
| /teams/football-men | 78 | 420 | 493 | 3443 | 0 | 0 | 219 | 2271 | 128 | 1273 |
| /achievements | 95 | 406 | 531 | 1380 | 0 | 0 | 234 | 2280 | 195 | 669 |
| /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026 | 95 | 373 | 452 | 1488 | 0 | 0 | 225 | 1170 | 125 | 448 |
| /about | 79 | 560 | 570 | 3315 | 0 | 0 | 220 | 2631 | 210 | 1168 |
| /alumni | 92 | 414 | 531 | 1697 | 0 | 0 | 222 | 2441 | 195 | 779 |
| /members | 69 | 604 | 453 | 1611 | 0 | 544 | 217 | 1851 | 128 | 1597 |
| /blog | 93 | 396 | 693 | 1582 | 0 | 0 | 217 | 690 | 319 | 671 |
| /blog/mridul-futsal-league-bangladesh-2026 | 93 | 532 | 772 | 1577 | 0 | 0 | 214 | 612 | 446 | 363 |
| /contact | 94 | 636 | 575 | 1551 | 0 | 0 | 226 | 694 | 234 | 962 |

## Responses

| Route | HTML KB (raw / gzip) | r2.dev URLs | opacity:0 in HTML | Server response ms | cache-control |
|---|---|---|---|---|---|
| / | 136 / 21 | 43 | 37 | 379 | private, no-cache, no-store, max-age=0, must-revalidate |
| /events | 392 / 50 | 684 | 18 | 332 | private, no-cache, no-store, max-age=0, must-revalidate |
| /events/nsu-chess-carrom-2026 | 61 / 10 | 17 | 10 | 312 | private, no-cache, no-store, max-age=0, must-revalidate |
| /teams | 160 / 21 | 214 | 10 | 310 | private, no-cache, no-store, max-age=0, must-revalidate |
| /teams/football-men | 277 / 34 | 247 | 11 | 344 | private, no-cache, no-store, max-age=0, must-revalidate |
| /achievements | 185 / 23 | 110 | 10 | 307 | private, no-cache, no-store, max-age=0, must-revalidate |
| /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026 | 87 / 14 | 24 | 20 | 298 | private, no-cache, no-store, max-age=0, must-revalidate |
| /about | 271 / 35 | 399 | 14 | 475 | private, no-cache, no-store, max-age=0, must-revalidate |
| /alumni | 221 / 34 | 197 | 10 | 331 | private, no-cache, no-store, max-age=0, must-revalidate |
| /members | 347 / 35 | 280 | 101 | 456 | private, no-cache, no-store, max-age=0, must-revalidate |
| /blog | 124 / 20 | 27 | 31 | 306 | private, no-cache, no-store, max-age=0, must-revalidate |
| /blog/mridul-futsal-league-bangladesh-2026 | 82 / 14 | 24 | 11 | 432 | private, no-cache, no-store, max-age=0, must-revalidate |
| /contact | 175 / 23 | 172 | 17 | 427 | private, no-cache, no-store, max-age=0, must-revalidate |

Every page was rendered per request (`private, no-cache, no-store`): the public data client read cookies on every page.

## Bundles (ANALYZE=true next build)

- Shared by all pages: 87.6 KB (Next runtime chunks 53.6 KB + 31.9 KB).
- Largest client packages: Next 187 KB, lucide-react 54 KB, framer-motion + motion-dom 72 KB, react-dom 40 KB (gzip, summed across chunks). The rich-text editor (tiptap, prosemirror, about 115 KB) loads only in the admin.
