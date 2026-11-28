# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /achievements >> no serious or critical accessibility issues
- Location: qa\e2e\responsive.spec.ts:101:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (3)",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - generic [ref=e4]:
        - link "NSU SC logo NSU Games & Sports Club" [ref=e5] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e7]
          - generic [ref=e8]: NSU Games & Sports Club
        - navigation "Main" [ref=e9]:
          - link "Home" [ref=e10] [cursor=pointer]:
            - /url: /
            - generic [aria-hidden]: Home
          - link "Events" [ref=e16] [cursor=pointer]:
            - /url: /events
            - generic [aria-hidden]: Events
          - link "Teams" [ref=e21] [cursor=pointer]:
            - /url: /teams
            - generic [aria-hidden]: Teams
          - link "Achievements" [ref=e26] [cursor=pointer]:
            - /url: /achievements
            - generic [aria-hidden]: Achievements
          - link "About" [ref=e36] [cursor=pointer]:
            - /url: /about
            - generic [aria-hidden]: About
          - link "Alumni" [ref=e41] [cursor=pointer]:
            - /url: /alumni
            - generic [aria-hidden]: Alumni
          - link "Members" [ref=e47] [cursor=pointer]:
            - /url: /members
            - generic [aria-hidden]: Members
          - link "Blog" [ref=e55] [cursor=pointer]:
            - /url: /blog
            - generic [aria-hidden]: Blog
          - link "Contact" [ref=e61] [cursor=pointer]:
            - /url: /contact
            - generic [aria-hidden]: Contact
          - link "Join the club" [ref=e68] [cursor=pointer]:
            - /url: https://forms.google.com/nsusc-membership
            - generic [aria-hidden]: Join the club
    - main [ref=e74]:
      - generic [ref=e78]:
        - generic [ref=e79]:
          - generic [ref=e80]:
            - paragraph [ref=e81]: Record book
            - heading "The trophy room" [level=1] [ref=e82]: The trophyroom
            - paragraph [ref=e83]: Every title, podium and personal award won in NSU colours.
          - generic [ref=e84]:
            - button "2 Titles. Show only these." [ref=e85] [cursor=pointer]:
              - generic [ref=e88]: "2"
              - generic [aria-hidden] [ref=e91]: Titles
            - button "1 Podiums. Show only these." [ref=e92] [cursor=pointer]:
              - generic [ref=e95]: "1"
              - generic [aria-hidden] [ref=e98]: Podiums
            - button "1 Individual awards. Show only these." [ref=e99] [cursor=pointer]:
              - generic [ref=e102]: "1"
              - generic [aria-hidden] [ref=e105]: Individual awards
            - button "3 Club milestones. Show only these." [ref=e106] [cursor=pointer]:
              - generic [ref=e109]: "3"
              - generic [aria-hidden] [ref=e112]: Club milestones
        - region "Titles" [ref=e113]:
          - generic [ref=e116]:
            - paragraph [ref=e117]: The real wins
            - heading "Titles" [level=2] [ref=e118]
          - generic [ref=e123]:
            - button "2026, Futsal, Champion & best player, Futsal League Bangladesh · Kazi Ibrahim Ahamed Mridul" [ref=e130] [cursor=pointer]:
              - generic [aria-hidden] [ref=e132]:
                - generic [ref=e134]: Futsal
                - generic [ref=e135]: "2026"
                - generic [ref=e136]: Champion & best player
                - generic [ref=e138]: Futsal League Bangladesh · Kazi Ibrahim Ahamed Mridul
            - button "2013, Cricket, Champions, ULAB Fair Play Cup" [ref=e145] [cursor=pointer]:
              - generic [aria-hidden] [ref=e146]:
                - generic [ref=e148]: Cricket
                - generic [ref=e149]: "2013"
                - generic [ref=e150]: Champions
                - generic [ref=e152]: ULAB Fair Play Cup
            - button "1997, Football, Hat-trick champions, Intra NSU Football · Batch '96" [ref=e159] [cursor=pointer]:
              - generic [aria-hidden] [ref=e160]:
                - generic [ref=e162]: Football
                - generic [ref=e163]: "1997"
                - generic [ref=e164]: Hat-trick champions
                - generic [ref=e166]: Intra NSU Football · Batch '96
        - generic [ref=e167]:
          - generic [ref=e169]:
            - group "Filter by type" [ref=e170]:
              - button "All10" [pressed] [ref=e171] [cursor=pointer]
              - button "Titles2" [ref=e173] [cursor=pointer]
              - button "Podiums1" [ref=e174] [cursor=pointer]
              - button "Individual1" [ref=e175] [cursor=pointer]
              - button "Milestones3" [ref=e176] [cursor=pointer]
              - button "Moments3" [ref=e177] [cursor=pointer]
            - generic [ref=e178]:
              - 'button "Sport: All sports" [ref=e180] [cursor=pointer]':
                - generic [ref=e181]: All sports
              - generic [ref=e184]:
                - slider "Jump to year" [ref=e185] [cursor=pointer]:
                  - generic [ref=e230]: "2026"
                - generic [aria-hidden] [ref=e231]:
                  - generic [ref=e232]: "1990"
                  - generic [ref=e233]: "2026"
          - generic [ref=e237]:
            - region "Achievements in 2026" [ref=e238]:
              - generic [ref=e240]:
                - paragraph [ref=e241]:
                  - text: "2026"
                  - generic [aria-hidden] [ref=e242]: "2026"
                - paragraph [ref=e243]: 2 entries
              - list [ref=e244]:
                - listitem [ref=e245]:
                  - button "Best player Futsal Champion & Best Player, Futsal League Bangladesh 2026 Kazi Ibrahim Ahamed Mridul captained IM10 FC to the Futsal League Bangladesh 2026 title and was named Best Player of the Tournament." [ref=e246] [cursor=pointer]:
                    - generic [ref=e247]:
                      - generic [ref=e248]:
                        - generic [ref=e249]: Best player
                        - generic [ref=e250]: Futsal
                      - generic [ref=e255]: Champion & Best Player, Futsal League Bangladesh 2026
                      - generic [ref=e256]: Kazi Ibrahim Ahamed Mridul captained IM10 FC to the Futsal League Bangladesh 2026 title and was named Best Player of the Tournament.
                - listitem [ref=e263]:
                  - button "Milestone Club Appreciation Partner, PUNAB July Uprising Memorial Award 2026 NSU Games & Sports Club was named an Appreciation Partner of the PUNAB July Uprising Memorial Award 2026." [ref=e264] [cursor=pointer]:
                    - generic [ref=e265]:
                      - generic [ref=e266]:
                        - generic [ref=e267]: Milestone
                        - generic [ref=e268]: Club
                      - generic [ref=e275]: Appreciation Partner, PUNAB July Uprising Memorial Award 2026
                      - generic [ref=e276]: NSU Games & Sports Club was named an Appreciation Partner of the PUNAB July Uprising Memorial Award 2026.
            - region "Achievements in 2024" [ref=e283]:
              - generic [ref=e285]:
                - paragraph [ref=e286]:
                  - text: "2024"
                  - generic [aria-hidden] [ref=e287]: "2024"
                - paragraph [ref=e288]: 1 entry
              - list [ref=e289]:
                - listitem [ref=e290]:
                  - button "Runners-up Football (Male) Runners-up, BSL Inter-University Futsal Tournament 2024 NSU's men's football team finished runners-up at the BSL Inter-University Futsal Tournament 2024." [ref=e291] [cursor=pointer]:
                    - generic [ref=e292]:
                      - generic [ref=e293]:
                        - generic [ref=e294]: Runners-up
                        - generic [ref=e295]: Football (Male)
                      - generic [ref=e300]: Runners-up, BSL Inter-University Futsal Tournament 2024
                      - generic [ref=e301]: NSU's men's football team finished runners-up at the BSL Inter-University Futsal Tournament 2024.
            - region "Achievements in 2022" [ref=e308]:
              - generic [ref=e310]:
                - paragraph [ref=e311]:
                  - text: "2022"
                  - generic [aria-hidden] [ref=e312]: "2022"
                - paragraph [ref=e313]: 2 entries
              - list [ref=e314]:
                - listitem [ref=e315]:
                  - button "Milestone Club Honoured at BIUSC 2022 Prize Giving Ceremony NSU's athletes were honoured at the Bangabandhu Inter University Sports Championship 2022 prize giving ceremony." [ref=e316] [cursor=pointer]:
                    - generic [ref=e317]:
                      - generic [ref=e318]:
                        - generic [ref=e319]: Milestone
                        - generic [ref=e320]: Club
                      - generic [ref=e327]: Honoured at BIUSC 2022 Prize Giving Ceremony
                      - generic [ref=e328]: NSU's athletes were honoured at the Bangabandhu Inter University Sports Championship 2022 prize giving ceremony.
                - listitem [ref=e335]:
                  - button "Moment Football (Male) NFL 2022 trophy unveiling & media coverage The NSU Football League 2022 trophy was unveiled at a ceremony covered by the media." [ref=e336] [cursor=pointer]:
                    - generic [ref=e337]:
                      - generic [ref=e338]:
                        - generic [ref=e339]: Moment
                        - generic [ref=e340]: Football (Male)
                      - generic [ref=e345]: NFL 2022 trophy unveiling & media coverage
                      - generic [ref=e346]: The NSU Football League 2022 trophy was unveiled at a ceremony covered by the media.
            - region "Achievements in 2013" [ref=e353]:
              - generic [ref=e355]:
                - paragraph [ref=e356]:
                  - text: "2013"
                  - generic [aria-hidden] [ref=e357]: "2013"
                - paragraph [ref=e358]: 2 entries
              - list [ref=e359]:
                - listitem [ref=e360]:
                  - button "Champions Cricket Champions, 6th ULAB Fair Play Cup NSU won the 6th ULAB Fair Play Cup, an inter-private university cricket tournament, in 2013." [ref=e361] [cursor=pointer]:
                    - generic [ref=e362]:
                      - generic [ref=e363]:
                        - generic [ref=e364]: Champions
                        - generic [ref=e365]: Cricket
                      - generic [ref=e370]: Champions, 6th ULAB Fair Play Cup
                      - generic [ref=e371]: NSU won the 6th ULAB Fair Play Cup, an inter-private university cricket tournament, in 2013.
                - listitem [ref=e378]:
                  - button "Moment Club NSUers meet Dhaka Gladiators The club brought NSU students together with the Dhaka Gladiators for a meet-up in February 2013." [ref=e379] [cursor=pointer]:
                    - generic [ref=e380]:
                      - generic [ref=e381]:
                        - generic [ref=e382]: Moment
                        - generic [ref=e383]: Club
                      - generic [ref=e390]: NSUers meet Dhaka Gladiators
                      - generic [ref=e391]: The club brought NSU students together with the Dhaka Gladiators for a meet-up in February 2013.
            - region "Achievements in 1997" [ref=e398]:
              - generic [ref=e400]:
                - paragraph [ref=e401]:
                  - text: "1997"
                  - generic [aria-hidden] [ref=e402]: "1997"
                - paragraph [ref=e403]: 1 entry
              - list [ref=e404]:
                - listitem [ref=e405]:
                  - button "Champions Football (Male) Hat-trick champions, Intra NSU Football Tournament Batch '96 won the Intra NSU Football Tournament in 1997, completing a hat-trick of titles." [ref=e406] [cursor=pointer]:
                    - generic [ref=e407]:
                      - generic [ref=e408]:
                        - generic [ref=e409]: Champions
                        - generic [ref=e410]: Football (Male)
                      - generic [ref=e415]: Hat-trick champions, Intra NSU Football Tournament
                      - generic [ref=e416]: Batch '96 won the Intra NSU Football Tournament in 1997, completing a hat-trick of titles.
        - region "From the archive" [ref=e423]:
          - heading "From the archive" [level=2] [ref=e424]
          - paragraph [ref=e425]:
            - text: Moments we’re still dating. Know the year?
            - link "Tell us" [ref=e426] [cursor=pointer]:
              - /url: /contact?topic=other
            - text: .
          - list [ref=e427]:
            - listitem [ref=e428]:
              - button "NSU Sports Carnival prize giving" [ref=e429] [cursor=pointer]
            - listitem [ref=e432]:
              - button "Inauguration of the new NSU field" [ref=e433] [cursor=pointer]
        - navigation "All achievements" [ref=e436]:
          - list [ref=e437]:
            - listitem [ref=e438]:
              - link "Appreciation Partner, PUNAB July Uprising Memorial Award 2026" [ref=e439] [cursor=pointer]:
                - /url: /achievements/appreciation-partner-punab-july-uprising-memorial-award-2026
            - listitem [ref=e440]:
              - link "Champion & Best Player, Futsal League Bangladesh 2026" [ref=e441] [cursor=pointer]:
                - /url: /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026
            - listitem [ref=e442]:
              - link "Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e443] [cursor=pointer]:
                - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
            - listitem [ref=e444]:
              - link "Honoured at BIUSC 2022 Prize Giving Ceremony" [ref=e445] [cursor=pointer]:
                - /url: /achievements/biusc-2022-prize-giving
            - listitem [ref=e446]:
              - link "NFL 2022 trophy unveiling & media coverage" [ref=e447] [cursor=pointer]:
                - /url: /achievements/nfl-2022-trophy-unveiling
            - listitem [ref=e448]:
              - link "NSUers meet Dhaka Gladiators" [ref=e449] [cursor=pointer]:
                - /url: /achievements/nsuers-meet-dhaka-gladiators-2013
            - listitem [ref=e450]:
              - link "Champions, 6th ULAB Fair Play Cup" [ref=e451] [cursor=pointer]:
                - /url: /achievements/champions-ulab-fair-play-cup-2013
            - listitem [ref=e452]:
              - link "Hat-trick champions, Intra NSU Football Tournament" [ref=e453] [cursor=pointer]:
                - /url: /achievements/hat-trick-champions-intra-nsu-football-1997
            - listitem [ref=e454]:
              - link "NSU Sports Carnival prize giving" [ref=e455] [cursor=pointer]:
                - /url: /achievements/nsu-sports-carnival-prize-giving
            - listitem [ref=e456]:
              - link "Inauguration of the new NSU field" [ref=e457] [cursor=pointer]:
                - /url: /achievements/new-nsu-field-inauguration
        - region "Your name could be next." [ref=e458]:
          - generic [ref=e460]:
            - heading "Your name could be next." [level=2] [ref=e461]
            - paragraph [ref=e462]: Sign-ups open
            - generic [ref=e466]:
              - link "Join the club (opens the sign-up form)" [ref=e468] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
                - text: Join the club
                - generic [ref=e471]: (opens the sign-up form)
              - link "See fixtures & results" [ref=e472] [cursor=pointer]:
                - /url: /events
    - contentinfo [ref=e473]:
      - generic [ref=e474]:
        - link [ref=e475] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e477]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e478]:
          - list [ref=e479]:
            - listitem [ref=e480]:
              - link "Events" [ref=e481] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e482]:
              - link "Teams" [ref=e483] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e484]:
              - link "Achievements" [ref=e485] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e486]:
              - link "Members" [ref=e487] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e488]:
              - link "Alumni" [ref=e489] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e490]:
              - link "Blog" [ref=e491] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e492]:
              - link "About" [ref=e493] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e494]:
              - link "Contact" [ref=e495] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e496]:
        - paragraph [ref=e497]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e499] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e500]
  - button "Interface sounds" [ref=e501] [cursor=pointer]
