# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /teams >> no serious or critical accessibility issues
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
        - region "Our squads" [ref=e16]:
          - generic [aria-hidden]:
            - generic: NSU SC
          - generic [ref=e17]:
            - generic [ref=e18]:
              - paragraph [ref=e19]: Teams
              - heading "Our squads" [level=1] [ref=e20]
              - paragraph [ref=e21]: 5 sports, 10 squads, 121 athletes wearing NSU colours.
              - generic [ref=e22]:
                - generic [ref=e23]:
                  - generic [ref=e24]: 121 Athletes
                  - generic [ref=e26]:
                    - generic [ref=e27]: "1"
                    - generic [ref=e29]: "2"
                    - generic [ref=e31]: "1"
                  - generic [aria-hidden] [ref=e33]: Athletes
                - generic [ref=e34]:
                  - generic [ref=e35]: 10 Squads
                  - generic [ref=e37]:
                    - generic [ref=e38]: "1"
                    - generic [ref=e40]: "0"
                  - generic [aria-hidden] [ref=e42]: Squads
                - generic [ref=e43]:
                  - generic [ref=e44]: 5 Sports
                  - generic [ref=e46]: "5"
                  - generic [aria-hidden] [ref=e49]: Sports
                - link "2 Titles" [ref=e50] [cursor=pointer]:
                  - /url: /achievements?type=title
                  - generic [ref=e53]: "2"
                  - generic [aria-hidden] [ref=e56]: Titles
            - generic [ref=e62]:
              - generic [ref=e68]:
                - generic [ref=e75]:
                  - 'button "Football: Men 36 · Women 10. Last result: Runners-up, BSL Inter-University Futsal Tournament 2024. Show the squad." [ref=e76] [cursor=pointer]'
                  - generic [aria-hidden]: Football
                - generic [ref=e83]:
                  - 'button "Cricket: Men 16 · Women 0. Last result: Champions, 6th ULAB Fair Play Cup. Show the squad." [ref=e84] [cursor=pointer]'
                  - generic [aria-hidden]: Cricket
                - generic [ref=e91]:
                  - 'button "Volleyball: Men 14 · Women 5. Show the squad." [ref=e92] [cursor=pointer]'
                  - generic [aria-hidden]: Volleyball
                - generic [ref=e102]:
                  - 'button "Table Tennis: Men 20 · Women 1. Show the squad." [ref=e103] [cursor=pointer]'
                  - generic [aria-hidden]: Table Tennis
                - generic [ref=e110]:
                  - 'button "Badminton: Men 10 · Women 9. Show the squad." [ref=e111] [cursor=pointer]'
                  - generic [aria-hidden]: Badminton
              - generic [ref=e117]:
                - button "Kazi Raiyan Ahsan, Goalkeeper, Football · Men" [ref=e120] [cursor=pointer]
                - button "Tamanna Akter, Striker, Football · Women" [ref=e123] [cursor=pointer]
                - button "Alamin Ismail Abir, All-Rounder, Cricket · Men" [ref=e126] [cursor=pointer]
                - button "Avishak Das Akash, player, Cricket · Men" [ref=e129] [cursor=pointer]
                - button "Md. Tasin Hossain, Outside Hitter, Volleyball · Men" [ref=e132] [cursor=pointer]
                - button "Mohammad Mejbah Uddin, Setter, Volleyball · Men" [ref=e135] [cursor=pointer]
                - button "Shadman Zarif, All-Rounder, Table Tennis · Men" [ref=e138] [cursor=pointer]
                - button "Ahmed Ahnaf Aritro, Attacker, Table Tennis · Men" [ref=e141] [cursor=pointer]
                - button "Rubaba Afrin, Attacker, Badminton · Women" [ref=e144] [cursor=pointer]
                - button "Tanzim Rahman Nasif, All-Rounder, Badminton · Men" [ref=e147] [cursor=pointer]
              - 'button "NSU Games & Sports Club: go to the squads" [ref=e148] [cursor=pointer]'
        - region "Squad select" [ref=e151]:
          - generic [ref=e152]:
            - generic [ref=e153]:
              - heading [level=2] [ref=e154]:
                - button "01 Football 46" [expanded] [ref=e155] [cursor=pointer]:
                  - generic [ref=e156]: "01"
                  - generic [ref=e161]: Football
                  - generic [ref=e162]: "46"
              - region "01 Football 46" [ref=e165]:
                - generic [ref=e167]:
                  - radiogroup "Football squad" [ref=e169]:
                    - radio "Men 36" [checked] [ref=e170] [cursor=pointer]
                    - radio "Women 10" [ref=e172] [cursor=pointer]
                  - generic [ref=e176]:
                    - img "NSU football men squad photo" [ref=e177]
                    - generic [ref=e179]:
                      - heading "Football — Men" [level=3] [ref=e180]
                      - paragraph [ref=e181]: 36 athletes
                  - generic [ref=e182]:
                    - generic [ref=e184]:
                      - generic [ref=e185]:
                        - term [ref=e186]: Captain
                        - definition [ref=e187]: To be announced
                      - generic [ref=e188]:
                        - term [ref=e189]: Team manager
                        - definition [ref=e190]: Eraj Chowdhury
                      - generic [ref=e191]:
                        - term [ref=e192]: Last result
                        - definition [ref=e193]:
                          - link "Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e194] [cursor=pointer]:
                            - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
                    - generic [ref=e196]:
                      - list "Players in the Football Male squad" [ref=e197]:
                        - listitem [ref=e198]:
                          - img "Gouhar Mozammel Hoque" [ref=e200]
                          - tooltip "Gouhar Mozammel Hoque Attacking Midfielder":
                            - generic: Gouhar Mozammel Hoque
                            - generic: Attacking Midfielder
                        - listitem [ref=e201]:
                          - img "MAHIR SHARIAR" [ref=e203]
                          - tooltip "MAHIR SHARIAR Goalkeeper":
                            - generic: MAHIR SHARIAR
                            - generic: Goalkeeper
                        - listitem [ref=e204]:
                          - img "Aroa Ghosh" [ref=e206]
                          - tooltip "Aroa Ghosh Central Midfielder":
                            - generic: Aroa Ghosh
                            - generic: Central Midfielder
                        - listitem [ref=e207]:
                          - img "Sohali Sakib" [ref=e209]
                          - tooltip "Sohali Sakib Defensive Midfielder":
                            - generic: Sohali Sakib
                            - generic: Defensive Midfielder
                        - listitem [ref=e210]:
                          - img "Kazi Raiyan Ahsan" [ref=e212]
                          - tooltip "Kazi Raiyan Ahsan Goalkeeper":
                            - generic: Kazi Raiyan Ahsan
                            - generic: Goalkeeper
                        - listitem [ref=e213]:
                          - img "Mahiat Shan" [ref=e215]
                          - tooltip "Mahiat Shan Left Winger":
                            - generic: Mahiat Shan
                            - generic: Left Winger
                        - listitem [ref=e216]:
                          - img "Al Shahriar Miraj" [ref=e218]
                          - tooltip "Al Shahriar Miraj Goalkeeper":
                            - generic: Al Shahriar Miraj
                            - generic: Goalkeeper
                        - listitem [ref=e219]:
                          - img "MD. Sidratul Muntaha (Nion)" [ref=e221]
                          - tooltip "MD. Sidratul Muntaha (Nion) Striker / Centre Forward":
                            - generic: MD. Sidratul Muntaha (Nion)
                            - generic: Striker / Centre Forward
                        - listitem [ref=e222]:
                          - img "Sakibul Hassan Joy" [ref=e224]
                          - tooltip "Sakibul Hassan Joy Central Midfielder":
                            - generic: Sakibul Hassan Joy
                            - generic: Central Midfielder
                        - listitem [ref=e225]:
                          - img "Md.jeaul Islam seam" [ref=e227]
                          - tooltip "Md.jeaul Islam seam Central Midfielder":
                            - generic: Md.jeaul Islam seam
                            - generic: Central Midfielder
                        - listitem [ref=e228]:
                          - img "Md. Ahsan Ankon" [ref=e230]
                          - tooltip "Md. Ahsan Ankon Wing Back":
                            - generic: Md. Ahsan Ankon
                            - generic: Wing Back
                        - listitem [ref=e231]:
                          - img "Shahriar Khan Fahim" [ref=e233]
                          - tooltip "Shahriar Khan Fahim Central Midfielder":
                            - generic: Shahriar Khan Fahim
                            - generic: Central Midfielder
                      - generic [ref=e234]: +24 more
                    - generic [ref=e236]:
                      - link "View full squad" [ref=e238] [cursor=pointer]:
                        - /url: /teams/football-men
                      - link "Trials for this squad" [ref=e241] [cursor=pointer]:
                        - /url: /contact?topic=trials&squad=Football%20Male#contact-form
            - heading [level=2] [ref=e243]:
              - button "02 Cricket 16" [ref=e244] [cursor=pointer]:
                - generic [ref=e245]: "02"
                - generic [ref=e250]: Cricket
                - generic [ref=e251]: "16"
            - heading [level=2] [ref=e255]:
              - button "03 Volleyball 19" [ref=e256] [cursor=pointer]:
                - generic [ref=e257]: "03"
                - generic [ref=e265]: Volleyball
                - generic [ref=e266]: "19"
            - heading [level=2] [ref=e270]:
              - button "04 Table Tennis 21" [ref=e271] [cursor=pointer]:
                - generic [ref=e272]: "04"
                - generic [ref=e277]: Table Tennis
                - generic [ref=e278]: "21"
            - heading [level=2] [ref=e282]:
              - button "05 Badminton 19" [ref=e283] [cursor=pointer]:
                - generic [ref=e284]: "05"
                - generic [ref=e289]: Badminton
                - generic [ref=e290]: "19"
        - region "Meet the players" [ref=e293]:
          - generic [ref=e294]:
            - heading "Meet the players" [level=2] [ref=e295]
            - paragraph [ref=e296]: Every athlete in NSU colours. Shuffle through the squads.
          - generic [ref=e297]:
            - group "Sport" [ref=e298]:
              - button "All" [pressed] [ref=e299] [cursor=pointer]
              - button "Football" [ref=e301] [cursor=pointer]
              - button "Cricket" [ref=e302] [cursor=pointer]
              - button "Volleyball" [ref=e303] [cursor=pointer]
              - button "Table Tennis" [ref=e304] [cursor=pointer]
              - button "Badminton" [ref=e305] [cursor=pointer]
            - group "Squad" [ref=e306]:
              - button "Men" [ref=e307] [cursor=pointer]
              - button "Women" [ref=e308] [cursor=pointer]
          - generic [ref=e309]:
            - region "Players" [ref=e310]:
              - generic [ref=e311]:
                - generic [aria-hidden]:
                  - generic:
                    - generic: "10"
                    - generic:
                      - generic: Attacking Midfielder
                      - generic: Abir Ahmed
              - generic [ref=e312]:
                - generic [aria-hidden]:
                  - generic:
                    - generic: "10"
                    - generic:
                      - generic: Central Midfielder
                      - generic: Abdul Ahad
              - button "Open Md. shafayet alam's profile" [ref=e315] [cursor=pointer]:
                - generic [ref=e316]:
                  - generic [ref=e325]: "11"
                  - generic [ref=e326]:
                    - generic [ref=e327]: Defender
                    - generic [ref=e329]: Md. shafayet alam
            - generic [ref=e331]:
              - paragraph [ref=e332]: Md. shafayet alam
              - paragraph [ref=e333]: Defender
              - paragraph [ref=e334]: Table Tennis · Men
            - generic [ref=e335]:
              - button "Previous player" [ref=e336] [cursor=pointer]
              - button "Next player" [ref=e339] [cursor=pointer]
            - link "View full squad" [ref=e342] [cursor=pointer]:
              - /url: /teams/table-tennis-men
        - region "Trying out for a squad?" [ref=e345]:
          - generic [ref=e346]:
            - generic [ref=e347]:
              - heading "Trying out for a squad?" [level=2] [ref=e348]
              - paragraph [ref=e349]: Fill in the sign-up form and the panel will contact you about trials for your sport.
            - generic [ref=e350]:
              - paragraph [ref=e351]: Your sport
              - radiogroup "Your sport" [ref=e352]:
                - radio "Football" [checked] [ref=e353] [cursor=pointer]
                - radio "Cricket" [ref=e358] [cursor=pointer]
                - radio "Volleyball" [ref=e363] [cursor=pointer]
                - radio "Table Tennis" [ref=e371] [cursor=pointer]
                - radio "Badminton" [ref=e376] [cursor=pointer]
              - paragraph [ref=e381]: "Asking about: Football — Men"
              - generic [ref=e382]:
                - link "Join the club (opens the sign-up form)" [ref=e384] [cursor=pointer]:
                  - /url: https://forms.google.com/nsusc-membership
                  - text: Join the club
                  - generic [ref=e387]: (opens the sign-up form)
                - link "Ask about a squad" [ref=e388] [cursor=pointer]:
                  - /url: /contact?topic=trials&squad=Football%20Male#contact-form
    - contentinfo [ref=e389]:
      - generic [ref=e390]:
        - link [ref=e391] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e393]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e394]:
          - list [ref=e395]:
            - listitem [ref=e396]:
              - link "Events" [ref=e397] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e398]:
              - link "Teams" [ref=e399] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e400]:
              - link "Achievements" [ref=e401] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e402]:
              - link "Members" [ref=e403] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e404]:
              - link "Alumni" [ref=e405] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e406]:
              - link "Blog" [ref=e407] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e408]:
              - link "About" [ref=e409] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e410]:
              - link "Contact" [ref=e411] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e412]:
        - paragraph [ref=e413]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e415] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e416]
  - button "Interface sounds" [ref=e417] [cursor=pointer]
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