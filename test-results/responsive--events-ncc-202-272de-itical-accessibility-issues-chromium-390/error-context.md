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
        - button "Menu" [ref=e9] [cursor=pointer]
    - main [ref=e11]:
      - article [ref=e16]:
        - paragraph [ref=e17]
        - generic [ref=e21]:
          - 'button "NSU Chess & Carrom 2026: open the poster" [ref=e23] [cursor=pointer]'
          - generic [ref=e24]:
            - navigation "Breadcrumb" [ref=e25]:
              - link "Events" [ref=e26] [cursor=pointer]:
                - /url: /events
              - link "Chess & Carrom" [ref=e29] [cursor=pointer]:
                - /url: /events/ncc
              - generic [ref=e32]: Season 2 · 2026
            - paragraph [ref=e33]: Chess & carrom · Intra-NSU
            - paragraph [aria-hidden] [ref=e40]: NCC'26
            - heading "NSU Chess & Carrom 2026" [level=1] [ref=e41]
            - generic [ref=e42]: Completed
            - generic [ref=e45]:
              - generic [ref=e46]:
                - term [ref=e47]: Dates
                - definition [ref=e48]: 6–7 Oct 2026
              - generic [ref=e49]:
                - term [ref=e50]: Venue
                - definition [ref=e51]: NSU Main Plaza
              - generic [ref=e52]:
                - term [ref=e53]: Categories
                - definition [ref=e54]: "4"
              - generic [ref=e55]:
                - term [ref=e56]: Organised by
                - definition [ref=e57]: NSU Games & Sports Club
            - generic [ref=e59]:
              - button "Share" [ref=e60] [cursor=pointer]
              - link "WhatsApp" [ref=e67] [cursor=pointer]:
                - /url: https://wa.me/?text=NSU%20Chess%20%26%20Carrom%202026%20https%3A%2F%2Fnsusc.org%2Fevents%2Fncc%2F2026
        - navigation "Seasons" [ref=e68]:
          - generic [ref=e69]:
            - button "Season 1 · 2019, archive record" [ref=e70] [cursor=pointer]:
              - generic [ref=e71]:
                - generic [ref=e72]: Season
                - generic [ref=e73]: "1"
              - generic [ref=e76]:
                - generic [ref=e77]: "2019"
                - generic [ref=e78]: Archive
            - button "Season 2 · 2026" [ref=e79] [cursor=pointer]:
              - generic [ref=e80]:
                - generic [ref=e81]: Season
                - generic [ref=e82]: "2"
              - generic [ref=e83]: "2026"
        - navigation "On this page" [ref=e87]:
          - generic [ref=e88]:
            - link "Results" [ref=e89] [cursor=pointer]:
              - /url: "#results"
            - link "Stats" [ref=e91] [cursor=pointer]:
              - /url: "#stats"
            - link "Gallery" [ref=e92] [cursor=pointer]:
              - /url: "#gallery"
            - link "About" [ref=e93] [cursor=pointer]:
              - /url: "#about"
            - link "Roll of honour" [ref=e94] [cursor=pointer]:
              - /url: "#honours"
        - generic [ref=e95]:
          - generic [ref=e97]:
            - region "Results" [ref=e98]:
              - heading "Results" [level=2] [ref=e100]
              - list [ref=e103]:
                - listitem [ref=e104]:
                  - paragraph [ref=e105]: Male doubles
                  - button "Shadow Hunters" [ref=e106] [cursor=pointer]
                  - paragraph [ref=e114]: "Runner-up: Bio Micro Breakers"
                - listitem [ref=e115]:
                  - paragraph [ref=e116]: Female doubles
                  - button "Double Trouble" [ref=e117] [cursor=pointer]
                  - paragraph [ref=e125]: "Runner-up: Candy Crush"
                - listitem [ref=e126]:
                  - paragraph [ref=e127]: Mixed doubles
                  - button "She & Coach" [ref=e128] [cursor=pointer]
                  - paragraph [ref=e136]: "Runner-up: Team Lanka"
                - listitem [ref=e137]:
                  - paragraph [ref=e138]: Chess
                  - button "Ragib Arif Sharar" [ref=e139] [cursor=pointer]
                  - paragraph [ref=e147]: "Runner-up: Imtiaz Ahammed"
            - region "By the numbers" [ref=e148]:
              - heading "By the numbers" [level=2] [ref=e150]
              - generic [ref=e153]:
                - term [ref=e154]: Categories
                - definition [ref=e155]:
                  - generic [ref=e156]: "4"
                  - generic [ref=e158]:
                    - generic [ref=e159]: "0"
                    - generic [ref=e161]: "4"
            - region "Gallery" [ref=e163]:
              - generic [ref=e164]:
                - heading "Gallery" [level=2] [ref=e165]
                - generic [ref=e166]: 1 photo · press G
              - button "Open photo 1 of 1" [ref=e169] [cursor=pointer]
          - region "About NSU Chess & Carrom" [ref=e170]:
            - heading "About NSU Chess & Carrom" [level=2] [ref=e172]
            - generic [ref=e174]:
              - generic [ref=e175]:
                - paragraph [ref=e176]: The battle of minds, skills, and precision is back!
                - paragraph [ref=e177]: Get ready for an exciting showdown where strategy meets passion and every move counts. Who will rise above the competition and claim the championship title?
              - generic [ref=e178]:
                - paragraph [ref=e179]: NSU Chess & Carrom is an intra-NSU chess & carrom event run by NSU Games & Sports Club.
                - paragraph [ref=e180]: It is open to NSU students.
                - paragraph [ref=e181]: "2 seasons on record: 2019, 2026."
        - generic [ref=e182]:
          - region "Roll of honour" [ref=e183]:
            - heading "Roll of honour" [level=2] [ref=e185]
            - generic [ref=e187]:
              - paragraph [ref=e188]: 2 seasons · since 2019
              - table [ref=e191]:
                - rowgroup [ref=e192]:
                  - row [ref=e193]:
                    - columnheader "Season" [ref=e194]
                    - columnheader "Year" [ref=e195]
                    - columnheader "Male doubles" [ref=e196]
                    - columnheader "Female doubles" [ref=e197]
                    - columnheader "Mixed doubles" [ref=e198]
                    - columnheader "Chess" [ref=e199]
                - rowgroup [ref=e200]:
                  - row [ref=e201]:
                    - rowheader "Season 2" [ref=e202]
                    - cell "2026" [ref=e203]
                    - cell "Shadow Hunters" [ref=e204]
                    - cell "Double Trouble" [ref=e205]
                    - cell "She & Coach" [ref=e206]
                    - cell "Ragib Arif Sharar" [ref=e207]
                  - row [ref=e208] [cursor=pointer]:
                    - rowheader "Season 1" [ref=e209]:
                      - link "Season 1" [ref=e210]:
                        - /url: /events/ncc/2019
                    - cell "2019" [ref=e211]
                    - cell [ref=e212]
                    - cell [ref=e213]
                    - cell [ref=e214]
                    - cell [ref=e215]
          - navigation "More events" [ref=e216]:
            - link "← Previous event NBL'26 NSU Basketball League (NBL) 2026" [ref=e217] [cursor=pointer]:
              - /url: /events/nbl/2026
              - generic [ref=e218]: ← Previous event
              - generic [ref=e219]: NBL'26
              - generic [ref=e220]: NSU Basketball League (NBL) 2026
          - generic [ref=e221]:
            - heading "More NSU Chess & Carrom seasons" [level=3] [ref=e222]
            - list [ref=e223]:
              - listitem [ref=e224]:
                - link "NCC'19 Season 1 · 2019" [ref=e225] [cursor=pointer]:
                  - /url: /events/ncc/2019
                  - generic [ref=e226]: NCC'19
                  - generic [ref=e235]: Season 1 · 2019
          - generic [ref=e236]:
            - heading "More events in 2026" [level=3] [ref=e237]
            - list [ref=e238]:
              - listitem [ref=e239]:
                - link "NBL'26 NSU Basketball League (NBL) 2026" [ref=e240] [cursor=pointer]:
                  - /url: /events/nbl/2026
                  - generic [ref=e241]: NBL'26
                  - generic [ref=e244]: NSU Basketball League (NBL) 2026
              - listitem [ref=e245]:
                - link "NWCF'26 NSU World Cup Fiesta 2026" [ref=e246] [cursor=pointer]:
                  - /url: /events/nwcf/2026
                  - generic [ref=e247]: NWCF'26
                  - generic [ref=e250]: NSU World Cup Fiesta 2026
              - listitem [ref=e251]:
                - link "KHAR'26 KHAR NIGHTS" [ref=e252] [cursor=pointer]:
                  - /url: /events/khar/2026
                  - generic [ref=e253]: KHAR'26
                  - generic [ref=e256]: KHAR NIGHTS
              - listitem [ref=e257]:
                - link "NIBCT'26 NSU Inter Batch Cricket Tournament 2026" [ref=e258] [cursor=pointer]:
                  - /url: /events/nibct/2026
                  - generic [ref=e259]: NIBCT'26
                  - generic [ref=e262]: NSU Inter Batch Cricket Tournament 2026
              - listitem [ref=e263]:
                - link "NIBFT'26 NSU Inter Batch Football Tournament 2026" [ref=e264] [cursor=pointer]:
                  - /url: /events/nibft/2026
                  - generic [ref=e265]: NIBFT'26
                  - generic [ref=e268]: NSU Inter Batch Football Tournament 2026
              - listitem [ref=e269]:
                - link "NSM'26 NSUSC Shuttle Masters 2026" [ref=e270] [cursor=pointer]:
                  - /url: /events/nsm/2026
                  - generic [ref=e271]: NSM'26
                  - generic [ref=e274]: NSUSC Shuttle Masters 2026
        - region "Play in the next season" [ref=e275]:
          - generic [ref=e276]:
            - generic [ref=e277]:
              - paragraph [ref=e278]: Admit one · NSU SC · NCC
              - heading "Play in the next season" [level=2] [ref=e279]
              - paragraph [ref=e280]: Tell the panel you want in, and they’ll let you know when NSU Chess & Carrom returns.
              - generic [ref=e281]:
                - link "Get notified" [ref=e282] [cursor=pointer]:
                  - /url: /contact?topic=events&about=NSU%20Chess%20%26%20Carrom%2C%20Season%202%20%C2%B7%202026#contact-form
                - link "Join the club" [ref=e283] [cursor=pointer]:
                  - /url: /contact?topic=trials#contact-form
            - paragraph [ref=e288]: NCC
    - contentinfo [ref=e289]:
      - generic [ref=e290]:
        - link [ref=e291] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e293]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e294]:
          - list [ref=e295]:
            - listitem [ref=e296]:
              - link "Events" [ref=e297] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e298]:
              - link "Teams" [ref=e299] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e300]:
              - link "Achievements" [ref=e301] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e302]:
              - link "Members" [ref=e303] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e304]:
              - link "Alumni" [ref=e305] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e306]:
              - link "Blog" [ref=e307] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e308]:
              - link "About" [ref=e309] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e310]:
              - link "Contact" [ref=e311] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e312]:
        - paragraph [ref=e313]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e315] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e316]
  - button "Interface sounds" [ref=e317] [cursor=pointer]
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