# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive.spec.ts >> /events >> no serious or critical accessibility issues
- Location: qa\e2e\responsive.spec.ts:101:5

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (35)",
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
        - generic [ref=e17]:
          - generic [ref=e18]:
            - paragraph [ref=e19]: Events
            - heading "Fixtures & results" [level=1] [ref=e20]:
              - text: Fixtures
              - generic [ref=e21]: "& results"
          - 'link "Latest result: NSU Chess & Carrom 2026, champions Shadow Hunters" [ref=e22] [cursor=pointer]':
            - /url: /events/ncc/2026
            - generic [ref=e23]:
              - text: Scoreboard
              - generic [ref=e24]: Latest results
            - generic [aria-hidden] [ref=e26]:
              - generic [ref=e28]:
                - generic [ref=e29]: "N"
                - generic [ref=e31]: C
                - generic [ref=e33]: C
                - generic [ref=e35]: "'"
                - generic [ref=e37]: "2"
                - generic [ref=e39]: "6"
              - generic [aria-hidden] [ref=e41]:
                - generic [ref=e42]:
                  - generic [ref=e43]: C
                  - generic [ref=e45]: H
                  - generic [ref=e47]: E
                  - generic [ref=e49]: S
                  - generic [ref=e51]: S
                - generic [ref=e53]: "&"
                - generic [ref=e56]:
                  - generic [ref=e57]: C
                  - generic [ref=e59]: A
                  - generic [ref=e61]: R
                  - generic [ref=e63]: …
              - generic [aria-hidden] [ref=e65]:
                - generic [ref=e66]:
                  - generic [ref=e67]: S
                  - generic [ref=e69]: H
                  - generic [ref=e71]: A
                  - generic [ref=e73]: D
                  - generic [ref=e75]: O
                  - generic [ref=e77]: W
                - generic [ref=e79]:
                  - generic [ref=e80]: H
                  - generic [ref=e82]: U
                  - generic [ref=e84]: "N"
                  - generic [ref=e86]: T
                  - generic [ref=e88]: E
                  - generic [ref=e90]: R
                  - generic [ref=e92]: S
            - generic [ref=e94]: Results & photos →
        - region "Recent results" [ref=e95]:
          - generic [ref=e96]: Results
          - list [ref=e98]:
            - listitem [ref=e99]:
              - 'link "NCC''26 Chess & carrom: Shadow Hunters" [ref=e100] [cursor=pointer]':
                - /url: /events/ncc/2026
                - text: NCC'26
                - generic [ref=e101]: Chess & carrom
                - text: ": Shadow Hunters"
              - generic [aria-hidden] [ref=e102]: •
            - listitem [ref=e103]:
              - 'link "NBL''26 Basketball: Old Bits" [ref=e104] [cursor=pointer]':
                - /url: /events/nbl/2026
                - text: NBL'26
                - generic [ref=e105]: Basketball
                - text: ": Old Bits"
              - generic [aria-hidden] [ref=e106]: •
            - listitem [ref=e107]:
              - 'link "NWCF''26 Futsal: BBA Elites" [ref=e108] [cursor=pointer]':
                - /url: /events/nwcf/2026
                - text: NWCF'26
                - generic [ref=e109]: Futsal
                - text: ": BBA Elites"
              - generic [aria-hidden] [ref=e110]: •
            - listitem [ref=e111]:
              - 'link "NIBCT''26 Cricket: Batch 21" [ref=e112] [cursor=pointer]':
                - /url: /events/nibct/2026
                - text: NIBCT'26
                - generic [ref=e113]: Cricket
                - text: ": Batch 21"
              - generic [aria-hidden] [ref=e114]: •
            - listitem [ref=e115]:
              - 'link "NIBFT''26 Football: Batch 23" [ref=e116] [cursor=pointer]':
                - /url: /events/nibft/2026
                - text: NIBFT'26
                - generic [ref=e117]: Football
                - text: ": Batch 23"
              - generic [aria-hidden] [ref=e118]: •
            - listitem [ref=e119]:
              - 'link "NSM''26 Badminton: CSE" [ref=e120] [cursor=pointer]':
                - /url: /events/nsm/2026
                - text: NSM'26
                - generic [ref=e121]: Badminton
                - text: ": CSE"
              - generic [aria-hidden] [ref=e122]: •
            - listitem [ref=e123]:
              - 'link "CUCC''25 Cricket: NSUHRC" [ref=e124] [cursor=pointer]':
                - /url: /events/cucc/2025
                - text: CUCC'25
                - generic [ref=e125]: Cricket
                - text: ": NSUHRC"
              - generic [aria-hidden] [ref=e126]: •
            - listitem [ref=e127]:
              - 'link "AMFT''25 Football: NSU Warriors" [ref=e128] [cursor=pointer]':
                - /url: /events/amft/2025
                - text: AMFT'25
                - generic [ref=e129]: Football
                - text: ": NSU Warriors"
              - generic [aria-hidden] [ref=e130]: •
            - listitem [ref=e131]:
              - 'link "NFL''24 Football: NSUSC" [ref=e132] [cursor=pointer]':
                - /url: /events/nfl/2024
                - text: NFL'24
                - generic [ref=e133]: Football
                - text: ": NSUSC"
              - generic [aria-hidden] [ref=e134]: •
            - listitem [ref=e135]:
              - 'link "NPL''24: Pharmacy (Pharma Kings)" [ref=e136] [cursor=pointer]':
                - /url: /events/npl/2024
              - generic [aria-hidden] [ref=e137]: •
        - region "Season 2026" [ref=e139]:
          - generic [ref=e140]:
            - generic [ref=e141]:
              - paragraph [ref=e142]: The stadium calendar
              - heading "Season 2026" [level=2] [ref=e143]
            - group "View" [ref=e144]:
              - button "stadium" [pressed] [ref=e145] [cursor=pointer]
              - button "list" [ref=e146] [cursor=pointer]
          - radiogroup "Season" [ref=e152]:
            - radio "Season 2012, 4 events" [ref=e153] [cursor=pointer]:
              - generic [ref=e154]:
                - generic [ref=e155]: Season
                - generic [ref=e156]: "2012"
            - radio "Season 2013, 3 events" [ref=e164] [cursor=pointer]:
              - generic [ref=e165]:
                - generic [ref=e166]: Season
                - generic [ref=e167]: "2013"
            - radio "Season 2014, no events" [ref=e174] [cursor=pointer]:
              - generic [ref=e175]:
                - generic [ref=e176]: Season
                - generic [ref=e177]: "2014"
            - radio "Season 2015, no events" [ref=e181] [cursor=pointer]:
              - generic [ref=e182]:
                - generic [ref=e183]: Season
                - generic [ref=e184]: "2015"
            - radio "Season 2016, no events" [ref=e188] [cursor=pointer]:
              - generic [ref=e189]:
                - generic [ref=e190]: Season
                - generic [ref=e191]: "2016"
            - radio "Season 2017, 1 event" [ref=e195] [cursor=pointer]:
              - generic [ref=e196]:
                - generic [ref=e197]: Season
                - generic [ref=e198]: "2017"
            - radio "Season 2018, no events" [ref=e203] [cursor=pointer]:
              - generic [ref=e204]:
                - generic [ref=e205]: Season
                - generic [ref=e206]: "2018"
            - radio "Season 2019, 1 event" [ref=e210] [cursor=pointer]:
              - generic [ref=e211]:
                - generic [ref=e212]: Season
                - generic [ref=e213]: "2019"
            - radio "Season 2020, no events" [ref=e218] [cursor=pointer]:
              - generic [ref=e219]:
                - generic [ref=e220]: Season
                - generic [ref=e221]: "2020"
            - radio "Season 2021, no events" [ref=e225] [cursor=pointer]:
              - generic [ref=e226]:
                - generic [ref=e227]: Season
                - generic [ref=e228]: "2021"
            - radio "Season 2022, 4 events" [ref=e232] [cursor=pointer]:
              - generic [ref=e233]:
                - generic [ref=e234]: Season
                - generic [ref=e235]: "2022"
            - radio "Season 2023, 1 event" [ref=e243] [cursor=pointer]:
              - generic [ref=e244]:
                - generic [ref=e245]: Season
                - generic [ref=e246]: "2023"
            - radio "Season 2024, 2 events" [ref=e251] [cursor=pointer]:
              - generic [ref=e252]:
                - generic [ref=e253]: Season
                - generic [ref=e254]: "2024"
            - radio "Season 2025, 3 events" [ref=e260] [cursor=pointer]:
              - generic [ref=e261]:
                - generic [ref=e262]: Season
                - generic [ref=e263]: "2025"
            - radio "Season 2026, 7 events" [checked] [ref=e270] [cursor=pointer]:
              - generic [ref=e271]:
                - generic [ref=e272]: Season
                - generic [ref=e273]: "2026"
            - radio "Season Undated, 1 event" [ref=e284] [cursor=pointer]:
              - generic [ref=e285]:
                - generic [ref=e286]: Season
                - generic [ref=e287]: Undated
          - list "Season 2026 by month" [ref=e292]:
            - listitem [ref=e293]:
              - generic [ref=e294]: Jan
            - listitem [ref=e295]:
              - generic [ref=e296]: Feb
              - button "NSUSC Shuttle Masters 2026, 2 Feb 2026, finished" [ref=e298] [cursor=pointer]:
                - generic [ref=e304]: NSM'26
            - listitem [ref=e305]:
              - generic [ref=e306]: Mar
            - listitem [ref=e307]:
              - generic [ref=e308]: Apr
              - generic [ref=e309]:
                - button "NSU Inter Batch Football Tournament 2026, 19–20 Apr 2026, finished" [ref=e310] [cursor=pointer]:
                  - generic [ref=e316]: NIBFT'26
                - button "NSU Inter Batch Cricket Tournament 2026, 21–22 Apr 2026, finished" [ref=e317] [cursor=pointer]:
                  - generic [ref=e323]: NIBCT'26
                - button "KHAR NIGHTS, 26 Apr 2026, finished" [ref=e324] [cursor=pointer]:
                  - generic [ref=e332]: KHAR'26
            - listitem [ref=e333]:
              - generic [ref=e334]: May
            - listitem [ref=e335]:
              - generic [ref=e336]: Jun
            - listitem [ref=e337]:
              - generic [ref=e338]: Jul
              - button "NSU World Cup Fiesta 2026, 5–22 Jul 2026, finished" [ref=e340] [cursor=pointer]:
                - generic [ref=e346]: NWCF'26
            - listitem [ref=e347]:
              - generic [ref=e348]: Aug
              - button "NSU Basketball League (NBL) 2026, 29 Aug 2026, finished" [ref=e350] [cursor=pointer]:
                - generic [ref=e356]: NBL'26
            - listitem [ref=e357]:
              - generic [ref=e358]: Sep
            - listitem [ref=e359]:
              - generic [ref=e360]: Oct
              - button "NSU Chess & Carrom 2026, 6–7 Oct 2026, finished" [ref=e362] [cursor=pointer]:
                - generic [ref=e370]: NCC'26
            - listitem [ref=e371]:
              - generic [ref=e373]: Nov
              - generic [ref=e374]: Today
            - listitem [ref=e376]:
              - generic [ref=e377]: Dec
          - generic [ref=e378]:
            - generic [ref=e379]: This season in numbers
            - generic [ref=e380]:
              - generic [ref=e382]:
                - generic [ref=e383]: "0"
                - generic [ref=e385]: "7"
              - generic [ref=e387]: Events
            - generic [ref=e388]:
              - generic [ref=e390]:
                - generic [ref=e391]: "0"
                - generic [ref=e393]: "6"
              - generic [ref=e395]: Sports covered
            - generic [ref=e396]:
              - generic [ref=e398]:
                - generic [ref=e399]: "1"
                - generic [ref=e401]: "3"
              - generic [ref=e403]: Champions crowned
        - region "Every tournament" [ref=e409]:
          - generic [ref=e410]:
            - heading "Every tournament" [level=2] [ref=e411]
            - paragraph [ref=e412]: 27 events since 2012
          - generic [ref=e413]:
            - button "Filters" [ref=e414] [cursor=pointer]
            - generic [ref=e416]:
              - button "Football" [ref=e417] [cursor=pointer]
              - button "Futsal" [ref=e422] [cursor=pointer]
              - button "Cricket" [ref=e427] [cursor=pointer]
              - button "Basketball" [ref=e432] [cursor=pointer]
              - button "Badminton" [ref=e437] [cursor=pointer]
              - button "Table tennis" [ref=e442] [cursor=pointer]
              - button "Chess & carrom" [ref=e447] [cursor=pointer]
              - button "Multi-sport" [ref=e454] [cursor=pointer]
          - paragraph [ref=e461]: Showing all 27 events
          - generic [ref=e462]:
            - region "2026" [ref=e463]:
              - generic [ref=e464]:
                - heading "2026" [level=3] [ref=e465]:
                  - text: "2026"
                  - generic [aria-hidden] [ref=e466]: "2026"
                - paragraph [ref=e467]: 7 events
              - list "2026 events" [ref=e468]:
                - listitem [ref=e469]:
                  - 'link "NSU Chess & Carrom 2026, 6–7 Oct 2026. Champions: Shadow Hunters (male doubles), Double Trouble (female doubles)" [ref=e472] [cursor=pointer]':
                    - /url: /events/ncc/2026
                    - generic [ref=e474]: Chess & carrom · Intra-NSU
                    - generic [ref=e482]:
                      - generic [ref=e483]: NCC'26
                      - generic [ref=e484]: NSU Chess & Carrom 2026
                      - generic [ref=e485]: Shadow Hunters (male doubles), Double Trouble (female doubles)
                    - generic [ref=e493]:
                      - generic [ref=e494]: 6–7 Oct 2026 · NSU Main Plaza
                      - generic [ref=e495]: "Champions: Shadow Hunters"
                      - generic [ref=e496]: Results & photos
                - listitem [ref=e499]:
                  - 'link "NSU Basketball League (NBL) 2026, 29 Aug 2026. Champions: Old Bits (male), Team Mad (co-ed)" [ref=e502] [cursor=pointer]':
                    - /url: /events/nbl/2026
                    - generic [ref=e504]: Basketball · Intra-NSU
                    - generic [ref=e510]:
                      - generic [ref=e511]: NBL'26
                      - generic [ref=e512]: NSU Basketball League (NBL) 2026
                      - generic [ref=e513]: Old Bits (male), Team Mad (co-ed)
                    - generic [ref=e521]:
                      - generic [ref=e522]: 29 Aug 2026 · NSU Indoor
                      - generic [ref=e523]: "Champions: Old Bits"
                      - generic [ref=e524]: Results & photos
                - listitem [ref=e527]:
                  - 'link "NSU World Cup Fiesta 2026, 5–22 Jul 2026. Champions: BBA Elites" [ref=e530] [cursor=pointer]':
                    - /url: /events/nwcf/2026
                    - generic [ref=e532]: Futsal · Festivals
                    - generic [ref=e538]:
                      - generic [ref=e539]: NWCF'26
                      - generic [ref=e540]: NSU World Cup Fiesta 2026
                      - generic [ref=e541]: BBA Elites
                    - generic [ref=e549]:
                      - generic [ref=e550]: 5–22 Jul 2026 · NSU Indoor
                      - generic [ref=e551]: "Champions: BBA Elites"
                      - generic [ref=e552]: Results & photos
                - listitem [ref=e555]:
                  - link "KHAR NIGHTS, 26 Apr 2026" [ref=e558] [cursor=pointer]:
                    - /url: /events/khar/2026
                    - generic [ref=e560]: Festivals
                    - generic [ref=e568]:
                      - generic [ref=e569]: KHAR'26
                      - generic [ref=e570]: KHAR NIGHTS
                    - generic [ref=e571]:
                      - generic [ref=e572]: 26 Apr 2026 · NSU Indoor
                      - generic [ref=e573]: Results & photos
                - listitem [ref=e576]:
                  - 'link "NSU Inter Batch Cricket Tournament 2026, 21–22 Apr 2026. Champions: Batch 21 (male), Senior Batch (female)" [ref=e579] [cursor=pointer]':
                    - /url: /events/nibct/2026
                    - generic [ref=e581]: Cricket · Inter-batch
                    - generic [ref=e587]:
                      - generic [ref=e588]: NIBCT'26
                      - generic [ref=e589]: NSU Inter Batch Cricket Tournament 2026
                      - generic [ref=e590]: Batch 21 (male), Senior Batch (female)
                    - generic [ref=e598]:
                      - generic [ref=e599]: 21–22 Apr 2026 · Anvir Cricket Stadium
                      - generic [ref=e600]: "Champions: Batch 21"
                      - generic [ref=e601]: Results & photos
                - listitem [ref=e604]:
                  - 'link "NSU Inter Batch Football Tournament 2026, 19–20 Apr 2026. Champions: Batch 23 (male), Junior Batch (female)" [ref=e607] [cursor=pointer]':
                    - /url: /events/nibft/2026
                    - generic [ref=e609]: Football · Inter-batch
                    - generic [ref=e615]:
                      - generic [ref=e616]: NIBFT'26
                      - generic [ref=e617]: NSU Inter Batch Football Tournament 2026
                      - generic [ref=e618]: Batch 23 (male), Junior Batch (female)
                    - generic [ref=e626]:
                      - generic [ref=e627]: 19–20 Apr 2026 · ABG South Zone 11-A-side Football Field-1
                      - generic [ref=e628]: "Champions: Batch 23"
                      - generic [ref=e629]: Results & photos
                - listitem [ref=e632]:
                  - 'link "NSUSC Shuttle Masters 2026, 2 Feb 2026. Champions: CSE (male), BBA General (female)" [ref=e635] [cursor=pointer]':
                    - /url: /events/nsm/2026
                    - generic [ref=e637]: Badminton · Intra-NSU
                    - generic [ref=e643]:
                      - generic [ref=e644]: NSM'26
                      - generic [ref=e645]: NSUSC Shuttle Masters 2026
                      - generic [ref=e646]: CSE (male), BBA General (female)
                    - generic [ref=e654]:
                      - generic [ref=e655]: 2 Feb 2026 · NSU Indoor
                      - generic [ref=e656]: "Champions: CSE"
                      - generic [ref=e657]: Results & photos
            - region "2025" [ref=e670]:
              - generic [ref=e671]:
                - heading "2025" [level=3] [ref=e672]:
                  - text: "2025"
                  - generic [aria-hidden] [ref=e673]: "2025"
                - paragraph [ref=e674]: 3 events
              - list "2025 events" [ref=e675]:
                - listitem [ref=e676]:
                  - 'link "Clemon Uni Campus Cricket 2025, 26–28 Oct 2025. Champions: NSUHRC (male), NSUEDC (female)" [ref=e679] [cursor=pointer]':
                    - /url: /events/cucc/2025
                    - generic [ref=e681]: Cricket · Inter-university
                    - generic [ref=e687]:
                      - generic [ref=e688]: CUCC'25
                      - generic [ref=e689]: Clemon Uni Campus Cricket 2025
                      - generic [ref=e690]: NSUHRC (male), NSUEDC (female)
                    - generic [ref=e698]:
                      - generic [ref=e699]: 26–28 Oct 2025 · NSU Outdoor
                      - generic [ref=e700]: "Champions: NSUHRC"
                      - generic [ref=e701]: Results & photos
                - listitem [ref=e704]:
                  - link "NSUSC Internal Football Tournament 2025, 2025" [ref=e707] [cursor=pointer]:
                    - /url: /events/nift/2025
                    - generic [ref=e709]: Football · Intra-NSU
                    - generic [ref=e715]:
                      - generic [ref=e716]: NIFT'25
                      - generic [ref=e717]: NSUSC Internal Football Tournament 2025
                    - generic [ref=e718]:
                      - generic [ref=e719]: "2025"
                      - generic [ref=e720]: Results & photos
                - listitem [ref=e723]:
                  - 'link "Abir Memorial Football Tournament 2025, 2025. Champions: NSU Warriors" [ref=e726] [cursor=pointer]':
                    - /url: /events/amft/2025
                    - generic [ref=e728]: Football · Intra-NSU
                    - generic [ref=e734]:
                      - generic [ref=e735]: AMFT'25
                      - generic [ref=e736]: Abir Memorial Football Tournament 2025
                      - generic [ref=e737]: NSU Warriors
                    - generic [ref=e745]:
                      - generic [ref=e746]: "2025"
                      - generic [ref=e747]: "Champions: NSU Warriors"
                      - generic [ref=e748]: Results & photos
            - region "2024" [ref=e757]:
              - generic [ref=e758]:
                - heading "2024" [level=3] [ref=e759]:
                  - text: "2024"
                  - generic [aria-hidden] [ref=e760]: "2024"
                - paragraph [ref=e761]: 2 events
              - list "2024 events" [ref=e762]:
                - listitem [ref=e763]:
                  - 'link "NFL 2024, 1–3 Dec 2024. Champions: NSUSC (male), NSUSC (female)" [ref=e766] [cursor=pointer]':
                    - /url: /events/nfl/2024
                    - generic [ref=e768]: Football · Intra-NSU
                    - generic [ref=e774]:
                      - generic [ref=e775]: NFL'24
                      - generic [ref=e776]: NFL 2024
                      - generic [ref=e777]: NSUSC (male), NSUSC (female)
                    - generic [ref=e785]:
                      - generic [ref=e786]: 1–3 Dec 2024 · Swadesh Arena
                      - generic [ref=e787]: "Champions: NSUSC"
                      - generic [ref=e788]: Results & photos
                - listitem [ref=e791]:
                  - 'link "NPL 2024, 16–24 Oct 2024. Champions: Pharmacy (Pharma Kings)" [ref=e794] [cursor=pointer]':
                    - /url: /events/npl/2024
                    - generic [ref=e803]: Intra-NSU
                    - generic [ref=e811]:
                      - generic [ref=e812]: NPL'24
                      - generic [ref=e813]: NPL 2024
                      - generic [ref=e814]: Pharmacy (Pharma Kings)
                    - generic [ref=e822]:
                      - generic [ref=e823]: 16–24 Oct 2024 · NSU Outdoor
                      - generic [ref=e824]: "Champions: Pharmacy (Pharma Kings)"
                      - generic [ref=e825]: Results & photos
            - region "2023" [ref=e833]:
              - generic [ref=e834]:
                - heading "2023" [level=3] [ref=e835]:
                  - text: "2023"
                  - generic [aria-hidden] [ref=e836]: "2023"
                - paragraph [ref=e837]: 1 event
              - list "2023 events" [ref=e838]:
                - listitem [ref=e839]:
                  - link "NSUSC Sports Carnival Season 02, 2023" [ref=e842] [cursor=pointer]:
                    - /url: /events/nsc/2023
                    - generic [ref=e844]: Multi-sport · Inter-university
                    - generic [ref=e852]:
                      - generic [ref=e853]: NSC'23
                      - generic [ref=e854]: NSUSC Sports Carnival Season 02
                    - generic [ref=e855]:
                      - generic [ref=e856]: "2023"
                      - generic [ref=e857]: Results & photos
            - region "2022" [ref=e864]:
              - generic [ref=e865]:
                - heading "2022" [level=3] [ref=e866]:
                  - text: "2022"
                  - generic [aria-hidden] [ref=e867]: "2022"
                - paragraph [ref=e868]: 4 events
              - list "2022 events" [ref=e869]:
                - listitem [ref=e870]:
                  - link "BIUSC 2022 Basketball, 2022" [ref=e873] [cursor=pointer]:
                    - /url: /events/biusc-b/2022
                    - generic [ref=e875]: Basketball · Inter-university
                    - generic [ref=e881]:
                      - generic [ref=e882]: BIUSC-B'22
                      - generic [ref=e883]: BIUSC 2022 Basketball
                    - generic [ref=e884]:
                      - generic [ref=e885]: "2022"
                      - generic [ref=e886]: Results & photos
                - listitem [ref=e889]:
                  - link "Bangabandhu Inter University Sports Championship '22, 2022" [ref=e892] [cursor=pointer]:
                    - /url: /events/biusc/2022
                    - generic [ref=e894]: Multi-sport · Inter-university
                    - generic [ref=e902]:
                      - generic [ref=e903]: BIUSC'22
                      - generic [ref=e904]: Bangabandhu Inter University Sports Championship '22
                    - generic [ref=e905]:
                      - generic [ref=e906]: "2022"
                      - generic [ref=e907]: Results & photos
                - listitem [ref=e910]:
                  - link "NFL 2022, 2022" [ref=e913] [cursor=pointer]:
                    - /url: /events/nfl/2022
                    - generic [ref=e915]: Football · Intra-NSU
                    - generic [ref=e921]:
                      - generic [ref=e922]: NFL'22
                      - generic [ref=e923]: NFL 2022
                    - generic [ref=e924]:
                      - generic [ref=e925]: "2022"
                      - generic [ref=e926]: Results & photos
                - listitem [ref=e929]:
                  - link "NCL 2022, 2022" [ref=e932] [cursor=pointer]:
                    - /url: /events/ncl/2022
                    - generic [ref=e934]: Cricket · Intra-NSU
                    - generic [ref=e940]:
                      - generic [ref=e941]: NCL'22
                      - generic [ref=e942]: NCL 2022
                    - generic [ref=e943]:
                      - generic [ref=e944]: "2022"
                      - generic [ref=e945]: Results & photos
            - region "2019" [ref=e955]:
              - generic [ref=e956]:
                - heading "2019" [level=3] [ref=e957]:
                  - text: "2019"
                  - generic [aria-hidden] [ref=e958]: "2019"
                - paragraph [ref=e959]: 1 event
              - list "2019 events" [ref=e960]:
                - listitem [ref=e961]:
                  - link "NSU Chess & Carrom 2019, 2019" [ref=e964] [cursor=pointer]:
                    - /url: /events/ncc/2019
                    - generic [ref=e973]: Chess & carrom · Intra-NSU
                    - generic [ref=e981]:
                      - generic [ref=e982]: NCC'19
                      - generic [ref=e983]: NSU Chess & Carrom 2019
                    - generic [ref=e984]:
                      - generic [ref=e985]: "2019"
                      - generic [ref=e986]: Results & photos
            - region "2017" [ref=e993]:
              - generic [ref=e994]:
                - heading "2017" [level=3] [ref=e995]:
                  - text: "2017"
                  - generic [aria-hidden] [ref=e996]: "2017"
                - paragraph [ref=e997]: 1 event
              - list "2017 events" [ref=e998]:
                - listitem [ref=e999]:
                  - link "NSUSC Shuttle Masters 2017, 2017" [ref=e1002] [cursor=pointer]:
                    - /url: /events/nsm/2017
                    - generic [ref=e1004]: Badminton · Intra-NSU
                    - generic [ref=e1010]:
                      - generic [ref=e1011]: NSM'17
                      - generic [ref=e1012]: NSUSC Shuttle Masters 2017
                    - generic [ref=e1013]:
                      - generic [ref=e1014]: "2017"
                      - generic [ref=e1015]: Results & photos
            - region "2013" [ref=e1022]:
              - generic [ref=e1023]:
                - heading "2013" [level=3] [ref=e1024]:
                  - text: "2013"
                  - generic [aria-hidden] [ref=e1025]: "2013"
                - paragraph [ref=e1026]: 3 events
              - list "2013 events" [ref=e1027]:
                - listitem [ref=e1028]:
                  - link "Intra NSU Football Tournament 2013, 2013" [ref=e1031] [cursor=pointer]:
                    - /url: /events/ift/2013
                    - generic [ref=e1033]: Football · Intra-NSU
                    - generic [ref=e1039]:
                      - generic [ref=e1040]: IFT'13
                      - generic [ref=e1041]: Intra NSU Football Tournament 2013
                    - generic [ref=e1042]:
                      - generic [ref=e1043]: "2013"
                      - generic [ref=e1044]: Results & photos
                - listitem [ref=e1047]:
                  - link "Inter University Futsal 2013, 2013" [ref=e1050] [cursor=pointer]:
                    - /url: /events/iuf/2013
                    - generic [ref=e1057]: Futsal · Inter-university
                    - generic [ref=e1063]:
                      - generic [ref=e1064]: IUF'13
                      - generic [ref=e1065]: Inter University Futsal 2013
                    - generic [ref=e1066]:
                      - generic [ref=e1067]: "2013"
                      - generic [ref=e1068]: Results & photos
                - listitem [ref=e1071]:
                  - link "North South University Premier League 2013, 2013" [ref=e1074] [cursor=pointer]:
                    - /url: /events/npl/2013
                    - generic [ref=e1076]: Intra-NSU
                    - generic [ref=e1084]:
                      - generic [ref=e1085]: NPL'13
                      - generic [ref=e1086]: North South University Premier League 2013
                    - generic [ref=e1087]:
                      - generic [ref=e1088]: "2013"
                      - generic [ref=e1089]: Results & photos
            - region "2012" [ref=e1098]:
              - generic [ref=e1099]:
                - heading "2012" [level=3] [ref=e1100]:
                  - text: "2012"
                  - generic [aria-hidden] [ref=e1101]: "2012"
                - paragraph [ref=e1102]: 4 events
              - list "2012 events" [ref=e1103]:
                - listitem [ref=e1104]:
                  - link "Intra NSU Table Tennis Tournament 2012, 2012" [ref=e1107] [cursor=pointer]:
                    - /url: /events/itt/2012
                    - generic [ref=e1109]: Table tennis · Intra-NSU
                    - generic [ref=e1115]:
                      - generic [ref=e1116]: ITT'12
                      - generic [ref=e1117]: Intra NSU Table Tennis Tournament 2012
                    - generic [ref=e1118]:
                      - generic [ref=e1119]: "2012"
                      - generic [ref=e1120]: Results & photos
                - listitem [ref=e1123]:
                  - link "Intra NSU Cricket Tournament 2012, 2012" [ref=e1126] [cursor=pointer]:
                    - /url: /events/ict/2012
                    - generic [ref=e1128]: Cricket · Intra-NSU
                    - generic [ref=e1134]:
                      - generic [ref=e1135]: ICT'12
                      - generic [ref=e1136]: Intra NSU Cricket Tournament 2012
                    - generic [ref=e1137]:
                      - generic [ref=e1138]: "2012"
                      - generic [ref=e1139]: Results & photos
                - listitem [ref=e1142]:
                  - link "Intra NSU Football Tournament 2012, 2012" [ref=e1145] [cursor=pointer]:
                    - /url: /events/ift/2012
                    - generic [ref=e1147]: Football · Intra-NSU
                    - generic [ref=e1153]:
                      - generic [ref=e1154]: IFT'12
                      - generic [ref=e1155]: Intra NSU Football Tournament 2012
                    - generic [ref=e1156]:
                      - generic [ref=e1157]: "2012"
                      - generic [ref=e1158]: Results & photos
                - listitem [ref=e1161]:
                  - link "Club Carnival 2012, 2012" [ref=e1164] [cursor=pointer]:
                    - /url: /events/cc/2012
                    - generic [ref=e1166]: Multi-sport · Festivals
                    - generic [ref=e1174]:
                      - generic [ref=e1175]: CC'12
                      - generic [ref=e1176]: Club Carnival 2012
                    - generic [ref=e1177]:
                      - generic [ref=e1178]: "2012"
                      - generic [ref=e1179]: Results & photos
            - region "Undated" [ref=e1189]:
              - generic [ref=e1190]:
                - heading "Undated" [level=3] [ref=e1191]:
                  - text: Undated
                  - generic [aria-hidden] [ref=e1192]: Undated
                - paragraph [ref=e1193]: 1 event
              - list "Undated events" [ref=e1194]:
                - listitem [ref=e1195]:
                  - link "NSUSC Sports Carnival Season 01" [ref=e1198] [cursor=pointer]:
                    - /url: /events/nsc/nsusc-sports-carnival-season-01
                    - generic [ref=e1200]: Multi-sport · Festivals
                    - generic [ref=e1208]:
                      - generic [ref=e1209]: NSC'S1
                      - generic [ref=e1210]: NSUSC Sports Carnival Season 01
                    - generic [ref=e1211]:
                      - generic [ref=e1212]: Date not on record
                      - generic [ref=e1213]: Results & photos
        - region "Records & numbers" [ref=e1227]:
          - heading "Records & numbers" [level=2] [ref=e1228]
          - generic [ref=e1229]:
            - generic [ref=e1230]:
              - generic [ref=e1231]: 27 Tournaments
              - generic [ref=e1233]:
                - generic [ref=e1234]: "2"
                - generic [ref=e1236]: "7"
              - generic [aria-hidden] [ref=e1238]: Tournaments
              - list [ref=e1239]:
                - listitem [ref=e1240]:
                  - generic [ref=e1241]: Football
                  - generic [ref=e1242]: "7"
                - listitem [ref=e1243]:
                  - generic [ref=e1244]: Cricket
                  - generic [ref=e1245]: "4"
                - listitem [ref=e1246]:
                  - generic [ref=e1247]: Multi-sport
                  - generic [ref=e1248]: "4"
                - listitem [ref=e1249]:
                  - generic [ref=e1250]: Other
                  - generic [ref=e1251]: "3"
                - listitem [ref=e1252]:
                  - generic [ref=e1253]: Chess & carrom
                  - generic [ref=e1254]: "2"
                - listitem [ref=e1255]:
                  - generic [ref=e1256]: Basketball
                  - generic [ref=e1257]: "2"
                - listitem [ref=e1258]:
                  - generic [ref=e1259]: Futsal
                  - generic [ref=e1260]: "2"
                - listitem [ref=e1261]:
                  - generic [ref=e1262]: Badminton
                  - generic [ref=e1263]: "2"
                - listitem [ref=e1264]:
                  - generic [ref=e1265]: Table tennis
                  - generic [ref=e1266]: "1"
            - generic [ref=e1267]:
              - generic [ref=e1268]: 8 Sports
              - generic [ref=e1270]: "8"
              - generic [aria-hidden] [ref=e1273]: Sports
            - generic [ref=e1274]:
              - generic [ref=e1275]: 9 Seasons since 2012
              - generic [ref=e1277]: "9"
              - generic [aria-hidden] [ref=e1280]: Seasons since 2012
        - region "Want to host or sponsor an event?" [ref=e1281]:
          - generic [ref=e1282]:
            - generic [ref=e1283]:
              - heading "Want to host or sponsor an event?" [level=2] [ref=e1284]
              - link "Partner with us" [ref=e1285] [cursor=pointer]:
                - /url: /contact?topic=partnership#contact-form
            - list "Past partners" [ref=e1288]:
              - listitem "Coca-Cola" [ref=e1289]:
                - img "Coca-Cola" [ref=e1290]
              - listitem "Airtel" [ref=e1291]:
                - img "Airtel" [ref=e1292]
              - listitem "Honor" [ref=e1293]:
                - img "Honor" [ref=e1294]
              - listitem "Suzuki" [ref=e1295]:
                - img "Suzuki" [ref=e1296]
              - listitem "TVS" [ref=e1297]:
                - img "TVS" [ref=e1298]
              - listitem "Yamaha" [ref=e1299]:
                - img "Yamaha" [ref=e1300]
              - listitem "CCI Bangladesh" [ref=e1301]:
                - img "CCI Bangladesh" [ref=e1302]
              - listitem "Grameenphone" [ref=e1303]:
                - img "Grameenphone" [ref=e1304]
        - region "Want to play in the next one?" [ref=e1305]:
          - generic [ref=e1306]:
            - generic [ref=e1307]:
              - heading "Want to play in the next one?" [level=2] [ref=e1308]
              - paragraph [ref=e1309]: Fill in the sign-up form and the panel will contact you about trials for your sport.
            - generic [ref=e1310]:
              - paragraph [ref=e1311]: Your sport
              - radiogroup "Your sport" [ref=e1312]:
                - radio "Badminton" [checked] [ref=e1313] [cursor=pointer]
                - radio "Cricket" [ref=e1319] [cursor=pointer]
                - radio "Football" [ref=e1325] [cursor=pointer]
                - radio "Table Tennis" [ref=e1331] [cursor=pointer]
                - radio "Volleyball" [ref=e1337] [cursor=pointer]
              - generic [ref=e1346]:
                - link "Join the club (opens the sign-up form)" [ref=e1348] [cursor=pointer]:
                  - /url: https://forms.google.com/nsusc-membership
                  - generic [ref=e1349]: Join the club
                  - generic [aria-hidden] [ref=e1352]:
                    - text: Admit one
                    - generic [ref=e1353]: NSU SC
                  - generic [ref=e1354]: (opens the sign-up form)
                - link "Badminton squads" [ref=e1355] [cursor=pointer]:
                  - /url: /teams?sport=badminton
    - contentinfo [ref=e1356]:
      - generic [ref=e1357]:
        - link [ref=e1358] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e1360]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e1361]:
          - list [ref=e1362]:
            - listitem [ref=e1363]:
              - link "Events" [ref=e1364] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e1365]:
              - link "Teams" [ref=e1366] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e1367]:
              - link "Achievements" [ref=e1368] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e1369]:
              - link "Members" [ref=e1370] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e1371]:
              - link "Alumni" [ref=e1372] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e1373]:
              - link "Blog" [ref=e1374] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e1375]:
              - link "About" [ref=e1376] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e1377]:
              - link "Contact" [ref=e1378] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e1379]:
        - paragraph [ref=e1380]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e1382] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e1383]
  - button "Interface sounds" [ref=e1384] [cursor=pointer]
  - generic [ref=e1391] [cursor=pointer]:
    - generic [ref=e1394]: 1 error
    - button "Hide Errors" [ref=e1395]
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