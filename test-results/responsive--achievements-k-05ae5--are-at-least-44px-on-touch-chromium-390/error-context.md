# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026 >> tap targets are at least 44px on touch
- Location: qa\e2e\responsive.spec.ts:78:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "a \"Futsal\" 61×21",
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
      - generic [ref=e16]:
        - generic [ref=e18]:
          - link "Trophy room" [ref=e19] [cursor=pointer]:
            - /url: /achievements
          - navigation "Breadcrumb"
          - button "Share" [ref=e23] [cursor=pointer]
          - status [ref=e32]
          - generic [ref=e33]:
            - generic "No previous achievement"
            - 'link "Next achievement: Appreciation Partner, PUNAB July Uprising Memorial Award 2026" [ref=e35] [cursor=pointer]':
              - /url: /achievements/appreciation-partner-punab-july-uprising-memorial-award-2026
        - article [ref=e38]:
          - generic [ref=e39]:
            - 'button "Open the photo full screen. Shortcut: L" [ref=e44] [cursor=pointer]':
              - img "Champion & Best Player, Futsal League Bangladesh 2026" [ref=e45]
            - generic [ref=e56]:
              - generic [ref=e57]:
                - list [ref=e58]:
                  - listitem [ref=e59]:
                    - link "Best player" [ref=e60] [cursor=pointer]:
                      - /url: /achievements?type=individual
                  - listitem [ref=e61]:
                    - link "Champions" [ref=e62] [cursor=pointer]:
                      - /url: /achievements?type=title
                  - listitem [ref=e63]:
                    - link "Futsal" [ref=e64] [cursor=pointer]:
                      - /url: /achievements?sport=futsal
                  - listitem [ref=e69]:
                    - link "2026" [ref=e70] [cursor=pointer]:
                      - /url: /achievements?year=2026
                - heading "Champion & Best Player Futsal League Bangladesh 2026" [level=1] [ref=e71]:
                  - text: Champion & Best Player
                  - generic [ref=e72]: Futsal League Bangladesh 2026
                - paragraph [ref=e73]: Kazi Ibrahim Ahamed Mridul captained IM10 FC to the Futsal League Bangladesh 2026 title and was named Best Player of the Tournament.
              - generic [ref=e75]:
                - generic [ref=e76]:
                  - term [ref=e77]: Result
                  - definition [ref=e78]:
                    - generic [ref=e79]:
                      - generic [ref=e80]: Result
                      - generic [ref=e81]: Champions
                      - tooltip "IM10 FC won the Futsal League Bangladesh 2026 title."
                - generic [ref=e83]:
                  - term [ref=e84]: Award
                  - definition [ref=e85]:
                    - generic [ref=e86]:
                      - generic [ref=e87]: Award
                      - generic [ref=e88]: Best Player
                      - tooltip "Named Best Player of the Tournament."
                - generic [ref=e90]:
                  - term [ref=e91]: Competition
                  - definition [ref=e92]:
                    - link "Competition Futsal League Bangladesh Futsal League Bangladesh, 2026 edition. See more futsal." [ref=e93] [cursor=pointer]:
                      - /url: /achievements?sport=futsal
                      - generic [ref=e94]: Competition
                      - generic [ref=e95]: Futsal League Bangladesh
                      - tooltip "Futsal League Bangladesh, 2026 edition. See more futsal."
                - generic [ref=e100]:
                  - term [ref=e101]: Team
                  - definition [ref=e102]:
                    - generic [ref=e103]:
                      - generic [ref=e104]: Team
                      - generic [ref=e105]: IM10 FC
                      - 'tooltip "IM10 FC: Mridul''s club team."'
                - generic [ref=e107]:
                  - term [ref=e108]: Role
                  - definition [ref=e109]:
                    - generic [ref=e110]:
                      - generic [ref=e111]: Role
                      - generic [ref=e112]: Captain
                      - tooltip "Mridul captained IM10 FC through the league."
                - generic [ref=e114]:
                  - term [ref=e115]: Year
                  - definition [ref=e116]:
                    - link "Year 2026 Everything on record for 2026." [ref=e117] [cursor=pointer]:
                      - /url: /achievements?year=2026
                      - generic [ref=e118]: Year
                      - generic [ref=e119]: "2026"
                      - tooltip "Everything on record for 2026."
              - generic [ref=e124]:
                - generic [ref=e125]:
                  - paragraph [ref=e126]:
                    - text: Kazi Ibrahim Ahamed Mridul went into
                    - link "Futsal League Bangladesh" [ref=e127] [cursor=pointer]:
                      - /url: /achievements?sport=futsal
                    - text: "2026 as captain of IM10 FC and came out of it with two honours: the league title for his side, and Best Player of the Tournament for himself."
                  - figure [ref=e128]:
                    - 'button "Copy quote: From the NAC-SAC corridors to the national stage." [ref=e129] [cursor=pointer]':
                      - blockquote [ref=e130]: From the NAC-SAC corridors to the national stage.
                      - generic [aria-hidden] [ref=e131]: Copy quote
                    - status [ref=e135]
                  - paragraph [ref=e136]: He led from the front. The club's account of the season credits his relentless passion, his tactical reading of the game and the sportsmanship he showed on the court, the qualities every NSUer on a team sheet is asked to carry.
                  - paragraph [ref=e137]:
                    - text: For the
                    - link "NSU" [ref=e138] [cursor=pointer]:
                      - /url: /about
                    - text: community it is a win to share. The club congratulates its captain, thanks him for the example he set on the biggest stage he has played on, and looks forward to the next one.
                - region "PEOPLE INVOLVED" [ref=e139]:
                  - heading "PEOPLE INVOLVED" [level=2] [ref=e140]
                  - list [ref=e141]:
                    - listitem [ref=e142]:
                      - button "Kazi Ibrahim Ahamed Mridul, Captain, IM10 FC. Open profile" [ref=e144] [cursor=pointer]:
                        - generic [aria-hidden] [ref=e149]: KI
                        - generic [ref=e150]: Kazi Ibrahim Ahamed Mridul
                        - generic [ref=e151]: Captain, IM10 FC
                - generic [ref=e154]:
                  - button "Send congrats" [ref=e155] [cursor=pointer]
                  - status [ref=e164]
          - region "More wins" [ref=e165]:
            - generic [ref=e166]:
              - heading "More wins" [level=2] [ref=e167]
              - link "See all →" [ref=e168] [cursor=pointer]:
                - /url: /achievements
            - generic [ref=e170]:
              - generic [ref=e171]:
                - button "Scroll back" [ref=e172] [cursor=pointer]
                - button "Scroll on" [ref=e175] [cursor=pointer]
              - list [ref=e178]:
                - listitem [ref=e179]:
                  - link "Runners-up 2024 Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e180] [cursor=pointer]:
                    - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
                    - generic [ref=e183]:
                      - generic [ref=e184]:
                        - generic [ref=e185]: Runners-up
                        - generic [ref=e186]: "2024"
                      - generic [ref=e187]: Runners-up, BSL Inter-University Futsal Tournament 2024
                - listitem [ref=e188]:
                  - link "Champions 1997 Hat-trick champions, Intra NSU Football Tournament" [ref=e189] [cursor=pointer]:
                    - /url: /achievements/hat-trick-champions-intra-nsu-football-1997
                    - generic [ref=e192]:
                      - generic [ref=e193]:
                        - generic [ref=e194]: Champions
                        - generic [ref=e195]: "1997"
                      - generic [ref=e196]: Hat-trick champions, Intra NSU Football Tournament
                - listitem [ref=e197]:
                  - link "Moment 2022 NFL 2022 trophy unveiling & media coverage" [ref=e198] [cursor=pointer]:
                    - /url: /achievements/nfl-2022-trophy-unveiling
                    - generic [ref=e201]:
                      - generic [ref=e202]:
                        - generic [ref=e203]: Moment
                        - generic [ref=e204]: "2022"
                      - generic [ref=e205]: NFL 2022 trophy unveiling & media coverage
                - listitem [ref=e206]:
                  - link "Milestone 2026 Appreciation Partner, PUNAB July Uprising Memorial Award 2026" [ref=e207] [cursor=pointer]:
                    - /url: /achievements/appreciation-partner-punab-july-uprising-memorial-award-2026
                    - generic [ref=e210]:
                      - generic [ref=e211]:
                        - generic [ref=e212]: Milestone
                        - generic [ref=e213]: "2026"
                      - generic [ref=e214]: Appreciation Partner, PUNAB July Uprising Memorial Award 2026
          - navigation "Previous and next achievement" [ref=e215]:
            - link "Next → · 2026 Appreciation Partner, PUNAB July Uprising Memorial Award 2026" [ref=e216] [cursor=pointer]:
              - /url: /achievements/appreciation-partner-punab-july-uprising-memorial-award-2026
              - generic [ref=e218]: Next → · 2026
              - generic [ref=e219]: Appreciation Partner, PUNAB July Uprising Memorial Award 2026
          - region "Want your name here?" [ref=e220]:
            - heading "Want your name here?" [level=2] [ref=e221]
            - link "Join futsal trials" [ref=e223] [cursor=pointer]:
              - /url: /contact?topic=trials&squad=Football%20Male
    - contentinfo [ref=e226]:
      - generic [ref=e227]:
        - link [ref=e228] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e230]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e231]:
          - list [ref=e232]:
            - listitem [ref=e233]:
              - link "Events" [ref=e234] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e235]:
              - link "Teams" [ref=e236] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e237]:
              - link "Achievements" [ref=e238] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e239]:
              - link "Members" [ref=e240] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e241]:
              - link "Alumni" [ref=e242] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e243]:
              - link "Blog" [ref=e244] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e245]:
              - link "About" [ref=e246] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e247]:
              - link "Contact" [ref=e248] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e249]:
        - paragraph [ref=e250]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e252] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e253]
  - button "Interface sounds" [ref=e254] [cursor=pointer]
```

# Test source

```ts
  1   | import AxeBuilder from "@axe-core/playwright";
  2   | import { expect, test, type Page } from "@playwright/test";
  3   | 
  4   | // Every public route, in every project (browser × viewport, device presets): no sideways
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
> 98  |       expect(small).toEqual([]);
      |                     ^ Error: expect(received).toEqual(expected) // deep equality
  99  |     });
  100 | 
  101 |     test("no serious or critical accessibility issues", async ({ page }) => {
  102 |       await open(page, route);
  103 |       const results = await new AxeBuilder({ page }).disableRules(["color-contrast"]).analyze();
  104 |       const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  105 |       expect(bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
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