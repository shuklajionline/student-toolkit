# Facts Check: College Predictor India (`tools/college-predictor.html`)

- **Target page:** `tools/college-predictor.html`
- **Note:** The interactive predictor loads structured data from `tools/cp/data/` with `Official / Cited / Estimated` labels. The errors below are in the **hardcoded legacy SEO cutoff tables, FAQ accordion, JSON-LD `FAQPage`, and meta tags** directly inside `tools/college-predictor.html`.
- **Date checked:** 2026-12-30

## Fact Comparison Table

| Field / Row | What the page says now | Correct newest value (with year/batch) | Source link | Date checked | Status |
|---|---|---|---|---|---|
| Page year & exam count | Title/meta/JSON-LD: `2026`, `9 exams`, `120+ colleges` (OG: `110+`); Hero: `2027`, `13 exams` | Inconsistent copy between hero (`2027`, `13 exams`) and meta/JSON-LD/SEO section (`2026`, `9 exams`) | `tools/college-predictor.html` lines 35–46, 492–495, 818 | 2026-12-30 | **out of date** |
| **NLU Delhi** exam (JSON-LD line 48, CLAT table line 883, FAQ line 958) | Listed under **CLAT** (`rank ~50`) | **NLU Delhi does NOT accept CLAT.** It admits exclusively through **AILET** (AILET 2027 held 13 Dec 2026; results 17 Dec 2026) | https://nludelhi.ac.in/ and https://nationallawuniversitydelhi.in/notification/AILET_2027.pdf | 2026-12-30 | **wrong** |
| **NLSIU Bangalore** CLAT closing rank (Gen) | `~80` (JSON-LD: `<100`) | **CLAT 2026:** Round 1 **AIR 101**, Round 2 / final **AIR 108** (third-party compilation; verify on Consortium portal) | https://www.toprankers.com/nlsiu-bangalore-cut-off-marks and https://collegedunia.com/articles/e-47-clat-2026-nlsiu-bangalore-cutoff-round-wise-closing-ranks-by-category | 2026-12-30 | **wrong / out of date** |
| **Christ University BBA** in CUET table (line 839) | Listed under CUET (`80%ile`), fee `₹8.74L` | Christ University conducts its **own Entrance Test (ET)** for flagship BBA, not CUET; **2027 fee** is ₹7.98L (Karnataka) / ₹8.58L (Other States) for 3 yrs + ₹8K reg fee | See `facts/christ-university-bba.md` | 2026-12-30 | **wrong** |
| **DU CUET cutoffs** metric (lines 834–838) | Percentiles (`SSCBS 95%ile`, `SRCC 97%ile`, `Hansraj 94%ile`, `Gargi 88%ile`) | DU CSAS allocates seats by **normalized scores out of 1000**, not percentiles (**SRCC B.Com Hons 2026 R1 UR: 924.30**; **SSCBS BMS 2026 R1 UR: ~783**, closing ~779.92) | See `facts/cuet-ug-2026-complete-guide.md` and `facts/sscbs-delhi.md` | 2026-12-30 | **wrong** (metric) |
| **NMIMS Mumbai MBA** in CAT table (line 857) & FAQ (line 963) | `NMIMS Mumbai` CAT `85%ile`; FAQ says `"accepts both NMAT and CAT"` | NMIMS Mumbai flagship MBA accepts **NMAT by GMAC only**, not CAT | Official NMIMS Mumbai admissions policy (verify on `nmat.nmims.edu`) | 2026-12-30 | **wrong** |
| **FMS Delhi** MBA fees & avg pkg (lines 852, 935, 953) | Fees: `₹2.3L` (table) / `₹2.43L` (FAQ); Avg: `₹32L` / `₹29–34L` | **2027–29 fee:** **₹2,61,300** (2026–28 was ₹2,43,272); **2024–26 Final Placements:** Avg **₹32.27 LPA**, Median **₹29.59 LPA**, Highest **₹1.1 Cr** (94.4% placed) | https://www.fms.edu/static/corporate-relations/placementReports/Final_Placement_Report_2024-2026.pdf (cited by Collegedunia/Shiksha) | 2026-12-30 | **out of date** (fees) / **right** (avg) |
| **IIM Bangalore** (line 850) | Gen `99+%ile`, Avg `₹34.8L`, Fee `₹26.5L` | **2026 fee:** ₹26L + deposits; **2025 median:** ₹32.61L; Stage 1 CAT min (2025) was 85 overall (final call typically ~99+%ile) | See `facts/iim-bangalore.md` | 2026-12-30 | **out of date** |
| **IIM Calcutta** (line 851) | Gen `99+%ile`, Avg `₹34.2L`, Fee `₹33.5L` | **2-yr MBA fee:** **₹27.00L** (₹33.5L is 1-yr MBAEx!); **2026 (61st batch) avg:** **₹36L**, median **₹35L** | See `facts/iim-calcutta.md` | 2026-12-30 | **wrong** (fee & avg) |
| **IIM Lucknow** (line 853) | Avg `₹28L`, Fee `₹20L` | **2024–26 avg:** **₹33.2L**, median **₹32.9L**; **2026–28 fee:** **₹20.75L** (excl. mess) | See `facts/iim-lucknow.md` | 2026-12-30 | **wrong / out of date** |
| **IIM Kozhikode** (line 854) | Avg `₹26L`, Fee `₹21L` | **2025 avg:** **₹28.18L**, median **₹27.50L**; **2026–28 fee:** **₹23.50L** (~₹26.17L fixed incl. deposits) | See `facts/iim-kozhikode.md` | 2026-12-30 | **wrong / out of date** |
| **IIM Indore** (lines 856, 953) | Avg `₹25L`, Fee `₹18L` (`"lowest fees among IIMs"`) | **2024–26 combined avg:** **₹27.27L**; **2026–28 grand total fee:** **₹25,15,800** — **NOT** the lowest among older IIMs | See `facts/iim-indore.md` | 2026-12-30 | **wrong** |
| **Groq key placeholder** (line 993) | `groqKey:'YOUR_GROQ_KEY_HERE'` | Placeholder key shipped in client JS (ensure AI button handles missing key gracefully and never hardcodes a real API key in public HTML) | `tools/college-predictor.html` line 993 | 2026-12-30 | **note** |
| Remaining legacy tables (MH-CET, JEE Main NITs) | Unsourced figures (`JBIMS ₹2.5L`, `NIT Trichy 99%ile`, etc.) | Marked as legacy/unsourced by the page's own notice banner (line 812); replace with JoSAA/CET Cell official opening-closing ranks in `cp/data/` | `tools/college-predictor.html` lines 812, 864–905 | 2026-12-30 | **no source found** |

## Campus Photos (Wikimedia Commons)

Not applicable — this is a predictor tool page, not a college page.
