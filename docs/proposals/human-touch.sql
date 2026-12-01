-- Human-touch copy pass (1 Dec 2026): achievement and event texts rewritten as plain facts.
-- Only facts already in each old text are kept; nothing is added. The old text is above each update.
-- Each update matches the old text by its md5, so a text edited in the admin since then is skipped
-- (re-run safe). Run in the Supabase SQL editor. Public pages refresh within an hour, or after any
-- admin save. Data note: the Shuttle Masters 2026 description said "2025"; the new text says 2026.

begin;

-- ===== Achievements: title and story =====

-- A Proud Milestone for NSUSC!
-- old:
--   We are thrilled to celebrate a remarkable achievement as the North South University Games and Sports Club (NSUSC) was officially recognized as an APPRECIATION PARTNER of the prestigious PUNAB July Uprising Memorial Award 2026.
--   
--   This honor stands as a testament to our dedication, community spirit, and continuous commitment to excellence. The event concluded with great success, marking yet another memorable chapter in our club's history.
--   
--   A heartfelt thank you to everyone who supported us on this journey. We look forward to reaching even greater heights together!
update public.achievements
set title = $t$Appreciation Partner, PUNAB July Uprising Memorial Award 2026$t$,
    description = $d$NSU Games & Sports Club was named an Appreciation Partner of the PUNAB July Uprising Memorial Award 2026.

Thanks to everyone who supported the club this year.$d$
where id = 'd09cef27-371e-4b86-a6a5-d493b57891db' and md5(title) = '7bac0d50b8d9509ad416d5a7ea541441' and md5(description) = '7569d4f279af5fa8abb7f36a370a8dc5';

-- Kazi Ibrahim Ahamed Mridul: Champion & Best Player, Futsal League Bangladesh 2026
-- old:
--   From roaming the NAC-SAC corridors to taking center stage on the national field, Kazi Ibrahim Ahamed Mridul has officially cemented his status as a true star of NSU!
--   
--   We extend our heartiest congratulations to Mridul, captain of IM10 FC, for leading his team to victory as Champions of the prestigious Futsal League Bangladesh 2026—and earning the well-deserved title of Best Player of the Tournament!
--   
--   Leading from the front with relentless passion, tactical brilliance, and inspiring sportsmanship, Mridul demonstrated exactly what it means to be an NSUer. His exceptional drive and leadership on the court have brought immense pride to the entire North South University community.
--   
--   Congratulations, Captain! Thank you for inspiring us all and making NSU proud on the biggest stage. Here's to many more historic triumphs ahead!
update public.achievements
set title = $t$Kazi Ibrahim Ahamed Mridul: Champion and Best Player, Futsal League Bangladesh 2026$t$,
    description = $d$Kazi Ibrahim Ahamed Mridul captained IM10 FC to the Futsal League Bangladesh 2026 title and was named Best Player of the Tournament.

From the NAC-SAC corridors to the national league. Congratulations, captain.$d$
where id = '382c49a4-67c5-4ae2-9453-2503a29aa1a2' and md5(title) = '5b7a13227307c4b9af275eed1704084a' and md5(description) = '3193e7d158eb0683e15e020f766008eb';

-- BIUSC 2022 Prize Giving Ceremony
-- old:
--   The North South University Games and Sports Club (NSUSC) celebrated a historic milestone at the BIUSC 2022 Prize Giving Ceremony, honoring the exceptional achievements, passion, and sportsmanship of our student-athletes.
--   
--   Representing NSU across multiple athletic disciplines, our teams delivered standout performances and secured prestigious national honors. Their hard work and dedication reconfirmed NSUSC's commitment to fostering athletic excellence and university pride.
--   
--   Congratulations to all the champions, participants, and supporters who made this campaign unforgettable. We remain dedicated to elevating NSU's banner to even greater heights.
update public.achievements
set title = $t$Honoured at the BIUSC 2022 prize giving$t$,
    description = $d$NSU's athletes were honoured at the Bangabandhu Inter University Sports Championship (BIUSC) 2022 prize giving ceremony.

