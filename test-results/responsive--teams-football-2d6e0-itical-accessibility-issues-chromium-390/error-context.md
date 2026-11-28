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
        - button "Menu" [ref=e9] [cursor=pointer]
    - main [ref=e11]:
      - generic [ref=e15]:
        - region "NSU Football Men's squad" [ref=e16]:
          - generic [ref=e28]:
            - link "All squads" [ref=e29] [cursor=pointer]:
              - /url: /teams?sport=football&g=men
            - generic [ref=e32]:
              - generic [ref=e33]:
                - paragraph [ref=e34]: Football · Men
                - heading "NSU Football Men's squad" [level=1] [ref=e35]:
                  - text: NSU Football
                  - generic [ref=e36]: Men's squad
              - generic [ref=e37]:
                - generic [ref=e38]:
                  - generic [ref=e39]:
                    - term [ref=e40]: Players
                    - definition [ref=e41]: "36"
                  - generic [ref=e42]:
                    - term [ref=e43]: Captain
                    - definition [ref=e44]: To be announced
                  - generic [ref=e45]:
                    - term [ref=e46]: Manager
                    - definition [ref=e47]: Eraj Chowdhury
                  - generic [ref=e48]:
                    - term [ref=e49]: Last result
                    - definition [ref=e50]:
                      - link "Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e51] [cursor=pointer]:
                        - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
                - button "Team photo" [ref=e52] [cursor=pointer]
          - generic [ref=e61]:
            - list "Line-up" [ref=e62]:
              - listitem [ref=e63]:
                - button "Mahir Shariar, Goalkeeper" [pressed] [ref=e64] [cursor=pointer]
              - listitem [ref=e66]:
                - button "Kazi Raiyan Ahsan, Goalkeeper" [ref=e67] [cursor=pointer]
              - listitem [ref=e69]:
                - button "Al Shahriar Miraj, Goalkeeper" [ref=e70] [cursor=pointer]
              - listitem [ref=e72]:
                - button "Amanul Islam, Goalkeeper" [ref=e73] [cursor=pointer]
              - listitem [ref=e75]:
                - button "Md. Al Adal, Goalkeeper" [ref=e76] [cursor=pointer]
              - listitem [ref=e78]:
                - button "Nahfid Manzur, Goalkeeper" [ref=e79] [cursor=pointer]
              - listitem [ref=e81]:
                - button "Isha Bin Mahmud Mahi, Goalkeeper" [ref=e82] [cursor=pointer]
              - listitem [ref=e84]:
                - button "Md. Ahsan Ankon, Wing Back" [ref=e85] [cursor=pointer]
              - listitem [ref=e87]:
                - button "Mohammad Shadman Islam, Left Back" [ref=e88] [cursor=pointer]
              - listitem [ref=e90]:
                - button "Munjurul Ahsan, Right Back" [ref=e91] [cursor=pointer]
              - listitem [ref=e93]:
                - button "MD. Yousuf Naser shanto, Left Back" [ref=e94] [cursor=pointer]
              - listitem [ref=e96]:
                - button "Tangid al shohartha, Wing Back" [ref=e97] [cursor=pointer]
              - listitem [ref=e99]:
                - button "Rawnak Hassan Khan, Centre Back" [ref=e100] [cursor=pointer]
              - listitem [ref=e102]:
                - button "Ashadul Hasan, Centre Back" [ref=e103] [cursor=pointer]
              - listitem [ref=e105]:
                - button "Mir Shajid Hossain, Wing Back" [ref=e106] [cursor=pointer]
              - listitem [ref=e108]:
                - button "Sajjadul Hasan Rafin, Centre Back" [ref=e109] [cursor=pointer]
              - listitem [ref=e111]:
                - button "Ahmed Saifullah, Wing Back" [ref=e112] [cursor=pointer]
              - listitem [ref=e114]:
                - button "Gouhar Mozammel Hoque, Attacking Midfielder" [ref=e115] [cursor=pointer]
              - listitem [ref=e117]:
                - button "Aroa Ghosh, Central Midfielder" [ref=e118] [cursor=pointer]
              - listitem [ref=e120]:
                - button "Sohali Sakib, Defensive Midfielder" [ref=e121] [cursor=pointer]
              - listitem [ref=e123]:
                - button "Sakibul Hassan Joy, Central Midfielder" [ref=e124] [cursor=pointer]
              - listitem [ref=e126]:
                - button "Md. jeaul Islam seam, Central Midfielder" [ref=e127] [cursor=pointer]
              - listitem [ref=e129]:
                - button "Shahriar Khan Fahim, Central Midfielder" [ref=e130] [cursor=pointer]
              - listitem [ref=e132]:
                - button "Abir Ahmed, Attacking Midfielder" [ref=e133] [cursor=pointer]
              - listitem [ref=e135]:
                - button "Abdul Ahad, Central Midfielder" [ref=e136] [cursor=pointer]
              - listitem [ref=e138]:
                - button "Rashid Abrar Sharar, Defensive Midfielder" [ref=e139] [cursor=pointer]
              - listitem [ref=e141]:
                - button "Md. Sefat Rahman, Attacking Midfielder" [ref=e142] [cursor=pointer]
              - listitem [ref=e144]:
                - button "Adib Ahmad Choudhury, Attacking Midfielder" [ref=e145] [cursor=pointer]
              - listitem [ref=e147]:
                - button "Mir Masud, Central Midfielder" [ref=e148] [cursor=pointer]
              - listitem [ref=e150]:
                - button "Mahiat Shan, Left Winger" [ref=e151] [cursor=pointer]
              - listitem [ref=e153]:
                - button "MD. Sidratul Muntaha (Nion), Striker" [ref=e154] [cursor=pointer]
              - listitem [ref=e156]:
                - button "Shahjalal sizan, Striker" [ref=e157] [cursor=pointer]
              - listitem [ref=e159]:
                - button "Mubashwir Alam Rawfin, Striker" [ref=e160] [cursor=pointer]
              - listitem [ref=e162]:
                - button "MD Faiyaz Tahsin, Striker" [ref=e163] [cursor=pointer]
              - listitem [ref=e165]:
                - button "Akib Ahmed Jarif, Left Winger" [ref=e166] [cursor=pointer]
              - listitem [ref=e168]:
                - button "Raiyan Chowdhury Mahee, Right Winger" [ref=e169] [cursor=pointer]
            - paragraph [ref=e171]:
              - generic [ref=e172]: Mahir Shariar
              - generic [ref=e173]: Goalkeeper
        - generic [ref=e175]:
          - navigation "Team sheet" [ref=e177]:
            - generic [ref=e178]:
              - button "Goalkeepers 7" [ref=e179] [cursor=pointer]
              - button "Defenders 10" [ref=e181] [cursor=pointer]
              - button "Midfielders 12" [ref=e182] [cursor=pointer]
              - button "Forwards 7" [ref=e183] [cursor=pointer]
              - button "Staff 7" [ref=e184] [cursor=pointer]
          - generic [ref=e185]:
            - generic [ref=e186]:
              - generic [ref=e187]: Search players
              - searchbox "Search players" [ref=e188]
            - group "View" [ref=e189]:
              - button "Grid" [pressed] [ref=e190] [cursor=pointer]
              - button "List" [ref=e197] [cursor=pointer]
          - paragraph [ref=e199]
          - generic [ref=e200]:
            - region "Goalkeepers 7" [ref=e201]:
              - heading "Goalkeepers 7" [level=2] [ref=e202]:
                - text: Goalkeepers
                - generic [ref=e203]: "7"
              - list [ref=e205]:
                - listitem [ref=e206]:
                  - button "Mahir Shariar, Goalkeeper" [ref=e208] [cursor=pointer]:
                    - generic [ref=e210]: "21"
                    - generic [aria-hidden] [ref=e215]:
                      - generic [ref=e216]:
                        - generic [ref=e217]: Goalkeeper
                        - generic [ref=e218]: Mahir Shariar
                      - generic [ref=e219]: Stats coming soon
                - listitem [ref=e220]:
                  - button "Kazi Raiyan Ahsan, Goalkeeper" [ref=e222] [cursor=pointer]:
                    - generic [ref=e224]: "1"
                    - generic [aria-hidden] [ref=e229]:
                      - generic [ref=e230]:
                        - generic [ref=e231]: Goalkeeper
                        - generic [ref=e232]: Kazi Raiyan Ahsan
                      - generic [ref=e233]: Stats coming soon
                - listitem [ref=e234]:
                  - button "Al Shahriar Miraj, Goalkeeper" [ref=e236] [cursor=pointer]:
                    - generic [ref=e238]: "1"
                    - generic [aria-hidden] [ref=e243]:
                      - generic [ref=e244]:
                        - generic [ref=e245]: Goalkeeper
                        - generic [ref=e246]: Al Shahriar Miraj
                      - generic [ref=e247]: Stats coming soon
                - listitem [ref=e248]:
                  - button "Amanul Islam, Goalkeeper" [ref=e250] [cursor=pointer]:
                    - generic [ref=e252]: "1"
                    - generic [aria-hidden] [ref=e257]:
                      - generic [ref=e258]:
                        - generic [ref=e259]: Goalkeeper
                        - generic [ref=e260]: Amanul Islam
                      - generic [ref=e261]: Stats coming soon
                - listitem [ref=e262]:
                  - button "Md. Al Adal, Goalkeeper" [ref=e264] [cursor=pointer]:
                    - generic [ref=e266]: "1"
                    - generic [aria-hidden] [ref=e271]:
                      - generic [ref=e272]:
                        - generic [ref=e273]: Goalkeeper
                        - generic [ref=e274]: Md. Al Adal
                      - generic [ref=e275]: Stats coming soon
                - listitem [ref=e276]:
                  - button "Nahfid Manzur, Goalkeeper" [ref=e278] [cursor=pointer]:
                    - generic [ref=e280]: "23"
                    - generic [aria-hidden] [ref=e285]:
                      - generic [ref=e286]:
                        - generic [ref=e287]: Goalkeeper
                        - generic [ref=e288]: Nahfid Manzur
                      - generic [ref=e289]: Stats coming soon
                - listitem [ref=e290]:
                  - button "Isha Bin Mahmud Mahi, Goalkeeper" [ref=e292] [cursor=pointer]:
                    - generic [ref=e294]: "1"
                    - generic [aria-hidden] [ref=e299]:
                      - generic [ref=e300]:
                        - generic [ref=e301]: Goalkeeper
                        - generic [ref=e302]: Isha Bin Mahmud Mahi
                      - generic [ref=e303]: Stats coming soon
            - region "Defenders 10" [ref=e304]:
              - heading "Defenders 10" [level=2] [ref=e305]:
                - text: Defenders
                - generic [ref=e306]: "10"
              - list [ref=e308]:
                - listitem [ref=e309]:
                  - button "Md. Ahsan Ankon, Wing Back" [ref=e311] [cursor=pointer]:
                    - generic [ref=e313]: "18"
                    - generic [aria-hidden] [ref=e318]:
                      - generic [ref=e319]:
                        - generic [ref=e320]: Wing Back
                        - generic [ref=e321]: Md. Ahsan Ankon
                      - generic [ref=e322]: Stats coming soon
                - listitem [ref=e323]:
                  - button "Mohammad Shadman Islam, Left Back" [ref=e325] [cursor=pointer]:
                    - generic [ref=e327]: "17"
                    - generic [aria-hidden] [ref=e332]:
                      - generic [ref=e333]:
                        - generic [ref=e334]: Left Back
                        - generic [ref=e335]: Mohammad Shadman Islam
                      - generic [ref=e336]: Stats coming soon
                - listitem [ref=e337]:
                  - button "Munjurul Ahsan, Right Back" [ref=e339] [cursor=pointer]:
                    - generic [ref=e341]: "6"
                    - generic [aria-hidden] [ref=e346]:
                      - generic [ref=e347]:
                        - generic [ref=e348]: Right Back
                        - generic [ref=e349]: Munjurul Ahsan
                      - generic [ref=e350]: Stats coming soon
                - listitem [ref=e351]:
                  - button "MD. Yousuf Naser shanto, Left Back" [ref=e353] [cursor=pointer]:
                    - generic [ref=e355]: "19"
                    - generic [aria-hidden] [ref=e360]:
                      - generic [ref=e361]:
                        - generic [ref=e362]: Left Back
                        - generic [ref=e363]: MD. Yousuf Naser shanto
                      - generic [ref=e364]: Stats coming soon
                - listitem [ref=e365]:
                  - button "Tangid al shohartha, Wing Back" [ref=e367] [cursor=pointer]:
                    - generic [ref=e369]: "18"
                    - generic [aria-hidden] [ref=e374]:
                      - generic [ref=e375]:
                        - generic [ref=e376]: Wing Back
                        - generic [ref=e377]: Tangid al shohartha
                      - generic [ref=e378]: Stats coming soon
                - listitem [ref=e379]:
                  - button "Rawnak Hassan Khan, Centre Back" [ref=e381] [cursor=pointer]:
                    - generic [ref=e383]: "4"
                    - generic [aria-hidden] [ref=e388]:
                      - generic [ref=e389]:
                        - generic [ref=e390]: Centre Back
                        - generic [ref=e391]: Rawnak Hassan Khan
                      - generic [ref=e392]: Stats coming soon
                - listitem [ref=e393]:
                  - button "Ashadul Hasan, Centre Back" [ref=e395] [cursor=pointer]:
                    - generic [ref=e397]: "4"
                    - generic [aria-hidden] [ref=e402]:
                      - generic [ref=e403]:
                        - generic [ref=e404]: Centre Back
                        - generic [ref=e405]: Ashadul Hasan
                      - generic [ref=e406]: Stats coming soon
                - listitem [ref=e407]:
                  - button "Mir Shajid Hossain, Wing Back" [ref=e409] [cursor=pointer]:
                    - generic [ref=e411]: "7"
                    - generic [aria-hidden] [ref=e416]:
                      - generic [ref=e417]:
                        - generic [ref=e418]: Wing Back
                        - generic [ref=e419]: Mir Shajid Hossain
                      - generic [ref=e420]: Stats coming soon
                - listitem [ref=e421]:
                  - button "Sajjadul Hasan Rafin, Centre Back" [ref=e423] [cursor=pointer]:
                    - generic [ref=e425]: "6"
                    - generic [aria-hidden] [ref=e430]:
                      - generic [ref=e431]:
                        - generic [ref=e432]: Centre Back
                        - generic [ref=e433]: Sajjadul Hasan Rafin
                      - generic [ref=e434]: Stats coming soon
                - listitem [ref=e435]:
                  - button "Ahmed Saifullah, Wing Back" [ref=e437] [cursor=pointer]:
                    - generic [ref=e439]: "15"
                    - generic [aria-hidden] [ref=e444]:
                      - generic [ref=e445]:
                        - generic [ref=e446]: Wing Back
                        - generic [ref=e447]: Ahmed Saifullah
                      - generic [ref=e448]: Stats coming soon
            - region "Midfielders 12" [ref=e449]:
              - heading "Midfielders 12" [level=2] [ref=e450]:
                - text: Midfielders
                - generic [ref=e451]: "12"
              - list [ref=e453]:
                - listitem [ref=e454]:
                  - button "Gouhar Mozammel Hoque, Attacking Midfielder" [ref=e456] [cursor=pointer]:
                    - generic [ref=e458]: "19"
                    - generic [aria-hidden] [ref=e463]:
                      - generic [ref=e464]:
                        - generic [ref=e465]: Attacking Midfielder
                        - generic [ref=e466]: Gouhar Mozammel Hoque
                      - generic [ref=e467]: Stats coming soon
                - listitem [ref=e468]:
                  - button "Aroa Ghosh, Central Midfielder" [ref=e470] [cursor=pointer]:
                    - generic [ref=e472]: "8"
                    - generic [aria-hidden] [ref=e477]:
                      - generic [ref=e478]:
                        - generic [ref=e479]: Central Midfielder
                        - generic [ref=e480]: Aroa Ghosh
                      - generic [ref=e481]: Stats coming soon
                - listitem [ref=e482]:
                  - button "Sohali Sakib, Defensive Midfielder" [ref=e484] [cursor=pointer]:
                    - generic [ref=e486]: "10"
                    - generic [aria-hidden] [ref=e491]:
                      - generic [ref=e492]:
                        - generic [ref=e493]: Defensive Midfielder
                        - generic [ref=e494]: Sohali Sakib
                      - generic [ref=e495]: Stats coming soon
                - listitem [ref=e496]:
                  - button "Sakibul Hassan Joy, Central Midfielder" [ref=e498] [cursor=pointer]:
                    - generic [ref=e500]: "6"
                    - generic [aria-hidden] [ref=e505]:
                      - generic [ref=e506]:
                        - generic [ref=e507]: Central Midfielder
                        - generic [ref=e508]: Sakibul Hassan Joy
                      - generic [ref=e509]: Stats coming soon
                - listitem [ref=e510]:
                  - button "Md. jeaul Islam seam, Central Midfielder" [ref=e512] [cursor=pointer]:
                    - generic [ref=e514]: "11"
                    - generic [aria-hidden] [ref=e519]:
                      - generic [ref=e520]:
                        - generic [ref=e521]: Central Midfielder
                        - generic [ref=e522]: Md. jeaul Islam seam
                      - generic [ref=e523]: Stats coming soon
                - listitem [ref=e524]:
                  - button "Shahriar Khan Fahim, Central Midfielder" [ref=e526] [cursor=pointer]:
                    - generic [ref=e528]: "17"
                    - generic [aria-hidden] [ref=e533]:
                      - generic [ref=e534]:
                        - generic [ref=e535]: Central Midfielder
                        - generic [ref=e536]: Shahriar Khan Fahim
                      - generic [ref=e537]: Stats coming soon
                - listitem [ref=e538]:
                  - button "Abir Ahmed, Attacking Midfielder" [ref=e540] [cursor=pointer]:
                    - generic [ref=e542]: "10"
                    - generic [aria-hidden] [ref=e547]:
                      - generic [ref=e548]:
                        - generic [ref=e549]: Attacking Midfielder
                        - generic [ref=e550]: Abir Ahmed
                      - generic [ref=e551]: Stats coming soon
                - listitem [ref=e552]:
                  - button "Abdul Ahad, Central Midfielder" [ref=e554] [cursor=pointer]:
                    - generic [ref=e556]: "10"
                    - generic [aria-hidden] [ref=e561]:
                      - generic [ref=e562]:
                        - generic [ref=e563]: Central Midfielder
                        - generic [ref=e564]: Abdul Ahad
                      - generic [ref=e565]: Stats coming soon
                - listitem [ref=e566]:
                  - button "Rashid Abrar Sharar, Defensive Midfielder" [ref=e568] [cursor=pointer]:
                    - generic [ref=e570]: "8"
                    - generic [aria-hidden] [ref=e575]:
                      - generic [ref=e576]:
                        - generic [ref=e577]: Defensive Midfielder
                        - generic [ref=e578]: Rashid Abrar Sharar
                      - generic [ref=e579]: Stats coming soon
                - listitem [ref=e580]:
                  - button "Md. Sefat Rahman, Attacking Midfielder" [ref=e582] [cursor=pointer]:
                    - generic [ref=e584]: "9"
                    - generic [aria-hidden] [ref=e589]:
                      - generic [ref=e590]:
                        - generic [ref=e591]: Attacking Midfielder
                        - generic [ref=e592]: Md. Sefat Rahman
                      - generic [ref=e593]: Stats coming soon
                - listitem [ref=e594]:
                  - button "Adib Ahmad Choudhury, Attacking Midfielder" [ref=e596] [cursor=pointer]:
                    - generic [ref=e598]: "11"
                    - generic [aria-hidden] [ref=e603]:
                      - generic [ref=e604]:
                        - generic [ref=e605]: Attacking Midfielder
                        - generic [ref=e606]: Adib Ahmad Choudhury
                      - generic [ref=e607]: Stats coming soon
                - listitem [ref=e608]:
                  - button "Mir Masud, Central Midfielder" [ref=e610] [cursor=pointer]:
                    - generic [ref=e612]: "5"
                    - generic [aria-hidden] [ref=e617]:
                      - generic [ref=e618]:
                        - generic [ref=e619]: Central Midfielder
                        - generic [ref=e620]: Mir Masud
                      - generic [ref=e621]: Stats coming soon
            - region "Forwards 7" [ref=e622]:
              - heading "Forwards 7" [level=2] [ref=e623]:
                - text: Forwards
                - generic [ref=e624]: "7"
              - list [ref=e626]:
                - listitem [ref=e627]:
                  - button "Mahiat Shan, Left Winger" [ref=e629] [cursor=pointer]:
                    - generic [ref=e631]: "7"
                    - generic [aria-hidden] [ref=e636]:
                      - generic [ref=e637]:
                        - generic [ref=e638]: Left Winger
                        - generic [ref=e639]: Mahiat Shan
                      - generic [ref=e640]: Stats coming soon
                - listitem [ref=e641]:
                  - button "MD. Sidratul Muntaha (Nion), Striker" [ref=e643] [cursor=pointer]:
                    - generic [ref=e645]: "22"
                    - generic [aria-hidden] [ref=e650]:
                      - generic [ref=e651]:
                        - generic [ref=e652]: Striker
                        - generic [ref=e653]: MD. Sidratul Muntaha (Nion)
                      - generic [ref=e654]: Stats coming soon
                - listitem [ref=e655]:
                  - button "Shahjalal sizan, Striker" [ref=e657] [cursor=pointer]:
                    - generic [ref=e659]: "21"
                    - generic [aria-hidden] [ref=e664]:
                      - generic [ref=e665]:
                        - generic [ref=e666]: Striker
                        - generic [ref=e667]: Shahjalal sizan
                      - generic [ref=e668]: Stats coming soon
                - listitem [ref=e669]:
                  - button "Mubashwir Alam Rawfin, Striker" [ref=e671] [cursor=pointer]:
                    - generic [ref=e673]: "11"
                    - generic [aria-hidden] [ref=e678]:
                      - generic [ref=e679]:
                        - generic [ref=e680]: Striker
                        - generic [ref=e681]: Mubashwir Alam Rawfin
                      - generic [ref=e682]: Stats coming soon
                - listitem [ref=e683]:
                  - button "MD Faiyaz Tahsin, Striker" [ref=e685] [cursor=pointer]:
                    - generic [ref=e687]: "10"
                    - generic [aria-hidden] [ref=e692]:
                      - generic [ref=e693]:
                        - generic [ref=e694]: Striker
                        - generic [ref=e695]: MD Faiyaz Tahsin
                      - generic [ref=e696]: Stats coming soon
                - listitem [ref=e697]:
                  - button "Akib Ahmed Jarif, Left Winger" [ref=e699] [cursor=pointer]:
                    - generic [ref=e701]: "80"
                    - generic [aria-hidden] [ref=e706]:
                      - generic [ref=e707]:
                        - generic [ref=e708]: Left Winger
                        - generic [ref=e709]: Akib Ahmed Jarif
                      - generic [ref=e710]: Stats coming soon
                - listitem [ref=e711]:
                  - button "Raiyan Chowdhury Mahee, Right Winger" [ref=e713] [cursor=pointer]:
                    - generic [ref=e715]: "21"
                    - generic [aria-hidden] [ref=e720]:
                      - generic [ref=e721]:
                        - generic [ref=e722]: Right Winger
                        - generic [ref=e723]: Raiyan Chowdhury Mahee
                      - generic [ref=e724]: Stats coming soon
            - region "Staff 7" [ref=e725]:
              - heading "Staff 7" [level=2] [ref=e726]:
                - text: Staff
                - generic [ref=e727]: "7"
              - list [ref=e729]:
                - listitem [ref=e730]:
                  - button "Eraj Chowdhury, Team Manager" [ref=e731] [cursor=pointer]:
                    - generic [ref=e735]:
                      - generic [ref=e736]: Team Manager
                      - generic [ref=e737]: Eraj Chowdhury
                - listitem [ref=e738]:
                  - button "Abraar Mahmud Chowdhury, Team In-Charge" [ref=e739] [cursor=pointer]:
                    - generic [ref=e743]:
                      - generic [ref=e744]: Team In-Charge
                      - generic [ref=e745]: Abraar Mahmud Chowdhury
                - listitem [ref=e746]:
                  - button "Amlan Chakraborty, Team In-Charge" [ref=e747] [cursor=pointer]:
                    - generic [ref=e751]:
                      - generic [ref=e752]: Team In-Charge
                      - generic [ref=e753]: Amlan Chakraborty
                - listitem [ref=e754]:
                  - button "Ihsas Bin Jahangir, Team In-Charge" [ref=e755] [cursor=pointer]:
                    - generic [ref=e759]:
                      - generic [ref=e760]: Team In-Charge
                      - generic [ref=e761]: Ihsas Bin Jahangir
                - listitem [ref=e762]:
                  - button "Mehrab Mathin, Team In-Charge" [ref=e763] [cursor=pointer]:
                    - generic [ref=e767]:
                      - generic [ref=e768]: Team In-Charge
                      - generic [ref=e769]: Mehrab Mathin
                - listitem [ref=e770]:
                  - button "Rafsan Alam Chowdhury, Team In-Charge" [ref=e771] [cursor=pointer]:
                    - generic [ref=e775]:
                      - generic [ref=e776]: Team In-Charge
                      - generic [ref=e777]: Rafsan Alam Chowdhury
                - listitem [ref=e778]:
                  - button "Zawadul Kabir, Team In-Charge" [ref=e779] [cursor=pointer]:
                    - generic [ref=e783]:
                      - generic [ref=e784]: Team In-Charge
                      - generic [ref=e785]: Zawadul Kabir
        - region "Record" [ref=e787]:
          - heading "Record" [level=2] [ref=e788]
          - list [ref=e789]:
            - listitem [ref=e790]:
              - link "Runners-up · 2024 Runners-up, BSL Inter-University Futsal Tournament 2024" [ref=e791] [cursor=pointer]:
                - /url: /achievements/runners-up-bsl-inter-university-futsal-2024
                - generic [aria-hidden]: "2024"
                - generic [ref=e792]:
                  - text: Runners-up
                  - generic [ref=e799]: · 2024
                - generic [ref=e800]: Runners-up, BSL Inter-University Futsal Tournament 2024
            - listitem [ref=e801]:
              - link "Champions · 1997 Hat-trick champions, Intra NSU Football Tournament" [ref=e802] [cursor=pointer]:
                - /url: /achievements/hat-trick-champions-intra-nsu-football-1997
                - generic [aria-hidden]: "1997"
                - generic [ref=e803]:
                  - text: Champions
                  - generic [ref=e810]: · 1997
                - generic [ref=e811]: Hat-trick champions, Intra NSU Football Tournament
          - paragraph [ref=e812]: Results will appear here after the next tournament.
        - region "Want to play football for NSU?" [ref=e813]:
          - generic [ref=e814]:
            - generic [ref=e815]:
              - heading "Want to play football for NSU?" [level=2] [ref=e816]
              - paragraph [ref=e817]: Fill in the sign-up form and the panel will contact you about trials for your sport.
            - generic [ref=e818]:
              - link "Join football trials (opens the sign-up form)" [ref=e820] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
                - text: Join football trials
                - generic [ref=e823]: (opens the sign-up form)
              - link "Ask about this squad" [ref=e824] [cursor=pointer]:
                - /url: /contact?topic=trials&squad=Football%20Male#contact-form
    - contentinfo [ref=e825]:
      - generic [ref=e826]:
        - link [ref=e827] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e829]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e830]:
          - list [ref=e831]:
            - listitem [ref=e832]:
              - link "Events" [ref=e833] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e834]:
              - link "Teams" [ref=e835] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e836]:
              - link "Achievements" [ref=e837] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e838]:
              - link "Members" [ref=e839] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e840]:
              - link "Alumni" [ref=e841] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e842]:
              - link "Blog" [ref=e843] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e844]:
              - link "About" [ref=e845] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e846]:
              - link "Contact" [ref=e847] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e848]:
        - paragraph [ref=e849]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e851] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e852]
  - button "Interface sounds" [ref=e853] [cursor=pointer]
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