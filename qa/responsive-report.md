# Responsive & cross-browser report

_29 November 2026. Local dev server, Playwright 1.65.1 (Chromium 1255, Firefox 1572, WebKit 2388 engine builds). Emulated devices only: see "Not covered" for what still needs real phones._

## How it was checked

| Tool | What it does | Where |
|---|---|---|
| `node qa/audit.mjs` | Loads every route at every width, records sideways scroll and the elements causing it, tap targets under 44px on touch widths, inputs under 16px, and sticky elements under an `overflow` ancestor | `qa/audit.mjs` |
| `npx playwright test` | The CI suite: every pop-up, swipe and shared link on phones with animations on, and per route and project: no sideways scroll, no clipped/overlapping text, 44px tap targets on touch, no serious/critical axe issues, visible focus on every Tab stop, an overlay focus-trap test, and full-page screenshots (`@visual`) | `playwright.config.ts`, `qa/e2e/` |
| `node qa/axe-scan.mjs` | Lists serious/critical axe findings per route (phone and laptop) | `qa/axe-scan.mjs` |
| `node qa/contrast-scan.mjs` | Colour-contrast findings, kept out of the gate (see below) | `qa/contrast-scan.mjs` |
| GitHub Actions | `.github/workflows/responsive.yml` runs a short set on every PR; run it by hand for every size and engine. Uploads the report, traces and screenshot diffs | |

Routes: `/`, `/events`, `/events/ncc/2026`, `/events/ncc/2019`, `/teams`, `/teams/football-men`, `/achievements`, `/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026`, `/about`, `/alumni`, `/members`, `/blog`, `/blog/mridul-futsal-league-bangladesh-2026`, `/contact`.

## Results

### Sideways scroll (audit)

| Browser | Widths | Page loads | Pages that scroll sideways |
|---|---|---|---|
| Chromium | all 19: 320 · 360 · 375 · 390 · 412 · 414 · 480 · 600 · 768 · 820 · 912 · 1024 · 1180 · 1280 · 1366 · 1440 · 1536 · 1920 · 2560 | 266 | **0** |
| WebKit (Safari engine) | 320 · 375 · 414 · 820 · 1180 | 70 | **0** |
| Firefox | 320 · 375 · 414 · 820 · 1180 | 70 | **0** |

### Playwright suite (route × project)

1070 checks passed, 0 failed, across 20 projects.

| Route | chromium-360 | chromium-390 | chromium-768 | chromium-1366 | chromium-1920 | firefox-360 | firefox-390 | firefox-768 | firefox-1366 | firefox-1920 | webkit-360 | webkit-390 | webkit-768 | webkit-1366 | webkit-1920 | pixel-7 | galaxy-s9 | iphone-se | iphone-15 | ipad-mini |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `(overlay)` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/events` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/events/ncc/2026` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/events/ncc/2019` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/teams` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/teams/football-men` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/achievements` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/about` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/alumni` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/members` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/blog` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/blog/mridul-futsal-league-bangladesh-2026` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/contact` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

