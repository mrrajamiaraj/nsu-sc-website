# Phone report

_Problems found on 24 December 2026 in `main` (90a04b3), written down before any fix. Fixed on the branch `qa/phone-check` and checked again on 26 December. Production builds reading the live database. Emulated phones only: no real phone was used._

## Summary

- **32 problems: 1 Blocker, 11 High, 20 Medium. 31 are fixed, 1 partly** (P26: four page types still miss the load target in Lighthouse).
- **The worst for most visitors, now fixed:** on a phone held sideways the About panel was blank (P03), member cards couldn't be read (P04), the Achievements filters covered most of the screen (P06) and the light/dark switch couldn't be tapped (P07). Links to filtered achievements sometimes showed every year (P29), and filter links to the blog never worked (P30).
- **The worst for some visitors, now fixed:** member cards were empty in Firefox, also on computers (P02), and collapsed on iPhones still on iOS 15 and old Samsung browsers (P01).
- **Speed:** 12 of 16 page types meet every target (11 before). Squad pages went from 5.97s to 1.55s.
- **Not tested:** the admin dashboard, the launch countdown screen, and real phones.
- **Second round, 26 December (branch `fix/phone-decisions`):** the open decisions below are settled, and one new fault was found and fixed: a short database failure could empty Home. See "Second round". The tables here show the first round.

## Page by browser, after the fixes

| Page | Chromium 160 (32 sizes) | WebKit 27.2 (9 sizes) | Firefox 162 (3 sizes) | Chrome 113 (360x800) |
|---|---|---|---|---|
| Shared header, footer and pop-ups (every page) | pass | pass | pass | pass |
| / | pass | pass | pass | pass |
| /events | pass | pass | pass | pass |
| /events/ncc (series) | **slow** P26 | pass | pass | pass |
| /events/ncc/2026 | **slow** P26 | pass | pass | pass |
| /events/ncc/2019 | pass | pass | pass | pass |
| /teams | pass | pass | pass | pass |
| 13 squad pages | pass | pass | pass | pass |
| /achievements | pass | pass | pass | pass |
| 3 achievement reports | **slow** P26 | pass | pass | pass |
| /about | pass | pass | pass | pass |
| /alumni | pass | pass | pass | pass |
| /members | **slow** P26 | pass | pass | pass |
| /blog | pass | pass | pass | pass |
| 3 stories | pass | pass | pass | pass |
| /contact | pass | pass | pass | pass |
| /launch (now sends you to Home) | pass | pass | pass | pass |
| /launch, the countdown screen itself | not tested | not tested | not tested | not tested |
| 404 page | pass | pass | pass | pass |
| Old link (redirects to /events/nbl/2026) | pass | pass | pass | pass |
| /admin/login, forgot password, request access (signed out) | pass | pass | pass | pass |
| Admin dashboard | not tested | not tested | not tested | not tested |

"slow" is the main content later than 2.5s in Lighthouse; nothing on the page is broken.

### Before the fixes

| Page | Chromium 160 (32 sizes) | WebKit 27.2 (9 sizes) | Firefox 162 (3 sizes) | Chrome 113 (360x800) |
|---|---|---|---|---|
| Shared header, footer and pop-ups (every page) | **fail** P07, P20, P22 | **fail** P07, P20 | pass | pass |
| / | **fail** P10, P18, P19, P22 | **fail** P10, P18, P19 | **fail** P10, P18 | **fail** P10, P18 |
| /events | **fail** P05, P14, P19 | **fail** P14, P19 | **fail** P14 | **fail** P14 |
| /events/ncc (series) | **fail** P26 | pass | pass | pass |
| /events/ncc/2026 | **fail** P15, P16, P26 | **fail** P15, P16 | **fail** P15, P16 | **fail** P15, P16 |
| /events/ncc/2019 | **fail** P16 | **fail** P16 | **fail** P16 | **fail** P16 |
| /teams | **fail** P12, P13, P22 | **fail** P12, P13 | pass | pass |
| 13 squad pages | **fail** P04, P23, P26 | **fail** P04, P23 | pass | pass |
| /achievements | **fail** P06 | **fail** P06 | **fail** P06 | **fail** P06 |
| 3 achievement reports | **fail** P26, P27 | pass | pass | pass |
| /about | **fail** P03, P04, P05, P08, P11 | **fail** P03, P04, P08 | **fail** P03 | **fail** P03 |
| /alumni | **fail** P04, P22, P23 | **fail** P04, P23 | **fail** P02 | pass |
| /members | **fail** P04, P15, P22, P23, P26 | **fail** P04, P15, P23 | **fail** P02, P15 | **fail** P15 |
| /blog | pass | pass | pass | pass |
| 3 stories | **fail** P22, P25 | pass | pass | pass |
| /contact | **fail** P05, P09, P17, P24 | **fail** P09, P17, P24 | **fail** P17 | **fail** P17 |
| /launch (now sends you to Home) | pass | pass | pass | pass |
| /launch, the countdown screen itself | not tested | not tested | not tested | not tested |
| 404 page | pass | pass | pass | pass |
| Old link (redirects to /events/nbl/2026) | pass | pass | pass | pass |
| /admin/login, forgot password, request access (signed out) | pass | pass | pass | pass |
| Admin dashboard | not tested | not tested | not tested | not tested |

