// College list by fees and pay. Figures are carried from the review pages and scripts/bba-review-data.js
// (checked 30 and 31 December 2026). Change the review first, then this file.
// Build: node scripts/build-blog.js --only=bba-mba-colleges-india
const rv = (p, n) => `<a href="/colleges/${p}.html">${n}</a>`;
const table = (head, rows) => `<div class="tbl" tabindex="0" role="region" aria-label="Table, scrolls sideways"><table><thead><tr>${head.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

module.exports = {
  slug: 'bba-mba-colleges-india',
  title: 'Best BBA & MBA Colleges India: Fees and Pay (2026)',
  crumb: 'BBA and MBA colleges',
  h1: 'Best BBA and MBA Colleges in India: <em>Fees, Pay and NIRF Rank</em> Side by Side',
  dek: 'A short list you can check. Each figure comes with its year and a link to a review that shows the source. Where we found none, we say so.',
  desc: 'Compare leading MBA and BBA colleges by fee, placement pay and NIRF 2025 rank, with the year of each figure and the source. No invented numbers.',
  section: 'Colleges',
  keywords: 'best mba colleges india, best bba colleges india, mba fees and placements, bba fees and placements, nirf 2025 management ranking',
  published: '2026-03-12', modified: '2027-01-02', checked: '2027-01-02',
  image: '/images/guides/mba-fee-vs-median-pay.webp',
  noPixel: true,
  tldr: [
    '<b>NIRF 2025 management</b> ranks IIM Ahmedabad first, IIM Bangalore second and IIM Kozhikode third. It is the latest published list: the 2026 ranking is not out (checked 2 January 2027).',
    'Compare the <b>median</b> pay with the total fee, not the highest package.',
    'FMS Delhi (MBA) and the Delhi University colleges (BBA and BMS) cost far less than private courses.',
    'Figures are from different years and are not measured the same way. Read the review before you decide.'
  ],
  body: `
    <h2 id="mba">MBA colleges: fee, pay and rank</h2>
    <p>Pay is yearly cost to company, before tax. “Median” is the middle student. “Average” is usually pulled up by a few very high offers, so do not compare an average with a median.</p>
    ${table(['College', 'Fee (whole course)', 'Pay a year', 'NIRF 2025'], [
      [rv('mba/iim-ahmedabad', 'IIM Ahmedabad'), '₹27.5 lakh (2025–27)', '₹37 lakh median, 2026 (reported; last fixed median ₹25.3 lakh, 2025)', '1'],
      [rv('mba/iim-bangalore', 'IIM Bangalore'), '₹26 lakh (2026–28)', '₹34.75 lakh median, 2024–26', '2'],
      [rv('mba/iim-kozhikode', 'IIM Kozhikode'), '₹23.5 lakh (2026–28, reported)', '₹27.5 lakh median, 2025 report', '3'],
      [rv('mba/iim-lucknow', 'IIM Lucknow'), '₹20.75 lakh (2026–28)', '₹32.9 lakh median, 2024–26', '5'],
      [rv('mba/iim-mumbai', 'IIM Mumbai'), '₹25 lakh (2026–28)', '₹31.4 lakh average, 2024–26', '6'],
      [rv('mba/iim-calcutta', 'IIM Calcutta'), '₹27 lakh (reported)', '₹35 lakh median, 2024–26 (reported)', '7'],
      [rv('mba/iim-indore', 'IIM Indore'), '₹25.16 lakh (2026–28)', '₹25 lakh median, 2024–26', '8'],
      [rv('mba/mdi-gurgaon', 'MDI Gurgaon'), '₹26.55 lakh (2026–28)', '₹29 lakh median, 2024–26', '9'],
      [rv('mba/xlri-jamshedpur', 'XLRI Jamshedpur'), '₹30.6 lakh', '₹29 lakh median, 2026 (reported)', '10'],
      [rv('mba/sibm-pune', 'SIBM Pune'), '₹26.2 lakh academic fee (2026–28)', '₹27 lakh median, 2024–26', '11'],
      [rv('mba/iim-trichy', 'IIM Trichy'), '₹19.5 lakh (2026–28)', '₹17.93 lakh average, PGPM 2026', '16'],
      [rv('mba/spjimr-mumbai', 'SPJIMR Mumbai'), '₹24.86 lakh (2027–29, indicative)', '₹34 lakh median, Class of 2027', '20'],
      [rv('mba/nmims-mumbai', 'NMIMS Mumbai'), '₹13.5 lakh a year (2026–28)', '₹24.6 lakh average, 2024–26 (reported)', '24'],
      [rv('mba/jbims-mumbai', 'JBIMS Mumbai'), '₹4.34 lakh a year, open category (2026–27, reported)', '₹26.15 lakh median, 2024–26 (reported)', 'see review'],
      [rv('mba/fms-delhi', 'FMS Delhi'), '₹2.43 lakh tuition (2026–28)', '₹32.27 lakh average, 2024–26', 'see review'],
      [rv('mba/isb-hyderabad', 'ISB (one year, needs work experience)'), '₹34.48 lakh + GST (2027–28)', '₹37.29 lakh average, class of 2026', 'not ranked: it awards a certificate, not an MBA degree']
    ])}
    <figure><img src="/images/guides/mba-fee-vs-median-pay.webp?v=2" width="1200" height="1899" alt="Bar chart of total fee and median yearly pay for ten MBA colleges, from IIM Ahmedabad to IIM Indore" loading="lazy" decoding="async"><figcaption>Only colleges with a median figure are drawn. Years differ; see the table.</figcaption></figure>

    <h2 id="nirf">NIRF 2025 management: the top 10</h2>
    <ol><li>IIM Ahmedabad</li><li>IIM Bangalore</li><li>IIM Kozhikode</li><li>IIT Delhi (DMS)</li><li>IIM Lucknow</li><li>IIM Mumbai</li><li>IIM Calcutta</li><li>IIM Indore</li><li>MDI Gurgaon</li><li>XLRI Jamshedpur</li></ol>
    <p>Released in September 2025. It is the latest published list: the 2026 ranking is not out (checked 2 January 2027). Check the list on <a href="https://www.nirfindia.org/Rankings/2025/ManagementRanking.html" rel="noopener" target="_blank">nirfindia.org</a>. A rank is one signal; fee, median pay and the kind of job matter as much.</p>

    <h2 id="bba">BBA and BMS colleges: fee, pay and how you get in</h2>
    ${table(['College', 'Fee', 'Pay a year', 'Way in'], [
      [rv('bba/sscbs-delhi', 'SSCBS Delhi'), 'about ₹75,000 for three years (unofficial)', '₹10.20 lakh median, college-wide, 2023-24', 'CUET, maths needed'],
      [rv('bba/ddu-delhi', 'DDU College, Delhi (BMS)'), 'about ₹33,000–36,000 a year (unofficial)', 'no official figure found', 'CUET, maths needed'],
      [rv('bba/christ-university-bba', 'Christ University, Bengaluru'), '₹7.98 lakh (Karnataka) or ₹8.58 lakh (other states), three years, 2027', 'no official BBA figure found', 'own selection process'],
      [rv('bba/nmims-bba', 'NMIMS Mumbai'), '₹13.5 or ₹14.25 lakh, three years (two official figures, 2026-27)', '₹6.66 lakh average, placements still going on', 'NPAT'],
      [rv('bba/symbiosis-scms-pune', 'SCMS Pune'), 'about ₹13.29 lakh, three years (2027-28)', '₹7 lakh median, 2025-26', 'SET'],
      [rv('bba/st-xaviers-mumbai', 'St. Xavier’s Mumbai (B.Com in Management Studies)'), 'about ₹2.7 lakh, three years (2026–29)', 'no official figure found', 'XET'],
      [rv('bba/kiit-bba', 'KIIT, Bhubaneswar'), 'about ₹10.5–11.4 lakh (unofficial)', 'no official figure found', 'KIITEE or UGAT'],
      [rv('bba/loyola-college-bba', 'Loyola College, Chennai'), 'not confirmed', 'no official figure found', 'college portal']
    ])}

    <h2 id="others">Other colleges students ask about</h2>
    <p>Our earlier list ranked many more colleges into tiers with fees and packages that had no source. We removed those figures and ranks. These names are not judged good or bad here.</p>
    <ul>
      <li><b>MBA:</b> IIFT, IIT Delhi DMS, IMT Ghaziabad, TAPMI, Great Lakes, XIMB, IMI and the newer IIMs. Some have a page in our <a href="/colleges/">college section</a>; check each figure there against the college.</li>
      <li><b>BBA:</b> Madras Christian College, Amity, Alliance, LPU, Chandigarh University, Jain, SRM, Garden City, Galgotias and the IIM Kozhikode five-year programme.</li>
    </ul>

    <h2 id="choose">How to choose between them</h2>
    <ol class="steps">
      <li><b>Name the job you want.</b> Then ask each college how many of last year’s students got that kind of job.</li>
      <li><b>Divide total fee by median yearly pay.</b> For IIM Ahmedabad, ₹27.5 lakh ÷ ₹37 lakh is about 0.7 years. This is only a first comparison: tax, living cost and loan interest make real repayment much longer.</li>
      <li><b>Check approval and fees in writing.</b> Use our <a href="/blog/how-to-check-college-is-genuine.html">21-point college check</a>.</li>
      <li><b>Check what you can get.</b> Try the <a href="/tools/college-predictor.html">college predictor</a> and keep safe options too.</li>
    </ol>
    <div class="box info"><span class="t">Warning signs, by course</span><p>Read <a href="/blog/fraud-bba-colleges-india-2026.html">BBA warning signs</a> or <a href="/blog/mba-scam-colleges-india-2026.html">MBA red flags and the UGC fake list</a> before you pay.</p></div>
