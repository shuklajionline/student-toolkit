# Rebranding (ordered 30 December 2026)

## Design decisions (planned, not built yet)
- One new stylesheet for moved pages only, linked with a version query (`?v=1`), because the service worker serves CSS cache-first. Add it to PRECACHE and raise CACHE_VERSION. `style.css` and `pages.css` stay as they are for pages not moved.
- System font stack (no Google Fonts request), light and dark by `prefers-color-scheme`, no scroll-fade animations on content.
- Keep the name, domain, URLs, analytics tags and every internal link now on the homepage.

## Homepage: fix while rebuilding (seen in the code, 30 December)
- FAQ and schema claim "SSCBS payback under 2 months" and fees/placement with no source link; FAQ exists twice (JSON-LD and microdata).
- Predictor card and FAQ say "real 2026 cutoffs"; CUET percentile cutoffs are unsourced (the tool says DU uses scores).
- Salary preview figures (₹10 LPA, ₹20 LPA) and "29 States PT" must be checked against the calculator or removed.
- "AI That Works" and "Built by Students" have no evidence on the page.
- On a first visit the service worker's `controllerchange` handler can reload the page (from reading the code, not tested).

## Homepage SEO research (30 December; web search only, no Search Console or Analytics access)
- Searches "free online tools for college students India attendance CGPA calculator website" and "student toolkit India free student tools website" returned mostly small tool sites; several offer university-wise CGPA formulas. studenttoolkit.online did not appear in the results shown.
- Proposed split, to confirm before writing: homepage = the brand and "free tools for Indian college students"; `/tools/` = the list of tools; each tool page keeps its own topic. Today both titles start with almost the same words.

## Checklist
Phase 1
- [ ] Shared design system
- [ ] Homepage
Phase 2 (one per shift)
- [ ] attendance
- [ ] CGPA
- [ ] college predictor
- [ ] resume tools
- [ ] salary
- [ ] letter writer
- [ ] study abroad finder
- [ ] career path finder
- [ ] stock scanner
- [ ] remaining tools
- [ ] tools hub
Phase 3
- [ ] guides
- [ ] college reviews (phone layout and tables fixed 30 December; new look and sources still open)
- [ ] hubs
Phase 4
- [ ] generated directory pages

SHARED WORK (30 December 2026, ordered by the Boss): Antigravity researches facts and photos page by page, see `FACTS-JOB.md`; results are in `facts/` on branch `antigravity/company-facts`. Before a page is rebuilt, read its file there if there is one, open the sources once more, and use it. Claude teams do not repeat that research. `facts/` is never merged to `main`.
