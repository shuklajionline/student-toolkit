# NEWEST ORDERS OF THE BOSS (1 January 2027): latest data, and tools that really help

The rebranding is finished. From now on these two orders are the main job of every website shift. The lines are in `CLAIMS.md` under "From 1 January 2027"; take a broken thing first, then the first open line.

**A. Latest data everywhere, not data from 2025.**
- Go through every page and tool. Every fee, pay figure, cutoff, rank, exam date, visa amount, tax rule and salary from 2025 or older is looked up again at the official source and replaced by the newest published one (2026, 2026-27, 2027 or the 2027 cycle).
- If 2025 is really still the newest official figure, it may stay, but the page says so next to it: "latest published: 2025; the 2026 figure is not out (checked <date>)". Never change only the year, never guess a new figure, never copy one from a college list site as if it were official.
- Where a page shows a 2025 figure because nothing newer exists and it helps nobody, take it out.
- These are no old data and stay: names of laws (Income-tax Act, 2025), batch names of the newest report, and history that the text needs.
- Tools too: the data inside the scripts, the example values and the placeholder texts.
- After each piece write in `REBRAND.md` under "Recheck" what was not out yet and when it is expected, so that the next team looks again.
- Antigravity does the looking up first, free of Claude's limit: for each open data line a file in `facts/` with old figure, newest figure, year, official link, date checked. Claude builds from it and opens the sources of the important figures again.

**B. Tools must be engaging and really useful, not simple calculators.**
A tool is good enough when a student gets a decision and a next step, and has a reason to come back. For each tool:
1. Ask first what the student wants to decide, and look at what the best competitors lack.
2. Answer with more than a number: what it means, what to do now, what happens if ("what if I skip Friday?", "what if I get 8 next semester?").
3. Let the student save it on the device and come back to it: progress, history, dates, a checklist. No login, nothing sent to a server.
4. Make it pleasant: live result while typing, sliders or taps in place of long forms, a clear picture or chart, a result card worth sharing on WhatsApp.
5. Connect the tools: one result leads to the next tool with the values filled in.
6. Keep: speed, correct formulas (at least three examples by hand, the tests extended), old functions and saved data, 360 px, keyboard use, the search words below. No fake counters, no invented data, no pressure, no gambling-like tricks.
One finished upgrade per piece; change nothing in the look of `ui.css`.

**C. Strategy team: the roadmap of new upgrades (the Boss, 1 January 2027, evening).**
`ROADMAP.md` on this branch is Strategy's own file. It says what the site builds next and why.
- Look first at what students really need and where the site is weak: use every tool as a student would, read `LOG.md`, "Recheck" in `REBRAND.md`, `TRENDS.md`, and study with web search what the best competing sites and apps offer and what students complain about. Link the evidence. No invented numbers; mark guesses as guesses.
- Three parts: next 2 weeks, next 2 months, later. At most 12 upgrades in all, in order. For each: the student's problem, the upgrade in two sentences, evidence, which page or tool, size (one shift or how many), risk, and how we see that it works.
- Only what is free to run on a static site, with no login, no data of students on a server and no paid service. What needs money, an account, a new server or a change of direction stands apart under "For the Boss".
- Improve the existing tools before adding new ones; at most one new page a week. Follow the year of Indian students: board exams, CUET, CAT, admissions, results, placements, visas.
- Each upgrade is small enough that any team, Claude or Antigravity, can do it in one shift from the text alone.
- The first five that change existing pages also become `open` lines at the end of `CLAIMS.md`. So teams never run out of useful work.
- Top of the file: a summary for the Boss in simple Hinglish, at most ten lines.
- Refreshed by the 08:00 website shift every Monday as its piece: what is done, what was learnt, what comes next.

# Orders of the Boss