NSU teams played in several sports at BIUSC 2022. Congratulations to everyone who played, won and supported them.$d$
where id = 'd6894604-5021-4719-a27d-8ab74b469c55' and md5(title) = '1b01f8f1ffd49fcd77407ae1af1d9794' and md5(description) = '7d6c68e0b41f82b6696b2a9b177a770c';

-- NFL 2022 Trophy Unveiling & Media Coverage
-- old:
--   The official trophy unveiling ceremony for the NSU Football League (NFL) 2022 was held with great enthusiasm, setting the stage for one of the most anticipated sporting events of the year.
--   
--   The event garnered widespread attention, featuring extensive coverage across major media outlets, television networks, and digital platforms. The press highlight showcased the vibrant energy, team spirit, and intense competitive drive defining NSU's athletic culture.
update public.achievements
set title = $t$NFL 2022 trophy unveiling$t$,
    description = $d$The trophy for the NSU Football League (NFL) 2022 was unveiled before the tournament.

Newspapers, TV channels and online media covered the unveiling.$d$
where id = '1dc83284-da5f-4474-8e19-38f6c052db89' and md5(title) = '4346475223fabcd3adccf8d1fad7f137' and md5(description) = '71714ac92454ba861cdd330524a81053';

-- NSU Sports Carnival: Celebrating Spirit & Athletics
-- old:
--   Prize giving ceremony.
--   
--   The NSU Sports Carnival brings together students, faculty, and sports enthusiasts for an exhilarating celebration of athletic excellence, teamwork, and campus unity.
--   
--   Featuring a diverse range of sports competitions—from high-octane track events to thrilling team sports—the carnival provides an inclusive platform for athletes to showcase their talents, build lasting camaraderie, and ignite true university spirit.
--   
--   Join us as we cheer on our teams, celebrate amazing achievements, and foster a vibrant sports culture across the entire North South University community!
update public.achievements
set title = $t$NSU Sports Carnival prize giving$t$,
    description = $d$Prize giving at the NSU Sports Carnival.

The carnival is a multi-sport event for NSU students and faculty, with track events and team sports.$d$
where id = '8fb0adcb-07d2-475b-96eb-9b864ca30a18' and md5(title) = '941852bb44c3e75db042881a5bd4aced' and md5(description) = '20d7cec4a2a09b6311374d756796e928';

-- Inauguration of the New North South University Field
-- old:
--   North South University celebrated a monumental milestone with the official inauguration of its brand-new, state-of-the-art sports field—a transformative step forward for campus athletics and student life.
--   
--   Designed to meet modern athletic standards, the new field provides NSU student-athletes with a world-class facility to train, compete, and excel across various sports disciplines. The grand opening ceremony brought together university leadership, faculty, students, and sports enthusiasts in a vibrant celebration of passion and community spirit.
--   
--   This new arena stands as a symbol of NSU's unwavering commitment to fostering physical well-being, competitive excellence, and a thriving sports culture for generations to come!
update public.achievements
set title = $t$Inauguration of the new NSU field$t$,
    description = $d$North South University opened its new sports field with an inauguration ceremony attended by university leadership, faculty and students.

The field gives NSU's squads a place on campus to train and play.$d$
where id = 'd654acd3-e047-4eb5-9a66-bfd5eeb51a71' and md5(title) = 'e2c8dc1f4455370205345dbfc23f2b27' and md5(description) = '964e91ccafc1a9a4470d1d36ca745888';

-- Golden Memories: Hattrick Champions
-- old:
--   Batch '96 NSU • Intra NSU Football Tournament 1997
--   
--   Celebrating a legendary legacy in NSU sports history! Batch '96 secured an extraordinary hat-trick victory at the Intra NSU Football Tournament in 1997, leaving an indelible mark of excellence, teamwork, and passion on the field.
update public.achievements
set title = $t$Hat-trick champions: Batch '96, Intra NSU Football Tournament 1997$t$,
    description = $d$Batch '96 NSU · Intra NSU Football Tournament 1997

Batch '96 won the Intra NSU Football Tournament in 1997, their third title in a row.$d$
where id = 'f7611e8d-6850-4319-897d-2b10ce9c60bf' and md5(title) = '1e3ac29e7422598e2b5040747b7f6c5e' and md5(description) = 'dac53546c2f315890b239fe7c1644458';

