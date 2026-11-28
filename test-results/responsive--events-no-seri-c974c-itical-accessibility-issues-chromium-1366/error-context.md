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
+   "label-content-name-mismatch: Elements must have their visible text as part of their accessible name (28)",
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
      - generic [ref=e78]:
        - generic [ref=e80]:
          - generic [ref=e81]:
            - paragraph [ref=e82]: Events
            - heading "Fixtures & results" [level=1] [ref=e83]:
              - text: Fixtures
              - generic [ref=e84]: "& results"
          - 'link "Latest result: NSU Chess & Carrom 2026, champions Shadow Hunters" [ref=e85] [cursor=pointer]':
            - /url: /events/ncc/2026
            - generic [ref=e86]:
              - text: Scoreboard
              - generic [ref=e87]: Latest results
            - generic [aria-hidden] [ref=e89]:
              - generic [ref=e91]:
                - generic [ref=e92]: "N"
                - generic [ref=e94]: C
                - generic [ref=e96]: C
                - generic [ref=e98]: "'"
                - generic [ref=e100]: "2"
                - generic [ref=e102]: "6"
              - generic [aria-hidden] [ref=e104]:
                - generic [ref=e105]:
                  - generic [ref=e106]: C
                  - generic [ref=e108]: H
                  - generic [ref=e110]: E
                  - generic [ref=e112]: S
                  - generic [ref=e114]: S
                - generic [ref=e116]: "&"
                - generic [ref=e119]:
                  - generic [ref=e120]: C
                  - generic [ref=e122]: A
                  - generic [ref=e124]: R
                  - generic [ref=e126]: …
              - generic [aria-hidden] [ref=e128]:
                - generic [ref=e129]:
                  - generic [ref=e130]: S
                  - generic [ref=e132]: H
                  - generic [ref=e134]: A
                  - generic [ref=e136]: D
                  - generic [ref=e138]: O
                  - generic [ref=e140]: W
                - generic [ref=e142]:
                  - generic [ref=e143]: H
                  - generic [ref=e145]: U
                  - generic [ref=e147]: "N"
                  - generic [ref=e149]: T
                  - generic [ref=e151]: E
                  - generic [ref=e153]: R
                  - generic [ref=e155]: S
            - generic [ref=e157]: Results & photos →
        - region "Recent results" [ref=e158]:
          - generic [ref=e159]: Results
          - list [ref=e161]:
            - listitem [ref=e162]:
              - 'link "NCC''26 Chess & carrom: Shadow Hunters" [ref=e163] [cursor=pointer]':
                - /url: /events/ncc/2026
                - text: NCC'26
                - generic [ref=e164]: Chess & carrom
                - text: ": Shadow Hunters"
              - generic [aria-hidden] [ref=e165]: •
            - listitem [ref=e166]:
              - 'link "NBL''26 Basketball: Old Bits" [ref=e167] [cursor=pointer]':
                - /url: /events/nbl/2026
                - text: NBL'26
                - generic [ref=e168]: Basketball
                - text: ": Old Bits"
              - generic [aria-hidden] [ref=e169]: •
            - listitem [ref=e170]:
              - 'link "NWCF''26 Futsal: BBA Elites" [ref=e171] [cursor=pointer]':
                - /url: /events/nwcf/2026
                - text: NWCF'26
                - generic [ref=e172]: Futsal
                - text: ": BBA Elites"
              - generic [aria-hidden] [ref=e173]: •
            - listitem [ref=e174]:
              - 'link "NIBCT''26 Cricket: Batch 21" [ref=e175] [cursor=pointer]':
                - /url: /events/nibct/2026
                - text: NIBCT'26
                - generic [ref=e176]: Cricket
                - text: ": Batch 21"
              - generic [aria-hidden] [ref=e177]: •
            - listitem [ref=e178]:
              - 'link "NIBFT''26 Football: Batch 23" [ref=e179] [cursor=pointer]':
                - /url: /events/nibft/2026
                - text: NIBFT'26
                - generic [ref=e180]: Football
                - text: ": Batch 23"
              - generic [aria-hidden] [ref=e181]: •
            - listitem [ref=e182]:
              - 'link "NSM''26 Badminton: CSE" [ref=e183] [cursor=pointer]':
                - /url: /events/nsm/2026
                - text: NSM'26
                - generic [ref=e184]: Badminton
                - text: ": CSE"
              - generic [aria-hidden] [ref=e185]: •
            - listitem [ref=e186]:
              - 'link "CUCC''25 Cricket: NSUHRC" [ref=e187] [cursor=pointer]':
                - /url: /events/cucc/2025
                - text: CUCC'25
                - generic [ref=e188]: Cricket
                - text: ": NSUHRC"
              - generic [aria-hidden] [ref=e189]: •
            - listitem [ref=e190]:
              - 'link "AMFT''25 Football: NSU Warriors" [ref=e191] [cursor=pointer]':
                - /url: /events/amft/2025
                - text: AMFT'25
                - generic [ref=e192]: Football
                - text: ": NSU Warriors"
              - generic [aria-hidden] [ref=e193]: •
            - listitem [ref=e194]:
              - 'link "NFL''24 Football: NSUSC" [ref=e195] [cursor=pointer]':
                - /url: /events/nfl/2024
                - text: NFL'24
                - generic [ref=e196]: Football
                - text: ": NSUSC"
              - generic [aria-hidden] [ref=e197]: •
            - listitem [ref=e198]:
              - 'link "NPL''24: Pharmacy (Pharma Kings)" [ref=e199] [cursor=pointer]':
                - /url: /events/npl/2024
              - generic [aria-hidden] [ref=e200]: •
        - region "Season 2026" [ref=e202]:
          - generic [ref=e203]:
            - generic [ref=e204]:
              - paragraph [ref=e205]: The stadium calendar
              - heading "Season 2026" [level=2] [ref=e206]
            - group "View" [ref=e207]:
              - button "stadium" [pressed] [ref=e208] [cursor=pointer]
              - button "list" [ref=e209] [cursor=pointer]
          - generic [ref=e214]:
            - button "Earlier seasons" [ref=e215] [cursor=pointer]
            - radiogroup "Season" [ref=e218]:
              - radio "Season 2012, 4 events" [ref=e219] [cursor=pointer]:
                - generic [ref=e220]:
                  - generic [ref=e221]: Season
                  - generic [ref=e222]: "2012"
              - radio "Season 2013, 3 events" [ref=e230] [cursor=pointer]:
                - generic [ref=e231]:
                  - generic [ref=e232]: Season
                  - generic [ref=e233]: "2013"
              - radio "Season 2014, no events" [ref=e240] [cursor=pointer]:
                - generic [ref=e241]:
                  - generic [ref=e242]: Season
                  - generic [ref=e243]: "2014"
              - radio "Season 2015, no events" [ref=e247] [cursor=pointer]:
                - generic [ref=e248]:
                  - generic [ref=e249]: Season
                  - generic [ref=e250]: "2015"
              - radio "Season 2016, no events" [ref=e254] [cursor=pointer]:
                - generic [ref=e255]:
                  - generic [ref=e256]: Season
                  - generic [ref=e257]: "2016"
              - radio "Season 2017, 1 event" [ref=e261] [cursor=pointer]:
                - generic [ref=e262]:
                  - generic [ref=e263]: Season
                  - generic [ref=e264]: "2017"
              - radio "Season 2018, no events" [ref=e269] [cursor=pointer]:
                - generic [ref=e270]:
                  - generic [ref=e271]: Season
                  - generic [ref=e272]: "2018"
              - radio "Season 2019, 1 event" [ref=e276] [cursor=pointer]:
                - generic [ref=e277]:
                  - generic [ref=e278]: Season
                  - generic [ref=e279]: "2019"
              - radio "Season 2020, no events" [ref=e284] [cursor=pointer]:
                - generic [ref=e285]:
                  - generic [ref=e286]: Season
                  - generic [ref=e287]: "2020"
              - radio "Season 2021, no events" [ref=e291] [cursor=pointer]:
                - generic [ref=e292]:
                  - generic [ref=e293]: Season
                  - generic [ref=e294]: "2021"
              - radio "Season 2022, 4 events" [ref=e298] [cursor=pointer]:
                - generic [ref=e299]:
                  - generic [ref=e300]: Season
                  - generic [ref=e301]: "2022"
              - radio "Season 2023, 1 event" [ref=e309] [cursor=pointer]:
                - generic [ref=e310]:
                  - generic [ref=e311]: Season
                  - generic [ref=e312]: "2023"
              - radio "Season 2024, 2 events" [ref=e317] [cursor=pointer]:
                - generic [ref=e318]:
                  - generic [ref=e319]: Season
                  - generic [ref=e320]: "2024"
              - radio "Season 2025, 3 events" [ref=e326] [cursor=pointer]:
                - generic [ref=e327]:
                  - generic [ref=e328]: Season
                  - generic [ref=e329]: "2025"
              - radio "Season 2026, 7 events" [checked] [ref=e336] [cursor=pointer]:
                - generic [ref=e337]:
                  - generic [ref=e338]: Season
                  - generic [ref=e339]: "2026"
              - radio "Season Undated, 1 event" [ref=e350] [cursor=pointer]:
                - generic [ref=e351]:
                  - generic [ref=e352]: Season
                  - generic [ref=e353]: Undated
            - button "Later seasons" [ref=e358] [cursor=pointer]
          - generic [ref=e362]:
            - img [aria-hidden] [ref=e363]:
              - generic [ref=e364]: JAN
              - generic [ref=e367]: FEB
              - generic [ref=e370]: MAR
              - generic [ref=e373]: APR
              - generic [ref=e376]: MAY
              - generic [ref=e379]: JUN
              - generic [ref=e382]: JUL
              - generic [ref=e385]: AUG
              - generic [ref=e388]: SEP
              - generic [ref=e391]: OCT
              - generic [ref=e394]: NOV
              - generic [ref=e397]: DEC
              - generic [ref=e408]: NSM'26
              - generic [ref=e411]: NIBFT'26
              - generic [ref=e414]: NIBCT'26
              - generic [ref=e417]: KHAR'26
              - generic [ref=e420]: NWCF'26
              - generic [ref=e423]: NBL'26
              - generic [ref=e426]: NCC'26
              - generic [ref=e429]: TODAY
            - button "NSUSC Shuttle Masters 2026, 2 Feb 2026, finished" [ref=e433] [cursor=pointer]
            - button "NSU Inter Batch Football Tournament 2026, 19–20 Apr 2026, finished" [ref=e438] [cursor=pointer]
            - button "NSU Inter Batch Cricket Tournament 2026, 21–22 Apr 2026, finished" [ref=e443] [cursor=pointer]
            - button "KHAR NIGHTS, 26 Apr 2026, finished" [ref=e448] [cursor=pointer]
            - button "NSU World Cup Fiesta 2026, 5–22 Jul 2026, finished" [ref=e455] [cursor=pointer]
            - button "NSU Basketball League (NBL) 2026, 29 Aug 2026, finished" [ref=e460] [cursor=pointer]
            - button "NSU Chess & Carrom 2026, 6–7 Oct 2026, finished" [pressed] [ref=e465] [cursor=pointer]
            - generic [ref=e476]:
              - generic [ref=e477]: NCC'26
              - paragraph [ref=e479]: NSU Chess & Carrom 2026
              - paragraph [ref=e480]: 6–7 Oct 2026 · NSU Main Plaza · Chess & carrom
              - button "Shadow Hunters" [ref=e481] [cursor=pointer]
              - link "Results & photos" [ref=e489] [cursor=pointer]:
                - /url: /events/ncc/2026
          - generic [ref=e492]:
            - generic [ref=e493]: This season in numbers
            - generic [ref=e494]:
              - generic [ref=e496]:
                - generic [ref=e497]: "0"
                - generic [ref=e499]: "7"
              - generic [ref=e501]: Events
            - generic [ref=e502]:
              - generic [ref=e504]:
                - generic [ref=e505]: "0"
                - generic [ref=e507]: "6"
              - generic [ref=e509]: Sports covered
            - generic [ref=e510]:
              - generic [ref=e512]:
                - generic [ref=e513]: "1"
                - generic [ref=e515]: "3"
              - generic [ref=e517]: Champions crowned
        - region "Every tournament" [ref=e523]:
          - generic [ref=e524]:
            - heading "Every tournament" [level=2] [ref=e525]
            - paragraph [ref=e526]: 27 events since 2012
          - generic [ref=e528]:
            - radiogroup "Sport" [ref=e529]:
              - radio "Football" [ref=e530] [cursor=pointer]
              - radio "Futsal" [ref=e537] [cursor=pointer]
              - radio "Cricket" [ref=e544] [cursor=pointer]
              - radio "Basketball" [ref=e551] [cursor=pointer]
              - radio "Badminton" [ref=e558] [cursor=pointer]
              - radio "Table tennis" [ref=e565] [cursor=pointer]
              - radio "Chess & carrom" [ref=e572] [cursor=pointer]
              - radio "Multi-sport" [ref=e581] [cursor=pointer]
            - generic [ref=e590]:
              - radiogroup "Type" [ref=e591]:
                - radio "All types" [checked] [ref=e592] [cursor=pointer]
                - radio "Intra-NSU" [ref=e594] [cursor=pointer]
                - radio "Inter-batch" [ref=e595] [cursor=pointer]
                - radio "Inter-university" [ref=e596] [cursor=pointer]
                - radio "Festivals" [ref=e597] [cursor=pointer]
              - generic [ref=e598]:
                - generic [ref=e599]: Search events
                - searchbox "Search events" [ref=e600]
              - generic [ref=e601]:
                - text: Sort
                - combobox "Sort" [ref=e602]:
                  - option "Newest" [selected]
                  - option "Oldest"
                  - option "A–Z"
              - radiogroup "View" [ref=e603]:
                - radio "Grid" [checked] [ref=e604] [cursor=pointer]
                - radio "List" [ref=e611] [cursor=pointer]
            - generic "Jump to a year" [ref=e613]:
              - button "2012, 4 events" [ref=e614] [cursor=pointer]:
                - generic [ref=e616]: "2012"
              - button "2013, 3 events" [ref=e617] [cursor=pointer]:
                - generic [ref=e619]: "2013"
              - button "2017, 1 events" [ref=e620] [cursor=pointer]:
                - generic [ref=e622]: "2017"
              - button "2019, 1 events" [ref=e623] [cursor=pointer]:
                - generic [ref=e625]: "2019"
              - button "2022, 4 events" [ref=e626] [cursor=pointer]:
                - generic [ref=e628]: "2022"
              - button "2023, 1 events" [ref=e629] [cursor=pointer]:
                - generic [ref=e631]: "2023"
              - button "2024, 2 events" [ref=e632] [cursor=pointer]:
                - generic [ref=e634]: "2024"
              - button "2025, 3 events" [ref=e635] [cursor=pointer]:
                - generic [ref=e637]: "2025"
              - button "2026, 7 events" [ref=e638] [cursor=pointer]:
                - generic [ref=e640]: "2026"
          - paragraph [ref=e641]: Showing all 27 events
          - generic [ref=e642]:
            - region "2026" [ref=e643]:
              - generic [ref=e644]:
                - heading "2026" [level=3] [ref=e645]:
                  - text: "2026"
                  - generic [aria-hidden] [ref=e646]: "2026"
                - paragraph [ref=e647]: 7 events
                - generic [ref=e648]:
                  - button "Earlier in 2026" [disabled] [ref=e649]
                  - button "More from 2026" [ref=e652] [cursor=pointer]
              - list "2026 events" [ref=e655]:
                - listitem [ref=e656]:
                  - 'link "NSU Chess & Carrom 2026, 6–7 Oct 2026. Champions: Shadow Hunters (male doubles), Double Trouble (female doubles)" [ref=e659] [cursor=pointer]':
                    - /url: /events/ncc/2026
                    - generic [ref=e661]: Chess & carrom · Intra-NSU
                    - generic [ref=e669]:
                      - generic [ref=e670]: NCC'26
                      - generic [ref=e671]: NSU Chess & Carrom 2026
                      - generic [ref=e672]: Shadow Hunters (male doubles), Double Trouble (female doubles)
                    - generic [ref=e680]:
                      - generic [ref=e681]: 6–7 Oct 2026 · NSU Main Plaza
                      - generic [ref=e682]: "Champions: Shadow Hunters"
                      - generic [ref=e683]: Results & photos
                - listitem [ref=e686]:
                  - 'link "NSU Basketball League (NBL) 2026, 29 Aug 2026. Champions: Old Bits (male), Team Mad (co-ed)" [ref=e689] [cursor=pointer]':
                    - /url: /events/nbl/2026
                    - generic [ref=e691]: Basketball · Intra-NSU
                    - generic [ref=e697]:
                      - generic [ref=e698]: NBL'26
                      - generic [ref=e699]: NSU Basketball League (NBL) 2026
                      - generic [ref=e700]: Old Bits (male), Team Mad (co-ed)
                    - generic [ref=e708]:
                      - generic [ref=e709]: 29 Aug 2026 · NSU Indoor
                      - generic [ref=e710]: "Champions: Old Bits"
                      - generic [ref=e711]: Results & photos
                - listitem [ref=e714]:
                  - 'link "NSU World Cup Fiesta 2026, 5–22 Jul 2026. Champions: BBA Elites" [ref=e717] [cursor=pointer]':
                    - /url: /events/nwcf/2026
                    - generic [ref=e719]: Futsal · Festivals
                    - generic [ref=e725]:
                      - generic [ref=e726]: NWCF'26
                      - generic [ref=e727]: NSU World Cup Fiesta 2026
                      - generic [ref=e728]: BBA Elites
                    - generic [ref=e736]:
                      - generic [ref=e737]: 5–22 Jul 2026 · NSU Indoor
                      - generic [ref=e738]: "Champions: BBA Elites"
                      - generic [ref=e739]: Results & photos
                - listitem [ref=e742]:
                  - link "KHAR NIGHTS, 26 Apr 2026" [ref=e745] [cursor=pointer]:
                    - /url: /events/khar/2026
                    - generic [ref=e747]: Festivals
                    - generic [ref=e755]:
                      - generic [ref=e756]: KHAR'26
                      - generic [ref=e757]: KHAR NIGHTS
                    - generic [ref=e758]:
                      - generic [ref=e759]: 26 Apr 2026 · NSU Indoor
                      - generic [ref=e760]: Results & photos
                - listitem [ref=e763]:
                  - 'link "NSU Inter Batch Cricket Tournament 2026, 21–22 Apr 2026. Champions: Batch 21 (male), Senior Batch (female)" [ref=e766] [cursor=pointer]':
                    - /url: /events/nibct/2026
                    - generic [ref=e768]: Cricket · Inter-batch
                    - generic [ref=e774]:
                      - generic [ref=e775]: NIBCT'26
                      - generic [ref=e776]: NSU Inter Batch Cricket Tournament 2026
                      - generic [ref=e777]: Batch 21 (male), Senior Batch (female)
                    - generic [ref=e785]:
                      - generic [ref=e786]: 21–22 Apr 2026 · Anvir Cricket Stadium
                      - generic [ref=e787]: "Champions: Batch 21"
                      - generic [ref=e788]: Results & photos
                - listitem [ref=e791]:
                  - 'link "NSU Inter Batch Football Tournament 2026, 19–20 Apr 2026. Champions: Batch 23 (male), Junior Batch (female)" [ref=e794] [cursor=pointer]':
                    - /url: /events/nibft/2026
                    - generic [ref=e796]: Football · Inter-batch
                    - generic [ref=e802]:
                      - generic [ref=e803]: NIBFT'26
                      - generic [ref=e804]: NSU Inter Batch Football Tournament 2026
                      - generic [ref=e805]: Batch 23 (male), Junior Batch (female)
                    - generic [ref=e813]:
                      - generic [ref=e814]: 19–20 Apr 2026 · ABG South Zone 11-A-side Football Field-1
                      - generic [ref=e815]: "Champions: Batch 23"
                      - generic [ref=e816]: Results & photos
                - listitem [ref=e819]:
                  - 'link "NSUSC Shuttle Masters 2026, 2 Feb 2026. Champions: CSE (male), BBA General (female)" [ref=e822] [cursor=pointer]':
                    - /url: /events/nsm/2026
                    - generic [ref=e824]: Badminton · Intra-NSU
                    - generic [ref=e830]:
                      - generic [ref=e831]: NSM'26
                      - generic [ref=e832]: NSUSC Shuttle Masters 2026
                      - generic [ref=e833]: CSE (male), BBA General (female)
                    - generic [ref=e841]:
                      - generic [ref=e842]: 2 Feb 2026 · NSU Indoor
                      - generic [ref=e843]: "Champions: CSE"
                      - generic [ref=e844]: Results & photos
            - region "2025" [ref=e857]:
              - generic [ref=e858]:
                - heading "2025" [level=3] [ref=e859]:
                  - text: "2025"
                  - generic [aria-hidden] [ref=e860]: "2025"
                - paragraph [ref=e861]: 3 events
                - generic [ref=e862]:
                  - button "Earlier in 2025" [disabled] [ref=e863]
                  - button "More from 2025" [disabled] [ref=e866]
              - list "2025 events" [ref=e869]:
                - listitem [ref=e870]:
                  - 'link "Clemon Uni Campus Cricket 2025, 26–28 Oct 2025. Champions: NSUHRC (male), NSUEDC (female)" [ref=e873] [cursor=pointer]':
                    - /url: /events/cucc/2025
                    - generic [ref=e875]: Cricket · Inter-university
                    - generic [ref=e881]:
                      - generic [ref=e882]: CUCC'25
                      - generic [ref=e883]: Clemon Uni Campus Cricket 2025
                      - generic [ref=e884]: NSUHRC (male), NSUEDC (female)
                    - generic [ref=e892]:
                      - generic [ref=e893]: 26–28 Oct 2025 · NSU Outdoor
                      - generic [ref=e894]: "Champions: NSUHRC"
                      - generic [ref=e895]: Results & photos
                - listitem [ref=e898]:
                  - link "NSUSC Internal Football Tournament 2025, 2025" [ref=e901] [cursor=pointer]:
                    - /url: /events/nift/2025
                    - generic [ref=e903]: Football · Intra-NSU
                    - generic [ref=e909]:
                      - generic [ref=e910]: NIFT'25
                      - generic [ref=e911]: NSUSC Internal Football Tournament 2025
                    - generic [ref=e912]:
                      - generic [ref=e913]: "2025"
                      - generic [ref=e914]: Results & photos
                - listitem [ref=e917]:
                  - 'link "Abir Memorial Football Tournament 2025, 2025. Champions: NSU Warriors" [ref=e920] [cursor=pointer]':
                    - /url: /events/amft/2025
                    - generic [ref=e922]: Football · Intra-NSU
                    - generic [ref=e928]:
                      - generic [ref=e929]: AMFT'25
                      - generic [ref=e930]: Abir Memorial Football Tournament 2025
                      - generic [ref=e931]: NSU Warriors
                    - generic [ref=e939]:
                      - generic [ref=e940]: "2025"
                      - generic [ref=e941]: "Champions: NSU Warriors"
                      - generic [ref=e942]: Results & photos
            - region "2024" [ref=e951]:
              - generic [ref=e952]:
                - heading "2024" [level=3] [ref=e953]:
                  - text: "2024"
                  - generic [aria-hidden] [ref=e954]: "2024"
                - paragraph [ref=e955]: 2 events
                - generic [ref=e956]:
                  - button "Earlier in 2024" [disabled] [ref=e957]
                  - button "More from 2024" [disabled] [ref=e960]
              - list "2024 events" [ref=e963]:
                - listitem [ref=e964]:
                  - 'link "NFL 2024, 1–3 Dec 2024. Champions: NSUSC (male), NSUSC (female)" [ref=e967] [cursor=pointer]':
                    - /url: /events/nfl/2024
                    - generic [ref=e969]: Football · Intra-NSU
                    - generic [ref=e975]:
                      - generic [ref=e976]: NFL'24
                      - generic [ref=e977]: NFL 2024
                      - generic [ref=e978]: NSUSC (male), NSUSC (female)
                    - generic [ref=e986]:
                      - generic [ref=e987]: 1–3 Dec 2024 · Swadesh Arena
                      - generic [ref=e988]: "Champions: NSUSC"
                      - generic [ref=e989]: Results & photos
                - listitem [ref=e992]:
                  - 'link "NPL 2024, 16–24 Oct 2024. Champions: Pharmacy (Pharma Kings)" [ref=e995] [cursor=pointer]':
                    - /url: /events/npl/2024
                    - generic [ref=e1004]: Intra-NSU
                    - generic [ref=e1012]:
                      - generic [ref=e1013]: NPL'24
                      - generic [ref=e1014]: NPL 2024
                      - generic [ref=e1015]: Pharmacy (Pharma Kings)
                    - generic [ref=e1023]:
                      - generic [ref=e1024]: 16–24 Oct 2024 · NSU Outdoor
                      - generic [ref=e1025]: "Champions: Pharmacy (Pharma Kings)"
                      - generic [ref=e1026]: Results & photos
            - region "2023" [ref=e1034]:
              - generic [ref=e1035]:
                - heading "2023" [level=3] [ref=e1036]:
                  - text: "2023"
                  - generic [aria-hidden] [ref=e1037]: "2023"
                - paragraph [ref=e1038]: 1 event
                - generic [ref=e1039]:
                  - button "Earlier in 2023" [disabled] [ref=e1040]
                  - button "More from 2023" [disabled] [ref=e1043]
              - list "2023 events" [ref=e1046]:
                - listitem [ref=e1047]:
                  - link "NSUSC Sports Carnival Season 02, 2023" [ref=e1050] [cursor=pointer]:
                    - /url: /events/nsc/2023
                    - generic [ref=e1052]: Multi-sport · Inter-university
                    - generic [ref=e1060]:
                      - generic [ref=e1061]: NSC'23
                      - generic [ref=e1062]: NSUSC Sports Carnival Season 02
                    - generic [ref=e1063]:
                      - generic [ref=e1064]: "2023"
                      - generic [ref=e1065]: Results & photos
            - region "2022" [ref=e1072]:
              - generic [ref=e1073]:
                - heading "2022" [level=3] [ref=e1074]:
                  - text: "2022"
                  - generic [aria-hidden] [ref=e1075]: "2022"
                - paragraph [ref=e1076]: 4 events
                - generic [ref=e1077]:
                  - button "Earlier in 2022" [disabled] [ref=e1078]
                  - button "More from 2022" [disabled] [ref=e1081]
              - list "2022 events" [ref=e1084]:
                - listitem [ref=e1085]:
                  - link "BIUSC 2022 Basketball, 2022" [ref=e1088] [cursor=pointer]:
                    - /url: /events/biusc-b/2022
                    - generic [ref=e1090]: Basketball · Inter-university
                    - generic [ref=e1096]:
                      - generic [ref=e1097]: BIUSC-B'22
                      - generic [ref=e1098]: BIUSC 2022 Basketball
                    - generic [ref=e1099]:
                      - generic [ref=e1100]: "2022"
                      - generic [ref=e1101]: Results & photos
                - listitem [ref=e1104]:
                  - link "Bangabandhu Inter University Sports Championship '22, 2022" [ref=e1107] [cursor=pointer]:
                    - /url: /events/biusc/2022
                    - generic [ref=e1109]: Multi-sport · Inter-university
                    - generic [ref=e1117]:
                      - generic [ref=e1118]: BIUSC'22
                      - generic [ref=e1119]: Bangabandhu Inter University Sports Championship '22
                    - generic [ref=e1120]:
                      - generic [ref=e1121]: "2022"
                      - generic [ref=e1122]: Results & photos
                - listitem [ref=e1125]:
                  - link "NFL 2022, 2022" [ref=e1128] [cursor=pointer]:
                    - /url: /events/nfl/2022
                    - generic [ref=e1130]: Football · Intra-NSU
                    - generic [ref=e1136]:
                      - generic [ref=e1137]: NFL'22
                      - generic [ref=e1138]: NFL 2022
                    - generic [ref=e1139]:
                      - generic [ref=e1140]: "2022"
                      - generic [ref=e1141]: Results & photos
                - listitem [ref=e1144]:
                  - link "NCL 2022, 2022" [ref=e1147] [cursor=pointer]:
                    - /url: /events/ncl/2022
                    - generic [ref=e1149]: Cricket · Intra-NSU
                    - generic [ref=e1155]:
                      - generic [ref=e1156]: NCL'22
                      - generic [ref=e1157]: NCL 2022
                    - generic [ref=e1158]:
                      - generic [ref=e1159]: "2022"
                      - generic [ref=e1160]: Results & photos
            - region "2019" [ref=e1170]:
              - generic [ref=e1171]:
                - heading "2019" [level=3] [ref=e1172]:
                  - text: "2019"
                  - generic [aria-hidden] [ref=e1173]: "2019"
                - paragraph [ref=e1174]: 1 event
                - generic [ref=e1175]:
                  - button "Earlier in 2019" [disabled] [ref=e1176]
                  - button "More from 2019" [disabled] [ref=e1179]
              - list "2019 events" [ref=e1182]:
                - listitem [ref=e1183]:
                  - link "NSU Chess & Carrom 2019, 2019" [ref=e1186] [cursor=pointer]:
                    - /url: /events/ncc/2019
                    - generic [ref=e1195]: Chess & carrom · Intra-NSU
                    - generic [ref=e1203]:
                      - generic [ref=e1204]: NCC'19
                      - generic [ref=e1205]: NSU Chess & Carrom 2019
                    - generic [ref=e1206]:
                      - generic [ref=e1207]: "2019"
                      - generic [ref=e1208]: Results & photos
            - region "2017" [ref=e1215]:
              - generic [ref=e1216]:
                - heading "2017" [level=3] [ref=e1217]:
                  - text: "2017"
                  - generic [aria-hidden] [ref=e1218]: "2017"
                - paragraph [ref=e1219]: 1 event
                - generic [ref=e1220]:
                  - button "Earlier in 2017" [disabled] [ref=e1221]
                  - button "More from 2017" [disabled] [ref=e1224]
              - list "2017 events" [ref=e1227]:
                - listitem [ref=e1228]:
                  - link "NSUSC Shuttle Masters 2017, 2017" [ref=e1231] [cursor=pointer]:
                    - /url: /events/nsm/2017
                    - generic [ref=e1233]: Badminton · Intra-NSU
                    - generic [ref=e1239]:
                      - generic [ref=e1240]: NSM'17
                      - generic [ref=e1241]: NSUSC Shuttle Masters 2017
                    - generic [ref=e1242]:
                      - generic [ref=e1243]: "2017"
                      - generic [ref=e1244]: Results & photos
            - region "2013" [ref=e1251]:
              - generic [ref=e1252]:
                - heading "2013" [level=3] [ref=e1253]:
                  - text: "2013"
                  - generic [aria-hidden] [ref=e1254]: "2013"
                - paragraph [ref=e1255]: 3 events
                - generic [ref=e1256]:
                  - button "Earlier in 2013" [disabled] [ref=e1257]
                  - button "More from 2013" [disabled] [ref=e1260]
              - list "2013 events" [ref=e1263]:
                - listitem [ref=e1264]:
                  - link "Intra NSU Football Tournament 2013, 2013" [ref=e1267] [cursor=pointer]:
                    - /url: /events/ift/2013
                    - generic [ref=e1269]: Football · Intra-NSU
                    - generic [ref=e1275]:
                      - generic [ref=e1276]: IFT'13
                      - generic [ref=e1277]: Intra NSU Football Tournament 2013
                    - generic [ref=e1278]:
                      - generic [ref=e1279]: "2013"
                      - generic [ref=e1280]: Results & photos
                - listitem [ref=e1283]:
                  - link "Inter University Futsal 2013, 2013" [ref=e1286] [cursor=pointer]:
                    - /url: /events/iuf/2013
                    - generic [ref=e1293]: Futsal · Inter-university
                    - generic [ref=e1299]:
                      - generic [ref=e1300]: IUF'13
                      - generic [ref=e1301]: Inter University Futsal 2013
                    - generic [ref=e1302]:
                      - generic [ref=e1303]: "2013"
                      - generic [ref=e1304]: Results & photos
                - listitem [ref=e1307]:
                  - link "North South University Premier League 2013, 2013" [ref=e1310] [cursor=pointer]:
                    - /url: /events/npl/2013
                    - generic [ref=e1312]: Intra-NSU
                    - generic [ref=e1320]:
                      - generic [ref=e1321]: NPL'13
                      - generic [ref=e1322]: North South University Premier League 2013
                    - generic [ref=e1323]:
                      - generic [ref=e1324]: "2013"
                      - generic [ref=e1325]: Results & photos
            - region "2012" [ref=e1334]:
              - generic [ref=e1335]:
                - heading "2012" [level=3] [ref=e1336]:
                  - text: "2012"
                  - generic [aria-hidden] [ref=e1337]: "2012"
                - paragraph [ref=e1338]: 4 events
                - generic [ref=e1339]:
                  - button "Earlier in 2012" [disabled] [ref=e1340]
                  - button "More from 2012" [disabled] [ref=e1343]
              - list "2012 events" [ref=e1346]:
                - listitem [ref=e1347]:
                  - link "Intra NSU Table Tennis Tournament 2012, 2012" [ref=e1350] [cursor=pointer]:
                    - /url: /events/itt/2012
                    - generic [ref=e1352]: Table tennis · Intra-NSU
                    - generic [ref=e1358]:
                      - generic [ref=e1359]: ITT'12
                      - generic [ref=e1360]: Intra NSU Table Tennis Tournament 2012
                    - generic [ref=e1361]:
                      - generic [ref=e1362]: "2012"
                      - generic [ref=e1363]: Results & photos
                - listitem [ref=e1366]:
                  - link "Intra NSU Cricket Tournament 2012, 2012" [ref=e1369] [cursor=pointer]:
                    - /url: /events/ict/2012
                    - generic [ref=e1371]: Cricket · Intra-NSU
                    - generic [ref=e1377]:
                      - generic [ref=e1378]: ICT'12
                      - generic [ref=e1379]: Intra NSU Cricket Tournament 2012
                    - generic [ref=e1380]:
                      - generic [ref=e1381]: "2012"
                      - generic [ref=e1382]: Results & photos
                - listitem [ref=e1385]:
                  - link "Intra NSU Football Tournament 2012, 2012" [ref=e1388] [cursor=pointer]:
                    - /url: /events/ift/2012
                    - generic [ref=e1390]: Football · Intra-NSU
                    - generic [ref=e1396]:
                      - generic [ref=e1397]: IFT'12
                      - generic [ref=e1398]: Intra NSU Football Tournament 2012
                    - generic [ref=e1399]:
                      - generic [ref=e1400]: "2012"
                      - generic [ref=e1401]: Results & photos
                - listitem [ref=e1404]:
                  - link "Club Carnival 2012, 2012" [ref=e1407] [cursor=pointer]:
                    - /url: /events/cc/2012
                    - generic [ref=e1409]: Multi-sport · Festivals
                    - generic [ref=e1417]:
                      - generic [ref=e1418]: CC'12
                      - generic [ref=e1419]: Club Carnival 2012
                    - generic [ref=e1420]:
                      - generic [ref=e1421]: "2012"
                      - generic [ref=e1422]: Results & photos
            - region "Undated" [ref=e1432]:
              - generic [ref=e1433]:
                - heading "Undated" [level=3] [ref=e1434]:
                  - text: Undated
                  - generic [aria-hidden] [ref=e1435]: Undated
                - paragraph [ref=e1436]: 1 event
                - generic [ref=e1437]:
                  - button "Earlier in Undated" [disabled] [ref=e1438]
                  - button "More from Undated" [disabled] [ref=e1441]
              - list "Undated events" [ref=e1444]:
                - listitem [ref=e1445]:
                  - link "NSUSC Sports Carnival Season 01" [ref=e1448] [cursor=pointer]:
                    - /url: /events/nsc/nsusc-sports-carnival-season-01
                    - generic [ref=e1450]: Multi-sport · Festivals
                    - generic [ref=e1458]:
                      - generic [ref=e1459]: NSC'S1
                      - generic [ref=e1460]: NSUSC Sports Carnival Season 01
                    - generic [ref=e1461]:
                      - generic [ref=e1462]: Date not on record
                      - generic [ref=e1463]: Results & photos
        - region "Records & numbers" [ref=e1477]:
          - heading "Records & numbers" [level=2] [ref=e1478]
          - generic [ref=e1479]:
            - generic [ref=e1480]:
              - generic [ref=e1481]: 27 Tournaments
              - generic [ref=e1483]:
                - generic [ref=e1484]: "2"
                - generic [ref=e1486]: "7"
              - generic [aria-hidden] [ref=e1488]: Tournaments
              - list:
                - listitem:
                  - generic: Football
                  - generic: "7"
                - listitem:
                  - generic: Cricket
                  - generic: "4"
                - listitem:
                  - generic: Multi-sport
                  - generic: "4"
                - listitem:
                  - generic: Other
                  - generic: "3"
                - listitem:
                  - generic: Chess & carrom
                  - generic: "2"
                - listitem:
                  - generic: Basketball
                  - generic: "2"
                - listitem:
                  - generic: Futsal
                  - generic: "2"
                - listitem:
                  - generic: Badminton
                  - generic: "2"
                - listitem:
                  - generic: Table tennis
                  - generic: "1"
            - generic [ref=e1489]:
              - generic [ref=e1490]: 8 Sports
              - generic [ref=e1492]: "8"
              - generic [aria-hidden] [ref=e1495]: Sports
            - generic [ref=e1496]:
              - generic [ref=e1497]: 9 Seasons since 2012
              - generic [ref=e1499]: "9"
              - generic [aria-hidden] [ref=e1502]: Seasons since 2012
        - region "Want to host or sponsor an event?" [ref=e1503]:
          - generic [ref=e1504]:
            - generic [ref=e1505]:
              - heading "Want to host or sponsor an event?" [level=2] [ref=e1506]
              - link "Partner with us" [ref=e1507] [cursor=pointer]:
                - /url: /contact?topic=partnership#contact-form
            - list "Past partners" [ref=e1510]:
              - listitem "Coca-Cola" [ref=e1511]:
                - img "Coca-Cola" [ref=e1512]
              - listitem "Airtel" [ref=e1513]:
                - img "Airtel" [ref=e1514]
              - listitem "Honor" [ref=e1515]:
                - img "Honor" [ref=e1516]
              - listitem "Suzuki" [ref=e1517]:
                - img "Suzuki" [ref=e1518]
              - listitem "TVS" [ref=e1519]:
                - img "TVS" [ref=e1520]
              - listitem "Yamaha" [ref=e1521]:
                - img "Yamaha" [ref=e1522]
              - listitem "CCI Bangladesh" [ref=e1523]:
                - img "CCI Bangladesh" [ref=e1524]
              - listitem "Grameenphone" [ref=e1525]:
                - img "Grameenphone" [ref=e1526]
        - region "Want to play in the next one?" [ref=e1527]:
          - generic [ref=e1528]:
            - generic [ref=e1529]:
              - heading "Want to play in the next one?" [level=2] [ref=e1530]
              - paragraph [ref=e1531]: Fill in the sign-up form and the panel will contact you about trials for your sport.
            - generic [ref=e1532]:
              - paragraph [ref=e1533]: Your sport
              - radiogroup "Your sport" [ref=e1534]:
                - radio "Badminton" [checked] [ref=e1535] [cursor=pointer]
                - radio "Cricket" [ref=e1541] [cursor=pointer]
                - radio "Football" [ref=e1547] [cursor=pointer]
                - radio "Table Tennis" [ref=e1553] [cursor=pointer]
                - radio "Volleyball" [ref=e1559] [cursor=pointer]
              - generic [ref=e1568]:
                - link "Join the club (opens the sign-up form)" [ref=e1570] [cursor=pointer]:
                  - /url: https://forms.google.com/nsusc-membership
                  - generic [ref=e1571]: Join the club
                  - generic [aria-hidden] [ref=e1574]:
                    - text: Admit one
                    - generic [ref=e1575]: NSU SC
                  - generic [ref=e1576]: (opens the sign-up form)
                - link "Badminton squads" [ref=e1577] [cursor=pointer]:
                  - /url: /teams?sport=badminton
    - contentinfo [ref=e1578]:
      - generic [ref=e1579]:
        - link [ref=e1580] [cursor=pointer]:
          - /url: /
          - img "NSU SC logo" [ref=e1582]
          - text: NSU Games & Sports Club
        - navigation "Footer" [ref=e1583]:
          - list [ref=e1584]:
            - listitem [ref=e1585]:
              - link "Events" [ref=e1586] [cursor=pointer]:
                - /url: /events
            - listitem [ref=e1587]:
              - link "Teams" [ref=e1588] [cursor=pointer]:
                - /url: /teams
            - listitem [ref=e1589]:
              - link "Achievements" [ref=e1590] [cursor=pointer]:
                - /url: /achievements
            - listitem [ref=e1591]:
              - link "Members" [ref=e1592] [cursor=pointer]:
                - /url: /members
            - listitem [ref=e1593]:
              - link "Alumni" [ref=e1594] [cursor=pointer]:
                - /url: /alumni
            - listitem [ref=e1595]:
              - link "Blog" [ref=e1596] [cursor=pointer]:
                - /url: /blog
            - listitem [ref=e1597]:
              - link "About" [ref=e1598] [cursor=pointer]:
                - /url: /about
            - listitem [ref=e1599]:
              - link "Contact" [ref=e1600] [cursor=pointer]:
                - /url: /contact
      - generic [ref=e1601]:
        - paragraph [ref=e1602]: © 2026 NSU Games & Sports Club, North South University
        - link "sports@northsouth.edu" [ref=e1604] [cursor=pointer]:
          - /url: mailto:sports@northsouth.edu
  - alert [ref=e1605]
  - button "Interface sounds" [ref=e1606] [cursor=pointer]
  - generic [ref=e1613] [cursor=pointer]:
    - generic [ref=e1616]: 1 error
    - button "Hide Errors" [ref=e1617]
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