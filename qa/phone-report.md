# Phone report

_24 December 2026. Production build of `main` (90a04b3), reading the live database. Emulated phones only: no real phone was used. Written before any fix._

## Summary

- **No page scrolls sideways** at any of the 32 phone and tablet sizes in Chromium, 9 in WebKit, 3 in Firefox or in Chrome 113. The only sideways scroll is in the stand-ins for very old browsers (P21).
- **27 problems to fix: 1 Blocker, 8 High, 18 Medium.** The small ones and the decisions are listed at the end.
- **The worst for most visitors:** pages on their side. The About panel is blank (P03), member cards can't be read (P04), the Achievements filters cover most of the screen (P06) and the light/dark switch can't be tapped (P07).
- **The worst for some visitors:** member cards are empty in Firefox, also on computers (P02), and collapse on iPhones still on iOS 15 and old Samsung browsers (P01).
- **Speed:** 11 of 16 page types meet every target. Squad pages are the slowest: 5.97s until the main photo shows, against a target of 2.5s.
- **Not tested:** the admin dashboard, the launch countdown screen, and real phones.

## Page by browser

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
| P27 | Medium | /achievements/* | Lighthouse mobile | Load a report | The heading moves when its font arrives: layout shift 0.071 (target 0.05). | `components/achievements/report/` | See "Speed" |

## Speed

Lighthouse mobile, middle of 3 runs, on this computer. Bold = misses the target (LCP 2.5s, CLS 0.05).

| Page type | Score | LCP | CLS | Blocking time |
|---|---|---|---|---|
| home | 99 | 1.51s | 0.000 | 40ms |
| events | 99 | 1.55s | 0.000 | 26ms |
| series | 90 | **3.49s** | 0.000 | 21ms |
| season | 90 | **3.48s** | 0.000 | 10ms |
| teams | 100 | 1.51s | 0.001 | 13ms |
| squad | 78 | **5.97s** | 0.000 | 28ms |
| achievements | 99 | 1.55s | 0.000 | 17ms |
| report | 89 | **3.61s** | **0.071** | 22ms |
| about | 99 | 1.55s | 0.000 | 69ms |
| alumni | 99 | 1.55s | 0.000 | 19ms |
| members | 92 | **3.27s** | 0.000 | 10ms |
| blog | 99 | 1.70s | 0.000 | 22ms |
| story | 99 | 1.69s | 0.000 | 26ms |
| contact | 100 | 1.25s | 0.000 | 9ms |
| launch | 98 | 1.70s | 0.008 | 68ms |
| login | 100 | 1.39s | 0.000 | 8ms |

"launch" is the redirect to Home. One run at 360x800 with a 4x slower processor and slow 4G. INP can't be measured in a lab, so the last column is the time from a tap to the next frame (target 200ms):

| Page | LCP | CLS | Scroll: usual / longest frame | Slowest taps |
|---|---|---|---|---|
| Home | 1.14s | 0.004 | 18 / 24ms | Menu 160ms |
| Events | 0.99s | 0.000 | 18 / **147ms** | Menu 184ms, Filters 160ms |
| Season (NCC 2026) | 1.10s | 0.002 | 18 / 19ms | Menu 120ms, photo 80ms |
| Teams | 1.02s | 0.029 | 18 / 18ms | **Cricket 224ms** |
| Squad (football, men) | **5.86s** | 0.000 | 18 / 36ms | Menu 120ms |
| Achievements | 0.89s | 0.000 | 18 / 30ms | Menu 128ms |
| Report | 2.00s | 0.013 | 18 / 28ms | photo 96ms |
| About | 1.22s | 0.031 | 18 / 32ms | **Menu 256ms**, reel 152ms |
| Alumni | 0.93s | 0.000 | 18 / 21ms | profile 200ms |
| Members | 2.06s | 0.049 | 18 / 33ms | card 136ms |
| Blog | 0.99s | 0.014 | 18 / 19ms | Menu 160ms |
| Story | 1.01s | 0.000 | 18 / 19ms | Menu 152ms |
| Contact | 0.82s | 0.000 | 18 / 26ms | FAQ 72ms |

Scrolling has no long freezes except one of 147ms on Events.

## Old browsers

`package.json` promises iOS 15+ and Samsung Internet 18+. Neither can be run here, so I rewrote the site's CSS to remove what they don't know and looked at 15 main pages. This is a **stand-in, not a test on those phones**. Features without a fallback:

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
- Reports in landscape: breadcrumb links are 20px tall.
- /teams: "Start the wave" is 40px. /about: faces in the stand are 42 to 43px in landscape.
- /blog: story titles are 40px tall links at 568 to 690 wide; the Gazette's hashtag areas overlap.
- Home: "Board flip sound" is 39px at 320.
- About reel: the year bar is see-through.
- Footer: the Bangla line leaves "তে" alone on the last row at some widths.
- Small text, 10 to 13px: footer, event lines, blog labels, notes on Contact.
- Some explanations and captions appear on mouse hover only (report fact sheet, opening whistle, "Load live map").
- Member card: the bio stops after 3 lines. At 360 wide, the long role "General Secretary & Acting Treasurer" covers part of the face.
- Firefox: one name on Home is clipped by 6px.
- Old browsers: the crest on member cards is a plain shield.

## Needs a decision or new content

- Past events are marked "Upcoming" ("Next up NFL 2019", "NSU Tryouts 2024"). The dates or statuses need correcting in the dashboard.
- About still shows the placeholder "[one real example of sportsmanship]".
- The Chess & Carrom logo (206x206) and a handball photo (333x208) are too small to look sharp.
- Android's Back button leaves the page instead of closing a pop-up (only the Achievements report closes). Changing that touches every pop-up.

## Not tested

- **Real phones**, and Samsung Internet, Edge, Opera, UC Browser, Facebook and Messenger themselves.
- **iOS 15 and Samsung 18** beyond the stand-in above.
- **Swipes in WebKit**: the test tool can't swipe there. Taps and pop-ups were tested.
- **A real on-screen keyboard**: it was imitated by making the screen shorter.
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
| Every page at every size | `node qa/audit.mjs --browsers chromium --sizes phones --routes all --motion on` (1184 page loads); WebKit 333; Firefox 111; Chrome 113 37 |
| Light theme, no animations, Lite mode, large text | The same script with `--theme light` (74 loads), `--motion off` (185), `--lite` (37), `--text 130` and `--text 200` (117) |
| Widths in between | `--sweep`: 320 to 1024 on the 15 main pages, no width breaks the layout sideways |
| Pop-ups | 18 pop-ups at 360x640, 390x844 and 844x390 in Chromium and WebKit: open, scroll, close, turn the phone |
| Touch | Scrolling with a finger that starts on 22 different things, sideways swipes, 11 shared links, plain phone, mail and map links, the contact form, fast scroll and Back |
| Old browsers | `--pretend ios15` and `--pretend samsung18` |
| Safety | The tests stop every write to the live site. Congrats and claps get a made-up answer; no form was sent |

Full-page screenshots leave the lower half of Home blank, because the browser skips sections that are off screen. The pictures here are taken one screen at a time. The `@visual` tests have the same weakness.
