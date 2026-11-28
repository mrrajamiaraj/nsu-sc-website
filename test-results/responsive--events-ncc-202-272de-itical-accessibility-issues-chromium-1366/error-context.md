# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /events/ncc/2026 >> no serious or critical accessibility issues
- Location: qa\e2e\responsive.spec.ts:101:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (2)",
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
          - link "Teams" [ref=e22] [cursor=pointer]:
            - /url: /teams
            - generic [aria-hidden]: Teams
          - link "Achievements" [ref=e27] [cursor=pointer]:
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
      - article [ref=e79]:
        - paragraph [ref=e80]
        - generic [ref=e84]:
          - 'button "NSU Chess & Carrom 2026: open the poster" [ref=e86] [cursor=pointer]'
          - generic [ref=e87]:
            - navigation "Breadcrumb" [ref=e88]:
              - link "Events" [ref=e89] [cursor=pointer]:
                - /url: /events
              - link "Chess & Carrom" [ref=e92] [cursor=pointer]:
                - /url: /events/ncc
              - generic [ref=e95]: Season 2 · 2026
            - paragraph [ref=e96]: Chess & carrom · Intra-NSU
            - paragraph [aria-hidden] [ref=e103]: NCC'26
            - heading "NSU Chess & Carrom 2026" [level=1] [ref=e104]
            - generic [ref=e105]: Completed
            - generic [ref=e108]:
              - generic [ref=e109]:
                - term [ref=e110]: Dates
                - definition [ref=e111]: 6–7 Oct 2026
              - generic [ref=e112]:
                - term [ref=e113]: Venue
                - definition [ref=e114]: NSU Main Plaza
              - generic [ref=e115]:
                - term [ref=e116]: Categories
                - definition [ref=e117]: "4"
              - generic [ref=e118]:
                - term [ref=e119]: Organised by
                - definition [ref=e120]: NSU Games & Sports Club
            - generic [ref=e122]:
              - button "Share" [ref=e123] [cursor=pointer]
              - link "WhatsApp" [ref=e130] [cursor=pointer]:
                - /url: https://wa.me/?text=NSU%20Chess%20%26%20Carrom%202026%20https%3A%2F%2Fnsusc.org%2Fevents%2Fncc%2F2026
        - navigation "Seasons" [ref=e131]:
          - generic [ref=e132]:
            - button "Season 1 · 2019, archive record" [ref=e133] [cursor=pointer]:
              - generic [ref=e134]:
                - generic [ref=e135]: Season
                - generic [ref=e136]: "1"
              - generic [ref=e139]:
                - generic [ref=e140]: "2019"
                - generic [ref=e141]: Archive
            - button "Season 2 · 2026" [ref=e142] [cursor=pointer]:
              - generic [ref=e143]:
                - generic [ref=e144]: Season
                - generic [ref=e145]: "2"
              - generic [ref=e146]: "2026"
        - navigation "On this page" [ref=e150]:
          - generic [ref=e151]:
            - link "Results" [ref=e152] [cursor=pointer]:
              - /url: "#results"
            - link "Stats" [ref=e154] [cursor=pointer]:
              - /url: "#stats"
            - link "Gallery" [ref=e155] [cursor=pointer]:
              - /url: "#gallery"
            - link "About" [ref=e156] [cursor=pointer]:
              - /url: "#about"
            - link "Roll of honour" [ref=e157] [cursor=pointer]:
              - /url: "#honours"
        - generic [ref=e158]:
          - generic [ref=e160]:
            - region "Results" [ref=e161]:
              - heading "Results" [level=2] [ref=e163]
              - generic [ref=e166]:
                - generic [ref=e167]:
                  - generic [ref=e168]: Category
                  - generic [ref=e169]: Champion
                  - generic [ref=e170]: Runner-up
                - list [ref=e171]:
                  - listitem [ref=e172]:
                    - generic [ref=e173]: Male doubles
                    - button "Shadow Hunters. Open the winners card." [ref=e175] [cursor=pointer]:
                      - generic [aria-hidden] [ref=e183]:
                        - generic [ref=e184]:
                          - generic [ref=e185]: S
                          - generic [ref=e187]: H
                          - generic [ref=e189]: A
                          - generic [ref=e191]: D
                          - generic [ref=e193]: O
                          - generic [ref=e195]: W
                        - generic [ref=e197]:
                          - generic [ref=e198]: H
                          - generic [ref=e200]: U
                          - generic [ref=e202]: "N"
                          - generic [ref=e204]: T
                          - generic [ref=e206]: E
                          - generic [ref=e208]: R
                          - generic [ref=e210]: S
                    - generic [ref=e212]: Bio Micro Breakers
                    - button "Share this result" [ref=e213] [cursor=pointer]
                  - listitem [ref=e220]:
                    - generic [ref=e221]: Female doubles
                    - button "Double Trouble. Open the winners card." [ref=e223] [cursor=pointer]:
                      - generic [aria-hidden] [ref=e231]:
                        - generic [ref=e232]:
                          - generic [ref=e233]: D
                          - generic [ref=e235]: O
                          - generic [ref=e237]: U
                          - generic [ref=e239]: B
                          - generic [ref=e241]: L
                          - generic [ref=e243]: E
                        - generic [ref=e245]:
                          - generic [ref=e246]: T
                          - generic [ref=e248]: R
                          - generic [ref=e250]: O
                          - generic [ref=e252]: U
                          - generic [ref=e254]: B
                          - generic [ref=e256]: L
                          - generic [ref=e258]: E
                    - generic [ref=e260]: Candy Crush
                    - button "Share this result" [ref=e261] [cursor=pointer]
                  - listitem [ref=e268]:
                    - generic [ref=e269]: Mixed doubles
                    - button "She & Coach. Open the winners card." [ref=e271] [cursor=pointer]:
                      - generic [aria-hidden] [ref=e279]:
                        - generic [ref=e280]:
                          - generic [ref=e281]: S
                          - generic [ref=e283]: H
                          - generic [ref=e285]: E
                        - generic [ref=e287]: "&"
                        - generic [ref=e290]:
                          - generic [ref=e291]: C
                          - generic [ref=e293]: O
                          - generic [ref=e295]: A
                          - generic [ref=e297]: C
                          - generic [ref=e299]: H
                    - generic [ref=e301]: Team Lanka
                    - button "Share this result" [ref=e302] [cursor=pointer]
                  - listitem [ref=e309]:
                    - generic [ref=e310]: Chess
                    - button "Ragib Arif Sharar. Open the winners card." [ref=e312] [cursor=pointer]:
                      - generic [aria-hidden] [ref=e320]:
                        - generic [ref=e321]:
                          - generic [ref=e322]: R
                          - generic [ref=e324]: A
                          - generic [ref=e326]: G
                          - generic [ref=e328]: I
                          - generic [ref=e330]: B
                        - generic [ref=e332]:
                          - generic [ref=e333]: A
                          - generic [ref=e335]: R
                          - generic [ref=e337]: I
                          - generic [ref=e339]: F
                        - generic [ref=e341]:
                          - generic [ref=e342]: S
                          - generic [ref=e344]: H
                          - generic [ref=e346]: A
                          - generic [ref=e348]: R
                          - generic [ref=e350]: A
                          - generic [ref=e352]: R
                    - generic [ref=e354]: Imtiaz Ahammed
                    - button "Share this result" [ref=e355] [cursor=pointer]
            - region "By the numbers" [ref=e362]:
              - heading "By the numbers" [level=2] [ref=e364]
              - generic [ref=e367]:
                - term [ref=e368]: Categories
                - definition [ref=e369]:
                  - generic [ref=e370]: "4"
                  - generic [ref=e372]:
                    - generic [ref=e373]: "0"
                    - generic [ref=e375]: "4"
            - region "Gallery" [ref=e377]:
              - generic [ref=e378]:
                - heading "Gallery" [level=2] [ref=e379]
                - generic [ref=e380]: 1 photo · press G
              - button "Open photo 1 of 1" [ref=e383] [cursor=pointer]
          - region "About NSU Chess & Carrom" [ref=e384]:
            - heading "About NSU Chess & Carrom" [level=2] [ref=e386]
            - generic [ref=e388]:
              - generic [ref=e389]:
                - paragraph [ref=e390]: The battle of minds, skills, and precision is back!
                - paragraph [ref=e391]: Get ready for an exciting showdown where strategy meets passion and every move counts. Who will rise above the competition and claim the championship title?
              - generic [ref=e392]:
                - paragraph [ref=e393]: NSU Chess & Carrom is an intra-NSU chess & carrom event run by NSU Games & Sports Club.
                - paragraph [ref=e394]: It is open to NSU students.
                - paragraph [ref=e395]: "2 seasons on record: 2019, 2026."
        - generic [ref=e396]:
          - region "Roll of honour" [ref=e397]:
            - heading "Roll of honour" [level=2] [ref=e399]
            - generic [ref=e401]:
              - paragraph [ref=e402]: 2 seasons · since 2019
              - table [ref=e405]:
                - rowgroup [ref=e406]:
                  - row [ref=e407]:
                    - columnheader "Season" [ref=e408]
                    - columnheader "Year" [ref=e409]
                    - columnheader "Male doubles" [ref=e410]
                    - columnheader "Female doubles" [ref=e411]
                    - columnheader "Mixed doubles" [ref=e412]
                    - columnheader "Chess" [ref=e413]
                - rowgroup [ref=e414]:
                  - row [ref=e415]:
                    - rowheader "Season 2" [ref=e416]
                    - cell "2026" [ref=e417]
                    - cell "Shadow Hunters" [ref=e418]
                    - cell "Double Trouble" [ref=e419]
                    - cell "She & Coach" [ref=e420]
                    - cell "Ragib Arif Sharar" [ref=e421]
                  - row [ref=e422] [cursor=pointer]:
                    - rowheader "Season 1" [ref=e423]:
                      - link "Season 1" [ref=e424]:
                        - /url: /events/ncc/2019
                    - cell "2019" [ref=e425]
                    - cell [ref=e426]
                    - cell [ref=e427]
                    - cell [ref=e428]
                    - cell [ref=e429]
          - navigation "More events" [ref=e430]:
            - link "← Previous event NBL'26 NSU Basketball League (NBL) 2026" [ref=e431] [cursor=pointer]:
              - /url: /events/nbl/2026
              - generic [ref=e432]: ← Previous event
              - generic [ref=e433]: NBL'26
              - generic [ref=e434]: NSU Basketball League (NBL) 2026
          - generic [ref=e435]:
            - heading "More NSU Chess & Carrom seasons" [level=3] [ref=e436]
            - list [ref=e437]:
              - listitem [ref=e438]:
                - link "NCC'19 Season 1 · 2019" [ref=e439] [cursor=pointer]:
                  - /url: /events/ncc/2019
                  - generic [ref=e440]: NCC'19
                  - generic [ref=e449]: Season 1 · 2019
          - generic [ref=e450]:
            - heading "More events in 2026" [level=3] [ref=e451]
            - list [ref=e452]:
              - listitem [ref=e453]:
                - link "NBL'26 NSU Basketball League (NBL) 2026" [ref=e454] [cursor=pointer]:
                  - /url: /events/nbl/2026
                  - generic [ref=e455]: NBL'26
                  - generic [ref=e458]: NSU Basketball League (NBL) 2026
              - listitem [ref=e459]:
                - link "NWCF'26 NSU World Cup Fiesta 2026" [ref=e460] [cursor=pointer]:
                  - /url: /events/nwcf/2026
                  - generic [ref=e461]: NWCF'26
                  - generic [ref=e464]: NSU World Cup Fiesta 2026
              - listitem [ref=e465]:
                - link "KHAR'26 KHAR NIGHTS" [ref=e466] [cursor=pointer]:
                  - /url: /events/khar/2026
                  - generic [ref=e467]: KHAR'26
                  - generic [ref=e470]: KHAR NIGHTS
              - listitem [ref=e471]:
                - link "NIBCT'26 NSU Inter Batch Cricket Tournament 2026" [ref=e472] [cursor=pointer]:
                  - /url: /events/nibct/2026
                  - generic [ref=e473]: NIBCT'26
                  - generic [ref=e476]: NSU Inter Batch Cricket Tournament 2026
              - listitem [ref=e477]:
                - link "NIBFT'26 NSU Inter Batch Football Tournament 2026" [ref=e478] [cursor=pointer]:
                  - /url: /events/nibft/2026
                  - generic [ref=e479]: NIBFT'26
                  - generic [ref=e482]: NSU Inter Batch Football Tournament 2026
              - listitem [ref=e483]:
                - link "NSM'26 NSUSC Shuttle Masters 2026" [ref=e484] [cursor=pointer]:
                  - /url: /events/nsm/2026
                  - generic [ref=e485]: NSM'26
                  - generic [ref=e488]: NSUSC Shuttle Masters 2026
        - region "Play in the next season" [ref=e489]:
          - generic [ref=e490]:
            - generic [ref=e491]:
              - paragraph [ref=e492]: Admit one · NSU SC · NCC
              - heading "Play in the next season" [level=2] [ref=e493]
              - paragraph [ref=e494]: Tell the panel you want in, and they’ll let you know when NSU Chess & Carrom returns.
              - generic [ref=e495]:
                - link "Get notified" [ref=e496] [cursor=pointer]:
                  - /url: /contact?topic=events&about=NSU%20Chess%20%26%20Carrom%2C%20Season%202%20%C2%B7%202026#contact-form
                - link "Join the club" [ref=e497] [cursor=pointer]:
                  - /url: /contact?topic=trials#contact-form
            - paragraph [ref=e502]: NCC
    - contentinfo [ref=e503]:
      - generic [ref=e504]:
        - link [ref=e505] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e507]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e508]:
          - list [ref=e509]:
            - listitem [ref=e510]:
              - link "Events" [ref=e511] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e512]:
              - link "Teams" [ref=e513] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e514]:
              - link "Achievements" [ref=e515] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e516]:
              - link "Members" [ref=e517] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e518]:
              - link "Alumni" [ref=e519] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e520]:
              - link "Blog" [ref=e521] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e522]:
              - link "About" [ref=e523] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e524]:
              - link "Contact" [ref=e525] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e526]:
        - paragraph [ref=e527]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e529] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e530]
  - button "Interface sounds" [ref=e531] [cursor=pointer]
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