"pass" means the automatic checks passed at every size in that column and I looked at the pictures of the main pages. Taps, swipes, pop-ups, light theme, Lite mode and large text were tested in Chromium; taps and pop-ups also in WebKit. **Firefox and Chrome 113 were checked for layout only**, so their columns don't cover interactions. P01 and P21 come from the old-browser stand-in and are not in this table.

## Problems

Files and lines are those of the code before the fixes.

| ID | Severity | Page | Sizes and browsers | Steps to repeat | What is wrong | File and line | Screenshot |
|---|---|---|---|---|---|---|---|
| P01 | Blocker | /members, /alumni | iOS 15 and Samsung Internet 18 to 19 (stand-in, see "Old browsers") | Open Members | Every member card collapses into a white blob: no photo, no readable name. Some Alumni cards too. The card width uses a unit (`cqw`) these browsers don't know, and there is no fallback. | `components/members/album/PanelAlbum.tsx:17`, `components/alumni/relay/PanelView.tsx:40` | [picture](phone-shots/P01-old-browsers-members.webp) |
| P02 | High | /members, /alumni | Firefox 162, every width, desktop too | Open Members, look at Leadership | The Leadership cards (Members) and the executive cards (Alumni) show only the green frame: no photo, name or role. The foil layer uses a blend mode, and Firefox then stops drawing the layers above it. | `components/members/album/Card.tsx:104` | [picture](phone-shots/P02-firefox-members.webp) |
| P03 | High | /about | All landscape sizes and 320x568, all four browsers | Turn the phone, scroll to "The panel" | About 8 screens of empty page. The section fades in when 20% of it is visible, but it is so tall that 20% never fits on a short screen, so it never appears. | `lib/use-reveal.ts:11`, `components/contact/interaction/Pointer.tsx:170` | [picture](phone-shots/P03-about-panel-landscape.webp) |
| P04 | High | /members, /about, /alumni, /teams/* | Landscape phones, Chromium and WebKit | Turn the phone, open a member card | The card is so small that the name breaks into one letter per line, and the contact buttons can't be reached. | `components/members/album/CardDialog.tsx:119`, `components/members/album/CardBack.tsx` | [picture](phone-shots/P04-member-card-landscape.webp) |
| P05 | High | /events, /about, /contact | Every size, phones with Reduce Motion on, and Lite mode (Data Saver or 2 GB phones). Seen in Chromium | Turn on Reduce Motion, open Contact | React finds a mismatch (error 418), throws the page away and builds it again. The phone does the work twice, and the reader's text size setting on the page is lost. | `lib/motion.ts:14` | [picture](phone-shots/P05-text-size-lost.webp) |
| P06 | High | /achievements | All phones; worst in landscape and at 200% text. All four browsers | Scroll down the archive | The filter bar sticks and covers 265 of 390px in landscape, 270 of 320 on a small phone, 255 of 640 in portrait. It also changes height while it sticks, so the page jumps (layout shift up to 1.02), and in landscape a tap on an entry can land on the bar. | `components/achievements/trophy/FilterBar.tsx:362` | [picture](phone-shots/P06-achievements-filter-landscape.webp) [picture](phone-shots/P06-achievements-filter-360.webp) |
| P07 | High | Every public page | Landscape: the switch can't be tapped. Portrait: covers text and buttons. Chromium and WebKit | Scroll to the footer, tap the light/dark switch | The round sound button floats over the light/dark switch, so the tap turns sound on instead. | `components/contact/interaction/ContactStage.tsx:45`, `components/layout/Footer.tsx:96` | [picture](phone-shots/P07-sound-button-over-theme-switch.webp) |
| P08 | High | /about | 360x640 and landscape, Chromium and WebKit | Open a reel frame, scroll down in it | The X scrolls away with the photo. The pop-up fills the screen, so there is no outside to tap either. | `components/contact/interaction/Dialog.tsx:142`, `components/about/reel/ClubReel.tsx:275` | [picture](phone-shots/P08-about-reel-close.webp) |
| P09 | High | /contact | 360x640 and 390x844 with the keyboard open, Chromium and WebKit | Tap "your name" | The sticky "Open in email app" button covers the field being typed in. | `components/contact/form/SentenceForm.tsx:708` | [picture](phone-shots/P09-contact-keyboard.webp) |
| P10 | Medium | / | Light theme, every size, all four browsers | Switch to light, go to the top of Home | The club name and Menu are dark text on dark photos. | `components/layout/Navbar.tsx:144` | [picture](phone-shots/P10-light-home-header.webp) |
| P11 | Medium | /about | 360x640 and 390x844, Chromium | Start a swipe on the kit room | The first swipe doesn't scroll the page: the kit strip has 15px of its own up and down scroll and takes it. | `components/about/long-game/kit-room/kit.module.css:123` | Not visible in a picture |
| P12 | Medium | /teams | 360 to 390 wide. Card position: both engines. Tap: Chromium only | Tap a sport on the ring | The info card runs up to 56px off the screen. In Chrome the first tap skips the card and jumps to the squad (it should show the card first; Safari's engine does). | `components/teams/orbit/OrbitHero.tsx:164`, `:188` | [picture](phone-shots/P12-orbit-card-off-screen.webp) |
| P13 | Medium | /teams | Phones, both engines | Tap the first face in a squad | The name label is cut off at the left edge. | `components/teams/squad-select/Stage.tsx:253` | [picture](phone-shots/P13-squad-name-label.webp) |
| P14 | Medium | /events | 320 to 390 wide, all four browsers | Scroll to "Records & numbers" | The two columns of sports overlap, so names and numbers print over each other. | `components/events/hub/Records.tsx:67` | [picture](phone-shots/P14-events-records.webp) |
| P15 | Medium | /members, /events/ncc/2026 | Phones, all four browsers | Scroll to General members, or to Honours | The tab for the section being read is off the side of the tab strip. | `components/members/album/AlbumTabs.tsx:33`, `components/events/season/SeasonPage.tsx:121` | [picture](phone-shots/P15-members-tabs.webp) |
| P16 | Medium | /events/*/* | Phones, all four browsers | Scroll to "More events" | The shelf starts past its own margin, with the first poster against the edge of the screen. | `components/events/season/SeasonPage.tsx:60`, `:244` | [picture](phone-shots/P16-more-events-shelf.webp) |
| P17 | Medium | /contact | 360x640, all four browsers | Read the campus address | The address breaks inside a word: "Residential Are / a". | `components/contact/DirectLines.tsx:39` | [picture](phone-shots/P17-contact-address.webp) |
| P18 | Medium | / | Phones, all four browsers | Open Home | "NORTH SOUTH UNIVERSITY" is small teal text straight on the photos and can't be read. | `components/home/Hero.tsx:75` | [picture](phone-shots/P18-home-eyebrow.webp) |
| P19 | Medium | /, /events | Below 768px, Chromium and WebKit | Open a championship story, or the event filters | The page behind isn't locked. Real swipes in Chromium didn't move it, but nothing stops it. | `components/home/ChampionshipBanners.tsx:239`, `components/events/hub/Archive.tsx:473` | Not visible in a picture |
| P20 | Medium | Most pop-ups | Header menu, season poster and gallery, squad official, blog photo: both engines. Event, report, contact photos and reel pop-ups: WebKit only | Open, then close | Focus doesn't return to the button that opened it, so a keyboard or screen reader user starts again from the top of the page. | `components/layout/Navbar.tsx`, `components/events/season/parts.tsx`, `components/blog/paper/Article.tsx:18`, `components/members/album/CardDialog.tsx`, `components/contact/interaction/Dialog.tsx:49` | Not visible in a picture |
| P21 | Medium | /alumni, /about, / and pop-ups | iOS 15 and Samsung 18 (stand-in) | Open Alumni | Alumni is 557px wide on a 390px phone (iOS 15); About scrolls 10px sideways (Samsung 18). Drawers have no height limit (`92dvh`), small links lose their larger tap area, and the clock's ring labels are missing. | `app/globals.css`, `components/teams/announcement/ProfileDrawer.tsx:131`, `components/alumni/relay/AlumniDrawer.tsx:157`, `components/home/clock/clock.module.css` | [picture](phone-shots/P21-old-browsers-alumni.webp) |
| P22 | Medium | /, /members, /alumni, /teams, /blog/* | 360x800 with text at 200%, Chromium | Set text size to 200% | Menu covers the club logo; the member cards shrink to 96px with cut names; squad names and "HONOURS" are cut; the story fact file runs off the paper. | `components/layout/Navbar.tsx`, `components/members/album/PanelAlbum.tsx:17`, `components/teams/squad-select/Stage.tsx`, `components/blog/paper/Article.tsx` | [picture](phone-shots/P22-text200-home.webp) [picture](phone-shots/P22-text200-members.webp) [picture](phone-shots/P22-text200-teams.webp) [picture](phone-shots/P22-text200-story.webp) |
| P23 | Medium | /teams/*, /alumni, /members | All phones, both engines | Open a player, an alumnus or a member card | Links smaller than a thumb: honours 34px (player), 42px and 21px (alumni), Call, Chat and Copy 32px (member card). | `components/teams/announcement/ProfileDrawer.tsx`, `components/alumni/relay/AlumniDrawer.tsx`, `components/members/album/CardBack.tsx:35` | Not visible in a picture |
| P24 | Medium | /contact | All phones | Tap the FAQ search | The search field is 24px tall. | `components/contact/extras/Faq.tsx:117` | Not visible in a picture |
| P25 | Medium | /blog/2026-events-in-review | All phones, Chromium | Open the story | Phones download photos 1038 to 1920px wide for 56px boxes. | `components/blog/paper/Article.tsx` | Not visible in a picture |
| P26 | Medium | /teams/*, /events/ncc, /events/*/*, /achievements/*, /members | Lighthouse mobile | Load the page on slow 4G | The main content appears later than 2.5s (numbers below). Squad pages wait for the animation code before showing the title; season pages load a full-width photo only to blur it. | `components/teams/announcement/LineupHero.tsx`, `components/events/season/Cover.tsx`, `components/achievements/report/`, `components/members/album/Deck.tsx` | See "Speed" |
| P27 | Medium | /achievements/* | Lighthouse mobile | Load a report | The heading jumps 29px when the font arrives: layout shift 0.071 (target 0.05). On a report with two tags, the row above it wraps onto a second line in the stand-in font only. | `components/achievements/report/MatchReport.tsx:151` | See "Speed" |
| P28 | High | Every public page | 768 to 1023px wide (a phone on its side, a small tablet), WebKit. The live site too | Scroll to the footer, tap the light/dark switch | The page crashes: 8 of 9 tries. The switch grew and shrank while the browser was still spreading the new theme over the page. Found while fixing, so it is not in the "before" table. **I don't know if a real iPhone or iPad crashes too.** | `components/layout/Footer.tsx`, `app/globals.css` (`socket-rise`) | Not visible in a picture |
| P29 | High | /achievements with a filter in the link | Any size, more often on slow phones. Seen in Chromium and WebKit; it happens on computers too, the cause is timing | Open `/achievements?sport=football&year=2024` several times | Sometimes the heading says "Showing 1 achievement in football from 2024" and every other year is still listed under it, for good. With the processor slowed 6 times: between 0 and 5 visits out of 8, depending on the moment the scripts arrive. Found by the new shared-link test, so it is not in the "before" table. | `components/achievements/trophy/TrophyRoom.tsx:174` | [picture](phone-shots/P29-achievements-filter.webp) |
| P30 | High | /blog with a filter in the link | Every device, the live site too | Tap a topic, sport or tag on a story | The whole archive opens, unfiltered. The page wrote its own empty filters to the address first, and so cleared the link's filters before they were read. Found by a stricter test: it is not in the 'before' table, where I had only looked for matching text on the page. | `components/blog/paper/Listing.tsx:37` | Looks like a normal, unfiltered archive |
| P31 | Medium | Every link to a #section | WebKit, about 1 visit in 20 on /blog#archive | Open `/blog#archive` several times | The page stops partway, up to 3,900px from the section. The browser drops the smooth scroll that runs while the page is still loading. | `app/globals.css:163` | Not visible in a picture |
| P32 | Medium | Every public page | 844x390, Chromium 161 on GitHub's Linux machine; any phone or small tablet 768 to 1023px wide that draws text slightly wider than Windows does | Open any page and look at its width | The page is 2px wider than the screen. The invisible "Dark mode" hint under the footer's switch sticks out past the edge. Found by the first run on GitHub. | `components/layout/ThemeToggle.tsx:90` | Not visible in a picture |

### How they were fixed

| ID | What changed | Commit |
|---|---|---|
| P01 | Card sizes use percentages, which every browser knows. The cards look the same as before in new browsers. | 6710458 |
| P02 | The foil now blends only with the card's own background, so Firefox draws the photo and name above it. | 2252d17 |
| P03 | A section also appears once it fills a quarter of the screen, however tall it is. | dcb13fd |
| P04 | On a phone held sideways the card opens wide and low. Name readable, buttons 44px. | 45de1d8 |
| P05 | The first render matches the server's, so React keeps the page. | f862cbf |
| P06 | Stuck, the filters fold into one row above a thin season rail, and the page doesn't jump. On a phone held sideways the bar doesn't stick. | 5e3e813 |
| P07 | The footer leaves room for the sound button. | 1bdf334 |
| P08 | The X stays in its corner while the pop-up scrolls. | d7e9465 |
| P09 | The send button waits at the end of the form when the screen is short: keyboard open, or held sideways. | 0cbd796 |
| P10 | The header uses its light-on-dark colours while it lies over Home's photos. | 45cdf93 |
| P11 | The kit strip only scrolls sideways. | 253ce0b |
| P12, P13 | Card and name label stay on the screen. The first tap shows the card in Chrome too. | bf355ce |
| P14 | One column of sports on phones. | cdd5aa7 |
| P15 | The tab strip scrolls to the current tab. | a30bd20 |
| P16 | The shelf starts at the page margin. | d5400d5 |
| P17, P24 | The address breaks between words. The FAQ search is 44px. | 4664ee3 |
| P18 | The line is slightly larger and bolder, with a dark edge around the letters. | 5002ef3 |
| P19, P20 | The page behind is locked, and focus goes back to the button that opened the pop-up. | 8232eb1 |
| P21 | Fallbacks for `cqw`, `overflow: clip`, `translate`, `dvh` and `color-mix()`. | 0533ea7 |
| P22 | Names, headings, cards, Menu and the fact file fit at 200%. Tabs and filters stick below the taller header, not behind it. | 11a2091, 45cdf93, 37db14e |
| P23 | Links in the drawers, on the card and above a report are 44px. | 39951ab, d600f83 |
| P25 | Thumbnails load a 160px copy. | 82fb194 |
| P26 | **Partly.** Squad pages are fast now. Four page types still miss the target, see "Speed". | 98aab4e |
| P27 | On phones the tags have a line of their own, so the row is the same height in any font. The heading's stand-in font is also the same width as the real one now. | d27eb1a, 4bf3c08 |
| P28 | The switch waits until the new theme is in place. 0 crashes in 18 tries. | 58e37b8 |
| P29 | The list starts again with the link's filters, so nothing has to leave it. 0 of 204 visits wrong, 59 of 204 before. No other page has the same fault (33 pages and links checked). | 86cbc84 |
| P30 | The archive writes the address only after a reader changes something. Checked: sport, topic, tag and year links, also when tapped inside a story. | 47776fc |
| P31 | A page opened on a section jumps there at once; scrolling is smooth after it has loaded. 0 of 600 visits stopped early, 9 of 200 before. | 6323723 |
| P32 | In the footer the hint lines up with the right side of the switch. | c3f0ad4 |
| Links | `/blog#archive` stopped halfway down the screen on a phone held sideways; now it stops under the header. | a7d8ab4 |
| Taps | Opening a member card or an alumni profile drew every other card again. Now only that card: 184 → 112ms and 208 → 184ms (middle of 7, processor slowed 4 times). | 50ab0d7 |

## Speed

Before → after the fixes. Lighthouse mobile, middle of 3 runs, on this computer. Bold = misses the target (LCP 2.5s, CLS 0.05).

| Page type | Score | LCP | CLS | Blocking time |
|---|---|---|---|---|
| home | 99 → 99 | 1.51s → 1.55s | 0.000 → 0.005 | 40 → 91ms |
| events | 99 → 99 | 1.55s → 1.70s | 0.000 → 0.000 | 26 → 34ms |
| series | 90 → 91 | **3.49s** → **3.43s** | 0.000 → 0.004 | 21 → 14ms |
| season | 90 → 91 | **3.48s** → **3.43s** | 0.000 → 0.004 | 10 → 14ms |
| teams | 100 → 100 | 1.51s → 1.51s | 0.001 → 0.024 | 13 → 12ms |
| squad | 78 → 99 | **5.97s** → 1.55s | 0.000 → 0.000 | 28 → 47ms |
| achievements | 99 → 99 | 1.55s → 1.55s | 0.000 → 0.003 | 17 → 15ms |
| report | 89 → 90 | **3.61s** → **3.52s** | **0.071** → 0.000 | 22 → 8ms |
| about | 99 → 98 | 1.55s → 1.70s | 0.000 → 0.000 | 69 → 74ms |
| alumni | 99 → 99 | 1.55s → 1.55s | 0.000 → 0.000 | 19 → 13ms |
| members | 92 → 92 | **3.27s** → **3.36s** | 0.000 → 0.000 | 10 → 20ms |
| blog | 99 → 99 | 1.70s → 1.55s | 0.000 → 0.000 | 22 → 41ms |
| story | 99 → 99 | 1.69s → 1.70s | 0.000 → 0.000 | 26 → 30ms |
| contact | 100 → 100 | 1.25s → 1.36s | 0.000 → 0.000 | 9 → 13ms |
| launch | 98 → 94 | 1.70s → 1.71s | 0.008 → 0.002 | 68 → 220ms |
| login | 100 → 100 | 1.39s → 1.39s | 0.000 → 0.000 | 8 → 14ms |

"launch" is the redirect to Home. **Why four page types stay above 2.5s:** their main content is a photo, and Lighthouse's estimate adds all the scripts loaded before it (about 270KB, of which 101KB is React and Next.js). The photo itself is preloaded and shows as soon as it arrives.

One run at 360x800 with the processor really slowed 4 times and a real slow 4G connection. INP can't be measured in a lab, so the last column is the slowest time from a tap to the next frame (target 200ms):

| Page | LCP | CLS | Longest frame while scrolling | Slowest tap |
|---|---|---|---|---|
| Home | 1.14s → 1.35s | 0.004 → 0.004 | 24ms → 34ms | 160ms → 200ms |
| Events | 0.99s → 1.13s | 0.000 → 0.000 | **147ms** → **170ms** | 184ms → 168ms |
| Season (NCC 2026) | 1.10s → 1.40s | 0.002 → 0.004 | 19ms → 18ms | 120ms → 112ms |
| Teams | 1.02s → 0.96s | 0.029 → 0.020 | 18ms → 19ms | **224ms** → 112ms |
| Squad (football, men) | **5.86s** → 1.38s | 0.000 → 0.000 | 36ms → 45ms | 120ms → 144ms |
| Achievements | 0.89s → 0.95s | 0.000 → 0.002 | 30ms → 35ms | 128ms → 144ms |
| Report | 2.00s → 2.03s | 0.013 → 0.001 | 28ms → 35ms | 96ms → 104ms |
| About | 1.22s → 1.24s | 0.031 → 0.031 | 32ms → 38ms | **256ms** → **296ms** |
| Alumni | 0.93s → 1.16s | 0.000 → 0.000 | 21ms → 28ms | 200ms → **224ms** |
| Members | 2.06s → 2.12s | 0.049 → 0.049 | 33ms → 36ms | 136ms → 152ms |
| Blog | 0.99s → 1.46s | 0.014 → 0.013 | 19ms → 19ms | 160ms → 168ms |
| Story | 1.01s → 1.42s | 0.000 → 0.000 | 19ms → 19ms | 152ms → 168ms |
| Contact | 0.82s → 0.84s | 0.000 → 0.000 | 26ms → 28ms | 72ms → 88ms |

All 13 pages in this table show their main content within 2.5s (the event series page was not in this run). Blog and Season came 0.3 to 0.5s later than before, still well inside the target. Two things are left. Scrolling Events still stops once for about 170ms, when the archive comes into view. And these are single taps, which vary: repeated 7 times, Menu on About takes 144ms and an alumni profile 184ms (middle values), both inside the target.

## Old browsers

`package.json` promises iOS 15+ and Samsung Internet 18+. Neither can be run here, so I rewrote the site's CSS to remove what they don't know and looked at 15 main pages. This is a **stand-in, not a test on those phones**. Features that had no fallback before P01 and P21 were fixed:

| Feature | Missing in | What happens | Problem |
|---|---|---|---|
| Container units (`cqw`) | iOS 15, Samsung 18 to 19 | Member and alumni cards collapse; squad photo and clock sizes fall back badly | P01, P21 |
| `overflow: clip` | iOS 15 | Alumni can be dragged sideways | P21 |
| `translate:` on its own | Samsung 18 to 19 | The 44px tap area of small buttons lands beside the button; About is 10px too wide | P21 |
| `dvh`, `svh` | iOS 15.0 to 15.3, Samsung 18 to 20 | Drawers have no maximum height; the launch screen loses its sizes | P21 |
| `color-mix()` | iOS 15 to 16.1, Samsung 18 to 21 | Some tints on the clock, poster wall and kit room are missing. Text stays readable | P21 |
| `:has()` | iOS 15.0 to 15.3, Samsung 18 to 19 | Only extras: neighbours moving aside, focus rings. When one is in a list with other selectors, the whole list is lost | P21 |
| `mask` without `-webkit-` | Samsung 18 to 24, Chrome 113 (seen there) | The crest on member cards is a plain shield | Low |
| `text-wrap: balance`, view transitions, `@property` | Various | Nothing breaks | none |

## Low: listed, not changed

- /events/ncc/2019: cramped text in one button.
- /about: "Start the wave" is 40px, and faces in the stand are 42 to 43px in landscape.
- /blog: story titles are 40px tall links at 568 to 690 wide; the Gazette's hashtag areas overlap.
- Home: "Board flip sound" is 39px at 320.
- About reel: the year bar is see-through.
- Footer: the Bangla line leaves "তে" alone on the last row at some widths.
- Small text, 10 to 13px: footer, event lines, blog labels, notes on Contact.
- Some explanations and captions appear on mouse hover only (report fact sheet, opening whistle, "Load live map").
- Member card: the bio stops after 3 lines. At 360 wide, the long role "General Secretary & Acting Treasurer" covers part of the face.
- Firefox: one name on Home is clipped by 6px.
- Old browsers: the crest on member cards is a plain shield.
- Squad pages on wide computer screens (not phones): the player count beside a long team name, such as Badminton Women, drops to a new line until the title font arrives, and the page jumps.
- On a very slow processor, about 1 load in 160 makes React build the page again (error 418). The page still works. It happened before the fixes too; the cause is not proven, but the page's content is the same both times, so it looks like a timing problem inside React or Next.js.
- Contact: the strip of partner logos scrolls sideways by itself, but can't be reached with a keyboard while animations are on.

## Second round: the open decisions

| What | Now | Commit |
|---|---|---|
| **A short database failure emptied pages** (new, found while comparing screenshots) | Two failed reads were enough: Home and Events lost every event and a real event page became a 404, also after the database was back. Now the last good page stays, and a busy database is asked again up to three times. Tried with reads failing on purpose, before and after the fix. | 42022bb |
| Past events called "Upcoming" (NFL 2019, NSU Tryouts 2024) | Once an event has a date, the date decides. The dashboard doesn't have to be corrected for this. | 8604aad |
| Placeholder on About | Replaced by a sentence from the club's own mission: "Sportsmanship and fair play are part of our mission." | 8604aad |
| Android's Back button left the page | It closes the open pop-up, on all 18. The next Back leaves the page. Needs Chrome 126 or newer; older browsers behave as before. | cdbe536 |
| Slow pages (P26) | The main photo is drawn together with the first text, and the member deck loads smaller photos for the cards behind. The site icon went from 128KB to 13KB. | 3e657ad |
| Lighthouse check on GitHub | The limits now fit the site, see below. | 85882e3 |
| Screenshots | Every pull request photographs all pages before and after, see "Keeping it fixed". | e05b589 |

**Speed of the four slow pages.** Lighthouse's estimate, before → now: season 3.43s → 3.13 to 3.25s, Members 3.36s → 2.98s, series 3.43s → 3.17s, report 3.52s → 3.38s. They still miss 2.5s in the estimate, which counts all scripts loaded before a photo. On a phone that is really slowed down (processor 4 times, slow 4G) Members went from 2.3s to about 1.5s, and the season page takes 1.4 to 1.5s.

**The Lighthouse limits were relaxed; the pages did not become that small.** Scripts: from 150KB to 320KB per page (the pages send 262 to 303KB; React and Next.js alone are 101KB). Main content: 2.5s everywhere, except 3.5s for `/events/ncc/2026` and `/members`. Jumping stays at 0.05. Getting under 150KB would need another animation library, which is a project of its own.

### Still needs you

- **Larger photos.** 11 photos of NSU World Cup Fiesta 2026 are only 206x206; one is also the cover of the story "BBA Elites win the futsal". Two player photos of the men's handball squad are 333x208. They look soft on every screen, and only the originals can fix that. (The first round named the Chess & Carrom logo here by mistake.)

## Not tested

- **Real phones.** The second round used real Chrome 149 on an Android 17 emulator for the Back button and the on-screen keyboard. Also not tested: Samsung Internet, Edge, Opera, UC Browser, Facebook and Messenger themselves.
- **iOS 15 and Samsung 18** beyond the stand-in above.
- **Swipes in WebKit**: the test tool can't swipe there. Taps and pop-ups were tested.
- **The on-screen keyboard of iPhones**: it was imitated by making the screen shorter. Android's own keyboard was tested on the emulator: the fields of Contact and the login password stay visible, and nothing zooms in.
- **Closing a pop-up with Back in Firefox and Samsung Internet**: only Chrome was tried.
- **The launch countdown screen**: launch night is over, so /launch sends you to Home.
- **The admin dashboard**: it needs a local database and a test admin. Docker and the Supabase command line tool are not on this computer.

### Checking the admin dashboard by hand

On a phone, signed in as usual. Use a draft or a test item, and delete it afterwards.

1. Sign in, enter the MFA code: the number keyboard opens and the page doesn't zoom in.
2. Open and close the side menu. Go to every section from it.
3. In every section: no sideways scroll, nothing under the header or a bottom bar.
4. Open one item in Events, Teams, Members, Achievements, Blog and Alumni. Scroll to the end with the keyboard open: Save stays reachable.
5. Upload one photo from the camera and one from the gallery. Crop it.
6. Open a delete confirmation and cancel it.
7. Turn the phone with a form half filled in: the text is still there.
8. Lock the phone for a minute, come back: still signed in, nothing lost.
9. Repeat steps 2 to 4 in light theme.
10. Sign out, press Back: the dashboard doesn't show.

## How it was checked

| What | How |
|---|---|
| Every page at every size, before and after the fixes | `node qa/audit.mjs --browsers chromium --sizes phones --routes all --motion on` (1184 page loads); WebKit 333; Firefox 111; Chrome 113 37 |
| Light theme, no animations, Lite mode, large text | The same script with `--theme light` (74 loads), `--motion off` (185), `--lite` (37), `--text 130` and `--text 200` (117) |
| Widths in between | `--sweep`: 320 to 1024 on the 15 main pages, no width breaks the layout sideways |
| Pop-ups | 18 pop-ups at 360x640, 390x844 and 844x390 in Chromium and WebKit: open, scroll, close, turn the phone |
| Touch | Scrolling with a finger that starts on 22 different things, sideways swipes, 11 shared links, plain phone, mail and map links, the contact form, fast scroll and Back |
| Phone-width system font | Small labels use the system's own monospace font, and Windows' is about 9% narrower than those of iPhones, Android and Linux. Every page at all 32 phone sizes again with a font as wide as theirs (1184 loads): none scrolls sideways, nothing new cut off |
| Computers | Every page at 1366x768 and 1920x1080 after the fixes (74 loads), to see that nothing broke there |
| Old browsers | `--pretend ios15` and `--pretend samsung18` |
| Safety | The tests stop every write to the live site. Congrats and claps get a made-up answer; no form was sent |

## Keeping it fixed

`qa/e2e` now opens, scrolls and closes every pop-up, swipes, and loads every page with animations on, upright and sideways. Pull requests run the short set. **Actions → Responsive & cross-browser → Run workflow** runs every size and engine.

**Screenshots.** On every pull request the job **screenshots, before and after** builds the site without and with the change and photographs each page on a phone, an iPhone and a laptop. It never blocks the pull request. If a page looks different it leaves a warning:

1. Open the job from the pull request, then **Summary**: it lists the pages that differ, and where.
2. To see them, download **before-and-after** under Artifacts, unpack it and open `index.html`: it shows both pictures and the difference.
3. Merge if every difference is meant.

No pictures are kept in the repo. The pages show the live database, so a stored picture would be wrong after the next event or story, and a full set is about 60MB.

**New pop-ups** must call `useBackCloses` (`lib/popup.ts`), and **new database reads** for public pages go through `read` (`lib/data/read.ts`).
