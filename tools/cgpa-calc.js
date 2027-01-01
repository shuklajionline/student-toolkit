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
  return { raw, gpa: Math.ceil(raw * 100 - 1e-7) / 100, possible: raw <= max + 1e-9, secured: raw <= 0, best: Math.floor((c * d + max * l) / (d + l) * 100 + 1e-7) / 100 };
}

// SGPA of each usable semester and the CGPA after it, in order
function running(rows, max) {
  const used = [], out = [];
  rows.forEach((r, i) => {
    const p = num(r.points), c = num(r.credits);
    if (!(p >= 0 && p <= max && c > 0 && c <= 400)) return;
    used.push(r);
    out.push({ sem: i + 1, sgpa: p, cgpa: average(used, max).value });
  });
  return out;
}

// A grade for each subject so that the semester averages at least "need".
// subs: [{credits, fixed}] where fixed is the grade point the student expects, or null.
// steps: passing grade points. The others get one common grade, then some are lowered by one step.
function subjectPlan(subs, need, steps) {
  const up = [...new Set(steps)].filter(p => p > 0).sort((a, b) => a - b);
  const list = subs.map(x => ({ c: num(x.credits), fixed: x.fixed === null || x.fixed === undefined || x.fixed === '' ? null : Number(x.fixed) }));
  const total = list.reduce((a, x) => a + (x.c > 0 ? x.c : 0), 0);
  if (!total) return null;
  const free = list.filter(x => x.c > 0 && x.fixed === null);
  const got = list.reduce((a, x) => a + (x.c > 0 && x.fixed !== null ? x.fixed * x.c : 0), 0);
  const want = need * total - 1e-7, freeCredits = free.reduce((a, x) => a + x.c, 0);
  let sum = got, ok = true;
  if (free.length) {
    let i = up.findIndex(p => got + p * freeCredits >= want);
    if (i < 0) { i = up.length - 1; ok = false; }
    free.forEach(x => { x.point = up[i]; sum += up[i] * x.c; });
    if (ok && i > 0) [...free].sort((a, b) => b.c - a.c).forEach(x => {
      const less = (up[i] - up[i - 1]) * x.c;
      if (sum - less >= want) { x.point = up[i - 1]; sum -= less; }
    });
  } else ok = got >= want;
  return { ok, average: round(sum / total), points: list.map(x => x.c > 0 ? (x.fixed !== null ? x.fixed : x.point) : null) };
}

// Published minimum marks in graduation. res: lower limit for SC/ST/PwBD; 0 = pass marks; null = none stated.
// Read through search of each official site on 2 January 2027. The table in cgpa.html repeats them.
const LIMITS = [
  { id: 'cat', name: 'CAT 2026 and the IIMs', min: 50, res: 45, note: 'Only the minimum to apply; selection asks far more.', url: 'https://iimcat.ac.in/per/g06/pub/32842/EForms/image/CAT2026/CAT_2026_Eligibility_26-07-26.pdf' },
  { id: 'tcs', name: 'TCS NQT hiring, 2024 to 2026 batches', min: 60, res: null, note: 'Also needs 60% in Class 10 and 12, and no pending backlog.', url: 'https://www.tcs.com/careers/india/tcs-all-india-nqt-hiring' },
  { id: 'powergrid', name: 'POWERGRID Engineer Trainee through GATE 2027', min: 60, res: 0, note: 'Engineering degree in the listed branches, and a GATE 2027 score.', url: 'https://powergrid.in/sites/default/files/job_opportunities_document/ET2027_Detailed_Advertisement_For%20Website_1.pdf' },
  { id: 'rbi', name: 'RBI Grade B (General), 2026 notice', min: 60, res: 50, note: 'Or a post-graduate degree with 55%. The next notice is not out.', url: 'https://opportunities.rbi.org.in/scripts/bs_viewcontent.aspx?Id=4997' },
  { id: 'nabard', name: 'NABARD Grade A (RDBS general), 2026 notice', min: 60, res: 55, note: 'Or a post-graduate degree with 55%. Other posts differ.', url: 'https://www.nabard.org/auth/writereaddata/CareerNotices/2144954755Final%20Advertisement%20Grade%20A%20-%202026.pdf' },
  { id: 'afcat', name: 'Air Force Flying Branch (AFCAT)', min: 60, res: null, note: 'Also needs 50% each in Maths and Physics in 10+2. Check the current notice.', url: 'https://afcat.cdac.in/AFCAT/careerAsPerQualification' }
];
// where one percentage stands against one limit
function check(pct, limit, reserved) {
  const min = reserved && limit.res !== null ? limit.res : limit.min;
  return { min, ok: pct >= min - 1e-9, short: min ? Math.max(0, round(min - pct)) : 0 };
}

const percent = (cgpa, rule) => RULES[rule].to(cgpa);
const fromPercent = (p, rule) => RULES[rule].from(p);

const api = { UNIS, RULES, LIMITS, average, needed, running, subjectPlan, check, percent, fromPercent, round };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CgpaCalc = api;
})(this);