-- NSU Crowned Champions of the 2013 ULAB Fair Play Cup
-- old:
--   Celebrating our legacy of excellence: North South University emerged as the undisputed champions of the 6th ULAB Fair Play Cup Inter-Private University Cricket Tournament 2013.
update public.achievements
set title = $t$Champions, 6th ULAB Fair Play Cup 2013$t$,
    description = $d$North South University won the 6th ULAB Fair Play Cup, an inter-private university cricket tournament, in 2013.$d$
where id = 'd66e0ea9-6e28-40e8-b1cc-72a34707abf4' and md5(title) = '5ef35787a3c1d3931347197b9abd44cb' and md5(description) = 'd401bc0f8b0210aa2d61cc5f0c48d954';

-- Celebrating NSU Football's Stellar Run at the BSL Futsal Tournament 2024
-- old:
--   Massive congratulations to the North South University Football Team for securing the Runners-Up position in the BSL Inter-University Futsal Tournament 2024!
update public.achievements
set title = $t$Runners-up, BSL Inter-University Futsal Tournament 2024$t$,
    description = $d$North South University's football team finished runners-up in the BSL Inter-University Futsal Tournament 2024. Congratulations to the squad.$d$
where id = 'fc9eca9d-18c0-4ad0-b2e3-77af14242174' and md5(title) = 'c5c0f223694b2b11e18901060a634b79' and md5(description) = '06b5c7f5314976a0e67b00fec164e0f4';

-- ===== Events: description =====
-- (names stay exactly as on the posters)

-- NSU World Cup Fiesta 2026
-- old:
--   Experience the ultimate campus-wide football craze with the NSU World Cup Fiesta 2026! Organized by NSUSC, this milestone celebration brought global World Cup fever straight to North South University through high-energy futsal tournaments, incredible flash mobs, interactive quiz competitions, and unmatched community spirit.
update public.events
set description = $d$The NSU World Cup Fiesta 2026, organised by NSU SC, brought World Cup season to campus: futsal matches, flash mobs and quiz competitions.$d$
where id = '2e3351cf-8e53-4abb-a294-ea7b857c9d3b' and md5(description) = 'ed8a33d1afa54608d431e8d5e29814d1';

-- NSU Inter Batch Cricket Tournament 2026
-- old:
--   Witness the ultimate clash of batch pride with the NSU Inter Batch Cricket Tournament 2026!
--   Hosted by NSUSC, this high-octane tournament brought together students from across batches for a series of electrifying matches filled with fierce competition, incredible sportsmanship, and unforgettable campus memories on the cricket pitch.
update public.events
set description = $d$The NSU Inter Batch Cricket Tournament 2026, hosted by NSU SC: teams from NSU batches playing each other on the cricket pitch.$d$
where id = 'df1cef59-2055-4aa3-8e02-167f870d3572' and md5(description) = 'fa1701b72b5e890dcd3e662b6404d5cd';

-- NSU Basketball League (NBL) 2026
-- old:
--   Welcome to the inaugural season of the NSU Basketball League (NBL)!
--   Hosted by the North South University Games and Sports Club, this landmark tournament brings together basketball enthusiasts and top talent from across campus to compete, connect, and showcase their passion for the game.
--   
--   Compete across Male, Female, and Co-ed categories for ultimate campus glory.
update public.events
set description = $d$The first season of the NSU Basketball League (NBL), hosted by the NSU Games & Sports Club. Players from across campus compete in Male, Female and Co-ed categories.$d$
where id = '882397d2-9114-46da-8c66-69669e3f79d3' and md5(description) = 'b2697498fa115000de27d19fbe1e6210';

-- NSUSC Internal Football Tournament 2025
-- old:
--   Witness the ultimate intra-club battle at the NSUSC Internal Football Tournament 2025.
--   A thrilling event where NSUSC members traded their executive roles for football boots, coming together on the pitch for high-octane matches, immense team bonding, and unforgettable memories within our club family.
update public.events
set description = $d$The NSUSC Internal Football Tournament 2025: club members, panel included, swapped their roles for football boots and played each other.$d$
where id = 'f9d59994-eacf-4f0a-a0c0-8a21952f9682' and md5(description) = '2deb3ee159df481f1b9382da30947244';

