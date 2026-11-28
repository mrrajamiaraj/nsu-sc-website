# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026 >> no serious or critical accessibility issues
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
      - generic [ref=e79]:
        - generic [ref=e81]:
          - link "Trophy room" [ref=e82] [cursor=pointer]:
            - /url: /achievements
          - navigation "Breadcrumb" [ref=e86]:
            - list [aria-hidden]:
              - listitem:
                - link:
                  - /url: /achievements
                  - text: Trophy room
              - listitem:
                - generic [aria-hidden]: /
                - link:
                  - /url: /achievements?year=2026
                  - text: "2026"
              - listitem:
                - generic [aria-hidden]: /
                - link:
                  - /url: /achievements?type=individual
                  - text: Best player
          - button "Share" [ref=e87] [cursor=pointer]
          - status [ref=e96]
          - generic [ref=e97]:
            - generic "No previous achievement"
            - 'link "Next achievement: Appreciation Partner, PUNAB July Uprising Memorial Award 2026" [ref=e99] [cursor=pointer]':
              - /url: /achievements/appreciation-partner-punab-july-uprising-memorial-award-2026
        - article [ref=e102]:
          - generic [ref=e103]:
            - 'button "Open the photo full screen. Shortcut: L" [ref=e108] [cursor=pointer]':
              - img "Champion & Best Player, Futsal League Bangladesh 2026" [ref=e109]
            - generic [ref=e120]:
              - generic [ref=e121]:
                - list [ref=e122]:
                  - listitem [ref=e123]:
                    - link "Best player" [ref=e124] [cursor=pointer]:
                      - /url: /achievements?type=individual
                  - listitem [ref=e125]:
                    - link "Champions" [ref=e126] [cursor=pointer]:
                      - /url: /achievements?type=title
                  - listitem [ref=e127]:
                    - link "Futsal" [ref=e128] [cursor=pointer]:
                      - /url: /achievements?sport=futsal
                  - listitem [ref=e133]:
                    - link "2026" [ref=e134] [cursor=pointer]:
                      - /url: /achievements?year=2026
                - heading "Champion & Best Player Futsal League Bangladesh 2026" [level=1] [ref=e135]:
                  - text: Champion & Best Player
                  - generic [ref=e136]: Futsal League Bangladesh 2026
                - paragraph [ref=e137]: Kazi Ibrahim Ahamed Mridul captained IM10 FC to the Futsal League Bangladesh 2026 title and was named Best Player of the Tournament.
              - generic [ref=e139]:
                - generic [ref=e140]:
                  - term [ref=e141]: Result
                  - definition [ref=e142]:
                    - generic [ref=e143]:
                      - generic [ref=e144]: Result
                      - generic [ref=e145]: Champions
                      - tooltip "IM10 FC won the Futsal League Bangladesh 2026 title."
                - generic [ref=e147]:
                  - term [ref=e148]: Award
                  - definition [ref=e149]:
                    - generic [ref=e150]:
                      - generic [ref=e151]: Award
                      - generic [ref=e152]: Best Player
                      - tooltip "Named Best Player of the Tournament."
                - generic [ref=e154]:
                  - term [ref=e155]: Competition
                  - definition [ref=e156]:
                    - link "Competition Futsal League Bangladesh Futsal League Bangladesh, 2026 edition. See more futsal." [ref=e157] [cursor=pointer]:
                      - /url: /achievements?sport=futsal
                      - generic [ref=e158]: Competition
                      - generic [ref=e159]: Futsal League Bangladesh
                      - tooltip "Futsal League Bangladesh, 2026 edition. See more futsal."
                - generic [ref=e164]:
                  - term [ref=e165]: Team
                  - definition [ref=e166]:
                    - generic [ref=e167]:
                      - generic [ref=e168]: Team
                      - generic [ref=e169]: IM10 FC
                      - 'tooltip "IM10 FC: Mridul''s club team."'
                - generic [ref=e171]:
                  - term [ref=e172]: Role
                  - definition [ref=e173]:
                    - generic [ref=e174]:
                      - generic [ref=e175]: Role
                      - generic [ref=e176]: Captain
                      - tooltip "Mridul captained IM10 FC through the league."
                - generic [ref=e178]:
                  - term [ref=e179]: Year
                  - definition [ref=e180]:
                    - link "Year 2026 Everything on record for 2026." [ref=e181] [cursor=pointer]:
                      - /url: /achievements?year=2026
                      - generic [ref=e182]: Year
                      - generic [ref=e183]: "2026"
                      - tooltip "Everything on record for 2026."
              - generic [ref=e188]:
                - generic [ref=e189]:
                  - paragraph [ref=e190]:
                    - text: Kazi Ibrahim Ahamed Mridul went into
                    - link "Futsal League Bangladesh" [ref=e191] [cursor=pointer]:
                      - /url: /achievements?sport=futsal
                    - text: "2026 as captain of IM10 FC and came out of it with two honours: the league title for his side, and Best Player of the Tournament for himself."
                  - figure [ref=e192]:
                    - 'button "Copy quote: From the NAC-SAC corridors to the national stage." [ref=e193] [cursor=pointer]':
                      - blockquote [ref=e194]: From the NAC-SAC corridors to the national stage.
                      - generic [aria-hidden] [ref=e195]: Copy quote
                    - status [ref=e199]
                  - paragraph [ref=e200]: He led from the front. The club's account of the season credits his relentless passion, his tactical reading of the game and the sportsmanship he showed on the court, the qualities every NSUer on a team sheet is asked to carry.
                  - paragraph [ref=e201]:
                    - text: For the
                    - link "NSU" [ref=e202] [cursor=pointer]:
                      - /url: /about
                    - text: community it is a win to share. The club congratulates its captain, thanks him for the example he set on the biggest stage he has played on, and looks forward to the next one.
                - region "PEOPLE INVOLVED" [ref=e203]:
                  - heading "PEOPLE INVOLVED" [level=2] [ref=e204]
                  - list [ref=e205]:
                    - listitem [ref=e206]:
                      - button "Kazi Ibrahim Ahamed Mridul, Captain, IM10 FC. Open profile" [ref=e208] [cursor=pointer]:
                        - generic [aria-hidden] [ref=e213]: KI
                        - generic [ref=e214]: Kazi Ibrahim Ahamed Mridul
                        - generic [ref=e215]: Captain, IM10 FC
                - generic [ref=e218]:
                  - button "Send congrats" [ref=e219] [cursor=pointer]
                  - status [ref=e228]
          - region "More wins" [ref=e229]:
            - generic [ref=e230]:
              - heading "More wins" [level=2] [ref=e231]
              - link "See all →" [ref=e232] [cursor=pointer]:
                - /url: /achievements
            - generic [ref=e234]:
              - generic [ref=e235]:
                - button "Scroll back" [disabled]
                - button "Scroll on" [ref=e236] [cursor=pointer]
              - list [ref=e239]:
                - listitem [ref=e240]:
                  - link "Runners-up 2024 Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e241] [cursor=pointer]:
                    - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
                    - generic [ref=e244]:
                      - generic [ref=e245]:
                        - generic [ref=e246]: Runners-up
                        - generic [ref=e247]: "2024"
                      - generic [ref=e248]: Runners-up, BSL Inter-University Futsal Tournament 2024
                - listitem [ref=e249]:
                  - link "Champions 1997 Hat-trick champions, Intra NSU Football Tournament" [ref=e250] [cursor=pointer]:
                    - /url: /achievements/hat-trick-champions-intra-nsu-football-1997
                    - generic [ref=e253]:
                      - generic [ref=e254]:
                        - generic [ref=e255]: Champions
                        - generic [ref=e256]: "1997"
                      - generic [ref=e257]: Hat-trick champions, Intra NSU Football Tournament
                - listitem [ref=e258]:
                  - link "Moment 2022 NFL 2022 trophy unveiling & media coverage" [ref=e259] [cursor=pointer]:
                    - /url: /achievements/nfl-2022-trophy-unveiling
                    - generic [ref=e262]:
                      - generic [ref=e263]:
                        - generic [ref=e264]: Moment
                        - generic [ref=e265]: "2022"
                      - generic [ref=e266]: NFL 2022 trophy unveiling & media coverage
                - listitem [ref=e267]:
                  - link "Milestone 2026 Appreciation Partner, PUNAB July Uprising Memorial Award 2026" [ref=e268] [cursor=pointer]:
                    - /url: /achievements/appreciation-partner-punab-july-uprising-memorial-award-2026
                    - generic [ref=e271]:
                      - generic [ref=e272]:
                        - generic [ref=e273]: Milestone
                        - generic [ref=e274]: "2026"
                      - generic [ref=e275]: Appreciation Partner, PUNAB July Uprising Memorial Award 2026
          - navigation "Previous and next achievement" [ref=e276]:
            - link "Next → · 2026 Appreciation Partner, PUNAB July Uprising Memorial Award 2026" [ref=e278] [cursor=pointer]:
              - /url: /achievements/appreciation-partner-punab-july-uprising-memorial-award-2026
              - generic [ref=e280]: Next → · 2026
              - generic [ref=e281]: Appreciation Partner, PUNAB July Uprising Memorial Award 2026
          - region "Want your name here?" [ref=e282]:
            - heading "Want your name here?" [level=2] [ref=e283]
            - link "Join futsal trials" [ref=e285] [cursor=pointer]:
              - /url: /contact?topic=trials&squad=Football%20Male
    - contentinfo [ref=e288]:
      - generic [ref=e289]:
        - link [ref=e290] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e292]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e293]:
          - list [ref=e294]:
            - listitem [ref=e295]:
              - link "Events" [ref=e296] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e297]:
              - link "Teams" [ref=e298] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e299]:
              - link "Achievements" [ref=e300] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e301]:
              - link "Members" [ref=e302] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e303]:
              - link "Alumni" [ref=e304] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e305]:
              - link "Blog" [ref=e306] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e307]:
              - link "About" [ref=e308] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e309]:
              - link "Contact" [ref=e310] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e311]:
        - paragraph [ref=e312]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e314] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e315]
  - button "Interface sounds" [ref=e316] [cursor=pointer]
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