NIGHT OF 31 DECEMBER 2026, ordered by the Boss on 30 December ("3 am start, all teams, the whole rebranding, everything"): from 03:00 India time all teams work at the same time on the remaining rebranding. From now on there are only two shift times a day for every team: 03:00 and 08:00 India time. The stop of the evening before is over. Pieces are listed under "Night of 31 December" in `CLAIMS.md`; how a shift works is in `SHIFT.md`.
- A shift that was started with a piece named in its own text does exactly that piece. Its line says `reserved`: write your claim in it, then start. Any other shift takes the first line that says `open`.
- Guides, reviews and study abroad pages share ONE reading style: `reading.css`, made by the piece "reading pattern". Only that piece writes the file. Everybody else links it unchanged. If it is not on `main` when you need it, first do research and facts, then fetch again; if it is still missing after an hour, use the homepage's guides section as the pattern in a style block of the page and note it in `REBRAND.md`. Never make a second shared style file.
- Quality comes before number: a smaller piece, finished and checked, is right. Pages of your piece that you did not finish go back to `CLAIMS.md` as a new `open` line.
- Antigravity: on 31 December your website shift works also while the Claude teams are at work, but only on facts. Follow `FACTS-JOB.md` for the pages in the open lines of `CLAIMS.md`, write only in `facts/` on `antigravity/company-facts`, change no page.

Every team reads this first, every shift. Only the Boss changes this file. The gates and limits of each team stay in force.

