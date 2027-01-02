# Rebranding (ordered 30 December 2026)

## Design: CHOSEN by the Boss and LIVE since 30 December 2026 (evening)
The homepage is the pattern for every page. It replaces all earlier design plans (system fonts, light and dark, preview branches). Do not invent another look and do not redesign the homepage.
- Load `/ui.css?v=1` (tokens, header `.top`, `.menu`, `.btn`, `.band`, `.in`, `.lead`, form fields, footer `.foot`). Copy the head font links, header and footer from `index.html`, so that every page has the same ones. Page-only styles go in a small file or style block of that page. Rebuilt pages do not load `style.css` or `pages.css`; pages not moved keep them.
- Look: deep navy to electric blue, white text, ice-blue highlights, one pale section where long reading needs it. Headings: Anybody, wide and heavy. Text: Hanken Grotesk. One dark theme only, no light version.
- Long text (guides, reviews) sits on the pale ground of the homepage's guides section (`#F2F6FF`, text `#04123A`), so that it is easy to read.
- The tool itself is on the first screen, already filled with an example and working. No row of equal cards, no emoji as icons, no small capital labels above headings, no fade-in on scroll, no invented counters.
- The 3D scene (`home/scene.js`, three.js) belongs to the homepage only: do not load it on other pages. Pictures of that world may be used where they fit; the student is Microsoft Rocketbox, MIT, notice in `home/student-license.txt`, keep it.
- After a change to `ui.css`: raise `?v=` on every page that loads it, the PRECACHE line and CACHE_VERSION in `service-worker.js`.
- The Boss does not want campus photos as the theme of a design. A licensed photo inside a college review is fine.

## Reading style `reading.css` (live, PR #13): guides, reviews, study abroad
Link it unchanged, after ui.css, with the homepage's font links: `/ui.css?v=1`, then `/reading.css?v=2`. Do not load `blog/post.css`, `style.css` or `pages.css`. Full example: `blog/what-to-do-after-12th.html`.
- Skeleton: `<body class="read">` · skip link · `<div id="bar">` (optional) · header `.top` and footer `.foot` copied from `index.html` (`href="#faq"` becomes `/#faq`) · `<main>` with `.rhead > .in` (`.crumbs`, `h1` with optional `<em>`, `.dek`, `.byline` with "Last checked") and `.sheet` holding `.layout` (`nav.toc` + `article`) and `section.related > h2 + .rgrid > a > small + b`.
- Without a contents list, do not use `.layout`; put `<article style="margin:0 auto">` directly in `.sheet`.
- Blocks inside `article`: `.tldr`, `.box.tip|warn|info` (`.t` = its title), `.tbl > table` (scrolls on phones; put the most needed column first or second), `ol.steps`, `.grid2 > .card(.do|.dont)`, `.stat-row > .stat > b + span`, `.pill(.g|.r|.o)`, `a.tool-cta > div > b + span` + `em`, `figure > img + figcaption`, `pre.copy`, `.check`, `details > summary`, `ul.sources`, `.author`.
- No emoji icons, no small capital labels above headings.
- Generated guides: `node scripts/build-blog.js --only=<slug>` (post files in `scripts/blog-posts/`; fields `checked`, `image` are new). It copies header and footer from `index.html`.

## Guides SEO research (31 December; web search only, no Search Console or Analytics access)
- Topics, so pages do not compete: /blog/what-to-do-after-12th.html = courses, exams and 2027 dates; /blog/career-path-finder-india.html = which exam or licence each career needs; the career finder tool = which career suits me; /blog/cuet-ug-2026-complete-guide.html = CUET 2027 status, pattern, DU subject rule, 2026 scores.
- Searches on 2027 exam dates showed mostly secondary sites that disagree; our pages link the official notice next to each date.
- Recheck: CUET and NEET 2027 notices (not out on 31 Dec), JEE Main session 2 registration closes 3 February, NCHM JEE 2027 date not found.

## Homepage SEO research (30 December; web search only, no Search Console or Analytics access)
- Searches "free online tools for college students India attendance CGPA calculator website" and "student toolkit India free student tools website" returned mostly small tool sites; several offer university-wise CGPA formulas. studenttoolkit.online did not appear in the results shown.
- Proposed split, to confirm before writing: homepage = the brand and "free tools for Indian college students"; `/tools/` = the list of tools; each tool page keeps its own topic. Today both titles start with almost the same words.

