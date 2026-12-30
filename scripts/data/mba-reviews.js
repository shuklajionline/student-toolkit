/* Figures for the MBA reviews built by scripts/build-mba-reviews.js. Every figure needs a source in `sources`.
 * Money in `feeNum`, `median`, `average` is in ₹ lakh. Checked 31 December 2026. */
'use strict';
const nirfFact = r => ['NIRF 2025, management', '#' + r];
const published = '2026-03-13';

const COMPARE = [
  ['iim-ahmedabad', 'IIM Ahmedabad', '27.50*', '34.6*', '35.5*'],
  ['iim-bangalore', 'IIM Bangalore', '26.00', '34.75', '35.35'],
  ['iim-calcutta', 'IIM Calcutta', '27.00*', '35.0*', '36.0*'],
  ['iim-lucknow', 'IIM Lucknow', '20.75', '32.9', '33.2'],
  ['iim-kozhikode', 'IIM Kozhikode', '23.50*', '27.50*', '28.18*'],
  ['iim-indore', 'IIM Indore', '25.16', '25.00', '27.27'],
  ['isb-hyderabad', 'ISB (1 year)', '40.69†', 'not published', '37.29']
];

const B = {
  adm: 'https://www.iimb.ac.in/sites/default/files/inline-files/PGP-admissions-process_2027.pdf',
  fee: 'https://www.iimb.ac.in/programmes/pgp/financial-aid-scholarships',
  rep: 'https://www.iimb.ac.in/sites/default/files/inline-files/Placement-Report-2026.pdf',
  rel: 'https://www.iimb.ac.in/iimb-pgp-pgpba-placements-2026',
  pgp: 'https://www.iimb.ac.in/programmes/pgp'
};
const C = {
  adm: 'https://www.iimcal.ac.in/programs/pgp/admission/admission-policy/admission-procedure-for-domestic-candidates',
  dir: 'https://www.iimcal.ac.in/about/directors-message',
  place: 'https://www.careerlauncher.com/blogs/cat-mba/iim-calcutta-placement-report/',
  fee: 'https://iimhq.com/guides/iim-calcutta-fees/'
};
const L = {
  fee: 'https://www.iiml.ac.in/sites/default/files/2026-05/Fee%20Structure_2026-28.pdf',
  rep: 'https://www.iiml.ac.in/sites/default/files/2026-07/Final%20Placement%20Report%202024-26.pdf',
  adm: 'https://www.iiml.ac.in/sites/default/files/upload/news/573921088IIML%20Admission%20Policy%20Batch%202027-2029.pdf',
  news: 'https://www.shiksha.com/news/mba-iim-lucknow-releases-mba-admission-policy-2027-29-90-percentile-for-wat-pi-shortlist-blogId-248520',
  pgp: 'https://www.iiml.ac.in/master-business-administration'
};
const K = {
  rep: 'https://iimk.ac.in/uploads/userfiles/Final-Placements-Report-2025.pdf',
  fee: 'https://www.iimk.ac.in/academic-programmes/pgp/pgp-fee-payment',
  feeRep: 'https://iimhq.com/guides/iim-kozhikode-fees/',
  cut: 'https://news.careers360.com/cat-2026-iim-kozhikode-mba-pgp-admission-work-experience-weightage-rises-wat-removed-verbal-articulation-three-stage-selection',
  cut2: 'https://www.shiksha.com/mba/articles/iim-kozhikode-shortlist-admission-criteria-blogId-19289'
};
const I = {
  fee: 'https://iimidr.ac.in/programmes/academic-programmes/post-graduate-programme-in-management-pgp/feestructure/',
  rep: 'https://iimidr.ac.in/wp-content/uploads/2026/08/Final-Placement-Report-2026.pdf',
  adm: 'https://iimidr.ac.in/wp-content/uploads/2026/11/Admissions-Procedure-PGP-2027-29-Batch.pdf',
  news: 'https://www.shiksha.com/mba/articles/iim-indore-admission-criteria-blogId-19051',
  hist: 'https://iimidr.ac.in/about/iim-indore-at-a-glance/iim-indore-over-the-years-a-chronicle/',
  camp: 'https://iimidr.ac.in/wp-content/uploads/2025/10/TenderNo-IIMI2025-26-02.pdf',
  pgp: 'https://iimidr.ac.in/programmes/academic-programmes/post-graduate-programme-in-management-pgp/'
};
const S = {
  rel: 'https://www.isb.edu/news/press-releases/mohali-isb-graduates-25th-pgp-cohort-in-its-silver-jubilee-year',
  fee: 'https://www.isb.edu/programmes/post-graduate-programmes/pgp-in-management/fees-and-scholarships',
  pgp: 'https://www.isb.edu/programmes/post-graduate-programmes/pgp-in-management',
  yl: 'https://www.isb.edu/programmes/post-graduate-programmes/pgp-yl',
  co25: 'https://placements.isb.edu/ssms/api/files/45e1daa4-a5c8-4a05-81d1-b8d9b4f7e8fb_Placement%20Report%20Co2025.pdf'
};
const l = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;

