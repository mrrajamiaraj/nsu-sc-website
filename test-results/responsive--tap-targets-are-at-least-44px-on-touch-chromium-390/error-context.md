# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> / >> tap targets are at least 44px on touch
- Location: qa\e2e\responsive.spec.ts:78:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "a \"NSU Chess & Carrom 2026\" 252×31",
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
        - generic [ref=e14]:
          - img "A player strikes the ball mid-kick at the NSU Inter Batch Football Tournament" [ref=e15]
          - generic [ref=e18]:
            - paragraph [ref=e19]: North South University
            - heading "NSU Games & Sports Club" [level=1] [ref=e20]
            - paragraph [ref=e21]: One club, every sport — compete, connect, and represent NSU.
            - paragraph [ref=e22]: Sign-ups open
            - generic [ref=e26]:
              - link "Join the club" [ref=e27] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
              - link "See what’s on" [ref=e30] [cursor=pointer]:
                - /url: /events
        - region "NSU Chess & Carrom 2026" [ref=e31]:
          - generic [ref=e32]:
            - generic [ref=e33]:
              - link [aria-hidden] [ref=e34] [cursor=pointer]:
                - /url: /events/a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d
              - generic [ref=e35]:
                - paragraph [ref=e36]: Latest result · NSU Main Plaza
                - heading [level=2] [ref=e37]:
                  - link "NSU Chess & Carrom 2026" [ref=e38] [cursor=pointer]:
                    - /url: /events/a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d
            - generic [ref=e39]:
              - paragraph [ref=e40]: Chess champion
              - paragraph [ref=e41]: Ragib Arif Sharar
            - generic [ref=e48]:
              - generic [ref=e49]:
                - term [ref=e50]: Male doubles
                - definition [ref=e51]: Shadow Hunters
              - generic [ref=e52]:
                - term [ref=e53]: Female doubles
                - definition [ref=e54]: Double Trouble
              - generic [ref=e55]:
                - term [ref=e56]: Mix doubles
                - definition [ref=e57]: She & Coach
            - link "Full results & photos" [ref=e59] [cursor=pointer]:
              - /url: /events/a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d
        - region "The club in numbers" [ref=e62]:
          - generic [ref=e63]:
            - generic [ref=e64]:
              - term [ref=e65]: Years as a club
              - definition [ref=e66]:
                - generic [ref=e67]: "34"
            - generic [ref=e68]:
              - term [ref=e69]: Squads
              - definition [ref=e70]:
                - generic [ref=e71]: "10"
            - generic [ref=e72]:
              - term [ref=e73]: Panel members
              - definition [ref=e74]:
                - generic [ref=e75]: "90"
            - generic [ref=e76]:
              - term [ref=e77]: Events on record
              - definition [ref=e78]:
                - generic [ref=e79]: "26"
        - region "Our squads" [ref=e80]:
          - generic [ref=e81]:
            - generic [ref=e82]:
              - generic [ref=e83]:
                - paragraph [ref=e84]: 10 squads · one club
                - heading "Our squads" [level=2] [ref=e85]
              - link "All squads" [ref=e87] [cursor=pointer]:
                - /url: /teams
            - list [ref=e88]:
              - listitem [ref=e89]:
                - link "Football Male & Female squads · 46 athletes View team" [ref=e90] [cursor=pointer]:
                  - /url: /teams/football-men
                  - generic [ref=e92]:
                    - generic [ref=e93]: Football
                    - generic [ref=e94]: Male & Female squads · 46 athletes
                    - generic [ref=e95]: View team
              - listitem [ref=e98]:
                - link "Table Tennis Male & Female squads · 21 athletes View team" [ref=e99] [cursor=pointer]:
                  - /url: /teams/table-tennis-men
                  - generic [ref=e101]:
                    - generic [ref=e102]: Table Tennis
                    - generic [ref=e103]: Male & Female squads · 21 athletes
                    - generic [ref=e104]: View team
              - listitem [ref=e107]:
                - link "Volleyball Male & Female squads · 19 athletes View team" [ref=e108] [cursor=pointer]:
                  - /url: /teams/volleyball-men
                  - generic [ref=e110]:
                    - generic [ref=e111]: Volleyball
                    - generic [ref=e112]: Male & Female squads · 19 athletes
                    - generic [ref=e113]: View team
              - listitem [ref=e116]:
                - link "Badminton Male & Female squads · 19 athletes View team" [ref=e117] [cursor=pointer]:
                  - /url: /teams/badminton-men
                  - generic [ref=e124]:
                    - generic [ref=e125]: Badminton
                    - generic [ref=e126]: Male & Female squads · 19 athletes
                    - generic [ref=e127]: View team
              - listitem [ref=e130]:
                - link "Cricket Male & Female squads · 16 athletes View team" [ref=e131] [cursor=pointer]:
                  - /url: /teams/cricket-men
                  - generic [ref=e133]:
                    - generic [ref=e134]: Cricket
                    - generic [ref=e135]: Male & Female squads · 16 athletes
                    - generic [ref=e136]: View team
        - region "Matchday board" [ref=e139]:
          - generic [ref=e140]:
            - generic [ref=e141]:
              - generic [ref=e142]:
                - heading "Matchday board" [level=2] [ref=e143]:
                  - generic [ref=e144]: Matchday
                  - generic [ref=e146]: board
                - paragraph [ref=e148]: Everything happening at NSU SC
              - generic [ref=e149]:
                - generic [ref=e150]:
                  - generic [ref=e151]: Dhaka
                  - time [ref=e152]:
                    - generic [ref=e154]:
                      - generic [ref=e155]: "0"
                      - generic [ref=e157]: "3"
                    - generic [aria-hidden] [ref=e159]: ":"
                    - generic [ref=e161]:
                      - generic [ref=e162]: "3"
                      - generic [ref=e164]: "9"
                - generic [ref=e166]:
                  - button "Board flip sound" [ref=e167] [cursor=pointer]
                  - link "All events" [ref=e172] [cursor=pointer]:
                    - /url: /events
            - generic [ref=e175]:
              - generic [ref=e176]:
                - generic [ref=e177]:
                  - generic [aria-hidden]: Finished
                - paragraph [ref=e198]: Swipe the poster to change event
              - generic [ref=e199]:
                - list [ref=e201]:
                  - listitem [ref=e202]:
                    - button "Finished, 2026, NSU Chess & Carrom 2026, NSU Main Plaza" [pressed] [ref=e203] [cursor=pointer]:
                      - generic [ref=e205]:
                        - generic [ref=e207]:
                          - generic [ref=e208]: F
                          - generic [ref=e210]: I
                          - generic [ref=e212]: "N"
                          - generic [ref=e214]: I
                          - generic [ref=e216]: S
                          - generic [ref=e218]: H
                          - generic [ref=e220]: E
                          - generic [ref=e222]: D
                        - generic [ref=e225]:
                          - generic [ref=e226]: "2"
                          - generic [ref=e228]: "0"
                          - generic [ref=e230]: "2"
                          - generic [ref=e232]: "6"
                      - generic [ref=e234]:
                        - generic [aria-hidden] [ref=e235]:
                          - generic [ref=e236]:
                            - generic [ref=e237]: "N"
                            - generic [ref=e239]: S
                            - generic [ref=e241]: U
                          - generic [ref=e243]:
                            - generic [ref=e244]: C
                            - generic [ref=e246]: H
                            - generic [ref=e248]: E
                            - generic [ref=e250]: S
                            - generic [ref=e252]: S
                          - generic [ref=e254]: "&"
                          - generic [ref=e257]:
                            - generic [ref=e258]: C
                            - generic [ref=e260]: A
                            - generic [ref=e262]: R
                            - generic [ref=e264]: R
                            - generic [ref=e266]: O
                            - generic [ref=e268]: M
                          - generic [ref=e270]:
                            - generic [ref=e271]: "2"
                            - generic [ref=e273]: "0"
                            - generic [ref=e275]: "2"
                            - generic [ref=e277]: "6"
                        - generic [aria-hidden] [ref=e279]:
                          - generic [ref=e280]:
                            - generic [ref=e281]: "N"
                            - generic [ref=e283]: S
                            - generic [ref=e285]: U
                          - generic [ref=e287]:
                            - generic [ref=e288]: M
                            - generic [ref=e290]: A
                            - generic [ref=e292]: I
                            - generic [ref=e294]: "N"
                          - generic [ref=e296]:
                            - generic [ref=e297]: P
                            - generic [ref=e299]: L
                            - generic [ref=e301]: A
                            - generic [ref=e303]: Z
                            - generic [ref=e305]: A
                  - listitem [ref=e308]:
                    - button "Finished, 2026, NSU Basketball League (NBL) 2026, NSU Indoor" [ref=e309] [cursor=pointer]:
                      - generic [ref=e311]:
                        - generic [ref=e313]:
                          - generic [ref=e314]: F
                          - generic [ref=e316]: I
                          - generic [ref=e318]: "N"
                          - generic [ref=e320]: I
                          - generic [ref=e322]: S
                          - generic [ref=e324]: H
                          - generic [ref=e326]: E
                          - generic [ref=e328]: D
                        - generic [ref=e331]:
                          - generic [ref=e332]: "2"
                          - generic [ref=e334]: "0"
                          - generic [ref=e336]: "2"
                          - generic [ref=e338]: "6"
                      - generic [ref=e340]:
                        - generic [aria-hidden] [ref=e341]:
                          - generic [ref=e342]:
                            - generic [ref=e343]: "N"
                            - generic [ref=e345]: S
                            - generic [ref=e347]: U
                          - generic [ref=e349]:
                            - generic [ref=e350]: B
                            - generic [ref=e352]: A
                            - generic [ref=e354]: S
                            - generic [ref=e356]: K
                            - generic [ref=e358]: E
                            - generic [ref=e360]: T
                            - generic [ref=e362]: B
                            - generic [ref=e364]: A
                            - generic [ref=e366]: L
                            - generic [ref=e368]: L
                          - generic [ref=e370]:
                            - generic [ref=e371]: L
                            - generic [ref=e373]: E
                            - generic [ref=e375]: A
                            - generic [ref=e377]: G
                            - generic [ref=e379]: U
                            - generic [ref=e381]: E
                          - generic [ref=e383]:
                            - generic [ref=e384]: (
                            - generic [ref=e386]: "N"
                            - generic [ref=e388]: B
                            - generic [ref=e390]: L
                            - generic [ref=e392]: )
                          - generic [ref=e394]:
                            - generic [ref=e395]: "2"
                            - generic [ref=e397]: "0"
                            - generic [ref=e399]: "2"
                            - generic [ref=e401]: "6"
                        - generic [aria-hidden] [ref=e403]:
                          - generic [ref=e404]:
                            - generic [ref=e405]: "N"
                            - generic [ref=e407]: S
                            - generic [ref=e409]: U
                          - generic [ref=e411]:
                            - generic [ref=e412]: I
                            - generic [ref=e414]: "N"
                            - generic [ref=e416]: D
                            - generic [ref=e418]: O
                            - generic [ref=e420]: O
                            - generic [ref=e422]: R
                  - listitem [ref=e424]:
                    - button "Finished, 2026, NSU World Cup Fiesta 2026, NSU Indoor" [ref=e425] [cursor=pointer]:
                      - generic [ref=e427]:
                        - generic [ref=e429]:
                          - generic [ref=e430]: F
                          - generic [ref=e432]: I
                          - generic [ref=e434]: "N"
                          - generic [ref=e436]: I
                          - generic [ref=e438]: S
                          - generic [ref=e440]: H
                          - generic [ref=e442]: E
                          - generic [ref=e444]: D
                        - generic [ref=e447]:
                          - generic [ref=e448]: "2"
                          - generic [ref=e450]: "0"
                          - generic [ref=e452]: "2"
                          - generic [ref=e454]: "6"
                      - generic [ref=e456]:
                        - generic [aria-hidden] [ref=e457]:
                          - generic [ref=e458]:
                            - generic [ref=e459]: "N"
                            - generic [ref=e461]: S
                            - generic [ref=e463]: U
                          - generic [ref=e465]:
                            - generic [ref=e466]: W
                            - generic [ref=e468]: O
                            - generic [ref=e470]: R
                            - generic [ref=e472]: L
                            - generic [ref=e474]: D
                          - generic [ref=e476]:
                            - generic [ref=e477]: C
                            - generic [ref=e479]: U
                            - generic [ref=e481]: P
                          - generic [ref=e483]:
                            - generic [ref=e484]: F
                            - generic [ref=e486]: I
                            - generic [ref=e488]: E
                            - generic [ref=e490]: S
                            - generic [ref=e492]: T
                            - generic [ref=e494]: A
                          - generic [ref=e496]:
                            - generic [ref=e497]: "2"
                            - generic [ref=e499]: "0"
                            - generic [ref=e501]: "2"
                            - generic [ref=e503]: "6"
                        - generic [aria-hidden] [ref=e505]:
                          - generic [ref=e506]:
                            - generic [ref=e507]: "N"
                            - generic [ref=e509]: S
                            - generic [ref=e511]: U
                          - generic [ref=e513]:
                            - generic [ref=e514]: I
                            - generic [ref=e516]: "N"
                            - generic [ref=e518]: D
                            - generic [ref=e520]: O
                            - generic [ref=e522]: O
                            - generic [ref=e524]: R
                  - listitem [ref=e526]:
                    - button "Finished, 2026, KHAR NIGHTS, NSU Indoor" [ref=e527] [cursor=pointer]:
                      - generic [ref=e529]:
                        - generic [ref=e531]:
                          - generic [ref=e532]: F
                          - generic [ref=e534]: I
                          - generic [ref=e536]: "N"
                          - generic [ref=e538]: I
                          - generic [ref=e540]: S
                          - generic [ref=e542]: H
                          - generic [ref=e544]: E
                          - generic [ref=e546]: D
                        - generic [ref=e549]:
                          - generic [ref=e550]: "2"
                          - generic [ref=e552]: "0"
                          - generic [ref=e554]: "2"
                          - generic [ref=e556]: "6"
                      - generic [ref=e558]:
                        - generic [aria-hidden] [ref=e559]:
                          - generic [ref=e560]:
                            - generic [ref=e561]: K
                            - generic [ref=e563]: H
                            - generic [ref=e565]: A
                            - generic [ref=e567]: R
                          - generic [ref=e569]:
                            - generic [ref=e570]: "N"
                            - generic [ref=e572]: I
                            - generic [ref=e574]: G
                            - generic [ref=e576]: H
                            - generic [ref=e578]: T
                            - generic [ref=e580]: S
                        - generic [aria-hidden] [ref=e582]:
                          - generic [ref=e583]:
                            - generic [ref=e584]: "N"
                            - generic [ref=e586]: S
                            - generic [ref=e588]: U
                          - generic [ref=e590]:
                            - generic [ref=e591]: I
                            - generic [ref=e593]: "N"
                            - generic [ref=e595]: D
                            - generic [ref=e597]: O
                            - generic [ref=e599]: O
                            - generic [ref=e601]: R
                  - listitem [ref=e603]:
                    - button "Finished, 2026, NSU Inter Batch Cricket Tournament 2026, Anvir Cricket Stadium" [ref=e604] [cursor=pointer]:
                      - generic [ref=e606]:
                        - generic [ref=e608]:
                          - generic [ref=e609]: F
                          - generic [ref=e611]: I
                          - generic [ref=e613]: "N"
                          - generic [ref=e615]: I
                          - generic [ref=e617]: S
                          - generic [ref=e619]: H
                          - generic [ref=e621]: E
                          - generic [ref=e623]: D
                        - generic [ref=e626]:
                          - generic [ref=e627]: "2"
                          - generic [ref=e629]: "0"
                          - generic [ref=e631]: "2"
                          - generic [ref=e633]: "6"
                      - generic [ref=e635]:
                        - generic [aria-hidden] [ref=e636]:
                          - generic [ref=e637]:
                            - generic [ref=e638]: "N"
                            - generic [ref=e640]: S
                            - generic [ref=e642]: U
                          - generic [ref=e644]:
                            - generic [ref=e645]: I
                            - generic [ref=e647]: "N"
                            - generic [ref=e649]: T
                            - generic [ref=e651]: E
                            - generic [ref=e653]: R
                          - generic [ref=e655]:
                            - generic [ref=e656]: B
                            - generic [ref=e658]: A
                            - generic [ref=e660]: T
                            - generic [ref=e662]: C
                            - generic [ref=e664]: H
                          - generic [ref=e666]:
                            - generic [ref=e667]: C
                            - generic [ref=e669]: R
                            - generic [ref=e671]: I
                            - generic [ref=e673]: C
                            - generic [ref=e675]: K
                            - generic [ref=e677]: E
                            - generic [ref=e679]: T
                          - generic [ref=e681]:
                            - generic [ref=e682]: T
                            - generic [ref=e684]: O
                            - generic [ref=e686]: U
                            - generic [ref=e688]: R
                            - generic [ref=e690]: "N"
                            - generic [ref=e692]: A
                            - generic [ref=e694]: M
                            - generic [ref=e696]: E
                            - generic [ref=e698]: "N"
                            - generic [ref=e700]: T
                          - generic [ref=e702]:
                            - generic [ref=e703]: "2"
                            - generic [ref=e705]: "0"
                            - generic [ref=e707]: "2"
                            - generic [ref=e709]: "6"
                        - generic [aria-hidden] [ref=e711]:
                          - generic [ref=e712]:
                            - generic [ref=e713]: A
                            - generic [ref=e715]: "N"
                            - generic [ref=e717]: V
                            - generic [ref=e719]: I
                            - generic [ref=e721]: R
                          - generic [ref=e723]:
                            - generic [ref=e724]: C
                            - generic [ref=e726]: R
                            - generic [ref=e728]: I
                            - generic [ref=e730]: C
                            - generic [ref=e732]: K
                            - generic [ref=e734]: E
                            - generic [ref=e736]: T
                          - generic [ref=e738]:
                            - generic [ref=e739]: S
                            - generic [ref=e741]: T
                            - generic [ref=e743]: A
                            - generic [ref=e745]: D
                            - generic [ref=e747]: I
                            - generic [ref=e749]: U
                            - generic [ref=e751]: M
                - generic [ref=e755]:
                  - generic [ref=e756]:
                    - heading "Champions" [level=3] [ref=e765]
                    - generic [ref=e766]:
                      - generic [ref=e767]:
                        - term [ref=e768]: Male doubles
                        - definition [ref=e769]: Shadow Hunters
                      - generic [ref=e770]:
                        - term [ref=e771]: Female doubles
                        - definition [ref=e772]: Double Trouble
                      - generic [ref=e773]:
                        - term [ref=e774]: Mixed doubles
                        - definition [ref=e775]: She & Coach
                      - generic [ref=e776]:
                        - term [ref=e777]: Chess
                        - definition [ref=e778]: Ragib Arif Sharar
                  - link "Full results & photos" [ref=e780] [cursor=pointer]:
                    - /url: /events/nsu-chess-carrom-2026
        - region "The NSU SC Gazette" [ref=e783]:
          - generic [ref=e785]:
            - generic [ref=e786]:
              - generic [ref=e787]:
                - generic [ref=e788]: Vol. 31 · North South University · Dhaka
                - time [ref=e789]: Sunday, 29 November 2026
              - heading "The NSU SC Gazette" [level=2] [ref=e791]:
                - generic [aria-hidden] [ref=e793]:
                  - generic [ref=e794]:
                    - generic [ref=e795]: T
                    - generic [ref=e796]: h
                    - generic [ref=e797]: e
                  - generic [ref=e798]:
                    - generic [ref=e799]: "N"
                    - generic [ref=e800]: S
                    - generic [ref=e801]: U
                  - generic [ref=e802]:
                    - generic [ref=e803]: S
                    - generic [ref=e804]: C
                  - generic [ref=e805]:
                    - generic [ref=e806]: G
                    - generic [ref=e807]: a
                    - generic [ref=e808]: z
                    - generic [ref=e809]: e
                    - generic [ref=e810]: t
                    - generic [ref=e811]: t
                    - generic [ref=e812]: e
              - link "All stories →" [ref=e816] [cursor=pointer]:
                - /url: /blog
            - generic [ref=e817]:
              - article [ref=e818]:
                - generic [ref=e819]:
                  - paragraph [ref=e820]: Profiles
                  - link [ref=e822] [cursor=pointer]:
                    - /url: /blog/mridul-futsal-league-bangladesh-2026
                    - heading "Mridul captains IM10 FC to the Futsal League Bangladesh title" [level=3] [ref=e823]
                  - paragraph [ref=e824]: Kazi Ibrahim Ahamed Mridul led his team to the 2026 title and was named Best Player of the Tournament.
                  - paragraph [ref=e825]:
                    - text: By NSU SC Media Team ·
                    - time [ref=e826]: Nov 28, 2026
                    - text: · 1 min read
                - 'figure "Photo: NSU Games & Sports Club" [ref=e827]':
                  - link [aria-hidden] [ref=e828] [cursor=pointer]:
                    - /url: /blog/mridul-futsal-league-bangladesh-2026
                - paragraph [ref=e833]:
                  - text: Kazi Ibrahim Ahamed Mridul has had a season to remember. As captain of IM10 FC, he led his side to the Futsal League Bangladesh 2026 championship, and he finished the tournament with the Best Player award.
                  - link "Continued → Read the story" [ref=e834] [cursor=pointer]:
                    - /url: /blog/mridul-futsal-league-bangladesh-2026
              - complementary "Also in this issue" [ref=e835]:
                - heading "Also in this issue" [level=3] [ref=e837]
                - article [ref=e840]:
                  - paragraph [ref=e841]: Results
                  - link [aria-hidden] [ref=e843] [cursor=pointer]:
                    - /url: /blog/chess-carrom-2026-season-2-results
                  - link [ref=e847] [cursor=pointer]:
                    - /url: /blog/chess-carrom-2026-season-2-results
                    - 'heading "Chess & Carrom Season 2: all the champions" [level=4] [ref=e848]'
                  - paragraph [ref=e849]: Four titles were decided at NSU Main Plaza as Season 2 of NSU Chess & Carrom came to a close.
                  - paragraph [ref=e850]:
                    - time [ref=e851]: Nov 27, 2026
                - article [ref=e854]:
                  - paragraph [ref=e855]: Club news
                  - link [aria-hidden] [ref=e857] [cursor=pointer]:
                    - /url: /blog/punab-july-uprising-memorial-award-2026
                  - link [ref=e861] [cursor=pointer]:
                    - /url: /blog/punab-july-uprising-memorial-award-2026
                    - heading "NSU SC named Appreciation Partner at the PUNAB July Uprising Memorial Award 2026" [level=4] [ref=e862]
                  - paragraph [ref=e863]: The club was recognised for its work with the community at this year's memorial award.
                  - paragraph [ref=e864]:
                    - time [ref=e865]: Nov 26, 2026
                - region "Scoreboard" [ref=e866]:
                  - heading "Scoreboard" [level=4] [ref=e867]
                  - list [ref=e869]:
                    - listitem [ref=e870]:
                      - link "NSU Chess & Carrom 2026" [ref=e871] [cursor=pointer]:
                        - /url: /events/a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d
                      - generic [ref=e872]: "— Chess: Ragib Arif Sharar"
                    - listitem [ref=e873]:
                      - link "NSU Basketball League (NBL) 2026" [ref=e874] [cursor=pointer]:
                        - /url: /events/882397d2-9114-46da-8c66-69669e3f79d3
                      - generic [ref=e875]: "— Male: Old Bits"
                    - listitem [ref=e876]:
                      - link "NSU World Cup Fiesta 2026" [ref=e877] [cursor=pointer]:
                        - /url: /events/2e3351cf-8e53-4abb-a294-ea7b857c9d3b
                      - generic [ref=e878]: "— Male: BBA Elites"
            - paragraph [ref=e881]:
              - text: Continued on
              - link "nsusc.org/blog" [ref=e882] [cursor=pointer]:
                - /url: /blog
        - region "Honours" [ref=e883]:
          - generic [ref=e885]:
            - generic [ref=e886]:
              - paragraph [ref=e887]: Wall of fame
              - heading "Honours" [level=2] [ref=e888]
            - link "All achievements" [ref=e889] [cursor=pointer]:
              - /url: /achievements
          - generic [ref=e896]:
            - button "2026, Futsal, Champion & best player, Futsal League Bangladesh · Kazi Ibrahim Ahamed Mridul" [ref=e903] [cursor=pointer]:
              - generic [aria-hidden] [ref=e905]:
                - generic [ref=e907]: Futsal
                - generic [ref=e908]: "2026"
                - generic [ref=e909]: Champion & best player
                - generic [ref=e911]: Futsal League Bangladesh · Kazi Ibrahim Ahamed Mridul
            - button "2026, Club, Club milestone, NSU Games & Sports Club" [ref=e918] [cursor=pointer]:
              - generic [aria-hidden] [ref=e919]:
                - generic [ref=e921]: Club
                - generic [ref=e922]: "2026"
                - generic [ref=e923]: Club milestone
                - generic [ref=e925]: NSU Games & Sports Club
            - button "2013, Cricket, Champions, ULAB Fair Play Cup" [ref=e932] [cursor=pointer]:
              - generic [aria-hidden] [ref=e933]:
                - generic [ref=e935]: Cricket
                - generic [ref=e936]: "2013"
                - generic [ref=e937]: Champions
                - generic [ref=e939]: ULAB Fair Play Cup
            - button "1997, Football, Hat-trick champions, Intra NSU Football · Batch '96" [ref=e946] [cursor=pointer]:
              - generic [aria-hidden] [ref=e947]:
                - generic [ref=e949]: Football
                - generic [ref=e950]: "1997"
                - generic [ref=e951]: Hat-trick champions
                - generic [ref=e953]: Intra NSU Football · Batch '96
        - region "Play for NSU." [ref=e954]:
          - generic [ref=e957]:
            - heading "Play for NSU." [level=2] [ref=e958]
            - paragraph [ref=e959]: Sign up and the panel will contact you about trials.
            - generic [ref=e960]:
              - link "Join the club" [ref=e961] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
              - link "Ask the panel" [ref=e964] [cursor=pointer]:
                - /url: /contact
    - contentinfo [ref=e965]:
      - generic [ref=e966]:
        - link [ref=e967] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e969]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e970]:
          - list [ref=e971]:
            - listitem [ref=e972]:
              - link "Events" [ref=e973] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e974]:
              - link "Teams" [ref=e975] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e976]:
              - link "Achievements" [ref=e977] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e978]:
              - link "Members" [ref=e979] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e980]:
              - link "Alumni" [ref=e981] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e982]:
              - link "Blog" [ref=e983] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e984]:
              - link "About" [ref=e985] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e986]:
              - link "Contact" [ref=e987] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e988]:
        - paragraph [ref=e989]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e991] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e992]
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