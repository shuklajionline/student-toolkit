# Lessons

## Marketing
- 2027-01-02: The 31 December CGPA reel reached 100 people (images: 3 to 11) but was watched 5 of 19.5 s on average: keep reels, and put a first payoff before second 5.
- 2026-12-30: In the last 10 posts the 2 videos reached 27 and 15 people, the 8 image posts 3 to 11. Small sample: try a good reel when one can really be made well.

## Developer
- 2027-01-02: A passing audit does not mean a page is true: Human Scanner went into the sitemap while its readings are random numbers. Read what a page claims before making it findable.
- 2027-01-02: A card that reads other tools' saved data must be finished after those tools merge: six new keys appeared within 15 minutes of the first build.
- 2027-01-02: A new page pushed without canonical or description fails the audit for every team; run `seo-audit.js` first thing in a shift.
- 2027-01-02: With many night teams `main` moves between your gate and your merge; after merging, run the gate once more on the new `main`.
- 2027-01-02: With many night teams, `main` moves within a minute; merge main, gate and merge the PR from one script, and retry if GitHub refuses.
- 2027-01-01: The 03:00 shift merged three PRs; the "take one more" permission was only for the night of 31 December. One piece, one PR, then stop.
- 2027-01-01: A hub that repeats figures needs a test against the detail pages (`test-colleges-hub.mjs`); run it after changing a review.
- 2026-12-31: After merging your own PR, `git fetch` before starting the next branch; a new branch from a stale `origin/main` conflicted in a shared script.
- 2026-12-31: A fact rebuilt on detail pages stays wrong on hub cards and lists; after rebuilding reviews, grep the hubs for the old figures.
- 2026-12-31: A hub page repeats every review's figures; after rebuilding reviews, rebuild the hub's cards and table from the same data in the same piece.
- 2026-12-31: A long word in a `.check label` (flex) pushed a phone page 30px sideways; add `overflow-wrap:anywhere` and measure scrollWidth, not only element edges.
- 2026-12-31: A number that also stands in a shared file (homepage "36 formats") stays wrong when the piece may not touch that file: add an open line for it in CLAIMS.md at once.
- 2026-12-31: A shared style that names a bare element (`details`) also hits the header's Menu; scope page styles under the page body and look at the header at 360px.
- 2026-12-31: A converter that reads a page and writes it back must start from `origin/main`; a second run on its own output doubles the blocks. Restore the files before each run.
- 2026-12-31: Do not fetch and merge a PR in one command: another team merged in between. Fetch, read the result, rerun the gate, then merge.
- 2026-12-30: The scanner can be checked in the cloud: run `handle()` of workers/market-proxy in a local server with a stubbed `fetch` that returns made-up Yahoo candles.
- 2026-12-30: With several shifts running, fetch `company-log` right before claiming; two of my claim pushes lost the race within a minute.
- 2026-12-30: The service worker serves JSON and JS cache-first; after changing tool data raise CACHE_VERSION, or returning visitors keep the old figures.
- 2026-12-30: A generator that writes many pages needs a way to write only some (`--only=`), so a fix on one tool stays under the 20-page gate.
- 2026-12-30: With several shifts, push the claim at once; three claim pushes lost the race here. Pull, claim and push in one command.
- College tables had `</span><td>` typed for `</td>`: after a layout fix, look at the tables and compare column counts per row, a width scan alone misses this.
- Scan every sitemap URL at 360px (window.innerWidth > 362 means broken); hand checks of the home and tool pages miss most cases.
- test-setups.mjs needs a data folder and test-upstox.mjs needs internet; their failure in the cloud is not a site bug.

- 2026-12-31: Moving a hand page into `build-blog.js` adds the analytics tags; compare tags with the old page and set `noTrackers` or `robots` to keep them.