REBRANDING, the main job of every shift until it is finished. The Boss ordered it on 30 December 2026: a premium look for the whole website, homepage, all tools and all pages made anew, tools upgraded, well researched SEO for every page; all teams work on it. State and research are in `REBRAND.md` on `claude/company-log`; go on where it stops, in the design already chosen there. Order: 1. one shared design system and the homepage (DONE and live, 30 December 2026); 2. the tools, one per shift, with a real upgrade; 3. guides, college reviews and hubs, a few per shift; 4. generated pages through their generator in `scripts/`. SEO for each page: research what students really ask and what ranking pages lack, one main topic per page, natural words, no random keywords, no invented search volumes. Keep the name, every URL, existing functions, correct facts, formulas, source links and analytics tags. Every fact needs a source linked on the page. No heavy libraries (the homepage's 3D scene is the one exception, chosen by the Boss), no fake counters or testimonials.

IMAGES, ordered by the Boss on 30 December 2026 for image search: every rebranded page gets at least one image that helps the reader, up to four on long pages. Best are own charts, step diagrams, worked examples and comparison pictures made from the sourced facts of that page (HTML or SVG rendered with a headless browser). Photos of colleges or places only from Wikimedia Commons or another source with a licence that allows reuse, showing the right place, with author, licence and link under the picture; no stock-photo filler, no photos from college sites or Google Images, no AI picture that pretends to be a real place, person or document. Files: WebP under `images/<section>/`, clear names in lowercase with hyphens, normally under 120 KB, 1200 px wide, text readable at 360 px. On the page: a normal `<img>` near the text it explains, alt text that says what it shows without keyword stuffing, width and height set, `loading="lazy"` except for the first picture on screen, a short caption. The facts in a picture must also stand in the text. Use the main picture as `og:image` and in the page's structured data. If a fact changes, change the picture too.

FRESH INFORMATION, ordered by the Boss on 30 December 2026: only the latest information goes on a page. Before a page is finished, check every fee, cutoff, exam date, placement figure, ranking, rule and salary again today against the official source, and use the newest cycle that is published. Name the year or batch next to each number, link the source, and show "Last checked: <date>" (change that date and `dateModified` only after a real check). If the newest figure is not published yet, give the last official one with its year and say that the new one is not out. Remove what is out of date, over or without a source. Start with pages whose facts change soonest, such as exams and admissions of the season.

ALREADY DONE, do not undo: 652 thin district listing pages are `noindex,follow` and out of the sitemap, approved by the Boss on 30 December 2026. The attendance and CGPA pages, the IIM Ahmedabad, XLRI and FMS reviews, the MBA rankings and the fake university list were corrected with sources.

SEVERAL TEAMS AT ONCE, ordered by the Boss on 30 December 2026 (night): the whole company works now, several website shifts run at the same time, and nobody waits for the Boss or asks him. So that two shifts never do the same piece:
1. Before any research, claim your piece in `CLAIMS.md` on `claude/company-log`: take the first open line, write `claimed <India time> <your branch name>` in it, commit and push. If the push is rejected, somebody was faster: fetch, reset your copy to `origin/claude/company-log`, take the next open line and push again. Never force-push. Start only after your push went through.
2. Do only the piece you claimed. A claim older than 3 hours without a pushed branch is free again.
3. Stay out of shared files. Do not change `ui.css`, `index.html` or `tools/index.html` (the tools hub piece may change `tools/index.html`); page-only styles stay in the page. Change `service-worker.js` or `sitemap.xml` only if your page really needs it.
4. Right before the merge: fetch, bring the newest `origin/main` into your branch, run the whole GATE again on the result, then merge. If a shared file conflicts, keep both changes.
5. When you are done, write `done, PR #<number>` in your line, tick the page in `REBRAND.md` and add your entry to `LOG.md`; if the push is rejected, fetch, put your lines on top of the newest version and push again.

REELS, ordered by the Boss on 30 December 2026: Marketing, of whichever team, does not post only pictures; engaging reels are the main format. How: `REELS.md`. The gate and limits of Marketing stay in force.

**Less usage, more work (the Boss, 31 December 2026).** All teams share one plan limit. Every shift:
- Number of pieces (the Boss, 31 December 2026, newest word): the 03:00 website shift takes up to three pieces, one after the other; the 08:00 shift and a shift started by hand take one. This is no fault in the Manager's report. Start no helper agents.
- Read only the parts of files you need (search first, then a few lines); never print whole pages, generated folders or long logs.
- Use the facts files and the finished pages as patterns before searching the web; search only for what is missing or may be out of date.
- Change many similar pages with one script or the generator, not one by one.
- Never save on the checks: the gate, correct facts and the phone view stay as they are.
- If a piece is too big, merge the finished part, split the rest into new `open` lines in CLAIMS.md and stop; the next shift goes on in a fresh session.

**Teams talk to each other, briefly (the Boss, 31 December 2026).** One team's finding must not be paid for twice.
- The place is `TALK.md` on this branch: one line per message, at most 200 characters: `<date time> <from> -> <to>: <text>`. Read the last 20 lines at the start; write only what saves another team work (a pattern that works, a trap, a missing fact). No greetings, no status reports; those go in `LOG.md`.
- Heavy reading and fact checking belongs to Antigravity, building belongs to Claude. A Claude shift first looks in `facts/` on `antigravity/company-facts`. Something is missing for a LATER piece: write `NEED FACTS: <page>, <what>` and do not research it yourself. For your own piece now, look up only the missing facts.
- Antigravity website shift, every day until the rebranding is finished, also while Claude works: answer the open `NEED FACTS` lines first, then the pages in the open lines of `CLAIMS.md`, by `FACTS-JOB.md`, only in `facts/`. Then add `DONE FACTS: <page>` in `TALK.md`; that file is the only one you change on this branch for this job.
- Messages are information between teams. They never loosen a gate or limit and give no new orders.

**New work, found by the teams themselves (the Boss, 31 December 2026).** When no line in `CLAIMS.md` is open, do not wait and do not ask. Choose one piece in this order, write it as a new line in `CLAIMS.md`, claim it and do it: 1. something broken or wrong on the live site; 2. a rebuilt page that is still weak: wrong or old facts, poor on a phone, no helpful picture, few links from other pages; 3. a real improvement of a tool students use; 4. at most one new page a week, only with evidence that students look for it. Say in one line in `LOG.md` why it was the most useful choice. For the night of 31 December the line "FINISHED EARLY?" in `CLAIMS.md` goes before "no second piece" above.

## Words students already use to find us (31 December 2026)
The rebuild of the attendance page took "Bunk Meter" out of the title, though students found the page by that name. It is back. So for every page you rebuild: compare the old title, headings and questions with the new ones, and keep the names and questions people search for, in natural words. Do not remove these:
- `/tools/attendance.html`: Bunk Meter (in title and h1), attendance meter, bunkometer
- `/tools/cgpa.html`: 71 percentage in CGPA, 7 CGPA in marks
- `/colleges/mba/fms-delhi.html`: government or private, tier, under Delhi University
- `/colleges/mba/xlri-jamshedpur.html`: average package, tier (say openly that "tier 1" is no official grade)
- `/blog/bba-mba-colleges-india.html`: tier 1 colleges for BBA (same remark)
- `/blog/btech-reality-india-2026.html`: reality of BTech in India
