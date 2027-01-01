# Roadmap of new upgrades (Strategy team, first version 2 January 2027)

## Boss ke liye (Hinglish)
- Aaj raat ke kaam (CLAIMS 25-40) ke BAAD kya banana hai, ye uski list hai: 12 upgrades, sab free, bina login.
- Sabse zaroori: college predictor bina source wale cutoff par bhi "75-100% chance" dikhata hai. Ye bharosa todta hai, pehle ye theek ho.
- Agle 2 hafte: predictor sach bole aur JoSAA ke official rank, CUET/DU subject check, form ki photo chhoti karne ka tool, board planner, exam dates.
- Agle 2 mahine: tools aapas mein jude, loan interest subsidy check, saved data ka backup, study abroad page chhota.
- Baad mein: counselling choice list, scholarship ki tareekhein.
- CLAIMS.md mein lines 42-46 `open` hain (upgrade 1, 2, 3, 6, 7). 2 naye page (photo tool, board planner) Monday refresh mein line banenge.
- Aapke liye: neeche "For the Boss". Visitor ya search data hamare paas nahi hai, isliye priority mein andaza bhi hai.

## How this was decided
- Every tool page in `tools/` (except the two retired resume stubs) and the scanner were opened from `origin/main` on a local server at 360 px on 2 January; some were clicked through. The live site and live prices were not opened.
- Web search only. Official PDFs were not opened. No Search Console or Analytics, so no visitor or search figures; where demand is our guess it says **guess**.
- Order follows the student year: boards from 16 February ([AIR news](https://newsonair.gov.in/cbse-releases-date-sheet-for-class-10th-and-12th-board-examinations-2027/)), entrance forms January to March, results and counselling May to July.
- Our edge: no login, no phone number. Large portals draw complaints about calls after sign-up (single complaints, not a count: [one](https://www.consumercomplaints.in/shiksha-com-spam-calls-and-messages-everyday-c2934337), [two](https://www.careers360.com/question-i-have-taken-a-college-why-tf-is-careers-360-bothering-me-still-i-did-not-consent-to-the-sharing-of-my-data-with-all-these-colleges-that-keep-mailing-and-harassing-me-you-are-logging-into-websites-with-my-email-and-phone-number-without-my-consent-theyre-sending-me-otps-of-loginremove-my-number)).
- Not planned again: everything in CLAIMS lines 25 to 40. Where an upgrade builds on one of them, it says so; if that line is not done, wait.

Every upgrade: free, static, data stays on the device, works at 360 px, `ui.css` unchanged, GATE of `SHIFT.md`.

## Next 2 weeks

### 1. Predictor: no chance figure from a number without a source (after line 30)
- Problem: a student may trust "75-100% chance" that rests on a guess and skip a safer option.
- Upgrade: for every college whose cutoff is still `estimated`, show no percentage, no "80% mark" and no Safe/Target/Reach; list them apart under "No official cutoff yet" with a link to the college or counselling site. The counts at the top and the share text use sourced rows only, and an exam with no sourced row says so instead of grouping.
- Evidence: our own page on 2 January: JEE tab with 92 and CAT tab with 90 showed "Estimated" rows with "75-100% chance" and "60-100% chance" (`tools/cp/app.js`, `pctText`).
- Page: `tools/college-predictor.html`, `tools/cp/`. Size: one shift. Risk: some tabs look nearly empty; say why plainly.
- Works when: a test shows that no estimated row returns a percentage or a group, on every exam tab.

### 2. JEE: real JoSAA 2026 closing ranks for NITs, IIITs and IITs (after 1)
- Problem: the JEE student's main question, "which branch can my rank get", is answered with guesses.
- Upgrade: load the official JoSAA 2026 final-round closing ranks for the institutes already in the JEE Main and JEE Advanced tabs, with category, gender and home-state quota, input by rank. Each row shows round, year and the JoSAA link; 2027 ranks do not exist yet and the page says that.
- Evidence: [JoSAA archive](https://josaa.nic.in/document-category/archive/); ranks, not percentiles, decide the seat ([guide, third party](https://jeecounselling.in/josaa-2027-college-predictor-how-to-use)).
- Page: `tools/college-predictor.html`, `tools/cp/data/`. Size: one shift for NIT and IIIT computer, electronics and mechanical; a second for the rest. Risk: official site blocked in cloud sessions: Antigravity first saves the table in `facts/`; never copy a college list site.
- Works when: ten rows compared by hand with the official table match.

### 3. CUET: "Are my subjects right for this course?" for DU
- Problem: a wrong subject combination can cost the seat even with a high score, and the form closes before the student notices.
- Upgrade: in the CUET tab the student picks a DU course and ticks the CUET subjects planned, and sees "fits", "does not fit" with the missing subject, or "not covered". Rules come only from the DU bulletin, marked "2026 rule, 2027 not out" until the new one is published.
- Evidence: [Shiksha on lost seats](https://www.shiksha.com/science/articles/can-a-wrong-cuet-subject-combination-cost-you-admission-to-delhi-university-blogId-250730); [DU bulletin 2026](https://www.du.ac.in/uploads/2026/06012026_BOI_UG_compressed.pdf); CUET 2027 form had not opened in the search of 2 January.
- Page: `tools/college-predictor.html`. Size: one shift (B.Com, B.Com Hons, Economics, BA Hons English, BMS and BBA first). Risk: rules may change for 2027; recheck the day the bulletin is out.
- Works when: eight course and subject examples worked by hand from the bulletin give the same answer.

### 4. NEW PAGE: photo and signature resizer for exam forms (week of 4 January)
- Problem: forms refuse a photo or signature of the wrong size or type, often near the last date.
- Upgrade: pick a picture, crop it and save a JPG inside a chosen KB and pixel limit, all in the browser, so the file never leaves the phone. Presets only for exams whose limits are read in the official bulletin (with link and date), else the student types the limits shown on the upload screen.
- Evidence: [a student's rejected upload](https://careers360.com/question-why-im-unable-to-upload-my-photo-and-signature-in-jee-form-although-it-follows-all-given-instrction-size-jpg-etc-but-it-keeps-showing-that-photo-and-signatre-is-invalid); guides disagree on the limits ([example](https://jeecounselling.in/jee-main-2027-photo-signature-size-and-format)). Demand size: **guess**.
- Page: `tools/photo-resizer.html`, linked from the tools hub. Size: one shift. Risk: many similar sites; ours adds no upload. Crop and resize only, no face or background editing.
- Works when: test pictures (large, small, sideways phone photo) come out inside the limits.

### 5. NEW PAGE: board exam countdown planner (week of 11 January, at the latest)
- Problem: from mid-January a Class 10 or 12 student has a fixed number of days and no clear "what today".
- Upgrade: pick class and subjects, get the 2027 exam dates, type the chapters left, and get a saved daily list that uses the gaps between papers, with missed chapters moved forward. A calendar file and a printable sheet come with it.
- Evidence: [date sheet news](https://newsonair.gov.in/cbse-releases-date-sheet-for-class-10th-and-12th-board-examinations-2027/); paid planners for these boards are on sale ([example](https://topmate.io/av_enterprises/2488858)). A dated 30-day plan drew large reach in `TRENDS.md` (one post).
- Page: `tools/board-planner.html`. Size: one shift. Risk: a wrong date is serious: copy every date from the CBSE circular. Useful until April only, then hidden from the hub, page kept.
- Works when: three subject sets worked by hand give a plan with no chapter lost and no study day after that paper.

### 6. "My week": the student's exam and form dates (after line 40)
- Problem: form, exam and result dates lie on many sites and are missed.
- Upgrade: the student ticks their exams (boards, JEE, CUET, NEET, CAT calls, NSP) and "My week" shows days left and the next step, with an .ics download. One data file holds each date with official link and "checked" date; a date not announced is shown as "not out", never estimated.
- Evidence: date guides for 2027 disagree or give forecasts ([example](https://www.drishticuet.com/blog/cuet-ug-2027-registration-date-when-will-nta-open-the-application-form)); `TRENDS.md` 1 January: dated plans work.
- Page: `tools/index.html` (allowed here). Size: one shift. Risk: stale dates; the Monday refresh checks the file, and past dates disappear by themselves.
- Works when: a test with a fixed "today" shows the right next date, and every date has a link.

## Next 2 months

### 7. One tool hands over to the next with values filled
- Problem: the student types the same college, exam or figure again.
- Upgrade: pages read a few values from the link (`#`, so nothing reaches a server) and show a "next step" button: predictor shortlist to Check My College (name), Check My College to the letter writer (fee refund or complaint letter, college name), career finder to the predictor (exam tab). Wrong values are ignored and never written over saved data.
- Evidence: order B point 5; on 2 January only `tools/index.html` read anything from its address.
- Pages: those four. Size: one shift. Risk: must not break saved data; put text into fields as text only.
- Works when: each button opens the next tool filled, and odd values in the link do nothing.

### 8. Colleges page: "Can I get help with the loan interest?"
- Problem: families take a large loan for an Indian college without knowing whether a government interest subsidy applies.
- Upgrade: four taps (family income, college, course, other scholarship) answer "likely", "no" or "ask the bank", naming PM-Vidyalaxmi or CSIS and the papers needed. Every limit and the list of covered colleges is read from the official guideline and linked; study abroad is said to be not covered by this check.
- Evidence: [PM-Vidyalaxmi guidelines](https://education.gov.in/sites/upload_files/mhrd/files/document-reports/PM_Vidyalaxmi_Scheme_Guidelines.pdf) (conditions on income, college, other aid).
- Page: `colleges/index.html`, where the fees already stand. Size: one shift. Risk: sounding like a promise; recheck after the February Budget.
- Works when: six example families checked by hand against the guideline.

### 9. Backup and restore of my saved data
- Problem: attendance, CGPA and shortlists live in one browser; a new phone or cleared data loses them.
- Upgrade: "Save a backup" downloads one file with the site's own saved keys, "Restore" reads it back after showing what it will replace. Nothing is sent anywhere.
- Evidence: our code saves only in the browser. How often data is lost: **guess**.
- Page: `tools/index.html`. Size: one shift. Risk: a bad file must not damage data; accept known keys only.
- Works when: save, clear, restore gives the same screens in every tool.

### 10. Study abroad finder: short and easy on a phone
- Problem: the page is about 29,000 px high at 360 px (about 40 screens), so the next step gets lost.
- Upgrade: one tab shows at a time and the long reading blocks close under headings, with a "your next step" line on top of the result. All text stays in the page for search and keyboard users.
- Evidence: our own measurement of 2 January, before line 36 (which may add more).
- Page: `tools/study-abroad-finder.html`. Size: one shift. Risk: hidden text may be read less; keep headings visible.
- Works when: first view is under half the old height, and every old link to a section still opens it.

## Later (May onwards)

### 11. Counselling choice list (JoSAA and DU CSAS)
- Problem: the order of choices decides the seat, and students fill it in a hurry.
- Upgrade: from the shortlist, drag or tap choices into order, get a warning when no safer choice is low in the list, and print or share it. It fills nothing on official portals.
- Evidence: spread of safe and ambitious choices advised ([third party](https://jeecounselling.in/josaa-2027-college-predictor-how-to-use)). Builds on upgrade 2.
- Page: `tools/college-predictor.html`. Size: two shifts. Risk: advice mistaken for a guarantee.
- Works when: sample lists trigger the warnings expected.

### 12. Scholarship dates that matter to me
- Problem: NSP and other windows close while students do not know them; submitting is not enough, the college must verify.
- Upgrade: a few questions show matching central and large state scholarships with last date, verification date and papers, and add them to "My week". Only official pages; closed ones say when to look again.
- Evidence: [National Scholarship Portal](https://scholarships.gov.in/); [why applications fail after submit](https://www.careerindia.com/tips/nsp-scholarship-deadline-2026-how-to-submit-and-verify-application-011-70697.html).
- Page: new, `tools/scholarship-dates.html` (before the 2027-28 window, about June). Size: two shifts. Risk: much upkeep; start with ten schemes only.
- Works when: every scheme has an official link and a check date, and the matching is tested.

## For the Boss (needs money, an account, a server or a new direction)
- Reminders by WhatsApp, email or push: needs a server or paid service. Calendar files are the free way.
- To see what really works: Search Console and Analytics figures, read by you (they stay out of this public repository).
- Allow `studenttoolkit.online` and official sites (josaa.nic.in, cbse.gov.in, du.ac.in) in the cloud network settings.
- Resume tools back, or the whole site in Hindi: change of direction, so not planned.

## Monday refresh (08:00 shift)
- Monday 4 January: mark what of lines 25-46 is done, add a CLAIMS line for upgrade 4, then for 5 in the week after; check the CUET and JEE dates.
- Each Monday add three lines here: done, learnt, next.
