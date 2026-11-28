# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /events/ncc/2019 >> no serious or critical accessibility issues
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
        - button "Menu" [ref=e9] [cursor=pointer]
    - main [ref=e11]:
      - article [ref=e16]:
        - paragraph [ref=e17]
        - generic [ref=e19]:
          - generic [ref=e20]:
            - navigation "Breadcrumb" [ref=e21]:
              - link "Events" [ref=e22] [cursor=pointer]:
                - /url: /events
              - generic [aria-hidden] [ref=e23]: ›
              - link "Chess & Carrom" [ref=e24] [cursor=pointer]:
                - /url: /events/ncc
            - generic [ref=e25]: Archive
          - paragraph [aria-hidden] [ref=e28]: NCC'19
          - heading "NSU Chess & Carrom" [level=1] [ref=e29]
          - paragraph [ref=e30]: Season 1 · 2019 · Chess & carrom · Intra-NSU
          - paragraph [ref=e37]: This season is in our archive, but the full record hasn’t been added yet.
          - generic [ref=e38]:
            - link "Were you there? Send us results or photos" [ref=e39] [cursor=pointer]:
              - /url: /contact?topic=events&about=NSU%20Chess%20%26%20Carrom%2C%20Season%201%20%C2%B7%202019#contact-form
            - link "See the latest season" [ref=e42] [cursor=pointer]:
              - /url: /events/ncc/2026
        - navigation "Seasons" [ref=e45]:
          - generic [ref=e46]:
            - button "Season 1 · 2019, archive record" [ref=e47] [cursor=pointer]:
              - generic [ref=e48]:
                - generic [ref=e49]: Season
                - generic [ref=e50]: "1"
              - generic [ref=e53]:
                - generic [ref=e54]: "2019"
                - generic [ref=e55]: Archive
            - button "Season 2 · 2026" [ref=e56] [cursor=pointer]:
              - generic [ref=e57]:
                - generic [ref=e58]: Season
                - generic [ref=e59]: "2"
              - generic [ref=e60]: "2026"
        - generic [ref=e64]:
          - region "Roll of honour" [ref=e65]:
            - heading "Roll of honour" [level=2] [ref=e67]
            - generic [ref=e69]:
              - paragraph [ref=e70]: 2 seasons · since 2019
              - table [ref=e73]:
                - rowgroup [ref=e74]:
                  - row [ref=e75]:
                    - columnheader "Season" [ref=e76]
                    - columnheader "Year" [ref=e77]
                    - columnheader "Male doubles" [ref=e78]
                    - columnheader "Female doubles" [ref=e79]
                    - columnheader "Mixed doubles" [ref=e80]
                    - columnheader "Chess" [ref=e81]
                - rowgroup [ref=e82]:
                  - row [ref=e83] [cursor=pointer]:
                    - rowheader "Season 2" [ref=e84]:
                      - link "Season 2" [ref=e85]:
                        - /url: /events/ncc/2026
                    - cell "2026" [ref=e86]
                    - cell "Shadow Hunters" [ref=e87]
                    - cell "Double Trouble" [ref=e88]
                    - cell "She & Coach" [ref=e89]
                    - cell "Ragib Arif Sharar" [ref=e90]
                  - row [ref=e91]:
                    - rowheader "Season 1" [ref=e92]
                    - cell "2019" [ref=e93]
                    - cell [ref=e94]
                    - cell [ref=e95]
                    - cell [ref=e96]
                    - cell [ref=e97]
          - navigation "More events" [ref=e98]:
            - link "← Previous event NSM'17 NSUSC Shuttle Masters 2017" [ref=e99] [cursor=pointer]:
              - /url: /events/nsm/2017
              - generic [ref=e100]: ← Previous event
              - generic [ref=e101]: NSM'17
              - generic [ref=e102]: NSUSC Shuttle Masters 2017
            - link "Next event → NCL'22 NCL 2022" [ref=e103] [cursor=pointer]:
              - /url: /events/ncl/2022
              - generic [ref=e104]: Next event →
              - generic [ref=e105]: NCL'22
              - generic [ref=e106]: NCL 2022
          - generic [ref=e107]:
            - heading "More NSU Chess & Carrom seasons" [level=3] [ref=e108]
            - list [ref=e109]:
              - listitem [ref=e110]:
                - link "NCC'26 Season 2 · 2026" [ref=e111] [cursor=pointer]:
                  - /url: /events/ncc/2026
                  - generic [ref=e112]: NCC'26
                  - generic [ref=e115]: Season 2 · 2026
        - region "Play in the next season" [ref=e116]:
          - generic [ref=e117]:
            - generic [ref=e118]:
              - paragraph [ref=e119]: Admit one · NSU SC · NCC
              - heading "Play in the next season" [level=2] [ref=e120]
              - paragraph [ref=e121]: Tell the panel you want in, and they’ll let you know when NSU Chess & Carrom returns.
              - generic [ref=e122]:
                - link "Get notified" [ref=e123] [cursor=pointer]:
                  - /url: /contact?topic=events&about=NSU%20Chess%20%26%20Carrom%2C%20Season%201%20%C2%B7%202019#contact-form
                - link "Join the club" [ref=e124] [cursor=pointer]:
                  - /url: /contact?topic=trials#contact-form
            - paragraph [ref=e129]: NCC
    - contentinfo [ref=e130]:
      - generic [ref=e131]:
        - link [ref=e132] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e134]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e135]:
          - list [ref=e136]:
            - listitem [ref=e137]:
              - link "Events" [ref=e138] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e139]:
              - link "Teams" [ref=e140] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e141]:
              - link "Achievements" [ref=e142] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e143]:
              - link "Members" [ref=e144] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e145]:
              - link "Alumni" [ref=e146] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e147]:
              - link "Blog" [ref=e148] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e149]:
              - link "About" [ref=e150] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e151]:
              - link "Contact" [ref=e152] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e153]:
        - paragraph [ref=e154]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e156] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e157]
  - button "Interface sounds" [ref=e158] [cursor=pointer]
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