const COLLEGES = [
{
  slug: 'iim-bangalore', name: 'IIM Bangalore', full: 'Indian Institute of Management Bangalore', published, official: [B.pgp],
  title: 'IIM Bangalore Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Bangalore PGP fee of ₹26 lakh (2026–28), median pay ₹34.75 lakh for 2024–26, CAT rules for the 2027–29 batch and loan maths, with sources.',
  h1: 'IIM Bangalore review: fees, placements and CAT cutoff',
  lead: 'What the two-year MBA (PGP) costs, what its students earned and how the shortlist for 2027 works.',
  facts: [['Fee, 2026–28', '₹26 lakh'], ['Median pay, 2024–26', '₹34.75 lakh'], nirfFact(2), ['Set up', '1973, Bengaluru']],
  verdict: 'IIM Bangalore is ranked second in NIRF 2025 and its 2024–26 median pay was ₹34.75 lakh. It suits you if you want consulting, technology or finance and can get a very high CAT score.',
  feeIntro: `The institute's ${l(B.fee, 'fee page')} gives these figures for Indian students joining the 2026–28 batch. The fee for 2027–29 was not on it yet.`,
  feeBar: 'Fee for two years', feeNum: 26,
  fees: [['Programme fee, two years (tuition, library, internet, course material, hostel room, insurance)', '₹26,00,000'], ['Caution deposit, refundable', '₹30,000'], ['Mess advance, each of 6 terms', '₹30,000'], ['Taxes', 'extra']],
  feeNote: 'Students whose family income is below ₹8 lakh a year can apply for need-based aid that covers 20% to 100%.',
  placeIntro: `These are final placements of the PGP and business analytics batch of 2024–26, from the ${l(B.rep, 'placement report')} and the ${l(B.rel, 'institute announcement')}.`,
  placements: [['Students', '605'], ['Sat for placements', '596'], ['Offers', '664'], ['Recruiting firms', '177'], ['Median pay a year', '₹34.75 lakh'], ['Average pay a year', '₹35.35 lakh']],
  median: 34.75, average: 35.35, chartSub: 'PGP fee 2026–28; pay of the 2024–26 batch',
  caption: 'The fee is for the 2026–28 batch and the pay is from 2024–26, so your own numbers will differ.',
  sectors: { title: 'Where the offers came from, 2024–26', rows: [['Consulting', '45%'], ['IT, analytics and product management', '14%'], ['Finance, banking and investments', '11%'], ['E-commerce, payments, telecom and logistics', '10%'], ['Manufacturing, construction, energy and infrastructure', '6%'], ['FMCG and retail', '6%'], ['Conglomerates', '5%'], ['Healthcare and education', '3%']] },
  cutLabel: 'CAT cutoff', cutHead: 'IIM Bangalore CAT cutoff and selection',
  admission: [
    `For the 2027–29 batch, the ${l(B.adm, 'admission process')} asks for a raw score above zero in every section of CAT 2026. It also prints the minimum percentiles used for the previous batch (CAT 2025). Treat them as a floor, not as a safe score.`,
    { head: ['General category, previous batch', 'Minimum percentile'], rows: [['Overall', '85'], ['Verbal ability and reading', '80'], ['Data interpretation and logical reasoning', '75'], ['Quantitative ability', '75']] },
    'Calls go out on a composite score, so the marks you actually need are usually much higher. CAT is only a part of it:',
    { head: ['Part of the score', 'To get a call', 'Final selection'], rows: [['CAT', '55', '25'], ['Interview', '–', '40'], ['Writing test', '–', '10'], ['Class 10', '10', '5'], ['Class 12', '10', '5'], ['Degree', '10', '5'], ['Work experience or professional course', '10', '10'], ['Gender diversity', '5', '–']] }
  ],
  pros: ['Second in the NIRF 2025 management ranking.', 'Large recruiter pool: 177 firms for 596 students in 2024–26.', 'EQUIS accreditation from EFMD.'],
  cons: ['School and degree marks count, not only CAT.', 'The fee does not include taxes or mess charges.', 'Nearly half the offers were in consulting. Check the share of the field you want.'],
  faq: [
    ['What is the IIM Bangalore fee for the MBA?', '₹26,00,000 for the two years of the 2026–28 batch, plus a ₹30,000 refundable deposit, a mess advance of ₹30,000 each term and taxes.'],
    ['What is the average and median package at IIM Bangalore?', 'For the 2024–26 batch the average was ₹35.35 lakh and the median ₹34.75 lakh a year.'],
    ['Is 99 percentile needed for IIM Bangalore?', 'There is no official figure of 99. The printed floor for the previous batch was 85 overall for General candidates, but calls depend on a composite score and are far more competitive than the floor.']
  ],
  sources: [[B.adm, 'IIMB PGP admission process 2027–29'], [B.fee, 'IIMB fees and financial aid'], [B.rep, 'IIMB placement report 2026'], [B.rel, 'IIMB final placements announcement, 2024–26'], [B.pgp, 'IIMB PGP page']]
},
{
  slug: 'iim-calcutta', name: 'IIM Calcutta', full: 'Indian Institute of Management Calcutta', published, official: ['https://www.iimcal.ac.in/programs/MBA'],
  title: 'IIM Calcutta Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Calcutta MBA fee near ₹27 lakh, reported 2024–26 median pay ₹35 lakh and the official CAT 2026 minimum percentiles for every category.',
  h1: 'IIM Calcutta review: fees, placements and CAT cutoff',
  lead: 'The two-year MBA at Joka, Kolkata: its cost, reported pay and the official shortlist rules for 2027.',
  facts: [['Fee (reported)', '₹27 lakh'], ['Median pay, 2024–26 (reported)', '₹35 lakh'], nirfFact(7), ['Set up', '1961, Kolkata']],
  verdict: 'IIM Calcutta was the first IIM and is a strong choice for consulting and finance. NIRF 2025 places it seventh. Its official CAT floor is 85 overall, but calls need far more.',
  feeIntro: `We found no public fee circular for 2026–28 or 2027–29. The latest schedule reported, for 2024–26, is below (${l(C.fee, 'IIMHQ')}). Confirm it on your offer letter.`,
  feeBar: 'Fee for two years', feeNum: 27,
  fees: [['Programme fee, two years, six terms (2024–26)', '₹27,00,000'], ['Caution deposit, refundable', '₹20,000']],
  feeNote: 'You may see ₹33.5 lakh quoted. That is the fee of the one-year executive MBA (MBAEx), not of this course.',
  placeIntro: `Final placements of the 2024–26 MBA batch, as reported by ${l(C.place, 'Career Launcher')} from the institute's report.`,
  placements: [['Students', '458'], ['Offers', '542'], ['Recruiting firms', '202'], ['Median pay a year', '₹35 lakh'], ['Average pay a year', '₹36 lakh'], ['Highest domestic offer', '₹1.45 crore'], ['Highest international offer', '₹1.10 crore'], ['Consulting share', '206 offers, 38%']],
  median: 35, average: 36, chartSub: 'Reported figures: fee and pay of 2024–26',
  caption: 'Both figures come from third-party reports of the 2024–26 batch.',
  cutLabel: 'CAT cutoff', cutHead: 'IIM Calcutta CAT cutoff and selection',
  admission: [
    `These are the official Stage I minimums for the 2027–29 batch, from the ${l(C.adm, 'admission procedure')}. You must clear the overall figure and every section.`,
    { head: ['Category', 'Overall', 'VARC', 'DILR', 'QA'], rows: [['General', '85', '80', '80', '75'], ['EWS, NC-OBC', '75', '70', '65', '65'], ['SC', '70', '65', '60', '60'], ['ST', '65', '55', '55', '55'], ['PwD', '55', '45', '45', '45']] },
    'The institute says the real cutoffs may be much higher, because the number of interview places decides them. The shortlist is out of 85 points: CAT 56, Class 10 10, Class 12 15, gender diversity 4.',
    { head: ['Final selection, out of 100', 'Points'], rows: [['Interview', '48'], ['CAT', '30'], ['Writing test', '8'], ['Work experience', '8'], ['Academic diversity', '6']] }
  ],
  pros: ['Holds AACSB, AMBA and EQUIS, the first in India to get all three (2016).', 'Member of the CEMS alliance of business schools.', 'Consulting took 38% of offers in 2024–26.'],
  cons: ['Class 12 marks weigh heavily in the shortlist.', 'No current fee circular was found online.', 'Pay figures here are from third-party reports.'],
  faq: [
    ['What is the IIM Calcutta MBA fee?', 'About ₹27 lakh for two years plus a ₹20,000 refundable deposit, as reported for 2024–26. The fee for later batches was not found online.'],
    ['What is the CAT cutoff for IIM Calcutta?', 'For the 2027–29 batch the official minimum for General candidates is 85 overall, 80 in VARC and DILR and 75 in QA. Actual calls need much more.'],
    ['What is the median package at IIM Calcutta?', 'Reports of the 2024–26 batch give a median of ₹35 lakh and an average of ₹36 lakh a year.']
  ],
  sources: [[C.adm, 'IIM Calcutta MBA admission procedure, domestic candidates'], [C.dir, 'IIM Calcutta director’s message (accreditation)'], [C.place, 'Career Launcher: IIM Calcutta placements 2024–26'], [C.fee, 'IIMHQ: IIM Calcutta fees']]
},
{
  slug: 'iim-lucknow', name: 'IIM Lucknow', full: 'Indian Institute of Management Lucknow', published, official: [L.pgp],
  title: 'IIM Lucknow Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Lucknow fee of ₹20.75 lakh for 2026–28, median pay ₹32.9 lakh and average ₹33.2 lakh for 2024–26, and the CAT minimum for 2027 admission.',
  h1: 'IIM Lucknow review: fees, placements and CAT cutoff',
  lead: 'A lower fee than the three oldest IIMs and pay close to theirs. The figures, with their sources.',
  facts: [['Fee, 2026–28', '₹20.75 lakh'], ['Median pay, 2024–26', '₹32.9 lakh'], nirfFact(5), ['Set up', '1984, Lucknow']],
  verdict: 'On fee against median pay, IIM Lucknow does best among the seven schools in our table below: ₹20.75 lakh against a median of ₹32.9 lakh. Mess charges come extra.',
  feeIntro: `From the official ${l(L.fee, 'fee structure for 2026–28')}.`,
  feeBar: 'Fee for two years', feeNum: 20.75,
  fees: [['Tuition', '₹12,60,000'], ['Infrastructure fee', '₹6,90,000'], ['Admission fee', '₹1,00,000'], ['Total in the schedule, with ₹20,000 refundable deposits and ₹5,000 alumni fee', '₹20,75,000'], ['First year / second year', '₹10.95 lakh / ₹9.80 lakh'], ['Mess', 'extra, as used']],
  placeIntro: `Final placements of the PGP and agri-business (ABM) batch of 2024–26, from the ${l(L.rep, 'official report')}.`,
  placements: [['Students', '559'], ['Offers', 'more than 580'], ['Median pay a year', '₹32.9 lakh'], ['Average pay a year', '₹33.2 lakh'], ['Highest domestic offer', '₹1 crore'], ['Highest international offer', '₹65 lakh'], ['Median, batch before (2023–25)', '₹31.0 lakh']],
  median: 32.9, average: 33.2, chartSub: 'Fee 2026–28; pay of the 2024–26 batch',
  caption: 'The fee is for the 2026–28 batch and the pay is from 2024–26. Mess charges are not in the fee.',
  cutLabel: 'CAT cutoff', cutHead: 'IIM Lucknow CAT cutoff and selection',
  admission: [
    `For the 2027–29 batch the minimum for General candidates is reported as below (${l(L.news, 'Shiksha')}, on the ${l(L.adm, 'admission policy')}).`,
    { head: ['General category, CAT 2026', 'Minimum percentile'], rows: [['MBA: overall', '90'], ['MBA: each section', '85'], ['MBA-ABM: overall', '85'], ['MBA-ABM: each section', '80']] },
    'This only makes you eligible for the next stage. Calls and final places are decided on wider scores, so aim well above the minimum. Reserved categories have lower minimums; read them in the policy itself.'
  ],
  pros: ['Lowest fee among the schools in the table below.', 'Median pay rose from ₹31.0 lakh to ₹32.9 lakh in a year.', 'Fifth in the NIRF 2025 management ranking.'],
  cons: ['A high sectional floor: one weak section can end your chance.', 'Mess charges are on top of the fee.'],
  faq: [
    ['What is the IIM Lucknow fee for 2026–28?', '₹20,75,000 for the two years, including ₹20,000 of refundable deposits. Mess charges are extra.'],
    ['What is the average package at IIM Lucknow?', 'For the 2024–26 batch the average was ₹33.2 lakh and the median ₹32.9 lakh a year.'],
    ['What is the CAT cutoff for IIM Lucknow?', 'The reported minimum for General candidates for 2027–29 is 90 overall and 85 in each section. It is an eligibility floor, not a promise of a call.']
  ],
  sources: [[L.fee, 'IIM Lucknow fee structure 2026–28'], [L.rep, 'IIM Lucknow final placement report 2024–26'], [L.adm, 'IIM Lucknow admission policy 2027–29'], [L.news, 'Shiksha: IIM Lucknow 2027–29 policy'], [L.pgp, 'IIM Lucknow MBA page']]
},
{
  slug: 'iim-kozhikode', name: 'IIM Kozhikode', full: 'Indian Institute of Management Kozhikode', published: '2026-11-10', official: [K.fee],
  title: 'IIM Kozhikode Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Kozhikode PGP fee of ₹23.5 lakh plus deposits, median pay ₹27.5 lakh in the 2025 report and the CAT 2026 minimum percentile, with sources.',
  h1: 'IIM Kozhikode review: fees, placements and CAT cutoff',
  lead: 'Cost, the newest published placement report and what the CAT minimum means.',
  facts: [['Fee, 2026–28 (reported)', '₹23.5 lakh'], ['Median pay, 2025 report', '₹27.5 lakh'], nirfFact(3), ['Set up', '1996, Kozhikode']],
  verdict: 'IIM Kozhikode is third in NIRF 2025, above several older IIMs. Its newest published median pay, ₹27.5 lakh, is for the batch that left in 2025, so compare it with care.',
  feeIntro: `For 2026–28, as reported by ${l(K.feeRep, 'IIMHQ')} from the institute's schedule. The official file is on the ${l(K.fee, 'fee payment page')}.`,
  feeBar: 'Fee for two years', feeNum: 23.5,
  fees: [['Programme fee, two years (₹11.75 lakh a year)', '₹23,50,000'], ['Caution deposit, refundable', '₹25,000'], ['Welfare fund', '₹2,000'], ['Mess and activities deposit, each of 6 terms', '₹40,000']],
  feeNote: 'With the deposits and the fund this comes to about ₹26.17 lakh to arrange.',
  placeIntro: `The ${l(K.rep, 'Final Placements Report 2025')} covers the PGP, finance and LSM courses. We found no newer report for these courses.`,
  placements: [['Students', '561'], ['Recruiting firms', '169'], ['Median pay a year', '₹27.50 lakh'], ['Average pay a year', '₹28.18 lakh'], ['Highest offer (finance)', '₹81 lakh'], ['Average in consulting', '₹33.13 lakh'], ['Average in operations', '₹28.33 lakh']],
  median: 27.5, average: 28.18, chartSub: 'Fee 2026–28; pay from the 2025 report',
  caption: 'The pay is from the 2025 report, one batch older than most other IIM figures here.',
  cutLabel: 'CAT cutoff', cutHead: 'IIM Kozhikode CAT cutoff and selection',
  admission: [
    `For the 2027–29 batch the General minimum is reported as below (${l(K.cut2, 'Shiksha')}).`,
    { head: ['General category, CAT 2026', 'Minimum percentile'], rows: [['Overall', '85'], ['Each section', '75']] },
    `Reports also say the selection has changed for 2027: the written test is gone and work experience counts for more (${l(K.cut, 'Careers360')}). They differ on the exact weights, so read the institute's own policy before you plan around them.`
  ],
  pros: ['Third in the NIRF 2025 management ranking.', '169 firms recruited in the 2025 cycle.'],
  cons: ['Newest placement figures are older than at other IIMs.', 'Deposits add about ₹2.7 lakh to what you must arrange.'],
  faq: [
    ['What is the IIM Kozhikode fee?', 'The reported programme fee for 2026–28 is ₹23,50,000, with deposits and a welfare fund on top.'],
    ['What is the average package at IIM Kozhikode?', 'The 2025 placement report gives an average of ₹28.18 lakh and a median of ₹27.50 lakh a year.'],
    ['What is the CAT cutoff for IIM Kozhikode?', 'The reported General minimum for 2027–29 is 85 overall and 75 in each section. Calls usually need much more.']
  ],
  sources: [[K.rep, 'IIM Kozhikode Final Placements Report 2025'], [K.fee, 'IIM Kozhikode fee payment page'], [K.feeRep, 'IIMHQ: IIM Kozhikode fees'], [K.cut2, 'Shiksha: IIM Kozhikode 2027–29 criteria'], [K.cut, 'Careers360: changes in IIM Kozhikode selection']]
},
{
  slug: 'iim-indore', name: 'IIM Indore', full: 'Indian Institute of Management Indore', published: '2026-11-10', official: [I.pgp],
  title: 'IIM Indore Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Indore PGP fee of ₹25.16 lakh for 2026–28, median pay ₹25 lakh and average ₹27.27 lakh for 2024–26, and the CAT minimum for 2027 admission.',
  h1: 'IIM Indore review: fees, placements and CAT cutoff',
  lead: 'The fee is higher than many students expect. Here is what it buys and what the last batch earned.',
  facts: [['Fee, 2026–28', '₹25.16 lakh'], ['Median pay, 2024–26', '₹25 lakh'], nirfFact(8), ['Set up', '1996, Indore']],
  verdict: 'IIM Indore holds all three global accreditations and is eighth in NIRF 2025. But its fee is not low: ₹25.16 lakh against a 2024–26 median of ₹25 lakh. Compare with IIM Lucknow before you choose.',
  feeIntro: `From the official ${l(I.fee, 'fee structure')} for Indian students, 2026–28.`,
  feeBar: 'Fee for two years', feeNum: 25.16,
  fees: [['Course fee (₹12 lakh a year)', '₹24,00,000'], ['Alumni fee, with GST', '₹11,800'], ['Caution deposit, refundable', '₹50,000'], ['Mess deposit', '₹54,000'], ['Grand total in the schedule', '₹25,15,800'], ['First year / second year', '₹13,04,000 / ₹12,11,800']],
  placeIntro: `The ${l(I.rep, 'Final Placement Report 2026')} counts the two-year PGP and the five-year IPM together. It gives no separate IPM figure.`,
  placements: [['Median pay a year', '₹25 lakh'], ['Average pay a year', '₹27.27 lakh'], ['Highest offer', 'about ₹82.5 lakh'], ['Average, the year before (2025)', '₹29.57 lakh'], ['Median, the year before (2025)', '₹27 lakh']],
  median: 25, average: 27.27, chartSub: 'Fee 2026–28; pay of 2024–26 (PGP and IPM)',
  caption: 'Pay is for PGP and IPM students together, so it is not a PGP-only figure.',
  placeNote: 'Both the average and the median were lower in 2026 than in 2025.',
  cutLabel: 'CAT cutoff', cutHead: 'IIM Indore CAT cutoff and selection',
  admission: [
    `For the 2027–29 batch the General minimum is reported as below (${l(I.news, 'Shiksha')}, on the ${l(I.adm, 'admission procedure')}).`,
    { head: ['General category, CAT 2026', 'Minimum percentile'], rows: [['Overall', '90'], ['Each section', '80']] },
    'The shortlist and the final list use composite scores that include more than CAT, so clearing the minimum does not give you a call.'
  ],
  pros: ['AACSB, AMBA and EQUIS accreditation.', 'A 193-acre campus at Rau, Indore.', 'Eighth in the NIRF 2025 management ranking.'],
  cons: ['Fee close to IIM Ahmedabad and IIM Calcutta, with lower pay.', 'Average and median pay fell in the latest report.'],
  faq: [
    ['What is the IIM Indore fee for PGP?', '₹25,15,800 in the 2026–28 schedule for Indian students, including refundable and mess deposits.'],
    ['What is the average package at IIM Indore?', 'For 2024–26 (PGP and IPM together) the average was ₹27.27 lakh and the median ₹25 lakh a year.'],
    ['What is the CAT cutoff for IIM Indore?', 'The reported General minimum for 2027–29 is 90 overall and 80 in each section.']
  ],
  sources: [[I.fee, 'IIM Indore PGP fee structure'], [I.rep, 'IIM Indore Final Placement Report 2026'], [I.adm, 'IIM Indore admission procedure 2027–29'], [I.news, 'Shiksha: IIM Indore 2027–29 criteria'], [I.hist, 'IIM Indore chronicle (accreditation)'], [I.camp, 'IIM Indore tender document (campus area)']]
},
{
  slug: 'isb-hyderabad', name: 'ISB Hyderabad', full: 'Indian School of Business', published: '2026-11-10', official: [S.pgp],
  title: 'ISB Hyderabad PGP: Fees, Placements and Eligibility (2027)',
  desc: 'ISB PGP fee of ₹34.48 lakh plus GST for 2027–28, average pay ₹37.29 lakh for the class of 2026, GMAT or GRE rules and PGP YL for freshers.',
  h1: 'ISB review: PGP fees, placements and who can apply',
  lead: 'A one-year programme at Hyderabad and Mohali for people who already have work experience.',
  facts: [['Fee, 2027–28', '₹34.48 lakh + GST'], ['Average pay, class of 2026', '₹37.29 lakh'], ['Length', 'One year'], ['Work experience', '24 months or more']],
  verdict: 'ISB fits you if you have at least two years of work and want to lose only one year of salary. Freshers cannot join this programme; look at ISB’s PGP YL instead.',
  feeIntro: `The ${l(S.fee, 'ISB fee page')} lists the 2027–28 fee for shared accommodation, paid in one instalment.`,
  feeBar: 'Fee with GST, one year', feeNum: 40.69,
  fees: [['Programme fee (admission, commitment and tuition), shared room', '₹34,48,000'], ['GST at 18% (our calculation)', '₹6,20,640'], ['Fee with GST (our calculation)', '₹40,68,640'], ['Security deposit, refundable', '₹20,000']],
  feeNote: 'Living costs beyond the room are yours. ISB offers scholarships, including some that waive part or all of the tuition fee, and it lists an Indian Bank loan of up to ₹40 lakh without collateral.',
  placeIntro: `From ISB's ${l(S.rel, 'announcement for the PGP class of 2026')}. It gives no median.`,
  placements: [['Students (Hyderabad and Mohali)', '808'], ['Job offers', '1,117'], ['International offers', '30'], ['Average pay a year', '₹37.29 lakh'], ['Highest offer', '₹1.56 crore'], ['Leading fields', 'Consulting, technology, banking and finance']],
  median: null, average: 37.29, chartSub: 'Fee 2027–28 with 18% GST; pay of the class of 2026',
  caption: 'ISB published no median, and an average can be pulled up by a few very high offers.',
  placeNote: 'These people had work experience before they joined, so do not compare the pay straight with a fresher’s MBA.',
  cutLabel: 'Eligibility', cutHead: 'ISB eligibility: GMAT or GRE, not CAT',
  admission: [
    `The one-year ${l(S.pgp, 'PGP')} needs a bachelor’s degree and at least 24 months of full-time work. It takes GMAT or GRE scores from a test centre. CAT is not accepted for it.`,
    { head: ['Programme', 'For whom', 'Tests'], rows: [['PGP (one year)', '24 months of work or more', 'GMAT, GRE'], [l(S.yl, 'PGP YL') + ' (20 months)', 'Up to 24 months of work, freshers too', 'CAT, GMAT, GRE']] },
    `There is no published cutoff score. For the class of 2025 the ${l(S.co25, 'placement report')} gives an average GMAT of 719 and an average age of 27. Essays, work record and the interview count too.`
  ],
  pros: ['One year instead of two.', 'AACSB, AMBA and EQUIS accreditation.', 'ISB reports rank 12 in the FT Global MBA ranking 2026.'],
  cons: ['The highest fee in our comparison.', 'No NIRF management rank, as ISB awards a certificate, not a statutory MBA degree.', 'No median pay in the announcement.'],
  faq: [
    ['What is the ISB PGP fee?', '₹34,48,000 plus GST for 2027–28 with shared accommodation, about ₹40.7 lakh with 18% GST.'],
    ['Can I join ISB with CAT?', 'Not the one-year PGP, which takes GMAT or GRE. The PGP YL programme accepts CAT.'],
    ['Can a fresher apply to ISB?', 'Not to the one-year PGP. PGP YL is for people with up to 24 months of work, including freshers.']
  ],
  sources: [[S.fee, 'ISB PGP fees and scholarships'], [S.pgp, 'ISB PGP programme page'], [S.yl, 'ISB PGP YL'], [S.rel, 'ISB announcement, PGP class of 2026'], [S.co25, 'ISB placement report, class of 2025']]
}
];
module.exports = { CHECKED: '31 December 2026', ISO: '2026-12-31', COLLEGES, COMPARE };
