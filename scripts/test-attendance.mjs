// Checks the attendance calculator's maths against a class-by-class count. Run: node scripts/test-attendance.mjs
import fs from 'node:fs';
import assert from 'node:assert';
const html = fs.readFileSync(new URL('../tools/attendance.html', import.meta.url), 'utf8');
const src = html.slice(html.indexOf('const Attendance={'), html.indexOf("if(typeof document!=='undefined')"));
const A = new Function(src + 'return Attendance')();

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
console.log(`attendance maths ok (${n} cases)`);
