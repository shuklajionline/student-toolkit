import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../tools/cp/engine.js'), P = require('../tools/cp/plan.js');
const load = f => JSON.parse(fs.readFileSync(new URL('../tools/cp/data/' + f, import.meta.url)));

// SRCC B.Com 2026 round 1 = 924.30/1000; one year of data, sigma = 1.5% of 1000 x 1.5 = 22.5
const srcc = load('cuet.json').colleges.find(c => c.id === 'du-srcc-bcom-hons');
const tier = v => E.predictCollege(srcc, { scores: [{ type: 'score', value: v, max: 1000 }], category: 'UR', targetYear: 2027 }).tier;
assert.equal(tier(950), 'safe');    // z=+1.14: 87%, low case 56%
assert.equal(tier(924.3), 'target'); // z=0: 50%, shown as Match
assert.equal(tier(900), 'reach');   // z=-1.08: 14%

for (const [k, ex] of Object.entries(P.EXAMS)) {
  assert.match(ex.url, /^https:\/\//, k);
  assert.ok(ex.dates.length || ex.waiting, k + ': say why there is no date');
  for (const x of ex.dates) {
    assert.match(x.date, /^20\d\d-\d\d-\d\d$/); assert.match(x.url, /^https:\/\//);
    assert.ok(['official', 'reported'].includes(x.src)); if (x.end) assert.ok(x.end >= x.date);
  }
}
assert.deepEqual(P.examsFor(['a', 'b', 'old name'], { a: { exam: 'jee-main' }, b: { exam: 'clat' } }, 'cuet'), ['jee', 'clat']);
assert.deepEqual(P.examsFor([], {}, 'xat'), ['xat']);
assert.equal(P.daysText({ date: '2027-01-03' }, '2027-01-02'), 'tomorrow');
assert.equal(P.daysText({ date: '2027-01-20', end: '2027-01-28' }, '2027-01-22'), 'on now');
assert.equal(P.daysText({ date: '2026-12-17' }, '2027-01-02'), 'over');
assert.equal(P.nextDate(['jee', 'xat'], '2027-01-02').key, 'xat');
assert.equal(P.nextDate(['cuet'], '2027-01-02'), null);
assert.equal(P.checklist('cuet', 'obc').length, P.checklist('cuet', 'general').length + 1);
// No estimated row ever gets a percentage, a group or a target mark, on any exam tab and for any score
for (const f of ['cat', 'jee-main', 'ipmat', 'mah-mba-cet', 'nift', 'clat', 'ailet', 'cuet']) {
  for (const c of load('legacy/' + f + '.json').colleges) {
    for (const s of [{ type: 'percentile', value: 99.9, max: 100 }, { type: 'rank', value: 1 }, { type: 'score', value: 360, max: 360 }]) {
      const r = E.predictCollege(c, { scores: [s], category: 'UR', targetYear: 2027 });
      assert.equal(r.status, 'unsourced', f + ' ' + c.name);
      for (const k of ['tier', 'central', 'low', 'high', 'marksNeeded', 'expectedCutoff']) assert.equal(r[k], undefined, c.name + ' ' + k);
    }
  }
}
console.log('predictor tests passed');
