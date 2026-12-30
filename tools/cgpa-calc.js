/* CGPA maths for tools/cgpa.html. Tests: scripts/test-cgpa.mjs */
(function (root) {
'use strict';
const TEN = [['O',10],['A+',9],['A',8],['B+',7],['B',6],['C',5],['P',4],['F',0]];
// pct: the rule in that university's regulations; null when there is none to apply
const UNIS = {
  ugc:    { name: 'Any university (10-point, UGC letters)', max: 10, grades: TEN, pct: null },
  vtu22:  { name: 'VTU, 2022 scheme', max: 10, grades: TEN, pct: 'x10' },
  vtu21:  { name: 'VTU, older schemes (up to 2021)', max: 10, grades: TEN, pct: 'minus' },
  anna:   { name: 'Anna University, R2021', max: 10, grades: [['O',10],['A+',9],['A',8],['B+',7],['B',6],['C',5],['U',0]], pct: 'x10', skipFail: true },
  vit:    { name: 'VIT (FFCS)', max: 10, grades: [['S',10],['A',9],['B',8],['C',7],['D',6],['E',5],['F',0],['N',0]], pct: 'x10' },
  ktu:    { name: 'KTU, Kerala', max: 10, grades: null, pct: 'x10' },
  mumbai: { name: 'Mumbai University', max: 10, grades: [['O',10],['A+',9],['A',8],['B+',7],['B',6],['C',5],['D',4],['F',0]], pct: null, marks: true },
  own:    { name: 'I will type grade points', max: 10, grades: null, pct: null },
  four:   { name: '4-point GPA', max: 4, grades: [['A',4],['A-',3.7],['B+',3.3],['B',3],['B-',2.7],['C+',2.3],['C',2],['D',1],['F',0]], pct: null }
};
const RULES = {
  x10:   { label: 'CGPA × 10', to: c => c * 10, from: p => p / 10 },
  x95:   { label: 'CGPA × 9.5', to: c => c * 9.5, from: p => p / 9.5 },
  minus: { label: '(CGPA − 0.75) × 10', to: c => Math.max(0, (c - 0.75) * 10), from: p => p / 10 + 0.75 }
};
const round = n => Math.round((n + 1e-9) * 100) / 100;
const num = v => (v === '' || v === null || v === undefined) ? NaN : Number(v);

// rows: [{points, credits}]. Rows with a missing or wrong number are not counted.
function average(rows, max, skipZero) {
  let sum = 0, credits = 0, used = 0, skipped = 0, bad = 0;
  for (const r of rows) {
    const p = num(r.points), c = num(r.credits);
    if (!(p >= 0 && p <= max && c > 0 && c <= 400)) { bad++; continue; }
    if (skipZero && p === 0) { skipped++; continue; }
    sum += p * c; credits += c; used++;
  }
  return { value: credits ? round(sum / credits) : null, points: round(sum), credits: round(credits), used, skipped, bad };
}

// Average needed in the remaining credits. Rounded up, so that reaching it really reaches the target.
function needed(current, done, target, left, max) {
  const c = num(current), d = num(done), t = num(target), l = num(left);
  if (!(c >= 0 && c <= max && d >= 0 && t > 0 && t <= max && l > 0)) return null;
  const raw = (t * (d + l) - c * d) / l;
  return { gpa: Math.ceil(raw * 100 - 1e-7) / 100, possible: raw <= max + 1e-9, secured: raw <= 0, best: Math.floor((c * d + max * l) / (d + l) * 100 + 1e-7) / 100 };
}

const percent = (cgpa, rule) => RULES[rule].to(cgpa);
const fromPercent = (p, rule) => RULES[rule].from(p);

const api = { UNIS, RULES, average, needed, percent, fromPercent, round };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CgpaCalc = api;
})(this);
