# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /alumni >> no clipped or overlapping text
- Location: qa\e2e\responsive.spec.ts:48:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 21

- Array []
+ Array [
+   "clipped: BUTTON \"AlumniAlvi TushiPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniEershan Reza KhanPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniEraj ChowdhuryPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniFahim Uddin AhmedPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniFarabi MostazirPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniHabibul Hasan MihalPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniMd. Rakibul Islam ShantoPanel 2022\"",
+   "clipped: BUTTON \"AlumniMehadi HasanPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniReaduanul Farid FahimPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniRubaiya AhsanPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniSadat IntisharPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniSanjana ChowdhuryPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniSayedul KarimPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniShahriar HimelPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniShimanto Majumder SouravPanel 2022\"",
+   "clipped: BUTTON \"AlumniSourav SheikhPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniTauhidul Islam RifatPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniZaima JahanPanel 2022–25\"",
+   "clipped: BUTTON \"AlumniKhan Raiyan Bin MorshedPanel 2022–\"",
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
        - region "Past panels" [ref=e16]:
          - paragraph [ref=e17]: Alumni
          - heading "Past panels" [level=1] [ref=e18]
          - paragraph [ref=e19]: Every panel that has run this club, one leg of the relay at a time. This is where the baton went.
        - generic [ref=e20]:
          - generic [ref=e22]:
            - button "All alumni" [ref=e24] [cursor=pointer]
            - list "Panel" [ref=e30]:
              - listitem [ref=e31]:
                - button "2009–10" [ref=e32] [cursor=pointer]
              - listitem [ref=e34]:
                - button "2010–12" [ref=e35] [cursor=pointer]
              - listitem [ref=e37]:
                - button "2012–13" [ref=e38] [cursor=pointer]
              - listitem [ref=e40]:
                - button "2013–14" [ref=e41] [cursor=pointer]
              - listitem [ref=e43]:
                - button "2014–16" [ref=e44] [cursor=pointer]
              - listitem [ref=e46]:
                - button "2016–17" [ref=e47] [cursor=pointer]
              - listitem [ref=e49]:
                - button "2017–19" [ref=e50] [cursor=pointer]
              - listitem [ref=e52]:
                - button "2019–20" [ref=e53] [cursor=pointer]
              - listitem [ref=e55]:
                - button "2020–22" [ref=e56] [cursor=pointer]
              - listitem [ref=e58]:
                - button "2022–25" [pressed] [ref=e59] [cursor=pointer]
            - paragraph [ref=e60]: Panel 2022–25
          - paragraph [ref=e61]
          - region "Panel 2022–25" [ref=e62]:
            - generic [ref=e63]:
              - heading "Panel 2022–25" [level=2] [ref=e64]
              - list [ref=e65]:
                - listitem [ref=e66]: "During this term:"
                - listitem [ref=e67]:
                  - link "Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e68] [cursor=pointer]:
                    - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
            - generic [ref=e77]:
              - list "Executive committee" [ref=e78]:
                - listitem [ref=e79]:
                  - button "Md. Shabbir Ahmed Ridoy, Joint Secretary" [ref=e80] [cursor=pointer]
                - listitem [ref=e83]:
                  - button "Syed Musa Bin Kawser, Joint Secretary" [ref=e84] [cursor=pointer]
                - listitem [ref=e87]:
                  - button "Sakhawati Taz, Vice President" [ref=e88] [cursor=pointer]
                - listitem [ref=e91]:
                  - button "Sattajit Barua, President" [pressed] [ref=e92] [cursor=pointer]
                - listitem [ref=e95]:
                  - button "Arifur Rahman Rafi, General Secretary" [ref=e96] [cursor=pointer]
                - listitem [ref=e99]:
                  - button "Ramisa Rifa, Treasurer" [ref=e100] [cursor=pointer]
                - listitem [ref=e103]:
                  - button "Asim Ahmed, Joint Secretary" [ref=e104] [cursor=pointer]
              - generic [ref=e107]:
                - generic [ref=e108]: Sattajit Barua
                - generic [ref=e109]: President · tap again for the profile
                - generic [ref=e110]:
                  - generic [ref=e111]: Now
                  - generic [ref=e112]: Tsa sports & entertainment- executive officer
            - generic [ref=e113]:
              - heading "Sub-executive committee" [level=3] [ref=e114]
              - list [ref=e116]:
                - listitem [ref=e117]:
                  - button "Alvi Tushi, Panel 2022–25" [ref=e118] [cursor=pointer]:
                    - generic [ref=e121]: Alumni
                    - generic [ref=e122]:
                      - generic [ref=e123]: Alvi Tushi
                      - generic [ref=e124]: Panel 2022–25
                  - paragraph [ref=e125]: "Now: Housewife"
                - listitem [ref=e126]:
                  - button "Chowdhury Faria Haque Richie, Panel 2022–25" [ref=e127] [cursor=pointer]:
                    - generic [ref=e130]: Alumni
                    - generic [ref=e131]:
                      - generic [ref=e132]: Chowdhury Faria Haque Richie
                      - generic [ref=e133]: Panel 2022–25
                - listitem [ref=e134]:
                  - button "Eershan Reza Khan, Panel 2022–25" [ref=e135] [cursor=pointer]:
                    - generic [ref=e138]: Alumni
                    - generic [ref=e139]:
                      - generic [ref=e140]: Eershan Reza Khan
                      - generic [ref=e141]: Panel 2022–25
                - listitem [ref=e142]:
                  - button "Eraj Chowdhury, Panel 2022–25" [ref=e143] [cursor=pointer]:
                    - generic [ref=e146]: Alumni
                    - generic [ref=e147]:
                      - generic [ref=e148]: Eraj Chowdhury
                      - generic [ref=e149]: Panel 2022–25
                - listitem [ref=e150]:
                  - button "Fahim Uddin Ahmed, Panel 2022–25" [ref=e151] [cursor=pointer]:
                    - generic [ref=e154]: Alumni
                    - generic [ref=e155]:
                      - generic [ref=e156]: Fahim Uddin Ahmed
                      - generic [ref=e157]: Panel 2022–25
                - listitem [ref=e158]:
                  - button "Farabi Mostazir, Panel 2022–25" [ref=e159] [cursor=pointer]:
                    - generic [ref=e162]: Alumni
                    - generic [ref=e163]:
                      - generic [ref=e164]: Farabi Mostazir
                      - generic [ref=e165]: Panel 2022–25
                - listitem [ref=e166]:
                  - button "Habibul Hasan Mihal, Panel 2022–25" [ref=e167] [cursor=pointer]:
                    - generic [ref=e170]: Alumni
                    - generic [ref=e171]:
                      - generic [ref=e172]: Habibul Hasan Mihal
                      - generic [ref=e173]: Panel 2022–25
                - listitem [ref=e174]:
                  - button "Md. Rakibul Islam Shanto, Panel 2022–25" [ref=e175] [cursor=pointer]:
                    - generic [ref=e178]: Alumni
                    - generic [ref=e179]:
                      - generic [ref=e180]: Md. Rakibul Islam Shanto
                      - generic [ref=e181]: Panel 2022–25
                - listitem [ref=e182]:
                  - button "Mehadi Hasan, Panel 2022–25" [ref=e183] [cursor=pointer]:
                    - generic [ref=e186]: Alumni
                    - generic [ref=e187]:
                      - generic [ref=e188]: Mehadi Hasan
                      - generic [ref=e189]: Panel 2022–25
                - listitem [ref=e190]:
                  - button "Ragib Eftahat Ruhit, Panel 2022–25" [ref=e191] [cursor=pointer]:
                    - generic [ref=e194]: Alumni
                    - generic [ref=e195]:
                      - generic [ref=e196]: Ragib Eftahat Ruhit
                      - generic [ref=e197]: Panel 2022–25
                - listitem [ref=e198]:
                  - button "Readuanul Farid Fahim, Panel 2022–25" [ref=e199] [cursor=pointer]:
                    - generic [ref=e202]: Alumni
                    - generic [ref=e203]:
                      - generic [ref=e204]: Readuanul Farid Fahim
                      - generic [ref=e205]: Panel 2022–25
                  - paragraph [ref=e206]: "Now: Executive, US-Bangla Airlines"
                - listitem [ref=e207]:
                  - button "Rubaiya Ahsan, Panel 2022–25" [ref=e208] [cursor=pointer]:
                    - generic [ref=e211]: Alumni
                    - generic [ref=e212]:
                      - generic [ref=e213]: Rubaiya Ahsan
                      - generic [ref=e214]: Panel 2022–25
                - listitem [ref=e215]:
                  - button "Sadat Intishar, Panel 2022–25" [ref=e216] [cursor=pointer]:
                    - generic [ref=e219]: Alumni
                    - generic [ref=e220]:
                      - generic [ref=e221]: Sadat Intishar
                      - generic [ref=e222]: Panel 2022–25
                - listitem [ref=e223]:
                  - button "Sanjana Chowdhury, Panel 2022–25" [ref=e224] [cursor=pointer]:
                    - generic [ref=e227]: Alumni
                    - generic [ref=e228]:
                      - generic [ref=e229]: Sanjana Chowdhury
                      - generic [ref=e230]: Panel 2022–25
                - listitem [ref=e231]:
                  - button "Sayedul Karim, Panel 2022–25" [ref=e232] [cursor=pointer]:
                    - generic [ref=e235]: Alumni
                    - generic [ref=e236]:
                      - generic [ref=e237]: Sayedul Karim
                      - generic [ref=e238]: Panel 2022–25
                - listitem [ref=e239]:
                  - button "Shahriar Himel, Panel 2022–25" [ref=e240] [cursor=pointer]:
                    - generic [ref=e243]: Alumni
                    - generic [ref=e244]:
                      - generic [ref=e245]: Shahriar Himel
                      - generic [ref=e246]: Panel 2022–25
                - listitem [ref=e247]:
                  - button "Shimanto Majumder Sourav, Panel 2022–25" [ref=e248] [cursor=pointer]:
                    - generic [ref=e251]: Alumni
                    - generic [ref=e252]:
                      - generic [ref=e253]: Shimanto Majumder Sourav
                      - generic [ref=e254]: Panel 2022–25
                - listitem [ref=e255]:
                  - button "Sourav Sheikh, Panel 2022–25" [ref=e256] [cursor=pointer]:
                    - generic [ref=e259]: Alumni
                    - generic [ref=e260]:
                      - generic [ref=e261]: Sourav Sheikh
                      - generic [ref=e262]: Panel 2022–25
                  - paragraph [ref=e263]: "Now: Owner & CEO, Sourav Fresh Fruits"
                - listitem [ref=e264]:
                  - button "Tauhidul Islam Rifat, Panel 2022–25" [ref=e265] [cursor=pointer]:
                    - generic [ref=e268]: Alumni
                    - generic [ref=e269]:
                      - generic [ref=e270]: Tauhidul Islam Rifat
                      - generic [ref=e271]: Panel 2022–25
                - listitem [ref=e272]:
                  - button "Tanvir Mehtab, Panel 2022–25" [ref=e273] [cursor=pointer]:
                    - generic [ref=e276]: Alumni
                    - generic [ref=e277]:
                      - generic [ref=e278]: Tanvir Mehtab
                      - generic [ref=e279]: Panel 2022–25
                - listitem [ref=e280]:
                  - button "Zaima Jahan, Panel 2022–25" [ref=e281] [cursor=pointer]:
                    - generic [ref=e284]: Alumni
                    - generic [ref=e285]:
                      - generic [ref=e286]: Zaima Jahan
                      - generic [ref=e287]: Panel 2022–25
                - listitem [ref=e288]:
                  - button "Khan Raiyan Bin Morshed, Panel 2022–25" [ref=e289] [cursor=pointer]:
                    - generic [ref=e292]: Alumni
                    - generic [ref=e293]:
                      - generic [ref=e294]: Khan Raiyan Bin Morshed
                      - generic [ref=e295]: Panel 2022–25
            - navigation "Neighbouring panels" [ref=e296]:
              - button "Took over from Panel 2020–22" [ref=e297] [cursor=pointer]
            - paragraph [ref=e300]:
              - text: On this panel and something’s wrong?
              - button "Tell us" [ref=e301] [cursor=pointer]
        - region "Were you on a past panel?" [ref=e302]:
          - generic [ref=e303]:
            - generic [ref=e304]:
              - heading "Were you on a past panel?" [level=2] [ref=e305]
              - paragraph [ref=e306]: Missing, or your details are out of date? Tell us where the baton took you.
              - link "Meet the current panel" [ref=e307] [cursor=pointer]:
                - /url: /members
            - generic [ref=e311]:
              - paragraph [ref=e312]:
                - text: I’m
                - generic [ref=e313]:
                  - generic [ref=e314]: Your name
                  - textbox "Your name" [ref=e315]:
                    - /placeholder: your name
                - text: ", I was"
                - generic [ref=e317]:
                  - generic [ref=e318]: Your role on the panel
                  - textbox "Your role on the panel" [ref=e319]:
                    - /placeholder: your role
                - text: in panel
                - generic [ref=e321]:
                  - generic [ref=e322]: Panel
                  - combobox "Panel" [ref=e323]:
                    - option "pick one" [disabled] [selected]
                    - option "2022–25"
                    - option "2020–22"
                    - option "2019–20"
                    - option "2017–19"
                    - option "2016–17"
                    - option "2014–16"
                    - option "2013–14"
                    - option "2012–13"
                    - option "2010–12"
                    - option "2009–10"
                - text: ", and I’m now"
                - generic [ref=e324]:
                  - generic [ref=e325]: Your job title now
                  - textbox "Your job title now" [ref=e326]:
                    - /placeholder: job title
                - text: at
                - generic [ref=e328]:
                  - generic [ref=e329]: Organisation
                  - textbox "Organisation" [ref=e330]:
                    - /placeholder: organisation
                - text: .
              - paragraph [ref=e332]:
                - text: LinkedIn or profile link (optional)
                - generic [ref=e333]:
                  - generic [ref=e334]: LinkedIn or profile link
                  - textbox "LinkedIn or profile link" [ref=e335]:
                    - /placeholder: linkedin.com/in/…
              - generic [ref=e337]:
                - button "Send it to the panel" [ref=e339] [cursor=pointer]
                - paragraph [ref=e342]: Opens in your email app. Attach a photo there if you’d like yours updated.
    - contentinfo [ref=e343]:
      - generic [ref=e344]:
        - link [ref=e345] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e347]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e348]:
          - list [ref=e349]:
            - listitem [ref=e350]:
              - link "Events" [ref=e351] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e352]:
              - link "Teams" [ref=e353] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e354]:
              - link "Achievements" [ref=e355] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e356]:
              - link "Members" [ref=e357] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e358]:
              - link "Alumni" [ref=e359] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e360]:
              - link "Blog" [ref=e361] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e362]:
              - link "About" [ref=e363] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e364]:
              - link "Contact" [ref=e365] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e366]:
        - paragraph [ref=e367]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e369] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e370]
  - button "Interface sounds" [ref=e371] [cursor=pointer]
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
> 75  |       expect(problems).toEqual([]);
      |                        ^ Error: expect(received).toEqual(expected) // deep equality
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