# Pieces to take (see "SEVERAL TEAMS AT ONCE" in RULES.md)

Take the first line that says `open`.

- attendance calculator (`tools/attendance.html`; also `tools/attendance-dashboard.html` if it is the same tool's second page): done, PR #4
- CGPA calculator (`tools/cgpa.html`): done, PR #6
- college predictor (`tools/college-predictor.html`, with the NLU Delhi and DU score mistakes): done, PR #8
- resume tools (`tools/ai-resume-checker.html`, `tools/ai-resume-generator.html`): nothing to rebuild: both pages are redirect stubs, the tools were retired by the Boss on 7 Nov 2026 (792d895); do not bring them back without the Boss
- letter writer (`tools/letter-writer.html`): done, PR #5 (homepage and tools hub still say "36 formats"; make it 37 in the tools hub piece)
- study abroad finder (`tools/study-abroad-finder.html`): done, PR #7
- career path finder (`tools/career-path-finder.html`): done, PR #11
- stock scanner (information only, no buy or sell advice): done, PR #10 (claimed 30 Dec 22:22 IST claude/company-2026-12-30-stock-scanner)
- check my college (`tools/check-my-college.html`) and campus insider (`tools/campus-insider.html`): done, PR #9 (claimed 30 Dec 22:24 IST claude/company-2026-12-30-check-college)
- tools hub (`tools/index.html`): see "Night of 31 December", piece 2
- salary calculator, small fault: `id="pt"` stands twice in `tools/salary-calculator.html` (a heading and an input); rename the heading's id and its links together with the next piece that touches tools: done, PR #4

## Night of 31 December (from 03:00 India time)
Start 03:00
1. reading pattern: `reading.css` for all long pages, `blog/index.html`, and these guides: `blog/what-to-do-after-12th.html`, `blog/career-path-finder-india.html` (own topic, must not compete with the career finder tool), `blog/cuet-ug-2026-complete-guide.html` (bring to the newest cycle). Merge `reading.css` with ONE finished guide first, as early as possible, because pieces 5 to 9, 11, 12 and 13 wait for it; the other pages in a second pull request: claimed 31 Dec 03:01 IST claude/company-2026-12-31-reading; done, PR #13 and #18
2. tools hub: `tools/index.html` (37 letter formats, links to Check My College and Campus Insider), `tools/attendance-dashboard.html`, the left-over "Bunk Meter" tip in the letter writer: done, PR #12 (homepage still says "36 formats": RULES keep index.html out of this piece)
3. site pages: `about.html`, `contact.html`, `editorial-policy.html`, `404.html`, `offline.html`, `privacy.html` (new look only, not one word of the privacy text changes; the contact form must still work): done, PR #14
4. college directory, 1,128 generated pages under `colleges/directory/` and `colleges/index.html`: new look through the generators in `scripts/`, facts and `noindex` marks unchanged, one shared style file for the directory (`directory.css`), samples of every page type checked, sizes kept small: done, PR #19
7. MBA reviews, first part: iim-bangalore, iim-calcutta, iim-lucknow, iim-kozhikode, iim-indore, isb-hyderabad (all in `colleges/mba/`, facts files are ready): done, PR #17
8. BBA reviews: all 9 pages in `colleges/bba/` (sscbs-delhi has a wrong programme list and a sector table that adds to 120%): done, PR #16
Start 08:00
5. student guides: attendance-guide-india, how-many-lectures-can-i-bunk, how-to-maintain-75-attendance, cgpa-vs-percentage-india, how-to-improve-cgpa-in-one-semester, ctc-vs-in-hand-salary-freshers, ats-resume-for-freshers-india, first-internship-zero-experience (all in `blog/`): done, PR #24 (claimed 31 Dec 08:00 IST claude/company-2026-12-31-student-guides)
6. college choice guides: bba-mba-colleges-india-2026, bba-mba-colleges-india-complete-rankings, bba-mba-colleges-india-rankings, bba-mba-colleges-india, bba-mba-india, fraud-bba-colleges-india-2026, mba-scam-colleges-india-2026, how-to-check-college-is-genuine (all in `blog/`; one clear topic for each, those that repeat each other are named in the report for the Boss, not removed): reserved; claimed 31 Dec 08:02 IST claude/company-2026-12-31-choice-guides; done, PR #22
9. study abroad, first part, through `scripts/build-study-abroad.js`: `study-abroad/index.html` and usa, uk, canada, australia, germany, ireland, new-zealand, france, singapore, uae: done, PR #23 (claimed 31 Dec 08:01 IST claude/company-2026-12-31-study-abroad-1)
10. Manager's check of the whole night: every page changed between 03:00 and 08:00 in the browser at 360 and 1280 px, same header, footer and type everywhere, links between tools, guides and reviews, sitemap, then repair what is wrong: done, PR #20 (claimed 31 Dec 08:02 IST claude/company-2026-12-31-night-check)
Next, for every other shift at 03:00 or 08:00
**FINISHED EARLY? (the Boss, 31 December, 03:05)** If your piece is merged and logged before 07:15 India time, take ONE more `open` line below in the same shift, claim it and go on. Commit and push your branch after every finished page, so that nothing is lost if the plan limit stops you. The plan limit starts afresh at 07:50, so what is left before that would be lost: use it. After 07:15 start nothing new. The gate stays as it is.
**Morning shifts (08:00) without a piece in their own text:** first finish what the night left half done (claims with a pushed branch but no merge), then the `open` lines. If no line is open, find new work yourselves, see "New work" in `RULES.md`.
11. MBA reviews, second part, split 1: iim-ahmedabad, xlri-jamshedpur, fms-delhi, iim-mumbai, iim-trichy, mdi-gurgaon (all in `colleges/mba/`): done, PR #15 (claimed 31 Dec 03:02 IST claude/company-2026-12-31-mba-reviews-2)
14. MBA reviews, second part, split 2: iim-ranchi, iim-udaipur, spjimr-mumbai, jbims-mumbai, sibm-pune, nmims-mumbai, iit-bombay-sjmsom, imt-ghaziabad, great-lakes-chennai (and tapmi-manipal after them) (all in `colleges/mba/`): partly done, PR #21 (SPJIMR, JBIMS, SIBM Pune, NMIMS); the rest is line 15
15. MBA reviews, third part: iim-ranchi, iim-udaipur, iit-bombay-sjmsom, imt-ghaziabad, great-lakes-chennai, tapmi-manipal, by `scripts/data/mba-reviews.js`; in the same piece bring the other rows of the MBA table and cards in `colleges/index.html` in line with the reviews (IIM rows there are old, e.g. IIM Calcutta fee ₹33.5 L): done, PR #27 (claimed 31 Dec 09:38 IST claude/company-2026-12-31-mba-reviews-4)
12. study abroad, second part, split 1: the four MBBS pages (mbbs-in-russia, -georgia, -kazakhstan, -uzbekistan): done, PR #26 (claimed 31 Dec 09:42 IST claude/company-2026-12-31-mbbs)
16. study abroad, second part, split 2: the 14 other countries still in the old template (austria, denmark, finland, hong-kong, italy, japan, malaysia, netherlands, norway, poland, south-korea, spain, sweden, switzerland), see REBRAND.md "Study abroad guides, part 1": partly done, PR #25 (netherlands, italy, japan, sweden, malaysia); the rest is line 17
17. study abroad, the last 9 countries in the old template (austria, denmark, finland, hong-kong, norway, poland, south-korea, spain, switzerland), same method as PR #25; take as many as can be checked properly: done, PR #28 (claimed 31 Dec 09:46 IST claude/company-2026-12-31-study-abroad-2b)
13. remaining guides in `blog/`: btech-reality-india-2026, btech-specializations-and-career-scope-2026, how-to-prepare-for-upsc-after-graduation, education-loan-for-study-abroad (check the old TCS and 80E wording), earn-with-ai-before-its-too-late, students-affected-middle-east-wars, brutal-resume-checker-guide: partly done, PR #29 (education loan, BTech reality; claimed 31 Dec 10:35 IST claude/company-2026-12-31-last-guides); the rest is line 19
18. homepage fact: `index.html` still says "36 formats", the letter writer has 37. Change only that number (and nothing of the design); this line allows touching `index.html`: done, PR #31
17. `/colleges/index.html`, BBA part: the 8 BBA cards and their claims still show old figures (e.g. SSCBS "₹8 L average, payback under 2 months"); bring them in line with the rebuilt `colleges/bba/` reviews, and drop unsourced ROI text: done, PR #30 (claimed 31 Dec 11:05 IST claude/company-2026-12-31-bba-cards)
19. remaining guides, all noindex: btech-specializations-and-career-scope-2026, how-to-prepare-for-upsc-after-graduation, earn-with-ai-before-its-too-late, students-affected-middle-east-wars (brutal-resume-checker-guide is only a redirect stub, leave it): partly done, PR #32 (UPSC, BTech branches); the rest is line 20
20. `blog/students-affected-middle-east-wars.html` (noindex; new look, war figures rechecked against UN sources): done, PR #33
21. `blog/earn-with-ai-before-its-too-late.html` (noindex, 16,000 words, its own design, money estimates and a sales box of the Boss: keep the box, links and prompts; needs a whole shift of its own): done, PR #35 (claimed 1 Jan 03:10 IST claude/company-2027-01-01-earn-ai)
22. `/colleges/index.html` (indexed): still the old template, a "Best ROI" filter, "Search 326+" although the directory lists far more, and many figures with no linked source (see REBRAND.md "College directory" and "Colleges hub"): done, PR #34 (claimed 1 Jan 03:03 IST claude/company-2027-01-01-colleges-hub)

## New work, found by the team (1 January 2027)
23. directory profiles (generator `scripts/build-directory.js`): fee ranges had no source; marked as estimates, IIM range corrected: done, PR #36 (claude/company-2027-01-01-stale-dates)
24. study abroad, new-year check (found 1 January 2027): money-to-show and student work figures that change on 1 January 2027 (Austria, Germany, Netherlands, Sweden, Denmark, Norway and others), in `study-abroad/data.js`: done, PR #37 (claimed 1 Jan 08:05 IST claude/company-2027-01-01-new-year-figures)
