/* Figures for the MBA reviews built by scripts/build-mba-reviews.js. Every figure needs a source in `sources`.
 * Money in `feeNum`, `median`, `average` is in ₹ lakh. Checked 31 December 2026. */
'use strict';
const nirfFact = r => ['NIRF 2025, management', '#' + r];
const published = '2026-03-13';

const COMPARE = [
  ['iim-ahmedabad', 'IIM Ahmedabad', '27.50*', '37.0*', '36.98*'],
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
  pol: 'https://iimk.ac.in/uploads/programsmenu/PGP%20Admissions%20Policy%2027-29%20(1)_20261208042925.pdf',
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

const PCOMPARE = [
  ['spjimr-mumbai', 'SPJIMR', '24.86', '34.00', '34.96'],
  ['sibm-pune', 'SIBM Pune', '26.20*', '27.00', '28.18'],
  ['nmims-mumbai', 'NMIMS Mumbai', '27.00', 'not published', '24.60*'],
  ['jbims-mumbai', 'JBIMS', '8.69†', '26.15*', '26.67*']
];
const PNOTE = '* Fee per year or per instalment doubled or added up by us, or pay reported by a third-party site: see each review. † JBIMS is the reported first-year fee doubled. SPJIMR pay is for 2025–27 (Class of 2027); the others are for 2024–26.';

const P = {
  fee: 'https://www.spjimr.org/course/post-graduate-diploma-in-management-pgdm/fees-scholarships/',
  elig: 'https://www.spjimr.org/wp-content/uploads/2026/09/eligibility-domestic-pgdm-27-29.pdf',
  adm: 'https://www.spjimr.org/course/post-graduate-diploma-in-management-pgdm/admissions/',
  rel: 'https://www.spjimr.org/newsroom/press-release/spjimr-pgdm-and-pgdm-bm-class-of-2027-achieve-100-final-placements/'
};
const J = {
  adm: 'https://www.jbims.edu/uploads/announcement/Revised_Admission_of_MMS_Three_Year_Degree_Programme_Admisson_Brochure_2026-271.pdf',
  home: 'https://jbims.edu/',
  fee: 'https://cracku.in/jbims-mba-fees-2027/',
  rep: 'https://placement.report/jbims-mumbai/pgp/2026/',
  cut: 'https://www.careers360.com/mba/articles/jbims-cet-cutoff',
  cet: 'https://cetcell.mahacet.org/',
  dates: 'https://www.shiksha.com/news/mba-mah-mba-cet-2027-exam-dates-out-to-be-held-in-january-and-april-blogId-246752'
};
const Y = {
  fee: 'https://sibm.edu/mobile/assets/mobile/pdf/mbafee2026-28.pdf',
  rep: 'https://sibm.edu/mobile/assets/pdf/CRPReport2025.pdf',
  snap: 'https://www.snaptest.org/blogs/welcome-to-a-brighter-future-sibm-pune',
  cut: 'https://bschool.careers360.com/articles/sibm-pune-snap-2025-cutoff-percentile-category-wise-admission-2026-28'
};
const N = {
  hand: 'https://nmat.nmims.edu/docs/Handout-Admission-NMAT-2026-Final.pdf',
  hand2: 'https://nmat.nmims.edu/docs/Handout_Admission_NMAT_2026_compressed.pdf',
  rep: 'https://campusutra.com/nmims-mumbai-mba-placements-2026-highest-package-average-ctc-report/'
};

const COLLEGES = [
{
  slug: 'iim-bangalore', name: 'IIM Bangalore', full: 'Indian Institute of Management Bangalore', published, official: [B.pgp],
  title: 'IIM Bangalore Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Bangalore PGP fee of ₹26 lakh (2026–28), median pay ₹34.75 lakh for 2024–26, CAT rules for the 2027–29 batch and loan maths, with sources.',
  h1: 'IIM Bangalore review: fees, placements and CAT cutoff',
  lead: 'What the two-year MBA (PGP) costs, what its students earned and how the shortlist for 2027 works.',
  facts: [['Fee, 2026–28', '₹26 lakh'], ['Median pay, 2024–26', '₹34.75 lakh'], nirfFact(2), ['Set up', '1973']],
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
  slug: 'iim-calcutta', checked: ['2 January 2027', '2027-01-02'], name: 'IIM Calcutta', full: 'Indian Institute of Management Calcutta', published, official: ['https://www.iimcal.ac.in/programs/MBA'],
  title: 'IIM Calcutta Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Calcutta MBA fee near ₹27 lakh, reported 2024–26 median pay ₹35 lakh and the official CAT 2026 minimum percentiles for every category.',
  h1: 'IIM Calcutta review: fees, placements and CAT cutoff',
  lead: 'The two-year MBA at Joka, Kolkata: its cost, reported pay and the official shortlist rules for 2027.',
  facts: [['Fee (reported)', '₹27 lakh'], ['Median pay, 2024–26 (reported)', '₹35 lakh'], nirfFact(7), ['Set up', '1961']],
  verdict: 'IIM Calcutta was the first IIM and is a strong choice for consulting and finance. NIRF 2025 places it seventh. Its official CAT floor is 85 overall, but calls need far more.',
  feeIntro: `We found no public fee circular for 2026–28 or 2027–29 (checked 2 January 2027). The latest schedule reported, for 2024–26, is below (${l(C.fee, 'IIMHQ')}). Confirm it on your offer letter.`,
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
  sources: [['https://news.careers360.com/iim-calcutta-placements-2026-100-pc-highest-salary-package-rs-145-lpa-averag-consulting-finance-sector-report', 'Careers360: IIM Calcutta placements 2026'], [C.adm, 'IIM Calcutta MBA admission procedure, domestic candidates'], [C.dir, 'IIM Calcutta director’s message (accreditation)'], [C.place, 'Career Launcher: IIM Calcutta placements 2024–26'], [C.fee, 'IIMHQ: IIM Calcutta fees']]
},
{
  slug: 'iim-lucknow', name: 'IIM Lucknow', full: 'Indian Institute of Management Lucknow', published, official: [L.pgp],
  title: 'IIM Lucknow Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Lucknow fee of ₹20.75 lakh for 2026–28, median pay ₹32.9 lakh and average ₹33.2 lakh for 2024–26, and the CAT minimum for 2027 admission.',
  h1: 'IIM Lucknow review: fees, placements and CAT cutoff',
  lead: 'A lower fee than the three oldest IIMs and pay close to theirs. The figures, with their sources.',
  facts: [['Fee, 2026–28', '₹20.75 lakh'], ['Median pay, 2024–26', '₹32.9 lakh'], nirfFact(5), ['Set up', '1984']],
  verdict: 'On fee against median pay, IIM Lucknow does best among the seven schools in our table below: ₹20.75 lakh against a median of ₹32.9 lakh. Mess charges come extra.',
  feeIntro: `From the official ${l(L.fee, 'fee structure for 2026–28')}. We found no 2027–29 fee (checked 2 January 2027).`,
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
  slug: 'iim-kozhikode', checked: ['2 January 2027', '2027-01-02'], name: 'IIM Kozhikode', full: 'Indian Institute of Management Kozhikode', published: '2026-11-10', official: [K.fee],
  title: 'IIM Kozhikode Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Kozhikode PGP fee of ₹23.5 lakh plus deposits, median pay ₹27.5 lakh in the 2025 report and the CAT 2026 minimum percentile, with sources.',
  h1: 'IIM Kozhikode review: fees, placements and CAT cutoff',
  lead: 'Cost, the newest published placement report and what the CAT minimum means.',
  facts: [['Fee, 2026–28 (reported)', '₹23.5 lakh'], ['Median pay, 2025 report', '₹27.5 lakh'], nirfFact(3), ['Set up', '1996']],
  verdict: 'IIM Kozhikode is third in NIRF 2025, above several older IIMs. Its newest published median pay, ₹27.5 lakh, is for the batch that left in 2025, so compare it with care.',
  feeIntro: `For 2026–28, as reported by ${l(K.feeRep, 'IIMHQ')} from the institute's schedule. The official file is on the ${l(K.fee, 'fee payment page')}.`,
  feeBar: 'Fee for two years', feeNum: 23.5,
  fees: [['Programme fee, two years (₹11.75 lakh a year)', '₹23,50,000'], ['Caution deposit, refundable', '₹25,000'], ['Welfare fund', '₹2,000'], ['Mess and activities deposit, each of 6 terms', '₹40,000']],
  feeNote: 'With the deposits and the fund this comes to about ₹26.17 lakh to arrange.',
  placeIntro: `The ${l(K.rep, 'Final Placements Report 2025')} covers the PGP, finance and LSM courses. That is the latest published report for these courses: we found none for 2026 (checked 2 January 2027).`,
  placements: [['Students', '561'], ['Recruiting firms', '169'], ['Median pay a year', '₹27.50 lakh'], ['Average pay a year', '₹28.18 lakh'], ['Highest offer (finance)', '₹81 lakh'], ['Average in consulting', '₹33.13 lakh'], ['Average in operations', '₹28.33 lakh']],
  median: 27.5, average: 28.18, chartSub: 'Fee 2026–28; pay from the 2025 report',
  caption: 'The pay is from the 2025 report, one batch older than most other IIM figures here.',
  cutLabel: 'CAT cutoff', cutHead: 'IIM Kozhikode CAT cutoff and selection',
  admission: [
    `For the 2027–29 batch, the institute's ${l(K.pol, 'admissions policy')} sets these General minimums.`,
    { head: ['General category, CAT 2026', 'Minimum percentile'], rows: [['Overall', '85'], ['Each section', '75']] },
    `Reports also say the selection has changed for 2027: the written test is gone and work experience counts for more (${l(K.cut, 'Careers360')}). They differ on the exact weights, so read the institute's own policy before you plan around them.`
  ],
  pros: ['Third in the NIRF 2025 management ranking.', '169 firms recruited in the 2025 cycle.'],
  cons: ['Newest placement figures are older than at other IIMs.', 'Deposits add about ₹2.7 lakh to what you must arrange.'],
  faq: [
    ['What is the IIM Kozhikode fee?', 'The reported programme fee for 2026–28 is ₹23,50,000, with deposits and a welfare fund on top.'],
    ['What is the average package at IIM Kozhikode?', 'The 2025 placement report gives an average of ₹28.18 lakh and a median of ₹27.50 lakh a year.'],
    ['What is the CAT cutoff for IIM Kozhikode?', 'The official General minimum for 2027–29 is 85 overall and 75 in each section. Calls usually need much more.']
  ],
  sources: [[K.pol, 'IIM Kozhikode PGP admissions policy 2027–29'], [K.rep, 'IIM Kozhikode Final Placements Report 2025'], [K.fee, 'IIM Kozhikode fee payment page'], [K.feeRep, 'IIMHQ: IIM Kozhikode fees'], [K.cut, 'Careers360: changes in IIM Kozhikode selection']]
},
{
  slug: 'iim-indore', name: 'IIM Indore', full: 'Indian Institute of Management Indore', published: '2026-11-10', official: [I.pgp],
  title: 'IIM Indore Fees, Placements and CAT Cutoff (2027 Admission)',
  desc: 'IIM Indore PGP fee of ₹25.16 lakh for 2026–28, median pay ₹25 lakh and average ₹27.27 lakh for 2024–26, and the CAT minimum for 2027 admission.',
  h1: 'IIM Indore review: fees, placements and CAT cutoff',
  lead: 'The fee is higher than many students expect. Here is what it buys and what the last batch earned.',
  facts: [['Fee, 2026–28', '₹25.16 lakh'], ['Median pay, 2024–26', '₹25 lakh'], nirfFact(8), ['Set up', '1996']],
  verdict: 'IIM Indore holds all three global accreditations and is eighth in NIRF 2025. But its fee is not low: ₹25.16 lakh against a 2024–26 median of ₹25 lakh. Compare with IIM Lucknow before you choose.',
  feeIntro: `From the official ${l(I.fee, 'fee structure')} for Indian students, 2026–28. We found no 2027–29 fee (checked 2 January 2027).`,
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
  slug: 'isb-hyderabad', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures published: fee for 2027–28 and pay of the class of 2026. Pay of the class of 2027 was not out on 2 January 2027.', name: 'ISB Hyderabad', full: 'Indian School of Business', published: '2026-11-10', official: [S.pgp],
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
    `There is no published cutoff score. For the class of 2025 the ${l(S.co25, 'placement report')} gives an average GMAT of 719 and an average age of 27. Essays, work record and the interview count too. We could not confirm these two averages for the class of 2026.`
  ],
  pros: ['One year instead of two.', 'AACSB, AMBA and EQUIS accreditation.', 'ISB reports rank 12 in the FT Global MBA ranking 2026.'],
  cons: ['The highest fee in our comparison.', 'No NIRF management rank, as ISB awards a certificate, not a statutory MBA degree.', 'No median pay in the announcement.'],
  faq: [
    ['What is the ISB PGP fee?', '₹34,48,000 plus GST for 2027–28 with shared accommodation, about ₹40.7 lakh with 18% GST.'],
    ['Can I join ISB with CAT?', 'Not the one-year PGP, which takes GMAT or GRE. The PGP YL programme accepts CAT.'],
    ['Can a fresher apply to ISB?', 'Not to the one-year PGP. PGP YL is for people with up to 24 months of work, including freshers.']
  ],
  sources: [[S.fee, 'ISB PGP fees and scholarships'], [S.pgp, 'ISB PGP programme page'], [S.yl, 'ISB PGP YL'], [S.rel, 'ISB announcement, PGP class of 2026'], [S.co25, 'ISB placement report, class of 2025']]
},
{
  slug: 'spjimr-mumbai', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures published: fee for 2027–29 and placements of the Class of 2027.', name: 'SPJIMR', full: 'S. P. Jain Institute of Management and Research', published: '2026-03-13', official: [P.adm], compare: PCOMPARE, compareNote: PNOTE,
  title: 'SPJIMR Fees, Placements and CAT Cutoff (PGDM 2027–29)',
  desc: 'SPJIMR Mumbai PGDM fee ₹24.86 lakh with hostel (2027–29), Class of 2027 median pay ₹34 lakh and the CAT or GMAT minimum of 85 percentile, with sources.',
  h1: 'SPJIMR Mumbai review: fees, placements and CAT cutoff',
  lead: 'What the two-year PGDM in Andheri, Mumbai costs, what the latest batch was offered and who can be shortlisted for 2027.',
  facts: [['Fee, 2027–29', '₹24.86 lakh'], ['Median pay, Class of 2027', '₹34 lakh'], nirfFact(20), ['Set up', '1981']],
  verdict: 'SPJIMR reported a median of ₹34 lakh for its Class of 2027 against a fee of ₹24.86 lakh that already includes basic hostel. The shortlist looks at your whole profile, so strong school and college marks and useful work matter along with CAT or GMAT.',
  feeIntro: `The institute's ${l(P.fee, 'fee page')} gives this for Indian participants of the 2027–29 batch. It calls the figure indicative, so it can be revised.`,
  feeBar: 'Fee for two years', feeNum: 24.86,
  fees: [['Programme fee, two years (tuition and basic hostel stay)', '₹24,86,000'], ['Food', 'extra'], ['Optional international exchange or Global Fast Track', 'extra']],
  feeNote: 'Keep money for food in Mumbai over and above this fee.',
  placeIntro: `Final placements of the PGDM and PGDM (Business Management) Class of 2027, from the ${l(P.rel, 'institute announcement of 16 December 2026')}.`,
  placements: [['Students placed', '357 (100%)'], ['Median pay a year', '₹34 lakh'], ['Average pay a year', '₹34.96 lakh'], ['Highest offer', '₹1.5 crore'], ['Median pay, Class of 2026', '₹32.85 lakh']],
  median: 34, average: 34.96, chartSub: 'PGDM fee 2027–29; pay offered to the Class of 2027',
  caption: 'The fee is for the batch joining in 2027 and the pay was offered to the batch finishing in 2027.',
  cutLabel: 'CAT cutoff', cutHead: 'SPJIMR CAT cutoff and selection (2027–29)',
  admission: [
    `The ${l(P.elig, 'eligibility sheet for 2027–29')} gives these minimums for Indian applicants. CAT or GMAT can be used. They only make you eligible; they do not promise a call.`,
    { head: ['CAT 2026 or GMAT', 'Minimum percentile'], rows: [['Overall', '85'], ['Each section', '75']] },
    `You also need a degree with at least 50% marks or the equivalent CGPA. Final-year students can apply, and work experience of up to five years is accepted but not required. Shortlisting looks at your academic record, work experience and other achievements (${l(P.adm, 'admissions page')}). Applications for 2027–29 closed on 27 November 2026.`
  ],
  pros: ['The published fee includes basic hostel stay.', 'You can be shortlisted on your profile, with test scores from 85 percentile.', 'Every one of 357 participants was placed, as reported by the institute.'],
  cons: ['The fee is indicative and food is extra.', 'The highest offer is one person’s offer; plan with the median or less.', 'The application window for 2027 is over; the next one is for 2028.'],
  faq: [
    ['What is the SPJIMR PGDM fee?', '₹24,86,000 for Indian participants of the 2027–29 batch, including tuition and basic hostel stay. Food is extra.'],
    ['What is the average package at SPJIMR?', 'For the Class of 2027 the institute reported an average of ₹34.96 lakh and a median of ₹34 lakh a year.'],
    ['Can I get into SPJIMR with 85 percentile?', '85 overall with 75 in each section is the stated minimum for CAT or GMAT. A call then depends on your profile.']
  ],
  sources: [[P.fee, 'SPJIMR PGDM fees and scholarships'], [P.elig, 'SPJIMR eligibility, PGDM 2027–29'], [P.adm, 'SPJIMR PGDM admissions'], [P.rel, 'SPJIMR final placements, Class of 2027']]
},
{
  slug: 'jbims-mumbai', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures we found: fee for 2026–27 and pay of the 2024–26 batch. A 2027–28 fee notice and 2025–27 placements were not out on 2 January 2027.', name: 'JBIMS Mumbai', full: 'Jamnalal Bajaj Institute of Management Studies', published: '2026-03-14', official: [J.home], compare: PCOMPARE, compareNote: PNOTE, noNirf: true,
  title: 'JBIMS Mumbai Fees, Placements and CET Cutoff (MMS)',
  desc: 'JBIMS MMS fee about ₹4.34 lakh a year for the Open category (2026–27), reported median pay ₹26.15 lakh for 2024–26 and the MAH MBA CET route, with sources.',
  h1: 'JBIMS Mumbai review: fees, placements and CET cutoff',
  lead: 'The University of Mumbai’s management institute at Churchgate: what its two-year MMS costs, what students earned and how seats are given.',
  facts: [['Fee a year, 2026–27 (reported)', '₹4.34 lakh'], ['Median pay, 2024–26 (reported)', '₹26.15 lakh'], ['Set up', '1965']],
  verdict: 'JBIMS costs far less than most well-known MBA colleges, but not the ₹2.5 lakh that old pages quote. The reported median for 2024–26 was ₹26.15 lakh. The cutoff is among the highest in the MAH MBA CET.',
  feeIntro: `For the Open category, sites quoting the 2026–27 admission notice give ₹4,34,289 for that academic year (${l(J.fee, 'Cracku')}). We could not open a two-year official figure, so the two-year amount below is our estimate. Confirm it on the ${l(J.home, 'institute site')}.`,
  feeBar: 'Two-year fee (our estimate)', feeNum: 8.69,
  fees: [['Fee for 2026–27, Open category (reported)', '₹4,34,289'], ['Two years, if the second year costs the same (our estimate)', 'about ₹8.69 lakh'], ['Reserved categories', 'lower, under state rules'], ['Rent and food in Mumbai', 'extra']],
  feeNote: 'JBIMS is not a fully residential college. Ask about hostel places before you accept a seat, and budget for rent.',
  placeIntro: `Final placements of the MMS batch of 2024–26, as reported by ${l(J.rep, 'placement.report')} from the institute’s report. We could not open the report itself.`,
  placements: [['Median pay a year', '₹26.15 lakh'], ['Average pay a year', '₹26.67 lakh'], ['Average of the top 10%', '₹38.25 lakh'], ['Highest offer', '₹80 lakh'], ['Average pay, 2023–25', '₹26.48 lakh']],
  median: 26.15, average: 26.67, chartSub: 'Reported fee of 2026–27 doubled; pay of the 2024–26 batch',
  caption: 'The fee is our two-year estimate from a reported first-year figure; the pay is a reported figure for 2024–26.',
  cutLabel: 'CET cutoff', cutHead: 'JBIMS cutoff and how seats are given',
  admission: [
    `Seats in the MMS are filled through the centralised rounds of the ${l(J.cet, 'Maharashtra State CET Cell')}. Most seats go to Maharashtra candidates on MAH MBA CET merit, and a small all-India share also considers scores such as CAT and CMAT. Read the current information brochure for the exact seat split before you apply.`,
    `For 2027 admission, the CET Cell’s tentative calendar of 16 November 2026 gives MAH MBA CET on 28 to 30 January 2027 and again on 1 to 3 April 2027, and the better score counts (${l(J.dates, 'as reported by Shiksha')}). Registration had not opened when we checked on 2 January 2027. Watch the ${l(J.cet, 'CET Cell site')}.`,
    `Third-party sites put the general-category MAH MBA CET cutoff at about 99.9 percentile or higher (${l(J.cut, 'Careers360')}). This is not an official figure and changes every year and round.`,
    `The institute also runs a three-year part-time MMS and other courses with their own admission notices (${l(J.adm, 'example, 2026–27')}). Do not mix their dates or fees with the full-time MMS.`
  ],
  pros: ['Much lower fee than most well-known private MBA colleges.', 'At Churchgate, close to many finance offices.', 'Reported median pay of ₹26.15 lakh for 2024–26.'],
  cons: ['The CET cutoff is extremely high.', 'Most seats are for Maharashtra candidates.', 'Living in south Mumbai is costly and hostel places are limited.'],
  faq: [
    ['What is the JBIMS MMS fee?', 'About ₹4,34,289 for 2026–27 for the Open category, as reported from the admission notice. Two years at the same rate would be about ₹8.69 lakh. Older figures of ₹2.5 lakh are out of date.'],
    ['What is the average package at JBIMS?', 'Reported figures for 2024–26 are an average of ₹26.67 lakh and a median of ₹26.15 lakh a year.'],
    ['Can students from outside Maharashtra join JBIMS?', 'Yes, through the smaller all-India share of seats. Check the current CET Cell brochure for the number of seats and accepted exams.']
  ],
  sources: [[J.home, 'JBIMS official site'], [J.cet, 'Maharashtra State CET Cell'], [J.dates, 'Shiksha: MAH MBA CET 2027 exam dates (third party)'], [J.adm, 'JBIMS MMS three-year (part-time) brochure, 2026–27'], [J.fee, 'Cracku: JBIMS fees (third party)'], [J.rep, 'placement.report: JBIMS 2024–26 (third party)'], [J.cut, 'Careers360: JBIMS CET cutoff (third party)']]
},
{
  slug: 'sibm-pune', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures we found: fee for 2026–28 and pay of the 2024–26 batch. The 2027–29 fee sheet and 2025–27 placements were not out on 2 January 2027.', name: 'SIBM Pune', full: 'Symbiosis Institute of Business Management Pune', published: '2026-05-16', official: [Y.fee], compare: PCOMPARE, compareNote: PNOTE,
  title: 'SIBM Pune Fees, Placements and SNAP Cutoff (MBA)',
  desc: 'SIBM Pune MBA academic fee about ₹26.2 lakh plus hostel and mess (2026–28), median pay ₹27 lakh for 2024–26 and the SNAP route, with sources.',
  h1: 'SIBM Pune review: fees, placements and SNAP cutoff',
  lead: 'The MBA at Symbiosis’ Lavale campus: its real cost with hostel, the latest official placement report and the SNAP route.',
  facts: [['Academic fee, 2026–28', '₹26.2 lakh'], ['Median pay, 2024–26', '₹27 lakh'], nirfFact(11), ['Set up', '1978']],
  verdict: 'SIBM Pune’s official report gives a median of ₹27 lakh for 2024–26. The academic fee is about ₹26.2 lakh before hostel and mess, so compare the full cost, not the tuition alone.',
  feeIntro: `The ${l(Y.fee, 'fee sheet for 2026–28')} shows ₹6,55,000 of academic fee in each of four instalments. The sheet also labels the row “per annum”, so confirm the total with the institute before you plan a loan.`,
  feeBar: 'Academic fee for two years', feeNum: 26.2,
  fees: [['Academic fee, four instalments of ₹6,55,000', '₹26,20,000'], ['Hostel, first year', '₹1,57,300'], ['Mess, each instalment in the first year', '₹59,800'], ['Deposits, refundable (institute and hostel)', '₹40,000'], ['Hostel and mess in later years', 'may rise up to 15% a year']],
  feeNote: 'With hostel and mess for two years the outlay is likely to be above ₹31 lakh. This is our estimate from the rows above.',
  placeIntro: `Final placements of the MBA batch of 2024–26, from the ${l(Y.rep, 'institute’s recruitment report (CRP 2025)')}, read through search.`,
  placements: [['Median pay a year', '₹27 lakh'], ['Average pay a year', '₹28.18 lakh'], ['Highest offer', '₹74.84 lakh'], ['Pre-placement offers', '132'], ['Recruiting firms', 'more than 110']],
  median: 27, average: 28.18, chartSub: 'Academic fee 2026–28; pay of the 2024–26 batch',
  caption: 'The fee shown leaves out hostel and mess. The pay is from 2024–26.',
  cutLabel: 'SNAP cutoff', cutHead: 'SIBM Pune SNAP cutoff and selection',
  admission: [
    `Admission is through ${l(Y.snap, 'SNAP')}, followed by a group exercise and a personal interview for those shortlisted.`,
    `We found no official percentile for this cycle. Third-party sites put the general-category shortlist around 98 to 99 percentile, based on SNAP 2025, the last full cycle (${l(Y.cut, 'Careers360')}). Old pages that say 96 percentile are likely too low.`,
    'SNAP 2026 was held in December 2026. Watch the institute and SNAP sites for the shortlist and interview dates.'
  ],
  pros: ['Official median pay of ₹27 lakh for 2024–26.', 'Residential campus at Lavale.', '132 pre-placement offers in 2024–26.'],
  cons: ['Hostel and mess add several lakh to the fee.', 'The shortlist percentile is very high.', 'Median pay is close to the academic fee for two years, so a loan takes real planning.'],
  faq: [
    ['What is the SIBM Pune MBA fee?', 'About ₹26.2 lakh of academic fee for 2026–28 in four instalments, plus hostel, mess and refundable deposits.'],
    ['What is the average package at SIBM Pune?', 'For 2024–26 the average was ₹28.18 lakh and the median ₹27 lakh a year.'],
    ['What SNAP percentile is needed for SIBM Pune?', 'There is no official figure that we found. Third-party estimates for the general category are about 98 to 99.']
  ],
  sources: [[Y.fee, 'SIBM Pune MBA fees, batch 2026–28'], [Y.rep, 'SIBM Pune CRP report 2025'], [Y.snap, 'SNAP: SIBM Pune'], [Y.cut, 'Careers360: SIBM Pune SNAP cutoff (third party)']]
},
{
  slug: 'nmims-mumbai', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures we found: fee for 2026–28 and pay of the 2024–26 batch. We found no 2027–29 fee and no 2025–27 placements on 2 January 2027.', name: 'NMIMS Mumbai', full: 'SVKM’s NMIMS School of Business Management, Mumbai', published: '2026-03-14', official: [N.hand], compare: PCOMPARE, compareNote: PNOTE,
  title: 'NMIMS Mumbai MBA Fees, Placements and NMAT Rule',
  desc: 'NMIMS Mumbai MBA fee ₹13.5 lakh a year (2026–28), reported average pay ₹24.6 lakh for 2024–26 and the rule that only your first NMAT attempt counts.',
  h1: 'NMIMS Mumbai review: fees, placements and NMAT rule',
  lead: 'The flagship MBA at Vile Parle: fee, reported pay and the one NMAT rule to know before you book a test date.',
  facts: [['Fee a year, 2026–28', '₹13.5 lakh'], ['Average pay, 2024–26 (reported)', '₹24.6 lakh'], nirfFact(24), ['Set up', '1981']],
  verdict: 'Only your first NMAT attempt counts for NMIMS, so do not sit it for practice. The fee is ₹13.5 lakh a year, about ₹27 lakh for two years, and the reported average pay for 2024–26 was ₹24.6 lakh.',
  feeIntro: `The ${l(N.hand, 'admission handout (NMAT 2026)')} gives the 2026–28 fee per year, for information only. It can change.`,
  feeBar: 'Fee for two years', feeNum: 27,
  fees: [['MBA, Mumbai, per year', '₹13,50,000'], ['Two years at the same rate (our sum)', '₹27,00,000'], ['MBA (HR), Mumbai, per year', '₹12,75,000'], ['Rent and food in Mumbai', 'extra']],
  feeNote: 'Older pages quote ₹24 lakh in total. Plan with the handout figure and check your own batch.',
  placeIntro: `Final placements of the MBA batch of 2024–26, as reported by ${l(N.rep, 'Campusutra')}. We did not find the institute’s own report, or an official median.`,
  placements: [['Average pay a year, MBA', '₹24.6 lakh'], ['Highest offer, MBA', '₹41.28 lakh'], ['Average pay a year, MBA (HR)', '₹19.08 lakh'], ['Recruiting firms', '190']],
  average: 24.6, chartSub: 'Fee 2026–28 (two years); reported pay of 2024–26',
  caption: 'The fee is from the admission handout; the average pay is a third-party report for 2024–26.',
  cutLabel: 'NMAT rule', cutHead: 'NMIMS NMAT rule and selection',
  admission: [
    `<strong>Only the score of your first NMAT attempt is considered</strong> (${l(N.hand2, 'admission handout, NMAT 2026')}). NMAT allows more than one attempt, but a later, better score does not replace the first one here.`,
    'Shortlisting looks at your section scores and total score. Shortlisted candidates then take a further round: a competency test, a personal interview or both.',
    'The handout does not give a fixed cutoff score. Figures on coaching sites differ widely, so we do not quote one.'
  ],
  pros: ['In Mumbai, with 190 recruiting firms reported for 2024–26.', 'Ranked 24th in NIRF 2025 management.', 'NMAT is a separate route from CAT.'],
  cons: ['Only the first NMAT attempt counts.', 'The fee is about ₹27 lakh before rent and food.', 'No official median pay was found.'],
  faq: [
    ['What is the NMIMS Mumbai MBA fee?', '₹13,50,000 a year for the 2026–28 batch according to the admission handout, about ₹27 lakh for two years.'],
    ['Can I retake NMAT for NMIMS Mumbai?', 'You may retake NMAT, but NMIMS considers only the score of your first attempt.'],
    ['What is the average package at NMIMS Mumbai?', 'A third-party report gives ₹24.6 lakh for the MBA batch of 2024–26 and ₹19.08 lakh for MBA (HR).']
  ],
  sources: [[N.hand, 'NMIMS admission handout, NMAT 2026 (fees)'], [N.hand2, 'NMIMS admission handout, NMAT 2026 (attempt rule)'], [N.rep, 'Campusutra: NMIMS Mumbai placements (third party)']]
}
];
const NCOMPARE = [
  ['iit-bombay-sjmsom', 'IIT Bombay SJMSOM', '15.56', '26.00', '28.16'],
  ['iim-ranchi', 'IIM Ranchi', '19.20', '18.00*', '19.26'],
  ['iim-udaipur', 'IIM Udaipur', '23.03', '18.02*', '18.77*'],
  ['imt-ghaziabad', 'IMT Ghaziabad', '23.00', '16.50', '17.64'],
  ['great-lakes-chennai', 'Great Lakes (PGDM)', '22.50', 'not found', '15.00'],
  ['tapmi-manipal', 'TAPMI', '21.56†', 'not found', '14.30']
];
const NNOTE = '* Reported by a third-party site from the institute’s report. † TAPMI is one year of the 2027–29 tuition fee doubled by us; IIM Udaipur’s is its 2027–29 fee and IMT’s its provisional 2027–29 fee; the other fees are for 2026–28. Fees do not all cover the same things: some include hostel and meals. Pay is for the latest batch each institute reports.';