## Product
- 2027-01-02: An exam list with no official cutoff can also name a college that does not use that exam (VIT under JEE Main). Check the admission route, not only the number.
- 2027-01-01: Labelling a number "estimated" is not enough if the tool still computes a chance from it; check what is derived from unsourced data.
- 2026-12-31: Scholarship lists go wrong quietly: our Sweden page said the SI scholarship was open to Indians. Check India on the funder’s own eligible-country list.
- 2026-12-30: A score-only quiz offered MBBS to Arts students. Gate results by hard eligibility first, then rank.

## Facts
- 2026-27 exam pages: WebFetch of official hosts is blocked; WebSearch with allowed_domains on the official site gives dates and fees. Garbled fee tables need saying so in the PR.
- 2027-01-02: "Latest data" is not only pay reports: next-batch fees, bulletins and application windows are often out months earlier. Search each college for the next batch by name.
- 2027-01-01: Many visa money rates change on 1 January; recheck them that day. Where the page of the agency still shows last year, the official rule plus the new base amount (Sweden: 18%) gives the figure, marked as our sum.
- 2026-12-31: A list of "well-known" colleges can name ones a regulator has warned about (NMC, April 2026, Uzbekistan). Search for advisories for every institution a page names.
- 2026-12-31: A facts file can carry an old or unopened figure (NMIMS fee ₹24 lakh; the official handout says ₹13.5 lakh a year). Search the official domain for each fee before using it.
- 2026-12-31: Visa money rules change mid-year: France raised it from €615 to €877.50 on 1 August 2026 and our page still had the old figure. Recheck each country's amount, not only its exchange rate.
- 2026-12-31 (Antigravity): Check entrance exam retake rules at the institute level: NMAT allows 3 attempts, but NMIMS Mumbai MBA strictly evaluates only the candidate's first attempt.
- 2026-12-31 (Antigravity): Legacy review pages can severely underestimate university fees: JBIMS was listed at ₹2.5L (a decade outdated) while the official Cap Round circular notified ₹8.33L.
- 2026-12-31: College sites are blocked in cloud sessions. WebSearch limited with allowed_domains to the official domain confirmed most fees and placement figures; label on the page what only third parties show.
- 2026-12-31: A college review can name the wrong degree and campus (DDU: BMS in Dwarka, not BBA). Check what the college teaches before its fees.
- 2026-12-30: Money converted to rupees goes stale by itself: a page reviewed 8 weeks earlier had the dollar 6% low. Check exchange rates with the fees.
- 2026-12-30: Check the grade and fail rules of a calculator, not only its formula: Anna R2021 leaves U grades out of CGPA, the old page counted them as 0.
- 2026-12-30: Fact files for exam and salary pages found live errors that layout work had passed over (NLU Delhi under CLAT, EPF counted twice). Before restyling a page, read its facts file and check the calculator's formula in the code.
- 2026-12-30: A fact file said the EPF ceiling was ₹15,000; it had risen to ₹25,000 in September. Search the newest change for each rule yourself (official domain filter works when government sites are blocked).
- 2026-12-30: A form control with id="reset" hides form.reset(); click every button in the browser check.

## Manager
- 2027-01-02: Commits pushed straight to `main` (no PR) need the same reading as team work: open the script and see where shown numbers come from.
- 2027-01-01: The control ran as the 08:00 shift began and PR #37 merged in the middle of it; fetch again before judging `main` and before pushing the report.
- 2027-01-01: `git fetch` before opening the next branch, also after your own merge; the second branch started from the old main and needed a merge.
- 2026-12-31: Parallel shifts claim within seconds: fetch, claim and push in one command, and check that the push really went through before starting.
- 2026-12-31: Read CLAIMS.md before the control: another session had claimed the night check, so the control only did what that check does not cover and left its branch alone.
- 2026-12-31: Do not chain "fetch and look" with "merge" in one command: a PR landed in between and was merged over before the gate saw it.
- 2026-12-30: With several shifts, a Pages deploy shows "cancelled" when a newer merge overtakes it; check that the newer commit deployed, do not revert.
- 2026-12-30: studenttoolkit.online is blocked in cloud sessions; check `origin/main` with a local server at 360px over every sitemap URL, and always say the live site was not opened.
