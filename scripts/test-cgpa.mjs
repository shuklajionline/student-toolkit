// node scripts/test-cgpa.mjs — every expected value below was worked out by hand
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const C = createRequire(import.meta.url)('../tools/cgpa-calc.js');
const r = (points, credits) => ({ points, credits });

// (8×4 + 7×3 + 9×4 + 8×3 + 7×2) ÷ 16 = 127 ÷ 16 = 7.9375
assert.equal(C.average([r(8,4), r(7,3), r(9,4), r(8,3), r(7,2)], 10).value, 7.94);
// (32 + 21 + 18) ÷ 9 = 7.888…
assert.equal(C.average([r(8,4), r(7,3), r(9,2)], 10).value, 7.89);
// semesters by credits: (140 + 216) ÷ 44 = 8.0909…, not the plain 8.0
assert.equal(C.average([r(7,20), r(9,24)], 10).value, 8.09);
// a failed 4-credit subject: counted 8×4 ÷ 8 = 4; Anna R2021 leaves U out: 8
assert.equal(C.average([r(8,4), r(0,4)], 10).value, 4);
const anna = C.average([r(8,4), r(0,4)], 10, true);
assert.deepEqual([anna.value, anna.credits, anna.skipped], [8, 4, 1]);
// half credits, and rows that must not be counted
const h = C.average([r(10,1.5), r(8,3), r('',3), r(9,0), r(11,3)], 10);
assert.deepEqual([h.value, h.credits, h.bad], [8.67, 4.5, 3]);
assert.equal(C.average([], 10).value, null);
// target: (7.5×160 − 7×80) ÷ 80 = 8
assert.equal(C.needed(7, 80, 7.5, 80, 10).gpa, 8);
// (8×60 − 7×40) ÷ 20 = 10: just possible
assert.deepEqual([C.needed(7, 40, 8, 20, 10).gpa, C.needed(7, 40, 8, 20, 10).possible], [10, true]);
// 6.5 → 8 with 120 done, 40 left needs 12.5; best is (780 + 400) ÷ 160 = 7.37
const no = C.needed(6.5, 120, 8, 40, 10);
assert.deepEqual([no.possible, no.best], [false, 7.37]);
// rounds up: (8×100 − 7.5×60) ÷ 40 = 8.75; (8×70 − 7×40) ÷ 30 = 9.333… → 9.34
assert.equal(C.needed(7.5, 60, 8, 40, 10).gpa, 8.75);
assert.equal(C.needed(7, 40, 8, 30, 10).gpa, 9.34);
assert.equal(C.needed(9, 150, 6, 10, 10).secured, true);
assert.equal(C.needed('', 80, 8, 80, 10), null);
// percentage rules both ways
assert.equal(C.percent(8.2, 'x10').toFixed(1), '82.0');
assert.equal(C.percent(7.5, 'x95').toFixed(2), '71.25');
assert.equal(C.percent(7.5, 'minus').toFixed(1), '67.5');
assert.equal(C.fromPercent(67.5, 'minus'), 7.5);
assert.equal(C.fromPercent(82, 'x10'), 8.2);
assert.equal(C.UNIS.anna.skipFail, true);
// semester graph: (7×20)/20 = 7; (140 + 216)/44 = 8.09; an unfilled row is left out
assert.deepEqual(C.running([r(7,20), r('',20), r(9,24)], 10), [{ sem: 1, sgpa: 7, cgpa: 7 }, { sem: 3, sgpa: 9, cgpa: 8.09 }]);
// subject plan, credits 4, 3, 3, steps 4…10
const steps = [10, 9, 8, 7, 6, 5, 4, 0], subs = (...f) => [4, 3, 3].map((credits, i) => ({ credits, fixed: f[i] ?? null }));
assert.deepEqual(C.subjectPlan(subs(), 8, steps), { ok: true, average: 8, points: [8, 8, 8] });
// need 75 points: all 8 gives 80, the 4-credit subject can drop to 7 (76), no other
assert.deepEqual(C.subjectPlan(subs(), 7.5, steps), { ok: true, average: 7.6, points: [7, 8, 8] });
// expecting 6 in the first: 24 + 6p ≥ 80 needs p = 10 (84); one 3-credit can drop to 9 (81)
assert.deepEqual(C.subjectPlan(subs(6), 8, steps), { ok: true, average: 8.1, points: [6, 9, 10] });
// 5 in the first: 20 + 60 = 80, exactly
assert.deepEqual(C.subjectPlan(subs(5), 8, steps), { ok: true, average: 8, points: [5, 10, 10] });
assert.deepEqual(C.subjectPlan(subs(4), 8, steps), { ok: false, average: 7.6, points: [4, 10, 10] });
assert.deepEqual(C.subjectPlan(subs(8, 8, 8), 9, steps).ok, false);
assert.equal(C.subjectPlan([], 8, steps), null);
// limits: 58% misses 60 by 2, meets CAT; reserved category uses the lower line
const lim = id => C.LIMITS.find(x => x.id === id);
assert.deepEqual(C.check(58, lim('tcs'), false), { min: 60, ok: false, short: 2 });
assert.deepEqual(C.check(58, lim('cat'), false), { min: 50, ok: true, short: 0 });
assert.deepEqual(C.check(52, lim('rbi'), true), { min: 50, ok: true, short: 0 });
assert.equal(C.check(40, lim('powergrid'), true).ok, true);
assert.equal(C.check(59, lim('tcs'), true).ok, false);
// every source used by the script is also linked in the page's own table
const page = (await import('node:fs')).readFileSync(new URL('../tools/cgpa.html', import.meta.url), 'utf8');
for (const x of C.LIMITS) assert.ok(page.includes(`href="${x.url}"`), x.id);
console.log('cgpa: all checks passed');
