# Human-touch audit: public site

Audit date: 1 Dec 2026. Scope: every public route (`app/(site)`, `components` except `components/admin`, `lib`) plus the database copy shown on public pages. The admin gets the same pass module by module during its redesign.

Status: **fixed** = changed in code · **SQL** = rewritten in `docs/proposals/human-touch.sql` (runs only when the panel applies it) · **open** = needs information from the club.

## 1. Copy

### Em dashes in visible text

| File | Text | Fix | Status |
|---|---|---|---|
| `app/layout.tsx:28` | Site description "…North South University — events, teams, and members." | "The NSU Games & Sports Club: fixtures, results, squads and the people who run them." | fixed |
| `app/(site)/page.tsx:58` + `site_content.home_tagline` | Hero tagline "One club, every sport — compete, connect, and represent NSU." | "One club. Every sport. Play for NSU." The live line comes from the admin's Home settings, so the SQL file updates it too | fixed + SQL |
| `app/(site)/teams/[teamId]/page.tsx:46, 133` | "NSU Football — Men's squad", drawer label | "·" | fixed |
| `components/teams/squad-select/Stage.tsx:114`, `TrialsBand.tsx:89` | "Football — Men" | "·" | fixed |
| `components/blog/paper/FrontPage.tsx:270`, `lib/blog-blocks.ts:75` | Dateline "Dhaka — " | "Dhaka: " | fixed |
| `components/home/Gazette.tsx:137` | Score line " — result" | ": result" | fixed |
| `components/achievements/report/Story.tsx:28` | Copied quote "“…” — name" | "“…” · name" | fixed |
| Empty cells: `events/hub/Archive.tsx:79–91`, `events/hub/StadiumCalendar.tsx:81`, `teams/announcement/TeamSheet.tsx:168–169`, `blog/paper/Article.tsx:93–95`, `alumni/relay/Directory.tsx:210`, `events/season/SeasonPage.tsx:76`, `home/ChampionshipBanners.tsx:43` | "—" in an empty cell | Left blank (the empty cell is the real state) | fixed |
| `components/contact/form/SentenceForm.tsx:82` | Separator in the email body (not on screen) | Plain line | fixed |

