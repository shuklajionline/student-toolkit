/* Builds colleges/index.html (the hub of the college reviews). Run: node scripts/build-colleges-hub.js [--images]
 * Every figure here repeats a review page; scripts/test-colleges-hub.mjs checks that they agree.
 * Money is in ₹ lakh. * = third-party, earlier batch or reported. † = worked out by us. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SITE = 'https://studenttoolkit.online';
const URL_ = SITE + '/colleges/';
const CHECKED = '2 January 2027';
const PAGE_DATE = ['2 January 2027', '2027-01-02'];
const CHART = '/images/colleges/mba-fee-vs-median-pay.webp';
const TITLE = 'BBA &amp; MBA Colleges in India: Fees and Placements (2027)';
const DESC = 'Compare fee, median and average pay, NIRF 2025 rank and entrance exam for 22 MBA and 8 BBA/BMS colleges in India. Search, filter and sort. No sponsored places.';

// slug, name, city, government, tier (our grouping), NIRF 2025 management rank, fee, median, average, entrance, note
const MBA = [
  ['iim-ahmedabad', 'IIM Ahmedabad', 'Ahmedabad', 1, 1, 1, '27.50*', '37.0*', '36.98*', 'CAT · GMAT', '2026 median as reported; fee is for 2025–27. Audited 2025 fixed median ₹25.3 lakh.'],
  ['iim-bangalore', 'IIM Bangalore', 'Bengaluru', 1, 1, 2, '26.00', '34.75', '35.35', 'CAT', 'Fee for 2026–28; pay of 2024–26.'],
  ['iim-kozhikode', 'IIM Kozhikode', 'Kozhikode', 1, 1, 3, '23.50*', '27.50*', '28.18*', 'CAT', 'Pay from the 2025 report, the latest published; no 2026 report on 2 January 2027.'],
  ['iim-lucknow', 'IIM Lucknow', 'Lucknow', 1, 1, 5, '20.75', '32.9', '33.2', 'CAT', 'Fee for 2026–28; pay of 2024–26.'],
  ['iim-mumbai', 'IIM Mumbai', 'Mumbai', 1, 1, 6, '25.00', null, '31.4', 'CAT', 'Formerly NITIE. Fee for 2026–28; average of 2024–26.'],
  ['iim-calcutta', 'IIM Calcutta', 'Kolkata', 1, 1, 7, '27.00*', '35.0*', '36.0*', 'CAT', 'Some figures are third-party reports, marked in the review.'],
  ['iim-indore', 'IIM Indore', 'Indore', 1, 1, 8, '25.16', '25.00', '27.27', 'CAT', 'Also runs the five-year IPM after Class 12.'],
  ['mdi-gurgaon', 'MDI Gurgaon', 'Gurugram', 0, 1, 9, '26.55', '29.0', null, 'CAT · GMAT', 'Median of 2024–26; fee for 2026–28.'],
  ['xlri-jamshedpur', 'XLRI Jamshedpur', 'Jamshedpur', 0, 1, 10, '30.60', '29.0', '31.4', 'XAT', 'Offers a two-year HRM programme and business management.'],
  ['sibm-pune', 'SIBM Pune', 'Pune', 0, 1, 11, '26.20', '27.00', '28.18', 'SNAP', 'Academic fee only; hostel and mess are extra.'],
  ['iit-bombay-sjmsom', 'IIT Bombay SJMSOM', 'Mumbai', 1, 1, 14, '15.56', '26.00', '28.16', 'CAT', 'Official fee for 2026–28 and pay of 2024–26.'],
  ['iim-trichy', 'IIM Trichy', 'Tiruchirappalli', 1, 2, 16, '19.50', null, '17.93', 'CAT', 'Fee for 2026–28; average of the 2026 season.'],
  ['iim-ranchi', 'IIM Ranchi', 'Ranchi', 1, 2, 18, '19.20', '18.00*', '19.26', 'CAT', 'MBA fee for 2026–28; pay of 2024–26.'],
  ['spjimr-mumbai', 'SPJIMR Mumbai', 'Mumbai', 0, 1, 20, '24.86', '34.00', '34.96', 'CAT · GMAT and others', 'Pay is for the 2025–27 batch.'],
  ['iim-udaipur', 'IIM Udaipur', 'Udaipur', 1, 2, 21, '23.03', '18.02*', '18.77*', 'CAT', 'Fee 2027–29 with hostel; pay is from a draft report.'],
  ['nmims-mumbai', 'NMIMS Mumbai', 'Mumbai', 0, 2, 24, '27.00', null, '24.60*', 'NMAT', 'Only your first NMAT attempt counts.'],
  ['fms-delhi', 'FMS Delhi', 'Delhi', 1, 1, null, '2.60', '29.59', '32.27', 'CAT', 'Under Delhi University. Semester fees of 2027–29 for two years; pay of 2024–26.'],
  ['isb-hyderabad', 'ISB Hyderabad (1 year)', 'Hyderabad', 0, 1, null, '40.69†', null, '37.29', 'GMAT and others', 'A one-year course for people with work experience. Fee includes GST.'],
  ['jbims-mumbai', 'JBIMS Mumbai', 'Mumbai', 1, 2, null, '8.69†', '26.15*', '26.67*', 'MAH MBA CET', 'Two-year fee is our estimate.'],
  ['imt-ghaziabad', 'IMT Ghaziabad', 'Ghaziabad', 0, 2, null, '23.00', '16.50', '17.64', 'CAT · XAT · GMAT', 'Provisional fee for 2027–29; final pay of 2024–26.'],
  ['great-lakes-chennai', 'Great Lakes Chennai', 'Chennai', 0, 2, null, '22.50', null, '15.00', 'CAT · XAT · GMAT', 'Two-year PGDM: fee for 2026–28, Class of 2026 average.'],
  ['tapmi-manipal', 'TAPMI Manipal', 'Manipal', 0, 2, null, '21.56†', null, '14.30', 'CAT · XAT · GMAT', 'Two years of 2027–29 tuition, doubled by us.']
];

// slug, name, city, government, tier, entrance, [value, label] ×2, note
const BBA = [
  ['sscbs-delhi', 'SSCBS Delhi', 'Delhi', 1, 1, 'CUET', ['₹10.2 L', 'Median pay, 2023-24'], ['806.46', 'BBA (FIA) General, DU 2026'], 'BBA (FIA) and BMS under Delhi University. Maths in Class 12 is compulsory and the cutoff is very high.'],
  ['ddu-delhi', 'DDU College Delhi (BMS)', 'Delhi', 1, 1, 'CUET', ['730.28', 'BMS General, 2026 (unofficial)'], ['Not found', 'Official placement figure'], 'Teaches BMS, not BBA. Maths is compulsory.'],
  ['nmims-bba', 'NMIMS ASMSOC Mumbai (BBA)', 'Mumbai', 0, 1, 'NPAT', ['₹4.50–4.75 L', 'Fee a year, 2026-27'], ['₹6.66 L', 'Average package'], 'A city-based BBA with a high fee.'],
  ['christ-university-bba', 'Christ University (BBA)', 'Bengaluru', 0, 1, 'Own test', ['₹2.86 L', 'Fee a year, other states, 2027'], ['24 Mar', 'Apply by, 2027'], 'BBA (Honours) with its own selection process. NIRF 2025 management rank 57. No official BBA-only placement figure found.'],
  ['symbiosis-scms-pune', 'Symbiosis SCMS Pune (BBA)', 'Pune', 0, 1, 'SET', ['₹4.43 L', 'Academic fee a year, 2027-28'], ['₹7 L', 'Median pay, 2025-26'], 'Publishes its placements: 96.05% placed in 2025-26. The fee is high.'],
  ['st-xaviers-mumbai', 'St. Xavier’s College Mumbai (BMS)', 'Mumbai', 0, 1, 'XET', ['₹90,000', 'Fee a year, 2026-29 batch'], ['60 : 40', 'Merit: XET and Class 12'], 'Moderate fee for Mumbai; first attempt only. No official placement figure found.'],
  ['loyola-college-bba', 'Loyola College Chennai (BBA)', 'Chennai', 0, 2, 'College application', ['1999', 'BBA department since'], ['Shift II', 'Timing'], 'We could not confirm the fee or BBA placements from official pages.'],
  ['kiit-bba', 'KIIT Bhubaneswar (BBA)', 'Bhubaneswar', 0, 2, 'KIITEE · UGAT', ['50%', 'Needed in Class 10 and 12'], ['A++', 'NAAC grade'], 'Entry also needs an interview. We could not confirm the fee or BBA placements: get both in writing.']
];

const BBA_SOURCES = [
  ['http://placements.sscbs.du.ac.in/wp-content/uploads/2024/08/Placement_Report_2023-24.pdf', 'SSCBS placement report'],
  ['https://admission.uod.ac.in/userfiles/17072026-CutOff_UG_Round_One_compressed.pdf', 'DU 2026 round 1 list'],
  ['https://www.careers360.com/colleges/deen-dayal-upadhyaya-college-new-delhi/cut-off', 'DDU cutoff, Careers360 (not official)'],
  ['https://commerce.nmims.edu/placements/', 'NMIMS placements'],
  ['https://nmims.edu/docs/2027/NPAT_NCET_MST_NLAT-2027.pdf', 'NPAT 2027 brochure'],
  ['https://christuniversity.in/admission/2027-ugpgsp', 'Christ 2027 admission'],
  ['https://scmspune.ac.in/fees-structure', 'SCMS fees'],
  ['https://scmspune.ac.in/final-placement-26', 'SCMS placements'],
  ['https://xaviers.edu/admissions/degree/under-graduate/bms/', 'St. Xavier’s BMS'],
  ['https://www.loyolacollege.edu/bba/home', 'Loyola BBA'],
  ['https://ksom.ac.in/programs/bba-full-time/process-and-eligibility/', 'KIIT BBA eligibility'],
  ['https://kiit.ac.in/faq-items/what-is-the-accreditation-of-kiit/', 'KIIT accreditation']
];
const NIRF_URL = 'https://www.nirfindia.org/Rankings/2025/ManagementRanking.html';

const num = v => v == null ? null : parseFloat(v);
const money = v => v == null ? '<span class="na">not found</span>' : '₹' + v.replace(/^([\d.]+)/, '$1 L');
const payOf = r => num(r[7]) ?? num(r[8]);
const share = r => num(r[6]) / num(r[7]); // years of median pay that equal the total fee
const chartRows = () => MBA.filter(r => r[7]).sort((a, b) => share(a) - share(b));

const attrs = (kind, r, exam, extra) => `data-kind="${kind}" data-govt="${r[3]}" data-tier="${r[4]}" data-exam="${exam}" data-find="${(r[1] + ' ' + r[2] + ' ' + kind).toLowerCase()}"${extra || ''}`;
const head = (kind, r) => `<div class="who"><h3><a href="${kind}/${r[0]}.html">${r[1]}</a></h3><span class="meta">${r[2]} · ${r[3] ? 'Government' : 'Private'} · Tier ${r[4]}</span></div>`;
const cell = (label, value) => `<div class="v"><span class="k">${label}</span><b>${value}</b></div>`;

const mbaRow = (r, i) => `<li class="row" ${attrs('mba', r, r[9], ` data-i="${i}" data-fee="${num(r[6])}" data-pay="${payOf(r)}" data-back="${(payOf(r) / num(r[6])).toFixed(3)}"`)}>
${head('mba', r)}${cell('Fee', money(r[6]))}${cell('Median pay', money(r[7]))}${cell('Average pay', money(r[8]))}${cell('NIRF 2025', r[5] ? '#' + r[5] : '–')}
<p class="note"><span>${r[9]}.</span> ${r[10]}</p></li>`;

const bbaRow = r => `<li class="row bbarow" ${attrs('bba', r, r[5])}>
${head('bba', r)}${cell(r[6][1], r[6][0])}${cell(r[7][1], r[7][0])}
<p class="note"><span>${r[5]}.</span> ${r[8]}</p></li>`;

const byFee = MBA.filter(r => r[5] && r[5] <= 8 && r[1].startsWith('IIM ') && ['iim-ahmedabad', 'iim-bangalore', 'iim-calcutta'].includes(r[0]));
const FAQ = [
  ['Which MBA college here has the lowest fee compared with pay?', 'FMS Delhi. Its semester fees for 2027–29 come to about ₹2.60 lakh and its 2024–26 median pay is ₹29.59 lakh a year. JBIMS Mumbai comes next, but its fee is our estimate and its pay figure is a third-party report.'],
  ['What is the MBA fee at IIM Ahmedabad, Bangalore and Calcutta?', `About ${byFee.map(r => `₹${num(r[6]).toFixed(2)} lakh at ${r[1]}`).join(', ')}. The batch and what the fee covers differ, so open each review for the source.`],
  ['Should I compare median pay or average pay?', 'Median pay where you can. It is the middle offer, so a few very high offers cannot lift it. An average can look much better than what a typical student got.'],
  ['Is there an official “tier 1” list of colleges?', 'No. “Tier” on this page is our own grouping to make the list easier to filter. The official ranking we show is NIRF 2025 for management, the latest published: the 2026 list was not out on 2 January 2027.'],
  ['Which of these BBA or BMS colleges need maths in Class 12?', 'SSCBS Delhi and DDU College both need Mathematics or Applied Mathematics in Class 12 and in CUET. For the others, check the eligibility rule in the review and on the college site.']
];

function page() {
  const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const part = re => index.match(re)[0];
  const header = part(/<header class="top"[^>]*>[\s\S]*?<\/header>/).replace(' id="top"', '').replace('href="#faq"', 'href="/#faq"');
  const footer = part(/<footer class="foot">[\s\S]*?<\/footer>/).replace('href="#faq"', 'href="/#faq"');
  const schema = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: TITLE.replace('&amp;', '&'), description: DESC, url: URL_, image: SITE + CHART, dateModified: PAGE_DATE[1],
      mainEntity: { '@type': 'ItemList', itemListElement: [...MBA.map(r => ['mba', r]), ...BBA.map(r => ['bba', r])].map(([k, r], i) => ({ '@type': 'ListItem', position: i + 1, name: r[1], url: `${URL_}${k}/${r[0]}.html` })) } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', SITE + '/'], ['Colleges', URL_]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ];
  const exams = ['CAT', 'XAT', 'GMAT', 'SNAP', 'NMAT', 'MAH MBA CET', 'CUET', 'NPAT', 'SET', 'XET', 'KIITEE'];
  const chartAlt = 'Bar chart of total MBA fee as a share of one year’s median pay: ' + chartRows().map(r => `${r[1]} ${Math.round(share(r) * 100)}%`).join(', ');
  const h = 244 + chartRows().length * 76;
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-J60HJ54DY0"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-J60HJ54DY0');</script>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${TITLE}</title>
<meta name="description" content="${DESC}"/>
<meta name="keywords" content="BBA colleges in India, MBA colleges in India, MBA fees and placements, BBA colleges fees, NIRF 2025 management"/>
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large"/>
<link rel="canonical" href="${URL_}"/>
<meta property="og:site_name" content="Student Toolkit"/>
<meta property="og:type" content="website"/>
<meta property="og:title" content="${TITLE}"/>
<meta property="og:description" content="${DESC}"/>
<meta property="og:url" content="${URL_}"/>
<meta property="og:image" content="${SITE + CHART}"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="theme-color" content="#010614"/>
<link rel="icon" href="/logo-icon.png"/>
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@100..150,400..900&family=Hanken+Grotesk:wght@400;600;700&display=swap"/>
<link rel="stylesheet" href="/ui.css?v=1"/>
<link rel="stylesheet" href="/reading.css?v=2"/>
<style>
.hub .rhead{padding-bottom:28px}
.hub .sheet{padding-top:24px}
.hub .wrapw{max-width:1160px;margin:0 auto}
.hub .sheet article{max-width:none}
.hub .sheet article p,.hub .sheet article details,.hub .sheet article .box{max-width:760px}
.finder{display:grid;grid-template-columns:2fr 1fr 1fr 1.3fr;gap:12px;margin-bottom:12px}
.finder label{display:block;font-size:14px;color:var(--mute)}
.hub .finder input,.hub .finder select{margin-top:4px;background:var(--card);color:var(--text-d);border-color:var(--rule);font-size:16px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chips button{min-height:40px;padding:0 16px;border-radius:99px;border:1px solid var(--rule);background:var(--card);color:var(--text-d);font:600 15px var(--text);cursor:pointer}
.chips button[aria-pressed="true"]{background:var(--deep);border-color:var(--deep);color:#fff}
.hub #count{margin:14px 0 0;font-size:15px;color:var(--mute)}
.hub .sheet article ul.list{list-style:none;padding:0;margin:0 0 14px;background:var(--card);border:1px solid var(--rule);border-radius:14px}
.hub .sheet article li.row{display:grid;grid-template-columns:minmax(0,2.2fr) repeat(4,minmax(0,1fr));gap:4px 16px;padding:16px 18px;margin:0;border-bottom:1px solid var(--rule)}
.hub .sheet article li.bbarow{grid-template-columns:minmax(0,2.2fr) repeat(2,minmax(0,2fr))}
.hub .sheet article li.row:last-child{border-bottom:0}
.hub li[hidden]{display:none!important}
.hub .sheet .who h3{font-size:19px;margin:0}
.meta{display:block;font-size:14px;color:var(--mute)}
.v .k{display:block;font-size:13px;line-height:1.35;color:var(--mute)}.v b{display:block;font-size:18px;font-variant-numeric:tabular-nums}
.v .na{font-weight:400;font-size:15px;color:var(--mute)}
.hub .sheet article li.row p.note{grid-column:1/-1;max-width:none;margin:2px 0 0;font-size:15px}
@media(max-width:820px){.finder{grid-template-columns:1fr 1fr}.finder label:first-child{grid-column:1/-1}
.hub .sheet article li.row,.hub .sheet article li.bbarow{grid-template-columns:repeat(2,minmax(0,1fr));padding:14px}.who{grid-column:1/-1;margin-bottom:4px}}
</style>
</head>
<body class="read hub">
<a class="skip" href="#main">Skip to the college list</a>
${header}
<main id="main">
<div class="rhead"><div class="in">
  <div class="crumbs"><a href="/">Home</a> › Colleges</div>
  <h1>BBA and MBA Colleges in India: <em>Fees and Placements Compared</em></h1>
  <p class="dek">22 MBA and 8 BBA/BMS colleges we have reviewed, with the fee next to the pay. No college pays to be here.</p>
  <div class="byline"><span>By <b>Student Toolkit</b></span><span>Figures checked: <b>${CHECKED}</b></span><span><a href="/editorial-policy.html">How we check</a></span></div>
</div></div>
<div class="sheet"><div class="wrapw"><article>

<div class="finder">
  <label>Search by college or city<input type="search" id="q" placeholder="IIM, XLRI, Pune, SSCBS" autocomplete="off"/></label>
  <label>Entrance exam<select id="exam"><option value="">Any exam</option>${exams.map(e => `<option>${e}</option>`).join('')}</select></label>
  <label>Our tier<select id="tier"><option value="">All tiers</option><option value="1">Tier 1</option><option value="2">Tier 2</option></select></label>
  <label>Sort MBA list by<select id="sort"><option value="i">NIRF 2025 rank</option><option value="back">Most pay for each rupee of fee</option><option value="pay">Highest pay</option><option value="fee">Lowest fee</option></select></label>
</div>
<div class="chips" role="group" aria-label="Show">
  <button type="button" data-kind="" aria-pressed="true">All colleges</button><button type="button" data-kind="mba" aria-pressed="false">MBA</button><button type="button" data-kind="bba" aria-pressed="false">BBA / BMS</button><button type="button" id="govt" aria-pressed="false">Government only</button>
</div>
<p id="count" role="status">Showing all ${MBA.length + BBA.length} colleges.</p>
<p>Looking for another college? <a href="/colleges/directory/">Search the directory of 52,509 colleges</a> by state, or <a href="/tools/college-predictor.html">see what your CAT, XAT or CUET score can reach</a>.</p>

<section id="mba-colleges">
<h2>Top MBA colleges in India: fee and placement pay</h2>
<p>Pay is per year. Batches and ways of counting differ, so open a review for the year, the source and the notes. “Sort by pay” uses the median, or the average where we found no median.</p>
<ul class="list" id="mba-list">
${MBA.map(mbaRow).join('\n')}
</ul>
<p class="meta">* Reported by a third-party site, or for an earlier batch. † Worked out by us: ISB fee with GST, JBIMS and TAPMI one year doubled. Fees do not all cover the same things. NIRF ranks: <a href="${NIRF_URL}" target="_blank" rel="noopener">NIRF 2025 management ranking</a>; – means we show no rank. NIRF 2025 is the latest published ranking: the 2026 list is not out (checked 2 January 2027).</p>

<h3>Fee compared with pay</h3>
<figure><img src="${CHART}?v=2" width="1200" height="${h}" loading="lazy" alt="${chartAlt}"><figcaption>Total fee divided by one year’s median pay. A shorter bar means the fee is small next to the pay. Only colleges with a median are shown; this is not a promise of what you will earn.</figcaption></figure>
</section>

<section id="bba-colleges">
<h2>Top BBA colleges in India</h2>
<p>BBA and BMS colleges we have reviewed. Few publish pay for undergraduates, so each row shows what we could check. Each review links its sources.</p>
<ul class="list" id="bba-list">
${BBA.map(bbaRow).join('\n')}
</ul>
<p class="meta">Sources: ${BBA_SOURCES.map(([u, t]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(' · ')}</p>
</section>

<h2>How to use these figures</h2>
<ol class="steps">
  <li><b>Start with your exam.</b> Pick it above and see only the colleges that list it.</li>
  <li><b>Put the total fee next to the median pay.</b> Add hostel, food and loan interest, which most fees leave out.</li>
  <li><b>Check the year.</b> A figure from another batch is not the same as this year’s.</li>
  <li><b>Verify before you pay.</b> Confirm the fee and placement numbers on the college’s own site, and run <a href="/blog/how-to-check-college-is-genuine.html">the 21-point check</a>.</li>
</ol>
<div class="box info"><span class="t">Who pays for this?</span><p>No college has paid for a place, a tier or a review here. Where we have no source for a number, we write “not found”.</p></div>

<figure><img src="/images/directory/check-college-before-admission.webp" width="1200" height="900" loading="lazy" alt="Four checks before paying a college fee: regulator list, NIRF data, NAAC grade and talking to students"><figcaption>Before you pay: the regulator’s list, the NIRF data, the NAAC grade, then current students.</figcaption></figure>

<h2>Questions students ask</h2>
${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
</article></div>
<section class="related" data-related-guides><h2>Related guides</h2><div class="rgrid">
<a href="/blog/bba-mba-colleges-india.html"><small>Guide</small><b>Tier 1 colleges for BBA and MBA</b></a>
<a href="/blog/how-to-check-college-is-genuine.html"><small>Safety</small><b>Is your college genuine? 21-point check</b></a>
<a href="/blog/mba-scam-colleges-india-2026.html"><small>Safety</small><b>MBA scam warning signs</b></a>
<a href="/blog/fraud-bba-colleges-india-2026.html"><small>Safety</small><b>Fraud BBA colleges: how to spot them</b></a>
<a href="/blog/what-to-do-after-12th.html"><small>After 12th</small><b>Every stream, course and exam</b></a>
<a href="/tools/check-my-college.html"><small>Tool</small><b>Check My College</b></a>
</div></section>
</div>
</main>
${footer}
<script>{const $=s=>document.querySelector(s),rows=[...document.querySelectorAll('li.row')],chips=[...document.querySelectorAll('.chips button[data-kind]')],govt=$('#govt');let kind='';
function show(){const words=$('#q').value.toLowerCase().split(/\\s+/).filter(Boolean),exam=$('#exam').value,tier=$('#tier').value,g=govt.getAttribute('aria-pressed')==='true';let n=0;
for(const r of rows){const d=r.dataset,ok=(!kind||d.kind===kind)&&(!g||d.govt==='1')&&(!tier||d.tier===tier)&&(!exam||d.exam.split(/ · | and /).includes(exam))&&words.every(w=>d.find.includes(w));r.hidden=!ok;n+=ok}
for(const k of ['mba','bba']){$('#'+k+'-colleges').hidden=!rows.some(r=>r.dataset.kind===k&&!r.hidden)}
$('#count').textContent=n===rows.length?'Showing all '+n+' colleges.':n?'Showing '+n+' of '+rows.length+' colleges.':'No college matches. Change a filter or clear the search.'}
function sort(){const by=$('#sort').value,up=by==='i'||by==='fee';$('#mba-list').append(...rows.filter(r=>r.dataset.kind==='mba').sort((a,b)=>(up?1:-1)*(a.dataset[by]-b.dataset[by])||a.dataset.i-b.dataset.i))}
$('#q').addEventListener('input',show);$('#exam').addEventListener('change',show);$('#tier').addEventListener('change',show);$('#sort').addEventListener('change',sort);
for(const c of chips)c.addEventListener('click',()=>{kind=c.dataset.kind;chips.forEach(x=>x.setAttribute('aria-pressed',x===c));show()});
govt.addEventListener('click',()=>{govt.setAttribute('aria-pressed',govt.getAttribute('aria-pressed')!=='true');show()});sort();show()}</script>
<script>{const m=document.querySelector('.menu');document.addEventListener('click',e=>{if(!m.contains(e.target))m.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape')m.open=false})}</script>
</body>
</html>
`;
}

async function images() {
  const { chromium } = require('playwright');
  const rows = chartRows(), h = 244 + rows.length * 76, max = share(rows[rows.length - 1]);
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1200, height: h } });
  await p.setContent(`<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;width:1200px;height:${h}px;background:#041341;color:#F2F7FF;font-family:"Hanken Grotesk",system-ui,Arial,sans-serif;padding:40px 44px;box-sizing:border-box}
h1{font-size:54px;line-height:1.1;margin:0 0 6px}p{margin:0 0 22px;font-size:34px;color:#AFC1E0}.r{display:grid;grid-template-columns:450px 1fr 130px;gap:16px;align-items:center;height:76px;font-size:38px}
.b{height:40px}.b i{display:block;height:100%;background:#4C8BFF;border-radius:8px;min-width:6px}b{color:#8FD0FF;text-align:right}footer{font-size:28px;color:#AFC1E0;margin-top:14px}</style>
<h1>MBA fee next to median pay</h1><p>Total fee as % of one year’s median pay</p>${rows.map(r => `<div class="r"><span>${r[1]}${/[*†]/.test(r[6] + r[7]) ? ' *' : ''}</span><div class="b"><i style="width:${share(r) / max * 100}%"></i></div><b>${Math.round(share(r) * 100)}%</b></div>`).join('')}<footer>* part third-party or our sum · studenttoolkit.online · ${CHECKED}</footer>`);
  const png = (await p.screenshot()).toString('base64');
  const webp = await p.evaluate(async src => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; k.getContext('2d').drawImage(i, 0, 0); return k.toDataURL('image/webp', 0.86).split(',')[1]; }, png);
  fs.mkdirSync(path.dirname(path.join(ROOT, CHART)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, CHART), Buffer.from(webp, 'base64'));
  await browser.close();
}

module.exports = { MBA, BBA };
if (require.main === module) (async () => {
  fs.writeFileSync(path.join(ROOT, 'colleges', 'index.html'), page());
  if (process.argv.includes('--images')) await images();
  console.log(`colleges/index.html written: ${MBA.length} MBA, ${BBA.length} BBA`);
})();
