// Study abroad finder: loan sums and the dated plan. Run: node scripts/test-abroad.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const D = require('../study-abroad/data.js'), P = require('../study-abroad/plan.js');
const BY = Object.fromEntries(D.COUNTRIES.map(c => [c.slug, c]));
const flat = { insurance: { amount: 0 }, visa: { fee: 0 }, flightInr: [0, 0], mbbs: true };

// 1. ₹10 lakh of tuition for 2 years, half own money. Loan 15 lakh; 2.5 years at 10% on 60% of it = 2.25 lakh;
//    17.25 lakh over 120 months at 10%/12 → EMI ₹22,796.
let e = P.estimate(flat, { yrs: 2, tui: 1000000, liv: 0, own: 5, int: 10, ten: 10, apps: 0 }, 1);
assert.equal(e.total, 2000000); assert.equal(e.loan, 1500000); assert.equal(e.accrued, 225000);
assert.equal(Math.round(e.emi), 22796);
// 2. no interest: 1 year, 6 lakh, nothing of your own, 5 years → 6,00,000 / 60 = ₹10,000
e = P.estimate(flat, { yrs: 1, tui: 600000, liv: 0, own: 0, int: 0, ten: 5, apps: 0 }, 1);
assert.equal(e.emi, 10000); assert.equal(e.emiShare, 0);
// 3. living money, rate and take-home: €1,000 a month at ₹100 = 12 lakh a year, plus 1.5 months to settle in
e = P.estimate(flat, { yrs: 1, tui: 0, liv: 1000, own: 13.5, int: 12, ten: 10, sal: 2000, apps: 0 }, 100);
assert.equal(e.total, 1350000); assert.equal(e.loan, 0); assert.equal(e.emi, 0); assert.equal(e.sal, 200000);

// every country: typical figures give a finite result, steps are in order and their ids are unique
for (const c of D.COUNTRIES) {
  const r = P.estimate(c, P.defaults(c, c.mbbs ? 'ug' : 'pg', 'typical'), D.FX[c.cur]);
  assert.ok(Number.isFinite(r.total) && r.total > 0 && Number.isFinite(r.emi), c.slug);
  const s = P.steps(c, '2027-09', '2027-01');
  assert.equal(new Set(s.map(x => x.id)).size, s.length, c.slug);
  assert.deepEqual(s.map(x => x.m), s.map(x => x.m).sort((a, b) => a - b), c.slug);
}
// months: September 2027 start seen from January 2027
const de = P.steps(BY.germany, '2027-09', '2027-01');
const at = id => de.find(x => x.id === id);
assert.deepEqual([at('shortlist').month, at('shortlist').away], ['2026-06', -7]);
assert.deepEqual([at('apply').month, at('apply').away], ['2026-12', -1]);
assert.deepEqual([at('visa').month, at('visa').away], ['2027-06', 5]);
assert.equal(at('arrive').month, '2027-09');
assert.ok(P.steps(BY['mbbs-in-russia'], '2027-09', '2027-01').every(x => !/IELTS|SOP/.test(x.text)));
console.log('abroad: all checks pass');
