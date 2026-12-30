# Facts Check: Salary Calculator India (`tools/salary-calculator.html`)

- **Target page:** `tools/salary-calculator.html`
- **Date checked:** 2026-12-30
- **Tax year context:** On `2026-12-30`, India is in **FY / Tax Year 2026–27** (first year under the **Income-tax Act, 2025**, effective **1 April 2026**). Union Budget 2026 kept all slab rates, standard deduction, rebate threshold, and 4% cess identical to FY 2025–26.

## Fact & Formula Comparison Table

| Field / Rule | What the page says / computes now | Correct newest value (FY 2026–27) | Source link | Date checked | Status |
|---|---|---|---|---|---|
| Tax year / Act label | `Updated for Budget 2025 · FY 2025-26` | **FY / Tax Year 2026–27** under **Income-tax Act, 2025** (effective 1 April 2026; slabs unchanged from Budget 2025) | https://taxgarden.in/blog/income-tax-slab-rates-fy-2026-27-ay-2027-28 (third-party summary) | 2026-12-30 | **out of date** |
| New regime slab rates | 0% (≤₹4L), 5% (₹4–8L), 10% (₹8–12L), 15% (₹12–16L), 20% (₹16–20L), 25% (₹20–24L), 30% (>₹24L) | **Unchanged** for FY 2026–27 (Section 202 of Income-tax Act, 2025) | https://taxgarden.in/blog/income-tax-slab-rates-fy-2026-27-ay-2027-28 | 2026-12-30 | **right** |
| Standard deduction (New / Old) | New: `₹75,000`; Old: `₹50,000` | **New: ₹75,000; Old: ₹50,000** (unchanged for FY 2026–27; Section 19 of Income-tax Act, 2025) | https://taxgarden.in/blog/standard-deduction-75000-new-tax-regime-ay-2026-27 | 2026-12-30 | **right** |
| Rebate u/s 87A (now Sec 156) — New regime | `if (taxable <= 1200000) tax = 0;` (no marginal relief) | Tax is nil up to **₹12L taxable** (₹12.75L gross salary), **plus marginal relief** just above ₹12L so tax cannot exceed `(taxable − ₹12,00,000)`. Missing marginal relief causes a sharp cliff (e.g. ₹12.10L taxable shows ₹61,500 instead of ₹10,000 + cess) | https://taxgarden.in/blog/income-tax-slab-rates-fy-2026-27-ay-2027-28 | 2026-12-30 | **wrong** (bug) |
| Old regime slab rates & 87A rebate | 0% (≤₹2.5L), 5% (₹2.5–5L), 20% (₹5–10L), 30% (>₹10L); nil ≤₹5L | **Unchanged** for resident individuals under 60 (higher basic exemption for senior/super-senior citizens not modeled) | https://taxgarden.in/blog/income-tax-slab-rates-fy-2026-27-ay-2027-28 | 2026-12-30 | **right** |
| Old regime EPF deduction (JS line 708) | Subtracts **both** `inv80c` (up to ₹1.5L) **and** `employeePF` separately | **Double-counting bug:** Employee PF contribution is **inside** the ₹1.5L Section 80C cap, not on top of it | Line 708 of `tools/salary-calculator.html` | 2026-12-30 | **wrong** (bug) |
| Old regime Professional Tax deduction (JS line 708) | Does **not** subtract `statePT` from `oldTaxable` | Under the **Old Regime**, PT paid is deductible from gross salary (Section 16(iii), up to ₹2,500/yr). Not deductible under New Regime | https://navorahr.com/blog/professional-tax-slab-2026-27 | 2026-12-30 | **wrong** (bug) |
| Health & Education Cess | `4%` | **4%** (unchanged) | https://taxgarden.in/blog/income-tax-slab-rates-fy-2026-27-ay-2027-28 | 2026-12-30 | **right** |
| Surcharge on high income | Not implemented (`0%` at all incomes) | Applies above **₹50L** taxable income (10% for ₹50L–1Cr, 15% for ₹1–2Cr, 25% above ₹2Cr in New Regime; up to 37% above ₹5Cr in Old Regime). Relevant for the `₹50L` CTC preset + bonus | https://taxgarden.in/blog/income-tax-slab-rates-fy-2026-27-ay-2027-28 | 2026-12-30 | **out of date** / missing |
| Separate Annual Bonus math (JS lines 686–687) | UI says `"If separate from CTC"`, code subtracts `bonus` from `specialAllowance` and keeps `grossSalary` fixed | **Logic bug:** subtracting bonus from special allowance treats it as *part of* CTC instead of adding it on top | Lines 439, 686–687 of `tools/salary-calculator.html` | 2026-12-30 | **wrong** (bug) |
| PT — **Rajasthan** | `₹2,500/yr` | **₹0** — Rajasthan does **not** levy Professional Tax on salaried employees | https://www.greenhr.in/professional-tax/rajasthan and https://taxgarden.in/blog/professional-tax-state-wise-rates-employer-guide-2026 | 2026-12-30 | **wrong** |
| PT — **Karnataka** | `₹2,400/yr` | **₹2,500/yr** max (₹200/mo × 11 + ₹300 in February, for salary ≥₹25,000/mo) | https://navorahr.com/blog/professional-tax-slab-2026-27 | 2026-12-30 | **wrong** |
| PT — **Gujarat** | `₹2,500/yr` | **₹2,400/yr** max (₹200/mo × 12, for salary >₹12,000/mo) | https://taxgarden.in/blog/professional-tax-gujarat-rates-slabs-registration-payment-2026 | 2026-12-30 | **wrong** |
| PT — **Telangana** | `₹2,500/yr` | **₹2,400/yr** max (₹200/mo × 12, for salary >₹20,000/mo) | https://navorahr.com/blog/professional-tax-slab-2026-27 | 2026-12-30 | **wrong** |
| PT — **West Bengal** | `₹2,500/yr` | **₹2,496/yr** max (₹208/mo × 12 for >₹1L/mo; revised slabs effective **1 Oct 2026**, Notification 1607-F.T.) | https://tmservices.co.in/professional-tax-state-wise-rates-2026/ | 2026-12-30 | **out of date** |
| PT — **Maharashtra** | `₹2,500/yr` | **₹2,500/yr** max (₹200/mo + ₹300 in Feb for men >₹10K/mo; women exempt up to ₹25K/mo) | https://navorahr.com/blog/professional-tax-slab-2026-27 | 2026-12-30 | **right** |
| PT — **Tamil Nadu** | `₹2,500/yr` | **₹2,500/yr** max (₹1,250 half-yearly × 2, GCC rates) | https://taxgarden.in/blog/professional-tax-tamil-nadu-rates-slabs-registration-payment-2026 | 2026-12-30 | **right** |
| PT — **Delhi, Haryana, UP** | `₹0` | **₹0** (no PT levied on salaried employees) | https://taxgarden.in/blog/professional-tax-state-wise-rates-employer-guide-2026 | 2026-12-30 | **right** |
| PT — **Kerala, Punjab** | Kerala `₹2,500/yr`; Punjab `₹2,400/yr` | Kerala: half-yearly max ₹1,250 (₹2,500/yr) — verify exact local body schedule; Punjab levies ₹200/mo State Development Tax (₹2,400/yr) | https://taxgarden.in/blog/professional-tax-state-wise-rates-employer-guide-2026 | 2026-12-30 | **right** (with note on Punjab naming) |
| EPF rate & wage ceiling | 12% employee + 12% employer; wage ceiling `₹15,000/month` | **12% + 12%, ₹15,000/month** statutory ceiling (verify if Labour Code notifications alter PF ceiling later) | Official EPFO standard (unchanged as of 2026) | 2026-12-30 | **right** |
| Gratuity accrual estimate | `4.81%` of basic (`basic * 0.0481`) | **15/26 ÷ 12 ≈ 4.8077%** of basic (standard CTC estimate formula) | Payment of Gratuity Act formula | 2026-12-30 | **right** |
| "Sodexo" meal coupon mention (line 550) | `"Food coupons (₹50/meal tax-free) via Sodexo"` | Sodexo Benefits rebranded to **Pluxee** in India (2023–24); also ₹50/meal exemption applies only under **Old Regime** | — | 2026-12-30 | **out of date** |

## Campus Photos (Wikimedia Commons)

Not applicable — this is a calculator tool page, not a college page.