-- Abir Memorial Football Tournament 2025
-- old:
--   Playing for passion, memory, and honor. The Abir Memorial Football Tournament 2025 brought the NSU football community together in a high-spirited tribute tournament hosted by NSUSC. Experience the fierce competition, togetherness, and heartfelt sportsmanship that defined this special event on the pitch.
update public.events
set description = $d$The Abir Memorial Football Tournament 2025, hosted by NSU SC: the NSU football community playing in Abir's memory.$d$
where id = 'cda575f3-ea23-444e-aaa9-c1181b0f560f' and md5(description) = '402c93ab1cc5f1b7049374f11de005a1';

-- Clemon Uni Campus Cricket 2025
-- old:
--   High-octane action on the big stage! In Clemon Uni Campus Cricket 2025, North South University’s cricket team went head-to-head with premier university squads nationwide. Experience how our players brought grit, strategy, and power to the crease, representing NSU with pride and passion!
update public.events
set description = $d$In Clemon Uni Campus Cricket 2025, NSU's cricket team played university squads from across the country.$d$
where id = '7efd149d-6590-4c0d-a982-2f920e06d8d5' and md5(description) = 'a9d8f3a74461078dfa31fd177296d296';

-- BIUSC 2022 Basketball
-- old:
--   Representing NSU on the national hardcourt! At BIUSC 2022, North South University’s basketball team competed against top-tier university squads nationwide in the Bangabandhu Inter University Sports Championship. Experience the clutch plays, teamwork, and pride that defined NSU’s run.
update public.events
set description = $d$NSU's basketball team at BIUSC 2022, the Bangabandhu Inter University Sports Championship, against university squads from across the country.$d$
where id = '1423df26-350d-490f-b02a-6e5c2b701a51' and md5(description) = '42ce6ac4fef5e8cd5c87b311b45a3d1b';

-- Bangabandhu Inter University Sports Championship '22
-- old:
--   Uniting campus sports under the national spotlight! At BIUSC 2022, North South University’s multi-sport contingent competed across various athletic disciplines against premier universities nationwide. Celebrate the grit, determination, and varsity pride that defined NSU's presence at Bangladesh’s largest inter-university sporting spectacle.
update public.events
set description = $d$NSU's multi-sport squad at BIUSC 2022, the Bangabandhu Inter University Sports Championship, competing in several sports against universities from across the country.$d$
where id = '595e6d1c-c988-49ad-abc2-246c1c4bbf4f' and md5(description) = 'ed0fb1ba68e2b3aba5a7d51122d05d68';

-- NFL 2022
-- old:
--   Experience the raw energy and pitch dominance of the NSU Football League (NFL) 2022! Organized by NSUSC, this flagship campus tournament brought together NSU’s finest football talent for high-octane matches, heart-stopping goals, intense team rivalries, and unforgettable campus sportsmanship.
update public.events
set description = $d$The NSU Football League (NFL) 2022, organised by NSU SC, with NSU's football players in a campus league.$d$
where id = '064d3141-e7c9-41cf-8fb2-aeeeb0cb3a48' and md5(description) = '144e0ea49886fcb8ec8d130ed972bcb4';

-- NCL 2022
-- old:
--   Step up to the crease and feel the high-octane excitement of the NSU Cricket League (NCL) 2022! Organized by NSUSC, this premier campus tournament brought together NSU’s top cricketing talent for explosive power-hitting, clutch bowling spells, fierce team rivalries, and unforgettable sportsmanship.
update public.events
set description = $d$The NSU Cricket League (NCL) 2022, organised by NSU SC, with NSU's cricketers in a campus league.$d$
where id = '1962facf-ba27-44db-a05f-e9b311c7659f' and md5(description) = '09b41f7de8abe12af704fd9bb9f3305f';

-- NSUSC Shuttle Masters 2017
-- old:
--   Relive the high-flying badminton action of NSUSC Shuttle Masters 2017! Hosted by NSUSC, this landmark campus tournament showcased NSU’s finest badminton talent in lightning-fast rallies, powerful smashes, intense court battles, and exceptional sportsmanship.
update public.events
set description = $d$NSUSC Shuttle Masters 2017, the club's badminton tournament for NSU players, hosted by NSU SC.$d$
where id = 'ecd7189d-998f-4a55-90ca-9a4cafb28bbf' and md5(description) = '90892effd492cd361f0fd7bcc3dce4c0';

