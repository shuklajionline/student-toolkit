/* Salary maths for /tools/salary-calculator.html (tax year 2026-27). Sources are linked on that page.
   Used by the page and by scripts/test-salary.mjs; raise ?v= on the page after a change. */
(function (root) {
'use strict';
const PF_CEILING = 25000; // EPF wage ceiling a month, from 17 September 2026
const SLABS = {
  new: [[400000, 0], [800000, .05], [1200000, .10], [1600000, .15], [2000000, .20], [2400000, .25], [Infinity, .30]],
  old: [[250000, 0], [500000, .05], [1000000, .20], [Infinity, .30]]
};
const SURCHARGE = {
  new: [[5000000, .10], [10000000, .15], [20000000, .25]],
  old: [[5000000, .10], [10000000, .15], [20000000, .25], [50000000, .37]]
};
// Professional tax a year from monthly gross pay. official: true = read on a government page.
const flat = v => () => v;
const PT = {
  maharashtra: {name: 'Maharashtra (man)', official: true, tax: g => g <= 7500 ? 0 : g <= 10000 ? 2100 : 2500},
  maharashtraw: {name: 'Maharashtra (woman)', official: true, tax: g => g <= 25000 ? 0 : 2500},
  karnataka: {name: 'Karnataka', official: false, tax: g => g < 25000 ? 0 : 2500},
  telangana: {name: 'Telangana', official: true, tax: g => g <= 15000 ? 0 : g <= 20000 ? 1800 : 2400},
  gujarat: {name: 'Gujarat', official: true, tax: g => g <= 12000 ? 0 : 2400},
  tamilnadu: {name: 'Tamil Nadu (Chennai)', official: true, tax: g => g * 6 > 75000 ? 2500 : g * 6 > 60000 ? 2050 : 0},
  westbengal: {name: 'West Bengal', official: false, tax: g => g <= 20000 ? 0 : g <= 30000 ? 1200 : g <= 50000 ? 1680 : g <= 100000 ? 2040 : 2496},
  kerala: {name: 'Kerala', official: false, tax: flat(2500)},
  punjab: {name: 'Punjab', official: false, tax: g => g * 12 > 400000 ? 2400 : 0},
  delhi: {name: 'Delhi', official: false, tax: flat(0)},
  haryana: {name: 'Haryana', official: false, tax: flat(0)},
  up: {name: 'Uttar Pradesh', official: false, tax: flat(0)},
  rajasthan: {name: 'Rajasthan', official: false, tax: flat(0)},
  other: {name: 'Another state', official: false, tax: flat(0)}
};

function slabRows(taxable, regime) {
  let from = 0;
  return SLABS[regime].map(([to, rate]) => {
    const amount = Math.max(0, Math.min(taxable, to) - from), row = {from, to, rate, amount, tax: amount * rate};
    from = to;
    return row;
  });
}
const slabTax = (t, regime) => slabRows(t, regime).reduce((s, r) => s + r.tax, 0);

// Income tax on salary-only taxable income: slabs, rebate, surcharge with marginal relief, 4% cess.
function incomeTax(taxable, regime) {
  const gross = slabTax(taxable, regime);
  let tax = gross;
  if (regime === 'new') tax = taxable <= 1200000 ? 0 : Math.min(gross, taxable - 1200000);
  else if (taxable <= 500000) tax = 0;
  const relief = gross - tax;
  let surcharge = 0, prev = 0;
  for (const [limit, rate] of SURCHARGE[regime]) {
    if (taxable <= limit) break;
    const cap = slabTax(limit, regime) * (1 + prev) + (taxable - limit);
    surcharge = Math.max(0, Math.min(tax * (1 + rate), cap) - tax);
    prev = rate;
  }
  const cess = (tax + surcharge) * .04;
  return {taxable, slab: gross, relief, surcharge: Math.round(surcharge), cess: Math.round(cess), total: Math.round(tax + surcharge + cess)};
}

const num = (v, max = Infinity) => Math.min(max, Math.max(0, Math.round(+v || 0)));

function compute(o) {
  const ctc = num(o.ctc), inside = num(o.inside, ctc), extra = num(o.extra), fixed = ctc - inside;
  const basic = Math.round(fixed * (o.basicPct || 50) / 100);
  const pfBase = o.pfMode === 'actual' ? basic / 12 : Math.min(basic / 12, PF_CEILING);
  const employerPF = Math.round(pfBase * .12) * 12, employeePF = employerPF;
  const gratuity = Math.round(basic * .0481);
  const gross = Math.max(0, fixed - employerPF - gratuity);
  const hra = Math.min(Math.round(basic * (o.metro ? .5 : .4)), Math.max(0, gross - basic));
  const special = Math.max(0, gross - basic - hra);
  const variable = inside + extra;
  const state = PT[o.state] || PT.other;
  const pt = o.pt === '' || o.pt == null ? state.tax(gross / 12) : num(o.pt, 2500);

  const c80 = Math.min(150000, num(o.c80) + employeePF);
  const rent = num(o.rent) * 12;
  const hraExempt = Math.min(hra, Math.round(basic * (o.metro ? .5 : .4)), Math.max(0, rent - Math.round(basic * .1)));
  const oldLess = 50000 + pt + hraExempt + c80 + num(o.d80, 100000) + num(o.nps, 50000) + num(o.home, 200000);

  const side = (regime, less) => {
    const all = incomeTax(Math.max(0, gross + variable - less), regime);
    const onFixed = incomeTax(Math.max(0, gross - less), regime);
    const fixedInHand = gross - employeePF - pt - onFixed.total;
    const variableInHand = variable - (all.total - onFixed.total);
    return {regime, tax: all, fixedTax: onFixed.total, monthly: Math.round(fixedInHand / 12), variableInHand,
      annual: fixedInHand + variableInHand, slabs: slabRows(all.taxable, regime)};
  };
  return {ctc, inside, extra, variable, fixed, basic, hra, special, employerPF, employeePF, gratuity, gross, pt,
    c80, hraExempt, new: side('new', 75000), old: side('old', oldLess)};
}

// City of a second offer -> professional tax state and the HRA big-city mark.
const CITY = {bengaluru: ['karnataka', true], mumbai: ['maharashtra', true], pune: ['maharashtra', true], delhi: ['delhi', true],
  gurugram: ['haryana', false], noida: ['up', false], hyderabad: ['telangana', true], chennai: ['tamilnadu', true],
  kolkata: ['westbengal', true], ahmedabad: ['gujarat', true], other: ['other', false]};
// Settings for an offer in another city. An empty city keeps the settings of the first offer.
function inCity(o, city) {
  if (!CITY[city]) return {...o};
  let [state, metro] = CITY[city];
  if (state === 'maharashtra' && o.state === 'maharashtraw') state = o.state;
  return {...o, state, metro, pt: ''};
}

// Loan EMI a month: amount, yearly interest %, years.
function emi(amount, rate, years) {
  const p = num(amount), n = Math.round((+years || 0) * 12), r = Math.max(0, +rate || 0) / 1200;
  if (!p || n <= 0) return 0;
  return Math.round(r ? p * r / (1 - Math.pow(1 + r, -n)) : p / n);
}

// Smallest fixed CTC (no variable pay, steps of ₹1,000) whose monthly in-hand reaches the target.
function needed(o, regime, target) {
  const pays = ctc => compute({...o, ctc, inside: 0, extra: 0})[regime].monthly >= target;
  let lo = 0, hi = 100000000;
  if (target <= 0) return 0;
  if (!pays(hi)) return null;
  while (hi - lo > 1000) {
    const mid = Math.round((lo + hi) / 2000) * 1000;
    if (pays(mid)) hi = mid; else lo = mid;
  }
  return hi;
}

const api = {compute, incomeTax, inCity, emi, needed, PT, PF_CEILING};
if (typeof module === 'object') module.exports = api; else root.SalaryCalc = api;
})(this);