## Checklist
Phase 1
- [x] Shared design system (`ui.css`)
- [x] Homepage (live, checked at 390 and 1440 px, commit 2d46f61)
Phase 2 (one per shift, in this order)
- [x] salary (30 December, PR #3; salary guide figures corrected too)
- [x] attendance (30 December, PR #4; law-student line in the attendance guide corrected too)
- [x] CGPA (30 December, PR #6)
- [x] college predictor (30 December, PR #8)
- [ ] resume tools
- [x] letter writer (30 December, PR #5)
- [x] study abroad finder (30 December, PR #7; UK, Australia and New Zealand guides regenerated with it)
- [x] career path finder (30 December, PR #11)
- [x] stock scanner (30 December, PR #10: loom, news and events in the new look; market words explained)
- [x] check my college, campus insider (30 December, PR #9)
- [ ] remaining tools
- [x] tools hub (31 December, PR #12)
Phase 3
- [ ] guides (31 Dec: blog index, what to do after 12th, CUET 2027, career entry rules done, PR #13 and #18)
- [x] student guides (31 December, PR #24: attendance, CGPA vs percentage, improve CGPA, CTC vs in-hand, ATS resume, first internship; the two bunk/75% URLs are redirect stubs)
- [x] college choice guides (31 December, PR #22: tier list, BBA warning signs, MBA red flags, college check)
- [ ] college reviews (phone layout and tables fixed 30 December; new look and sources still open)
  - [x] MBA part 1: IIM Bangalore, Calcutta, Lucknow, Kozhikode, Indore, ISB (31 December, PR #17)
- [x] hubs (colleges hub 1 January, PR #34)
  - [x] study abroad part 2a: Netherlands, Italy, Japan, Sweden, Malaysia (31 December, PR #25); 9 countries open (CLAIMS line 17)
  - [x] study abroad part 1: /study-abroad/ and USA, UK, Canada, Australia, Germany, Ireland, New Zealand, France, Singapore, UAE (31 December, PR #23)
  - [x] study abroad MBBS: Russia, Georgia, Kazakhstan, Uzbekistan (31 December, PR #26)
Phase 4
- [x] generated directory pages (31 December, PR #19: 1,128 directory pages and /colleges/, style in colleges/directory/directory.css)
Site pages
- [x] about, contact, editorial policy, privacy, 404, offline (31 December, PR #14)

SHARED WORK (30 December 2026, ordered by the Boss): Antigravity researches facts and photos page by page, see `FACTS-JOB.md`; results are in `facts/` on branch `antigravity/company-facts`. Before a page is rebuilt, read its file there if there is one, open the sources once more, and use it. Claude teams do not repeat that research. `facts/` is never merged to `main`.

## Salary calculator SEO research (30 December; web search only, no Search Console or Analytics access)
- Searches "CTC to in hand salary calculator 2026-27 freshers": many calculator pages (taxguru, flexiple, salarybox, fincalculator and others). Their sample 12 LPA results spread from about ₹85,000 to ₹91,000 a month and assumptions are often unclear.
- Main topic of /tools/salary-calculator.html: "CTC to in-hand salary calculator 2026-27". Added: in-hand table for 3 to 50 lakh, stated assumptions, PF ceiling of ₹25,000, variable pay, offer comparison, FAQ. The guide /blog/ctc-vs-in-hand-salary-freshers.html keeps "how to read a job offer".
- Recheck after the next Budget (due around February 2027): slabs, rebate, standard deduction. Also West Bengal, Kerala and Punjab professional tax (marked as estimates).

## Letter writer SEO research (30 December; web search only, no Search Console or Analytics access)
- "leave application for college students format to principal India": mostly static sample pages (careers360, PW, school sites, shared documents); they differ on address block and closing.
- "application writer for students free online leave application generator Hindi English": generators exist (trendingaitools, sahildubey.com, EducarePB), mostly leave only; one asks gender for correct Hindi.
- Main topic of /tools/letter-writer.html: leave application and letter writer for students. Added: example-filled preview, half-day format, WhatsApp message, Hindi gender, layout picture, FAQ.
- Recheck each year: UGC fee refund notice (page cites 2025-26; no 2026-27 notice found on ugc.gov.in by search).

## CGPA calculator SEO research (30 December; web search only, no Search Console or Analytics access)
- Searches "CGPA to percentage calculator 10 point scale India 2026" and a required-SGPA query: many converter pages give one multiplier (often 9.5) with no official source; target calculators seen were mostly GPA-style or assumed equal credits.
- Main topic of /tools/cgpa.html: "CGPA calculator: SGPA, CGPA and percentage". /blog/cgpa-vs-percentage-india.html keeps "CGPA vs percentage".
- Added: university grade rules (Anna R2021 leaves U out), decimal credits, required SGPA, percentage to CGPA, saved on the phone, one worked-example picture.
- Open: official PDFs were read only through search (hosts blocked); no official Mumbai 2026 circular found; KTU grade letters not built in.

## Attendance calculator SEO research (30 December; web search only, no Search Console or Analytics access)
- Search "attendance calculator 75% how many classes can I bunk subject wise India college": calculator sites (gauravtiwari.org, openeducat.org, toolisky.com, onlineresult.in) with the same formula; several say the rule applies per subject. They are mostly not official sources.
- Main topic of /tools/attendance.html: "attendance calculator, 75% bunk calculator, by subject". The guide /blog/attendance-guide-india.html keeps rules, condonation and recovery.
- Added: saved subject tracker, mark present or absent with undo, sourced college rules, law-student court position, CBSE 2027 dates, two charts, FAQ.
- Recheck: CBSE shortage cases close 7 January 2027 and decisions by 7 February 2027; then update that line. Official pages were blocked; court and CBSE points come from news reports seen in search.

## Study abroad finder SEO research (30 December; web search only, no Search Console or Analytics access)
- "best country to study abroad for Indian students cost in rupees finder tool 2027": mostly consultancy and edtech lists (upGrad, IDP, Collegedunia, Shiksha); no dedicated rupee finder showed.
- "student visa proof of funds in rupees 2027": consultancy blogs, several with old amounts; no official-link table in rupees showed.
- Main topic of /tools/study-abroad-finder.html: "study abroad finder: which country fits your budget", with visa money in rupees. Each /study-abroad/ guide keeps its own country.
- Rebuild only with `--only=` until all guides are refreshed; charts: `node scripts/build-study-abroad-images.js`.
- Recheck: UK, Canada (September), Germany blocked amount for late 2027, exchange rates. Canada amount seen only in reports.

## College predictor SEO research (30 December; web search only, no Search Console or Analytics access)
- Searches "college predictor by score CUET CLAT percentile India 2027" (Careers360, Shiksha, KollegeApply and others; percentile or rank predictors, mostly one exam each) and DU 2026 cutoff queries: students ask for the score needed at SRCC, SSCBS, Hindu, Hansraj.
- Main topic of /tools/college-predictor.html: "college predictor 2027 by score or rank". Added: DU 2026 round 1 score table and chart, what is loaded per exam, FAQ.
- Recheck: CLAT counselling (court date 7 January 2027); DU rows against the opened official PDF; AILET against NLU Delhi merit lists; JEE, CAT, IPMAT, MH-CET, NIFT are still unsourced estimates.

## Check My College SEO research (30 December; web search only, no Search Console or Analytics access)
- "check university is fake or not by name" and "UGC fake university list 2026": result pages are mostly static lists and articles (careers360, verifybg, collegesgyan); no name checker seen among those shown. They note that a name missing from the fake list does not prove a college is genuine.
- Main topic of /tools/check-my-college.html: check a college by name against the UGC fake list and AISHE. The guide /blog/how-to-check-college-is-genuine.html keeps the 21-point checklist and links to the tool.
- /tools/campus-insider.html stays noindex (a personal compare sheet). Recheck the UGC list when a newer one than February 2026 appears.

## Career finder SEO research (30 December; web search only, no Search Console or Analytics access)
- Search "career test after 12th free online which career is right for me India": mostly coaching or counselling sites; the results did not show their questions or any entry rules.
- Main topic of /tools/career-path-finder.html: "career finder / which career suits me after 12th". /blog/what-to-do-after-12th.html keeps the list of courses and exams.
- Open for phase 3: /blog/career-path-finder-india.html is titled "Best Career Path Finder", so it competes with the tool; its salary tables are unchecked. Give it its own topic and source or remove figures.
- Recheck: YouTube thresholds change 1 February 2027; NEET UG and CUET UG 2027 dates not found yet; NATA and NCHM JEE 2027 brochures not found.

## Stock scanner SEO research (30 December; web search only, no Search Console or Analytics access)
- "live stock scanner ... VWAP order block" shows large free screeners (StockeZee, Dhan ScanX, TradingView scripts); competing on filters is not realistic. Our angle for students: one screen to learn from, with the words explained and the tested record shown.
- The three scanner pages stay `noindex` as before (a finance page with setups; indexing it is for the Boss to decide). So only titles, descriptions and the reading sections changed.
- SEBI PR 50/2026 (August 2026): 87.7% of individual F&O traders had a net loss in FY26, 90.9% in FY25. Read through web search only (sebi.gov.in blocked). Recheck when SEBI publishes a newer study.

## Site pages SEO research (31 December; web search only, no Search Console or Analytics access)
- Search "Student Toolkit studenttoolkit.online about contact" showed the homepage, not the about or contact page, among other sites with similar names (saimistary/studenttoolkitindia, free-student-toolkit.netlify.app). The homepage text seen looked older than the live code.
- These pages are trust pages: one topic each (who we are, how to reach us, how we check), no keyword target.
- contact.html had no form before; it now has one that only opens the visitor's email app. 404, offline and privacy have no FAQ; privacy has no picture, so that its text stays word for word.
- For the Boss: privacy.html says Check My College text goes to Groq; no such call was found in the code on 31 December.

## MBA reviews SEO research, part 1 (31 December; web search only, no Search Console or Analytics access)
- Searches on fee, placements and CAT cutoff per institute: result pages seen were mostly official PDFs and third-party sites (Shiksha, Careers360, Collegedunia, Career Launcher), which differ on fees and cutoffs.
- One topic per page: "<institute> fees, placements and CAT cutoff" (ISB: PGP fees, placements, eligibility). Rankings guide keeps "best MBA colleges".
- Built by `scripts/build-mba-reviews.js` from `scripts/data/mba-reviews.js`; after a figure changes run it with `--images`. Part 2 can add entries there.
- Official college sites, nirfindia.org and Wikimedia Commons are blocked in Claude cloud sessions: no campus photos, own charts only.
- Recheck: fees for 2027-29, IIM Kozhikode 2026 placement report, NIRF 2026 management list (not found), IIM Calcutta fee (third-party only).

## BBA reviews (31 December, PR #16; web search only, no Search Console or Analytics access)
- [x] 8 pages in `colleges/bba/` (loyola-chennai.html is a redirect stub). Built by `scripts/build-bba-reviews.js` from `scripts/bba-review-data.js`; change facts there, not in the HTML.
- Searches on fees, cutoffs and placements of these colleges returned mostly aggregator pages that disagree with each other. Main topic per page: that college's fees, admission or cutoff, and placements, with the source and "not found" said openly.
- Recheck: SSCBS and DDU official fee notices; SSCBS BMS and DDU BMS rows in the DU PDF (now Careers360); KIIT and Loyola fees; newer SSCBS placement report; NIRF 2026 (not confirmed); DU and XET 2027 cycles.
- Other pages may still repeat the old BBA figures (guides in `blog/`, pieces 6 and 10 should check against the data file).

## MBA reviews, part 2 split 1 (31 December, PR #15; web search only, no Search Console or Analytics access)
- Done in the reading pattern: iim-ahmedabad, xlri-jamshedpur, fms-delhi (facts and links carried over, not re-checked), iim-mumbai, iim-trichy, mdi-gurgaon (rewritten from official pages read through search).
- Searches for fees, placements and cutoffs of these colleges showed mostly aggregator pages that disagree (IIM Mumbai fee ₹21 or ₹25 lakh, older pages ₹17 lakh). One topic per page: "<college> review: fees, placements, cutoff".
- Recheck: IIM Mumbai and Trichy median pay; MDI current fee and 2027-29 weights (marked proposed); CAT 2026 policies when published. FMS date is still 4 October.

## Tools hub SEO research (31 December; web search only, no Search Console or Analytics access)
- Search "free online tools for college students India attendance CGPA salary calculator all in one": mostly small tool sites (toolisky, onlineresult, OD2, BeInCareer), usually grid lists of calculators; studenttoolkit.online did not appear in the results shown.
- Main topic of /tools/: the list of all student tools, chosen by problem (homepage keeps the brand). Added: task search with Hindi-English words, "keep ready" line per tool, stage map picture, FAQ.
- Open: homepage says "36 formats", the writer has 37.

## College directory (31 December, PR #19)
- Look only: titles, descriptions, facts, robots marks and sitemap are unchanged; no new SEO research was done.
- Pictures: images/directory/, drawn by `node scripts/build-directory-images.js`.
- Open: fee ranges by institution type on the 326 noindex profiles and many figures on /colleges/ have no linked source; /colleges/ still says "Search 326+" although the directory lists far more.

## Study abroad guides, part 1 (31 December, PR #23; web search only, no Search Console or Analytics access)
- Search "study abroad from India 2027 cost in rupees visa proof of funds country wise": mostly consultancy and news pages with wide ranges and old amounts (France still €615). Topic per page: "study in <country>: cost in rupees and visa"; the index compares, the finder tool picks.
- Countries in `NEW` in `scripts/study-abroad-reading.js` use the reading style. Piece 12: add its countries to `NEW`, STAY and WORK, set `checked` in data.js, add them to GUIDES in `scripts/build-study-abroad-images.js`, change data.js `VERSION`, run with `--only=`. MBBS pages need their own text (the template is for degrees).
- Recheck: US appeal on duration of status; Germany blocked amount for late 2027; Ireland and Germany visa fees (not re-confirmed); tuition and living ranges are still estimates of 6 November 2026.

## College choice guides (31 December, PR #22; no new keyword research, no Search Console or Analytics access)
- One topic each: bba-mba-colleges-india = fees, pay and NIRF rank; fraud-bba = BBA warning signs; mba-scam = UGC fake list and MBA red flags; how-to-check = 21-point check (the others link to it).
- The four redirect pages (2026, complete-rankings, rankings, bba-mba-india) repeat the tier list and were left as they are: for the Boss.
- All four are generated by `node scripts/build-blog.js --only=<slug>`; the tier table carries figures from the review pages, so after a review changes, change the post file and `scripts/build-choice-guide-images.js`.
- Recheck: NIRF 2026 management list and UGC 2026-27 refund notice (not found); UGC fake list newer than February 2026.
- Open: the /blog/ card for MBA and the homepage may still use old wording.

## Night check (31 December, PR #20)
- Open: FMS page is still dated 4 October except its comparison table; IIM Trichy 2025 median (Antigravity: ₹18 lakh, NIRF data) and MDI 2027-29 fee (Antigravity: ₹26.55 lakh) not confirmed by us, so not on the pages.
- /colleges/ says "Search 326+" though the directory has far more pages.

## MBA reviews, part 3 (31 December, PR #21; web search only, no Search Console or Analytics access)
- Done: spjimr-mumbai, jbims-mumbai, sibm-pune, nmims-mumbai (data and builder of part 1). Left: CLAIMS.md line 15.
- Searches on fee, placements and cutoff showed mostly aggregator pages that disagree (JBIMS fee ₹2.5 to ₹8.7 lakh, NMIMS ₹23.9 to ₹27 lakh). One topic per page: that college's fees, placements and entrance rule.
- Official: SPJIMR fee, eligibility and Class of 2027 release; SIBM fee sheet and CRP 2025; NMIMS NMAT 2026 handout (₹13.5 lakh a year, first attempt only).
- Recheck: JBIMS two-year fee and report on jbims.edu; SIBM fee label "per annum"; NMIMS 2027-29 fee and official placement report.

## Student guides (31 December, PR #24; web search only, no Search Console or Analytics access)
- No new keyword research; each page keeps its topic (attendance = rules and recovery, CGPA vs percentage, CTC = reading an offer, ATS = fresher resume, internship = 30-day plan). Improve-CGPA stays noindex.
- Built by `scripts/build-blog.js` from `scripts/blog-posts/`; change facts there. Pictures: `node scripts/build-guide-images.js`.
- Recheck: PM Internship Scheme ₹9,000 (seen in one PIB release, older ones say ₹5,000 for earlier rounds); an Internshala 2025 report (only 2024 verified); salary figures after the February 2027 Budget.

## Study abroad guides, part 2a (31 December, PR #25; web search only, no Search Console or Analytics access)
- One search on these five countries "from India 2027 cost in rupees visa proof of funds": mostly consultancy articles with figures that differ; no official-link rupee table showed. Topic per page unchanged: "study in <country>: cost in rupees and visa".
- Recheck: Sweden maintenance for 2027 (not found) ; Netherlands amount on 1 July and the 2027 fee; Italy visa fee for India; Malaysia Graduate Pass for Indians (official pages disagree); Japan visa fee after 31 March 2027.
- Open: South Korea official work hours and money proof were not confirmed by search; conscalcutta.esteri.it did not open here.

## MBBS abroad guides (31 December, PR #26; web search only, no Search Console or Analytics access)
- Searches "NMC advisory MBBS abroad 2026" and "FMGE pass rate by country": mostly consultancy and coaching pages that disagree on counts and fees. Topic per page: "MBBS in <country>: fees, NMC rules, FMGE result".
- Text is `mbbsGuide()` in `scripts/study-abroad-reading.js`; FMGE figures are `FMGE` in `study-abroad/data.js`; then run `build-study-abroad-images.js` and the generator with `--only=`.
- Recheck: FMGE December 2025 country figures against the NBEMS report (secondary copy used); June 2026 country figures; NMC enlistment list (needed from 2028-29); any new NMC advisory; tuition and living are estimates.

## MBA reviews part 4 (31 December, PR #27): done
All 22 pages in `colleges/mba/` are moved (iit-bombay.html is a redirect). Topic of each of the six new ones: "<college> fees, placements and admission"; students ask fee, pay and cutoff/deadline, and the old pages had none of it sourced. No Search Console or Analytics access. `/colleges/` MBA figures come from the reviews; BBA cards are still old (CLAIMS line 17).

## Study abroad guides, part 2b (31 December, PR #28; web search only, no Search Console or Analytics access)
- All 24 country guides now use the reading style. No new keyword research; topic per page unchanged: "study in <country>: cost in rupees and visa".
- Fixed: Denmark job-seeking permit is 1 year from 1 October 2026; Finland permanent residence 6 years from 8 January 2026; Austria, Poland, Norway money and fees.
- Recheck: Norway permit fee; Swiss money amount, work hours, 6-month search; Korea fee, money and new work rules (announced 7 October 2026); Spain visa fee; Austria 2027 amounts.

## Last guides (31 December, PR #29; web search only, no Search Console or Analytics access)
- No new keyword research; topics: education loan for study abroad; reality of BTech in India (kept in title and FAQ).
- Fixed: TCS above ₹10 lakh is 2% (was shown as 5%); 80E is now section 129; BTech page lost its unsourced percentages and salary table.
- Recheck: SBI rates; TCS NQT pay for the 2027 batch; India Skills Report figure (read through Careers360).

## Colleges hub, BBA cards (31 December, PR #30)
- Cards now repeat only figures from `scripts/bba-review-data.js`; change both together. The hub still has the old template and a "Best ROI" filter.

## Homepage count, noindex guides, war guide (31 December, PR #31 to #33; web search only, no Search Console or Analytics access)
- UPSC and BTech branch guides and the war and students guide use the reading style; all stay noindex. Topics: UPSC = dates, eligibility and plan; BTech branches = which branch to choose (not the "reality of BTech" page); war = effect on schooling, with UN figures.
- Built by `scripts/build-blog.js`; pictures by `scripts/build-guide-images.js`.
- Recheck: CSE 2027 notice (13 January 2027: age, attempts, final-year rule, dates); UNICEF and OCHA figures.
- Open: earn-with-ai (CLAIMS line 21), colleges hub (line 22).


## Colleges hub (1 January 2027, PR #34; web search only, no Search Console or Analytics access)
- Topic: "BBA and MBA colleges: fees and placements compared" (the colleges we reviewed). The guides keep "tier 1 colleges", the directory keeps "find any college".
- Search showed mostly 2026 lists on 2024-25 data that disagree with each other and mix median and average; our list marks which is which.
- Built by `scripts/build-colleges-hub.js` (`--images` for the chart). Change a review figure: change its row there; `node scripts/test-colleges-hub.mjs` shows disagreements.

## Rebranding finished (1 January 2027)
Every page that is not a redirect stub now loads `ui.css` (checked by script). Last two: colleges hub (PR #34) and Earn With AI guide (PR #35, noindex, no new SEO research; estimates labelled).

## Study abroad, new-year figures (1 January 2027, PR #37; no new keyword research)
- Austria 2027 rates (pv.at), Sweden 2027 = our sum 18% x SEK 59,600, Spain IPREM still 600, Norway rate ends July 2027, Finland language rule from 4 October 2027.
- Recheck: Sweden on migrationsverket.se; Denmark 2027 level (nyidanmark still showed 2026); Germany after the BAfoeG vote due 14 January 2027.

## NIRF rank, new-year check (2 January 2027, PR #40, night team A; web search only)
- NIRF 2026 not out: reports say release held back by a Madras HC case on four categories (deccanherald.com, careers360); no date. nirfindia.org and pib.gov.in blocked here.
- Recheck: NIRF 2026 (every January week until out); then hub, rankings guide, reviews, BBA pages, llms.txt and NIRF_NOTE in build-mba-reviews.js.

## Study abroad data (2 January 2027, PR #42; web search only)
- FMGE: latest overall is the October 2026 session (22.9%); country figures stop at December 2025. Finland fee 670/900 euros, Netherlands 263 euros for 2027.
- Recheck: FMGE 2026 country figures (yearly NBEMS report, date not announced); Denmark 2027 self-support level; Norway permit fee; Swiss work hours and 6-month search; Korea money for India; Sweden on migrationsverket.se (host blocked here); US visa integrity fee start; Germany blocked amount for late 2027.

## Recheck
- Letter writer (2 Jan, PR #49): UGC fee refund notice 2025-26 is still the latest found; recheck when UGC issues 2026-27. Writer has 41 formats; homepage and hub say 37 (open line in CLAIMS.md).
- 2 January 2027 (team F), money pages: Union Budget (expected February 2027) can change slabs, rebate, standard deduction, TCS from 1 April: recheck salary calculator, CTC guide, loan guide. Internshala: no 2025/2026 trends report found, the guide says so; look again. PM Internship: age, ₹12 lakh income limit from the portal FAQ, recheck at the next round. SBI rate list of 15 December 2026 still the newest found. West Bengal professional tax still marked estimate.
- College predictor (2 Jan, PR #45): 2027 closing figures not out. Recheck CLAT after the 7 Jan hearing, AILET merit lists (8 Jan reported), CUET 2027 bulletin (January), JEE Session 2 window, MAH-CET form; dates live in tools/cp/plan.js. DU 2026 rounds 2-3 and CLAT 2026 final ranks not loaded (unreadable / sources disagree).
- BBA, guides, college check (2 Jan, team H, PR #43): not out or not opened: SSCBS official 2024-25 placement report, SSCBS fee amount, KIIT official BBA fee, Loyola 2027-28 portal, XET 2027 notice, DU/CUET UG 2027, UGC fake list newer than Feb 2026, UGC 2026-27 refund notice, Anna R2025 official text. NMIMS NPAT 2027 and KIITEE 2027 dates: check for changes in February and April.
- Check My College (2 Jan, team H, PR #48): pay-or-wait proofs check, refund dates, complaint steps. Recheck the refund rule when UGC issues a new policy; AICTE refund text not read.

## MBA data, second half (2 January 2027, PR #47, night team B; web search only)
- New: FMS 2027–29 fee and weights (bulletin 2027), IIM Udaipur 2027–29 fee, IMT provisional 2027–29 fee, SJMSOM applications 1–31 January, XLRI 2027 fee and official 2026 pay, MAH MBA CET 2027 tentative dates (third party).
- Recheck: 2025–27 placement reports of all 14 (expected after spring placements, guess); 2027–29 fees of IIM Ranchi, IIM Mumbai, SJMSOM, SIBM, NMIMS, JBIMS, Great Lakes; 2027–29 criteria of IIM Ranchi and IIM Mumbai; MAH CET registration; Great Lakes and TAPMI new rounds; XLRI XAT 2027 cutoffs and BM seats; NIRF 2026.

## Exams, careers and career finder (2 January 2027, PR #44 and #50, night team E; web search only)
- Not out on 2 January: CUET UG 2027 and NEET UG 2027 notices, NCHM JEE 2027 brochure, NCET 2027 notice, NATA 2027 brochure (expected January to March), DU 2027-28 UG bulletin, CLAT 2028 date.
- Recheck: UPSC CSE 2027 notice on 13 January (then the UPSC guide and the CSE fee in the career finder); JEE Main session 2 closes 3 February; YouTube hours change 1 February; NIFTEE is held 10 January.
- The picture after-12th-exam-dates-2027.webp still says "checked 31 Dec 2026" (same dates); it has no generator in scripts/.
- Career finder: dates and fees are in DATES, NODATE and FEES in the page, fee table in its HTML. New saved key careerPlanV1 {a,b,fee,done,feel}; careerV1 unchanged. The tools hub "My week" can read careerPlanV1.

## Study abroad finder, "My plan" (2 January 2027, PR #52; no new keyword research)
- Sums and step lists are in `study-abroad/plan.js` (test: `node scripts/test-abroad.mjs`). Saved keys for other tools (e.g. the tools hub): `sa_plan` {c,lvl,start}, `sa_done_<country>` step ids, `sa_ck_<country>` documents, `sa_nums` own cost numbers.
- Build with `--only=tools/study-abroad-finder.html`; change `VERSION` in data.js when a script or the css changes.

## MBA pay and fees, first half (2 January 2027, PR #51, night team A; web search only, official sites blocked)
- Updated: IIMA 2026 median ₹37 L (reported), Trichy 2026 season average ₹17.93 L (PIB), MDI fee ₹26.55 L 2026-28 (official page).
- Recheck: IIMA 2026 audited report itself (fixed pay, sectors) and 2026-28 fee; Calcutta official fee; Kozhikode 2026 report; 2027-29 fees (expected with admission offers, about April-May 2027); CAT floors for 2027-29 at Bangalore.


## Attendance and CGPA upgrades (2 January 2027, night team C, PR #41 and #53)
- [x] attendance: weekly timetable, skip today or tomorrow per subject, leave and holiday what-if, semester forecast, recovery dates. Saved data: `attSubjects` (new fields w, d, n) and new key `attPlanV1`.
- [x] CGPA: semester graph, grade needed per subject, what-if slider, marks limits with official links (`LIMITS` in `tools/cgpa-calc.js` and the table in the page). Saved data: `stk_cgpa_v2` (new fields only).
- Recheck: CGPA limits were read by search of official domains (pages could not be opened). RBI Grade B 2027 and NABARD 2027 notices are not out; TCS page lists the 2024-2026 batches; POWERGRID GATE 2027 final advertisement (SC/ST marks) expected March or April 2027. CBSE line on the attendance page after 7 January 2027.

## Tools hub: "My week" (2 January 2027, PR #54; no new keyword research)
- `/tools/` keeps its topic and title; "My week" is a feature for returning students, not a search topic. One FAQ added: where is it saved.
- Logic in `tools/my-week.js` (test `scripts/test-my-week.mjs`). It reads the other tools' saved keys; a tool that changes a key or its shape must run that test and update it.
- Dates and steps come from `tools/cp/plan.js` and `study-abroad/plan.js`; change their `?v=` in `tools/index.html` when they change.

## College predictor: no chance without a source (2 January 2027, 08:00 shift, PR #56; no new keyword research)
- Estimated cutoffs give no %, group or 80% mark. CAT, JEE Main, IPMAT, MAH-MBA CET and NIFT are list-only until official cutoffs are loaded (lines 43, 49).
- Recheck: VIT removed from JEE Main (viteee.vit.ac.in: VITEEE only); SRM's rule not clear.