-- NSUSC Sports Carnival Season 01
-- old:
--   Where passion meets multi-sport glory! The NSUSC Sports Carnival Season 01 brought together NSU’s top athletes across various sports disciplines for fierce competition, thrilling victories, and electric campus pride.
update public.events
set description = $d$The first NSUSC Sports Carnival: NSU's athletes competing across several sports.$d$
where id = '9f31c277-df67-4236-b5a8-a6f62c335d22' and md5(description) = '2b5baa6ff6db2e6870a8a795c34838bf';

-- NSUSC Sports Carnival Season 02
-- old:
--   Uniting athletes from over 70 universities in an epic multi-sport spectacle! Presented by Turaag Active, powered by Bashundhara Kings, and co-powered by Smart Technologies, the NSU Inter University Sports Carnival Season 2 (2023) kicked off with a grand trophy unveiling on campus. Hosted by NSUSC, this flagship championship brought together nationwide varsity talent for high-stakes competition, athletic excellence, and unmatched sportsmanship.
update public.events
set description = $d$The NSU Inter University Sports Carnival Season 2 (2023), hosted by NSU SC, with athletes from over 70 universities. Presented by Turaag Active, powered by Bashundhara Kings and co-powered by Smart Technologies. It opened with a trophy unveiling on campus.$d$
where id = 'a139e080-6c4b-4a06-b1b5-6299a3d8a81c' and md5(description) = 'bf89a8abd4d5715c77e5b711410f930b';

-- Intra NSU Football Tournament 2013
-- old:
--   Relive the classic pitch battles of the Intra NSU Football Tournament 2013! Organized by NSUSC, this high-energy campus championship showcased NSU’s top football talent in fierce intra-varsity clashes, dramatic goals, and unmatched sportsmanship.
update public.events
set description = $d$The Intra NSU Football Tournament 2013, organised by NSU SC, between teams of NSU students.$d$
where id = '2828a1dd-aeef-43e6-ab03-d8a8a8d1488a' and md5(description) = '509e1d14d32dc1c508434d9f036621a6';

-- Inter University Futsal 2013
-- old:
--   High-speed indoor action at its finest! The Inter University Futsal 2013 brought together premier university teams for intense, high-octane futsal clashes. See how NSU’s squad showcased razor-sharp skills, quick tactical plays, and relentless passion on the pitch!
update public.events
set description = $d$Inter University Futsal 2013: NSU's futsal squad against teams from other universities.$d$
where id = '30294797-0a45-4b29-853b-32978a49a1b4' and md5(description) = '92d1d8301fa515dcdd74017162485534';

-- North South University Premier League 2013
-- old:
--   High-stakes competition and electric sports action! Organized by NSUSC, the North South University Premier League 2013 brought together NSU’s top athletic talent for fierce team rivalries, dramatic finishes, and unmatched campus pride.
update public.events
set description = $d$The North South University Premier League 2013, organised by NSU SC, between teams of NSU students.$d$
where id = '3578ebcf-6b5d-43af-9892-a2cbab490c52' and md5(description) = '0b8d3c9651782a4e2e01e2b83ea6be6e';

-- Intra NSU Table Tennis Tournament 2012
-- old:
--   Lightning-fast rallies and razor-sharp precision on the table! Organized by NSUSC, the Intra NSU Table Tennis Tournament 2012 brought together NSU’s top ping-pong talent for intense spin battles, quick reflex plays, and true campus sportsmanship.
update public.events
set description = $d$The Intra NSU Table Tennis Tournament 2012, organised by NSU SC, for NSU's table tennis players.$d$
where id = '3d8c3770-f424-4d17-bbe8-322db778338e' and md5(description) = 'fae220ae316741f9c98713c268870a97';

-- Intra NSU Cricket Tournament 2012
-- old:
--   Relive the thrilling pitch action of the Intra NSU Cricket Tournament 2012! Organized by NSUSC, this high-energy campus championship brought together NSU’s finest cricketers for explosive power-hitting, clutch bowling spells, and unforgettable varsity rivalries.
update public.events
set description = $d$The Intra NSU Cricket Tournament 2012, organised by NSU SC, between teams of NSU students.$d$
where id = '058046df-dc69-49a5-a2c3-4306f74644b9' and md5(description) = 'ec15454d9630c3ad189edaf9a1e0575a';