### Hype words and filler
- `lib/trophy.ts:105`: Mridul story "relentless passion, his tactical reading of the game…" → plain facts. **fixed**
- Database: 9 of 10 achievement stories and titles (e.g. "We are thrilled… prestigious… testament… journey", "A Proud Milestone for NSUSC!") and 24 of 26 event descriptions ("electrifying", "incredible", "unforgettable", emoji, exclamation marks). **SQL**: `docs/proposals/human-touch.sql` rewrites them from facts already in each text (nothing added); each update is guarded by the old text's md5, so anything edited in the admin since is left alone. Tested on a copy of the data: all 36 rows come out clean and a second run changes nothing.
- One blog post (Mridul's) uses "journey" once. **open:** left to the Gazette editor.
- Admin-only About fields (`about_mission_text`, `about_vision_text`, `about_core_values`, `about_hero_subtitle`, `about_story_highlights`) still read like marketing ("world-class", "state-of-the-art training facilities", "professional coaching staff", "since 1992"). The public About page no longer shows them. **open:** the panel should confirm or delete these claims; they weren't rewritten because the facts can't be checked from here.
- Data error found: the Shuttle Masters 2026 description said "2025". The SQL text says 2026.

### "Coming soon" / "TBA" filler

| File | Text | Fix | Status |
|---|---|---|---|
| `components/home/SquadsCarousel.tsx:13` | "roster coming soon" | "roster not posted yet" | fixed |
| `components/members/album/Card.tsx:29` | "Photo coming soon" | "No photo yet" | fixed |
| `components/teams/announcement/TeamSheet.tsx:94` | "Stats coming soon" / "Photo coming soon" | "No stats yet" / "No photo yet" | fixed |
| `components/teams/orbit/OrbitHero.tsx:163` | aria "squad coming soon" | "squad not posted yet" | fixed |
| `components/teams/squad-select/Stage.tsx:184–187` | Coach/manager "TBA" | "Not named yet" | fixed |
| `lib/matchday.ts:49` | Undated event "TBA" on the split-flap board | "NO DATE" (short enough for the flaps) | fixed |
| `components/teams/announcement/TeamSheet.tsx` (List view) | "Key stat" column reading "Coming soon" on every row | Column removed: no stats are stored | fixed |
| `components/teams/announcement/ProfileDrawer.tsx` | "Stats" heading with "Stats coming soon." | Section removed | fixed |
| `components/teams/orbit/OrbitHero.tsx` | "Squad coming soon" | "Squad not posted yet" | fixed |
| `components/teams/squad-select/Stage.tsx` | "Squad photo coming soon" | "No squad photo yet" | fixed |
| `components/events/hub/NowBoard.tsx` | Undated upcoming event "TBA" | "NO DATE" | fixed |

### Naming
- "NSUSC" appears only inside real event names ("NSUSC Shuttle Masters", "NSUSC Sports Carnival"). These are the club's own names from the posters, so they stay. Everywhere else the site already uses "NSU Games & Sports Club" / "NSU SC".

### Bangla touch
- Footer: "খেলা হবে, NSU তে" in Noto Sans Bengali. **fixed** (one place; the brief allows up to three).

## 2. Emoji and symbol icons

| File | Text | Fix | Status |
|---|---|---|---|
| `components/blog/paper/Article.tsx:135, 161` | "✓ Congrats sent", "Link copied ✓" | Check SVG icon | fixed |
| `components/events/season/Cover.tsx:79` | "Copied ✓" | Check SVG icon | fixed |
| `components/events/season/Results.tsx:27` | "Copied ✓" | Check SVG icon | fixed |

No 🏆 emoji is left in JSX; `lib/season-view.ts` strips emoji from admin-typed text, which is correct and stays.

## 3. Data
- No hard-coded stats ("8+", "45+", "72%"): every count on the site is computed. The scan's "%" hits are CSS values.
- No fictional people or quotes in fallbacks; `lib/data/blog-seed.ts` is seed data for the database, built from the club's real posts.
- **open:** photo credits ("Photo: NSU SC Media · 7 Oct 2026") need the photographers' names from the media team.

## 4. Imagery
- `public/images` holds only the crest and four event images. No stock files found by name. **open:** a visual check of the media bucket by the media team (the scan can't tell a stock photo from a real one).

## 5. Small visual habits
- **Corner radii: fixed.** The scale is 6 / 10 / 14 / 20px. `tailwind.config.ts` now maps `rounded-lg/xl/2xl` to 10/14/20px (Tailwind's defaults are 8/12/16, between the steps), and the one-off values moved to the nearest step: alumni panel cards 12→14, event tickets 8→10, About stand 18→20, login card 16→14 and its field 7→6, home clock 8→10. The 2–4px corners on tickets, photo frames and small tags are print details and stay.
- **Decorative pills: fixed.** Finished events already show no status mark (`StatusMark` returns nothing for them). The one live redundant pill was the sport tag in a team page's "Last result" cell (the page is already that sport's); it's plain text now. The pill-style `Eyebrow`, `StatusBadge`, `ProfileCard` and `IconChip` aren't used on any public page.
- **Glows: kept on purpose.** The ones left are scoreboard LEDs, stadium lights and the Join button, which belong to the floodlight look.

## 6. Technical
| Item | Status |
|---|---|
| No custom 404 or error page (Next.js defaults show) | fixed: `app/not-found.tsx` ("Offside.") and `app/(site)/error.tsx` |
| No web manifest | fixed: `app/manifest.ts` (name "NSU Games & Sports Club", short name "NSU SC", crest icons) |
| Footer: no credit line | fixed: "Built and maintained by the NSU SC panel" |
| Footer social links are empty (`lib/contact-extras.ts` socials are `null`) | **open:** needs the club's real Facebook / Instagram / YouTube URLs |
| `security/REPORT.md:14` names an AI tool | fixed: neutral wording |
| Alt text written as "image of…" | none found |
| Per-page meta | every page has its own; the home page uses the site default (rewritten above) |
