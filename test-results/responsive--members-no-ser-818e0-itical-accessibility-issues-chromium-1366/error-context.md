# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /members >> no serious or critical accessibility issues
- Location: qa\e2e\responsive.spec.ts:101:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (6)",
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
      - generic [ref=e79]:
        - region "The panel" [ref=e81]:
          - generic [ref=e84]:
            - generic [ref=e85]:
              - paragraph [ref=e88]: Official panel album · 2025–26
              - heading "The panel" [level=1] [ref=e89]
              - paragraph [ref=e90]: The advisor, executives and members running NSU SC this year.
            - generic [ref=e91]:
              - generic [ref=e92]:
                - generic [ref=e93]:
                  - generic [aria-hidden]:
                    - generic:
                      - generic:
                        - generic: General Secretary & Acting Treasurer
                        - generic: Eraj Chowdhury
                - generic [ref=e94]:
                  - generic [aria-hidden]:
                    - generic:
                      - generic:
                        - generic: Joint Secretary
                        - generic: Md. Rakibul Islam Shanto
                - generic [ref=e95]:
                  - generic [aria-hidden]:
                    - generic:
                      - generic:
                        - generic: Joint Secretary
                        - generic: Shimanto Majumder
                - generic [ref=e96]:
                  - generic [aria-hidden]:
                    - generic:
                      - generic:
                        - generic: Faculty Advisor
                        - generic: Mr. Hasan A Mamun
                - button "Open Md. Sayedul Karim Sikder's card" [ref=e98] [cursor=pointer]:
                  - generic [ref=e99]:
                    - generic "Cricket" [ref=e105]: Plays Cricket
                    - generic [ref=e111]:
                      - generic [ref=e112]:
                        - generic [ref=e113]: President
                        - generic [aria-hidden] [ref=e114]: C
                      - generic [ref=e115]: Md. Sayedul Karim Sikder
              - generic [ref=e117]:
                - paragraph [ref=e118]: Md. Sayedul Karim Sikder
                - paragraph [ref=e119]: President
              - generic [ref=e120]:
                - button "Previous card" [ref=e121] [cursor=pointer]
                - button "Next card" [ref=e124] [cursor=pointer]
        - navigation "Album pages" [ref=e127]:
          - list [ref=e128]:
            - listitem [ref=e129]:
              - link "Leadership" [ref=e130] [cursor=pointer]:
                - /url: "#page-leadership"
            - listitem [ref=e132]:
              - link "Sub-Executives" [ref=e133] [cursor=pointer]:
                - /url: "#page-sub-executive"
            - listitem [ref=e134]:
              - link "General Members" [ref=e135] [cursor=pointer]:
                - /url: "#page-general"
        - generic [ref=e136]:
          - region "Leadership" [ref=e137]:
            - generic [ref=e138]:
              - heading "Leadership" [level=2] [ref=e139]
              - paragraph [ref=e140]: The people steering the club.
            - list [ref=e142]:
              - listitem [ref=e143]:
                - button "Open Mr. Hasan A Mamun's card" [ref=e145] [cursor=pointer]:
                  - generic [ref=e152]:
                    - generic [ref=e153]: Faculty Advisor
                    - generic [ref=e155]: Mr. Hasan A Mamun
              - listitem [ref=e156]:
                - button "Open Md. Sayedul Karim Sikder's card" [ref=e158] [cursor=pointer]:
                  - generic [ref=e159]:
                    - generic "Cricket" [ref=e165]: Plays Cricket
                    - generic [ref=e171]:
                      - generic [ref=e172]:
                        - generic [ref=e173]: President
                        - generic [aria-hidden] [ref=e174]: C
                      - generic [ref=e175]: Md. Sayedul Karim Sikder
              - listitem [ref=e176]:
                - button "Open Eraj Chowdhury's card" [ref=e178] [cursor=pointer]:
                  - generic [ref=e185]:
                    - generic [ref=e186]: General Secretary & Acting Treasurer
                    - generic [ref=e188]: Eraj Chowdhury
              - listitem [ref=e189]:
                - button "Open Md. Rakibul Islam Shanto's card" [ref=e191] [cursor=pointer]:
                  - generic [ref=e198]:
                    - generic [ref=e199]: Joint Secretary
                    - generic [ref=e201]: Md. Rakibul Islam Shanto
              - listitem [ref=e202]:
                - button "Open Shimanto Majumder's card" [ref=e204] [cursor=pointer]:
                  - generic [ref=e211]:
                    - generic [ref=e212]: Joint Secretary
                    - generic [ref=e214]: Shimanto Majumder
          - region "Sub-Executives" [ref=e215]:
            - generic [ref=e216]:
              - heading "Sub-Executives" [level=2] [ref=e217]
              - paragraph [ref=e218]: The team behind every event.
            - list [ref=e220]:
              - listitem [ref=e221]:
                - button "Open Abdul Quium Anas Evan's card" [ref=e223] [cursor=pointer]:
                  - generic [ref=e224]: Abdul Quium Anas Evan
              - listitem [ref=e231]:
                - button "Open Abdullah Al Mamun's card" [ref=e233] [cursor=pointer]:
                  - generic [ref=e234]:
                    - generic "Cricket" [ref=e239]: Plays Cricket
                    - generic [ref=e245]: Abdullah Al Mamun
              - listitem [ref=e247]:
                - button "Open Abdullah Shahriar's card" [ref=e249] [cursor=pointer]:
                  - generic [ref=e250]: Abdullah Shahriar
              - listitem [ref=e257]:
                - button "Open Abraar Mahmud Chowdhury's card" [ref=e259] [cursor=pointer]:
                  - generic [ref=e260]: Abraar Mahmud Chowdhury
              - listitem [ref=e267]:
                - button "Open Ahmed Muksit Raiyaan's card" [ref=e269] [cursor=pointer]:
                  - generic [ref=e270]: Ahmed Muksit Raiyaan
              - listitem [ref=e277]:
                - button "Open Alamin Rabbi's card" [ref=e279] [cursor=pointer]:
                  - generic [ref=e280]: Alamin Rabbi
              - listitem [ref=e287]:
                - button "Open Amlan Chakraborty's card" [ref=e289] [cursor=pointer]:
                  - generic [ref=e290]: Amlan Chakraborty
              - listitem [ref=e297]:
                - button "Open Forhad Hossain's card" [ref=e299] [cursor=pointer]:
                  - generic [ref=e300]: Forhad Hossain
              - listitem [ref=e307]:
                - button "Open Ihsas Bin Jahangir's card" [ref=e309] [cursor=pointer]:
                  - generic [ref=e310]: Ihsas Bin Jahangir
              - listitem [ref=e317]:
                - button "Open Jawad Al Hamid's card" [ref=e319] [cursor=pointer]:
                  - generic [ref=e320]: Jawad Al Hamid
              - listitem [ref=e327]:
                - button "Open Kazi Tanveer Swapno's card" [ref=e329] [cursor=pointer]:
                  - generic [ref=e330]: Kazi Tanveer Swapno
              - listitem [ref=e337]:
                - button "Open Mahfuza Anika's card" [ref=e339] [cursor=pointer]:
                  - generic [ref=e340]: Mahfuza Anika
              - listitem [ref=e347]:
                - button "Open Md. Ashraful Hakim's card" [ref=e349] [cursor=pointer]:
                  - generic [ref=e350]: Md. Ashraful Hakim
              - listitem [ref=e357]:
                - button "Open Md. Shamiul Islam Sagor's card" [ref=e359] [cursor=pointer]:
                  - generic [ref=e360]: Md. Shamiul Islam Sagor
              - listitem [ref=e367]:
                - button "Open Mehrab Mathin's card" [ref=e369] [cursor=pointer]:
                  - generic [ref=e370]: Mehrab Mathin
              - listitem [ref=e377]:
                - button "Open Mohammed Hasib's card" [ref=e379] [cursor=pointer]:
                  - generic [ref=e380]: Mohammed Hasib
              - listitem [ref=e387]:
                - button "Open Nabila Sal Sabil Ananna's card" [ref=e389] [cursor=pointer]:
                  - generic [ref=e390]: Nabila Sal Sabil Ananna
              - listitem [ref=e397]:
                - button "Open Rafsan Alam Chowdhury's card" [ref=e399] [cursor=pointer]:
                  - generic [ref=e400]: Rafsan Alam Chowdhury
              - listitem [ref=e407]:
                - button "Open Redwanul Islam Rafsan's card" [ref=e409] [cursor=pointer]:
                  - generic [ref=e410]: Redwanul Islam Rafsan
              - listitem [ref=e417]:
                - button "Open Reetom Roy's card" [ref=e419] [cursor=pointer]:
                  - generic [ref=e420]: Reetom Roy
              - listitem [ref=e427]:
                - button "Open Sadman Islam's card" [ref=e429] [cursor=pointer]:
                  - generic [ref=e430]:
                    - generic "Cricket" [ref=e435]: Plays Cricket and Table Tennis
                    - generic [ref=e441]: Sadman Islam
              - listitem [ref=e443]:
                - button "Open Sha Mohammad Abdul Aziz's card" [ref=e445] [cursor=pointer]:
                  - generic [ref=e446]: Sha Mohammad Abdul Aziz
              - listitem [ref=e453]:
                - button "Open Shah Mohammed Abu Nacer's card" [ref=e455] [cursor=pointer]:
                  - generic [ref=e456]: Shah Mohammed Abu Nacer
              - listitem [ref=e463]:
                - button "Open Urmi Humeyra Sanjana's card" [ref=e465] [cursor=pointer]:
                  - generic [ref=e466]: Urmi Humeyra Sanjana
              - listitem [ref=e473]:
                - button "Open Zawadul Kabir's card" [ref=e475] [cursor=pointer]:
                  - generic [ref=e476]: Zawadul Kabir
          - region "General Members" [ref=e483]:
            - generic [ref=e484]:
              - heading "General Members" [level=2] [ref=e485]
              - paragraph [ref=e486]: The squad that makes it happen.
            - list [ref=e488]:
              - listitem [ref=e489]:
                - button "Open Abid Hasan Bhuiyan's card" [ref=e491] [cursor=pointer]:
                  - generic [ref=e492]: Abid Hasan Bhuiyan
              - listitem [ref=e499]:
                - button "Open Abrar Ibn Helal's card" [ref=e501] [cursor=pointer]:
                  - generic [ref=e502]: Abrar Ibn Helal
              - listitem [ref=e509]:
                - button "Open Abu Turab Siddiquee's card" [ref=e511] [cursor=pointer]:
                  - generic [ref=e512]: Abu Turab Siddiquee
              - listitem [ref=e519]:
                - button "Open Afif Abdullah's card" [ref=e521] [cursor=pointer]:
                  - generic [ref=e522]: Afif Abdullah
              - listitem [ref=e529]:
                - button "Open Anika Afrin Zian's card" [ref=e531] [cursor=pointer]:
                  - generic [ref=e532]: Anika Afrin Zian
              - listitem [ref=e539]:
                - button "Open Arnob Barman's card" [ref=e541] [cursor=pointer]:
                  - generic [ref=e542]: Arnob Barman
              - listitem [ref=e549]:
                - button "Open Asaduzzaman Soad's card" [ref=e551] [cursor=pointer]:
                  - generic [ref=e552]: Asaduzzaman Soad
              - listitem [ref=e559]:
                - button "Open Asraf Ahammed Abir's card" [ref=e561] [cursor=pointer]:
                  - generic [ref=e562]: Asraf Ahammed Abir
              - listitem [ref=e569]:
                - button "Open Atik Shahria Seam's card" [ref=e571] [cursor=pointer]:
                  - generic [ref=e572]: Atik Shahria Seam
              - listitem [ref=e579]:
                - button "Open Faijaha Islam's card" [ref=e581] [cursor=pointer]:
                  - generic [ref=e582]: Faijaha Islam
              - listitem [ref=e589]:
                - button "Open Faiza Sultana's card" [ref=e591] [cursor=pointer]:
                  - generic [ref=e592]: Faiza Sultana
              - listitem [ref=e599]:
                - button "Open Fatin Mostofa's card" [ref=e601] [cursor=pointer]:
                  - generic [ref=e602]: Fatin Mostofa
              - listitem [ref=e609]:
                - button "Open Humaira (Ana)'s card" [ref=e611] [cursor=pointer]:
                  - generic [ref=e612]: Humaira (Ana)
              - listitem [ref=e619]:
                - button "Open Ishmam Shahriar Joy's card" [ref=e621] [cursor=pointer]:
                  - generic [ref=e622]: Ishmam Shahriar Joy
              - listitem [ref=e629]:
                - button "Open Istiak A. Jihad's card" [ref=e631] [cursor=pointer]:
                  - generic [ref=e632]: Istiak A. Jihad
              - listitem [ref=e639]:
                - button "Open Khaled Hasan Omar Sanjid's card" [ref=e641] [cursor=pointer]:
                  - generic [ref=e642]: Khaled Hasan Omar Sanjid
              - listitem [ref=e649]:
                - button "Open Maisha Malia's card" [ref=e651] [cursor=pointer]:
                  - generic [ref=e652]: Maisha Malia
              - listitem [ref=e659]:
                - button "Open Md. Abdullah Ar Rafi Roudro's card" [ref=e661] [cursor=pointer]:
                  - generic [ref=e662]: Md. Abdullah Ar Rafi Roudro
              - listitem [ref=e669]:
                - button "Open Md. Abudharr Ghifary's card" [ref=e671] [cursor=pointer]:
                  - generic [ref=e672]: Md. Abudharr Ghifary
              - listitem [ref=e679]:
                - button "Open Md. Al Sharia Soumo's card" [ref=e681] [cursor=pointer]:
                  - generic [ref=e682]: Md. Al Sharia Soumo
              - listitem [ref=e689]:
                - button "Open Md. Asaduzzaman Asha's card" [ref=e691] [cursor=pointer]:
                  - generic [ref=e692]: Md. Asaduzzaman Asha
              - listitem [ref=e699]:
                - button "Open Md. Ashiq Rahman's card" [ref=e701] [cursor=pointer]:
                  - generic [ref=e702]: Md. Ashiq Rahman
              - listitem [ref=e709]:
                - button "Open Md. Farhan Masud's card" [ref=e711] [cursor=pointer]:
                  - generic [ref=e712]: Md. Farhan Masud
              - listitem [ref=e719]:
                - button "Open Md. Mahibul Hossain Adib's card" [ref=e721] [cursor=pointer]:
                  - generic [ref=e722]: Md. Mahibul Hossain Adib
              - listitem [ref=e729]:
                - button "Open Md. Mahmudul Hasan Sabit's card" [ref=e731] [cursor=pointer]:
                  - generic [ref=e732]: Md. Mahmudul Hasan Sabit
              - listitem [ref=e739]:
                - button "Open Md. Najmul Hasan Shawon's card" [ref=e741] [cursor=pointer]:
                  - generic [ref=e742]: Md. Najmul Hasan Shawon
              - listitem [ref=e749]:
                - button "Open Md. Nowshad Islam's card" [ref=e751] [cursor=pointer]:
                  - generic [ref=e752]: Md. Nowshad Islam
              - listitem [ref=e759]:
                - button "Open Md. Sazid Ahmed's card" [ref=e761] [cursor=pointer]:
                  - generic [ref=e762]: Md. Sazid Ahmed
              - listitem [ref=e769]:
                - button "Open Md. Shahariar Ahamed Tanim's card" [ref=e771] [cursor=pointer]:
                  - generic [ref=e772]:
                    - generic "Volleyball" [ref=e777]: Plays Volleyball
                    - generic [ref=e786]: Md. Shahariar Ahamed Tanim
              - listitem [ref=e788]:
                - button "Open Mir Shajid Hossain's card" [ref=e790] [cursor=pointer]:
                  - generic [ref=e791]:
                    - generic "Football" [ref=e796]: Plays Football and Volleyball
                    - generic [ref=e802]: Mir Shajid Hossain
              - listitem [ref=e804]:
                - button "Open Mishon Siddique's card" [ref=e806] [cursor=pointer]:
                  - generic [ref=e807]: Mishon Siddique
              - listitem [ref=e814]:
                - button "Open Mohammad Redoun's card" [ref=e816] [cursor=pointer]:
                  - generic [ref=e817]: Mohammad Redoun
              - listitem [ref=e824]:
                - button "Open Mohammad Tahsin Montasir's card" [ref=e826] [cursor=pointer]:
                  - generic [ref=e827]: Mohammad Tahsin Montasir
              - listitem [ref=e834]:
                - button "Open Muhammed Sadman Wafi's card" [ref=e836] [cursor=pointer]:
                  - generic [ref=e837]: Muhammed Sadman Wafi
              - listitem [ref=e844]:
                - button "Open Muhtasin Osman Safin's card" [ref=e846] [cursor=pointer]:
                  - generic [ref=e847]: Muhtasin Osman Safin
              - listitem [ref=e854]:
                - button "Open Munjurul Ahsan's card" [ref=e856] [cursor=pointer]:
                  - generic [ref=e857]:
                    - generic "Football" [ref=e862]: Plays Football
                    - generic [ref=e868]: Munjurul Ahsan
              - listitem [ref=e870]:
                - button "Open Muntamir Mahim's card" [ref=e872] [cursor=pointer]:
                  - generic [ref=e873]: Muntamir Mahim
              - listitem [ref=e880]:
                - button "Open Musfiqur Rahman Emon's card" [ref=e882] [cursor=pointer]:
                  - generic [ref=e883]: Musfiqur Rahman Emon
              - listitem [ref=e890]:
                - button "Open N M Atik Rashed Khan's card" [ref=e892] [cursor=pointer]:
                  - generic [ref=e893]: N M Atik Rashed Khan
              - listitem [ref=e900]:
                - button "Open Nusaiba Nowal Tanha's card" [ref=e902] [cursor=pointer]:
                  - generic [ref=e903]: Nusaiba Nowal Tanha
              - listitem [ref=e910]:
                - button "Open Omar Faruque Sifat's card" [ref=e912] [cursor=pointer]:
                  - generic [ref=e913]: Omar Faruque Sifat
              - listitem [ref=e920]:
                - button "Open Qazi Faiyaad Ayman's card" [ref=e922] [cursor=pointer]:
                  - generic [ref=e923]: Qazi Faiyaad Ayman
              - listitem [ref=e930]:
                - button "Open Rahmatul Hamim's card" [ref=e932] [cursor=pointer]:
                  - generic [ref=e933]: Rahmatul Hamim
              - listitem [ref=e940]:
                - button "Open Robet Tanjim's card" [ref=e942] [cursor=pointer]:
                  - generic [ref=e943]: Robet Tanjim
              - listitem [ref=e950]:
                - button "Open Rufaida Binty Kabir's card" [ref=e952] [cursor=pointer]:
                  - generic [ref=e953]: Rufaida Binty Kabir
              - listitem [ref=e960]:
                - button "Open S M Nayeem Al Rafi's card" [ref=e962] [cursor=pointer]:
                  - generic [ref=e963]: S M Nayeem Al Rafi
              - listitem [ref=e970]:
                - button "Open Saddam Hossain's card" [ref=e972] [cursor=pointer]:
                  - generic [ref=e973]: Saddam Hossain
              - listitem [ref=e980]:
                - button "Open Sadman Rahman Zidan's card" [ref=e982] [cursor=pointer]:
                  - generic [ref=e983]: Sadman Rahman Zidan
              - listitem [ref=e990]:
                - button "Open Saidul Islam Jayed's card" [ref=e992] [cursor=pointer]:
                  - generic [ref=e993]: Saidul Islam Jayed
              - listitem [ref=e1000]:
                - button "Open Sakib Ahammad's card" [ref=e1002] [cursor=pointer]:
                  - generic [ref=e1003]: Sakib Ahammad
              - listitem [ref=e1010]:
                - button "Open Samira Rahaman's card" [ref=e1012] [cursor=pointer]:
                  - generic [ref=e1013]: Samira Rahaman
              - listitem [ref=e1020]:
                - button "Open Sanjida Afrin Kontho's card" [ref=e1022] [cursor=pointer]:
                  - generic [ref=e1023]: Sanjida Afrin Kontho
              - listitem [ref=e1030]:
                - button "Open Shafkat Hossain's card" [ref=e1032] [cursor=pointer]:
                  - generic [ref=e1033]: Shafkat Hossain
              - listitem [ref=e1040]:
                - button "Open Shahjalal Sizan's card" [ref=e1042] [cursor=pointer]:
                  - generic [ref=e1043]:
                    - generic "Football" [ref=e1048]: Plays Football
                    - generic [ref=e1054]: Shahjalal Sizan
              - listitem [ref=e1056]:
                - button "Open Sheikh Ahnaf Rahman's card" [ref=e1058] [cursor=pointer]:
                  - generic [ref=e1059]: Sheikh Ahnaf Rahman
              - listitem [ref=e1066]:
                - button "Open Sifat Ullah Saikat's card" [ref=e1068] [cursor=pointer]:
                  - generic [ref=e1069]: Sifat Ullah Saikat
              - listitem [ref=e1076]:
                - button "Open Sohanur Rahman Sohan's card" [ref=e1078] [cursor=pointer]:
                  - generic [ref=e1079]: Sohanur Rahman Sohan
              - listitem [ref=e1086]:
                - button "Open Tahsin Rahman's card" [ref=e1088] [cursor=pointer]:
                  - generic [ref=e1089]: Tahsin Rahman
              - listitem [ref=e1096]:
                - button "Open Talha Khalil Joy's card" [ref=e1098] [cursor=pointer]:
                  - generic [ref=e1099]: Talha Khalil Joy
              - listitem [ref=e1106]:
                - button "Open Tasnim Hassan Taj Khan's card" [ref=e1108] [cursor=pointer]:
                  - generic [ref=e1109]: Tasnim Hassan Taj Khan
        - region "Want your own card?" [ref=e1116]:
          - generic [ref=e1117]:
            - generic [ref=e1118]: Your photo here
            - generic [ref=e1125]:
              - heading "Want your own card?" [level=2] [ref=e1126]
              - paragraph [ref=e1127]: Panel elections are held every year. Ask the panel how nominations work.
              - generic [ref=e1128]:
                - link "Ask the panel" [ref=e1130] [cursor=pointer]:
                  - /url: /contact?topic=other&to=Panel
                - link "See past panels" [ref=e1133] [cursor=pointer]:
                  - /url: /alumni
    - contentinfo [ref=e1136]:
      - generic [ref=e1137]:
        - link [ref=e1138] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e1140]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e1141]:
          - list [ref=e1142]:
            - listitem [ref=e1143]:
              - link "Events" [ref=e1144] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e1145]:
              - link "Teams" [ref=e1146] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e1147]:
              - link "Achievements" [ref=e1148] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e1149]:
              - link "Members" [ref=e1150] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e1151]:
              - link "Alumni" [ref=e1152] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e1153]:
              - link "Blog" [ref=e1154] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e1155]:
              - link "About" [ref=e1156] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e1157]:
              - link "Contact" [ref=e1158] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e1159]:
        - paragraph [ref=e1160]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e1162] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e1163]
  - button "Interface sounds" [ref=e1164] [cursor=pointer]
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