const R = {
  faq: 'https://iimranchi.ac.in/media/2026/05/Admissions-Related-FAQs.pdf',
  place: 'https://iimranchi.ac.in/placements/',
  adm: 'https://iimranchi.ac.in/media/2026/04/Admission-Criteria-2026.pdf',
  third: 'https://cracku.in/iim-ranchi-average-package-2026/'
};
const U = {
  fee: 'https://mba.iimu.ac.in/mba-2027-29-batch-fee-structure-regular-and-international/',
  draft: 'https://placements.iimu.ac.in/wp-content/uploads/2026/10/IIM-Udaipur-MBA-Final-Placement-Audit-Report-2024-26_3rd-draft.pdf',
  third: 'https://placement.report/iim-udaipur/pgp/2026/',
  adm: 'https://mba.iimu.ac.in/admissions/'
};
const T = {
  fee: 'https://www.som.iitb.ac.in/tuition-and-fees/',
  place: 'https://www.som.iitb.ac.in/placement-reports/',
  rep: 'https://www.som.iitb.ac.in/wp-content/uploads/2016/07/Final-Placement-Report-2024-26.pdf',
  adm: 'https://www.som.iitb.ac.in/mba-admission-criteria/',
  apply: 'https://www.som.iitb.ac.in/master-of-business-administration-programme/'
};
const M = {
  fee: 'http://web.imt.edu/downloadfiles/admissions/fees/imtg-pgdm-fee2026.pdf',
  rep: 'https://www.imt.edu/news-events/imt-ghaziabad-placement-2026-average-ctc-%E2%82%B917-64-lpa-bfsi-leads-with-27-of-offers-download-final-report-pdf/',
  adm: 'https://www.imt.edu/admissions/pgdm/',
  fee27: 'https://www.imt.edu/news-events/imt-ghaziabad-indias-premier-professional-school-contributing-to-knowledge-economy-admissions-2027-open/'
};
const G = {
  fee: 'https://www.greatlakes.edu.in/chennai/pgdm/fees',
  rep: 'https://www.greatlakes.edu.in/chennai/pgdm/placement-report',
  adm: 'https://www.greatlakes.edu.in/chennai/pgdm/admissions',
  one: 'https://www.greatlakes.edu.in/chennai/pgpm/placement-report',
  oneFee: 'https://www.greatlakes.edu.in/chennai/pgpm/fees'
};
const A = {
  adm: 'https://www.tapmi.edu.in/admissions/',
  apply: 'https://admissions.tapmi.edu.in/mba/',
  core: 'https://www.tapmi.edu.in/programs/mba-core/'
};

