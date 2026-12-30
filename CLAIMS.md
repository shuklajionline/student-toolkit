# Pieces to take (see "SEVERAL TEAMS AT ONCE" in RULES.md)

Take the first line that says `open`.

- attendance calculator (`tools/attendance.html`; also `tools/attendance-dashboard.html` if it is the same tool's second page): claimed 30 Dec 22:17 IST claude/company-2026-12-30-attendance
- CGPA calculator (`tools/cgpa.html`): claimed 2026-12-30 22:18 IST claude/company-2026-12-30-cgpa
- college predictor (`tools/college-predictor.html`, with the NLU Delhi and DU score mistakes): claimed 30 Dec 22:17 IST claude/company-2026-12-30-college-predictor
- resume tools (`tools/ai-resume-checker.html`, `tools/ai-resume-generator.html`): nothing to rebuild: both pages are redirect stubs, the tools were retired by the Boss on 7 Nov 2026 (792d895); do not bring them back without the Boss
- letter writer (`tools/letter-writer.html`): done, PR #5 (homepage and tools hub still say "36 formats"; make it 37 in the tools hub piece)
- study abroad finder (`tools/study-abroad-finder.html`): claimed 30 Dec 22:17 IST claude/company-2026-12-30-study-abroad
- career path finder (`tools/career-path-finder.html`): claimed 2026-12-30 22:23 IST claude/company-2026-12-30-career-path
- stock scanner (information only, no buy or sell advice): claimed 30 Dec 22:22 IST claude/company-2026-12-30-stock-scanner
- check my college (`tools/check-my-college.html`) and campus insider (`tools/campus-insider.html`): claimed 30 Dec 22:24 IST claude/company-2026-12-30-check-college
- tools hub (`tools/index.html`), only when all tools above are done: open
- salary calculator, small fault: `id="pt"` stands twice in `tools/salary-calculator.html` (a heading and an input); rename the heading's id and its links together with the next piece that touches tools: open
