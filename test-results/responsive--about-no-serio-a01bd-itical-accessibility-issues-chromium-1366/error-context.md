# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /about >> no serious or critical accessibility issues
- Location: qa\e2e\responsive.spec.ts:101:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (8)",
+   "listitem: <li> elements must be contained in a <ul> or <ol> (90)",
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
        - region "Played since 1995. Still Playing." [ref=e79]:
          - generic [ref=e80]:
            - figure "Cricket · women's squad" [ref=e81]
            - figure "Cricket · men's squad" [ref=e84]
            - figure "Football · women's squad" [ref=e87]
            - figure "Football · men's squad" [ref=e90]
            - figure "Table Tennis · women's squad" [ref=e93]
            - figure "Table Tennis · men's squad" [ref=e96]
            - figure "Volleyball · women's squad" [ref=e99]
            - figure "Volleyball · men's squad" [ref=e102]
            - figure "Badminton · NSUSC Shuttle Masters 2026" [ref=e105]
          - generic:
            - heading "Played since 1995. Still Playing." [level=1]:
              - generic: Played since 1995.
              - generic: Still
              - generic: Playing.
            - paragraph: We’re North South University’s student-run sports club. We play, compete and organise sport on campus, and we wear NSU’s colours in every inter-university tournament.
          - link "Scroll to the scoreboard" [ref=e108] [cursor=pointer]:
            - /url: "#scoreboard"
            - generic [ref=e113]: Scroll
        - region "The club in numbers" [ref=e114]:
          - generic [ref=e115]:
            - generic [ref=e117]:
              - generic [ref=e118]: 31 Seasons. Playing since 1995.
              - generic [ref=e120]:
                - generic [ref=e121]: "3"
                - generic [ref=e123]: "1"
              - generic [aria-hidden] [ref=e125]: Seasons
              - generic [aria-hidden] [ref=e126]: Playing since 1995.
            - generic [ref=e128]:
              - generic [ref=e129]: 10 Squads. Men's and women's badminton, cricket, football, table tennis and volleyball.
              - generic [ref=e131]:
                - generic [ref=e132]: "1"
                - generic [ref=e134]: "0"
              - generic [aria-hidden] [ref=e136]: Squads
              - generic [aria-hidden] [ref=e137]: Men's and women's badminton, cricket, football, table tennis and volleyball.
            - generic [ref=e139]:
              - generic [ref=e140]: 90 Panel members. Panel 2025-26, including the faculty advisor.
              - generic [ref=e142]:
                - generic [ref=e143]: "9"
                - generic [ref=e145]: "0"
              - generic [aria-hidden] [ref=e147]: Panel members
              - generic [aria-hidden] [ref=e148]: Panel 2025-26, including the faculty advisor.
            - generic [ref=e150]:
              - generic [ref=e151]: 26 Events on record. From 2012 to 2026, on the events page.
              - generic [ref=e153]:
                - generic [ref=e154]: "2"
                - generic [ref=e156]: "6"
              - generic [aria-hidden] [ref=e158]: Events on record
              - generic [aria-hidden] [ref=e159]: From 2012 to 2026, on the events page.
        - region "The seasons" [ref=e160]:
          - generic [ref=e161]:
            - heading "The seasons" [level=2] [ref=e162]
            - paragraph [ref=e163]: "1995 to 2026: moments from the club’s record."
          - list [ref=e165]:
            - listitem [ref=e167]:
              - 'button "1995: The club is founded. Open the story" [ref=e169] [cursor=pointer]':
                - generic [ref=e170]: "1995"
                - generic [ref=e171]: The club is founded
                - generic [ref=e172]:
                  - text: NSU Games & Sports Club starts at North South University. Founded by
                  - generic [ref=e173]: "[founding students]"
                  - text: .
            - listitem [ref=e177]:
              - 'button "1997: Batch ''96 hat-trick. Open the story" [ref=e179] [cursor=pointer]':
                - generic [ref=e180]: "1997"
                - generic [ref=e181]: Batch '96 hat-trick
                - generic [ref=e182]: Batch '96 win the Intra NSU Football Tournament for a third straight time.
            - listitem [ref=e186]:
              - 'button "2012: The first events on record. Open the story" [ref=e188] [cursor=pointer]':
                - generic [ref=e189]: "2012"
                - generic [ref=e190]: The first events on record
                - generic [ref=e191]: Club Carnival 2012 and intra-NSU cricket, football and table tennis tournaments.
            - listitem [ref=e195]:
              - 'button "2013: ULAB Fair Play Cup champions. Open the story" [ref=e197] [cursor=pointer]':
                - generic [ref=e198]: "2013"
                - generic [ref=e199]: ULAB Fair Play Cup champions
                - generic [ref=e200]: NSU win the 6th ULAB Fair Play Cup, an inter-private university cricket tournament.
            - listitem [ref=e204]:
              - 'button "2022: On the national stage. Open the story" [ref=e206] [cursor=pointer]':
                - generic [ref=e207]: "2022"
                - generic [ref=e208]: On the national stage
                - generic [ref=e209]: NSU's multi-sport contingent competes at the Bangabandhu Inter University Sports Championship.
            - listitem [ref=e213]:
              - 'button "2023: Hosting the Sports Carnival. Open the story" [ref=e215] [cursor=pointer]':
                - generic [ref=e216]: "2023"
                - generic [ref=e217]: Hosting the Sports Carnival
                - generic [ref=e218]: NSU hosts the Inter University Sports Carnival Season 2, with athletes from over 70 universities.
            - listitem [ref=e222]:
              - 'button "2026: Champion & Best Player. Open the story" [ref=e224] [cursor=pointer]':
                - generic [ref=e225]: "2026"
                - generic [ref=e226]: Champion & Best Player
                - generic [ref=e227]: Kazi Ibrahim Ahamed Mridul is Champion & Best Player of Futsal League Bangladesh.
            - listitem [ref=e231]:
              - 'button "2026: Chess & Carrom, Season 2. Open the story" [ref=e233] [cursor=pointer]':
                - generic [ref=e234]: "2026"
                - generic [ref=e235]: Chess & Carrom, Season 2
                - generic [ref=e236]: Chess & Carrom returns for a second season at NSU Main Plaza.
        - region "What we stand for" [ref=e241]:
          - heading "What we stand for" [level=2] [ref=e242]
          - list [ref=e243]:
            - listitem [ref=e244]:
              - heading "Everyone gets a game." [level=3] [ref=e245]:
                - text: Everyone gets a game.
                - generic [aria-hidden] [ref=e246]: Everyone gets a game.
              - paragraph [ref=e248]: Beginners welcome; trials are open to all NSU students.
            - listitem [ref=e250]:
              - heading "We play fair, we play hard." [level=3] [ref=e251]:
                - text: We play fair, we play hard.
                - generic [aria-hidden] [ref=e252]: We play fair, we play hard.
              - paragraph [ref=e254]:
                - generic [ref=e255]: "[one real example of sportsmanship]"
            - listitem [ref=e257]:
              - heading "We wear NSU's name." [level=3] [ref=e258]:
                - text: We wear NSU's name.
                - generic [aria-hidden] [ref=e259]: We wear NSU's name.
              - paragraph [ref=e261]: We represent the university in inter-university and national tournaments.
        - region "The Panel 2025–26" [ref=e264]:
          - generic [ref=e265]:
            - generic [ref=e266]:
              - heading "The Panel 2025–26" [level=2] [ref=e267]
              - paragraph [ref=e268]: 89 students and a faculty advisor run this club.
            - generic [ref=e269]:
              - link "Meet all members" [ref=e270] [cursor=pointer]:
                - /url: /members
              - link "Our alumni" [ref=e273] [cursor=pointer]:
                - /url: /alumni
          - generic [ref=e276]:
            - article [ref=e277]:
              - img "Md Sayedul Karim Sikder" [ref=e279]
              - generic [ref=e280]:
                - generic [ref=e281]:
                  - heading "Md Sayedul Karim Sikder" [level=3] [ref=e282]
                  - paragraph [ref=e283]: President
                - generic [ref=e284]:
                  - link "Email Md Sayedul Karim Sikder" [ref=e285] [cursor=pointer]:
                    - /url: mailto:sayed2898@gmail.com
                  - link "Md Sayedul Karim Sikder on LinkedIn" [ref=e289] [cursor=pointer]:
                    - /url: https://www.linkedin.com/in/sayedul-karim-76688b269?fbclid=IwY2xjawT3ogBwZG9mBWV4dG4DYWVtAjEwAGJyaWQRMWt2ZTZnWVV3Q0pXVmZoSWNzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEeIqFR8EQpK9gO1Myl7srZq-fB6jtyq308zapi9oc-Zzs276ykNZnBgnmvCsI_aem_guB1eFnorg0NEvJF2sxj8w
                  - link "Md Sayedul Karim Sikder on Facebook" [ref=e294] [cursor=pointer]:
                    - /url: https://www.facebook.com/sayedul.karim.9
            - article [ref=e297]:
              - img "Eraj Chowdhury" [ref=e299]
              - generic [ref=e300]:
                - generic [ref=e301]:
                  - heading "Eraj Chowdhury" [level=3] [ref=e302]
                  - paragraph [ref=e303]: General Secretary & Acting Treasurer
                - generic [ref=e304]:
                  - link "Email Eraj Chowdhury" [ref=e305] [cursor=pointer]:
                    - /url: mailto:erajchowdhury@gmail.com
                  - link "Eraj Chowdhury on LinkedIn" [ref=e309] [cursor=pointer]:
                    - /url: https://www.linkedin.com/in/erajchowdhury
                  - link "Eraj Chowdhury on Facebook" [ref=e314] [cursor=pointer]:
                    - /url: https://www.facebook.com/eraj.chowdhury
            - article [ref=e317]:
              - img "Md. Rakibul Islam Shanto" [ref=e319]
              - generic [ref=e320]:
                - generic [ref=e321]:
                  - heading "Md. Rakibul Islam Shanto" [level=3] [ref=e322]
                  - paragraph [ref=e323]: Joint-Secretary
                - generic [ref=e324]:
                  - link "Email Md. Rakibul Islam Shanto" [ref=e325] [cursor=pointer]:
                    - /url: mailto:rakibul.shanto01@northsouth.edu
                  - link "Md. Rakibul Islam Shanto on Facebook" [ref=e329] [cursor=pointer]:
                    - /url: https://www.facebook.com/md.rakibul.islam.shanto.977445
            - article [ref=e332]:
              - img "Shimanto Majumder" [ref=e334]
              - generic [ref=e335]:
                - generic [ref=e336]:
                  - heading "Shimanto Majumder" [level=3] [ref=e337]
                  - paragraph [ref=e338]: Joint-Secretary
                - generic [ref=e339]:
                  - link "Email Shimanto Majumder" [ref=e340] [cursor=pointer]:
                    - /url: mailto:sourav.mazumder@northsouth.edu
                  - link "Shimanto Majumder on Facebook" [ref=e344] [cursor=pointer]:
                    - /url: https://www.facebook.com/shimanto.majumder.3
          - tablist "Filter the panel" [ref=e347]:
            - tab "All" [selected] [ref=e348] [cursor=pointer]
            - tab "Executive" [ref=e350] [cursor=pointer]
            - tab "Sub-executive" [ref=e351] [cursor=pointer]
            - tab "General members" [ref=e352] [cursor=pointer]
            - tab "Faculty advisor" [ref=e353] [cursor=pointer]
          - tabpanel [ref=e354]:
            - listitem [ref=e355]:
              - button "Md Sayedul Karim Sikder, President" [ref=e356] [cursor=pointer]
            - listitem [ref=e357]:
              - button "Eraj Chowdhury, General Secretary & Acting Treasurer" [ref=e358] [cursor=pointer]
            - listitem [ref=e359]:
              - button "Md. Rakibul Islam Shanto, Joint-Secretary" [ref=e360] [cursor=pointer]
            - listitem [ref=e361]:
              - button "Shimanto Majumder, Joint-Secretary" [ref=e362] [cursor=pointer]
            - listitem [ref=e363]:
              - button "Mr. Hasan A Mamun, Faculty Advisor" [ref=e364] [cursor=pointer]
            - listitem [ref=e365]:
              - button "Abdul Quium Anas Evan, Sub-Executive" [ref=e366] [cursor=pointer]
            - listitem [ref=e367]:
              - button "Abdullah Al Mamun, Sub-Executive" [ref=e368] [cursor=pointer]
            - listitem [ref=e369]:
              - button "Abdullah Shahriar, Sub-Executive" [ref=e370] [cursor=pointer]
            - listitem [ref=e371]:
              - button "Abraar Mahmud Chowdhury, Sub-Executive" [ref=e372] [cursor=pointer]
            - listitem [ref=e373]:
              - button "Ahmed Muksit Raiyaan, Sub-Executive" [ref=e374] [cursor=pointer]
            - listitem [ref=e375]:
              - button "Alamin Rabbi, Sub-Executive" [ref=e376] [cursor=pointer]
            - listitem [ref=e377]:
              - button "Amlan Chakraborty, Sub-Executive" [ref=e378] [cursor=pointer]
            - listitem [ref=e379]:
              - button "Forhad Hossain, Sub-Executive" [ref=e380] [cursor=pointer]
            - listitem [ref=e381]:
              - button "Ihsas Bin Jahangir, Sub-Executive" [ref=e382] [cursor=pointer]
            - listitem [ref=e383]:
              - button "Jawad Al Hamid, Sub-Executive" [ref=e384] [cursor=pointer]
            - listitem [ref=e385]:
              - button "Kazi Tanveer Swapno, Sub-Executive" [ref=e386] [cursor=pointer]
            - listitem [ref=e387]:
              - button "Mahfuza anika, Sub-Executive" [ref=e388] [cursor=pointer]
            - listitem [ref=e389]:
              - button "Md. Ashraful Hakim, Sub-Executive" [ref=e390] [cursor=pointer]
            - listitem [ref=e391]:
              - button "Md.Shamiul Islam Sagor, Sub-Executive" [ref=e392] [cursor=pointer]
            - listitem [ref=e393]:
              - button "Mehrab Mathin, Sub-Executive" [ref=e394] [cursor=pointer]
            - listitem [ref=e395]:
              - button "Mohammed Hasib, Sub-Executive" [ref=e396] [cursor=pointer]
            - listitem [ref=e397]:
              - button "Nabila Sal Sabil Ananna, Sub-Executive" [ref=e398] [cursor=pointer]
            - listitem [ref=e399]:
              - button "Rafsan Alam Chowdhury, Sub-Executive" [ref=e400] [cursor=pointer]
            - listitem [ref=e401]:
              - button "Redwanul Islam Rafsan, Sub-Executive" [ref=e402] [cursor=pointer]
            - listitem [ref=e403]:
              - button "Reetom Roy, Sub-Executive" [ref=e404] [cursor=pointer]
            - listitem [ref=e405]:
              - button "Sadman Islam, Sub-Executive" [ref=e406] [cursor=pointer]
            - listitem [ref=e407]:
              - button "Sha Mohammad Abdul Aziz, Sub-Executive" [ref=e408] [cursor=pointer]
            - listitem [ref=e409]:
              - button "Shah Mohammed Abu Nacer, Sub-Executive" [ref=e410] [cursor=pointer]
            - listitem [ref=e411]:
              - button "Urmi Humeyra Sanjana, Sub-Executive" [ref=e412] [cursor=pointer]
            - listitem [ref=e413]:
              - button "Zawadul Kabir, Sub-Executive" [ref=e414] [cursor=pointer]
            - listitem [ref=e415]:
              - button "Abid Hasan Bhuiyan, General Member" [ref=e416] [cursor=pointer]
            - listitem [ref=e417]:
              - button "Abrar Ibn Helal, General Member" [ref=e418] [cursor=pointer]
            - listitem [ref=e419]:
              - button "Abu Turab Siddiquee, General Member" [ref=e420] [cursor=pointer]
            - listitem [ref=e421]:
              - button "Afif Abdullah, General Member" [ref=e422] [cursor=pointer]
            - listitem [ref=e423]:
              - button "Anika Afrin Zian, General Member" [ref=e424] [cursor=pointer]
            - listitem [ref=e425]:
              - button "Asaduzzaman Soad, General Member" [ref=e426] [cursor=pointer]
            - listitem [ref=e427]:
              - button "Asraf Ahammed Abir, General Member" [ref=e428] [cursor=pointer]
            - listitem [ref=e429]:
              - button "Atik Shahria Seam, General Member" [ref=e430] [cursor=pointer]
            - listitem [ref=e431]:
              - button "Faijaha Islam, General Member" [ref=e432] [cursor=pointer]
            - listitem [ref=e433]:
              - button "Faiza Sultana, General Member" [ref=e434] [cursor=pointer]
            - listitem [ref=e435]:
              - button "Fatin Mostofa, General Member" [ref=e436] [cursor=pointer]
            - listitem [ref=e437]:
              - button "Humaira (Ana), General Member" [ref=e438] [cursor=pointer]
            - listitem [ref=e439]:
              - button "Ishmam Shahriar Joy, General Member" [ref=e440] [cursor=pointer]
            - listitem [ref=e441]:
              - button "Istiak A.Jihad, General Member" [ref=e442] [cursor=pointer]
            - listitem [ref=e443]:
              - button "Khaled Hasan Omar Sanjid, General Member" [ref=e444] [cursor=pointer]
            - listitem [ref=e445]:
              - button "Maisha Malia, General Member" [ref=e446] [cursor=pointer]
            - listitem [ref=e447]:
              - button "MD Abdullah Ar Rafi Roudro, General Member" [ref=e448] [cursor=pointer]
            - listitem [ref=e449]:
              - button "Md Ashiq Rahman, General Member" [ref=e450] [cursor=pointer]
            - listitem [ref=e451]:
              - button "MD Najmul Hasan Shawon, General Member" [ref=e452] [cursor=pointer]
            - listitem [ref=e453]:
              - button "Md Nowshad Islam, General Member" [ref=e454] [cursor=pointer]
            - listitem [ref=e455]:
              - button "Md Sazid Ahmed, General Member" [ref=e456] [cursor=pointer]
            - listitem [ref=e457]:
              - button "MD Shahariar Ahamed Tanim, General Member" [ref=e458] [cursor=pointer]
            - listitem [ref=e459]:
              - button "Md. Al Sharia Soumo, General Member" [ref=e460] [cursor=pointer]
            - listitem [ref=e461]:
              - button "Md. Asaduzzaman Asha, General Member" [ref=e462] [cursor=pointer]
            - listitem [ref=e463]:
              - button "Md. Farhan Masud, General Member" [ref=e464] [cursor=pointer]
            - listitem [ref=e465]:
              - button "MD. Mahmudul Hasan Sabit, General Member" [ref=e466] [cursor=pointer]
            - listitem [ref=e467]:
              - button "Md.Abudharr Ghifary, General Member" [ref=e468] [cursor=pointer]
            - listitem [ref=e469]:
              - button "Md.Mahibul Hossain Adib, General Member" [ref=e470] [cursor=pointer]
            - listitem [ref=e471]:
              - button "Mir Shajid Hossain, General Member" [ref=e472] [cursor=pointer]
            - listitem [ref=e473]:
              - button "Mishon Siddique, General Member" [ref=e474] [cursor=pointer]
            - listitem [ref=e475]:
              - button "Mohammad Redoun, General Member" [ref=e476] [cursor=pointer]
            - listitem [ref=e477]:
              - button "Mohammad Tahsin Montasir, General Member" [ref=e478] [cursor=pointer]
            - listitem [ref=e479]:
              - button "Muhammed Sadman Wafi, General Member" [ref=e480] [cursor=pointer]
            - listitem [ref=e481]:
              - button "Muhtasin Osman Safin, General Member" [ref=e482] [cursor=pointer]
            - listitem [ref=e483]:
              - button "Munjurul Ahsan, General Member" [ref=e484] [cursor=pointer]
            - listitem [ref=e485]:
              - button "Muntamir Mahim, General Member" [ref=e486] [cursor=pointer]
            - listitem [ref=e487]:
              - button "Musfiqur Rahman Emon, General Member" [ref=e488] [cursor=pointer]
            - listitem [ref=e489]:
              - button "N M Atik Rashed khan, General Member" [ref=e490] [cursor=pointer]
            - listitem [ref=e491]:
              - button "Nusaiba Nowal Tanha, General Member" [ref=e492] [cursor=pointer]
            - listitem [ref=e493]:
              - button "Omar Faruque Sifat, General Member" [ref=e494] [cursor=pointer]
            - listitem [ref=e495]:
              - button "Qazi Faiyaad Ayman, General Member" [ref=e496] [cursor=pointer]
            - listitem [ref=e497]:
              - button "Rahmatul Hamim, General Member" [ref=e498] [cursor=pointer]
            - listitem [ref=e499]:
              - button "Robet Tanjim, General Member" [ref=e500] [cursor=pointer]
            - listitem [ref=e501]:
              - button "Rufaida Binty Kabir, General Member" [ref=e502] [cursor=pointer]
            - listitem [ref=e503]:
              - button "S M Nayeem Al Rafi, General Member" [ref=e504] [cursor=pointer]
            - listitem [ref=e505]:
              - button "Saddam Hossain, General Member" [ref=e506] [cursor=pointer]
            - listitem [ref=e507]:
              - button "Sadman Rahman Zidan, General Member" [ref=e508] [cursor=pointer]
            - listitem [ref=e509]:
              - button "Saidul Islam Jayed, General Member" [ref=e510] [cursor=pointer]
            - listitem [ref=e511]:
              - button "Sakib Ahammad, General Member" [ref=e512] [cursor=pointer]
            - listitem [ref=e513]:
              - button "Samira Rahaman, General Member" [ref=e514] [cursor=pointer]
            - listitem [ref=e515]:
              - button "Sanjida Afrin Kontho, General Member" [ref=e516] [cursor=pointer]
            - listitem [ref=e517]:
              - button "Shafkat Hossain, General Member" [ref=e518] [cursor=pointer]
            - listitem [ref=e519]:
              - button "Shahjalal sizan, General Member" [ref=e520] [cursor=pointer]
            - listitem [ref=e521]:
              - button "Sheikh Ahnaf Rahman, General Member" [ref=e522] [cursor=pointer]
            - listitem [ref=e523]:
              - button "Sifat Ullah saikat, General Member" [ref=e524] [cursor=pointer]
            - listitem [ref=e525]:
              - button "Sohanur Rahman Sohan, General Member" [ref=e526] [cursor=pointer]
            - listitem [ref=e527]:
              - button "Tahsin Rahman, General Member" [ref=e528] [cursor=pointer]
            - listitem [ref=e529]:
              - button "Talha Khalil Joy, General Member" [ref=e530] [cursor=pointer]
            - listitem [ref=e531]:
              - button "Tasnim Hassan Taj Khan, General Member" [ref=e532] [cursor=pointer]
            - listitem [ref=e533]:
              - button "Arnob Barman, General Member" [ref=e534] [cursor=pointer]
        - region "Backed by the best" [ref=e536]:
          - heading "Backed by the best" [level=2] [ref=e537]
          - paragraph [ref=e538]: 46 partners · 26 events on record
          - list "All partners" [ref=e539]:
            - listitem [ref=e540]: Coca-Cola
            - listitem [ref=e541]: Airtel
            - listitem [ref=e542]: Honor
            - listitem [ref=e543]: Suzuki
            - listitem [ref=e544]: TVS
            - listitem [ref=e545]: Yamaha
            - listitem [ref=e546]: CCI Bangladesh
            - listitem [ref=e547]: Grameenphone
            - listitem [ref=e548]: Nagad
            - listitem [ref=e549]: Bashundhara Kings
            - listitem [ref=e550]: Zhiyun
            - listitem [ref=e551]: ACI Fruit Sal
            - listitem [ref=e552]: Dhaka Bank PLC
            - listitem [ref=e553]: Smart
            - listitem [ref=e554]: Igloo
            - listitem [ref=e555]: Polar Ice Cream
            - listitem [ref=e556]: Dan Cake
            - listitem [ref=e557]: Clemon
            - listitem [ref=e558]: Maxx Cola
            - listitem [ref=e559]: Funtastic
            - listitem [ref=e560]: Detos
            - listitem [ref=e561]: ShareTrip
            - listitem [ref=e562]: Shohoz
            - listitem [ref=e563]: East West Medical College & Hospital
            - listitem [ref=e564]: Dera Resort & Spa
            - listitem [ref=e565]: Takyon E-Bike
            - listitem [ref=e566]: Turag Active
            - listitem [ref=e567]: Twelve
            - listitem [ref=e568]: Duranta Sports Gallery
            - listitem [ref=e569]: Zulcan Indoor Arena
            - listitem [ref=e570]: Jersey Freak BD
            - listitem [ref=e571]: Khar
            - listitem [ref=e572]: Bridal Heritage
            - listitem [ref=e573]: Moja Lage
            - listitem [ref=e574]: Toffee
            - listitem [ref=e575]: The Daily Star
            - listitem [ref=e576]: Somoy News
            - listitem [ref=e577]: Ekattor TV
            - listitem [ref=e578]: News24
            - listitem [ref=e579]: Daily Sun
            - listitem [ref=e580]: The Daily Janakantha
            - listitem [ref=e581]: Star News
            - listitem [ref=e582]: Star Play
            - listitem [ref=e583]: Radio Today 89.6 FM
            - listitem [ref=e584]: Dhaka Chronicles
            - listitem [ref=e585]: Daily NSU
          - generic [ref=e586]:
            - generic [ref=e587]:
              - paragraph [ref=e588]: Partners
              - generic [ref=e591]:
                - button "Coca-Cola" [ref=e592] [cursor=pointer]:
                  - img "Coca-Cola" [ref=e594]
                - button "Airtel" [ref=e595] [cursor=pointer]:
                  - img "Airtel" [ref=e597]
                - button "Honor" [ref=e598] [cursor=pointer]:
                  - img "Honor" [ref=e600]
                - button "Suzuki" [ref=e601] [cursor=pointer]:
                  - img "Suzuki" [ref=e603]
                - button "TVS" [ref=e604] [cursor=pointer]:
                  - img "TVS" [ref=e606]
                - button "Yamaha" [ref=e607] [cursor=pointer]:
                  - img "Yamaha" [ref=e609]
                - button "CCI Bangladesh" [ref=e610] [cursor=pointer]:
                  - img "CCI Bangladesh" [ref=e612]
                - button "Grameenphone" [ref=e613] [cursor=pointer]:
                  - img "Grameenphone" [ref=e615]
                - button "Nagad" [ref=e616] [cursor=pointer]:
                  - img "Nagad" [ref=e618]
                - button "Bashundhara Kings" [ref=e619] [cursor=pointer]:
                  - img "Bashundhara Kings" [ref=e621]
                - button "Zhiyun" [ref=e622] [cursor=pointer]:
                  - img "Zhiyun" [ref=e624]
                - button "ACI Fruit Sal" [ref=e625] [cursor=pointer]:
                  - img "ACI Fruit Sal" [ref=e627]
                - button "Dhaka Bank PLC" [ref=e628] [cursor=pointer]:
                  - img "Dhaka Bank PLC" [ref=e630]
                - button "Smart" [ref=e631] [cursor=pointer]:
                  - img "Smart" [ref=e633]
                - button "Igloo" [ref=e634] [cursor=pointer]:
                  - img "Igloo" [ref=e636]
                - button "Polar Ice Cream" [ref=e637] [cursor=pointer]:
                  - img "Polar Ice Cream" [ref=e639]
                - button "Dan Cake" [ref=e640] [cursor=pointer]:
                  - img "Dan Cake" [ref=e642]
                - button "Clemon" [ref=e643] [cursor=pointer]:
                  - img "Clemon" [ref=e645]
                - button "Maxx Cola" [ref=e646] [cursor=pointer]:
                  - img "Maxx Cola" [ref=e648]
                - button "Funtastic" [ref=e649] [cursor=pointer]:
                  - img "Funtastic" [ref=e651]
                - button "Detos" [ref=e652] [cursor=pointer]:
                  - img "Detos" [ref=e654]
                - button "ShareTrip" [ref=e655] [cursor=pointer]:
                  - img "ShareTrip" [ref=e657]
                - button "Shohoz" [ref=e658] [cursor=pointer]:
                  - img "Shohoz" [ref=e660]
                - button "East West Medical College & Hospital" [ref=e661] [cursor=pointer]:
                  - img "East West Medical College & Hospital" [ref=e663]
                - button "Dera Resort & Spa" [ref=e664] [cursor=pointer]:
                  - img "Dera Resort & Spa" [ref=e666]
                - button "Takyon E-Bike" [ref=e667] [cursor=pointer]:
                  - img "Takyon E-Bike" [ref=e669]
                - button "Turag Active" [ref=e670] [cursor=pointer]:
                  - img "Turag Active" [ref=e672]
                - button "Twelve" [ref=e673] [cursor=pointer]:
                  - img "Twelve" [ref=e675]
                - button "Duranta Sports Gallery" [ref=e676] [cursor=pointer]:
                  - img "Duranta Sports Gallery" [ref=e678]
                - button "Zulcan Indoor Arena" [ref=e679] [cursor=pointer]:
                  - img "Zulcan Indoor Arena" [ref=e681]
                - button "Jersey Freak BD" [ref=e682] [cursor=pointer]:
                  - img "Jersey Freak BD" [ref=e684]
                - button "Khar" [ref=e685] [cursor=pointer]:
                  - img "Khar" [ref=e687]
                - button "Bridal Heritage" [ref=e688] [cursor=pointer]:
                  - img "Bridal Heritage" [ref=e690]
                - button "Moja Lage" [ref=e691] [cursor=pointer]:
                  - img "Moja Lage" [ref=e693]
            - generic [ref=e694]:
              - paragraph [ref=e695]: In the media
              - generic [ref=e698]:
                - button "Toffee" [ref=e699] [cursor=pointer]:
                  - img "Toffee" [ref=e701]
                - button "The Daily Star" [ref=e702] [cursor=pointer]:
                  - img "The Daily Star" [ref=e704]
                - button "Somoy News" [ref=e705] [cursor=pointer]:
                  - img "Somoy News" [ref=e707]
                - button "Ekattor TV" [ref=e708] [cursor=pointer]:
                  - img "Ekattor TV" [ref=e710]
                - button "News24" [ref=e711] [cursor=pointer]:
                  - img "News24" [ref=e713]
                - button "Daily Sun" [ref=e714] [cursor=pointer]:
                  - img "Daily Sun" [ref=e716]
                - button "The Daily Janakantha" [ref=e717] [cursor=pointer]:
                  - img "The Daily Janakantha" [ref=e719]
                - button "Star News" [ref=e720] [cursor=pointer]:
                  - img "Star News" [ref=e722]
                - button "Star Play" [ref=e723] [cursor=pointer]:
                  - img "Star Play" [ref=e725]
                - button "Radio Today 89.6 FM" [ref=e726] [cursor=pointer]:
                  - img "Radio Today 89.6 FM" [ref=e728]
                - button "Dhaka Chronicles" [ref=e729] [cursor=pointer]:
                  - img "Dhaka Chronicles" [ref=e731]
                - button "Daily NSU" [ref=e732] [cursor=pointer]:
                  - img "Daily NSU" [ref=e734]
          - link "Become a partner" [ref=e736] [cursor=pointer]:
            - /url: /contact?topic=partnership
        - region "Your turn to play for NSU." [ref=e739]:
          - generic [ref=e741]:
            - heading "Your turn to play for NSU." [level=2] [ref=e742]
            - paragraph [ref=e743]: Sign-ups open
            - generic [ref=e747]:
              - link "Join the club (opens the sign-up form)" [ref=e749] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
                - text: Join the club
                - generic [ref=e752]: (opens the sign-up form)
              - link "Talk to the panel" [ref=e753] [cursor=pointer]:
                - /url: /contact
    - contentinfo [ref=e754]:
      - generic [ref=e755]:
        - link [ref=e756] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e758]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e759]:
          - list [ref=e760]:
            - listitem [ref=e761]:
              - link "Events" [ref=e762] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e763]:
              - link "Teams" [ref=e764] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e765]:
              - link "Achievements" [ref=e766] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e767]:
              - link "Members" [ref=e768] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e769]:
              - link "Alumni" [ref=e770] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e771]:
              - link "Blog" [ref=e772] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e773]:
              - link "About" [ref=e774] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e775]:
              - link "Contact" [ref=e776] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e777]:
        - paragraph [ref=e778]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e780] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e781]
  - button "Interface sounds" [ref=e782] [cursor=pointer]
  - generic [ref=e789] [cursor=pointer]:
    - generic [ref=e792]: 1 error
    - button "Hide Errors" [ref=e793]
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