```

# Test source

```ts
  5   | // scroll, no clipped or overlapping text, 44px tap targets on touch, no serious axe issues,
  6   | // a visible focus ring on every Tab stop, and (tagged @visual) a full-page screenshot.
  7   | 
  8   | export const ROUTES = [
  9   |   "/",
  10  |   "/events",
  11  |   "/events/ncc/2026",
  12  |   "/events/ncc/2019",
  13  |   "/teams",
  14  |   "/teams/football-men",
  15  |   "/achievements",
  16  |   "/achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026",
  17  |   "/about",
  18  |   "/alumni",
  19  |   "/members",
  20  |   "/blog",
  21  |   "/blog/mridul-futsal-league-bangladesh-2026",
  22  |   "/contact",
  23  | ];
  24  | 
  25  | // Tap-target exceptions, with the reason (WCAG 2.5.8 allows inline targets in a sentence).
  26  | const TAP_EXEMPT = [
  27  |   "input#contact-", // the contact form is a sentence; its blanks sit in the text
  28  |   "button#contact-topic",
  29  |   "input#u-", // the alumni update form, also a sentence
  30  |   "select#u-",
  31  | ];
  32  | 
  33  | async function open(page: Page, route: string) {
  34  |   await page.goto(route, { waitUntil: "load" });
  35  |   // Let fonts and late layout settle (data that loads after paint: the player deck).
  36  |   await page.evaluate(() => document.fonts.ready);
  37  |   await page.waitForTimeout(800);
  38  | }
  39  | 
  40  | for (const route of ROUTES) {
  41  |   test.describe(route, () => {
  42  |     test("no horizontal scroll", async ({ page }) => {
  43  |       await open(page, route);
  44  |       const { sw, vw } = await page.evaluate(() => ({ sw: document.scrollingElement!.scrollWidth, vw: window.innerWidth }));
  45  |       expect(sw, `page is ${sw - vw}px wider than the viewport`).toBeLessThanOrEqual(vw);
  46  |     });
  47  | 
  48  |     test("no clipped or overlapping text", async ({ page }) => {
  49  |       await open(page, route);
  50  |       const problems = await page.evaluate(() => {
  51  |         const out: string[] = [];
  52  |         const visible = (el: Element) => {
  53  |           const r = el.getBoundingClientRect();
  54  |           const s = getComputedStyle(el);
  55  |           return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.opacity !== "0" && !el.closest("[aria-hidden=true], .sr-only");
  56  |         };
  57  |         const items = Array.from(document.querySelectorAll("h1, h2, h3, button, a.inline-flex, [data-nameplate]")).filter(visible);
  58  |         for (const el of items) {
  59  |           const s = getComputedStyle(el);
  60  |           const clipped = /(hidden|clip)/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 2 && s.textOverflow !== "ellipsis" && !/line-clamp|truncate/.test((el as HTMLElement).className);
  61  |           if (clipped && (el.textContent ?? "").trim()) out.push(`clipped: ${el.tagName} "${el.textContent!.trim().slice(0, 40)}"`);
  62  |         }
  63  |         // Headings that overlap each other (not nested, both visible on screen).
  64  |         const heads = items.filter((el) => /^H[1-3]$/.test(el.tagName));
  65  |         for (let i = 0; i < heads.length; i++)
  66  |           for (let j = i + 1; j < heads.length; j++) {
  67  |             const a = heads[i].getBoundingClientRect();
  68  |             const b = heads[j].getBoundingClientRect();
  69  |             if (heads[i].contains(heads[j]) || heads[j].contains(heads[i])) continue;
  70  |             const overlap = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  71  |             if (overlap > 40) out.push(`overlap: "${heads[i].textContent!.trim().slice(0, 30)}" × "${heads[j].textContent!.trim().slice(0, 30)}"`);
  72  |           }
  73  |         return out;
  74  |       });
  75  |       expect(problems).toEqual([]);
  76  |     });
  77  | 
  78  |     test("tap targets are at least 44px on touch", async ({ page }, info) => {
  79  |       test.skip(!info.project.metadata.touch, "touch projects only");
  80  |       await open(page, route);
  81  |       const small = await page.evaluate((exempt) => {
  82  |         const out: string[] = [];
  83  |         for (const el of Array.from(document.querySelectorAll("a[href], button, [role=button], input:not([type=hidden]), select, textarea, summary"))) {
  84  |           const r = el.getBoundingClientRect();
  85  |           const s = getComputedStyle(el);
  86  |           if (!r.width || !r.height || s.visibility === "hidden" || el.closest("[aria-hidden=true]")) continue;
  87  |           // Below the fold elements may still be in their entrance animation.
  88  |           if (r.top > window.innerHeight * 3) continue;
  89  |           if (el.tagName === "A" && s.display === "inline" && /^(P|LI|SPAN|DD|TD|FIGCAPTION)$/.test(el.parentElement?.tagName ?? "")) continue;
  90  |           const after = getComputedStyle(el, "::after");
  91  |           const w = after.content !== "none" && after.position === "absolute" ? Math.max(r.width, parseFloat(after.width) || 0) : r.width;
  92  |           const h = after.content !== "none" && after.position === "absolute" ? Math.max(r.height, parseFloat(after.height) || 0) : r.height;
  93  |           const label = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} "${(el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 30)}" ${Math.round(w)}×${Math.round(h)}`;
  94  |           if ((w < 44 || h < 44) && !exempt.some((x: string) => label.startsWith(x))) out.push(label);
  95  |         }
  96  |         return out;
  97  |       }, TAP_EXEMPT);
  98  |       expect(small).toEqual([]);
  99  |     });
  100 | 
  101 |     test("no serious or critical accessibility issues", async ({ page }) => {
  102 |       await open(page, route);
  103 |       const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
  104 |       const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
> 105 |       expect(bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
      |                                                                        ^ Error: expect(received).toEqual(expected) // deep equality
  106 |     });
  107 | 
  108 |     test("keyboard: every Tab stop shows a focus ring", async ({ page, browserName }, info) => {
  109 |       test.skip(info.project.metadata.touch === true, "desktop keyboards");
  110 |       test.skip(browserName === "webkit", "Safari only tabs to links with the Option key");
  111 |       await open(page, route);
  112 |       const missing: string[] = [];
  113 |       for (let i = 0; i < 15; i++) {
  114 |         await page.keyboard.press("Tab");
  115 |         const r = await page.evaluate(() => {
  116 |           const el = document.activeElement as HTMLElement | null;
  117 |           if (!el || el === document.body) return null;
  118 |           const s = getComputedStyle(el);
  119 |           const ring = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
  120 |           const shadow = s.boxShadow !== "none";
  121 |           const underline = s.textDecorationLine.includes("underline");
  122 |           return { label: `${el.tagName.toLowerCase()} "${(el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 30)}"`, ok: ring || shadow || underline };
  123 |         });
  124 |         if (r && !r.ok) missing.push(r.label);
  125 |       }
  126 |       expect(missing).toEqual([]);
  127 |     });
  128 | 
  129 |     test("full-page screenshot @visual", async ({ page }) => {
  130 |       await open(page, route);
  131 |       await expect(page).toHaveScreenshot(`${route === "/" ? "home" : route.slice(1).replace(/\//g, "_")}.png`, { fullPage: true });
  132 |     });
  133 |   });
  134 | }
  135 | 
  136 | // Overlays: open, Esc closes, focus stays inside while open.
  137 | test("event gallery lightbox traps focus and closes on Esc", async ({ page }) => {
  138 |   await open(page, "/events/ncc/2026");
  139 |   await page.getByRole("button", { name: /Open photo 1/ }).first().click();
  140 |   const dialog = page.getByRole("dialog");
  141 |   await expect(dialog).toBeVisible();
  142 |   for (let i = 0; i < 6; i++) {
  143 |     await page.keyboard.press("Tab");
  144 |     expect(await page.evaluate(() => Boolean(document.activeElement?.closest("[role=dialog]")))).toBe(true);
  145 |   }
  146 |   await page.keyboard.press("Escape");
  147 |   await expect(dialog).toBeHidden();
  148 | });
  149 | 
```