COLLEGES.push(
{
  slug: 'iim-ranchi', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures we found: fee and selection rules for 2026–28, pay of the 2024–26 batch. We found no 2027–29 fee or criteria and no 2025–27 placements on 2 January 2027.', name: 'IIM Ranchi', full: 'Indian Institute of Management Ranchi', published: '2026-05-16', official: [R.place], compare: NCOMPARE, compareNote: NNOTE,
  title: 'IIM Ranchi MBA Fees, Placements and CAT Selection',
  desc: 'IIM Ranchi MBA fee ₹19.20 lakh (2026–28), average pay ₹19.26 lakh for 2024–26, reported median ₹18 lakh and how CAT, profile and interview are weighed.',
  h1: 'IIM Ranchi review: MBA fees, placements and CAT selection',
  lead: 'What the two-year MBA costs, what the 2024–26 batch earned and how the merit list is made.',
  facts: [['Fee, 2026–28', '₹19.20 lakh'], ['Average pay, 2024–26', '₹19.26 lakh'], ['Median pay (reported)', '₹18 lakh'], nirfFact(18)],
  verdict: 'IIM Ranchi was 18th in NIRF 2025 management. The 2024–26 MBA batch averaged ₹19.26 lakh against a fee of ₹19.20 lakh, so compare the monthly loan payment with a realistic salary before you accept.',
  feeIntro: `The institute’s ${l(R.faq, 'admissions FAQ for the 2026–28 batch')} gives a total of ₹19.20 lakh. We read it through search and could not open the line-by-line fee sheet, so check what it includes.`,
  feeBar: 'Total fee, 2026–28', feeNum: 19.2,
  fees: [['Total fee, 2026–28', '₹19.20 lakh'], ['Hostel, mess and other charges', 'check the fee sheet to see what is included']],
  feeNote: '',
  placeIntro: `Final placements of the batch that finished in 2026. The average and highest are on the institute’s ${l(R.place, 'placements page')}; the median is from a ${l(R.third, 'third-party summary')} of the report.`,
  placements: [['Average pay a year, MBA', '₹19.26 lakh'], ['Median pay a year, MBA (reported)', '₹18 lakh'], ['Highest offer, MBA', '₹52.50 lakh']],
  median: 18, average: 19.26, chartSub: 'Fee 2026–28; pay of the 2024–26 batch',
  caption: 'The fee and the average are from the institute; the median is reported by a third party.',
  cutLabel: 'CAT selection', cutHead: 'IIM Ranchi CAT selection',
  admission: [
    `The ${l(R.adm, 'admission criteria for the 2026–28 batch')} used CAT 2025, a personal interview and your profile. The final merit list gave 65% to CAT, 20% to profile and 15% to the interview.`,
    'You needed a score above zero in every CAT section. The published minimum percentiles only decide who may be considered; the real shortlist cutoffs can be much higher.',
    'These are last cycle’s rules. For the 2027–29 batch, read the new criteria on the institute site once you have your CAT 2026 result.'
  ],
  pros: ['18th in NIRF 2025 management.', 'Separate MBA, MBA-HRM and MBA Business Analytics programmes.', 'Highest MBA offer of ₹52.50 lakh in 2024–26.'],
  cons: ['The average pay is close to the total fee.', 'We could not open an official median for 2024–26.', 'The highest offer says little about what most students get.'],
  faq: [
    ['What is the IIM Ranchi MBA fee?', '₹19.20 lakh for the 2026–28 batch according to the institute’s admissions FAQ.'],
    ['What is the average package at IIM Ranchi?', 'For the MBA batch of 2024–26 the average was ₹19.26 lakh a year. The reported median was ₹18 lakh.'],
    ['How much weight does CAT have at IIM Ranchi?', 'In the 2026–28 criteria the final merit list gave 65% to CAT, 20% to profile and 15% to the interview.']
  ],
  sources: [[R.faq, 'IIM Ranchi admissions FAQ, 2026'], [R.place, 'IIM Ranchi placements'], [R.adm, 'IIM Ranchi admission criteria, 2026–28'], [R.third, 'Cracku: IIM Ranchi average package 2026 (third party)']]
},
{
  slug: 'iim-udaipur', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures we found: fee for 2027–29 and pay of the 2024–26 batch. Placements of 2025–27 were not out on 2 January 2027.', name: 'IIM Udaipur', full: 'Indian Institute of Management Udaipur', published: '2026-05-16', official: [U.adm], compare: NCOMPARE, compareNote: NNOTE,
  title: 'IIM Udaipur MBA Fees, Placements and CAT Shortlist',
  desc: 'IIM Udaipur MBA fee about ₹23.03 lakh with hostel (2027–29), reported median pay ₹18.02 lakh for 2024–26 and how the CAT shortlist works.',
  h1: 'IIM Udaipur review: MBA fees, placements and CAT shortlist',
  lead: 'The term-by-term fee of the two-year MBA, what the 2024–26 batch earned and how candidates are ranked.',
  facts: [['Fee with hostel, 2027–29', '₹23.03 lakh'], ['Median pay, 2024–26 (reported)', '₹18.02 lakh'], ['Average pay (reported)', '₹18.77 lakh'], nirfFact(21)],
  verdict: 'IIM Udaipur was 21st in NIRF 2025 management. Its 2027–29 fee of about ₹23.03 lakh includes hostel, and the reported 2024–26 median pay was ₹18.02 lakh. The placement report we found was still a draft.',
  feeIntro: `The ${l(U.fee, '2027–29 fee structure')} lists six terms. The totals below are our sum of those terms.`,
  feeBar: 'Total fee, 2027–29', feeNum: 23.03,
  fees: [['Paid on accepting the offer', '₹1,00,000'], ['First year, three terms (our sum)', '₹11,17,750'], ['Second year, three terms (our sum)', '₹10,85,000'], ['Total for two years (our sum)', '₹23,02,750']],
  feeNote: 'The total includes tuition, hostel and a refundable caution deposit of ₹20,000. Mess may be billed separately, so check the fee page. The 2026–28 total was about ₹21.51 lakh.',
  placeIntro: `For 2024–26 we found only a ${l(U.draft, 'third draft of the audit report')}. The headline figures below are as reported from it by ${l(U.third, 'placement.report')}, and may change.`,
  placements: [['Median pay a year (reported)', '₹18.02 lakh'], ['Average pay a year (reported)', '₹18.77 lakh'], ['Highest offer (reported)', '₹41.66 lakh']],
  median: 18.02, average: 18.77, chartSub: 'Fee 2027–29; reported pay of 2024–26 (draft report)',
  caption: 'The fee is from the institute; the pay is reported from a draft audit report.',
  placeNote: 'Headline pay often counts variable pay and other parts. Fixed yearly cash is lower, so look for it in the final report.',
  cutLabel: 'CAT shortlist', cutHead: 'IIM Udaipur CAT shortlist and selection',
  admission: [
    `You must first clear the overall and sectional CAT minimums for your category. The shortlist then uses your CAT 2026 score and your profile: Class 10, Class 12, graduation, work experience and gender diversity (${l(U.adm, 'admissions page')}).`,
    { head: ['Part of the final score', 'Weight'], rows: [['CAT score', '55%'], ['Personal interview', '25%'], ['Profile', '20%']] },
    'The institute can move the minimum scores up or down to get the number of candidates it needs, so there is no fixed cutoff to aim for.'
  ],
  pros: ['21st in NIRF 2025 management.', 'The fee figure already includes hostel.', 'The selection weights are published.'],
  cons: ['The 2024–26 placement report was not final when we checked.', 'The reported median is below the total fee.', 'Check the fee of your own batch; it may be higher.'],
  faq: [
    ['What is the IIM Udaipur MBA fee?', 'About ₹23.03 lakh for the 2027–29 batch, including hostel and a refundable deposit. This is our sum of the amounts on the fee page; mess may be extra.'],
    ['What is the median package at IIM Udaipur?', 'About ₹18.02 lakh a year for 2024–26, reported from a draft audit report.'],
    ['How is the IIM Udaipur merit list made?', '55% CAT score, 25% personal interview and 20% profile.']
  ],
  sources: [[U.fee, 'IIM Udaipur fee structure, 2027–29'], [U.draft, 'IIM Udaipur placement audit 2024–26, third draft'], [U.third, 'placement.report: IIM Udaipur 2024–26 (third party)'], [U.adm, 'IIM Udaipur MBA admissions']]
},
{
  slug: 'iit-bombay-sjmsom', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures we found: fee for 2026–28 and pay of the 2024–26 batch. We found no 2027–29 fee and no 2025–27 placements on 2 January 2027.', name: 'IIT Bombay SJMSOM', full: 'Shailesh J. Mehta School of Management, IIT Bombay', published: '2026-05-16', official: [T.fee], compare: NCOMPARE, compareNote: NNOTE,
  title: 'IIT Bombay MBA (SJMSOM) Fees, Placements and Admission',
  desc: 'IIT Bombay SJMSOM MBA fee ₹15.56 lakh (2026–28), median pay ₹26 lakh for 2024–26 and the CAT 2026 shortlist rules for the 2027–29 batch.',
  h1: 'IIT Bombay MBA (SJMSOM) review: fees, placements and admission',
  lead: 'The fee, the official 2024–26 placement figures and how the 2027–29 batch will be chosen.',
  facts: [['Fee, 2026–28', '₹15.56 lakh'], ['Median pay, 2024–26', '₹26 lakh'], ['Average pay, 2024–26', '₹28.16 lakh'], nirfFact(14)],
  verdict: 'SJMSOM’s official median for 2024–26 was ₹26 lakh against a 2026–28 programme fee of ₹15.56 lakh. It was 14th in NIRF 2025 management. We found no CAT percentile cutoff for 2027–29.',
  feeIntro: `The ${l(T.fee, 'tuition and fees page')} gives these amounts for the 2026–28 batch.`,
  feeBar: 'Programme fee, 2026–28', feeNum: 15.56,
  fees: [['Programme fee, General, EWS and OBC-NCL', '₹15,55,800'], ['Programme fee, SC, ST and PwD', '₹7,55,800'], ['Mess advance each semester, if you stay in hostel', '₹27,000']],
  feeNote: 'Ask which hostel charges are inside the programme fee. The 2025–27 batch paid ₹15,15,500 in the General category.',
  placeIntro: `Final placements of 2024–26, from the school’s ${l(T.place, 'placement reports page')} and ${l(T.rep, 'final report')}.`,
  placements: [['Median pay a year', '₹26 lakh'], ['Average pay a year', '₹28.16 lakh'], ['Highest offer', '₹53.80 lakh'], ['Recruiting companies', '51']],
  median: 26, average: 28.16, chartSub: 'Programme fee 2026–28; pay of the 2024–26 batch',
  caption: 'Fee and pay are both from the school.',
  cutLabel: 'Admission', cutHead: 'SJMSOM admission for 2027–29',
  admission: [
    `You need 60% or a CPI of 6.5 out of 10 in your bachelor’s degree (55% or 6.0 for SC, ST and PwD) and a valid CAT 2026 score. Final-year students can apply (${l(T.adm, 'admission criteria 2027–29')}).`,
    { head: ['Stage', 'How it is weighed'], rows: [['Interview shortlist', 'about 75% CAT, 20% academics, 5% work experience, plus a little for higher qualifications'], ['Final merit', '42.5% CAT, 42.5% personal interview, 15% profile']] },
    `The online application runs from 1 January 2027, 10 am, to 31 January 2027, 5 pm, and interviews are set for 10 to 14 March 2027 (${l(T.apply, 'MBA admissions page')}). The shortlist date was still to be announced when we checked.`
  ],
  pros: ['Official median pay of ₹26 lakh for 2024–26.', 'Lower programme fee than the others in the table below.', 'On the IIT Bombay campus in Mumbai.'],
  cons: ['We found no percentile cutoff to plan around.', 'The interview carries as much weight as CAT in the final list.', 'Apply by 31 January 2027; a CAT score alone is not an application.'],
  faq: [
    ['What is the IIT Bombay MBA fee?', '₹15,55,800 for the 2026–28 batch in the General, EWS and OBC-NCL categories, and ₹7,55,800 for SC, ST and PwD.'],
    ['What is the median package at SJMSOM?', '₹26 lakh a year for 2024–26. The average was ₹28.16 lakh.'],
    ['What is the last date to apply for SJMSOM 2027–29?', '31 January 2027 at 5 pm, according to the school’s MBA admissions page.'],
    ['Which entrance score does the IIT Bombay MBA need for 2027–29?', 'The admission criteria ask for a valid CAT 2026 score.']
  ],
  sources: [[T.fee, 'SJMSOM tuition and fees'], [T.place, 'SJMSOM placement reports'], [T.rep, 'SJMSOM final placement report 2024–26'], [T.adm, 'SJMSOM MBA admission criteria 2027–29'], [T.apply, 'SJMSOM MBA admissions, 2027 application dates']]
},
{
  slug: 'imt-ghaziabad', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures we found: provisional fee for 2027–29 and pay of the 2024–26 batch. Final placements of 2025–27 were not out on 2 January 2027.', name: 'IMT Ghaziabad', full: 'Institute of Management Technology, Ghaziabad', published: '2026-05-16', official: [M.adm], compare: NCOMPARE, compareNote: NNOTE, noNirf: true,
  title: 'IMT Ghaziabad PGDM Fees, Placements and Selection',
  desc: 'IMT Ghaziabad PGDM provisional fee ₹23 lakh (2027–29), final median pay ₹16.50 lakh and average ₹17.64 lakh for 2024–26, and the CAT, XAT or GMAT route.',
  h1: 'IMT Ghaziabad review: PGDM fees, placements and selection',
  lead: 'What the two-year PGDM costs, the final placement figures for 2024–26 and the next selection stage.',
  facts: [['Fee, 2027–29 (provisional)', '₹23 lakh'], ['Median pay, 2024–26', '₹16.50 lakh'], ['Average pay, 2024–26', '₹17.64 lakh']],
  verdict: 'IMT’s final figures for 2024–26 are a median of ₹16.50 lakh and an average of ₹17.64 lakh. The provisional 2027–29 fee is ₹23 lakh. Work out the loan payment before you accept.',
  feeIntro: `The ${l(M.fee27, '2027 admission announcement')} gives a provisional fee of ₹23 lakh for the four Ghaziabad PGDM programmes, covering tuition, twin-sharing hostel, meals and study material. The split below is from the ${l(M.fee, '2026–28 fee structure')}, which had the same total.`,
  feeBar: 'Total fee, 2027–29', feeNum: 23,
  fees: [['First year (2026–28 split)', '₹13,00,000'], ['Second year (2026–28 split)', '₹10,00,000'], ['Total for two years, 2027–29 (provisional)', '₹23,00,000']],
  feeNote: 'The total includes a ₹50,000 admission fee, ₹8,000 alumni membership and a refundable deposit of ₹15,000. These are 2026–28 details; check the offer for your batch.',
  placeIntro: `Final placements of the 2024–26 batch, all PGDM programmes together, from the ${l(M.rep, 'institute’s announcement')}. Earlier interim figures were higher and are replaced by these.`,
  placements: [['Median pay a year', '₹16.50 lakh'], ['Average pay a year', '₹17.64 lakh'], ['PGDM programme alone, median', '₹17 lakh'], ['Highest offer in India', '₹35 lakh'], ['Highest offer abroad', '₹46.17 lakh']],
  median: 16.5, average: 17.64, chartSub: 'Provisional fee 2027–29; final pay of the 2024–26 batch',
  caption: 'Fee and pay are both from the institute.',
  cutLabel: 'Selection', cutHead: 'IMT Ghaziabad selection for 2027–29',
  admission: [
    `You need a bachelor’s degree with at least 50% and a CAT, XAT or GMAT score. We found no announced cutoff for 2027–29 (${l(M.adm, 'PGDM admissions page')}).`,
    'The shortlist looks at academics, test score, work experience, professional qualifications and overall profile.',
    'The application deadline of November 2026 has passed. Shortlisted candidates have a critical thinking test and personal interview from 8 January 2027.'
  ],
  pros: ['Final median pay published for 2024–26.', 'Accepts CAT, XAT and GMAT.', 'Banking and finance was the largest sector, with 27% of offers.'],
  cons: ['The fee is above the median pay for one year.', 'We found no cutoff for 2027–29.', 'The application deadline for this round has passed.'],
  faq: [
    ['What is the IMT Ghaziabad PGDM fee?', '₹23 lakh for 2027–29, which the institute calls provisional. It covers tuition, hostel and meals for the Ghaziabad programmes.'],
    ['What is the average package at IMT Ghaziabad?', 'For 2024–26 the final average was ₹17.64 lakh and the median ₹16.50 lakh a year.'],
    ['Which exams does IMT Ghaziabad accept?', 'CAT, XAT or GMAT.']
  ],
  sources: [[M.fee27, 'IMT Ghaziabad admissions 2027: provisional fee'], [M.fee, 'IMT Ghaziabad PGDM fee structure, 2026–28'], [M.rep, 'IMT Ghaziabad final placements 2024–26'], [M.adm, 'IMT Ghaziabad PGDM admissions']]
},
{
  slug: 'great-lakes-chennai', checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures we found: fee for 2026–28 and pay of the Class of 2026. We found no 2027–29 fee on 2 January 2027.', name: 'Great Lakes Chennai', full: 'Great Lakes Institute of Management, Chennai', published: '2026-05-16', official: [G.adm], compare: NCOMPARE, compareNote: NNOTE, noNirf: true,
  title: 'Great Lakes Chennai PGDM Fees, Placements and Deadline',
  desc: 'Great Lakes Chennai PGDM fee ₹22.50 lakh (2026–28), average pay ₹15 lakh for the Class of 2026 and admission rules for 2027–29.',
  h1: 'Great Lakes Chennai review: PGDM fees, placements and deadline',
  lead: 'The two-year PGDM for freshers and early-career applicants, with a short note on the one-year PGPM.',
  facts: [['PGDM fee, 2026–28', '₹22.50 lakh'], ['PGDM average pay, Class of 2026', '₹15 lakh'], ['Last date shown, 2027–29', '2 January 2027']],
  verdict: 'The PGDM costs ₹22.50 lakh for 2026–28 and its Class of 2026 averaged ₹15 lakh. We found no 2026 median, so do not judge by the highest offer. The admission page showed 2 January 2027 as the last date for 2027–29, and we found no later date.',
  feeIntro: `The ${l(G.fee, 'PGDM fee page')} gives these figures for the Class of 2026–28.`,
  feeBar: 'PGDM fee, 2026–28', feeNum: 22.5,
  fees: [['Tuition', '₹10,25,000'], ['Programme fee', '₹5,78,000'], ['Twin-sharing AC accommodation', '₹6,32,000'], ['Caution deposit (refundable) and alumni subscription', '₹15,000'], ['Total', '₹22,50,000']],
  feeNote: `The one-year PGPM is a different course: its ${l(G.oneFee, '2027–28 academic fee')} is ₹20.07 lakh, with a single room charged separately at ₹4.08 lakh.`,
  placeIntro: `Class of 2026, from the institute’s ${l(G.rep, 'PGDM placement report page')}.`,
  placements: [['PGDM average pay a year', '₹15 lakh'], ['PGDM highest offer', '₹40 lakh'], [`PGPM (one-year) average, ${l(G.one, 'separate report')}`, '₹18.1 lakh'], ['PGPM highest offer', '₹43 lakh']],
  average: 15, chartSub: 'PGDM fee 2026–28; average of the Class of 2026',
  caption: 'Fee and average are for the two-year PGDM, both from the institute.',
  cutLabel: 'Deadline', cutHead: 'Great Lakes PGDM admission for 2027–29',
  admission: [
    `The ${l(G.adm, 'admission page')} showed 2 January 2027 as the last date when we checked that day. You can apply before your score arrives and add it later. After that date, check the page for another round before you plan on one.`,
    'Accepted scores: CAT 2025 or 2026, XAT 2026 or 2027, or GMAT taken on or after 1 January 2024.',
    'You need a bachelor’s degree and at least 50% across Class 10, Class 12 and graduation. The PGDM is for freshers and people with less than 36 months of work experience.'
  ],
  pros: ['The fee page shows each part of the cost.', 'Several exam scores and years accepted.', 'Accommodation is inside the PGDM total.'],
  cons: ['We found no median pay for 2026.', 'The average is well below the total fee.', 'PGDM and PGPM figures are easy to mix up.'],
  faq: [
    ['What is the Great Lakes Chennai PGDM fee?', '₹22.50 lakh for the Class of 2026–28, including accommodation.'],
    ['What is the average package of the Great Lakes PGDM?', '₹15 lakh a year for the Class of 2026.'],
    ['What is the last date to apply for the PGDM 2027–29?', '2 January 2027, according to the admission page.']
  ],
  sources: [[G.fee, 'Great Lakes Chennai PGDM fees'], [G.rep, 'Great Lakes PGDM placement report'], [G.adm, 'Great Lakes PGDM admissions 2027–29'], [G.one, 'Great Lakes PGPM placement report'], [G.oneFee, 'Great Lakes PGPM fees']]
},
{
  slug: 'tapmi-manipal',
  checked: ['2 January 2027', '2027-01-02'], latest: 'Newest figures we found: tuition for 2027–29 and the average pay now on the institute’s pages. Placements of 2025–27 were not out on 2 January 2027.', name: 'TAPMI Manipal', full: 'T. A. Pai Management Institute, Manipal', published: '2026-05-16', official: [A.adm], compare: NCOMPARE, compareNote: NNOTE, noNirf: true,
  title: 'TAPMI MBA Fees, Placements and Accepted Exams',
  desc: 'TAPMI MBA tuition ₹10.78 lakh a year (2027–29), average pay ₹14.30 lakh and which of CAT, XAT, GMAT and NMAT each MBA programme accepts.',
  h1: 'TAPMI Manipal review: MBA fees, placements and accepted exams',
  lead: 'Tuition for the 2027–29 intake, the pay TAPMI reports and the exam rule that differs for MBA Core.',
  facts: [['Tuition a year, 2027–29', '₹10.78 lakh'], ['Average pay, all programmes', '₹14.30 lakh'], ['MBA Core median', '₹14 lakh']],
  verdict: 'TAPMI’s 2027–29 tuition is ₹10.78 lakh a year, about ₹21.56 lakh for two years before living costs. The institute reports an average of ₹14.30 lakh. For MBA Core, NMAT is not accepted.',
  feeIntro: `The ${l(A.apply, 'MBA admission portal')} gives the tuition fee for the 2027–29 intake, the same for all seven MBA programmes. The two-year figure is our sum.`,
  feeBar: 'Two years of tuition', feeNum: 21.56,
  fees: [['Tuition a year, 2027–29', '₹10,78,000'], ['Two years at the same rate (our sum)', '₹21,56,000'], ['Hostel, food and deposits', 'extra; see the offer letter']],
  feeNote: '',
  placeIntro: `TAPMI’s ${l(A.adm, 'admissions page')} gives the average and highest pay across programmes. The median is from the ${l(A.core, 'MBA Core page')}, which does not clearly name the batch.`,
  placements: [['Average pay a year, all programmes', '₹14.30 lakh'], ['Highest offer', '₹32.02 lakh'], ['Median pay a year, MBA Core (batch not named)', '₹14 lakh']],
  average: 14.3, chartSub: 'Tuition of 2027–29 (two years); reported average pay',
  caption: 'Both figures are from TAPMI; the pay belongs to an earlier batch than the fee.',
  cutLabel: 'Exams', cutHead: 'TAPMI accepted exams and deadline',
  admission: [
    { head: ['Programme', 'Scores accepted'], rows: [['MBA Core', 'CAT 2026, XAT 2027 or GMAT'], ['The other six MBA programmes', 'CAT 2026, XAT 2027, GMAT or NMAT 2026']] },
    `The ${l(A.adm, 'admissions page')} showed 31 December 2026 as the closing date for 2027–29. That day has passed. We searched again on 2 January 2027 and found no extension or new round; check the page before you plan on one.`,
    'We found no official percentile cutoff.'
  ],
  pros: ['One tuition fee across the seven MBA programmes.', 'NMAT route for six of them.', 'Scholarships with tuition waivers are offered.'],
  cons: ['Average pay is below the two-year tuition.', 'The median pay is not clearly dated.', 'Living costs come on top.'],
  faq: [
    ['What is the TAPMI MBA fee?', '₹10,78,000 of tuition a year for the 2027–29 intake, about ₹21.56 lakh for two years.'],
    ['Does TAPMI accept NMAT?', 'For six MBA programmes, yes. MBA Core does not accept NMAT.'],
    ['What is the average package at TAPMI?', 'The institute reports ₹14.30 lakh a year across programmes, with a highest offer of ₹32.02 lakh.']
  ],
  sources: [[A.apply, 'TAPMI MBA admission portal, 2027–29'], [A.adm, 'TAPMI admissions'], [A.core, 'TAPMI MBA Core']]
}
);

module.exports = { CHECKED: '31 December 2026', ISO: '2026-12-31', COLLEGES, COMPARE };
