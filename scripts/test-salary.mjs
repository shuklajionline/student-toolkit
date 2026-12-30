// Hand-worked checks of tools/salary-calc.js, and of the figures written into the salary page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const S = createRequire(import.meta.url)('../tools/salary-calc.js');
const base = {basicPct: 50, metro: true, state: 'karnataka', pfMode: 'capped'};
const run = o => S.compute({...base, ...o});

// ₹6L: basic 3,00,000; PF 36,000; gratuity 14,430; gross 5,49,570; PT 2,500; no tax
let r = run({ctc: 600000});
assert.deepEqual([r.employerPF, r.gratuity, r.gross, r.pt, r.new.tax.total, r.new.monthly], [36000, 14430, 549570, 2500, 0, 42589]);
// ₹15L, PF on full basic, Delhi: taxable 12,98,925; tax 74,838.75 + 4% = 77,832; in hand 12,06,093
r = run({ctc: 1500000, pfMode: 'actual', state: 'delhi'});
assert.deepEqual([r.employeePF, r.gross, r.new.tax.taxable, r.new.tax.total, r.new.monthly], [90000, 1373925, 1298925, 77832, 100508]);
// PF limited to the ₹25,000 ceiling: ₹3,000 a month
assert.equal(run({ctc: 1500000}).employeePF, 36000);
// marginal relief: 12,10,000 taxable pays 10,000 + cess
assert.equal(S.incomeTax(1200000, 'new').total, 0);
assert.equal(S.incomeTax(1210000, 'new').total, 10400);
assert.equal(S.incomeTax(1300000, 'new').total, 78000);
// surcharge with marginal relief: 51L -> 11,80,000 before cess
assert.equal(S.incomeTax(5100000, 'new').total, 1227200);
assert.equal(S.incomeTax(6000000, 'new').total, Math.round(1380000 * 1.1 * 1.04));
// old regime: PF sits inside the 1.5L limit, PT is deducted
r = run({ctc: 1000000, c80: 150000});
assert.equal(r.c80, 150000);
assert.equal(r.old.tax.taxable, 939950 - 50000 - 2500 - 150000); // 7,37,450
assert.equal(r.old.tax.total, Math.round((12500 + 237450 * .2) * 1.04)); // 62,390
// bonus on top of CTC is added; variable inside CTC leaves monthly pay
assert.equal(run({ctc: 600000, extra: 50000}).new.annual, run({ctc: 600000}).new.annual + 50000);
r = run({ctc: 700000, inside: 100000});
assert.equal(r.new.monthly, 42589);
assert.equal(r.new.variableInHand, 100000);
// professional tax bands and override
assert.deepEqual([S.PT.maharashtraw.tax(25000), S.PT.westbengal.tax(20000), S.PT.westbengal.tax(150000), S.PT.tamilnadu.tax(12000)], [0, 0, 2496, 2050]);
assert.equal(run({ctc: 600000, pt: '0'}).pt, 0);
// every row of the table on the page matches the formulas
const page = readFileSync(new URL('../tools/salary-calculator.html', import.meta.url), 'utf8');
const rows = [...page.matchAll(/<tr><th scope="row">₹(\d+) lakh<\/th><td>₹([\d,]+)<\/td><td>₹([\d,]+)<\/td><td>₹([\d,]+)<\/td><\/tr>/g)];
assert.equal(rows.length, 13);
const n = s => +s.replace(/,/g, '');
for (const [, lakh, capped, actual, tax] of rows) {
  const a = run({ctc: lakh * 1e5});
  assert.deepEqual([n(capped), n(actual), n(tax)], [a.new.monthly, run({ctc: lakh * 1e5, pfMode: 'actual'}).new.monthly, a.new.tax.total]);
}
console.log('salary tests passed');
