// Checks the attendance calculator's maths against a class-by-class count. Run: node scripts/test-attendance.mjs
import fs from 'node:fs';
import assert from 'node:assert';
const html = fs.readFileSync(new URL('../tools/attendance.html', import.meta.url), 'utf8');
const src = html.slice(html.indexOf('const Attendance={'), html.indexOf("if(typeof document!=='undefined')"));
const { Attendance: A, Week: W } = new Function(src + 'return { Attendance, Week }')();

// exact integer test: is a/h at least p/q?
const targets = [[75, 3, 4], [80, 4, 5], [85, 17, 20], [66.67, 2, 3], [70, 7, 10], [90, 9, 10]];
let n = 0;
for (const [pct, p, q] of targets) {
  const ok = (a, h) => a * q >= p * h, t = A.share(pct);
  for (let h = 1; h <= 200; h++) for (let a = 0; a <= h; a++) {
    let skip = 0, need = 0;
    if (ok(a, h)) while (ok(a, h + skip + 1)) skip++;
    else while (!ok(a + need, h + need)) need++;
    const r = A.status(a, h, t);
    assert.deepStrictEqual([r.ok, r.skip, r.need], [ok(a, h), skip, need], `${a}/${h} at ${pct}`);
    n++;
  }
  for (let h = 0; h <= 40; h++) for (let a = 0; a <= h; a++) for (let left = 1; left <= 25; left++) {
    let max = -1;
    for (let s = 0; s <= left; s++) if (ok(a + left - s, h + left)) max = s;
    const got = A.plan(a, h, t, left, 0).maxSkip;
    assert.ok(max < 0 ? got < 0 : got === max, `plan ${a}/${h}+${left} at ${pct}: ${got} not ${max}`);
  }
}
// worked by hand: 80/100 -> skip 6; 60/100 -> attend 60; 94/117 -> 80.34%, skip 8; 100% after a miss
assert.deepStrictEqual(A.status(80, 100, 0.75), { ok: true, pct: 80, skip: 6, need: 0 });
assert.strictEqual(A.status(60, 100, 0.75).need, 60);
assert.deepStrictEqual(A.status(94, 117, 0.75), { ok: true, pct: 80.34, skip: 8, need: 0 });
assert.strictEqual(A.status(9, 10, 1).need, Infinity);
assert.strictEqual(A.pct(7499999, 10000000), 74.99);
assert.strictEqual(A.status(1, 0, 0.75), null);
// timetable: dates, worked by hand. 2 Jan 2027 is a Saturday, 4 Jan a Monday
assert.deepStrictEqual([W.day('2027-01-02'), W.day('2027-01-04'), W.add('2027-01-31', 1), W.add('2027-02-28', 1)], [5, 0, '2027-02-01', '2027-03-01']);
const sub = { w: [1, 0, 2, 0, 0, 0, 0] }; // 1 on Monday, 2 on Wednesday
const free = [{ k: 'off', f: '2027-01-13', t: '2027-01-13' }, { k: 'leave', f: '2027-01-11', t: '2027-01-11' }];
const list = W.classes(sub, '2027-01-04', '2027-01-17', free);
assert.deepStrictEqual(list, [{ d: '2027-01-04', n: 1, leave: false }, { d: '2027-01-06', n: 2, leave: false }, { d: '2027-01-11', n: 1, leave: true }]);
// classes marked today are not counted again
assert.strictEqual(W.classes({ w: sub.w, d: '2027-01-06', n: 1 }, '2027-01-06', '2027-01-06', [])[0].n, 1);
assert.strictEqual(W.classes({ w: sub.w, d: '2027-01-06', n: 5 }, '2027-01-06', '2027-01-06', []).length, 0);
assert.strictEqual(W.kind('2027-01-13', [...free, { k: 'leave', f: '2027-01-12', t: '2027-01-14' }]), 'off');
// 30 of 40, 4 classes to come, 1 on leave: 33 of 44 = 75%, nothing more to spare
assert.deepStrictEqual(W.forecast(30, 40, 0.75, list), { all: 4, leave: 1, end: 75, noLeave: 77.27, ok: true, okNoLeave: true, spare: 0 });
// 29 of 40: 32 of 44 = 72.72% with leave, exactly 75% without it
assert.deepStrictEqual(W.forecast(29, 40, 0.75, list), { all: 4, leave: 1, end: 72.72, noLeave: 75, ok: false, okNoLeave: true, spare: -1 });
// never more spare classes than are left to attend
assert.strictEqual(W.forecast(95, 100, 0.75, list).spare, 3);
// 7 of 10 needs 2 in a row: 8/11, then 9/12 on Wednesday 6 January
assert.deepStrictEqual(W.recover(7, 10, 0.75, list), { d: '2027-01-06', need: 2, missed: 0, pct: 75 });
// the leave on the way counts as missed
const long = W.classes(sub, '2027-01-11', '2027-01-31', []).map(x => ({ ...x, leave: x.d === '2027-01-11' }));
// by hand: 7/11 (leave), 8/12, 9/13, 10/14, 11/15, 12/16 = 75% on Wednesday 20 January
assert.deepStrictEqual(W.recover(7, 10, 0.75, long), { d: '2027-01-20', need: 5, missed: 1, pct: 75 });
assert.strictEqual(W.recover(8, 10, 0.75, list), null);
assert.strictEqual(W.recover(1, 10, 0.75, list), false);
console.log(`attendance maths ok (${n} cases)`);
