# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> / >> no serious or critical accessibility issues
- Location: qa\e2e\responsive.spec.ts:101:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "aria-prohibited-attr: Elements must only use permitted ARIA attributes (1)",
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (4)",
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
          - link "Events" [ref=e17] [cursor=pointer]:
            - /url: /events
            - generic [aria-hidden]: Events
          - link "Teams" [ref=e22] [cursor=pointer]:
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
      - generic [ref=e76]:
        - generic [ref=e77]:
          - img "A player strikes the ball mid-kick at the NSU Inter Batch Football Tournament" [ref=e78]
          - generic [ref=e81]:
            - paragraph [ref=e82]: North South University
            - heading "NSU Games & Sports Club" [level=1] [ref=e83]
            - paragraph [ref=e84]: One club, every sport — compete, connect, and represent NSU.
            - paragraph [ref=e85]: Sign-ups open
            - generic [ref=e89]:
              - link "Join the club" [ref=e90] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
              - link "See what’s on" [ref=e93] [cursor=pointer]:
                - /url: /events
          - link "Scroll" [ref=e94] [cursor=pointer]:
            - /url: "#live"
        - region "NSU Chess & Carrom 2026" [ref=e97]:
          - generic [ref=e98]:
            - generic [ref=e99]:
              - link [aria-hidden] [ref=e100] [cursor=pointer]:
                - /url: /events/a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d
              - generic [ref=e101]:
                - paragraph [ref=e102]: Latest result · NSU Main Plaza
                - heading [level=2] [ref=e103]:
                  - link "NSU Chess & Carrom 2026" [ref=e104] [cursor=pointer]:
                    - /url: /events/a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d
            - generic [ref=e106]:
              - paragraph [ref=e107]: Chess champion
              - paragraph [ref=e108]: Ragib Arif Sharar
            - generic [ref=e115]:
              - generic [ref=e116]:
                - term [ref=e117]: Male doubles
                - definition [ref=e118]: Shadow Hunters
              - generic [ref=e119]:
                - term [ref=e120]: Female doubles
                - definition [ref=e121]: Double Trouble
              - generic [ref=e122]:
                - term [ref=e123]: Mix doubles
                - definition [ref=e124]: She & Coach
            - link "Full results & photos" [ref=e126] [cursor=pointer]:
              - /url: /events/a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d
        - region "The club in numbers" [ref=e129]:
          - generic [ref=e130]:
            - generic [ref=e131]:
              - term [ref=e132]: Years as a club
              - definition [ref=e133]:
                - generic [ref=e134]: "34"
            - generic [ref=e135]:
              - term [ref=e136]: Squads
              - definition [ref=e137]:
                - generic [ref=e138]: "10"
            - generic [ref=e139]:
              - term [ref=e140]: Panel members
              - definition [ref=e141]:
                - generic [ref=e142]: "90"
            - generic [ref=e143]:
              - term [ref=e144]: Events on record
              - definition [ref=e145]:
                - generic [ref=e146]: "26"
        - region "Our squads" [ref=e147]:
          - generic [ref=e148]:
            - generic [ref=e149]:
              - generic [ref=e150]:
                - paragraph [ref=e151]: 10 squads · one club
                - heading "Our squads" [level=2] [ref=e152]
              - generic [ref=e153]:
                - link "All squads" [ref=e154] [cursor=pointer]:
                  - /url: /teams
                - generic [ref=e155]:
                  - button "Previous squads" [disabled]
                  - button "Next squads" [ref=e156] [cursor=pointer]
            - list [ref=e159]:
              - listitem [ref=e160]:
                - link "Football Male & Female squads · 46 athletes View team" [ref=e161] [cursor=pointer]:
                  - /url: /teams/football-men
                  - generic [ref=e163]:
                    - generic [ref=e164]: Football
                    - generic [ref=e165]: Male & Female squads · 46 athletes
                    - generic [ref=e166]: View team
              - listitem [ref=e169]:
                - link "Table Tennis Male & Female squads · 21 athletes View team" [ref=e170] [cursor=pointer]:
                  - /url: /teams/table-tennis-men
                  - generic [ref=e172]:
                    - generic [ref=e173]: Table Tennis
                    - generic [ref=e174]: Male & Female squads · 21 athletes
                    - generic [ref=e175]: View team
              - listitem [ref=e178]:
                - link "Volleyball Male & Female squads · 19 athletes View team" [ref=e179] [cursor=pointer]:
                  - /url: /teams/volleyball-men
                  - generic [ref=e181]:
                    - generic [ref=e182]: Volleyball
                    - generic [ref=e183]: Male & Female squads · 19 athletes
                    - generic [ref=e184]: View team
              - listitem [ref=e187]:
                - link "Badminton Male & Female squads · 19 athletes View team" [ref=e188] [cursor=pointer]:
                  - /url: /teams/badminton-men
                  - generic [ref=e195]:
                    - generic [ref=e196]: Badminton
                    - generic [ref=e197]: Male & Female squads · 19 athletes
                    - generic [ref=e198]: View team
              - listitem [ref=e201]:
                - link "Cricket Male & Female squads · 16 athletes View team" [ref=e202] [cursor=pointer]:
                  - /url: /teams/cricket-men
                  - generic [ref=e204]:
                    - generic [ref=e205]: Cricket
                    - generic [ref=e206]: Male & Female squads · 16 athletes
                    - generic [ref=e207]: View team
        - region "Matchday board" [ref=e210]:
          - generic [ref=e211]:
            - generic [ref=e212]:
              - generic [ref=e213]:
                - heading "Matchday board" [level=2] [ref=e214]:
                  - generic [ref=e215]: Matchday
                  - generic [ref=e217]: board
                - paragraph [ref=e219]: Everything happening at NSU SC
              - generic [ref=e220]:
                - generic [ref=e221]:
                  - generic [ref=e222]: Dhaka
                  - time [ref=e223]:
                    - generic [ref=e225]:
                      - generic [ref=e226]: "0"
                      - generic [ref=e228]: "3"
                    - generic [aria-hidden] [ref=e230]: ":"
                    - generic [ref=e232]:
                      - generic [ref=e233]: "4"
                      - generic [ref=e235]: "1"
                - generic [ref=e237]:
                  - button "Board flip sound" [ref=e238] [cursor=pointer]
                  - link "All events" [ref=e243] [cursor=pointer]:
                    - /url: /events
            - generic [ref=e246]:
              - generic [ref=e248]:
                - generic [aria-hidden]: Finished
              - generic [ref=e269]:
                - list [ref=e271]:
                  - listitem [ref=e272]:
                    - button "Finished, 2026, NSU Chess & Carrom 2026, NSU Main Plaza" [pressed] [ref=e273] [cursor=pointer]:
                      - generic [ref=e275]:
                        - generic [ref=e277]:
                          - generic [ref=e278]: F
                          - generic [ref=e280]: I
                          - generic [ref=e282]: "N"
                          - generic [ref=e284]: I
                          - generic [ref=e286]: S
                          - generic [ref=e288]: H
                          - generic [ref=e290]: E
                          - generic [ref=e292]: D
                        - generic [ref=e295]:
                          - generic [ref=e296]: "2"
                          - generic [ref=e298]: "0"
                          - generic [ref=e300]: "2"
                          - generic [ref=e302]: "6"
                      - generic [ref=e304]:
                        - generic [aria-hidden] [ref=e305]:
                          - generic [ref=e306]:
                            - generic [ref=e307]: "N"
                            - generic [ref=e309]: S
                            - generic [ref=e311]: U
                          - generic [ref=e313]:
                            - generic [ref=e314]: C
                            - generic [ref=e316]: H
                            - generic [ref=e318]: E
                            - generic [ref=e320]: S
                            - generic [ref=e322]: S
                          - generic [ref=e324]: "&"
                          - generic [ref=e327]:
                            - generic [ref=e328]: C
                            - generic [ref=e330]: A
                            - generic [ref=e332]: R
                            - generic [ref=e334]: R
                            - generic [ref=e336]: O
                            - generic [ref=e338]: M
                          - generic [ref=e340]:
                            - generic [ref=e341]: "2"
                            - generic [ref=e343]: "0"
                            - generic [ref=e345]: "2"
                            - generic [ref=e347]: "6"
                        - generic [aria-hidden] [ref=e349]:
                          - generic [ref=e350]:
                            - generic [ref=e351]: "N"
                            - generic [ref=e353]: S
                            - generic [ref=e355]: U
                          - generic [ref=e357]:
                            - generic [ref=e358]: M
                            - generic [ref=e360]: A
                            - generic [ref=e362]: I
                            - generic [ref=e364]: "N"
                          - generic [ref=e366]:
                            - generic [ref=e367]: P
                            - generic [ref=e369]: L
                            - generic [ref=e371]: A
                            - generic [ref=e373]: Z
                            - generic [ref=e375]: A
                  - listitem [ref=e378]:
                    - button "Finished, 2026, NSU Basketball League (NBL) 2026, NSU Indoor" [ref=e379] [cursor=pointer]:
                      - generic [ref=e381]:
                        - generic [ref=e383]:
                          - generic [ref=e384]: F
                          - generic [ref=e386]: I
                          - generic [ref=e388]: "N"
                          - generic [ref=e390]: I
                          - generic [ref=e392]: S
                          - generic [ref=e394]: H
                          - generic [ref=e396]: E
                          - generic [ref=e398]: D
                        - generic [ref=e401]:
                          - generic [ref=e402]: "2"
                          - generic [ref=e404]: "0"
                          - generic [ref=e406]: "2"
                          - generic [ref=e408]: "6"
                      - generic [ref=e410]:
                        - generic [aria-hidden] [ref=e411]:
                          - generic [ref=e412]:
                            - generic [ref=e413]: "N"
                            - generic [ref=e415]: S
                            - generic [ref=e417]: U
                          - generic [ref=e419]:
                            - generic [ref=e420]: B
                            - generic [ref=e422]: A
                            - generic [ref=e424]: S
                            - generic [ref=e426]: K
                            - generic [ref=e428]: E
                            - generic [ref=e430]: T
                            - generic [ref=e432]: B
                            - generic [ref=e434]: A
                            - generic [ref=e436]: L
                            - generic [ref=e438]: L
                          - generic [ref=e440]:
                            - generic [ref=e441]: L
                            - generic [ref=e443]: E
                            - generic [ref=e445]: A
                            - generic [ref=e447]: G
                            - generic [ref=e449]: U
                            - generic [ref=e451]: E
                          - generic [ref=e453]:
                            - generic [ref=e454]: (
                            - generic [ref=e456]: "N"
                            - generic [ref=e458]: B
                            - generic [ref=e460]: L
                            - generic [ref=e462]: )
                          - generic [ref=e464]:
                            - generic [ref=e465]: "2"
                            - generic [ref=e467]: "0"
                            - generic [ref=e469]: "2"
                            - generic [ref=e471]: "6"
                        - generic [aria-hidden] [ref=e473]:
                          - generic [ref=e474]:
                            - generic [ref=e475]: "N"
                            - generic [ref=e477]: S
                            - generic [ref=e479]: U
                          - generic [ref=e481]:
                            - generic [ref=e482]: I
                            - generic [ref=e484]: "N"
                            - generic [ref=e486]: D
                            - generic [ref=e488]: O
                            - generic [ref=e490]: O
                            - generic [ref=e492]: R
                  - listitem [ref=e494]:
                    - button "Finished, 2026, NSU World Cup Fiesta 2026, NSU Indoor" [ref=e495] [cursor=pointer]:
                      - generic [ref=e497]:
                        - generic [ref=e499]:
                          - generic [ref=e500]: F
                          - generic [ref=e502]: I
                          - generic [ref=e504]: "N"
                          - generic [ref=e506]: I
                          - generic [ref=e508]: S
                          - generic [ref=e510]: H
                          - generic [ref=e512]: E
                          - generic [ref=e514]: D
                        - generic [ref=e517]:
                          - generic [ref=e518]: "2"
                          - generic [ref=e520]: "0"
                          - generic [ref=e522]: "2"
                          - generic [ref=e524]: "6"
                      - generic [ref=e526]:
                        - generic [aria-hidden] [ref=e527]:
                          - generic [ref=e528]:
                            - generic [ref=e529]: "N"
                            - generic [ref=e531]: S
                            - generic [ref=e533]: U
                          - generic [ref=e535]:
                            - generic [ref=e536]: W
                            - generic [ref=e538]: O
                            - generic [ref=e540]: R
                            - generic [ref=e542]: L
                            - generic [ref=e544]: D
                          - generic [ref=e546]:
                            - generic [ref=e547]: C
                            - generic [ref=e549]: U
                            - generic [ref=e551]: P
                          - generic [ref=e553]:
                            - generic [ref=e554]: F
                            - generic [ref=e556]: I
                            - generic [ref=e558]: E
                            - generic [ref=e560]: S
                            - generic [ref=e562]: T
                            - generic [ref=e564]: A
                          - generic [ref=e566]:
                            - generic [ref=e567]: "2"
                            - generic [ref=e569]: "0"
                            - generic [ref=e571]: "2"
                            - generic [ref=e573]: "6"
                        - generic [aria-hidden] [ref=e575]:
                          - generic [ref=e576]:
                            - generic [ref=e577]: "N"
                            - generic [ref=e579]: S
                            - generic [ref=e581]: U
                          - generic [ref=e583]:
                            - generic [ref=e584]: I
                            - generic [ref=e586]: "N"
                            - generic [ref=e588]: D
                            - generic [ref=e590]: O
                            - generic [ref=e592]: O
                            - generic [ref=e594]: R
                  - listitem [ref=e596]:
                    - button "Finished, 2026, KHAR NIGHTS, NSU Indoor" [ref=e597] [cursor=pointer]:
                      - generic [ref=e599]:
                        - generic [ref=e601]:
                          - generic [ref=e602]: F
                          - generic [ref=e604]: I
                          - generic [ref=e606]: "N"
                          - generic [ref=e608]: I
                          - generic [ref=e610]: S
                          - generic [ref=e612]: H
                          - generic [ref=e614]: E
                          - generic [ref=e616]: D
                        - generic [ref=e619]:
                          - generic [ref=e620]: "2"
                          - generic [ref=e622]: "0"
                          - generic [ref=e624]: "2"
                          - generic [ref=e626]: "6"
                      - generic [ref=e628]:
                        - generic [aria-hidden] [ref=e629]:
                          - generic [ref=e630]:
                            - generic [ref=e631]: K
                            - generic [ref=e633]: H
                            - generic [ref=e635]: A
                            - generic [ref=e637]: R
                          - generic [ref=e639]:
                            - generic [ref=e640]: "N"
                            - generic [ref=e642]: I
                            - generic [ref=e644]: G
                            - generic [ref=e646]: H
                            - generic [ref=e648]: T
                            - generic [ref=e650]: S
                        - generic [aria-hidden] [ref=e652]:
                          - generic [ref=e653]:
                            - generic [ref=e654]: "N"
                            - generic [ref=e656]: S
                            - generic [ref=e658]: U
                          - generic [ref=e660]:
                            - generic [ref=e661]: I
                            - generic [ref=e663]: "N"
                            - generic [ref=e665]: D
                            - generic [ref=e667]: O
                            - generic [ref=e669]: O
                            - generic [ref=e671]: R
                  - listitem [ref=e673]:
                    - button "Finished, 2026, NSU Inter Batch Cricket Tournament 2026, Anvir Cricket Stadium" [ref=e674] [cursor=pointer]:
                      - generic [ref=e676]:
                        - generic [ref=e678]:
                          - generic [ref=e679]: F
                          - generic [ref=e681]: I
                          - generic [ref=e683]: "N"
                          - generic [ref=e685]: I
                          - generic [ref=e687]: S
                          - generic [ref=e689]: H
                          - generic [ref=e691]: E
                          - generic [ref=e693]: D
                        - generic [ref=e696]:
                          - generic [ref=e697]: "2"
                          - generic [ref=e699]: "0"
                          - generic [ref=e701]: "2"
                          - generic [ref=e703]: "6"
                      - generic [ref=e705]:
                        - generic [aria-hidden] [ref=e706]:
                          - generic [ref=e707]:
                            - generic [ref=e708]: "N"
                            - generic [ref=e710]: S
                            - generic [ref=e712]: U
                          - generic [ref=e714]:
                            - generic [ref=e715]: I
                            - generic [ref=e717]: "N"
                            - generic [ref=e719]: T
                            - generic [ref=e721]: E
                            - generic [ref=e723]: R
                          - generic [ref=e725]:
                            - generic [ref=e726]: B
                            - generic [ref=e728]: A
                            - generic [ref=e730]: T
                            - generic [ref=e732]: C
                            - generic [ref=e734]: H
                          - generic [ref=e736]:
                            - generic [ref=e737]: C
                            - generic [ref=e739]: R
                            - generic [ref=e741]: I
                            - generic [ref=e743]: C
                            - generic [ref=e745]: K
                            - generic [ref=e747]: E
                            - generic [ref=e749]: T
                          - generic [ref=e751]:
                            - generic [ref=e752]: T
                            - generic [ref=e754]: O
                            - generic [ref=e756]: U
                            - generic [ref=e758]: R
                            - generic [ref=e760]: "N"
                            - generic [ref=e762]: A
                            - generic [ref=e764]: M
                            - generic [ref=e766]: E
                            - generic [ref=e768]: "N"
                            - generic [ref=e770]: T
                          - generic [ref=e772]:
                            - generic [ref=e773]: "2"
                            - generic [ref=e775]: "0"
                            - generic [ref=e777]: "2"
                            - generic [ref=e779]: "6"
                        - generic [aria-hidden] [ref=e781]:
                          - generic [ref=e782]:
                            - generic [ref=e783]: A
                            - generic [ref=e785]: "N"
                            - generic [ref=e787]: V
                            - generic [ref=e789]: I
                            - generic [ref=e791]: R
                          - generic [ref=e793]:
                            - generic [ref=e794]: C
                            - generic [ref=e796]: R
                            - generic [ref=e798]: I
                            - generic [ref=e800]: C
                            - generic [ref=e802]: K
                            - generic [ref=e804]: E
                            - generic [ref=e806]: T
                          - generic [ref=e808]:
                            - generic [ref=e809]: S
                            - generic [ref=e811]: T
                            - generic [ref=e813]: A
                            - generic [ref=e815]: D
                            - generic [ref=e817]: I
                            - generic [ref=e819]: U
                            - generic [ref=e821]: M
                - generic [ref=e825]:
                  - generic [ref=e826]:
                    - heading "Champions" [level=3] [ref=e835]
                    - generic [ref=e836]:
                      - generic [ref=e837]:
                        - term [ref=e838]: Male doubles
                        - definition [ref=e839]: Shadow Hunters
                      - generic [ref=e840]:
                        - term [ref=e841]: Female doubles
                        - definition [ref=e842]: Double Trouble
                      - generic [ref=e843]:
                        - term [ref=e844]: Mixed doubles
                        - definition [ref=e845]: She & Coach
                      - generic [ref=e846]:
                        - term [ref=e847]: Chess
                        - definition [ref=e848]: Ragib Arif Sharar
                  - link "Full results & photos" [ref=e850] [cursor=pointer]:
                    - /url: /events/nsu-chess-carrom-2026
        - region "The NSU SC Gazette" [ref=e853]:
          - generic [ref=e855]:
            - generic [ref=e856]:
              - generic [ref=e857]:
                - generic [ref=e858]: Vol. 31 · North South University · Dhaka
                - time [ref=e859]: Sunday, 29 November 2026
              - heading "The NSU SC Gazette" [level=2] [ref=e861]:
                - generic [aria-hidden] [ref=e863]:
                  - generic [ref=e864]:
                    - generic [ref=e865]: T
                    - generic [ref=e866]: h
                    - generic [ref=e867]: e
                  - generic [ref=e868]:
                    - generic [ref=e869]: "N"
                    - generic [ref=e870]: S
                    - generic [ref=e871]: U
                  - generic [ref=e872]:
                    - generic [ref=e873]: S
                    - generic [ref=e874]: C
                  - generic [ref=e875]:
                    - generic [ref=e876]: G
                    - generic [ref=e877]: a
                    - generic [ref=e878]: z
                    - generic [ref=e879]: e
                    - generic [ref=e880]: t
                    - generic [ref=e881]: t
                    - generic [ref=e882]: e
              - link "All stories →" [ref=e886] [cursor=pointer]:
                - /url: /blog
            - generic [ref=e887]:
              - article [ref=e888]:
                - generic [ref=e889]:
                  - paragraph [ref=e890]: Profiles
                  - link [ref=e892] [cursor=pointer]:
                    - /url: /blog/mridul-futsal-league-bangladesh-2026
                    - heading "Mridul captains IM10 FC to the Futsal League Bangladesh title" [level=3] [ref=e893]
                  - paragraph [ref=e894]: Kazi Ibrahim Ahamed Mridul led his team to the 2026 title and was named Best Player of the Tournament.
                  - paragraph [ref=e895]:
                    - text: By NSU SC Media Team ·
                    - time [ref=e896]: Nov 28, 2026
                    - text: · 1 min read
                - 'figure "Photo: NSU Games & Sports Club" [ref=e897]':
                  - link [aria-hidden] [ref=e898] [cursor=pointer]:
                    - /url: /blog/mridul-futsal-league-bangladesh-2026
                - paragraph [ref=e903]:
                  - text: Kazi Ibrahim Ahamed Mridul has had a season to remember. As captain of IM10 FC, he led his side to the Futsal League Bangladesh 2026 championship, and he finished the tournament with the Best Player award.
                  - link "Continued → Read the story" [ref=e904] [cursor=pointer]:
                    - /url: /blog/mridul-futsal-league-bangladesh-2026
              - complementary "Also in this issue" [ref=e905]:
                - heading "Also in this issue" [level=3] [ref=e908]
                - article [ref=e911]:
                  - paragraph [ref=e912]: Results
                  - link [aria-hidden] [ref=e914] [cursor=pointer]:
                    - /url: /blog/chess-carrom-2026-season-2-results
                  - link [ref=e918] [cursor=pointer]:
                    - /url: /blog/chess-carrom-2026-season-2-results
                    - 'heading "Chess & Carrom Season 2: all the champions" [level=4] [ref=e919]'
                  - paragraph [ref=e920]: Four titles were decided at NSU Main Plaza as Season 2 of NSU Chess & Carrom came to a close.
                  - paragraph [ref=e921]:
                    - time [ref=e922]: Nov 27, 2026
                - article [ref=e925]:
                  - paragraph [ref=e926]: Club news
                  - link [aria-hidden] [ref=e928] [cursor=pointer]:
                    - /url: /blog/punab-july-uprising-memorial-award-2026
                  - link [ref=e932] [cursor=pointer]:
                    - /url: /blog/punab-july-uprising-memorial-award-2026
                    - heading "NSU SC named Appreciation Partner at the PUNAB July Uprising Memorial Award 2026" [level=4] [ref=e933]
                  - paragraph [ref=e934]: The club was recognised for its work with the community at this year's memorial award.
                  - paragraph [ref=e935]:
                    - time [ref=e936]: Nov 26, 2026
                - region "Scoreboard" [ref=e937]:
                  - heading "Scoreboard" [level=4] [ref=e938]
                  - list [ref=e940]:
                    - listitem [ref=e941]:
                      - link "NSU Chess & Carrom 2026" [ref=e942] [cursor=pointer]:
                        - /url: /events/a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d
                      - generic [ref=e943]: "— Chess: Ragib Arif Sharar"
                    - listitem [ref=e944]:
                      - link "NSU Basketball League (NBL) 2026" [ref=e945] [cursor=pointer]:
                        - /url: /events/882397d2-9114-46da-8c66-69669e3f79d3
                      - generic [ref=e946]: "— Male: Old Bits"
                    - listitem [ref=e947]:
                      - link "NSU World Cup Fiesta 2026" [ref=e948] [cursor=pointer]:
                        - /url: /events/2e3351cf-8e53-4abb-a294-ea7b857c9d3b
                      - generic [ref=e949]: "— Male: BBA Elites"
            - paragraph [ref=e952]:
              - text: Continued on
              - link "nsusc.org/blog" [ref=e953] [cursor=pointer]:
                - /url: /blog
        - region "Honours" [ref=e954]:
          - generic [ref=e956]:
            - generic [ref=e957]:
              - paragraph [ref=e958]: Wall of fame
              - heading "Honours" [level=2] [ref=e959]
            - link "All achievements" [ref=e960] [cursor=pointer]:
              - /url: /achievements
          - generic [ref=e967]:
            - button "2026, Futsal, Champion & best player, Futsal League Bangladesh · Kazi Ibrahim Ahamed Mridul" [ref=e974] [cursor=pointer]:
              - generic [aria-hidden] [ref=e976]:
                - generic [ref=e978]: Futsal
                - generic [ref=e979]: "2026"
                - generic [ref=e980]: Champion & best player
                - generic [ref=e982]: Futsal League Bangladesh · Kazi Ibrahim Ahamed Mridul
            - button "2026, Club, Club milestone, NSU Games & Sports Club" [ref=e989] [cursor=pointer]:
              - generic [aria-hidden] [ref=e990]:
                - generic [ref=e992]: Club
                - generic [ref=e993]: "2026"
                - generic [ref=e994]: Club milestone
                - generic [ref=e996]: NSU Games & Sports Club
            - button "2013, Cricket, Champions, ULAB Fair Play Cup" [ref=e1003] [cursor=pointer]:
              - generic [aria-hidden] [ref=e1004]:
                - generic [ref=e1006]: Cricket
                - generic [ref=e1007]: "2013"
                - generic [ref=e1008]: Champions
                - generic [ref=e1010]: ULAB Fair Play Cup
            - button "1997, Football, Hat-trick champions, Intra NSU Football · Batch '96" [ref=e1017] [cursor=pointer]:
              - generic [aria-hidden] [ref=e1018]:
                - generic [ref=e1020]: Football
                - generic [ref=e1021]: "1997"
                - generic [ref=e1022]: Hat-trick champions
                - generic [ref=e1024]: Intra NSU Football · Batch '96
        - region "Play for NSU." [ref=e1025]:
          - generic [ref=e1028]:
            - heading "Play for NSU." [level=2] [ref=e1029]
            - paragraph [ref=e1030]: Sign up and the panel will contact you about trials.
            - generic [ref=e1031]:
              - link "Join the club" [ref=e1032] [cursor=pointer]:
                - /url: https://forms.google.com/nsusc-membership
              - link "Ask the panel" [ref=e1035] [cursor=pointer]:
                - /url: /contact
    - contentinfo [ref=e1036]:
      - generic [ref=e1037]:
        - link [ref=e1038] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e1040]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e1041]:
          - list [ref=e1042]:
            - listitem [ref=e1043]:
              - link "Events" [ref=e1044] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e1045]:
              - link "Teams" [ref=e1046] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e1047]:
              - link "Achievements" [ref=e1048] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e1049]:
              - link "Members" [ref=e1050] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e1051]:
              - link "Alumni" [ref=e1052] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e1053]:
              - link "Blog" [ref=e1054] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e1055]:
              - link "About" [ref=e1056] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e1057]:
              - link "Contact" [ref=e1058] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e1059]:
        - paragraph [ref=e1060]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e1062] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e1063]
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