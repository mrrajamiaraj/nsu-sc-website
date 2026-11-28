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
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (1)",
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
        - button "Menu" [ref=e9] [cursor=pointer]
    - main [ref=e11]:
      - generic [ref=e15]:
        - generic [ref=e16]:
          - generic [ref=e17]:
            - paragraph [ref=e18]: Record book
            - heading "The trophy room" [level=1] [ref=e19]: The trophyroom
            - paragraph [ref=e20]: Every title, podium and personal award won in NSU colours.
          - generic [ref=e21]:
            - button "2 Titles. Show only these." [ref=e22] [cursor=pointer]:
              - generic [ref=e25]: "2"
              - generic [aria-hidden] [ref=e28]: Titles
            - button "1 Podiums. Show only these." [ref=e29] [cursor=pointer]:
              - generic [ref=e32]: "1"
              - generic [aria-hidden] [ref=e35]: Podiums
            - button "1 Individual awards. Show only these." [ref=e36] [cursor=pointer]:
              - generic [ref=e39]: "1"
              - generic [aria-hidden] [ref=e42]: Individual awards
            - button "3 Club milestones. Show only these." [ref=e43] [cursor=pointer]:
              - generic [ref=e46]: "3"
              - generic [aria-hidden] [ref=e49]: Club milestones
        - region "Titles" [ref=e50]:
          - generic [ref=e53]:
            - paragraph [ref=e54]: The real wins
            - heading "Titles" [level=2] [ref=e55]
          - generic [ref=e60]:
            - button "2026, Futsal, Champion & best player, Futsal League Bangladesh · Kazi Ibrahim Ahamed Mridul" [ref=e67] [cursor=pointer]:
              - generic [aria-hidden] [ref=e69]:
                - generic [ref=e71]: Futsal
                - generic [ref=e72]: "2026"
                - generic [ref=e73]: Champion & best player
                - generic [ref=e75]: Futsal League Bangladesh · Kazi Ibrahim Ahamed Mridul
            - button "2013, Cricket, Champions, ULAB Fair Play Cup" [ref=e82] [cursor=pointer]:
              - generic [aria-hidden] [ref=e83]:
                - generic [ref=e85]: Cricket
                - generic [ref=e86]: "2013"
                - generic [ref=e87]: Champions
                - generic [ref=e89]: ULAB Fair Play Cup
            - button "1997, Football, Hat-trick champions, Intra NSU Football · Batch '96" [ref=e96] [cursor=pointer]:
              - generic [aria-hidden] [ref=e97]:
                - generic [ref=e99]: Football
                - generic [ref=e100]: "1997"
                - generic [ref=e101]: Hat-trick champions
                - generic [ref=e103]: Intra NSU Football · Batch '96
        - generic [ref=e104]:
          - generic [ref=e106]:
            - group "Filter by type" [ref=e107]:
              - button "All10" [pressed] [ref=e108] [cursor=pointer]
              - button "Titles2" [ref=e110] [cursor=pointer]
              - button "Podiums1" [ref=e111] [cursor=pointer]
              - button "Individual1" [ref=e112] [cursor=pointer]
              - button "Milestones3" [ref=e113] [cursor=pointer]
              - button "Moments3" [ref=e114] [cursor=pointer]
            - button "Filters" [ref=e115] [cursor=pointer]
          - generic [ref=e119]:
            - region "Achievements in 2026" [ref=e120]:
              - generic [ref=e122]:
                - paragraph [ref=e123]:
                  - text: "2026"
                  - generic [aria-hidden] [ref=e124]: "2026"
                - paragraph [ref=e125]: 2 entries
              - list [ref=e126]:
                - listitem [ref=e127]:
                  - button "Best player Futsal Champion & Best Player, Futsal League Bangladesh 2026 Kazi Ibrahim Ahamed Mridul captained IM10 FC to the Futsal League Bangladesh 2026 title and was named Best Player of the Tournament." [ref=e128] [cursor=pointer]:
                    - generic [ref=e129]:
                      - generic [ref=e130]:
                        - generic [ref=e131]: Best player
                        - generic [ref=e132]: Futsal
                      - generic [ref=e137]: Champion & Best Player, Futsal League Bangladesh 2026
                      - generic [ref=e138]: Kazi Ibrahim Ahamed Mridul captained IM10 FC to the Futsal League Bangladesh 2026 title and was named Best Player of the Tournament.
                - listitem [ref=e142]:
                  - button "Milestone Club Appreciation Partner, PUNAB July Uprising Memorial Award 2026 NSU Games & Sports Club was named an Appreciation Partner of the PUNAB July Uprising Memorial Award 2026." [ref=e143] [cursor=pointer]:
                    - generic [ref=e144]:
                      - generic [ref=e145]:
                        - generic [ref=e146]: Milestone
                        - generic [ref=e147]: Club
                      - generic [ref=e154]: Appreciation Partner, PUNAB July Uprising Memorial Award 2026
                      - generic [ref=e155]: NSU Games & Sports Club was named an Appreciation Partner of the PUNAB July Uprising Memorial Award 2026.
            - region "Achievements in 2024" [ref=e159]:
              - generic [ref=e161]:
                - paragraph [ref=e162]:
                  - text: "2024"
                  - generic [aria-hidden] [ref=e163]: "2024"
                - paragraph [ref=e164]: 1 entry
              - list [ref=e165]:
                - listitem [ref=e166]:
                  - button "Runners-up Football (Male) Runners-up, BSL Inter-University Futsal Tournament 2024 NSU's men's football team finished runners-up at the BSL Inter-University Futsal Tournament 2024." [ref=e167] [cursor=pointer]:
                    - generic [ref=e168]:
                      - generic [ref=e169]:
                        - generic [ref=e170]: Runners-up
                        - generic [ref=e171]: Football (Male)
                      - generic [ref=e176]: Runners-up, BSL Inter-University Futsal Tournament 2024
                      - generic [ref=e177]: NSU's men's football team finished runners-up at the BSL Inter-University Futsal Tournament 2024.
            - region "Achievements in 2022" [ref=e181]:
              - generic [ref=e183]:
                - paragraph [ref=e184]:
                  - text: "2022"
                  - generic [aria-hidden] [ref=e185]: "2022"
                - paragraph [ref=e186]: 2 entries
              - list [ref=e187]:
                - listitem [ref=e188]:
                  - button "Milestone Club Honoured at BIUSC 2022 Prize Giving Ceremony NSU's athletes were honoured at the Bangabandhu Inter University Sports Championship 2022 prize giving ceremony." [ref=e189] [cursor=pointer]:
                    - generic [ref=e190]:
                      - generic [ref=e191]:
                        - generic [ref=e192]: Milestone
                        - generic [ref=e193]: Club
                      - generic [ref=e200]: Honoured at BIUSC 2022 Prize Giving Ceremony
                      - generic [ref=e201]: NSU's athletes were honoured at the Bangabandhu Inter University Sports Championship 2022 prize giving ceremony.
                - listitem [ref=e205]:
                  - button "Moment Football (Male) NFL 2022 trophy unveiling & media coverage The NSU Football League 2022 trophy was unveiled at a ceremony covered by the media." [ref=e206] [cursor=pointer]:
                    - generic [ref=e207]:
                      - generic [ref=e208]:
                        - generic [ref=e209]: Moment
                        - generic [ref=e210]: Football (Male)
                      - generic [ref=e215]: NFL 2022 trophy unveiling & media coverage
                      - generic [ref=e216]: The NSU Football League 2022 trophy was unveiled at a ceremony covered by the media.
            - region "Achievements in 2013" [ref=e220]:
              - generic [ref=e222]:
                - paragraph [ref=e223]:
                  - text: "2013"
                  - generic [aria-hidden] [ref=e224]: "2013"
                - paragraph [ref=e225]: 2 entries
              - list [ref=e226]:
                - listitem [ref=e227]:
                  - button "Champions Cricket Champions, 6th ULAB Fair Play Cup NSU won the 6th ULAB Fair Play Cup, an inter-private university cricket tournament, in 2013." [ref=e228] [cursor=pointer]:
                    - generic [ref=e229]:
                      - generic [ref=e230]:
                        - generic [ref=e231]: Champions
                        - generic [ref=e232]: Cricket
                      - generic [ref=e237]: Champions, 6th ULAB Fair Play Cup
                      - generic [ref=e238]: NSU won the 6th ULAB Fair Play Cup, an inter-private university cricket tournament, in 2013.
                - listitem [ref=e242]:
                  - button "Moment Club NSUers meet Dhaka Gladiators The club brought NSU students together with the Dhaka Gladiators for a meet-up in February 2013." [ref=e243] [cursor=pointer]:
                    - generic [ref=e244]:
                      - generic [ref=e245]:
                        - generic [ref=e246]: Moment
                        - generic [ref=e247]: Club
                      - generic [ref=e254]: NSUers meet Dhaka Gladiators
                      - generic [ref=e255]: The club brought NSU students together with the Dhaka Gladiators for a meet-up in February 2013.
            - region "Achievements in 1997" [ref=e259]:
              - generic [ref=e261]:
                - paragraph [ref=e262]:
                  - text: "1997"
                  - generic [aria-hidden] [ref=e263]: "1997"
                - paragraph [ref=e264]: 1 entry
              - list [ref=e265]:
                - listitem [ref=e266]:
                  - button "Champions Football (Male) Hat-trick champions, Intra NSU Football Tournament Batch '96 won the Intra NSU Football Tournament in 1997, completing a hat-trick of titles." [ref=e267] [cursor=pointer]:
                    - generic [ref=e268]:
                      - generic [ref=e269]:
                        - generic [ref=e270]: Champions
                        - generic [ref=e271]: Football (Male)
                      - generic [ref=e276]: Hat-trick champions, Intra NSU Football Tournament
                      - generic [ref=e277]: Batch '96 won the Intra NSU Football Tournament in 1997, completing a hat-trick of titles.
        - region "From the archive" [ref=e281]:
          - heading "From the archive" [level=2] [ref=e282]
          - paragraph [ref=e283]:
            - text: Moments we’re still dating. Know the year?
            - link "Tell us" [ref=e284] [cursor=pointer]:
              - /url: /contact?topic=other
            - text: .
          - list [ref=e285]:
            - listitem [ref=e286]:
              - button "NSU Sports Carnival prize giving" [ref=e287] [cursor=pointer]
            - listitem [ref=e290]:
              - button "Inauguration of the new NSU field" [ref=e291] [cursor=pointer]
        - navigation "All achievements" [ref=e294]:
          - list [ref=e295]:
            - listitem [ref=e296]:
              - link "Appreciation Partner, PUNAB July Uprising Memorial Award 2026" [ref=e297] [cursor=pointer]:
                - /url: /achievements/appreciation-partner-punab-july-uprising-memorial-award-2026
            - listitem [ref=e298]:
              - link "Champion & Best Player, Futsal League Bangladesh 2026" [ref=e299] [cursor=pointer]:
                - /url: /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026
            - listitem [ref=e300]:
              - link "Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e301] [cursor=pointer]:
                - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
            - listitem [ref=e302]:
              - link "Honoured at BIUSC 2022 Prize Giving Ceremony" [ref=e303] [cursor=pointer]:
                - /url: /achievements/biusc-2022-prize-giving
            - listitem [ref=e304]:
              - link "NFL 2022 trophy unveiling & media coverage" [ref=e305] [cursor=pointer]:
                - /url: /achievements/nfl-2022-trophy-unveiling
            - listitem [ref=e306]:
              - link "NSUers meet Dhaka Gladiators" [ref=e307] [cursor=pointer]:
                - /url: /achievements/nsuers-meet-dhaka-gladiators-2013
            - listitem [ref=e308]:
              - link "Champions, 6th ULAB Fair Play Cup" [ref=e309] [cursor=pointer]:
                - /url: /achievements/champions-ulab-fair-play-cup-2013
            - listitem [ref=e310]:
              - link "Hat-trick champions, Intra NSU Football Tournament" [ref=e311] [cursor=pointer]:
                - /url: /achievements/hat-trick-champions-intra-nsu-football-1997
            - listitem [ref=e312]:
              - link "NSU Sports Carnival prize giving" [ref=e313] [cursor=pointer]:
                - /url: /achievements/nsu-sports-carnival-prize-giving
            - listitem [ref=e314]:
              - link "Inauguration of the new NSU field" [ref=e315] [cursor=pointer]:
                - /url: /achievements/new-nsu-field-inauguration
        - region "Your name could be next." [ref=e316]:
          - generic [ref=e318]:
            - heading "Your name could be next." [level=2] [ref=e319]
            - paragraph [ref=e320]: Sign-ups open
            - generic [ref=e324]:
              - link "Join the club (opens the sign-up form)" [ref=e326] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
                - text: Join the club
                - generic [ref=e329]: (opens the sign-up form)
              - link "See fixtures & results" [ref=e330] [cursor=pointer]:
                - /url: /events
    - contentinfo [ref=e331]:
      - generic [ref=e332]:
        - link [ref=e333] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e335]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e336]:
          - list [ref=e337]:
            - listitem [ref=e338]:
              - link "Events" [ref=e339] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e340]:
              - link "Teams" [ref=e341] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e342]:
              - link "Achievements" [ref=e343] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e344]:
              - link "Members" [ref=e345] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e346]:
              - link "Alumni" [ref=e347] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e348]:
              - link "Blog" [ref=e349] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e350]:
              - link "About" [ref=e351] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e352]:
              - link "Contact" [ref=e353] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e354]:
        - paragraph [ref=e355]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e357] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e358]
  - button "Interface sounds" [ref=e359] [cursor=pointer]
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