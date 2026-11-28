# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /contact >> tap targets are at least 44px on touch
- Location: qa\e2e\responsive.spec.ts:78:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "button \"Ask about trial dates\" 137×21",
+   "button \"Ask about fees\" 100×21",
+   "button \"Ask about venue booking\" 170×21",
+   "button \"You can write to us in English\" 252×26",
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
      - generic [ref=e13]:
        - generic [ref=e15]:
          - heading "Talk to the panel." [level=1] [ref=e16]:
            - text: Talk to the
            - generic [ref=e17]: panel.
          - paragraph [ref=e18]: Squads, trials, events or partnerships. A real person on the panel reads every message.
          - generic [ref=e19]:
            - paragraph [ref=e20]: Usually replies within 2 working days
            - generic [ref=e24]:
              - list "The panel" [ref=e25]:
                - listitem [ref=e26]:
                  - button "Md. Sayedul Karim Sikder, President. Show in Who to contact" [ref=e27] [cursor=pointer]
                - listitem [ref=e31]:
                  - button "Eraj Chowdhury, General Secretary & Acting Treasurer. Show in Who to contact" [ref=e32] [cursor=pointer]
                - listitem [ref=e36]:
                  - button "Md. Rakibul Islam Shanto, Joint Secretary. Show in Who to contact" [ref=e37] [cursor=pointer]
                - listitem [ref=e41]:
                  - button "Shimanto Majumder, Joint Secretary. Show in Who to contact" [ref=e42] [cursor=pointer]
              - paragraph [ref=e46]: The panel reads every message.
        - navigation "On this page" [ref=e47]:
          - list [ref=e48]:
            - listitem [ref=e49]:
              - link "Message" [ref=e50] [cursor=pointer]:
                - /url: "#message"
            - listitem [ref=e51]:
              - link "Who to contact" [ref=e52] [cursor=pointer]:
                - /url: "#who"
            - listitem [ref=e53]:
              - link "Visit" [ref=e54] [cursor=pointer]:
                - /url: "#visit"
            - listitem [ref=e55]:
              - link "Trials" [ref=e56] [cursor=pointer]:
                - /url: "#trials"
            - listitem [ref=e57]:
              - link "FAQ" [ref=e58] [cursor=pointer]:
                - /url: "#faq"
            - listitem [ref=e59]:
              - link "Partner" [ref=e60] [cursor=pointer]:
                - /url: "#partner"
        - generic [ref=e61]:
          - region "Send a message" [ref=e62]:
            - list "Start with a topic" [ref=e63]:
              - listitem [ref=e64]:
                - button "Squads & trials Try out for a squad or ask about training." [ref=e65] [cursor=pointer]:
                  - generic [ref=e71]:
                    - generic [ref=e72]: Squads & trials
                    - generic [ref=e75]: Try out for a squad or ask about training.
              - listitem [ref=e76]:
                - button "Events & registration Sign-ups, fixtures and results." [ref=e77] [cursor=pointer]:
                  - generic [ref=e80]:
                    - generic [ref=e81]: Events & registration
                    - generic [ref=e84]: Sign-ups, fixtures and results.
              - listitem [ref=e85]:
                - button "Partnerships & sponsorship Sponsor an event or work with the club." [ref=e86] [cursor=pointer]:
                  - generic [ref=e92]:
                    - generic [ref=e93]: Partnerships & sponsorship
                    - generic [ref=e96]: Sponsor an event or work with the club.
            - generic [ref=e98]:
              - region "Direct line" [ref=e99]:
                - heading "Direct line" [level=2] [ref=e100]
                - generic [ref=e102]:
                  - generic [ref=e107]:
                    - term [ref=e108]: Email
                    - definition [ref=e109]:
                      - generic [ref=e110]:
                        - 'button "Email: sports@northsouth.edu. Copy" [ref=e111] [cursor=pointer]': sports@northsouth.edu
                        - status [ref=e112]: Click to copy
                      - link "Open mail app" [ref=e113] [cursor=pointer]:
                        - /url: mailto:sports@northsouth.edu
                  - generic [ref=e120]:
                    - term [ref=e121]: University switchboard
                    - definition [ref=e122]:
                      - link "+880 2-55668200" [ref=e123] [cursor=pointer]:
                        - /url: tel:+880255668200
                      - paragraph [ref=e124]: North South University’s main line, not a direct club number.
                  - generic [ref=e129]:
                    - term [ref=e130]: Campus hours
                    - definition [ref=e131]:
                      - paragraph [ref=e132]: 7:30 AM - 10:00 PM
                      - paragraph [ref=e133]: The university’s campus hours, not club office hours.
                  - generic [ref=e138]:
                    - term [ref=e139]: North South University campus
                    - definition [ref=e140]:
                      - generic [ref=e141]:
                        - 'button "Address: North South University, Bashundhara, Dhaka 1229, Bangladesh. Copy" [ref=e142] [cursor=pointer]': Bashundhara, Dhaka 1229, Bangladesh
                        - status [ref=e143]: Click to copy
                      - link "Get directions (opens Google Maps)" [ref=e144] [cursor=pointer]:
                        - /url: https://www.google.com/maps/dir/?api=1&destination=North%20South%20University%2C%20Bashundhara%2C%20Dhaka
                        - text: Get directions
                        - generic [ref=e148]: (opens Google Maps)
                - generic [ref=e150]:
                  - button "Load the live map of North South University" [ref=e151] [cursor=pointer]:
                    - generic [ref=e167]: Load live map
                  - generic:
                    - generic: NSU, Bashundhara R/A
                    - link "Get directions (opens Google Maps)" [ref=e168] [cursor=pointer]:
                      - /url: https://www.google.com/maps/dir/?api=1&destination=North%20South%20University%2C%20Bashundhara%2C%20Dhaka
                      - text: Get directions
                      - generic [ref=e172]: (opens Google Maps)
              - region "Send a message" [ref=e174]:
                - heading "Send a message" [level=2] [ref=e175]
                - paragraph [ref=e176]
                - generic [ref=e177]:
                  - generic [ref=e178]:
                    - generic [ref=e179]:
                      - generic [ref=e180]: Hi panel, my name is
                      - textbox "Your name" [ref=e182]:
                        - /placeholder: your name
                    - generic [ref=e183]:
                      - generic [ref=e184]: and I’d like to talk about
                      - 'button "What it''s about: choose a topic" [ref=e187] [cursor=pointer]':
                        - generic [ref=e188]: choose a topic
                    - generic [ref=e191]:
                      - generic [ref=e192]: You can reach me on
                      - textbox "Phone number (optional)" [ref=e194]:
                        - /placeholder: +880 1XXX-XXXXXX
                      - generic [ref=e195]: (optional)
                  - generic [ref=e196]:
                    - generic [ref=e197]: "Here’s my message:"
                    - generic [ref=e198]:
                      - generic [ref=e199]: "Try:"
                      - button "Ask about trial dates" [ref=e200] [cursor=pointer]
                      - button "Ask about fees" [ref=e201] [cursor=pointer]
                      - button "Ask about venue booking" [ref=e202] [cursor=pointer]
                    - textbox "Here’s my message:" [ref=e205]:
                      - /placeholder: What would you like to ask the panel?
                    - generic [ref=e206]: 0 / 1000
                  - generic [ref=e208]:
                    - button "Open in email app" [ref=e211] [cursor=pointer]
                    - paragraph [ref=e215]: Review and send your message in your email app.
                    - generic [ref=e216]:
                      - generic [ref=e217]: No email app? Write to sports@northsouth.edu
                      - generic [ref=e218]:
                        - button "Copy email address" [ref=e219] [cursor=pointer]: Copy
                        - status
                    - list [ref=e223]:
                      - listitem [ref=e224]: We usually reply within 2 working days. During exams or major events, replies may be slower.
                      - listitem [ref=e225]: We only use your details to reply to you. We never share them.
                      - listitem [ref=e226]:
                        - button "You can write to us in English or বাংলা. আপনি আমাদের ইংরেজি বা বাংলায় লিখতে পারেন।" [ref=e227] [cursor=pointer]:
                          - generic [aria-hidden] [ref=e228]: You can write to us in English or বাংলা.
          - region "Who to contact" [ref=e229]:
            - generic [ref=e231]:
              - heading "Who to contact" [level=2] [ref=e232]
              - paragraph [ref=e233]: Skip the queue, message the right person.
              - list [ref=e234]:
                - listitem [ref=e235]:
                  - generic [ref=e239]:
                    - paragraph [ref=e240]: Md. Sayedul Karim Sikder
                    - paragraph [ref=e241]: President
                    - paragraph [ref=e242]: Partnerships
                    - button "Message Sayedul" [ref=e243] [cursor=pointer]:
                      - text: Message
                      - generic [ref=e246]: Sayedul
                - listitem [ref=e247]:
                  - generic [ref=e251]:
                    - paragraph [ref=e252]: Eraj Chowdhury
                    - paragraph [ref=e253]: General Secretary & Acting Treasurer
                    - paragraph [ref=e254]: Events
                    - button "Message Eraj" [ref=e255] [cursor=pointer]:
                      - text: Message
                      - generic [ref=e258]: Eraj
                - listitem [ref=e259]:
                  - generic [ref=e263]:
                    - paragraph [ref=e264]: Md. Rakibul Islam Shanto
                    - paragraph [ref=e265]: Joint Secretary
                    - button "Message Rakibul" [ref=e266] [cursor=pointer]:
                      - text: Message
                      - generic [ref=e269]: Rakibul
                - listitem [ref=e270]:
                  - generic [ref=e274]:
                    - paragraph [ref=e275]: Shimanto Majumder
                    - paragraph [ref=e276]: Joint Secretary
                    - button "Message Shimanto" [ref=e277] [cursor=pointer]:
                      - text: Message
                      - generic [ref=e280]: Shimanto
              - link "See the full panel" [ref=e281] [cursor=pointer]:
                - /url: /members
          - region "Visit us" [ref=e284]:
            - generic [ref=e286]:
              - generic [ref=e287]:
                - heading "Visit us" [level=2] [ref=e288]
                - generic [ref=e289]:
                  - generic [ref=e290]:
                    - term [ref=e291]: Where
                    - definition [ref=e292]: North South University, Bashundhara R/A, Dhaka 1229
                  - generic [ref=e293]:
                    - term [ref=e294]: Best time
                    - definition [ref=e295]: Match days and event days
                  - generic [ref=e296]:
                    - term [ref=e297]: Visitors
                    - definition [ref=e298]: "Non-NSU visitors: bring a photo ID; campus security may ask for it at the gate."
                - link "Open in Google Maps (opens Google Maps)" [ref=e299] [cursor=pointer]:
                  - /url: https://www.google.com/maps/search/?api=1&query=North%20South%20University%2C%20Bashundhara%2C%20Dhaka
                  - text: Open in Google Maps
                  - generic [ref=e303]: (opens Google Maps)
              - figure "NSU Games & Sports Club at North South University" [ref=e304]:
                - button "Open the photo gallery (4 photos)" [ref=e305] [cursor=pointer]:
                  - img "NSU Games & Sports Club at North South University" [ref=e306]
                  - generic [ref=e308]: 4 photos
          - region "Trials & joining" [ref=e319]:
            - generic [ref=e321]:
              - heading "Trials & joining" [level=2] [ref=e322]
              - generic [ref=e323]:
                - generic [ref=e324]:
                  - paragraph [ref=e325]: Announced on our Facebook
                  - paragraph [ref=e326]: Next trials
                - generic [ref=e327]:
                  - paragraph [ref=e328]: Ask the panel
                  - paragraph [ref=e329]: Membership fee
                - generic [ref=e330]:
                  - paragraph [ref=e331]: All NSU students
                  - paragraph [ref=e332]: Who can join
              - generic [ref=e333]:
                - link "Join the club (opens the sign-up form)" [ref=e335] [cursor=pointer]:
                  - /url: https://forms.google.com/nsusc-membership
                  - text: Join the club
                  - generic [ref=e338]: (opens the sign-up form)
                - link "See the squads" [ref=e339] [cursor=pointer]:
                  - /url: /teams
          - region "Before you ask" [ref=e342]:
            - generic [ref=e344]:
              - heading "Before you ask" [level=2] [ref=e345]
              - generic [ref=e346]:
                - generic [ref=e350]: Search the questions
                - searchbox "Search the questions" [ref=e351]
              - paragraph [ref=e352]
              - generic [ref=e353]:
                - generic [ref=e355]:
                  - heading [level=3] [ref=e356]:
                    - button "How do I join the club?" [ref=e357] [cursor=pointer]
                  - button "Copy a link to “How do I join the club?”" [ref=e359] [cursor=pointer]
                - generic [ref=e365]:
                  - heading [level=3] [ref=e366]:
                    - button "When are the trials?" [ref=e367] [cursor=pointer]
                  - button "Copy a link to “When are the trials?”" [ref=e369] [cursor=pointer]
                - generic [ref=e375]:
                  - heading [level=3] [ref=e376]:
                    - button "Can female students join every squad?" [ref=e377] [cursor=pointer]
                  - button "Copy a link to “Can female students join every squad?”" [ref=e379] [cursor=pointer]
                - generic [ref=e385]:
                  - heading [level=3] [ref=e386]:
                    - button "Can non-NSU teams invite or challenge us?" [ref=e387] [cursor=pointer]
                  - button "Copy a link to “Can non-NSU teams invite or challenge us?”" [ref=e389] [cursor=pointer]
                - generic [ref=e395]:
                  - heading [level=3] [ref=e396]:
                    - button "How can my company sponsor an event?" [ref=e397] [cursor=pointer]
                  - button "Copy a link to “How can my company sponsor an event?”" [ref=e399] [cursor=pointer]
                - generic [ref=e405]:
                  - heading [level=3] [ref=e406]:
                    - button "I took photos at an event, how do I share them?" [ref=e407] [cursor=pointer]
                  - button "Copy a link to “I took photos at an event, how do I share them?”" [ref=e409] [cursor=pointer]
              - button "Still stuck? Send us a message" [ref=e414] [cursor=pointer]
        - region "Partner with NSU SC" [ref=e417]:
          - generic [ref=e418]:
            - generic [ref=e419]:
              - heading "Partner with NSU SC" [level=2] [ref=e420]
              - paragraph [ref=e421]: 26 events on record, 46 partners so far. Sponsorships, kit partners, venue partners.
            - list "Some past partners" [ref=e422]:
              - listitem [ref=e423]:
                - img "Coca-Cola" [ref=e425]
              - listitem [ref=e426]:
                - img "Airtel" [ref=e428]
              - listitem [ref=e429]:
                - img "Honor" [ref=e431]
              - listitem [ref=e432]:
                - img "Suzuki" [ref=e434]
              - listitem [ref=e435]:
                - img "TVS" [ref=e437]
              - listitem [ref=e438]:
                - img "Yamaha" [ref=e440]
              - listitem [ref=e441]:
                - img "CCI Bangladesh" [ref=e443]
              - listitem [ref=e444]:
                - img "Grameenphone" [ref=e446]
              - listitem [ref=e447]:
                - img "Nagad" [ref=e449]
              - listitem [ref=e450]:
                - img "Bashundhara Kings" [ref=e452]
              - listitem [ref=e453]:
                - img "Zhiyun" [ref=e455]
              - listitem [ref=e456]:
                - img "ACI Fruit Sal" [ref=e458]
              - listitem [ref=e459]:
                - img "Dhaka Bank PLC" [ref=e461]
              - listitem [ref=e462]:
                - img "Smart" [ref=e464]
              - listitem [ref=e465]:
                - img "Igloo" [ref=e467]
              - listitem [ref=e468]:
                - img "Polar Ice Cream" [ref=e470]
              - listitem [ref=e471]:
                - img "Dan Cake" [ref=e473]
              - listitem [ref=e474]:
                - img "Clemon" [ref=e476]
              - listitem [ref=e477]:
                - img "Maxx Cola" [ref=e479]
              - listitem [ref=e480]:
                - img "Funtastic" [ref=e482]
              - listitem [ref=e483]:
                - img "Detos" [ref=e485]
              - listitem [ref=e486]:
                - img "ShareTrip" [ref=e488]
              - listitem [ref=e489]:
                - img "Shohoz" [ref=e491]
              - listitem [ref=e492]:
                - img "East West Medical College & Hospital" [ref=e494]
              - listitem [ref=e495]:
                - img "Dera Resort & Spa" [ref=e497]
              - listitem [ref=e498]:
                - img "Takyon E-Bike" [ref=e500]
              - listitem [ref=e501]:
                - img "Turag Active" [ref=e503]
              - listitem [ref=e504]:
                - img "Twelve" [ref=e506]
              - listitem [ref=e507]:
                - img "Duranta Sports Gallery" [ref=e509]
              - listitem [ref=e510]:
                - img "Zulcan Indoor Arena" [ref=e512]
              - listitem [ref=e513]:
                - img "Jersey Freak BD" [ref=e515]
              - listitem [ref=e516]:
                - img "Khar" [ref=e518]
              - listitem [ref=e519]:
                - img "Bridal Heritage" [ref=e521]
              - listitem [ref=e522]:
                - img "Moja Lage" [ref=e524]
              - listitem [ref=e525]:
                - img "Toffee" [ref=e527]
              - listitem [ref=e528]:
                - img "The Daily Star" [ref=e530]
              - listitem [ref=e531]:
                - img "Somoy News" [ref=e533]
              - listitem [ref=e534]:
                - img "Ekattor TV" [ref=e536]
              - listitem [ref=e537]:
                - img "News24" [ref=e539]
              - listitem [ref=e540]:
                - img "Daily Sun" [ref=e542]
              - listitem [ref=e543]:
                - img "The Daily Janakantha" [ref=e545]
              - listitem [ref=e546]:
                - img "Star News" [ref=e548]
              - listitem [ref=e549]:
                - img "Star Play" [ref=e551]
              - listitem [ref=e552]:
                - img "Radio Today 89.6 FM" [ref=e554]
              - listitem [ref=e555]:
                - img "Dhaka Chronicles" [ref=e557]
              - listitem [ref=e558]:
                - img "Daily NSU" [ref=e560]
            - button "Talk partnerships" [ref=e563] [cursor=pointer]
    - contentinfo [ref=e567]:
      - generic [ref=e568]:
        - link [ref=e569] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e571]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e572]:
          - list [ref=e573]:
            - listitem [ref=e574]:
              - link "Events" [ref=e575] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e576]:
              - link "Teams" [ref=e577] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e578]:
              - link "Achievements" [ref=e579] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e580]:
              - link "Members" [ref=e581] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e582]:
              - link "Alumni" [ref=e583] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e584]:
              - link "Blog" [ref=e585] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e586]:
              - link "About" [ref=e587] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e588]:
              - link "Contact" [ref=e589] [cursor=pointer]:
                - /url: /contact
      - button "Back to top" [ref=e591] [cursor=pointer]
      - generic [ref=e596]:
        - paragraph [ref=e597]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e599] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e600]
  - generic [ref=e603] [cursor=pointer]:
    - generic [ref=e606]: 1 error
    - button "Hide Errors" [ref=e607]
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