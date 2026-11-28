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
        - button "Menu" [ref=e9] [cursor=pointer]
    - main [ref=e11]:
      - generic [ref=e15]:
        - region "Played since 1995. Still Playing." [ref=e16]:
          - generic [ref=e17]:
            - figure "Cricket · women's squad" [ref=e18]
            - figure "Cricket · men's squad" [ref=e21]
            - figure "Football · women's squad" [ref=e24]
            - figure "Football · men's squad" [ref=e27]
            - figure "Table Tennis · women's squad" [ref=e30]
            - figure "Table Tennis · men's squad" [ref=e33]
            - figure "Volleyball · women's squad" [ref=e36]
            - figure "Volleyball · men's squad" [ref=e39]
            - figure "Badminton · NSUSC Shuttle Masters 2026" [ref=e42]
          - generic:
            - heading "Played since 1995. Still Playing." [level=1]:
              - generic: Played since 1995.
              - generic: Still
              - generic: Playing.
            - paragraph: We’re North South University’s student-run sports club. We play, compete and organise sport on campus, and we wear NSU’s colours in every inter-university tournament.
          - link "Scroll to the scoreboard" [ref=e45] [cursor=pointer]:
            - /url: "#scoreboard"
            - generic [ref=e50]: Scroll
        - region "The club in numbers" [ref=e51]:
          - generic [ref=e52]:
            - generic [ref=e54]:
              - generic [ref=e55]: 31 Seasons. Playing since 1995.
              - generic [ref=e57]:
                - generic [ref=e58]: "3"
                - generic [ref=e60]: "1"
              - generic [aria-hidden] [ref=e62]: Seasons
              - generic [aria-hidden] [ref=e63]: Playing since 1995.
            - generic [ref=e65]:
              - generic [ref=e66]: 10 Squads. Men's and women's badminton, cricket, football, table tennis and volleyball.
              - generic [ref=e68]:
                - generic [ref=e69]: "1"
                - generic [ref=e71]: "0"
              - generic [aria-hidden] [ref=e73]: Squads
              - generic [aria-hidden] [ref=e74]: Men's and women's badminton, cricket, football, table tennis and volleyball.
            - generic [ref=e76]:
              - generic [ref=e77]: 90 Panel members. Panel 2025-26, including the faculty advisor.
              - generic [ref=e79]:
                - generic [ref=e80]: "9"
                - generic [ref=e82]: "0"
              - generic [aria-hidden] [ref=e84]: Panel members
              - generic [aria-hidden] [ref=e85]: Panel 2025-26, including the faculty advisor.
            - generic [ref=e87]:
              - generic [ref=e88]: 26 Events on record. From 2012 to 2026, on the events page.
              - generic [ref=e90]:
                - generic [ref=e91]: "2"
                - generic [ref=e93]: "6"
              - generic [aria-hidden] [ref=e95]: Events on record
              - generic [aria-hidden] [ref=e96]: From 2012 to 2026, on the events page.
        - region "The seasons" [ref=e97]:
          - generic [ref=e98]:
            - heading "The seasons" [level=2] [ref=e99]
            - paragraph [ref=e100]: "1995 to 2026: moments from the club’s record."
          - list [ref=e102]:
            - listitem [ref=e104]:
              - 'button "1995: The club is founded. Open the story" [ref=e106] [cursor=pointer]':
                - generic [ref=e107]: "1995"
                - generic [ref=e108]: The club is founded
                - generic [ref=e109]:
                  - text: NSU Games & Sports Club starts at North South University. Founded by
                  - generic [ref=e110]: "[founding students]"
                  - text: .
            - listitem [ref=e114]:
              - 'button "1997: Batch ''96 hat-trick. Open the story" [ref=e116] [cursor=pointer]':
                - generic [ref=e117]: "1997"
                - generic [ref=e118]: Batch '96 hat-trick
                - generic [ref=e119]: Batch '96 win the Intra NSU Football Tournament for a third straight time.
            - listitem [ref=e123]:
              - 'button "2012: The first events on record. Open the story" [ref=e125] [cursor=pointer]':
                - generic [ref=e126]: "2012"
                - generic [ref=e127]: The first events on record
                - generic [ref=e128]: Club Carnival 2012 and intra-NSU cricket, football and table tennis tournaments.
            - listitem [ref=e132]:
              - 'button "2013: ULAB Fair Play Cup champions. Open the story" [ref=e134] [cursor=pointer]':
                - generic [ref=e135]: "2013"
                - generic [ref=e136]: ULAB Fair Play Cup champions
                - generic [ref=e137]: NSU win the 6th ULAB Fair Play Cup, an inter-private university cricket tournament.
            - listitem [ref=e141]:
              - 'button "2022: On the national stage. Open the story" [ref=e143] [cursor=pointer]':
                - generic [ref=e144]: "2022"
                - generic [ref=e145]: On the national stage
                - generic [ref=e146]: NSU's multi-sport contingent competes at the Bangabandhu Inter University Sports Championship.
            - listitem [ref=e150]:
              - 'button "2023: Hosting the Sports Carnival. Open the story" [ref=e152] [cursor=pointer]':
                - generic [ref=e153]: "2023"
                - generic [ref=e154]: Hosting the Sports Carnival
                - generic [ref=e155]: NSU hosts the Inter University Sports Carnival Season 2, with athletes from over 70 universities.
            - listitem [ref=e159]:
              - 'button "2026: Champion & Best Player. Open the story" [ref=e161] [cursor=pointer]':
                - generic [ref=e162]: "2026"
                - generic [ref=e163]: Champion & Best Player
                - generic [ref=e164]: Kazi Ibrahim Ahamed Mridul is Champion & Best Player of Futsal League Bangladesh.
            - listitem [ref=e168]:
              - 'button "2026: Chess & Carrom, Season 2. Open the story" [ref=e170] [cursor=pointer]':
                - generic [ref=e171]: "2026"
                - generic [ref=e172]: Chess & Carrom, Season 2
                - generic [ref=e173]: Chess & Carrom returns for a second season at NSU Main Plaza.
        - region "What we stand for" [ref=e178]:
          - heading "What we stand for" [level=2] [ref=e179]
          - list [ref=e180]:
            - listitem [ref=e181]:
              - heading "Everyone gets a game." [level=3] [ref=e182]:
                - text: Everyone gets a game.
                - generic [aria-hidden] [ref=e183]: Everyone gets a game.
              - paragraph [ref=e185]: Beginners welcome; trials are open to all NSU students.
            - listitem [ref=e187]:
              - heading "We play fair, we play hard." [level=3] [ref=e188]:
                - text: We play fair, we play hard.
                - generic [aria-hidden] [ref=e189]: We play fair, we play hard.
              - paragraph [ref=e191]:
                - generic [ref=e192]: "[one real example of sportsmanship]"
            - listitem [ref=e194]:
              - heading "We wear NSU's name." [level=3] [ref=e195]:
                - text: We wear NSU's name.
                - generic [aria-hidden] [ref=e196]: We wear NSU's name.
              - paragraph [ref=e198]: We represent the university in inter-university and national tournaments.
        - region "The Panel 2025–26" [ref=e201]:
          - generic [ref=e202]:
            - generic [ref=e203]:
              - heading "The Panel 2025–26" [level=2] [ref=e204]
              - paragraph [ref=e205]: 89 students and a faculty advisor run this club.
            - generic [ref=e206]:
              - link "Meet all members" [ref=e207] [cursor=pointer]:
                - /url: /members
              - link "Our alumni" [ref=e210] [cursor=pointer]:
                - /url: /alumni
          - generic [ref=e213]:
            - article [ref=e214]:
              - img "Md Sayedul Karim Sikder" [ref=e216]
              - generic [ref=e217]:
                - generic [ref=e218]:
                  - heading "Md Sayedul Karim Sikder" [level=3] [ref=e219]
                  - paragraph [ref=e220]: President
                - generic [ref=e221]:
                  - link "Email Md Sayedul Karim Sikder" [ref=e222] [cursor=pointer]:
                    - /url: mailto:sayed2898@gmail.com
                  - link "Md Sayedul Karim Sikder on LinkedIn" [ref=e226] [cursor=pointer]:
                    - /url: https://www.linkedin.com/in/sayedul-karim-76688b269?fbclid=IwY2xjawT3ogBwZG9mBWV4dG4DYWVtAjEwAGJyaWQRMWt2ZTZnWVV3Q0pXVmZoSWNzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEeIqFR8EQpK9gO1Myl7srZq-fB6jtyq308zapi9oc-Zzs276ykNZnBgnmvCsI_aem_guB1eFnorg0NEvJF2sxj8w
                  - link "Md Sayedul Karim Sikder on Facebook" [ref=e231] [cursor=pointer]:
                    - /url: https://www.facebook.com/sayedul.karim.9
            - article [ref=e234]:
              - img "Eraj Chowdhury" [ref=e236]
              - generic [ref=e237]:
                - generic [ref=e238]:
                  - heading "Eraj Chowdhury" [level=3] [ref=e239]
                  - paragraph [ref=e240]: General Secretary & Acting Treasurer
                - generic [ref=e241]:
                  - link "Email Eraj Chowdhury" [ref=e242] [cursor=pointer]:
                    - /url: mailto:erajchowdhury@gmail.com
                  - link "Eraj Chowdhury on LinkedIn" [ref=e246] [cursor=pointer]:
                    - /url: https://www.linkedin.com/in/erajchowdhury
                  - link "Eraj Chowdhury on Facebook" [ref=e251] [cursor=pointer]:
                    - /url: https://www.facebook.com/eraj.chowdhury
            - article [ref=e254]:
              - img "Md. Rakibul Islam Shanto" [ref=e256]
              - generic [ref=e257]:
                - generic [ref=e258]:
                  - heading "Md. Rakibul Islam Shanto" [level=3] [ref=e259]
                  - paragraph [ref=e260]: Joint-Secretary
                - generic [ref=e261]:
                  - link "Email Md. Rakibul Islam Shanto" [ref=e262] [cursor=pointer]:
                    - /url: mailto:rakibul.shanto01@northsouth.edu
                  - link "Md. Rakibul Islam Shanto on Facebook" [ref=e266] [cursor=pointer]:
                    - /url: https://www.facebook.com/md.rakibul.islam.shanto.977445
            - article [ref=e269]:
              - img "Shimanto Majumder" [ref=e271]
              - generic [ref=e272]:
                - generic [ref=e273]:
                  - heading "Shimanto Majumder" [level=3] [ref=e274]
                  - paragraph [ref=e275]: Joint-Secretary
                - generic [ref=e276]:
                  - link "Email Shimanto Majumder" [ref=e277] [cursor=pointer]:
                    - /url: mailto:sourav.mazumder@northsouth.edu
                  - link "Shimanto Majumder on Facebook" [ref=e281] [cursor=pointer]:
                    - /url: https://www.facebook.com/shimanto.majumder.3
          - tablist "Filter the panel" [ref=e284]:
            - tab "All" [selected] [ref=e285] [cursor=pointer]
            - tab "Executive" [ref=e287] [cursor=pointer]
            - tab "Sub-executive" [ref=e288] [cursor=pointer]
            - tab "General members" [ref=e289] [cursor=pointer]
            - tab "Faculty advisor" [ref=e290] [cursor=pointer]
          - tabpanel [ref=e291]:
            - listitem [ref=e292]:
              - button "Md Sayedul Karim Sikder, President" [ref=e293] [cursor=pointer]
            - listitem [ref=e294]:
              - button "Eraj Chowdhury, General Secretary & Acting Treasurer" [ref=e295] [cursor=pointer]
            - listitem [ref=e296]:
              - button "Md. Rakibul Islam Shanto, Joint-Secretary" [ref=e297] [cursor=pointer]
            - listitem [ref=e298]:
              - button "Shimanto Majumder, Joint-Secretary" [ref=e299] [cursor=pointer]
            - listitem [ref=e300]:
              - button "Mr. Hasan A Mamun, Faculty Advisor" [ref=e301] [cursor=pointer]
            - listitem [ref=e302]:
              - button "Abdul Quium Anas Evan, Sub-Executive" [ref=e303] [cursor=pointer]
            - listitem [ref=e304]:
              - button "Abdullah Al Mamun, Sub-Executive" [ref=e305] [cursor=pointer]
            - listitem [ref=e306]:
              - button "Abdullah Shahriar, Sub-Executive" [ref=e307] [cursor=pointer]
            - listitem [ref=e308]:
              - button "Abraar Mahmud Chowdhury, Sub-Executive" [ref=e309] [cursor=pointer]
            - listitem [ref=e310]:
              - button "Ahmed Muksit Raiyaan, Sub-Executive" [ref=e311] [cursor=pointer]
            - listitem [ref=e312]:
              - button "Alamin Rabbi, Sub-Executive" [ref=e313] [cursor=pointer]
            - listitem [ref=e314]:
              - button "Amlan Chakraborty, Sub-Executive" [ref=e315] [cursor=pointer]
            - listitem [ref=e316]:
              - button "Forhad Hossain, Sub-Executive" [ref=e317] [cursor=pointer]
            - listitem [ref=e318]:
              - button "Ihsas Bin Jahangir, Sub-Executive" [ref=e319] [cursor=pointer]
            - listitem [ref=e320]:
              - button "Jawad Al Hamid, Sub-Executive" [ref=e321] [cursor=pointer]
            - listitem [ref=e322]:
              - button "Kazi Tanveer Swapno, Sub-Executive" [ref=e323] [cursor=pointer]
            - listitem [ref=e324]:
              - button "Mahfuza anika, Sub-Executive" [ref=e325] [cursor=pointer]
            - listitem [ref=e326]:
              - button "Md. Ashraful Hakim, Sub-Executive" [ref=e327] [cursor=pointer]
            - listitem [ref=e328]:
              - button "Md.Shamiul Islam Sagor, Sub-Executive" [ref=e329] [cursor=pointer]
            - listitem [ref=e330]:
              - button "Mehrab Mathin, Sub-Executive" [ref=e331] [cursor=pointer]
            - listitem [ref=e332]:
              - button "Mohammed Hasib, Sub-Executive" [ref=e333] [cursor=pointer]
            - listitem [ref=e334]:
              - button "Nabila Sal Sabil Ananna, Sub-Executive" [ref=e335] [cursor=pointer]
            - listitem [ref=e336]:
              - button "Rafsan Alam Chowdhury, Sub-Executive" [ref=e337] [cursor=pointer]
            - listitem [ref=e338]:
              - button "Redwanul Islam Rafsan, Sub-Executive" [ref=e339] [cursor=pointer]
            - listitem [ref=e340]:
              - button "Reetom Roy, Sub-Executive" [ref=e341] [cursor=pointer]
            - listitem [ref=e342]:
              - button "Sadman Islam, Sub-Executive" [ref=e343] [cursor=pointer]
            - listitem [ref=e344]:
              - button "Sha Mohammad Abdul Aziz, Sub-Executive" [ref=e345] [cursor=pointer]
            - listitem [ref=e346]:
              - button "Shah Mohammed Abu Nacer, Sub-Executive" [ref=e347] [cursor=pointer]
            - listitem [ref=e348]:
              - button "Urmi Humeyra Sanjana, Sub-Executive" [ref=e349] [cursor=pointer]
            - listitem [ref=e350]:
              - button "Zawadul Kabir, Sub-Executive" [ref=e351] [cursor=pointer]
            - listitem [ref=e352]:
              - button "Abid Hasan Bhuiyan, General Member" [ref=e353] [cursor=pointer]
            - listitem [ref=e354]:
              - button "Abrar Ibn Helal, General Member" [ref=e355] [cursor=pointer]
            - listitem [ref=e356]:
              - button "Abu Turab Siddiquee, General Member" [ref=e357] [cursor=pointer]
            - listitem [ref=e358]:
              - button "Afif Abdullah, General Member" [ref=e359] [cursor=pointer]
            - listitem [ref=e360]:
              - button "Anika Afrin Zian, General Member" [ref=e361] [cursor=pointer]
            - listitem [ref=e362]:
              - button "Asaduzzaman Soad, General Member" [ref=e363] [cursor=pointer]
            - listitem [ref=e364]:
              - button "Asraf Ahammed Abir, General Member" [ref=e365] [cursor=pointer]
            - listitem [ref=e366]:
              - button "Atik Shahria Seam, General Member" [ref=e367] [cursor=pointer]
            - listitem [ref=e368]:
              - button "Faijaha Islam, General Member" [ref=e369] [cursor=pointer]
            - listitem [ref=e370]:
              - button "Faiza Sultana, General Member" [ref=e371] [cursor=pointer]
            - listitem [ref=e372]:
              - button "Fatin Mostofa, General Member" [ref=e373] [cursor=pointer]
            - listitem [ref=e374]:
              - button "Humaira (Ana), General Member" [ref=e375] [cursor=pointer]
            - listitem [ref=e376]:
              - button "Ishmam Shahriar Joy, General Member" [ref=e377] [cursor=pointer]
            - listitem [ref=e378]:
              - button "Istiak A.Jihad, General Member" [ref=e379] [cursor=pointer]
            - listitem [ref=e380]:
              - button "Khaled Hasan Omar Sanjid, General Member" [ref=e381] [cursor=pointer]
            - listitem [ref=e382]:
              - button "Maisha Malia, General Member" [ref=e383] [cursor=pointer]
            - listitem [ref=e384]:
              - button "MD Abdullah Ar Rafi Roudro, General Member" [ref=e385] [cursor=pointer]
            - listitem [ref=e386]:
              - button "Md Ashiq Rahman, General Member" [ref=e387] [cursor=pointer]
            - listitem [ref=e388]:
              - button "MD Najmul Hasan Shawon, General Member" [ref=e389] [cursor=pointer]
            - listitem [ref=e390]:
              - button "Md Nowshad Islam, General Member" [ref=e391] [cursor=pointer]
            - listitem [ref=e392]:
              - button "Md Sazid Ahmed, General Member" [ref=e393] [cursor=pointer]
            - listitem [ref=e394]:
              - button "MD Shahariar Ahamed Tanim, General Member" [ref=e395] [cursor=pointer]
            - listitem [ref=e396]:
              - button "Md. Al Sharia Soumo, General Member" [ref=e397] [cursor=pointer]
            - listitem [ref=e398]:
              - button "Md. Asaduzzaman Asha, General Member" [ref=e399] [cursor=pointer]
            - listitem [ref=e400]:
              - button "Md. Farhan Masud, General Member" [ref=e401] [cursor=pointer]
            - listitem [ref=e402]:
              - button "MD. Mahmudul Hasan Sabit, General Member" [ref=e403] [cursor=pointer]
            - listitem [ref=e404]:
              - button "Md.Abudharr Ghifary, General Member" [ref=e405] [cursor=pointer]
            - listitem [ref=e406]:
              - button "Md.Mahibul Hossain Adib, General Member" [ref=e407] [cursor=pointer]
            - listitem [ref=e408]:
              - button "Mir Shajid Hossain, General Member" [ref=e409] [cursor=pointer]
            - listitem [ref=e410]:
              - button "Mishon Siddique, General Member" [ref=e411] [cursor=pointer]
            - listitem [ref=e412]:
              - button "Mohammad Redoun, General Member" [ref=e413] [cursor=pointer]
            - listitem [ref=e414]:
              - button "Mohammad Tahsin Montasir, General Member" [ref=e415] [cursor=pointer]
            - listitem [ref=e416]:
              - button "Muhammed Sadman Wafi, General Member" [ref=e417] [cursor=pointer]
            - listitem [ref=e418]:
              - button "Muhtasin Osman Safin, General Member" [ref=e419] [cursor=pointer]
            - listitem [ref=e420]:
              - button "Munjurul Ahsan, General Member" [ref=e421] [cursor=pointer]
            - listitem [ref=e422]:
              - button "Muntamir Mahim, General Member" [ref=e423] [cursor=pointer]
            - listitem [ref=e424]:
              - button "Musfiqur Rahman Emon, General Member" [ref=e425] [cursor=pointer]
            - listitem [ref=e426]:
              - button "N M Atik Rashed khan, General Member" [ref=e427] [cursor=pointer]
            - listitem [ref=e428]:
              - button "Nusaiba Nowal Tanha, General Member" [ref=e429] [cursor=pointer]
            - listitem [ref=e430]:
              - button "Omar Faruque Sifat, General Member" [ref=e431] [cursor=pointer]
            - listitem [ref=e432]:
              - button "Qazi Faiyaad Ayman, General Member" [ref=e433] [cursor=pointer]
            - listitem [ref=e434]:
              - button "Rahmatul Hamim, General Member" [ref=e435] [cursor=pointer]
            - listitem [ref=e436]:
              - button "Robet Tanjim, General Member" [ref=e437] [cursor=pointer]
            - listitem [ref=e438]:
              - button "Rufaida Binty Kabir, General Member" [ref=e439] [cursor=pointer]
            - listitem [ref=e440]:
              - button "S M Nayeem Al Rafi, General Member" [ref=e441] [cursor=pointer]
            - listitem [ref=e442]:
              - button "Saddam Hossain, General Member" [ref=e443] [cursor=pointer]
            - listitem [ref=e444]:
              - button "Sadman Rahman Zidan, General Member" [ref=e445] [cursor=pointer]
            - listitem [ref=e446]:
              - button "Saidul Islam Jayed, General Member" [ref=e447] [cursor=pointer]
            - listitem [ref=e448]:
              - button "Sakib Ahammad, General Member" [ref=e449] [cursor=pointer]
            - listitem [ref=e450]:
              - button "Samira Rahaman, General Member" [ref=e451] [cursor=pointer]
            - listitem [ref=e452]:
              - button "Sanjida Afrin Kontho, General Member" [ref=e453] [cursor=pointer]
            - listitem [ref=e454]:
              - button "Shafkat Hossain, General Member" [ref=e455] [cursor=pointer]
            - listitem [ref=e456]:
              - button "Shahjalal sizan, General Member" [ref=e457] [cursor=pointer]
            - listitem [ref=e458]:
              - button "Sheikh Ahnaf Rahman, General Member" [ref=e459] [cursor=pointer]
            - listitem [ref=e460]:
              - button "Sifat Ullah saikat, General Member" [ref=e461] [cursor=pointer]
            - listitem [ref=e462]:
              - button "Sohanur Rahman Sohan, General Member" [ref=e463] [cursor=pointer]
            - listitem [ref=e464]:
              - button "Tahsin Rahman, General Member" [ref=e465] [cursor=pointer]
            - listitem [ref=e466]:
              - button "Talha Khalil Joy, General Member" [ref=e467] [cursor=pointer]
            - listitem [ref=e468]:
              - button "Tasnim Hassan Taj Khan, General Member" [ref=e469] [cursor=pointer]
            - listitem [ref=e470]:
              - button "Arnob Barman, General Member" [ref=e471] [cursor=pointer]
        - region "Backed by the best" [ref=e473]:
          - heading "Backed by the best" [level=2] [ref=e474]
          - paragraph [ref=e475]: 46 partners · 26 events on record
          - list "All partners" [ref=e476]:
            - listitem [ref=e477]: Coca-Cola
            - listitem [ref=e478]: Airtel
            - listitem [ref=e479]: Honor
            - listitem [ref=e480]: Suzuki
            - listitem [ref=e481]: TVS
            - listitem [ref=e482]: Yamaha
            - listitem [ref=e483]: CCI Bangladesh
            - listitem [ref=e484]: Grameenphone
            - listitem [ref=e485]: Nagad
            - listitem [ref=e486]: Bashundhara Kings
            - listitem [ref=e487]: Zhiyun
            - listitem [ref=e488]: ACI Fruit Sal
            - listitem [ref=e489]: Dhaka Bank PLC
            - listitem [ref=e490]: Smart
            - listitem [ref=e491]: Igloo
            - listitem [ref=e492]: Polar Ice Cream
            - listitem [ref=e493]: Dan Cake
            - listitem [ref=e494]: Clemon
            - listitem [ref=e495]: Maxx Cola
            - listitem [ref=e496]: Funtastic
            - listitem [ref=e497]: Detos
            - listitem [ref=e498]: ShareTrip
            - listitem [ref=e499]: Shohoz
            - listitem [ref=e500]: East West Medical College & Hospital
            - listitem [ref=e501]: Dera Resort & Spa
            - listitem [ref=e502]: Takyon E-Bike
            - listitem [ref=e503]: Turag Active
            - listitem [ref=e504]: Twelve
            - listitem [ref=e505]: Duranta Sports Gallery
            - listitem [ref=e506]: Zulcan Indoor Arena
            - listitem [ref=e507]: Jersey Freak BD
            - listitem [ref=e508]: Khar
            - listitem [ref=e509]: Bridal Heritage
            - listitem [ref=e510]: Moja Lage
            - listitem [ref=e511]: Toffee
            - listitem [ref=e512]: The Daily Star
            - listitem [ref=e513]: Somoy News
            - listitem [ref=e514]: Ekattor TV
            - listitem [ref=e515]: News24
            - listitem [ref=e516]: Daily Sun
            - listitem [ref=e517]: The Daily Janakantha
            - listitem [ref=e518]: Star News
            - listitem [ref=e519]: Star Play
            - listitem [ref=e520]: Radio Today 89.6 FM
            - listitem [ref=e521]: Dhaka Chronicles
            - listitem [ref=e522]: Daily NSU
          - generic [ref=e523]:
            - generic [ref=e524]:
              - paragraph [ref=e525]: Partners
              - generic [ref=e528]:
                - button "Coca-Cola" [ref=e529] [cursor=pointer]:
                  - img "Coca-Cola" [ref=e531]
                - button "Airtel" [ref=e532] [cursor=pointer]:
                  - img "Airtel" [ref=e534]
                - button "Honor" [ref=e535] [cursor=pointer]:
                  - img "Honor" [ref=e537]
                - button "Suzuki" [ref=e538] [cursor=pointer]:
                  - img "Suzuki" [ref=e540]
                - button "TVS" [ref=e541] [cursor=pointer]:
                  - img "TVS" [ref=e543]
                - button "Yamaha" [ref=e544] [cursor=pointer]:
                  - img "Yamaha" [ref=e546]
                - button "CCI Bangladesh" [ref=e547] [cursor=pointer]:
                  - img "CCI Bangladesh" [ref=e549]
                - button "Grameenphone" [ref=e550] [cursor=pointer]:
                  - img "Grameenphone" [ref=e552]
                - button "Nagad" [ref=e553] [cursor=pointer]:
                  - img "Nagad" [ref=e555]
                - button "Bashundhara Kings" [ref=e556] [cursor=pointer]:
                  - img "Bashundhara Kings" [ref=e558]
                - button "Zhiyun" [ref=e559] [cursor=pointer]:
                  - img "Zhiyun" [ref=e561]
                - button "ACI Fruit Sal" [ref=e562] [cursor=pointer]:
                  - img "ACI Fruit Sal" [ref=e564]
                - button "Dhaka Bank PLC" [ref=e565] [cursor=pointer]:
                  - img "Dhaka Bank PLC" [ref=e567]
                - button "Smart" [ref=e568] [cursor=pointer]:
                  - img "Smart" [ref=e570]
                - button "Igloo" [ref=e571] [cursor=pointer]:
                  - img "Igloo" [ref=e573]
                - button "Polar Ice Cream" [ref=e574] [cursor=pointer]:
                  - img "Polar Ice Cream" [ref=e576]
                - button "Dan Cake" [ref=e577] [cursor=pointer]:
                  - img "Dan Cake" [ref=e579]
                - button "Clemon" [ref=e580] [cursor=pointer]:
                  - img "Clemon" [ref=e582]
                - button "Maxx Cola" [ref=e583] [cursor=pointer]:
                  - img "Maxx Cola" [ref=e585]
                - button "Funtastic" [ref=e586] [cursor=pointer]:
                  - img "Funtastic" [ref=e588]
                - button "Detos" [ref=e589] [cursor=pointer]:
                  - img "Detos" [ref=e591]
                - button "ShareTrip" [ref=e592] [cursor=pointer]:
                  - img "ShareTrip" [ref=e594]
                - button "Shohoz" [ref=e595] [cursor=pointer]:
                  - img "Shohoz" [ref=e597]
                - button "East West Medical College & Hospital" [ref=e598] [cursor=pointer]:
                  - img "East West Medical College & Hospital" [ref=e600]
                - button "Dera Resort & Spa" [ref=e601] [cursor=pointer]:
                  - img "Dera Resort & Spa" [ref=e603]
                - button "Takyon E-Bike" [ref=e604] [cursor=pointer]:
                  - img "Takyon E-Bike" [ref=e606]
                - button "Turag Active" [ref=e607] [cursor=pointer]:
                  - img "Turag Active" [ref=e609]
                - button "Twelve" [ref=e610] [cursor=pointer]:
                  - img "Twelve" [ref=e612]
                - button "Duranta Sports Gallery" [ref=e613] [cursor=pointer]:
                  - img "Duranta Sports Gallery" [ref=e615]
                - button "Zulcan Indoor Arena" [ref=e616] [cursor=pointer]:
                  - img "Zulcan Indoor Arena" [ref=e618]
                - button "Jersey Freak BD" [ref=e619] [cursor=pointer]:
                  - img "Jersey Freak BD" [ref=e621]
                - button "Khar" [ref=e622] [cursor=pointer]:
                  - img "Khar" [ref=e624]
                - button "Bridal Heritage" [ref=e625] [cursor=pointer]:
                  - img "Bridal Heritage" [ref=e627]
                - button "Moja Lage" [ref=e628] [cursor=pointer]:
                  - img "Moja Lage" [ref=e630]
            - generic [ref=e631]:
              - paragraph [ref=e632]: In the media
              - generic [ref=e635]:
                - button "Toffee" [ref=e636] [cursor=pointer]:
                  - img "Toffee" [ref=e638]
                - button "The Daily Star" [ref=e639] [cursor=pointer]:
                  - img "The Daily Star" [ref=e641]
                - button "Somoy News" [ref=e642] [cursor=pointer]:
                  - img "Somoy News" [ref=e644]
                - button "Ekattor TV" [ref=e645] [cursor=pointer]:
                  - img "Ekattor TV" [ref=e647]
                - button "News24" [ref=e648] [cursor=pointer]:
                  - img "News24" [ref=e650]
                - button "Daily Sun" [ref=e651] [cursor=pointer]:
                  - img "Daily Sun" [ref=e653]
                - button "The Daily Janakantha" [ref=e654] [cursor=pointer]:
                  - img "The Daily Janakantha" [ref=e656]
                - button "Star News" [ref=e657] [cursor=pointer]:
                  - img "Star News" [ref=e659]
                - button "Star Play" [ref=e660] [cursor=pointer]:
                  - img "Star Play" [ref=e662]
                - button "Radio Today 89.6 FM" [ref=e663] [cursor=pointer]:
                  - img "Radio Today 89.6 FM" [ref=e665]
                - button "Dhaka Chronicles" [ref=e666] [cursor=pointer]:
                  - img "Dhaka Chronicles" [ref=e668]
                - button "Daily NSU" [ref=e669] [cursor=pointer]:
                  - img "Daily NSU" [ref=e671]
          - link "Become a partner" [ref=e673] [cursor=pointer]:
            - /url: /contact?topic=partnership
        - region "Your turn to play for NSU." [ref=e676]:
          - generic [ref=e678]:
            - heading "Your turn to play for NSU." [level=2] [ref=e679]
            - paragraph [ref=e680]: Sign-ups open
            - generic [ref=e684]:
              - link "Join the club (opens the sign-up form)" [ref=e686] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
                - text: Join the club
                - generic [ref=e689]: (opens the sign-up form)
              - link "Talk to the panel" [ref=e690] [cursor=pointer]:
                - /url: /contact
    - contentinfo [ref=e691]:
      - generic [ref=e692]:
        - link [ref=e693] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e695]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e696]:
          - list [ref=e697]:
            - listitem [ref=e698]:
              - link "Events" [ref=e699] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e700]:
              - link "Teams" [ref=e701] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e702]:
              - link "Achievements" [ref=e703] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e704]:
              - link "Members" [ref=e705] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e706]:
              - link "Alumni" [ref=e707] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e708]:
              - link "Blog" [ref=e709] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e710]:
              - link "About" [ref=e711] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e712]:
              - link "Contact" [ref=e713] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e714]:
        - paragraph [ref=e715]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e717] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e718]
  - button "Interface sounds" [ref=e719] [cursor=pointer]
  - generic [ref=e726] [cursor=pointer]:
    - generic [ref=e729]: 1 error
    - button "Hide Errors" [ref=e730]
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