`,
  faqs: [
    ['Which is India’s #1 MBA college in 2026?', 'IIM Ahmedabad is ranked first in NIRF 2025 (Management), the latest published list on 2 January 2027. The median for its 2026 batch is reported as ₹37 lakh including variable pay; in the audited 2025 report the median was ₹34.6 lakh and the median fixed pay ₹25.3 lakh.'],
    ['What CAT percentile do I need for top MBA colleges?', 'Minimums and real calls are different. IIM Ahmedabad’s official minimum is 95 overall and 85 in each section for general applicants, but calls to IIM A, B, C and FMS usually need about 99 (an estimate). XLRI uses XAT, not CAT. Check each college’s current admission policy.'],
    ['Which BBA college is best?', 'There is no one answer. With maths and a high CUET score, SSCBS Delhi is very strong: a low fee and a published median of ₹10.20 lakh (2023-24, college-wide). Without maths, compare private colleges on fee and published median.'],
    ['How do I identify a fake or bad MBA college?', 'Check the university on UGC’s lists including the fake list, check AICTE approval for a PGDM, check the NAAC grade and its validity, and ask for the median salary and the number of students placed.']
  ],
  sources: [
    ['NIRF 2025 management ranking', 'https://www.nirfindia.org/Rankings/2025/ManagementRanking.html'],
    ['IIM Ahmedabad audited placement report 2025', 'https://www01.iima.ac.in/iprs/gallery/2025/PGP_Audit_Report_Finals_2025.pdf'],
    ['IIM Bangalore placement report 2026', 'https://www.iimb.ac.in/sites/default/files/inline-files/Placement-Report-2026.pdf'],
    ['FMS Delhi final placement report 2024–26', 'https://www.fms.edu/static/corporate-relations/placementReports/Final_Placement_Report_2024-2026.pdf'],
    ['SSCBS placement report 2023-24', 'http://placements.sscbs.du.ac.in/wp-content/uploads/2024/08/Placement_Report_2023-24.pdf']
  ],
  related: [
    ['/colleges/', 'Directory', 'College reviews and directory'],
    ['/blog/how-to-check-college-is-genuine.html', 'Check', 'Is your college genuine? 21 points'],
    ['/tools/college-predictor.html', 'Tool', 'College predictor'],
    ['/blog/what-to-do-after-12th.html', 'After 12th', 'Courses and exams after 12th']
  ]
};
