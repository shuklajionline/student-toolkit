// Checks the "My week" card of the tools hub. Run: node scripts/test-my-week.mjs
import fs from 'node:fs';
import assert from 'node:assert';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const W = require('../tools/my-week.js'), C = require('../tools/cgpa-calc.js');

// the attendance sums must be the same as the calculator's
const page = fs.readFileSync(new URL('../tools/attendance.html', import.meta.url), 'utf8');
const A = new Function(page.slice(page.indexOf('const Attendance={'), page.indexOf("if(typeof document!=='undefined')")) + 'return Attendance')();
for (const min of [60, 66.67, 70, 75, 80, 85, 90, 100]) for (let h = 1; h <= 120; h++) for (let a = 0; a <= h; a++) {
  const r = A.status(a, h, A.share(min)), w = W.attendance(a, h, min);
  assert.deepStrictEqual([w.ok, w.pct, w.skip, w.need], [r.ok, r.pct, r.skip, r.need], `${a}/${h} at ${min}`);
}

const today = '2027-01-02', get = d => W.items(d, today, C);
assert.deepStrictEqual(get({}), []);
// by hand: 30 of 45 is 66.66%; (0.75*45 - 30) / 0.25 = 15 in a row. 40 of 44: 40/0.75 - 44 = 9 to skip
let [x] = get({ attSubjects: [{ name: 'Maths', a: 40, h: 44, min: 75 }, { name: 'Law', a: 30, h: 45, min: 75 }] });
assert.strictEqual(x.level, 'now');
assert.deepStrictEqual(x.lines, ['Law 66.66%: attend the next 15 classes', 'Maths 90.9%: you can skip 9 classes']);
// overall numbers, with 4 cancelled classes: 50 of 60 at 80% -> 50/0.8 - 60 = 2
[x] = get({ attState: { total: 64, attended: 50, ghost: 4, ghostOn: true, target: 80 } });
assert.strictEqual(x.lines[0], 'Overall 83.33%: you can skip 2 classes (your minimum 80%)');
// the calculator's own example and an empty form are not shown
assert.deepStrictEqual(get({ attState: { total: 100, attended: 80, target: 75 } }), []);
assert.deepStrictEqual(get({ attState: { total: 0, attended: 0, target: 75 } }), []);

// by hand: (8 * 120 - 7.4 * 80) / 40 = 9.2
const cg = o => ({ uni: 'ugc', sems: [[7.8, 22], [8.1, 22]], goal: ['7', '7.5', '80', '80'], ...o });
assert.deepStrictEqual(get({ cgpa: cg() }), [], 'example rows are not the student’s');
assert.strictEqual(get({ cgpa: cg({ goal: ['7.4', '8', '80', '40'] }) })[0].lines[0], 'Target 8: average SGPA 9.20 needed in the next 40 credits');
assert.match(get({ cgpa: cg({ goal: ['6', '9', '120', '40'] }) })[0].lines[0], /not possible.*7\.00/);
assert.strictEqual(get({ cgpa: cg({ sems: [['8', '20'], ['9', '20']] }) })[0].lines[0], 'CGPA 8.50 from 2 semesters');

// dates: passed and tomorrow are "now", within a week "soon", later or ticked not shown
const dates = [{ t: 'Fee', d: '2027-01-03' }, { t: 'Form', d: '2026-12-30' }, { t: 'Exam', d: '2027-01-09' }, { t: 'Far', d: '2027-01-10' }, { t: 'Old', d: '2027-01-02', done: true }, { t: 'Bad', d: '2027-02-30' }];
assert.deepStrictEqual(get({ dates }).map(i => [i.title, i.level, i.lines[0]]), [
  ['Form', 'now', 'Passed: 3 days ago, 30 Dec'], ['Fee', 'now', 'Due tomorrow, 3 Jan'], ['Exam', 'soon', 'Due in 7 days, 9 Jan']]);

const at = new Date(2026, 11, 24, 12).getTime();
assert.strictEqual(get({ letters: [{ title: 'Leave application', at }] })[0].next, 'No reply yet? Write a reminder');
assert.deepStrictEqual(get({ letters: [{ title: 'Old one', at: new Date(2026, 9, 1).getTime() }] }), []);
assert.deepStrictEqual(get({ campus: { example: true, colleges: [{ name: 'College A' }] }, career: { likes: [] } }), []);
assert.deepStrictEqual(get({ campus: { colleges: [{ name: 'Mine' }, { name: 'College B' }] } })[0].lines, ['Mine'], 'example name left out');
// damaged storage never breaks the card
for (const bad of [null, 5, 'x', {}, [null], [{}]]) get({ dates: bad, attState: bad, attSubjects: bad, cgpa: bad, letters: bad, career: bad, campus: bad });
console.log('my week: all checks passed');
