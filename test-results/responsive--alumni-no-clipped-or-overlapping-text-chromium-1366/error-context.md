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
        - region "Past panels" [ref=e79]:
          - paragraph [ref=e80]: Alumni
          - heading "Past panels" [level=1] [ref=e81]
          - paragraph [ref=e82]: Every panel that has run this club, one leg of the relay at a time. This is where the baton went.
        - generic [ref=e83]:
          - generic [ref=e85]:
            - button "All alumni" [ref=e86] [cursor=pointer]
            - generic [ref=e98]:
              - generic [ref=e101]: Est. 1995
              - radiogroup "Panel" [ref=e102]:
                - radio "Panel 2009–10, President Shakir Ahmed Siddiqu" [ref=e103] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2009"
                    - generic: –10
                - radio "Panel 2010–12, President Avee Barua Chowdhury" [ref=e105] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2010"
                    - generic: –12
                - radio "Panel 2012–13, President Alkayet Hossain" [ref=e107] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2012"
                    - generic: –13
                - radio "Panel 2013–14, President Newaz noor ul wahab" [ref=e109] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2013"
                    - generic: –14
                - radio "Panel 2014–16, President Muhammad Faiyaz Bin Sajjad" [ref=e111] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2014"
                    - generic: –16
                - radio "Panel 2016–17, President Md. Tanvir Hasan" [ref=e113] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2016"
                    - generic: –17
                - radio "Panel 2017–19, President Imtiaz Kabir" [ref=e115] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2017"
                    - generic: –19
                - radio "Panel 2019–20, President Md. Rashiq Mahmud Anik" [ref=e117] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2019"
                    - generic: –20
                - radio "Panel 2020–22, President Jahidul Alam (Hridoy Alam)" [ref=e119] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2020"
                    - generic: –22
                - radio "Panel 2022–25, President Sattajit Barua" [checked] [ref=e121] [cursor=pointer]:
                  - generic [aria-hidden]:
                    - generic: "2022"
                    - generic: –25
                - button [aria-hidden] [ref=e123]
              - link "Now Panel 2025–26" [ref=e135] [cursor=pointer]:
                - /url: /members
                - generic [ref=e136]:
                  - text: Now
                  - generic [ref=e137]: Panel 2025–26
          - paragraph [ref=e140]
          - region "Panel 2022–25" [ref=e141]:
            - generic [ref=e142]:
              - heading "Panel 2022–25" [level=2] [ref=e143]
              - list [ref=e144]:
                - listitem [ref=e145]: "During this term:"
                - listitem [ref=e146]:
                  - link "Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e147] [cursor=pointer]:
                    - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
            - list "Executive committee" [ref=e158]:
              - listitem [ref=e159]:
                - button "Md. Shabbir Ahmed Ridoy, Joint Secretary" [ref=e161] [cursor=pointer]
                - generic [aria-hidden] [ref=e165]:
                  - generic [ref=e166]: Md. Shabbir Ahmed Ridoy
                  - generic [ref=e167]: Joint Secretary
              - listitem [ref=e168]:
                - button "Syed Musa Bin Kawser, Joint Secretary" [ref=e170] [cursor=pointer]
                - generic [aria-hidden] [ref=e174]:
                  - generic [ref=e175]: Syed Musa Bin Kawser
                  - generic [ref=e176]: Joint Secretary
              - listitem [ref=e177]:
                - button "Sakhawati Taz, Vice President" [ref=e179] [cursor=pointer]
                - generic [aria-hidden] [ref=e183]:
                  - generic [ref=e184]: Sakhawati Taz
                  - generic [ref=e185]: Vice President
              - listitem [ref=e186]:
                - button "Sattajit Barua, President" [ref=e188] [cursor=pointer]
                - generic [aria-hidden] [ref=e192]:
                  - generic [ref=e193]: Sattajit Barua
                  - generic [ref=e194]: President
              - listitem [ref=e195]:
                - button "Arifur Rahman Rafi, General Secretary" [ref=e197] [cursor=pointer]
                - generic [aria-hidden] [ref=e201]:
                  - generic [ref=e202]: Arifur Rahman Rafi
                  - generic [ref=e203]: General Secretary
              - listitem [ref=e204]:
                - button "Ramisa Rifa, Treasurer" [ref=e206] [cursor=pointer]
                - generic [aria-hidden] [ref=e210]:
                  - generic [ref=e211]: Ramisa Rifa
                  - generic [ref=e212]: Treasurer
              - listitem [ref=e213]:
                - button "Asim Ahmed, Joint Secretary" [ref=e215] [cursor=pointer]
                - generic [aria-hidden] [ref=e219]:
                  - generic [ref=e220]: Asim Ahmed
                  - generic [ref=e221]: Joint Secretary
            - generic [ref=e222]:
              - heading "Sub-executive committee" [level=3] [ref=e223]
              - list [ref=e225]:
                - listitem [ref=e226]:
                  - button "Alvi Tushi, Panel 2022–25" [ref=e227] [cursor=pointer]:
                    - generic [ref=e230]: Alumni
                    - generic [ref=e231]:
                      - generic [ref=e232]: Alvi Tushi
                      - generic [ref=e233]: Panel 2022–25
                  - paragraph [ref=e234]: "Now: Housewife"
                - listitem [ref=e235]:
                  - button "Chowdhury Faria Haque Richie, Panel 2022–25" [ref=e236] [cursor=pointer]:
                    - generic [ref=e239]: Alumni
                    - generic [ref=e240]:
                      - generic [ref=e241]: Chowdhury Faria Haque Richie
                      - generic [ref=e242]: Panel 2022–25
                - listitem [ref=e243]:
                  - button "Eershan Reza Khan, Panel 2022–25" [ref=e244] [cursor=pointer]:
                    - generic [ref=e247]: Alumni
                    - generic [ref=e248]:
                      - generic [ref=e249]: Eershan Reza Khan
                      - generic [ref=e250]: Panel 2022–25
                - listitem [ref=e251]:
                  - button "Eraj Chowdhury, Panel 2022–25" [ref=e252] [cursor=pointer]:
                    - generic [ref=e255]: Alumni
                    - generic [ref=e256]:
                      - generic [ref=e257]: Eraj Chowdhury
                      - generic [ref=e258]: Panel 2022–25
                - listitem [ref=e259]:
                  - button "Fahim Uddin Ahmed, Panel 2022–25" [ref=e260] [cursor=pointer]:
                    - generic [ref=e263]: Alumni
                    - generic [ref=e264]:
                      - generic [ref=e265]: Fahim Uddin Ahmed
                      - generic [ref=e266]: Panel 2022–25
                - listitem [ref=e267]:
                  - button "Farabi Mostazir, Panel 2022–25" [ref=e268] [cursor=pointer]:
                    - generic [ref=e271]: Alumni
                    - generic [ref=e272]:
                      - generic [ref=e273]: Farabi Mostazir
                      - generic [ref=e274]: Panel 2022–25
                - listitem [ref=e275]:
                  - button "Habibul Hasan Mihal, Panel 2022–25" [ref=e276] [cursor=pointer]:
                    - generic [ref=e279]: Alumni
                    - generic [ref=e280]:
                      - generic [ref=e281]: Habibul Hasan Mihal
                      - generic [ref=e282]: Panel 2022–25
                - listitem [ref=e283]:
                  - button "Md. Rakibul Islam Shanto, Panel 2022–25" [ref=e284] [cursor=pointer]:
                    - generic [ref=e287]: Alumni
                    - generic [ref=e288]:
                      - generic [ref=e289]: Md. Rakibul Islam Shanto
                      - generic [ref=e290]: Panel 2022–25
                - listitem [ref=e291]:
                  - button "Mehadi Hasan, Panel 2022–25" [ref=e292] [cursor=pointer]:
                    - generic [ref=e295]: Alumni
                    - generic [ref=e296]:
                      - generic [ref=e297]: Mehadi Hasan
                      - generic [ref=e298]: Panel 2022–25
                - listitem [ref=e299]:
                  - button "Ragib Eftahat Ruhit, Panel 2022–25" [ref=e300] [cursor=pointer]:
                    - generic [ref=e303]: Alumni
                    - generic [ref=e304]:
                      - generic [ref=e305]: Ragib Eftahat Ruhit
                      - generic [ref=e306]: Panel 2022–25
                - listitem [ref=e307]:
                  - button "Readuanul Farid Fahim, Panel 2022–25" [ref=e308] [cursor=pointer]:
                    - generic [ref=e311]: Alumni
                    - generic [ref=e312]:
                      - generic [ref=e313]: Readuanul Farid Fahim
                      - generic [ref=e314]: Panel 2022–25
                  - paragraph [ref=e315]: "Now: Executive, US-Bangla Airlines"
                - listitem [ref=e316]:
                  - button "Rubaiya Ahsan, Panel 2022–25" [ref=e317] [cursor=pointer]:
                    - generic [ref=e320]: Alumni
                    - generic [ref=e321]:
                      - generic [ref=e322]: Rubaiya Ahsan
                      - generic [ref=e323]: Panel 2022–25
                - listitem [ref=e324]:
                  - button "Sadat Intishar, Panel 2022–25" [ref=e325] [cursor=pointer]:
                    - generic [ref=e328]: Alumni
                    - generic [ref=e329]:
                      - generic [ref=e330]: Sadat Intishar
                      - generic [ref=e331]: Panel 2022–25
                - listitem [ref=e332]:
                  - button "Sanjana Chowdhury, Panel 2022–25" [ref=e333] [cursor=pointer]:
                    - generic [ref=e336]: Alumni
                    - generic [ref=e337]:
                      - generic [ref=e338]: Sanjana Chowdhury
                      - generic [ref=e339]: Panel 2022–25
                - listitem [ref=e340]:
                  - button "Sayedul Karim, Panel 2022–25" [ref=e341] [cursor=pointer]:
                    - generic [ref=e344]: Alumni
                    - generic [ref=e345]:
                      - generic [ref=e346]: Sayedul Karim
                      - generic [ref=e347]: Panel 2022–25
                - listitem [ref=e348]:
                  - button "Shahriar Himel, Panel 2022–25" [ref=e349] [cursor=pointer]:
                    - generic [ref=e352]: Alumni
                    - generic [ref=e353]:
                      - generic [ref=e354]: Shahriar Himel
                      - generic [ref=e355]: Panel 2022–25
                - listitem [ref=e356]:
                  - button "Shimanto Majumder Sourav, Panel 2022–25" [ref=e357] [cursor=pointer]:
                    - generic [ref=e360]: Alumni
                    - generic [ref=e361]:
                      - generic [ref=e362]: Shimanto Majumder Sourav
                      - generic [ref=e363]: Panel 2022–25
                - listitem [ref=e364]:
                  - button "Sourav Sheikh, Panel 2022–25" [ref=e365] [cursor=pointer]:
                    - generic [ref=e368]: Alumni
                    - generic [ref=e369]:
                      - generic [ref=e370]: Sourav Sheikh
                      - generic [ref=e371]: Panel 2022–25
                  - paragraph [ref=e372]: "Now: Owner & CEO, Sourav Fresh Fruits"
                - listitem [ref=e373]:
                  - button "Tauhidul Islam Rifat, Panel 2022–25" [ref=e374] [cursor=pointer]:
                    - generic [ref=e377]: Alumni
                    - generic [ref=e378]:
                      - generic [ref=e379]: Tauhidul Islam Rifat
                      - generic [ref=e380]: Panel 2022–25
                - listitem [ref=e381]:
                  - button "Tanvir Mehtab, Panel 2022–25" [ref=e382] [cursor=pointer]:
                    - generic [ref=e385]: Alumni
                    - generic [ref=e386]:
                      - generic [ref=e387]: Tanvir Mehtab
                      - generic [ref=e388]: Panel 2022–25
                - listitem [ref=e389]:
                  - button "Zaima Jahan, Panel 2022–25" [ref=e390] [cursor=pointer]:
                    - generic [ref=e393]: Alumni
                    - generic [ref=e394]:
                      - generic [ref=e395]: Zaima Jahan
                      - generic [ref=e396]: Panel 2022–25
                - listitem [ref=e397]:
                  - button "Khan Raiyan Bin Morshed, Panel 2022–25" [ref=e398] [cursor=pointer]:
                    - generic [ref=e401]: Alumni
                    - generic [ref=e402]:
                      - generic [ref=e403]: Khan Raiyan Bin Morshed
                      - generic [ref=e404]: Panel 2022–25
            - navigation "Neighbouring panels" [ref=e405]:
              - button "Took over from Panel 2020–22" [ref=e406] [cursor=pointer]
            - paragraph [ref=e409]:
              - text: On this panel and something’s wrong?
              - button "Tell us" [ref=e410] [cursor=pointer]
        - region "Were you on a past panel?" [ref=e411]:
          - generic [ref=e412]:
            - generic [ref=e413]:
              - heading "Were you on a past panel?" [level=2] [ref=e414]
              - paragraph [ref=e415]: Missing, or your details are out of date? Tell us where the baton took you.
              - link "Meet the current panel" [ref=e416] [cursor=pointer]:
                - /url: /members
            - generic [ref=e420]:
              - paragraph [ref=e421]:
                - text: I’m
                - generic [ref=e422]:
                  - generic [ref=e423]: Your name
                  - textbox "Your name" [ref=e424]:
                    - /placeholder: your name
                - text: ", I was"
                - generic [ref=e426]:
                  - generic [ref=e427]: Your role on the panel
                  - textbox "Your role on the panel" [ref=e428]:
                    - /placeholder: your role
                - text: in panel
                - generic [ref=e430]:
                  - generic [ref=e431]: Panel
                  - combobox "Panel" [ref=e432]:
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
                - generic [ref=e433]:
                  - generic [ref=e434]: Your job title now
                  - textbox "Your job title now" [ref=e435]:
                    - /placeholder: job title
                - text: at
                - generic [ref=e437]:
                  - generic [ref=e438]: Organisation
                  - textbox "Organisation" [ref=e439]:
                    - /placeholder: organisation
                - text: .
              - paragraph [ref=e441]:
                - text: LinkedIn or profile link (optional)
                - generic [ref=e442]:
                  - generic [ref=e443]: LinkedIn or profile link
                  - textbox "LinkedIn or profile link" [ref=e444]:
                    - /placeholder: linkedin.com/in/…
              - generic [ref=e446]:
                - button "Send it to the panel" [ref=e448] [cursor=pointer]
                - paragraph [ref=e451]: Opens in your email app. Attach a photo there if you’d like yours updated.
    - contentinfo [ref=e452]:
      - generic [ref=e453]:
        - link [ref=e454] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e456]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e457]:
          - list [ref=e458]:
            - listitem [ref=e459]:
              - link "Events" [ref=e460] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e461]:
              - link "Teams" [ref=e462] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e463]:
              - link "Achievements" [ref=e464] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e465]:
              - link "Members" [ref=e466] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e467]:
              - link "Alumni" [ref=e468] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e469]:
              - link "Blog" [ref=e470] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e471]:
              - link "About" [ref=e472] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e473]:
              - link "Contact" [ref=e474] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e475]:
        - paragraph [ref=e476]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e478] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e479]
  - button "Interface sounds" [ref=e480] [cursor=pointer]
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