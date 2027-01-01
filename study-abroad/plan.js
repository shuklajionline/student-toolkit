/* Study Abroad Finder: the sums behind the cost tab and "My plan". No page access, so it can be tested. */
(function (root) {
  'use strict';
  const mid = a => (a[0] + a[1]) / 2;

  /* Typical figures for a country, before the student changes anything. */
  function defaults(c, level, city) {
    const li = level === 'pg' ? 'pg' : 'ug';
    const pick = city === 'budget' ? 0 : city === 'expensive' ? 1 : null;
    return {
      yrs: c.years[level === 'pg' ? 1 : 0],
      tui: Math.round(pick === null ? mid(c.tuition[li]) : c.tuition[li][pick]),
      liv: Math.round(pick === null ? mid(c.living) : c.living[pick]),
      sch: 0, own: 5, int: 10.5, ten: 10, sal: 0, apps: 5
    };
  }

  /* v: years, tuition a year and living a month (local money), scholarship and own funds (₹ lakh),
     interest % a year, repayment years, take-home a month (local), applications. */
  function estimate(c, v, rate) {
    const yrs = Math.max(0.5, +v.yrs || 1);
    const tuiY = (+v.tui || 0) * rate;
    const livY = (+v.liv || 0) * 12 * rate;
    const insY = (c.insurance.amount || 0) * rate;
    const schY = (+v.sch || 0) * 100000;
    const visa = ((c.visa.fee || 0) + (c.visa.extra || 0)) * rate;
    const flights = mid(c.flightInr) * 2;
    const tests = c.mbbs ? 0 : 18000;
    const apps = (+v.apps || 0) * 8000;
    const setup = (+v.liv || 0) * rate * 1.5; // deposit + first-month setup
    const oneTime = visa + flights + tests + apps + setup;
    const perYear = Math.max(0, tuiY + livY + insY - schY);
    const total = perYear * yrs + oneTime;
    const own = (+v.own || 0) * 100000;
    const P = Math.max(0, total - own);
    const r = (+v.int || 0) / 100;
    const n = Math.max(1, +v.ten || 10) * 12;
    const morat = yrs + 0.5; // course + 6 months, simple interest accrues
    const accrued = P * r * morat * 0.6; // loan is drawn in stages: average ~60% outstanding during study
    const P2 = P + accrued;
    const mr = r / 12;
    const emi = mr ? P2 * mr * Math.pow(1 + mr, n) / (Math.pow(1 + mr, n) - 1) : P2 / n;
    const totalPay = emi * n;
    const sal = (+v.sal || 0) * rate;
    return { yrs, tuiY, livY, insY, schY, visa, flights, tests, apps, setup, perYear, total, own, loan: P, r, n, accrued, emi, totalPay, sal, emiShare: sal ? emi / sal * 100 : 0 };
  }

  // [months before the course starts, id, text]. The id is what a tick is saved under: never reuse one.
  const DEGREE = [
    [-15, 'shortlist', 'Shortlist countries and universities; check eligibility and budget'],
    [-13, 'prep', 'Start English test preparation (IELTS, TOEFL, PTE or Duolingo); check if a waiver is possible'],
    [-11, 'test', 'Take the English test (and GRE or GMAT if needed). Collect transcripts, degree and CV'],
    [-10, 'sop', 'Write your SOP, ask 2–3 referees for letters, prepare a portfolio if needed'],
    [-9, 'apply', 'Apply to 5–8 universities (reach, match, safe) and for scholarships'],
    [-6, 'offer', 'Compare offers, check total cost and loan options, accept and pay the deposit'],
    [-5, 'loan', 'Apply for the education loan and get the sanction letter'],
    [-3, 'visa', 'Apply for the student visa with financial documents, offer letter and insurance'],
    [-2, 'travel', 'Book accommodation and flights, buy a forex card, get medical and vaccination records'],
    [-1, 'depart', 'Register on MADAD; pack original documents, copies and some cash']
  ];
  const MEDICINE = [
    [-9, 'shortlist', 'Shortlist universities and check each against the NMC rules: 54 months in English, 12-month internship at the same place, a degree you can be licensed with there'],
    [-8, 'check', 'Read NMC warnings and the FMGE result for the country; talk to a current student'],
    [-5, 'neet', 'Have a qualifying NEET-UG score for this admission'],
    [-4, 'offer', 'Get the university’s own fee sheet and written answers on the NMC rules before you pay'],
    [-3, 'loan', 'Arrange the education loan or funds and get the invitation letter'],
    [-2, 'visa', 'Apply for the student visa and do the health tests the embassy asks for'],
    [-1, 'depart', 'Register on MADAD; pack original documents, copies and some cash']
  ];
  const EXTRA = {
    germany: [[-11, 'Apply for the APS certificate (APS India, New Delhi), needed before the visa'], [-4, 'Open and fund the blocked account (€11,904 now; confirm the amount for your intake)'], [-4, 'Book your German visa appointment; slots fill fast']],
    uk: [[-6, 'Apply through UCAS (bachelor’s, deadline usually late January) or directly (master’s)'], [-3, 'Keep funds in your account for 28 consecutive days'], [-2, 'Receive the CAS, pay the health surcharge and apply for the Student visa']],
    usa: [[-10, 'Take GRE, GMAT or SAT if your programmes need them'], [-4, 'Receive the I-20 and pay the $350 SEVIS fee'], [-4, 'Book the F-1 visa interview immediately']],
    canada: [[-5, 'Get your Provincial Attestation Letter (PAL) from the institution'], [-4, 'Arrange proof of funds (C$23,448 plus tuition) and apply for the study permit']],
    australia: [[-4, 'Accept the offer, pay the deposit, receive the CoE; buy OSHC'], [-3, 'Write your Genuine Student statement and lodge the subclass 500 visa']],
    france: [[-7, 'Create your Campus France “Études en France” file and attend the interview'], [-3, 'Apply for the VLS-TS visa at VFS']],
    italy: [[-6, 'Complete Universitaly pre-enrolment'], [-6, 'Apply for the DSU regional scholarship (income documents from India)']],
    ireland: [[-3, 'Show €10,000 funds plus fees; apply for the study visa'], [0, 'Book the IRP registration appointment after arrival']],
    netherlands: [[-8, 'Non-EU deadlines are early (often January to April)'], [-4, 'The university files your MVV and residence permit']],
    japan: [[-13, 'Apply for MEXT through the Embassy of Japan (around April–May)'], [-4, 'The university applies for your Certificate of Eligibility']],
    'south-korea': [[-12, 'Apply for the Global Korea Scholarship (GKS)']],
    singapore: [[-3, 'Apply for the Student’s Pass through SOLAR']]
  };

  /* start and today are 'YYYY-MM'. Each step gets its own month and how many months from today it is. */
  function steps(c, start, today) {
    const num = s => { const [y, m] = s.split('-').map(Number); return y * 12 + m - 1; };
    const list = (c.mbbs ? MEDICINE : DEGREE).map(([m, id, text]) => ({ m, id, text }))
      .concat((EXTRA[c.slug] || []).map(([m, text], i) => ({ m, id: c.slug + '-' + i, text })))
      .concat([{ m: 0, id: 'arrive', text: `Arrive in ${c.name}, complete local registration and start classes` }]);
    return list.sort((a, b) => a.m - b.m).map(s => {
      const k = num(start) + s.m;
      return Object.assign(s, { month: `${Math.floor(k / 12)}-${String(k % 12 + 1).padStart(2, '0')}`, away: k - num(today) });
    });
  }

  const api = { defaults, estimate, steps };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SA_PLAN = api;
})(this);
