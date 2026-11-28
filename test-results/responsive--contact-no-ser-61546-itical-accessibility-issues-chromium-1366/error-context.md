# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /contact >> no serious or critical accessibility issues
- Location: qa\e2e\responsive.spec.ts:101:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "definition-list: <dl> elements must only directly contain properly-ordered <dt> and <dd> groups, <script>, <template> or <div> elements (1)",
+   "dlitem: <dt> and <dd> elements must be contained by a <dl> (8)",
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
          - link "Contact" [ref=e60] [cursor=pointer]:
            - /url: /contact
            - generic [aria-hidden]: Contact
          - link "Join the club" [ref=e68] [cursor=pointer]:
            - /url: https://forms.google.com/nsusc-membership
            - generic [aria-hidden]: Join the club
    - main [ref=e74]:
      - generic [ref=e76]:
        - generic [ref=e78]:
          - heading "Talk to the panel." [level=1] [ref=e79]:
            - text: Talk to the
            - generic [ref=e80]: panel.
          - paragraph [ref=e81]: Squads, trials, events or partnerships. A real person on the panel reads every message.
          - generic [ref=e82]:
            - paragraph [ref=e83]: Usually replies within 2 working days
            - generic [ref=e87]:
              - list "The panel" [ref=e88]:
                - listitem [ref=e89]:
                  - button "Md. Sayedul Karim Sikder, President. Show in Who to contact" [ref=e90] [cursor=pointer]
                - listitem [ref=e94]:
                  - button "Eraj Chowdhury, General Secretary & Acting Treasurer. Show in Who to contact" [ref=e95] [cursor=pointer]
                - listitem [ref=e99]:
                  - button "Md. Rakibul Islam Shanto, Joint Secretary. Show in Who to contact" [ref=e100] [cursor=pointer]
                - listitem [ref=e104]:
                  - button "Shimanto Majumder, Joint Secretary. Show in Who to contact" [ref=e105] [cursor=pointer]
              - paragraph [ref=e109]: The panel reads every message.
        - navigation "On this page" [ref=e110]:
          - list [ref=e111]:
            - listitem [ref=e112]:
              - link "Message" [ref=e113] [cursor=pointer]:
                - /url: "#message"
            - listitem [ref=e115]:
              - link "Who to contact" [ref=e116] [cursor=pointer]:
                - /url: "#who"
            - listitem [ref=e117]:
              - link "Visit" [ref=e118] [cursor=pointer]:
                - /url: "#visit"
            - listitem [ref=e119]:
              - link "Trials" [ref=e120] [cursor=pointer]:
                - /url: "#trials"
            - listitem [ref=e121]:
              - link "FAQ" [ref=e122] [cursor=pointer]:
                - /url: "#faq"
            - listitem [ref=e123]:
              - link "Partner" [ref=e124] [cursor=pointer]:
                - /url: "#partner"
        - generic [ref=e125]:
          - region "Send a message" [ref=e126]:
            - list "Start with a topic" [ref=e127]:
              - listitem [ref=e128]:
                - button "Squads & trials Try out for a squad or ask about training." [ref=e129] [cursor=pointer]:
                  - generic [ref=e135]:
                    - generic [ref=e136]: Squads & trials
                    - generic [ref=e139]: Try out for a squad or ask about training.
              - listitem [ref=e140]:
                - button "Events & registration Sign-ups, fixtures and results." [ref=e141] [cursor=pointer]:
                  - generic [ref=e144]:
                    - generic [ref=e145]: Events & registration
                    - generic [ref=e148]: Sign-ups, fixtures and results.
              - listitem [ref=e149]:
                - button "Partnerships & sponsorship Sponsor an event or work with the club." [ref=e150] [cursor=pointer]:
                  - generic [ref=e156]:
                    - generic [ref=e157]: Partnerships & sponsorship
                    - generic [ref=e160]: Sponsor an event or work with the club.
            - generic [ref=e162]:
              - region "Direct line" [ref=e163]:
                - heading "Direct line" [level=2] [ref=e164]
                - generic [ref=e166]:
                  - generic [ref=e171]:
                    - term [ref=e172]: Email
                    - definition [ref=e173]:
                      - generic [ref=e174]:
                        - 'button "Email: sports@northsouth.edu. Copy" [ref=e175] [cursor=pointer]': sports@northsouth.edu
                        - status [ref=e176]: Click to copy
                      - link "Open mail app" [ref=e177] [cursor=pointer]:
                        - /url: mailto:sports@northsouth.edu
                  - generic [ref=e184]:
                    - term [ref=e185]: University switchboard
                    - definition [ref=e186]:
                      - link "+880 2-55668200" [ref=e187] [cursor=pointer]:
                        - /url: tel:+880255668200
                      - paragraph [ref=e188]: North South University’s main line, not a direct club number.
                  - generic [ref=e193]:
                    - term [ref=e194]: Campus hours
                    - definition [ref=e195]:
                      - paragraph [ref=e196]: 7:30 AM - 10:00 PM
                      - paragraph [ref=e197]: The university’s campus hours, not club office hours.
                  - generic [ref=e202]:
                    - term [ref=e203]: North South University campus
                    - definition [ref=e204]:
                      - generic [ref=e205]:
                        - 'button "Address: North South University, Bashundhara, Dhaka 1229, Bangladesh. Copy" [ref=e206] [cursor=pointer]': Bashundhara, Dhaka 1229, Bangladesh
                        - status [ref=e207]: Click to copy
                      - link "Get directions (opens Google Maps)" [ref=e208] [cursor=pointer]:
                        - /url: https://www.google.com/maps/dir/?api=1&destination=North%20South%20University%2C%20Bashundhara%2C%20Dhaka
                        - text: Get directions
                        - generic [ref=e212]: (opens Google Maps)
                - generic [ref=e214]:
                  - button "Load the live map of North South University" [ref=e215] [cursor=pointer]:
                    - generic [ref=e231]: Load live map
                  - generic:
                    - generic: NSU, Bashundhara R/A
                    - link "Get directions (opens Google Maps)" [ref=e232] [cursor=pointer]:
                      - /url: https://www.google.com/maps/dir/?api=1&destination=North%20South%20University%2C%20Bashundhara%2C%20Dhaka
                      - text: Get directions
                      - generic [ref=e236]: (opens Google Maps)
              - region "Send a message" [ref=e238]:
                - heading "Send a message" [level=2] [ref=e239]
                - paragraph [ref=e240]
                - generic [ref=e241]:
                  - generic [ref=e242]:
                    - generic [ref=e243]:
                      - generic [ref=e244]: Hi panel, my name is
                      - textbox "Your name" [ref=e246]:
                        - /placeholder: your name
                    - generic [ref=e247]:
                      - generic [ref=e248]: and I’d like to talk about
                      - 'button "What it''s about: choose a topic" [ref=e251] [cursor=pointer]':
                        - generic [ref=e252]: choose a topic
                    - generic [ref=e255]:
                      - generic [ref=e256]: You can reach me on
                      - textbox "Phone number (optional)" [ref=e258]:
                        - /placeholder: +880 1XXX-XXXXXX
                      - generic [ref=e259]: (optional)
                  - generic [ref=e260]:
                    - generic [ref=e261]: "Here’s my message:"
                    - generic [ref=e262]:
                      - generic [ref=e263]: "Try:"
                      - button "Ask about trial dates" [ref=e264] [cursor=pointer]
                      - button "Ask about fees" [ref=e265] [cursor=pointer]
                      - button "Ask about venue booking" [ref=e266] [cursor=pointer]
                    - textbox "Here’s my message:" [ref=e269]:
                      - /placeholder: What would you like to ask the panel?
                    - generic [ref=e270]: 0 / 1000
                  - generic [ref=e272]:
                    - button "Open in email app" [ref=e275] [cursor=pointer]
                    - paragraph [ref=e279]: Review and send your message in your email app. Ctrl/⌘ + Enter also sends.
                    - generic [ref=e280]:
                      - generic [ref=e281]: No email app? Write to sports@northsouth.edu
                      - generic [ref=e282]:
                        - button "Copy email address" [ref=e283] [cursor=pointer]: Copy
                        - status
                    - list [ref=e287]:
                      - listitem [ref=e288]: We usually reply within 2 working days. During exams or major events, replies may be slower.
                      - listitem [ref=e289]: We only use your details to reply to you. We never share them.
                      - listitem [ref=e290]:
                        - button "You can write to us in English or বাংলা. আপনি আমাদের ইংরেজি বা বাংলায় লিখতে পারেন।" [ref=e291] [cursor=pointer]:
                          - generic [aria-hidden] [ref=e292]: You can write to us in English or বাংলা.
          - region "Who to contact" [ref=e293]:
            - generic [ref=e295]:
              - heading "Who to contact" [level=2] [ref=e296]
              - paragraph [ref=e297]: Skip the queue, message the right person.
              - list [ref=e298]:
                - listitem [ref=e299]:
                  - generic [ref=e303]:
                    - paragraph [ref=e304]: Md. Sayedul Karim Sikder
                    - paragraph [ref=e305]: President
                    - paragraph [ref=e306]: Partnerships
                    - button "Message Sayedul" [ref=e307] [cursor=pointer]:
                      - text: Message
                      - generic [ref=e310]: Sayedul
                - listitem [ref=e311]:
                  - generic [ref=e315]:
                    - paragraph [ref=e316]: Eraj Chowdhury
                    - paragraph [ref=e317]: General Secretary & Acting Treasurer
                    - paragraph [ref=e318]: Events
                    - button "Message Eraj" [ref=e319] [cursor=pointer]:
                      - text: Message
                      - generic [ref=e322]: Eraj
                - listitem [ref=e323]:
                  - generic [ref=e327]:
                    - paragraph [ref=e328]: Md. Rakibul Islam Shanto
                    - paragraph [ref=e329]: Joint Secretary
                    - button "Message Rakibul" [ref=e330] [cursor=pointer]:
                      - text: Message
                      - generic [ref=e333]: Rakibul
                - listitem [ref=e334]:
                  - generic [ref=e338]:
                    - paragraph [ref=e339]: Shimanto Majumder
                    - paragraph [ref=e340]: Joint Secretary
                    - button "Message Shimanto" [ref=e341] [cursor=pointer]:
                      - text: Message
                      - generic [ref=e344]: Shimanto
              - link "See the full panel" [ref=e345] [cursor=pointer]:
                - /url: /members
          - region "Visit us" [ref=e348]:
            - generic [ref=e350]:
              - generic [ref=e351]:
                - heading "Visit us" [level=2] [ref=e352]
                - generic [ref=e353]:
                  - generic [ref=e354]:
                    - term [ref=e355]: Where
                    - definition [ref=e356]: North South University, Bashundhara R/A, Dhaka 1229
                  - generic [ref=e357]:
                    - term [ref=e358]: Best time
                    - definition [ref=e359]: Match days and event days
                  - generic [ref=e360]:
                    - term [ref=e361]: Visitors
                    - definition [ref=e362]: "Non-NSU visitors: bring a photo ID; campus security may ask for it at the gate."
                - link "Open in Google Maps (opens Google Maps)" [ref=e363] [cursor=pointer]:
                  - /url: https://www.google.com/maps/search/?api=1&query=North%20South%20University%2C%20Bashundhara%2C%20Dhaka
                  - text: Open in Google Maps
                  - generic [ref=e367]: (opens Google Maps)
              - figure "NSU Games & Sports Club at North South University" [ref=e368]:
                - button "Open the photo gallery (4 photos)" [ref=e369] [cursor=pointer]:
                  - img "NSU Games & Sports Club at North South University" [ref=e370]
                  - generic [ref=e372]: 4 photos
          - region "Trials & joining" [ref=e383]:
            - generic [ref=e385]:
              - heading "Trials & joining" [level=2] [ref=e386]
              - generic [ref=e387]:
                - generic [ref=e388]:
                  - paragraph [ref=e389]: Announced on our Facebook
                  - paragraph [ref=e390]: Next trials
                - generic [ref=e391]:
                  - paragraph [ref=e392]: Ask the panel
                  - paragraph [ref=e393]: Membership fee
                - generic [ref=e394]:
                  - paragraph [ref=e395]: All NSU students
                  - paragraph [ref=e396]: Who can join
              - generic [ref=e397]:
                - link "Join the club (opens the sign-up form)" [ref=e399] [cursor=pointer]:
                  - /url: https://forms.google.com/nsusc-membership
                  - text: Join the club
                  - generic [ref=e402]: (opens the sign-up form)
                - link "See the squads" [ref=e403] [cursor=pointer]:
                  - /url: /teams
          - region "Before you ask" [ref=e406]:
            - generic [ref=e408]:
              - heading "Before you ask" [level=2] [ref=e409]
              - generic [ref=e410]:
                - generic [ref=e414]: Search the questions
                - searchbox "Search the questions" [ref=e415]
              - paragraph [ref=e416]
              - generic [ref=e417]:
                - generic [ref=e419]:
                  - heading [level=3] [ref=e420]:
                    - button "How do I join the club?" [ref=e421] [cursor=pointer]
                  - button "Copy a link to “How do I join the club?”" [ref=e423] [cursor=pointer]
                - generic [ref=e429]:
                  - heading [level=3] [ref=e430]:
                    - button "When are the trials?" [ref=e431] [cursor=pointer]
                  - button "Copy a link to “When are the trials?”" [ref=e433] [cursor=pointer]
                - generic [ref=e439]:
                  - heading [level=3] [ref=e440]:
                    - button "Can female students join every squad?" [ref=e441] [cursor=pointer]
                  - button "Copy a link to “Can female students join every squad?”" [ref=e443] [cursor=pointer]
                - generic [ref=e449]:
                  - heading [level=3] [ref=e450]:
                    - button "Can non-NSU teams invite or challenge us?" [ref=e451] [cursor=pointer]
                  - button "Copy a link to “Can non-NSU teams invite or challenge us?”" [ref=e453] [cursor=pointer]
                - generic [ref=e459]:
                  - heading [level=3] [ref=e460]:
                    - button "How can my company sponsor an event?" [ref=e461] [cursor=pointer]
                  - button "Copy a link to “How can my company sponsor an event?”" [ref=e463] [cursor=pointer]
                - generic [ref=e469]:
                  - heading [level=3] [ref=e470]:
                    - button "I took photos at an event, how do I share them?" [ref=e471] [cursor=pointer]
                  - button "Copy a link to “I took photos at an event, how do I share them?”" [ref=e473] [cursor=pointer]
              - button "Still stuck? Send us a message" [ref=e478] [cursor=pointer]
        - region "Partner with NSU SC" [ref=e481]:
          - generic [ref=e482]:
            - generic [ref=e483]:
              - heading "Partner with NSU SC" [level=2] [ref=e484]
              - paragraph [ref=e485]: 26 events on record, 46 partners so far. Sponsorships, kit partners, venue partners.
            - list "Some past partners" [ref=e486]:
              - listitem [ref=e487]:
                - img "Coca-Cola" [ref=e489]
              - listitem [ref=e490]:
                - img "Airtel" [ref=e492]
              - listitem [ref=e493]:
                - img "Honor" [ref=e495]
              - listitem [ref=e496]:
                - img "Suzuki" [ref=e498]
              - listitem [ref=e499]:
                - img "TVS" [ref=e501]
              - listitem [ref=e502]:
                - img "Yamaha" [ref=e504]
              - listitem [ref=e505]:
                - img "CCI Bangladesh" [ref=e507]
              - listitem [ref=e508]:
                - img "Grameenphone" [ref=e510]
              - listitem [ref=e511]:
                - img "Nagad" [ref=e513]
              - listitem [ref=e514]:
                - img "Bashundhara Kings" [ref=e516]
              - listitem [ref=e517]:
                - img "Zhiyun" [ref=e519]
              - listitem [ref=e520]:
                - img "ACI Fruit Sal" [ref=e522]
              - listitem [ref=e523]:
                - img "Dhaka Bank PLC" [ref=e525]
              - listitem [ref=e526]:
                - img "Smart" [ref=e528]
              - listitem [ref=e529]:
                - img "Igloo" [ref=e531]
              - listitem [ref=e532]:
                - img "Polar Ice Cream" [ref=e534]
              - listitem [ref=e535]:
                - img "Dan Cake" [ref=e537]
              - listitem [ref=e538]:
                - img "Clemon" [ref=e540]
              - listitem [ref=e541]:
                - img "Maxx Cola" [ref=e543]
              - listitem [ref=e544]:
                - img "Funtastic" [ref=e546]
              - listitem [ref=e547]:
                - img "Detos" [ref=e549]
              - listitem [ref=e550]:
                - img "ShareTrip" [ref=e552]
              - listitem [ref=e553]:
                - img "Shohoz" [ref=e555]
              - listitem [ref=e556]:
                - img "East West Medical College & Hospital" [ref=e558]
              - listitem [ref=e559]:
                - img "Dera Resort & Spa" [ref=e561]
              - listitem [ref=e562]:
                - img "Takyon E-Bike" [ref=e564]
              - listitem [ref=e565]:
                - img "Turag Active" [ref=e567]
              - listitem [ref=e568]:
                - img "Twelve" [ref=e570]
              - listitem [ref=e571]:
                - img "Duranta Sports Gallery" [ref=e573]
              - listitem [ref=e574]:
                - img "Zulcan Indoor Arena" [ref=e576]
              - listitem [ref=e577]:
                - img "Jersey Freak BD" [ref=e579]
              - listitem [ref=e580]:
                - img "Khar" [ref=e582]
              - listitem [ref=e583]:
                - img "Bridal Heritage" [ref=e585]
              - listitem [ref=e586]:
                - img "Moja Lage" [ref=e588]
              - listitem [ref=e589]:
                - img "Toffee" [ref=e591]
              - listitem [ref=e592]:
                - img "The Daily Star" [ref=e594]
              - listitem [ref=e595]:
                - img "Somoy News" [ref=e597]
              - listitem [ref=e598]:
                - img "Ekattor TV" [ref=e600]
              - listitem [ref=e601]:
                - img "News24" [ref=e603]
              - listitem [ref=e604]:
                - img "Daily Sun" [ref=e606]
              - listitem [ref=e607]:
                - img "The Daily Janakantha" [ref=e609]
              - listitem [ref=e610]:
                - img "Star News" [ref=e612]
              - listitem [ref=e613]:
                - img "Star Play" [ref=e615]
              - listitem [ref=e616]:
                - img "Radio Today 89.6 FM" [ref=e618]
              - listitem [ref=e619]:
                - img "Dhaka Chronicles" [ref=e621]
              - listitem [ref=e622]:
                - img "Daily NSU" [ref=e624]
            - button "Talk partnerships" [ref=e627] [cursor=pointer]
    - contentinfo [ref=e631]:
      - generic [ref=e632]:
        - link [ref=e633] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e635]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e636]:
          - list [ref=e637]:
            - listitem [ref=e638]:
              - link "Events" [ref=e639] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e640]:
              - link "Teams" [ref=e641] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e642]:
              - link "Achievements" [ref=e643] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e644]:
              - link "Members" [ref=e645] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e646]:
              - link "Alumni" [ref=e647] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e648]:
              - link "Blog" [ref=e649] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e650]:
              - link "About" [ref=e651] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e652]:
              - link "Contact" [ref=e653] [cursor=pointer]:
                - /url: /contact
      - button "Back to top" [ref=e655] [cursor=pointer]
      - generic [ref=e660]:
        - paragraph [ref=e661]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e663] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e664]
  - generic [ref=e667] [cursor=pointer]:
    - generic [ref=e670]: 1 error
    - button "Hide Errors" [ref=e671]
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