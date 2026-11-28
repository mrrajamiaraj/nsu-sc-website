# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /teams/football-men >> no serious or critical accessibility issues
- Location: qa\e2e\responsive.spec.ts:101:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (43)",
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
        - region "NSU Football Men's squad" [ref=e79]:
          - generic [ref=e91]:
            - link "All squads" [ref=e92] [cursor=pointer]:
              - /url: /teams?sport=football&g=men
            - generic [ref=e95]:
              - generic [ref=e96]:
                - paragraph [ref=e97]: Football · Men
                - heading "NSU Football Men's squad" [level=1] [ref=e98]:
                  - text: NSU Football
                  - generic [ref=e99]: Men's squad
              - generic [ref=e100]:
                - generic [ref=e101]:
                  - generic [ref=e102]:
                    - term [ref=e103]: Players
                    - definition [ref=e104]: "36"
                  - generic [ref=e105]:
                    - term [ref=e106]: Captain
                    - definition [ref=e107]: To be announced
                  - generic [ref=e108]:
                    - term [ref=e109]: Manager
                    - definition [ref=e110]: Eraj Chowdhury
                  - generic [ref=e111]:
                    - term [ref=e112]: Last result
                    - definition [ref=e113]:
                      - link "Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e114] [cursor=pointer]:
                        - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
                - button "Team photo" [ref=e115] [cursor=pointer]
          - group "Line-up" [ref=e124]:
            - list [ref=e125]:
              - listitem [ref=e126]:
                - button "Raiyan Chowdhury Mahee, Right Winger" [ref=e128] [cursor=pointer]
              - listitem [ref=e130]:
                - button "MD Faiyaz Tahsin, Striker" [ref=e132] [cursor=pointer]
              - listitem [ref=e134]:
                - button "Shahjalal sizan, Striker" [ref=e136] [cursor=pointer]
              - listitem [ref=e138]:
                - button "Mahiat Shan, Left Winger" [ref=e140] [cursor=pointer]
              - listitem [ref=e142]:
                - button "Adib Ahmad Choudhury, Attacking Midfielder" [ref=e144] [cursor=pointer]
              - listitem [ref=e146]:
                - button "Rashid Abrar Sharar, Defensive Midfielder" [ref=e148] [cursor=pointer]
              - listitem [ref=e150]:
                - button "Abir Ahmed, Attacking Midfielder" [ref=e152] [cursor=pointer]
              - listitem [ref=e154]:
                - button "Md. jeaul Islam seam, Central Midfielder" [ref=e156] [cursor=pointer]
              - listitem [ref=e158]:
                - button "Sohali Sakib, Defensive Midfielder" [ref=e160] [cursor=pointer]
              - listitem [ref=e162]:
                - button "Aroa Ghosh, Central Midfielder" [ref=e164] [cursor=pointer]
              - listitem [ref=e166]:
                - button "Sakibul Hassan Joy, Central Midfielder" [ref=e168] [cursor=pointer]
              - listitem [ref=e170]:
                - button "Shahriar Khan Fahim, Central Midfielder" [ref=e172] [cursor=pointer]
              - listitem [ref=e174]:
                - button "Abdul Ahad, Central Midfielder" [ref=e176] [cursor=pointer]
              - listitem [ref=e178]:
                - button "Md. Sefat Rahman, Attacking Midfielder" [ref=e180] [cursor=pointer]
              - listitem [ref=e182]:
                - button "Mir Masud, Central Midfielder" [ref=e184] [cursor=pointer]
              - listitem [ref=e186]:
                - button "MD. Sidratul Muntaha (Nion), Striker" [ref=e188] [cursor=pointer]
              - listitem [ref=e190]:
                - button "Mubashwir Alam Rawfin, Striker" [ref=e192] [cursor=pointer]
              - listitem [ref=e194]:
                - button "Akib Ahmed Jarif, Left Winger" [ref=e196] [cursor=pointer]
            - list [ref=e198]:
              - listitem [ref=e199]:
                - button "Gouhar Mozammel Hoque, Attacking Midfielder" [ref=e201] [cursor=pointer]
              - listitem [ref=e203]:
                - button "Sajjadul Hasan Rafin, Centre Back" [ref=e205] [cursor=pointer]
              - listitem [ref=e207]:
                - button "Ashadul Hasan, Centre Back" [ref=e209] [cursor=pointer]
              - listitem [ref=e211]:
                - button "Tangid al shohartha, Wing Back" [ref=e213] [cursor=pointer]
              - listitem [ref=e215]:
                - button "Munjurul Ahsan, Right Back" [ref=e217] [cursor=pointer]
              - listitem [ref=e219]:
                - button "Md. Ahsan Ankon, Wing Back" [ref=e221] [cursor=pointer]
              - listitem [ref=e223]:
                - button "Nahfid Manzur, Goalkeeper" [ref=e225] [cursor=pointer]
              - listitem [ref=e227]:
                - button "Amanul Islam, Goalkeeper" [ref=e229] [cursor=pointer]
              - listitem [ref=e231]:
                - button "Kazi Raiyan Ahsan, Goalkeeper" [ref=e233] [cursor=pointer]
              - listitem [ref=e235]:
                - button "Mahir Shariar, Goalkeeper" [ref=e237] [cursor=pointer]
              - listitem [ref=e239]:
                - button "Al Shahriar Miraj, Goalkeeper" [ref=e241] [cursor=pointer]
              - listitem [ref=e243]:
                - button "Md. Al Adal, Goalkeeper" [ref=e245] [cursor=pointer]
              - listitem [ref=e247]:
                - button "Isha Bin Mahmud Mahi, Goalkeeper" [ref=e249] [cursor=pointer]
              - listitem [ref=e251]:
                - button "Mohammad Shadman Islam, Left Back" [ref=e253] [cursor=pointer]
              - listitem [ref=e255]:
                - button "MD. Yousuf Naser shanto, Left Back" [ref=e257] [cursor=pointer]
              - listitem [ref=e259]:
                - button "Rawnak Hassan Khan, Centre Back" [ref=e261] [cursor=pointer]
              - listitem [ref=e263]:
                - button "Mir Shajid Hossain, Wing Back" [ref=e265] [cursor=pointer]
              - listitem [ref=e267]:
                - button "Ahmed Saifullah, Wing Back" [ref=e269] [cursor=pointer]
        - generic [ref=e272]:
          - navigation "Team sheet" [ref=e274]:
            - generic [ref=e275]:
              - button "Goalkeepers 7" [ref=e276] [cursor=pointer]
              - button "Defenders 10" [ref=e278] [cursor=pointer]
              - button "Midfielders 12" [ref=e279] [cursor=pointer]
              - button "Forwards 7" [ref=e280] [cursor=pointer]
              - button "Staff 7" [ref=e281] [cursor=pointer]
          - generic [ref=e282]:
            - generic [ref=e283]:
              - generic [ref=e284]: Search players
              - searchbox "Search players" [ref=e285]
            - group "View" [ref=e286]:
              - button "Grid" [pressed] [ref=e287] [cursor=pointer]
              - button "List" [ref=e294] [cursor=pointer]
          - paragraph [ref=e296]
          - generic [ref=e297]:
            - region "Goalkeepers 7" [ref=e298]:
              - heading "Goalkeepers 7" [level=2] [ref=e299]:
                - text: Goalkeepers
                - generic [ref=e300]: "7"
              - list [ref=e302]:
                - listitem [ref=e303]:
                  - button "Mahir Shariar, Goalkeeper" [ref=e305] [cursor=pointer]:
                    - generic [ref=e307]: "21"
                    - generic [aria-hidden] [ref=e312]:
                      - generic [ref=e313]:
                        - generic [ref=e314]: Goalkeeper
                        - generic [ref=e315]: Mahir Shariar
                      - generic [ref=e316]: Stats coming soon
                - listitem [ref=e317]:
                  - button "Kazi Raiyan Ahsan, Goalkeeper" [ref=e319] [cursor=pointer]:
                    - generic [ref=e321]: "1"
                    - generic [aria-hidden] [ref=e326]:
                      - generic [ref=e327]:
                        - generic [ref=e328]: Goalkeeper
                        - generic [ref=e329]: Kazi Raiyan Ahsan
                      - generic [ref=e330]: Stats coming soon
                - listitem [ref=e331]:
                  - button "Al Shahriar Miraj, Goalkeeper" [ref=e333] [cursor=pointer]:
                    - generic [ref=e335]: "1"
                    - generic [aria-hidden] [ref=e340]:
                      - generic [ref=e341]:
                        - generic [ref=e342]: Goalkeeper
                        - generic [ref=e343]: Al Shahriar Miraj
                      - generic [ref=e344]: Stats coming soon
                - listitem [ref=e345]:
                  - button "Amanul Islam, Goalkeeper" [ref=e347] [cursor=pointer]:
                    - generic [ref=e349]: "1"
                    - generic [aria-hidden] [ref=e354]:
                      - generic [ref=e355]:
                        - generic [ref=e356]: Goalkeeper
                        - generic [ref=e357]: Amanul Islam
                      - generic [ref=e358]: Stats coming soon
                - listitem [ref=e359]:
                  - button "Md. Al Adal, Goalkeeper" [ref=e361] [cursor=pointer]:
                    - generic [ref=e363]: "1"
                    - generic [aria-hidden] [ref=e368]:
                      - generic [ref=e369]:
                        - generic [ref=e370]: Goalkeeper
                        - generic [ref=e371]: Md. Al Adal
                      - generic [ref=e372]: Stats coming soon
                - listitem [ref=e373]:
                  - button "Nahfid Manzur, Goalkeeper" [ref=e375] [cursor=pointer]:
                    - generic [ref=e377]: "23"
                    - generic [aria-hidden] [ref=e382]:
                      - generic [ref=e383]:
                        - generic [ref=e384]: Goalkeeper
                        - generic [ref=e385]: Nahfid Manzur
                      - generic [ref=e386]: Stats coming soon
                - listitem [ref=e387]:
                  - button "Isha Bin Mahmud Mahi, Goalkeeper" [ref=e389] [cursor=pointer]:
                    - generic [ref=e391]: "1"
                    - generic [aria-hidden] [ref=e396]:
                      - generic [ref=e397]:
                        - generic [ref=e398]: Goalkeeper
                        - generic [ref=e399]: Isha Bin Mahmud Mahi
                      - generic [ref=e400]: Stats coming soon
            - region "Defenders 10" [ref=e401]:
              - heading "Defenders 10" [level=2] [ref=e402]:
                - text: Defenders
                - generic [ref=e403]: "10"
              - list [ref=e405]:
                - listitem [ref=e406]:
                  - button "Md. Ahsan Ankon, Wing Back" [ref=e408] [cursor=pointer]:
                    - generic [ref=e410]: "18"
                    - generic [aria-hidden] [ref=e415]:
                      - generic [ref=e416]:
                        - generic [ref=e417]: Wing Back
                        - generic [ref=e418]: Md. Ahsan Ankon
                      - generic [ref=e419]: Stats coming soon
                - listitem [ref=e420]:
                  - button "Mohammad Shadman Islam, Left Back" [ref=e422] [cursor=pointer]:
                    - generic [ref=e424]: "17"
                    - generic [aria-hidden] [ref=e429]:
                      - generic [ref=e430]:
                        - generic [ref=e431]: Left Back
                        - generic [ref=e432]: Mohammad Shadman Islam
                      - generic [ref=e433]: Stats coming soon
                - listitem [ref=e434]:
                  - button "Munjurul Ahsan, Right Back" [ref=e436] [cursor=pointer]:
                    - generic [ref=e438]: "6"
                    - generic [aria-hidden] [ref=e443]:
                      - generic [ref=e444]:
                        - generic [ref=e445]: Right Back
                        - generic [ref=e446]: Munjurul Ahsan
                      - generic [ref=e447]: Stats coming soon
                - listitem [ref=e448]:
                  - button "MD. Yousuf Naser shanto, Left Back" [ref=e450] [cursor=pointer]:
                    - generic [ref=e452]: "19"
                    - generic [aria-hidden] [ref=e457]:
                      - generic [ref=e458]:
                        - generic [ref=e459]: Left Back
                        - generic [ref=e460]: MD. Yousuf Naser shanto
                      - generic [ref=e461]: Stats coming soon
                - listitem [ref=e462]:
                  - button "Tangid al shohartha, Wing Back" [ref=e464] [cursor=pointer]:
                    - generic [ref=e466]: "18"
                    - generic [aria-hidden] [ref=e471]:
                      - generic [ref=e472]:
                        - generic [ref=e473]: Wing Back
                        - generic [ref=e474]: Tangid al shohartha
                      - generic [ref=e475]: Stats coming soon
                - listitem [ref=e476]:
                  - button "Rawnak Hassan Khan, Centre Back" [ref=e478] [cursor=pointer]:
                    - generic [ref=e480]: "4"
                    - generic [aria-hidden] [ref=e485]:
                      - generic [ref=e486]:
                        - generic [ref=e487]: Centre Back
                        - generic [ref=e488]: Rawnak Hassan Khan
                      - generic [ref=e489]: Stats coming soon
                - listitem [ref=e490]:
                  - button "Ashadul Hasan, Centre Back" [ref=e492] [cursor=pointer]:
                    - generic [ref=e494]: "4"
                    - generic [aria-hidden] [ref=e499]:
                      - generic [ref=e500]:
                        - generic [ref=e501]: Centre Back
                        - generic [ref=e502]: Ashadul Hasan
                      - generic [ref=e503]: Stats coming soon
                - listitem [ref=e504]:
                  - button "Mir Shajid Hossain, Wing Back" [ref=e506] [cursor=pointer]:
                    - generic [ref=e508]: "7"
                    - generic [aria-hidden] [ref=e513]:
                      - generic [ref=e514]:
                        - generic [ref=e515]: Wing Back
                        - generic [ref=e516]: Mir Shajid Hossain
                      - generic [ref=e517]: Stats coming soon
                - listitem [ref=e518]:
                  - button "Sajjadul Hasan Rafin, Centre Back" [ref=e520] [cursor=pointer]:
                    - generic [ref=e522]: "6"
                    - generic [aria-hidden] [ref=e527]:
                      - generic [ref=e528]:
                        - generic [ref=e529]: Centre Back
                        - generic [ref=e530]: Sajjadul Hasan Rafin
                      - generic [ref=e531]: Stats coming soon
                - listitem [ref=e532]:
                  - button "Ahmed Saifullah, Wing Back" [ref=e534] [cursor=pointer]:
                    - generic [ref=e536]: "15"
                    - generic [aria-hidden] [ref=e541]:
                      - generic [ref=e542]:
                        - generic [ref=e543]: Wing Back
                        - generic [ref=e544]: Ahmed Saifullah
                      - generic [ref=e545]: Stats coming soon
            - region "Midfielders 12" [ref=e546]:
              - heading "Midfielders 12" [level=2] [ref=e547]:
                - text: Midfielders
                - generic [ref=e548]: "12"
              - list [ref=e550]:
                - listitem [ref=e551]:
                  - button "Gouhar Mozammel Hoque, Attacking Midfielder" [ref=e553] [cursor=pointer]:
                    - generic [ref=e555]: "19"
                    - generic [aria-hidden] [ref=e560]:
                      - generic [ref=e561]:
                        - generic [ref=e562]: Attacking Midfielder
                        - generic [ref=e563]: Gouhar Mozammel Hoque
                      - generic [ref=e564]: Stats coming soon
                - listitem [ref=e565]:
                  - button "Aroa Ghosh, Central Midfielder" [ref=e567] [cursor=pointer]:
                    - generic [ref=e569]: "8"
                    - generic [aria-hidden] [ref=e574]:
                      - generic [ref=e575]:
                        - generic [ref=e576]: Central Midfielder
                        - generic [ref=e577]: Aroa Ghosh
                      - generic [ref=e578]: Stats coming soon
                - listitem [ref=e579]:
                  - button "Sohali Sakib, Defensive Midfielder" [ref=e581] [cursor=pointer]:
                    - generic [ref=e583]: "10"
                    - generic [aria-hidden] [ref=e588]:
                      - generic [ref=e589]:
                        - generic [ref=e590]: Defensive Midfielder
                        - generic [ref=e591]: Sohali Sakib
                      - generic [ref=e592]: Stats coming soon
                - listitem [ref=e593]:
                  - button "Sakibul Hassan Joy, Central Midfielder" [ref=e595] [cursor=pointer]:
                    - generic [ref=e597]: "6"
                    - generic [aria-hidden] [ref=e602]:
                      - generic [ref=e603]:
                        - generic [ref=e604]: Central Midfielder
                        - generic [ref=e605]: Sakibul Hassan Joy
                      - generic [ref=e606]: Stats coming soon
                - listitem [ref=e607]:
                  - button "Md. jeaul Islam seam, Central Midfielder" [ref=e609] [cursor=pointer]:
                    - generic [ref=e611]: "11"
                    - generic [aria-hidden] [ref=e616]:
                      - generic [ref=e617]:
                        - generic [ref=e618]: Central Midfielder
                        - generic [ref=e619]: Md. jeaul Islam seam
                      - generic [ref=e620]: Stats coming soon
                - listitem [ref=e621]:
                  - button "Shahriar Khan Fahim, Central Midfielder" [ref=e623] [cursor=pointer]:
                    - generic [ref=e625]: "17"
                    - generic [aria-hidden] [ref=e630]:
                      - generic [ref=e631]:
                        - generic [ref=e632]: Central Midfielder
                        - generic [ref=e633]: Shahriar Khan Fahim
                      - generic [ref=e634]: Stats coming soon
                - listitem [ref=e635]:
                  - button "Abir Ahmed, Attacking Midfielder" [ref=e637] [cursor=pointer]:
                    - generic [ref=e639]: "10"
                    - generic [aria-hidden] [ref=e644]:
                      - generic [ref=e645]:
                        - generic [ref=e646]: Attacking Midfielder
                        - generic [ref=e647]: Abir Ahmed
                      - generic [ref=e648]: Stats coming soon
                - listitem [ref=e649]:
                  - button "Abdul Ahad, Central Midfielder" [ref=e651] [cursor=pointer]:
                    - generic [ref=e653]: "10"
                    - generic [aria-hidden] [ref=e658]:
                      - generic [ref=e659]:
                        - generic [ref=e660]: Central Midfielder
                        - generic [ref=e661]: Abdul Ahad
                      - generic [ref=e662]: Stats coming soon
                - listitem [ref=e663]:
                  - button "Rashid Abrar Sharar, Defensive Midfielder" [ref=e665] [cursor=pointer]:
                    - generic [ref=e667]: "8"
                    - generic [aria-hidden] [ref=e672]:
                      - generic [ref=e673]:
                        - generic [ref=e674]: Defensive Midfielder
                        - generic [ref=e675]: Rashid Abrar Sharar
                      - generic [ref=e676]: Stats coming soon
                - listitem [ref=e677]:
                  - button "Md. Sefat Rahman, Attacking Midfielder" [ref=e679] [cursor=pointer]:
                    - generic [ref=e681]: "9"
                    - generic [aria-hidden] [ref=e686]:
                      - generic [ref=e687]:
                        - generic [ref=e688]: Attacking Midfielder
                        - generic [ref=e689]: Md. Sefat Rahman
                      - generic [ref=e690]: Stats coming soon
                - listitem [ref=e691]:
                  - button "Adib Ahmad Choudhury, Attacking Midfielder" [ref=e693] [cursor=pointer]:
                    - generic [ref=e695]: "11"
                    - generic [aria-hidden] [ref=e700]:
                      - generic [ref=e701]:
                        - generic [ref=e702]: Attacking Midfielder
                        - generic [ref=e703]: Adib Ahmad Choudhury
                      - generic [ref=e704]: Stats coming soon
                - listitem [ref=e705]:
                  - button "Mir Masud, Central Midfielder" [ref=e707] [cursor=pointer]:
                    - generic [ref=e709]: "5"
                    - generic [aria-hidden] [ref=e714]:
                      - generic [ref=e715]:
                        - generic [ref=e716]: Central Midfielder
                        - generic [ref=e717]: Mir Masud
                      - generic [ref=e718]: Stats coming soon
            - region "Forwards 7" [ref=e719]:
              - heading "Forwards 7" [level=2] [ref=e720]:
                - text: Forwards
                - generic [ref=e721]: "7"
              - list [ref=e723]:
                - listitem [ref=e724]:
                  - button "Mahiat Shan, Left Winger" [ref=e726] [cursor=pointer]:
                    - generic [ref=e728]: "7"
                    - generic [aria-hidden] [ref=e733]:
                      - generic [ref=e734]:
                        - generic [ref=e735]: Left Winger
                        - generic [ref=e736]: Mahiat Shan
                      - generic [ref=e737]: Stats coming soon
                - listitem [ref=e738]:
                  - button "MD. Sidratul Muntaha (Nion), Striker" [ref=e740] [cursor=pointer]:
                    - generic [ref=e742]: "22"
                    - generic [aria-hidden] [ref=e747]:
                      - generic [ref=e748]:
                        - generic [ref=e749]: Striker
                        - generic [ref=e750]: MD. Sidratul Muntaha (Nion)
                      - generic [ref=e751]: Stats coming soon
                - listitem [ref=e752]:
                  - button "Shahjalal sizan, Striker" [ref=e754] [cursor=pointer]:
                    - generic [ref=e756]: "21"
                    - generic [aria-hidden] [ref=e761]:
                      - generic [ref=e762]:
                        - generic [ref=e763]: Striker
                        - generic [ref=e764]: Shahjalal sizan
                      - generic [ref=e765]: Stats coming soon
                - listitem [ref=e766]:
                  - button "Mubashwir Alam Rawfin, Striker" [ref=e768] [cursor=pointer]:
                    - generic [ref=e770]: "11"
                    - generic [aria-hidden] [ref=e775]:
                      - generic [ref=e776]:
                        - generic [ref=e777]: Striker
                        - generic [ref=e778]: Mubashwir Alam Rawfin
                      - generic [ref=e779]: Stats coming soon
                - listitem [ref=e780]:
                  - button "MD Faiyaz Tahsin, Striker" [ref=e782] [cursor=pointer]:
                    - generic [ref=e784]: "10"
                    - generic [aria-hidden] [ref=e789]:
                      - generic [ref=e790]:
                        - generic [ref=e791]: Striker
                        - generic [ref=e792]: MD Faiyaz Tahsin
                      - generic [ref=e793]: Stats coming soon
                - listitem [ref=e794]:
                  - button "Akib Ahmed Jarif, Left Winger" [ref=e796] [cursor=pointer]:
                    - generic [ref=e798]: "80"
                    - generic [aria-hidden] [ref=e803]:
                      - generic [ref=e804]:
                        - generic [ref=e805]: Left Winger
                        - generic [ref=e806]: Akib Ahmed Jarif
                      - generic [ref=e807]: Stats coming soon
                - listitem [ref=e808]:
                  - button "Raiyan Chowdhury Mahee, Right Winger" [ref=e810] [cursor=pointer]:
                    - generic [ref=e812]: "21"
                    - generic [aria-hidden] [ref=e817]:
                      - generic [ref=e818]:
                        - generic [ref=e819]: Right Winger
                        - generic [ref=e820]: Raiyan Chowdhury Mahee
                      - generic [ref=e821]: Stats coming soon
            - region "Staff 7" [ref=e822]:
              - heading "Staff 7" [level=2] [ref=e823]:
                - text: Staff
                - generic [ref=e824]: "7"
              - list [ref=e826]:
                - listitem [ref=e827]:
                  - button "Eraj Chowdhury, Team Manager" [ref=e828] [cursor=pointer]:
                    - generic [ref=e832]:
                      - generic [ref=e833]: Team Manager
                      - generic [ref=e834]: Eraj Chowdhury
                - listitem [ref=e835]:
                  - button "Abraar Mahmud Chowdhury, Team In-Charge" [ref=e836] [cursor=pointer]:
                    - generic [ref=e840]:
                      - generic [ref=e841]: Team In-Charge
                      - generic [ref=e842]: Abraar Mahmud Chowdhury
                - listitem [ref=e843]:
                  - button "Amlan Chakraborty, Team In-Charge" [ref=e844] [cursor=pointer]:
                    - generic [ref=e848]:
                      - generic [ref=e849]: Team In-Charge
                      - generic [ref=e850]: Amlan Chakraborty
                - listitem [ref=e851]:
                  - button "Ihsas Bin Jahangir, Team In-Charge" [ref=e852] [cursor=pointer]:
                    - generic [ref=e856]:
                      - generic [ref=e857]: Team In-Charge
                      - generic [ref=e858]: Ihsas Bin Jahangir
                - listitem [ref=e859]:
                  - button "Mehrab Mathin, Team In-Charge" [ref=e860] [cursor=pointer]:
                    - generic [ref=e864]:
                      - generic [ref=e865]: Team In-Charge
                      - generic [ref=e866]: Mehrab Mathin
                - listitem [ref=e867]:
                  - button "Rafsan Alam Chowdhury, Team In-Charge" [ref=e868] [cursor=pointer]:
                    - generic [ref=e872]:
                      - generic [ref=e873]: Team In-Charge
                      - generic [ref=e874]: Rafsan Alam Chowdhury
                - listitem [ref=e875]:
                  - button "Zawadul Kabir, Team In-Charge" [ref=e876] [cursor=pointer]:
                    - generic [ref=e880]:
                      - generic [ref=e881]: Team In-Charge
                      - generic [ref=e882]: Zawadul Kabir
        - region "Record" [ref=e884]:
          - heading "Record" [level=2] [ref=e885]
          - list [ref=e886]:
            - listitem [ref=e887]:
              - link "Runners-up · 2024 Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e888] [cursor=pointer]:
                - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
                - generic [aria-hidden]: "2024"
                - generic [ref=e889]:
                  - text: Runners-up
                  - generic [ref=e896]: · 2024
                - generic [ref=e897]: Runners-up, BSL Inter-University Futsal Tournament 2024
            - listitem [ref=e898]:
              - link "Champions · 1997 Hat-trick champions, Intra NSU Football Tournament" [ref=e899] [cursor=pointer]:
                - /url: /achievements/hat-trick-champions-intra-nsu-football-1997
                - generic [aria-hidden]: "1997"
                - generic [ref=e900]:
                  - text: Champions
                  - generic [ref=e907]: · 1997
                - generic [ref=e908]: Hat-trick champions, Intra NSU Football Tournament
          - paragraph [ref=e909]: Results will appear here after the next tournament.
        - region "Want to play football for NSU?" [ref=e910]:
          - generic [ref=e911]:
            - generic [ref=e912]:
              - heading "Want to play football for NSU?" [level=2] [ref=e913]
              - paragraph [ref=e914]: Fill in the sign-up form and the panel will contact you about trials for your sport.
            - generic [ref=e915]:
              - link "Join football trials (opens the sign-up form)" [ref=e917] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
                - text: Join football trials
                - generic [ref=e920]: (opens the sign-up form)
              - link "Ask about this squad" [ref=e921] [cursor=pointer]:
                - /url: /contact?topic=trials&squad=Football%20Male#contact-form
    - contentinfo [ref=e922]:
      - generic [ref=e923]:
        - link [ref=e924] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e926]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e927]:
          - list [ref=e928]:
            - listitem [ref=e929]:
              - link "Events" [ref=e930] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e931]:
              - link "Teams" [ref=e932] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e933]:
              - link "Achievements" [ref=e934] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e935]:
              - link "Members" [ref=e936] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e937]:
              - link "Alumni" [ref=e938] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e939]:
              - link "Blog" [ref=e940] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e941]:
              - link "About" [ref=e942] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e943]:
              - link "Contact" [ref=e944] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e945]:
        - paragraph [ref=e946]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e948] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e949]
  - button "Interface sounds" [ref=e950] [cursor=pointer]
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