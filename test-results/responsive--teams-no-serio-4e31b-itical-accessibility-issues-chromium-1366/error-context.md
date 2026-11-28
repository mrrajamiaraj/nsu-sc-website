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
      - generic [ref=e78]:
        - region "Our squads" [ref=e79]:
          - generic [aria-hidden]:
            - generic: NSU SC
          - generic [ref=e80]:
            - generic [ref=e81]:
              - paragraph [ref=e82]: Teams
              - heading "Our squads" [level=1] [ref=e83]
              - paragraph [ref=e84]: 5 sports, 10 squads, 121 athletes wearing NSU colours.
              - generic [ref=e85]:
                - generic [ref=e86]:
                  - generic [ref=e87]: 121 Athletes
                  - generic [ref=e89]:
                    - generic [ref=e90]: "1"
                    - generic [ref=e92]: "2"
                    - generic [ref=e94]: "1"
                  - generic [aria-hidden] [ref=e96]: Athletes
                - generic [ref=e97]:
                  - generic [ref=e98]: 10 Squads
                  - generic [ref=e100]:
                    - generic [ref=e101]: "1"
                    - generic [ref=e103]: "0"
                  - generic [aria-hidden] [ref=e105]: Squads
                - generic [ref=e106]:
                  - generic [ref=e107]: 5 Sports
                  - generic [ref=e109]: "5"
                  - generic [aria-hidden] [ref=e112]: Sports
                - link "2 Titles" [ref=e113] [cursor=pointer]:
                  - /url: /achievements?type=title
                  - generic [ref=e116]: "2"
                  - generic [aria-hidden] [ref=e119]: Titles
            - generic [ref=e125]:
              - generic [ref=e131]:
                - generic [ref=e138]:
                  - 'button "Football: Men 36 · Women 10. Last result: Runners-up, BSL Inter-University Futsal Tournament 2024. Show the squad." [ref=e139] [cursor=pointer]'
                  - generic [aria-hidden]: Football
                - generic [ref=e146]:
                  - 'button "Cricket: Men 16 · Women 0. Last result: Champions, 6th ULAB Fair Play Cup. Show the squad." [ref=e147] [cursor=pointer]'
                  - generic [aria-hidden]: Cricket
                - generic [ref=e154]:
                  - 'button "Volleyball: Men 14 · Women 5. Show the squad." [ref=e155] [cursor=pointer]'
                  - generic [aria-hidden]: Volleyball
                - generic [ref=e165]:
                  - 'button "Table Tennis: Men 20 · Women 1. Show the squad." [ref=e166] [cursor=pointer]'
                  - generic [aria-hidden]: Table Tennis
                - generic [ref=e173]:
                  - 'button "Badminton: Men 10 · Women 9. Show the squad." [ref=e174] [cursor=pointer]'
                  - generic [aria-hidden]: Badminton
              - generic [ref=e180]:
                - button "Mahiat Shan, Left Winger, Football · Men" [ref=e183] [cursor=pointer]
                - button "Sajjadul Hasan Rafin, Centre Back, Football · Men" [ref=e186] [cursor=pointer]
                - button "Rh Rohan, Right-Arm Batter, Cricket · Men" [ref=e189] [cursor=pointer]
                - button "Md. Mashrafi Sarker, Right-Arm Batter, Cricket · Men" [ref=e192] [cursor=pointer]
                - button "Nahli Ruham Shahri, Outside Hitter, Volleyball · Women" [ref=e195] [cursor=pointer]
                - button "Md. Shahariar Ahamed Tanim, Libero, Volleyball · Men" [ref=e198] [cursor=pointer]
                - button "Tahmiduzzaman, All-Rounder, Table Tennis · Men" [ref=e201] [cursor=pointer]
                - button "Sukalpo Sarthok Hasan, Attacker, Table Tennis · Men" [ref=e204] [cursor=pointer]
                - button "Akeek Sana Tariq, All-Rounder, Badminton · Women" [ref=e207] [cursor=pointer]
                - button "Md. Asadulla Al Nahian, Attacker, Badminton · Men" [ref=e210] [cursor=pointer]
              - 'button "NSU Games & Sports Club: go to the squads" [ref=e211] [cursor=pointer]'
        - region "Squad select" [ref=e214]:
          - generic [ref=e215]:
            - generic [ref=e216]:
              - paragraph [ref=e217]: Team sheet
              - tablist "Sports" [ref=e218]:
                - tab "01 Football 46" [selected] [ref=e219] [cursor=pointer]:
                  - generic [ref=e221]:
                    - generic [ref=e222]: "01"
                    - generic [ref=e223]: Football
                  - generic [ref=e224]: "46"
                - tab "02 Cricket 16" [ref=e225] [cursor=pointer]:
                  - generic [ref=e227]:
                    - generic [ref=e228]: "02"
                    - generic [ref=e229]: Cricket
                  - generic [ref=e230]: "16"
                - tab "03 Volleyball 19" [ref=e231] [cursor=pointer]:
                  - generic [ref=e233]:
                    - generic [ref=e234]: "03"
                    - generic [ref=e235]: Volleyball
                  - generic [ref=e236]: "19"
                - tab "04 Table Tennis 21" [ref=e237] [cursor=pointer]:
                  - generic [ref=e239]:
                    - generic [ref=e240]: "04"
                    - generic [ref=e241]: Table Tennis
                  - generic [ref=e242]: "21"
                - tab "05 Badminton 19" [ref=e243] [cursor=pointer]:
                  - generic [ref=e245]:
                    - generic [ref=e246]: "05"
                    - generic [ref=e247]: Badminton
                  - generic [ref=e248]: "19"
            - tabpanel "01 Football 46" [ref=e249]:
              - generic [ref=e250]:
                - radiogroup "Football squad" [ref=e252]:
                  - radio "Men 36" [checked] [ref=e253] [cursor=pointer]
                  - radio "Women 10" [ref=e255] [cursor=pointer]
                - generic [ref=e259]:
                  - img "NSU football men squad photo" [ref=e260]
                  - generic [ref=e262]:
                    - heading "Football — Men" [level=3] [ref=e263]
                    - paragraph [ref=e264]: 36 athletes
                - generic [ref=e265]:
                  - generic [ref=e267]:
                    - generic [ref=e268]:
                      - term [ref=e269]: Captain
                      - definition [ref=e270]: To be announced
                    - generic [ref=e271]:
                      - term [ref=e272]: Team manager
                      - definition [ref=e273]: Eraj Chowdhury
                    - generic [ref=e274]:
                      - term [ref=e275]: Last result
                      - definition [ref=e276]:
                        - link "Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e277] [cursor=pointer]:
                          - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
                  - generic [ref=e279]:
                    - list "Players in the Football Male squad" [ref=e280]:
                      - listitem [ref=e281]:
                        - img "Gouhar Mozammel Hoque" [ref=e283]
                        - tooltip "Gouhar Mozammel Hoque Attacking Midfielder":
                          - generic: Gouhar Mozammel Hoque
                          - generic: Attacking Midfielder
                      - listitem [ref=e284]:
                        - img "MAHIR SHARIAR" [ref=e286]
                        - tooltip "MAHIR SHARIAR Goalkeeper":
                          - generic: MAHIR SHARIAR
                          - generic: Goalkeeper
                      - listitem [ref=e287]:
                        - img "Aroa Ghosh" [ref=e289]
                        - tooltip "Aroa Ghosh Central Midfielder":
                          - generic: Aroa Ghosh
                          - generic: Central Midfielder
                      - listitem [ref=e290]:
                        - img "Sohali Sakib" [ref=e292]
                        - tooltip "Sohali Sakib Defensive Midfielder":
                          - generic: Sohali Sakib
                          - generic: Defensive Midfielder
                      - listitem [ref=e293]:
                        - img "Kazi Raiyan Ahsan" [ref=e295]
                        - tooltip "Kazi Raiyan Ahsan Goalkeeper":
                          - generic: Kazi Raiyan Ahsan
                          - generic: Goalkeeper
                      - listitem [ref=e296]:
                        - img "Mahiat Shan" [ref=e298]
                        - tooltip "Mahiat Shan Left Winger":
                          - generic: Mahiat Shan
                          - generic: Left Winger
                      - listitem [ref=e299]:
                        - img "Al Shahriar Miraj" [ref=e301]
                        - tooltip "Al Shahriar Miraj Goalkeeper":
                          - generic: Al Shahriar Miraj
                          - generic: Goalkeeper
                      - listitem [ref=e302]:
                        - img "MD. Sidratul Muntaha (Nion)" [ref=e304]
                        - tooltip "MD. Sidratul Muntaha (Nion) Striker / Centre Forward":
                          - generic: MD. Sidratul Muntaha (Nion)
                          - generic: Striker / Centre Forward
                      - listitem [ref=e305]:
                        - img "Sakibul Hassan Joy" [ref=e307]
                        - tooltip "Sakibul Hassan Joy Central Midfielder":
                          - generic: Sakibul Hassan Joy
                          - generic: Central Midfielder
                      - listitem [ref=e308]:
                        - img "Md.jeaul Islam seam" [ref=e310]
                        - tooltip "Md.jeaul Islam seam Central Midfielder":
                          - generic: Md.jeaul Islam seam
                          - generic: Central Midfielder
                      - listitem [ref=e311]:
                        - img "Md. Ahsan Ankon" [ref=e313]
                        - tooltip "Md. Ahsan Ankon Wing Back":
                          - generic: Md. Ahsan Ankon
                          - generic: Wing Back
                      - listitem [ref=e314]:
                        - img "Shahriar Khan Fahim" [ref=e316]
                        - tooltip "Shahriar Khan Fahim Central Midfielder":
                          - generic: Shahriar Khan Fahim
                          - generic: Central Midfielder
                    - generic [ref=e317]: +24 more
                  - generic [ref=e319]:
                    - link "View full squad" [ref=e321] [cursor=pointer]:
                      - /url: /teams/football-men
                    - link "Trials for this squad" [ref=e324] [cursor=pointer]:
                      - /url: /contact?topic=trials&squad=Football%20Male#contact-form
        - region "Meet the players" [ref=e325]:
          - generic [ref=e326]:
            - heading "Meet the players" [level=2] [ref=e327]
            - paragraph [ref=e328]: Every athlete in NSU colours. Shuffle through the squads.
          - generic [ref=e329]:
            - group "Sport" [ref=e330]:
              - button "All" [pressed] [ref=e331] [cursor=pointer]
              - button "Football" [ref=e333] [cursor=pointer]
              - button "Cricket" [ref=e334] [cursor=pointer]
              - button "Volleyball" [ref=e335] [cursor=pointer]
              - button "Table Tennis" [ref=e336] [cursor=pointer]
              - button "Badminton" [ref=e337] [cursor=pointer]
            - group "Squad" [ref=e338]:
              - button "Men" [ref=e339] [cursor=pointer]
              - button "Women" [ref=e340] [cursor=pointer]
          - generic [ref=e341]:
            - region "Players" [ref=e342]:
              - generic [ref=e343]:
                - generic [aria-hidden]:
                  - generic:
                    - generic: "9"
                    - generic:
                      - generic: Attacking Midfielder
                      - generic: Md. Sefat Rahman
              - generic [ref=e344]:
                - generic [aria-hidden]:
                  - generic:
                    - generic: "19"
                    - generic:
                      - generic: Left Back
                      - generic: MD. Yousuf Naser shanto
              - generic [ref=e345]:
                - generic [aria-hidden]:
                  - generic:
                    - generic: "9"
                    - generic:
                      - generic: All-Rounder
                      - generic: Tahmiduzzaman
              - generic [ref=e346]:
                - generic [aria-hidden]:
                  - generic:
                    - generic: "4"
                    - generic:
                      - generic: Counter-Attacker
                      - generic: Chowdhury Jaidan Sharafat
              - generic [ref=e347]:
                - generic [aria-hidden]:
                  - generic:
                    - generic: "21"
                    - generic:
                      - generic: Goalkeeper
                      - generic: Mahir Shariar
              - button "Open Md. Asadulla Al Nahian's profile" [ref=e350] [cursor=pointer]:
                - generic [ref=e360]:
                  - generic [ref=e361]: Attacker
                  - generic [ref=e363]: Md. Asadulla Al Nahian
            - generic [ref=e365]:
              - paragraph [ref=e366]: Md. Asadulla Al Nahian
              - paragraph [ref=e367]: Attacker
              - paragraph [ref=e368]: Badminton · Men
            - generic [ref=e369]:
              - button "Previous player" [ref=e370] [cursor=pointer]
              - button "Next player" [ref=e373] [cursor=pointer]
            - link "View full squad" [ref=e376] [cursor=pointer]:
              - /url: /teams/badminton-men
        - region "Trying out for a squad?" [ref=e379]:
          - generic [ref=e380]:
            - generic [ref=e381]:
              - heading "Trying out for a squad?" [level=2] [ref=e382]
              - paragraph [ref=e383]: Fill in the sign-up form and the panel will contact you about trials for your sport.
            - generic [ref=e384]:
              - paragraph [ref=e385]: Your sport
              - radiogroup "Your sport" [ref=e386]:
                - radio "Football" [checked] [ref=e387] [cursor=pointer]:
                  - generic [aria-hidden] [ref=e392]: Football
                - radio "Cricket" [ref=e393] [cursor=pointer]:
                  - generic [aria-hidden] [ref=e398]: Cricket
                - radio "Volleyball" [ref=e399] [cursor=pointer]:
                  - generic [aria-hidden] [ref=e407]: Volleyball
                - radio "Table Tennis" [ref=e408] [cursor=pointer]:
                  - generic [aria-hidden] [ref=e413]: T. Tennis
                - radio "Badminton" [ref=e414] [cursor=pointer]:
                  - generic [aria-hidden] [ref=e419]: Badminton
              - paragraph [ref=e420]: "Asking about: Football — Men"
              - generic [ref=e421]:
                - link "Join the club (opens the sign-up form)" [ref=e423] [cursor=pointer]:
                  - /url: https://forms.google.com/nsusc-membership
                  - text: Join the club
                  - generic [ref=e426]: (opens the sign-up form)
                - link "Ask about a squad" [ref=e427] [cursor=pointer]:
                  - /url: /contact?topic=trials&squad=Football%20Male#contact-form
    - contentinfo [ref=e428]:
      - generic [ref=e429]:
        - link [ref=e430] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e432]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e433]:
          - list [ref=e434]:
            - listitem [ref=e435]:
              - link "Events" [ref=e436] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e437]:
              - link "Teams" [ref=e438] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e439]:
              - link "Achievements" [ref=e440] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e441]:
              - link "Members" [ref=e442] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e443]:
              - link "Alumni" [ref=e444] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e445]:
              - link "Blog" [ref=e446] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e447]:
              - link "About" [ref=e448] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e449]:
              - link "Contact" [ref=e450] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e451]:
        - paragraph [ref=e452]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e454] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e455]
  - button "Interface sounds" [ref=e456] [cursor=pointer]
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