# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /members >> tap targets are at least 44px on touch
- Location: qa\e2e\responsive.spec.ts:78:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "a \"Leadership\" 133×42",
+   "a \"Sub-Executives\" 175×42",
+   "a \"General Members\" 191×42",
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
      - generic [ref=e16]:
        - region "The panel" [ref=e18]:
          - generic [ref=e21]:
            - generic [ref=e22]:
              - paragraph [ref=e25]: Official panel album · 2025–26
              - heading "The panel" [level=1] [ref=e26]
              - paragraph [ref=e27]: The advisor, executives and members running NSU SC this year.
            - generic [ref=e28]:
              - generic [ref=e29]:
                - generic [ref=e30]:
                  - generic [aria-hidden]:
                    - generic:
                      - generic:
                        - generic: Joint Secretary
                        - generic: Md. Rakibul Islam Shanto
                - generic [ref=e31]:
                  - generic [aria-hidden]:
                    - generic:
                      - generic:
                        - generic: General Secretary & Acting Treasurer
                        - generic: Eraj Chowdhury
                - generic [ref=e32]:
                  - generic [aria-hidden]:
                    - generic:
                      - generic:
                        - generic: Faculty Advisor
                        - generic: Mr. Hasan A Mamun
                - generic [ref=e33]:
                  - generic [aria-hidden]:
                    - generic:
                      - generic:
                        - generic: Joint Secretary
                        - generic: Shimanto Majumder
                - button "Open Md. Sayedul Karim Sikder's card" [ref=e35] [cursor=pointer]:
                  - generic [ref=e36]:
                    - generic "Cricket" [ref=e42]: Plays Cricket
                    - generic [ref=e48]:
                      - generic [ref=e49]:
                        - generic [ref=e50]: President
                        - generic [aria-hidden] [ref=e51]: C
                      - generic [ref=e52]: Md. Sayedul Karim Sikder
              - generic [ref=e54]:
                - paragraph [ref=e55]: Md. Sayedul Karim Sikder
                - paragraph [ref=e56]: President
              - generic [ref=e57]:
                - button "Previous card" [ref=e58] [cursor=pointer]
                - button "Next card" [ref=e61] [cursor=pointer]
        - navigation "Album pages" [ref=e64]:
          - list [ref=e65]:
            - listitem [ref=e66]:
              - link "Leadership" [ref=e67] [cursor=pointer]:
                - /url: "#page-leadership"
            - listitem [ref=e69]:
              - link "Sub-Executives" [ref=e70] [cursor=pointer]:
                - /url: "#page-sub-executive"
            - listitem [ref=e71]:
              - link "General Members" [ref=e72] [cursor=pointer]:
                - /url: "#page-general"
        - generic [ref=e73]:
          - region "Leadership" [ref=e74]:
            - generic [ref=e75]:
              - heading "Leadership" [level=2] [ref=e76]
              - paragraph [ref=e77]: The people steering the club.
            - list [ref=e79]:
              - listitem [ref=e80]:
                - button "Open Mr. Hasan A Mamun's card" [ref=e82] [cursor=pointer]:
                  - generic [ref=e89]:
                    - generic [ref=e90]: Faculty Advisor
                    - generic [ref=e92]: Mr. Hasan A Mamun
              - listitem [ref=e93]:
                - button "Open Md. Sayedul Karim Sikder's card" [ref=e95] [cursor=pointer]:
                  - generic [ref=e96]:
                    - generic "Cricket" [ref=e102]: Plays Cricket
                    - generic [ref=e108]:
                      - generic [ref=e109]:
                        - generic [ref=e110]: President
                        - generic [aria-hidden] [ref=e111]: C
                      - generic [ref=e112]: Md. Sayedul Karim Sikder
              - listitem [ref=e113]:
                - button "Open Eraj Chowdhury's card" [ref=e115] [cursor=pointer]:
                  - generic [ref=e122]:
                    - generic [ref=e123]: General Secretary & Acting Treasurer
                    - generic [ref=e125]: Eraj Chowdhury
              - listitem [ref=e126]:
                - button "Open Md. Rakibul Islam Shanto's card" [ref=e128] [cursor=pointer]:
                  - generic [ref=e135]:
                    - generic [ref=e136]: Joint Secretary
                    - generic [ref=e138]: Md. Rakibul Islam Shanto
              - listitem [ref=e139]:
                - button "Open Shimanto Majumder's card" [ref=e141] [cursor=pointer]:
                  - generic [ref=e148]:
                    - generic [ref=e149]: Joint Secretary
                    - generic [ref=e151]: Shimanto Majumder
          - region "Sub-Executives" [ref=e152]:
            - generic [ref=e153]:
              - heading "Sub-Executives" [level=2] [ref=e154]
              - paragraph [ref=e155]: The team behind every event.
            - list [ref=e157]:
              - listitem [ref=e158]:
                - button "Open Abdul Quium Anas Evan's card" [ref=e160] [cursor=pointer]:
                  - generic [ref=e161]: Abdul Quium Anas Evan
              - listitem [ref=e168]:
                - button "Open Abdullah Al Mamun's card" [ref=e170] [cursor=pointer]:
                  - generic [ref=e171]:
                    - generic "Cricket" [ref=e176]: Plays Cricket
                    - generic [ref=e182]: Abdullah Al Mamun
              - listitem [ref=e184]:
                - button "Open Abdullah Shahriar's card" [ref=e186] [cursor=pointer]:
                  - generic [ref=e187]: Abdullah Shahriar
              - listitem [ref=e194]:
                - button "Open Abraar Mahmud Chowdhury's card" [ref=e196] [cursor=pointer]:
                  - generic [ref=e197]: Abraar Mahmud Chowdhury
              - listitem [ref=e204]:
                - button "Open Ahmed Muksit Raiyaan's card" [ref=e206] [cursor=pointer]:
                  - generic [ref=e207]: Ahmed Muksit Raiyaan
              - listitem [ref=e214]:
                - button "Open Alamin Rabbi's card" [ref=e216] [cursor=pointer]:
                  - generic [ref=e217]: Alamin Rabbi
              - listitem [ref=e224]:
                - button "Open Amlan Chakraborty's card" [ref=e226] [cursor=pointer]:
                  - generic [ref=e227]: Amlan Chakraborty
              - listitem [ref=e234]:
                - button "Open Forhad Hossain's card" [ref=e236] [cursor=pointer]:
                  - generic [ref=e237]: Forhad Hossain
              - listitem [ref=e244]:
                - button "Open Ihsas Bin Jahangir's card" [ref=e246] [cursor=pointer]:
                  - generic [ref=e247]: Ihsas Bin Jahangir
              - listitem [ref=e254]:
                - button "Open Jawad Al Hamid's card" [ref=e256] [cursor=pointer]:
                  - generic [ref=e257]: Jawad Al Hamid
              - listitem [ref=e264]:
                - button "Open Kazi Tanveer Swapno's card" [ref=e266] [cursor=pointer]:
                  - generic [ref=e267]: Kazi Tanveer Swapno
              - listitem [ref=e274]:
                - button "Open Mahfuza Anika's card" [ref=e276] [cursor=pointer]:
                  - generic [ref=e277]: Mahfuza Anika
              - listitem [ref=e284]:
                - button "Open Md. Ashraful Hakim's card" [ref=e286] [cursor=pointer]:
                  - generic [ref=e287]: Md. Ashraful Hakim
              - listitem [ref=e294]:
                - button "Open Md. Shamiul Islam Sagor's card" [ref=e296] [cursor=pointer]:
                  - generic [ref=e297]: Md. Shamiul Islam Sagor
              - listitem [ref=e304]:
                - button "Open Mehrab Mathin's card" [ref=e306] [cursor=pointer]:
                  - generic [ref=e307]: Mehrab Mathin
              - listitem [ref=e314]:
                - button "Open Mohammed Hasib's card" [ref=e316] [cursor=pointer]:
                  - generic [ref=e317]: Mohammed Hasib
              - listitem [ref=e324]:
                - button "Open Nabila Sal Sabil Ananna's card" [ref=e326] [cursor=pointer]:
                  - generic [ref=e327]: Nabila Sal Sabil Ananna
              - listitem [ref=e334]:
                - button "Open Rafsan Alam Chowdhury's card" [ref=e336] [cursor=pointer]:
                  - generic [ref=e337]: Rafsan Alam Chowdhury
              - listitem [ref=e344]:
                - button "Open Redwanul Islam Rafsan's card" [ref=e346] [cursor=pointer]:
                  - generic [ref=e347]: Redwanul Islam Rafsan
              - listitem [ref=e354]:
                - button "Open Reetom Roy's card" [ref=e356] [cursor=pointer]:
                  - generic [ref=e357]: Reetom Roy
              - listitem [ref=e364]:
                - button "Open Sadman Islam's card" [ref=e366] [cursor=pointer]:
                  - generic [ref=e367]:
                    - generic "Cricket" [ref=e372]: Plays Cricket and Table Tennis
                    - generic [ref=e378]: Sadman Islam
              - listitem [ref=e380]:
                - button "Open Sha Mohammad Abdul Aziz's card" [ref=e382] [cursor=pointer]:
                  - generic [ref=e383]: Sha Mohammad Abdul Aziz
              - listitem [ref=e390]:
                - button "Open Shah Mohammed Abu Nacer's card" [ref=e392] [cursor=pointer]:
                  - generic [ref=e393]: Shah Mohammed Abu Nacer
              - listitem [ref=e400]:
                - button "Open Urmi Humeyra Sanjana's card" [ref=e402] [cursor=pointer]:
                  - generic [ref=e403]: Urmi Humeyra Sanjana
              - listitem [ref=e410]:
                - button "Open Zawadul Kabir's card" [ref=e412] [cursor=pointer]:
                  - generic [ref=e413]: Zawadul Kabir
          - region "General Members" [ref=e420]:
            - generic [ref=e421]:
              - heading "General Members" [level=2] [ref=e422]
              - paragraph [ref=e423]: The squad that makes it happen.
            - list [ref=e425]:
              - listitem [ref=e426]:
                - button "Open Abid Hasan Bhuiyan's card" [ref=e428] [cursor=pointer]:
                  - generic [ref=e429]: Abid Hasan Bhuiyan
              - listitem [ref=e436]:
                - button "Open Abrar Ibn Helal's card" [ref=e438] [cursor=pointer]:
                  - generic [ref=e439]: Abrar Ibn Helal
              - listitem [ref=e446]:
                - button "Open Abu Turab Siddiquee's card" [ref=e448] [cursor=pointer]:
                  - generic [ref=e449]: Abu Turab Siddiquee
              - listitem [ref=e456]:
                - button "Open Afif Abdullah's card" [ref=e458] [cursor=pointer]:
                  - generic [ref=e459]: Afif Abdullah
              - listitem [ref=e466]:
                - button "Open Anika Afrin Zian's card" [ref=e468] [cursor=pointer]:
                  - generic [ref=e469]: Anika Afrin Zian
              - listitem [ref=e476]:
                - button "Open Arnob Barman's card" [ref=e478] [cursor=pointer]:
                  - generic [ref=e479]: Arnob Barman
              - listitem [ref=e486]:
                - button "Open Asaduzzaman Soad's card" [ref=e488] [cursor=pointer]:
                  - generic [ref=e489]: Asaduzzaman Soad
              - listitem [ref=e496]:
                - button "Open Asraf Ahammed Abir's card" [ref=e498] [cursor=pointer]:
                  - generic [ref=e499]: Asraf Ahammed Abir
              - listitem [ref=e506]:
                - button "Open Atik Shahria Seam's card" [ref=e508] [cursor=pointer]:
                  - generic [ref=e509]: Atik Shahria Seam
              - listitem [ref=e516]:
                - button "Open Faijaha Islam's card" [ref=e518] [cursor=pointer]:
                  - generic [ref=e519]: Faijaha Islam
              - listitem [ref=e526]:
                - button "Open Faiza Sultana's card" [ref=e528] [cursor=pointer]:
                  - generic [ref=e529]: Faiza Sultana
              - listitem [ref=e536]:
                - button "Open Fatin Mostofa's card" [ref=e538] [cursor=pointer]:
                  - generic [ref=e539]: Fatin Mostofa
              - listitem [ref=e546]:
                - button "Open Humaira (Ana)'s card" [ref=e548] [cursor=pointer]:
                  - generic [ref=e549]: Humaira (Ana)
              - listitem [ref=e556]:
                - button "Open Ishmam Shahriar Joy's card" [ref=e558] [cursor=pointer]:
                  - generic [ref=e559]: Ishmam Shahriar Joy
              - listitem [ref=e566]:
                - button "Open Istiak A. Jihad's card" [ref=e568] [cursor=pointer]:
                  - generic [ref=e569]: Istiak A. Jihad
              - listitem [ref=e576]:
                - button "Open Khaled Hasan Omar Sanjid's card" [ref=e578] [cursor=pointer]:
                  - generic [ref=e579]: Khaled Hasan Omar Sanjid
              - listitem [ref=e586]:
                - button "Open Maisha Malia's card" [ref=e588] [cursor=pointer]:
                  - generic [ref=e589]: Maisha Malia
              - listitem [ref=e596]:
                - button "Open Md. Abdullah Ar Rafi Roudro's card" [ref=e598] [cursor=pointer]:
                  - generic [ref=e599]: Md. Abdullah Ar Rafi Roudro
              - listitem [ref=e606]:
                - button "Open Md. Abudharr Ghifary's card" [ref=e608] [cursor=pointer]:
                  - generic [ref=e609]: Md. Abudharr Ghifary
              - listitem [ref=e616]:
                - button "Open Md. Al Sharia Soumo's card" [ref=e618] [cursor=pointer]:
                  - generic [ref=e619]: Md. Al Sharia Soumo
              - listitem [ref=e626]:
                - button "Open Md. Asaduzzaman Asha's card" [ref=e628] [cursor=pointer]:
                  - generic [ref=e629]: Md. Asaduzzaman Asha
              - listitem [ref=e636]:
                - button "Open Md. Ashiq Rahman's card" [ref=e638] [cursor=pointer]:
                  - generic [ref=e639]: Md. Ashiq Rahman
              - listitem [ref=e646]:
                - button "Open Md. Farhan Masud's card" [ref=e648] [cursor=pointer]:
                  - generic [ref=e649]: Md. Farhan Masud
              - listitem [ref=e656]:
                - button "Open Md. Mahibul Hossain Adib's card" [ref=e658] [cursor=pointer]:
                  - generic [ref=e659]: Md. Mahibul Hossain Adib
              - listitem [ref=e666]:
                - button "Open Md. Mahmudul Hasan Sabit's card" [ref=e668] [cursor=pointer]:
                  - generic [ref=e669]: Md. Mahmudul Hasan Sabit
              - listitem [ref=e676]:
                - button "Open Md. Najmul Hasan Shawon's card" [ref=e678] [cursor=pointer]:
                  - generic [ref=e679]: Md. Najmul Hasan Shawon
              - listitem [ref=e686]:
                - button "Open Md. Nowshad Islam's card" [ref=e688] [cursor=pointer]:
                  - generic [ref=e689]: Md. Nowshad Islam
              - listitem [ref=e696]:
                - button "Open Md. Sazid Ahmed's card" [ref=e698] [cursor=pointer]:
                  - generic [ref=e699]: Md. Sazid Ahmed
              - listitem [ref=e706]:
                - button "Open Md. Shahariar Ahamed Tanim's card" [ref=e708] [cursor=pointer]:
                  - generic [ref=e709]:
                    - generic "Volleyball" [ref=e714]: Plays Volleyball
                    - generic [ref=e723]: Md. Shahariar Ahamed Tanim
              - listitem [ref=e725]:
                - button "Open Mir Shajid Hossain's card" [ref=e727] [cursor=pointer]:
                  - generic [ref=e728]:
                    - generic "Football" [ref=e733]: Plays Football and Volleyball
                    - generic [ref=e739]: Mir Shajid Hossain
              - listitem [ref=e741]:
                - button "Open Mishon Siddique's card" [ref=e743] [cursor=pointer]:
                  - generic [ref=e744]: Mishon Siddique
              - listitem [ref=e751]:
                - button "Open Mohammad Redoun's card" [ref=e753] [cursor=pointer]:
                  - generic [ref=e754]: Mohammad Redoun
              - listitem [ref=e761]:
                - button "Open Mohammad Tahsin Montasir's card" [ref=e763] [cursor=pointer]:
                  - generic [ref=e764]: Mohammad Tahsin Montasir
              - listitem [ref=e771]:
                - button "Open Muhammed Sadman Wafi's card" [ref=e773] [cursor=pointer]:
                  - generic [ref=e774]: Muhammed Sadman Wafi
              - listitem [ref=e781]:
                - button "Open Muhtasin Osman Safin's card" [ref=e783] [cursor=pointer]:
                  - generic [ref=e784]: Muhtasin Osman Safin
              - listitem [ref=e791]:
                - button "Open Munjurul Ahsan's card" [ref=e793] [cursor=pointer]:
                  - generic [ref=e794]:
                    - generic "Football" [ref=e799]: Plays Football
                    - generic [ref=e805]: Munjurul Ahsan
              - listitem [ref=e807]:
                - button "Open Muntamir Mahim's card" [ref=e809] [cursor=pointer]:
                  - generic [ref=e810]: Muntamir Mahim
              - listitem [ref=e817]:
                - button "Open Musfiqur Rahman Emon's card" [ref=e819] [cursor=pointer]:
                  - generic [ref=e820]: Musfiqur Rahman Emon
              - listitem [ref=e827]:
                - button "Open N M Atik Rashed Khan's card" [ref=e829] [cursor=pointer]:
                  - generic [ref=e830]: N M Atik Rashed Khan
              - listitem [ref=e837]:
                - button "Open Nusaiba Nowal Tanha's card" [ref=e839] [cursor=pointer]:
                  - generic [ref=e840]: Nusaiba Nowal Tanha
              - listitem [ref=e847]:
                - button "Open Omar Faruque Sifat's card" [ref=e849] [cursor=pointer]:
                  - generic [ref=e850]: Omar Faruque Sifat
              - listitem [ref=e857]:
                - button "Open Qazi Faiyaad Ayman's card" [ref=e859] [cursor=pointer]:
                  - generic [ref=e860]: Qazi Faiyaad Ayman
              - listitem [ref=e867]:
                - button "Open Rahmatul Hamim's card" [ref=e869] [cursor=pointer]:
                  - generic [ref=e870]: Rahmatul Hamim
              - listitem [ref=e877]:
                - button "Open Robet Tanjim's card" [ref=e879] [cursor=pointer]:
                  - generic [ref=e880]: Robet Tanjim
              - listitem [ref=e887]:
                - button "Open Rufaida Binty Kabir's card" [ref=e889] [cursor=pointer]:
                  - generic [ref=e890]: Rufaida Binty Kabir
              - listitem [ref=e897]:
                - button "Open S M Nayeem Al Rafi's card" [ref=e899] [cursor=pointer]:
                  - generic [ref=e900]: S M Nayeem Al Rafi
              - listitem [ref=e907]:
                - button "Open Saddam Hossain's card" [ref=e909] [cursor=pointer]:
                  - generic [ref=e910]: Saddam Hossain
              - listitem [ref=e917]:
                - button "Open Sadman Rahman Zidan's card" [ref=e919] [cursor=pointer]:
                  - generic [ref=e920]: Sadman Rahman Zidan
              - listitem [ref=e927]:
                - button "Open Saidul Islam Jayed's card" [ref=e929] [cursor=pointer]:
                  - generic [ref=e930]: Saidul Islam Jayed
              - listitem [ref=e937]:
                - button "Open Sakib Ahammad's card" [ref=e939] [cursor=pointer]:
                  - generic [ref=e940]: Sakib Ahammad
              - listitem [ref=e947]:
                - button "Open Samira Rahaman's card" [ref=e949] [cursor=pointer]:
                  - generic [ref=e950]: Samira Rahaman
              - listitem [ref=e957]:
                - button "Open Sanjida Afrin Kontho's card" [ref=e959] [cursor=pointer]:
                  - generic [ref=e960]: Sanjida Afrin Kontho
              - listitem [ref=e967]:
                - button "Open Shafkat Hossain's card" [ref=e969] [cursor=pointer]:
                  - generic [ref=e970]: Shafkat Hossain
              - listitem [ref=e977]:
                - button "Open Shahjalal Sizan's card" [ref=e979] [cursor=pointer]:
                  - generic [ref=e980]:
                    - generic "Football" [ref=e985]: Plays Football
                    - generic [ref=e991]: Shahjalal Sizan
              - listitem [ref=e993]:
                - button "Open Sheikh Ahnaf Rahman's card" [ref=e995] [cursor=pointer]:
                  - generic [ref=e996]: Sheikh Ahnaf Rahman
              - listitem [ref=e1003]:
                - button "Open Sifat Ullah Saikat's card" [ref=e1005] [cursor=pointer]:
                  - generic [ref=e1006]: Sifat Ullah Saikat
              - listitem [ref=e1013]:
                - button "Open Sohanur Rahman Sohan's card" [ref=e1015] [cursor=pointer]:
                  - generic [ref=e1016]: Sohanur Rahman Sohan
              - listitem [ref=e1023]:
                - button "Open Tahsin Rahman's card" [ref=e1025] [cursor=pointer]:
                  - generic [ref=e1026]: Tahsin Rahman
              - listitem [ref=e1033]:
                - button "Open Talha Khalil Joy's card" [ref=e1035] [cursor=pointer]:
                  - generic [ref=e1036]: Talha Khalil Joy
              - listitem [ref=e1043]:
                - button "Open Tasnim Hassan Taj Khan's card" [ref=e1045] [cursor=pointer]:
                  - generic [ref=e1046]: Tasnim Hassan Taj Khan
        - region "Want your own card?" [ref=e1053]:
          - generic [ref=e1054]:
            - generic [ref=e1055]: Your photo here
            - generic [ref=e1062]:
              - heading "Want your own card?" [level=2] [ref=e1063]
              - paragraph [ref=e1064]: Panel elections are held every year. Ask the panel how nominations work.
              - generic [ref=e1065]:
                - link "Ask the panel" [ref=e1067] [cursor=pointer]:
                  - /url: /contact?topic=other&to=Panel
                - link "See past panels" [ref=e1070] [cursor=pointer]:
                  - /url: /alumni
    - contentinfo [ref=e1073]:
      - generic [ref=e1074]:
        - link [ref=e1075] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e1077]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e1078]:
          - list [ref=e1079]:
            - listitem [ref=e1080]:
              - link "Events" [ref=e1081] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e1082]:
              - link "Teams" [ref=e1083] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e1084]:
              - link "Achievements" [ref=e1085] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e1086]:
              - link "Members" [ref=e1087] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e1088]:
              - link "Alumni" [ref=e1089] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e1090]:
              - link "Blog" [ref=e1091] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e1092]:
              - link "About" [ref=e1093] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e1094]:
              - link "Contact" [ref=e1095] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e1096]:
        - paragraph [ref=e1097]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e1099] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e1100]
  - button "Interface sounds" [ref=e1101] [cursor=pointer]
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