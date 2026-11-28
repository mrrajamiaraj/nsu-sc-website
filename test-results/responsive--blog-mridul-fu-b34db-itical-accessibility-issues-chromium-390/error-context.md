# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /blog/mridul-futsal-league-bangladesh-2026 >> no serious or critical accessibility issues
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
        - link "The Gazette · Front page" [ref=e17] [cursor=pointer]:
          - /url: /blog
        - generic [ref=e22]:
          - article [ref=e23]:
            - generic [ref=e24]:
              - generic [ref=e25]:
                - text: The NSU SC Gazette · Profiles ·
                - time [ref=e26]: Saturday, 28 November 2026
              - generic [ref=e27]: Page 2
            - generic [ref=e31]:
              - paragraph [ref=e32]:
                - link "Profiles" [ref=e33] [cursor=pointer]:
                  - /url: /blog?cat=profiles#archive
                - text: ·
                - link "Futsal" [ref=e34] [cursor=pointer]:
                  - /url: /blog?sport=Futsal#archive
              - heading "Mridul captains IM10 FC to the Futsal League Bangladesh title" [level=1] [ref=e35]
              - paragraph [ref=e36]: Kazi Ibrahim Ahamed Mridul led his team to the 2026 title and was named Best Player of the Tournament.
              - generic [ref=e37]:
                - generic [ref=e38]:
                  - generic [ref=e39]: By NSU SC Media Team
                  - generic [ref=e40]: NSU Games & Sports Club
                - generic [ref=e41]:
                  - time [ref=e42]: 28 Nov 2026
                  - text: · 1 min read
            - generic [ref=e43]:
              - 'figure "The club''s Champion poster for Kazi Ibrahim Ahamed Mridul. Photo: NSU Games & Sports Club" [ref=e44]':
                - button "Open the photo full size" [ref=e45] [cursor=pointer]:
                  - img "The club's Champion poster for Kazi Ibrahim Ahamed Mridul." [ref=e49]
                - generic [ref=e50]:
                  - generic [ref=e51]: The club's Champion poster for Kazi Ibrahim Ahamed Mridul.
                  - generic [ref=e52]: "Photo: NSU Games & Sports Club"
              - generic [ref=e54]:
                - paragraph [ref=e55]: Dhaka — Kazi Ibrahim Ahamed Mridul has had a season to remember. As captain of IM10 FC, he led his side to the Futsal League Bangladesh 2026 championship, and he finished the tournament with the Best Player award.
                - paragraph [ref=e56]: "It's a long way from the NAC-SAC corridors at North South University, where many NSUers first knew him, to a national futsal final. Mridul made that journey by leading from the front: setting the tempo, organising the team around him, and stepping up when the matches got tight."
                - blockquote [ref=e57]:
                  - paragraph [ref=e58]: “From the NAC-SAC corridors to the national stage.”
                - paragraph [ref=e59]: Winning a league is a team effort. Being named the best player in it is a personal statement. Mridul did both in the same tournament.
                - paragraph [ref=e60]: For NSU Games & Sports Club, his success is a reminder of what NSU students can achieve in competitive sport beyond campus. It's also a challenge to the next generation of players coming through our squads.
                - paragraph [ref=e61]: Congratulations, Captain. The club is proud of you. ■
              - generic [ref=e62]:
                - complementary "Fact file" [ref=e63]:
                  - heading "Fact file" [level=2] [ref=e64]
                  - generic [ref=e68]:
                    - generic [ref=e69]:
                      - term [ref=e70]: Section
                      - definition [ref=e71]: Profiles
                    - generic [ref=e72]:
                      - term [ref=e73]: Competition
                      - definition [ref=e74]:
                        - link "Futsal League Bangladesh 2026 →" [ref=e75] [cursor=pointer]:
                          - /url: /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026
                    - generic [ref=e76]:
                      - term [ref=e77]: See also
                      - definition [ref=e78]:
                        - link "Futsal events →" [ref=e79] [cursor=pointer]:
                          - /url: /events?sport=futsal#archive-heading
                    - generic [ref=e80]:
                      - term [ref=e81]: Get involved
                      - definition [ref=e82]:
                        - 'link "Join the club: futsal trials →" [ref=e83] [cursor=pointer]':
                          - /url: /contact?topic=trials&squad=Football%20Male#contact-form
                    - generic [ref=e84]:
                      - term [ref=e85]: Published
                      - definition [ref=e86]: Saturday, 28 November 2026
                - generic [ref=e87]:
                  - paragraph [ref=e88]:
                    - generic [ref=e89]: "Filed under:"
                    - link "#futsal" [ref=e90] [cursor=pointer]:
                      - /url: /blog?tag=futsal#archive
                    - link "#profiles" [ref=e91] [cursor=pointer]:
                      - /url: /blog?tag=profiles#archive
                    - link "#achievements" [ref=e92] [cursor=pointer]:
                      - /url: /blog?tag=achievements#archive
                  - paragraph [ref=e93]:
                    - generic [ref=e94]: "Share:"
                    - link "Facebook" [ref=e95] [cursor=pointer]:
                      - /url: https://www.facebook.com/sharer/sharer.php?u=http%3A%2F%2Flocalhost%3A3000%2Fblog%2Fmridul-futsal-league-bangladesh-2026
                    - generic [aria-hidden] [ref=e96]: ·
                    - link "WhatsApp" [ref=e97] [cursor=pointer]:
                      - /url: https://wa.me/?text=Mridul%20captains%20IM10%20FC%20to%20the%20Futsal%20League%20Bangladesh%20title%20http%3A%2F%2Flocalhost%3A3000%2Fblog%2Fmridul-futsal-league-bangladesh-2026
                    - generic [aria-hidden] [ref=e98]: ·
                    - button "Copy link" [ref=e99] [cursor=pointer]
          - region "More from the Gazette" [ref=e100]:
            - heading "More from the Gazette" [level=2] [ref=e104]
            - generic [ref=e106]:
              - article [ref=e107]:
                - paragraph [ref=e108]: Club news
                - link [aria-hidden] [ref=e109] [cursor=pointer]:
                  - /url: /blog/nsu-world-cup-fiesta-2026
                - link [ref=e113] [cursor=pointer]:
                  - /url: /blog/nsu-world-cup-fiesta-2026
                  - 'heading "World Cup Fiesta 2026: BBA Elites win the futsal" [level=3] [ref=e114]'
                - paragraph [ref=e115]:
                  - time [ref=e116]: 21 Nov 2026
                  - generic [ref=e117]: P.9
              - article [ref=e118]:
                - paragraph [ref=e119]: Results
                - link [aria-hidden] [ref=e120] [cursor=pointer]:
                  - /url: /blog/chess-carrom-2026-season-2-results
                - link [ref=e124] [cursor=pointer]:
                  - /url: /blog/chess-carrom-2026-season-2-results
                  - 'heading "Chess & Carrom Season 2: all the champions" [level=3] [ref=e125]'
                - paragraph [ref=e126]:
                  - time [ref=e127]: 27 Nov 2026
                  - generic [ref=e128]: P.3
              - article [ref=e129]:
                - paragraph [ref=e130]: Club news
                - link [aria-hidden] [ref=e131] [cursor=pointer]:
                  - /url: /blog/punab-july-uprising-memorial-award-2026
                - link [ref=e135] [cursor=pointer]:
                  - /url: /blog/punab-july-uprising-memorial-award-2026
                  - heading "NSU SC named Appreciation Partner at the PUNAB July Uprising Memorial Award 2026" [level=3] [ref=e136]
                - paragraph [ref=e137]:
                  - time [ref=e138]: 26 Nov 2026
                  - generic [ref=e139]: P.4
          - navigation "Other editions" [ref=e140]:
            - 'link "Previous edition: Chess & Carrom Season 2: all the champions" [ref=e141] [cursor=pointer]':
              - /url: /blog/chess-carrom-2026-season-2-results
              - generic [ref=e142]: ← Previous edition
              - generic [ref=e143]: "Chess & Carrom Season 2: all the champions"
    - contentinfo [ref=e144]:
      - generic [ref=e145]:
        - link [ref=e146] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e148]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e149]:
          - list [ref=e150]:
            - listitem [ref=e151]:
              - link "Events" [ref=e152] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e153]:
              - link "Teams" [ref=e154] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e155]:
              - link "Achievements" [ref=e156] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e157]:
              - link "Members" [ref=e158] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e159]:
              - link "Alumni" [ref=e160] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e161]:
              - link "Blog" [ref=e162] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e163]:
              - link "About" [ref=e164] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e165]:
              - link "Contact" [ref=e166] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e167]:
        - paragraph [ref=e168]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e170] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e171]
  - button "Interface sounds" [ref=e172] [cursor=pointer]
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