✅ every check for that route passes in that project. `(overlay)` is the gallery lightbox test (focus stays inside, Esc closes). Tap targets are checked where a touch screen is emulated (Firefox can't emulate touch, so a narrow Firefox window is treated as a mouse user); the keyboard pass runs on desktop projects (not WebKit, where Safari only tabs to links with Option held). Screenshot tests (`@visual`) are not in this table: their baselines have to be rendered on Linux in CI first (see "Not covered").

Known, deliberate tap-target exceptions (in `qa/site.mjs`): the contact and alumni-update forms, which are sentences with their blanks set in the text (WCAG 2.5.8 inline exception), and the alumni relay track, whose year segments are slices of one bar (the strip under it and the arrows are the large-target way to pick a panel).

### Accessibility (axe, serious + critical)

Before: 232 distinct findings. After: **0** (colour contrast excluded, see below).

| Rule | Before | Fix |
|---|---|---|
| `label-content-name-mismatch` (WCAG 2.5.3: speech users say what they see) | 131 | Cards, banners, tiles and tickets had an `aria-label` that replaced their visible text. The extra context now sits in a visually hidden span inside the control, so the accessible name contains the visible text. |
| `listitem` | 90 | About › The panel: the `<ul>` carried `role="tabpanel"`; the role is on a wrapping `<div>` now. |
| `definition-list` / `dlitem` | 9 | Contact › Direct lines: each row held an icon, a wrapper and a hairline between `<dl>` and its `<dt>/<dd>`. The icon is inside the `<dt>`, the hairline is the row's `::after`. |
| `aria-prohibited-attr` | 1 | Matchday clock: `aria-label` on `<time>` replaced by hidden text. |

**Colour contrast (not fixed, by choice):** 2–15 findings per route, mostly secondary text at 45–60% opacity on the dark teal (lowest real text 2.84:1 on /contact; 1.18:1 is a decorative, `aria-hidden` number on the squad page). Raising them changes the look, so they're listed for a design decision rather than changed here. Run `node qa/contrast-scan.mjs` for the list.

## Fixes (shared foundation)

| Area | Change | File |
|---|---|---|
| Viewport | `viewport-fit=cover`, zoom never disabled, theme colour | `app/layout.tsx` (`export const viewport`) |
| Safe areas | `--safe-t/r/b/l` tokens; header, sound toggle, admin bar, registration bar, sheets and the honours sheet keep clear of the notch and home bar; body side padding in landscape | `app/globals.css`, `Navbar`, `ContactStage`, `Dialog`, season `Admin`/`SeasonPage`, `ChampionshipBanners` |
| Viewport heights | `--svh` / `--dvh` tokens that fall back to `vh`; `.hero-screen` (`max(560px, 100svh)`), `.h-screen-safe`, `.min-h-screen-safe` with `vh` fallback lines; no raw `100vh` left in public pages | `app/globals.css`, Home `Hero`, About `OpeningWhistle`/`Seasons`, `Poster`, `CardDialog`, `ProfileModal`, `Navbar` menu |
| Hover on touch | Tailwind `future.hoverOnlyWhenSupported`: every `hover:` style only applies to a real mouse, so a tap no longer leaves a button stuck in its hover state | `tailwind.config.ts` |
| Tap targets | On touch screens: small icon buttons (`h-7…h-10`) and anything marked `.tap-44` get an invisible 44px hit area (`::after`), pills set to 32–40px tall grow to 44px, `.tap-target` guarantees 44px; header logo, Menu, contact chips, album tabs, Gazette pager and index links, orbit faces, stadium pins, breadcrumbs, ticker and small text links fixed | `app/globals.css` + components |
| Inputs | Already 16px on touch (no iOS zoom on focus) | `app/globals.css` |
| Anchors | `scroll-padding-top: header height`; `--header-h` token (76 / 84px); smooth scroll only without reduced motion | `app/globals.css` |
| Long words | Headings break long words instead of widening the page; media capped at 100% | `app/globals.css` |
| Prefixes | Autoprefixer back in the PostCSS chain (a custom config had dropped Next's default) and a `browserslist` for Bangladesh: `> 0.5% in BD, last 2 versions, not dead, iOS >= 15, Safari >= 15, Samsung >= 18, Firefox ESR` | `postcss.config.mjs`, `package.json` |
| Low-end phones | `html[data-lite]` set before paint when Data Saver is on or `deviceMemory <= 2`: CSS loops stop at rest; `lib/motion.ts` `useReducedMotion()` (used by all 57 motion components) returns true there too, so the orbit, card shuffles, tickers, confetti and parallax stay still | `lib/lite.ts`, `lib/motion.ts`, `app/layout.tsx`, `app/globals.css` |
| Clipboard | `copyText()`: Clipboard API, falling back to `execCommand("copy")` (Facebook/Instagram in-app browsers, older Android) | `lib/clipboard.ts` (5 call sites) |
| In-app browsers | The photo download fallback opens a plain link instead of `window.open` (blocked in in-app browsers); external links (Maps, forms, wa.me, mailto, tel) were already plain anchors | `achievements/report/Lightbox.tsx` |
| Phone menu | Page scroll locks while it's open (iOS included), focus moves into it, Esc and outside tap close it | `Navbar.tsx` |

## Fixes (pages)

| Page | Change |
|---|---|
| Events | Archive shelves show 1.3 tiles < 600px, 2.2 ≥ 600, 3 ≥ 1024, 4 ≥ 1280 (sized to the shelf, scroll-snap) |
| Event season | Registration bar along the bottom below 1024px (above the home bar); gallery 2 / 3 / 4 columns at < 1024 / ≥ 1024 / ≥ 1280; roll of honour scrolls sideways on phones with the Season column frozen and a fade on the right edge; phone event sheet is a short bottom sheet |
| Teams | Orbit is `min(88vw, 360px)` centred above the title below 1024px, 520px beside it from 1024; player deck front card `min(60vw, 300px)`, fan of 3 below 480px |
| Blog | Paper lies flat (no rotation or tilt) below 1024px and the fold is a plain hairline there; nameplate sized by container query with a `vw` fallback |
| About | Pinned horizontal timeline only from 1024px (unchanged; checked) |

## Fallbacks used (feature detection, no UA sniffing)

| Feature | Fallback |
|---|---|
| `backdrop-filter` | `@supports not` → solid `#0F2724` at 95% on glass panels and every `backdrop-blur` element |
| `svh` / `dvh` | `--svh`/`--dvh` = `vh` unless `@supports (height: 1svh)`; utilities declare a `vh` line first |
| Container queries (`cqw`) | Gazette nameplate: `vw` size unless `@supports (width: 1cqw)` |
| `:has()` | Only used for enhancements (callout buttons, neighbour shifts); without it the plain style shows |
| `text-wrap: balance` | Ignored where unsupported; headings wrap normally |
| Clipboard API | `execCommand("copy")` |
| `navigator.share` | Only on touch devices that have it; otherwise copy link |
| Smooth scroll | CSS `scroll-behavior` (no smooth scroll under reduced motion / lite) |
| 3D card flip (Safari) | Autoprefixer now adds `-webkit-backface-visibility` for iOS 15 |
| Scroll-driven animation / View Transitions / `offset-path` | Not used: reveals use IntersectionObserver (`lib/use-reveal.ts`), page turns use Framer Motion, the orbit rotates a container and counter-rotates its badges |

## Not covered (needs you or a device lab)

- **Real devices and in-app browsers.** Everything above is emulated (Chromium/Firefox/WebKit engines with device metrics). Still to do on hardware: Samsung Internet on a Galaxy A-series, Chrome on a 2–3 GB Android, Safari on iPhone SE and iPhone 15, the Facebook and Messenger in-app browsers on Android and iOS, Opera Mini and UC Browser (basic rendering), Safari on macOS. BrowserStack or LambdaTest needs an account; none was used.
- **Screenshot baselines.** `@visual` tests compare against Linux-rendered baselines. Run the "Responsive & cross-browser" workflow by hand with "update_snapshots" ticked, download the `screenshot-baselines` artifact and commit `qa/e2e/__screenshots__/`.
- **Design changes the brief lists but that would change the look:** a three-tier header (labels from 1280px, "More" at 1024–1279, full-screen menu below), a bottom tab bar, footer accordions, a site-wide `clamp()` type scale and container-query cards. The current header, footer and type already adapt without overflow at every width tested; these are for a design decision, not a bug fix. The tokens exist (`--gutter`, `--section-gap`) if you want to adopt them.
- **Colour contrast** (above).
- **CLS** is measured by the Lighthouse CI workflow (`lighthouserc.json`, budget 0.05), not by this suite.