-- Intra NSU Football Tournament 2012
-- old:
--   High-octane pitch battles and classic varsity action! Organized by NSUSC, the Intra NSU Football Tournament 2012 brought together NSU’s top football talent for fierce intra-campus rivalries, dramatic goals, and legendary sportsmanship.
update public.events
set description = $d$The Intra NSU Football Tournament 2012, organised by NSU SC, between teams of NSU students.$d$
where id = '85503255-e1bb-4978-a536-cbde3c15fb6e' and md5(description) = '621ae6dbd35cbc39605b1dd03d36696c';

-- Club Carnival 2012
-- old:
--   Where campus legacy and athletic passion collided! The Club Carnival 2012 transformed NSU into an electric showcase of sportsmanship and team unity. Hosted by NSUSC, this milestone festival welcomed new talent with multi-sport arenas, club showcases, and an unmatched surge of varsity pride.
update public.events
set description = $d$Club Carnival 2012, hosted by NSU SC: sports and club showcases on campus, and a first look at the club for new students.$d$
where id = '280d7ebe-267d-4a38-acca-1c5097d64acc' and md5(description) = '9497295802b41f9256e629ecbe53d2ab';

-- NSUSC Shuttle Masters 2026
-- old:
--   Serve, smash, and dominate the court at the NSUSC Shuttle Masters 2025!
--   Organized by NSUSC, this high-energy badminton championship brought together NSU’s finest players for lightning-fast rallies, razor-sharp precision, fierce court rivalries, and unmatched campus sportsmanship.
update public.events
set description = $d$NSUSC Shuttle Masters 2026, the club's badminton tournament for NSU players, organised by NSU SC.$d$
where id = 'd3c8c809-a75c-45a8-b2f2-460ee269a1db' and md5(description) = '76596770576c1e08e7cbeeede93accf1';

-- NSU Inter Batch Football Tournament 2026
-- old:
--   Experience the ultimate showdown of turf dominance with the NSU Inter Batch Football Tournament 2026! Hosted by NSUSC, this high-energy football championship brought together teams from across batches to compete for glory, featuring heart-stopping goals, elite teamwork, and unforgettable campus camaraderie.
update public.events
set description = $d$The NSU Inter Batch Football Tournament 2026, hosted by NSU SC: teams from NSU batches playing each other.$d$
where id = '89f78f92-ac32-4b12-8c9a-5066e5698643' and md5(description) = '25867a1300769e5f363a69bbde34f2f2';

-- KHAR NIGHTS
-- old:
--   Feel the vibe, embrace the culture, and create unforgettable memories! ✨🔥
--   
--   KHAR EVENT 2026 × NSUSC — Where Moments Become Memories!
update public.events
set description = $d$Khar Nights 2026: the Khar event with NSU SC.$d$
where id = '88b259f3-94e1-4c1e-9758-f2df36efa57c' and md5(description) = 'b7cc05808a8711ec0b2408e197435dc8';

-- NSU Chess & Carrom 2026
-- old:
--   The battle of minds, skills, and precision is back! 🔥
--   
--   Get ready for an exciting showdown where strategy meets passion and every move counts. Who will rise above the competition and claim the championship title?
--   
--   Organized by NSU Games & Sports Club (NSUSC).
update public.events
set description = $d$NSU Chess & Carrom 2026, organised by the NSU Games & Sports Club: chess and carrom tournaments for NSU students.$d$
where id = 'a7dfeee3-fdb6-4c20-a2f1-1530aa61fe1d' and md5(description) = '32add9f96eba51bdaa61294a531483c9';

-- ===== Site content: the home page tagline (the hero line under the club name) =====
-- old:
--   One club, every sport — compete, connect, and represent NSU.
update public.site_content
set content = $t$One club. Every sport. Play for NSU.$t$
where page_key = 'home_tagline' and md5(content) = '3be8788e95eb4834a9c8345cca31f6c2';

commit;
