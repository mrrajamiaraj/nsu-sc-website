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
          - link "About" [ref=e35] [cursor=pointer]:
            - /url: /about
            - generic [aria-hidden]: About
          - link "Alumni" [ref=e40] [cursor=pointer]:
            - /url: /alumni
            - generic [aria-hidden]: Alumni
          - link "Members" [ref=e46] [cursor=pointer]:
            - /url: /members
            - generic [aria-hidden]: Members
          - link "Blog" [ref=e54] [cursor=pointer]:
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
        - link "The Gazette · Front page" [ref=e80] [cursor=pointer]:
          - /url: /blog
        - generic [ref=e85]:
          - article [ref=e86]:
            - generic [ref=e87]:
              - generic [ref=e88]:
                - text: The NSU SC Gazette · Profiles ·
                - time [ref=e89]: Saturday, 28 November 2026
              - generic [ref=e90]: Page 2
            - generic [ref=e94]:
              - paragraph [ref=e95]:
                - link "Profiles" [ref=e96] [cursor=pointer]:
                  - /url: /blog?cat=profiles#archive
                - text: ·
                - link "Futsal" [ref=e97] [cursor=pointer]:
                  - /url: /blog?sport=Futsal#archive
              - heading "Mridul captains IM10 FC to the Futsal League Bangladesh title" [level=1] [ref=e98]
              - paragraph [ref=e99]: Kazi Ibrahim Ahamed Mridul led his team to the 2026 title and was named Best Player of the Tournament.
              - generic [ref=e100]:
                - generic [ref=e101]:
                  - generic [ref=e102]: By NSU SC Media Team
                  - generic [ref=e103]: NSU Games & Sports Club
                - generic [ref=e105]:
                  - time [ref=e106]: 28 Nov 2026
                  - text: · 1 min read
            - generic [ref=e107]:
              - 'figure "The club''s Champion poster for Kazi Ibrahim Ahamed Mridul. Photo: NSU Games & Sports Club" [ref=e108]':
                - button "Open the photo full size" [ref=e109] [cursor=pointer]:
                  - img "The club's Champion poster for Kazi Ibrahim Ahamed Mridul." [ref=e113]
                - generic [ref=e114]:
                  - generic [ref=e115]: The club's Champion poster for Kazi Ibrahim Ahamed Mridul.
                  - generic [ref=e116]: "Photo: NSU Games & Sports Club"
              - generic [ref=e118]:
                - paragraph [ref=e119]: Dhaka — Kazi Ibrahim Ahamed Mridul has had a season to remember. As captain of IM10 FC, he led his side to the Futsal League Bangladesh 2026 championship, and he finished the tournament with the Best Player award.
                - paragraph [ref=e120]: "It's a long way from the NAC-SAC corridors at North South University, where many NSUers first knew him, to a national futsal final. Mridul made that journey by leading from the front: setting the tempo, organising the team around him, and stepping up when the matches got tight."
                - blockquote [ref=e121]:
                  - paragraph [ref=e122]: “From the NAC-SAC corridors to the national stage.”
                - paragraph [ref=e123]: Winning a league is a team effort. Being named the best player in it is a personal statement. Mridul did both in the same tournament.
                - paragraph [ref=e124]: For NSU Games & Sports Club, his success is a reminder of what NSU students can achieve in competitive sport beyond campus. It's also a challenge to the next generation of players coming through our squads.
                - paragraph [ref=e125]: Congratulations, Captain. The club is proud of you. ■
              - generic [ref=e126]:
                - complementary "Fact file" [ref=e127]:
                  - heading "Fact file" [level=2] [ref=e128]
                  - generic [ref=e132]:
                    - generic [ref=e133]:
                      - term [ref=e134]: Section
                      - definition [ref=e135]: Profiles
                    - generic [ref=e136]:
                      - term [ref=e137]: Competition
                      - definition [ref=e138]:
                        - link "Futsal League Bangladesh 2026 →" [ref=e139] [cursor=pointer]:
                          - /url: /achievements/kazi-ibrahim-mridul-futsal-league-bangladesh-2026
                    - generic [ref=e140]:
                      - term [ref=e141]: See also
                      - definition [ref=e142]:
                        - link "Futsal events →" [ref=e143] [cursor=pointer]:
                          - /url: /events?sport=futsal#archive-heading
                    - generic [ref=e144]:
                      - term [ref=e145]: Get involved
                      - definition [ref=e146]:
                        - 'link "Join the club: futsal trials →" [ref=e147] [cursor=pointer]':
                          - /url: /contact?topic=trials&squad=Football%20Male#contact-form
                    - generic [ref=e148]:
                      - term [ref=e149]: Published
                      - definition [ref=e150]: Saturday, 28 November 2026
                - generic [ref=e151]:
                  - paragraph [ref=e152]:
                    - generic [ref=e153]: "Filed under:"
                    - link "#futsal" [ref=e154] [cursor=pointer]:
                      - /url: /blog?tag=futsal#archive
                    - link "#profiles" [ref=e155] [cursor=pointer]:
                      - /url: /blog?tag=profiles#archive
                    - link "#achievements" [ref=e156] [cursor=pointer]:
                      - /url: /blog?tag=achievements#archive
                  - paragraph [ref=e157]:
                    - generic [ref=e158]: "Share:"
                    - link "Facebook" [ref=e159] [cursor=pointer]:
                      - /url: https://www.facebook.com/sharer/sharer.php?u=http%3A%2F%2Flocalhost%3A3000%2Fblog%2Fmridul-futsal-league-bangladesh-2026
                    - generic [aria-hidden] [ref=e160]: ·
                    - link "WhatsApp" [ref=e161] [cursor=pointer]:
                      - /url: https://wa.me/?text=Mridul%20captains%20IM10%20FC%20to%20the%20Futsal%20League%20Bangladesh%20title%20http%3A%2F%2Flocalhost%3A3000%2Fblog%2Fmridul-futsal-league-bangladesh-2026
                    - generic [aria-hidden] [ref=e162]: ·
                    - button "Copy link" [ref=e163] [cursor=pointer]
          - region "More from the Gazette" [ref=e164]:
            - heading "More from the Gazette" [level=2] [ref=e168]
            - generic [ref=e170]:
              - article [ref=e171]:
                - paragraph [ref=e172]: Club news
                - link [aria-hidden] [ref=e173] [cursor=pointer]:
                  - /url: /blog/nsu-world-cup-fiesta-2026
                - link [ref=e177] [cursor=pointer]:
                  - /url: /blog/nsu-world-cup-fiesta-2026
                  - 'heading "World Cup Fiesta 2026: BBA Elites win the futsal" [level=3] [ref=e178]'
                - paragraph [ref=e179]:
                  - time [ref=e180]: 21 Nov 2026
                  - generic [ref=e181]: P.9
              - article [ref=e182]:
                - paragraph [ref=e184]: Results
                - link [aria-hidden] [ref=e185] [cursor=pointer]:
                  - /url: /blog/chess-carrom-2026-season-2-results
                - link [ref=e189] [cursor=pointer]:
                  - /url: /blog/chess-carrom-2026-season-2-results
                  - 'heading "Chess & Carrom Season 2: all the champions" [level=3] [ref=e190]'
                - paragraph [ref=e191]:
                  - time [ref=e192]: 27 Nov 2026
                  - generic [ref=e193]: P.3
              - article [ref=e194]:
                - paragraph [ref=e196]: Club news
                - link [aria-hidden] [ref=e197] [cursor=pointer]:
                  - /url: /blog/punab-july-uprising-memorial-award-2026
                - link [ref=e201] [cursor=pointer]:
                  - /url: /blog/punab-july-uprising-memorial-award-2026
                  - heading "NSU SC named Appreciation Partner at the PUNAB July Uprising Memorial Award 2026" [level=3] [ref=e202]
                - paragraph [ref=e203]:
                  - time [ref=e204]: 26 Nov 2026
                  - generic [ref=e205]: P.4
          - navigation "Other editions" [ref=e206]:
            - 'link "Previous edition: Chess & Carrom Season 2: all the champions" [ref=e207] [cursor=pointer]':
              - /url: /blog/chess-carrom-2026-season-2-results
              - generic [ref=e208]: ← Previous edition
              - generic [ref=e209]: "Chess & Carrom Season 2: all the champions"
    - contentinfo [ref=e210]:
      - generic [ref=e211]:
        - link [ref=e212] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e214]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e215]:
          - list [ref=e216]:
            - listitem [ref=e217]:
              - link "Events" [ref=e218] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e219]:
              - link "Teams" [ref=e220] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e221]:
              - link "Achievements" [ref=e222] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e223]:
              - link "Members" [ref=e224] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e225]:
              - link "Alumni" [ref=e226] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e227]:
              - link "Blog" [ref=e228] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e229]:
              - link "About" [ref=e230] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e231]:
              - link "Contact" [ref=e232] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e233]:
        - paragraph [ref=e234]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e236] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e237]
  - button "Interface sounds" [ref=e238] [cursor=pointer]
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