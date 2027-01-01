/* "My week" on tools/index.html: reads what the other tools saved on this device and says what to do next.
   It only reads their keys (same names and shapes as the tools use); the only key it writes is its own dates list.
   Tests: scripts/test-my-week.mjs */
(function (root) {
'use strict';
const DATES_KEY = 'stk_week_v1';
const LEVEL = { now: 0, soon: 1, ok: 2 };
const num = v => (v === '' || v === null || v === undefined) ? NaN : Number(v);
const text = (v, n) => typeof v === 'string' ? v.slice(0, n || 60) : '';
const classes = n => n + (n === 1 ? ' class' : ' classes');
const fmtPct = x => String(Math.round(x * 100) / 100);

// "2027-01-09" as a day number; NaN when it is not a real date
function day(s) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || '');
  if (!m) return NaN;
  const t = Date.UTC(+m[1], m[2] - 1, +m[3]);
  return new Date(t).toISOString().slice(0, 10) === s ? t / 864e5 : NaN;
}
const iso = n => new Date(n * 864e5).toISOString().slice(0, 10);
const localIso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const short = s => { const d = new Date(day(s) * 864e5); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()]; };

// same sums as the attendance calculator (checked against it in the test)
function attendance(a, h, min) {
  if (!(h > 0 && a >= 0 && a <= h && min > 0 && min <= 100)) return null;
  const t = Math.abs(min - 66.67) < 0.005 ? 2 / 3 : min / 100;
  const ok = a >= t * h - 1e-9, pct = Math.floor(a / h * 10000 + 1e-7) / 100;
  return { ok, pct, min, skip: ok ? Math.max(0, Math.floor(a / t - h + 1e-9)) : 0, need: ok ? 0 : t >= 1 ? Infinity : Math.ceil((t * h - a) / (1 - t) - 1e-9) };
}
const attLevel = r => !r.ok ? 'now' : r.skip ? 'ok' : 'soon';
const attLine = r => r.pct + '%: ' + (r.ok ? (r.skip ? 'you can skip ' + classes(r.skip) : 'do not miss the next class') : r.need === Infinity ? '100% is no longer possible' : 'attend the next ' + classes(r.need));

// today's classes, from the timetable the attendance calculator saves (w: classes on Mon to Sun)
function todayLine(raw, ranges, today) {
  const hit = k => (Array.isArray(ranges) ? ranges : []).some(r => r && r.k === k && today >= r.f && today <= r.t);
  if (hit('off') || hit('leave')) return null;
  const dow = (new Date(day(today) * 864e5).getUTCDay() + 6) % 7, must = [], free = [];
  (Array.isArray(raw) ? raw : []).forEach(s => {
    if (!s || !text(s.name) || !Array.isArray(s.w)) return;
    const n = (num(s.w[dow]) || 0) - (s.d === today ? num(s.n) || 0 : 0), h = num(s.h), a = num(s.a), min = num(s.min);
    if (!(n > 0 && h >= 0 && a >= 0 && a <= h && min > 0 && min <= 100)) return;
    const t = Math.abs(min - 66.67) < 0.005 ? 2 / 3 : min / 100;
    (a >= t * (h + n) - 1e-9 ? free : must).push(text(s.name, 40));
  });
  if (!must.length && !free.length) return null;
  return { must: must.length > 0, line: 'Today: ' + [must.length ? 'attend ' + must.join(', ') : '', free.length ? 'you can skip ' + free.join(', ') : ''].filter(Boolean).join('; ') };
}

function attendanceItem(state, subjects, plan, today) {
  const subs = (Array.isArray(subjects) ? subjects : []).map(s => {
    const r = s && text(s.name) && attendance(num(s.a), num(s.h), num(s.min));
    return r ? { name: text(s.name, 40), r } : null;
  }).filter(Boolean);
  const item = { tool: 'attendance', title: 'Attendance', href: '/tools/attendance.html' };
  if (subs.length) {
    subs.sort((x, y) => LEVEL[attLevel(x.r)] - LEVEL[attLevel(y.r)] || x.r.pct - y.r.pct);
    const short_ = subs.filter(s => !s.r.ok).length;
    item.level = attLevel(subs[0].r);
    item.lines = subs.slice(0, 3).map(s => s.name + ' ' + attLine(s.r));
    if (subs.length > 3) item.lines.push('+ ' + (subs.length - 3) + ' more saved');
    item.next = short_ ? 'Recover ' + (short_ === 1 ? subs[0].name : short_ + ' subjects') + ' first' : 'Mark today’s classes';
    const now = todayLine(subjects, plan && plan.off, today);
    if (now) { item.lines.unshift(now.line); if (now.must) item.level = 'now'; }
    return item;
  }
  if (!state) return null;
  const total = num(state.total), att = num(state.attended), cancelled = state.ghostOn ? num(state.ghost) || 0 : 0;
  // 80 of 100 with nothing else filled is the example the calculator starts with
  if (total === 100 && att === 80 && !cancelled && !state.planOn) return null;
  const min = state.target === 'custom' ? num(state.customTarget) : num(state.target === undefined ? 75 : state.target);
  const r = attendance(att, total - cancelled, min);
  if (!r) return null;
  item.level = attLevel(r);
  item.lines = ['Overall ' + attLine(r) + ' (your minimum ' + fmtPct(min) + '%)'];
  item.next = r.ok ? 'Mark today’s classes' : 'Plan the recovery';
  return item;
}

// the example rows that the CGPA calculator starts with: never shown as the student's own
const EX_SEMS = '7.8,22|8.1,22', EX_GOAL = '7|7.5|80|80';
function cgpaItem(s, C) {
  if (!s || !C || !C.UNIS[s.uni]) return null;
  const max = C.UNIS[s.uni].max;
  const item = { tool: 'cgpa', title: 'CGPA', href: '/tools/cgpa.html', level: 'ok' };
  if (Array.isArray(s.goal) && s.goal.join('|') !== EX_GOAL) {
    const [current, target, done, left] = s.goal, n = C.needed(current, done, target, left, max);
    if (n) {
      if (n.secured) { item.lines = ['Your target ' + num(target) + ' is already safe on average']; item.next = 'Keep the average up'; }
      else if (!n.possible) { item.level = 'soon'; item.lines = [num(target) + ' is not possible in ' + num(left) + ' credits; the best you can reach is ' + n.best.toFixed(2)]; item.next = 'Set a new target'; }
      else { item.lines = ['Target ' + num(target) + ': average SGPA ' + n.gpa.toFixed(2) + ' needed in the next ' + num(left) + ' credits']; item.next = 'Update after each result'; }
      return item;
    }
  }
  if (Array.isArray(s.sems) && s.sems.map(r => String(r)).join('|') !== EX_SEMS) {
    const a = C.average(s.sems.filter(Array.isArray).map(r => ({ points: r[0], credits: r[1] })), max);
    if (a.value !== null) { item.lines = ['CGPA ' + a.value.toFixed(2) + ' from ' + a.used + (a.used === 1 ? ' semester' : ' semesters')]; item.next = 'Set a target for next semester'; return item; }
  }
  return null;
}

function careerItem(p, plan) {
  const answers = p && Array.isArray(p.likes) && p.likes.length;
  const ticked = plan && plan.done && typeof plan.done === 'object' ? Object.values(plan.done).reduce((n, v) => n + (Array.isArray(v) ? v.length : 0), 0) : 0;
  if (!answers && !ticked) return null;
  return { tool: 'career', title: 'Career shortlist', href: '/tools/career-path-finder.html', level: 'ok',
    lines: [answers ? 'Your answers are saved' : 'Your comparison is saved'].concat(ticked ? [ticked + (ticked === 1 ? ' try-out task' : ' try-out tasks') + ' done'] : []), next: ticked ? 'Do the next task' : 'See this week’s step' };
}

// college predictor shortlist; CP is tools/cp/plan.js, which holds the sourced dates
function collegeItem(saved, meta, today, CP) {
  if (!Array.isArray(saved) || !saved.length) return null;
  const names = saved.map(id => text(meta && meta[id] && meta[id].name, 70)).filter(Boolean);
  const item = { tool: 'predictor', title: 'College shortlist', href: '/tools/college-predictor.html', level: 'ok',
    lines: [saved.length + (saved.length === 1 ? ' college saved' : ' colleges saved') + (names.length ? ': ' + names.slice(0, 2).join(', ') + (saved.length > 2 ? ' and more' : '') : '')], next: 'Open your plan and checklist' };
  const nx = CP && CP.nextDate(CP.examsFor(saved, meta || {}), today);
  if (nx) {
    const left = day(nx.item.date) - day(today);
    item.level = left <= 1 ? 'now' : left <= 7 ? 'soon' : 'ok';
    item.lines.push('Next date: ' + CP.EXAMS[nx.key].label + ', ' + nx.item.label + ', ' + short(nx.item.date) + ' (' + when(nx.item.date, today) + (nx.item.src === 'reported' ? '; reported, confirm it' : '') + ')');
  }
  return item;
}

// study abroad "My plan"; SA is study-abroad/plan.js, which holds the steps and their months
function abroadItem(plan, done, today, SA) {
  if (!SA || !plan || !/^[a-z-]+$/.test(plan.c || '') || !/^\d{4}-\d\d$/.test(plan.start || '')) return null;
  const mbbs = plan.c.indexOf('mbbs-in-') === 0;
  const name = plan.c === 'usa' || plan.c === 'uk' || plan.c === 'uae' ? 'the ' + plan.c.toUpperCase() : plan.c.replace('mbbs-in-', '').split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  const ticked = Array.isArray(done) ? done : [];
  const next = SA.steps({ slug: plan.c, mbbs, name }, plan.start, today.slice(0, 7)).find(s => !ticked.includes(s.id));
  if (!next) return null;
  return { tool: 'abroad', title: 'Study plan: ' + name, href: '/tools/study-abroad-finder.html', level: next.away <= 0 ? 'soon' : 'ok',
    lines: ['Next step (' + (next.away < 0 ? 'do it now' : MONTHS[+next.month.slice(5) - 1] + ' ' + next.month.slice(0, 4)) + '): ' + next.text], next: 'Tick it off in your plan' };
}

// "check before you pay" ticks on Check my college: 1 means the student has seen that proof
function payItems(saved) {
  if (!saved || typeof saved !== 'object') return null;
  return Object.values(saved).filter(e => e && text(e.name) && Array.isArray(e.marks) && e.marks.some(m => m === 0 || m === 1 || m === 2)).slice(0, 2).map(e => {
    const seen = e.marks.filter(m => m === 1).length, refused = e.marks.filter(m => m === 2).length, name = text(e.name, 60);
    return { tool: 'pay', title: 'Before you pay', href: '/tools/check-my-college.html?q=' + encodeURIComponent(name) + '#proofs', level: refused ? 'soon' : 'ok',
      lines: [name + ': ' + seen + (seen === 1 ? ' proof' : ' proofs') + ' seen' + (refused ? ', ' + refused + ' refused' : '')], next: 'See what is still missing' };
  });
}

// no amounts here: a phone may be shared, and this card can be sent on WhatsApp
function salaryItem(s) {
  if (!s || !s.v || !(num(s.v.ctc) > 0)) return null;
  return { tool: 'salary', title: 'Job offer', href: '/tools/salary-calculator.html', level: 'ok', lines: ['Your offer numbers are saved'], next: 'See what is left each month' };
}

function campusItem(d) {
  if (!d || d.example || !Array.isArray(d.colleges)) return null;
  const names = d.colleges.map(c => c && text(c.name, 40).trim()).filter(n => n && !/^College [A-D]$/.test(n));
  if (!names.length) return null;
  return { tool: 'campus', title: 'College comparison', href: '/tools/campus-insider.html', level: 'ok', lines: [names.join(', ')], next: 'Ask a senior before you decide' };
}

function letterItem(hist, today) {
  const x = Array.isArray(hist) ? hist[0] : null;
  if (!x || !text(x.title) || !(x.at > 0) || isNaN(new Date(x.at).getTime())) return null;
  const on = localIso(new Date(x.at)), age = day(today) - day(on);
  if (!(age >= 0 && age <= 30)) return null;
  return { tool: 'letter', title: 'Last letter', href: '/tools/letter-writer.html', level: age >= 7 ? 'soon' : 'ok',
    lines: [text(x.title, 80) + ', made on ' + short(on)], next: age >= 7 ? 'No reply yet? Write a reminder' : 'Open the letter writer' };
}

// dates the student added here, tidy and in order
function cleanDates(list) {
  return (Array.isArray(list) ? list : []).filter(x => x && text(x.t).trim() && !isNaN(day(x.d)))
    .map(x => ({ t: text(x.t).trim(), d: x.d, done: !!x.done })).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0).slice(0, 50);
}
function when(d, today) {
  const n = day(d) - day(today);
  return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 1 ? 'in ' + n + ' days' : n === -1 ? 'yesterday' : -n + ' days ago';
}
function dateItems(dates, today) {
  return cleanDates(dates).filter(x => !x.done && day(x.d) - day(today) <= 7).map(x => {
    const n = day(x.d) - day(today);
    return { tool: 'date', title: x.t, href: '#weekDates', level: n <= 1 ? 'now' : 'soon',
      lines: [(n < 0 ? 'Passed: ' : 'Due ') + when(x.d, today) + ', ' + short(x.d)], next: n < 0 ? 'Tick it off or remove it' : 'See your dates' };
  });
}

// data: what was read from storage. Returns the cards, most urgent first.
function items(data, today, libs) {
  const { C, CP, SA } = libs || {};
  const out = [];
  const add = f => { try { const v = f(); if (v) out.push(...[].concat(v)); } catch (e) { /* one damaged entry must not hide the rest */ } };
  add(() => dateItems(data.dates, today));
  add(() => attendanceItem(data.attState, data.attSubjects, data.attPlan, today));
  add(() => cgpaItem(data.cgpa, C));
  add(() => letterItem(data.letters, today));
  add(() => collegeItem(data.saved, data.savedMeta, today, CP));
  add(() => abroadItem(data.saPlan, data.saDone, today, SA));
  add(() => payItems(data.pay));
  add(() => careerItem(data.career, data.careerPlan));
  add(() => salaryItem(data.salary));
  add(() => campusItem(data.campus));
  return out.sort((a, b) => LEVEL[a.level] - LEVEL[b.level]);
}

const api = { DATES_KEY, day, iso, attendance, cleanDates, when, short, items };
if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

const $ = i => document.getElementById(i);
if (!$('week')) return;
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const read = () => {
  const saPlan = get('sa_plan');
  return { dates: get(DATES_KEY), attState: get('attStateV3'), attSubjects: get('attSubjects'), attPlan: get('attPlanV1'), cgpa: get('stk_cgpa_v2'),
    letters: get('lw_hist'), career: get('careerV1'), careerPlan: get('careerPlanV1'), campus: get('campusCompare1'),
    saved: get('cp_saved'), savedMeta: get('cp_saved_meta'), saPlan, saDone: saPlan && get('sa_done_' + saPlan.c), pay: get('payCheck1'), salary: get('salaryV1') };
};
let dates = [], share = '', today = localIso(new Date());

const STARTERS = [
  ['Attendance', 'Save your subjects and see which one is short.', 'Add subjects', '/tools/attendance.html'],
  ['CGPA', 'Put in a target and see the SGPA you need.', 'Set a target', '/tools/cgpa.html'],
  ['Dates', 'Add an exam or a fee last date. It shows here as it comes near.', 'Add a date', '#weekDates']
];
function card(level, title, lines, next, href) {
  const li = el('li', 'wk-card ' + level), a = el('a', 'wk-go', next);
  a.href = href;
  li.append(el('h3', '', title), ...lines.map(l => el('p', '', l)), a);
  return li;
}
function draw() {
  today = localIso(new Date());
  dates = cleanDates(get(DATES_KEY));
  const list = items(read(), today, { C: root.CgpaCalc, CP: root.CPPlan, SA: root.SA_PLAN });
  const urgent = list.filter(i => i.level !== 'ok').length;
  const tag = { now: 'Do now: ', soon: 'Coming up: ', ok: '' };
  $('weekCards').replaceChildren(...(list.length ? list.map(i => card(i.level, tag[i.level] + i.title, i.lines, i.next, i.href))
    : STARTERS.map(s => card('ok', s[0], [s[1]], s[2], s[3]))));
  $('weekState').textContent = !list.length ? 'Nothing saved yet on this device. Start with one of these.'
    : urgent ? urgent + (urgent === 1 ? ' thing needs' : ' things need') + ' you this week.' : 'Nothing urgent. Here is what you have saved.';
  $('weekJump').textContent = !list.length ? 'My week: keep your dates and numbers in one place' : urgent ? 'My week: ' + urgent + (urgent === 1 ? ' thing needs you' : ' things need you') : 'My week: see what you saved';
  $('weekShare').hidden = !list.length;
  share = list.length ? 'My week\n' + list.map(i => '• ' + i.title + ': ' + i.lines.join('; ')).join('\n') + '\nMake yours: https://studenttoolkit.online/tools/#week' : '';
  strip(); rows();
}
function strip() {
  const from = day(today);
  $('weekStrip').replaceChildren(...Array.from({ length: 7 }, (_, i) => {
    const d = iso(from + i), n = dates.filter(x => x.d === d && !x.done).length, li = el('li', (n ? 'has' : '') + (i ? '' : ' today'));
    li.append(el('span', '', i ? WEEKDAYS[new Date((from + i) * 864e5).getUTCDay()] : 'Today'), el('b', '', String(new Date((from + i) * 864e5).getUTCDate())), el('small', '', n ? n + ' due' : '–'));
    return li;
  }));
}
function rows() {
  $('weekList').replaceChildren(...dates.map((x, i) => {
    const li = el('li', x.done ? 'done' : ''), lab = el('label'), box = el('input'), span = el('span', '', x.t), small = el('small', '', short(x.d) + ', ' + when(x.d, today)), del = el('button', 'wk-del', 'Remove');
    box.type = 'checkbox'; box.checked = x.done; box.dataset.i = i;
    del.type = 'button'; del.dataset.del = i; del.setAttribute('aria-label', 'Remove ' + x.t);
    span.append(small); lab.append(box, span); li.append(lab, del);
    return li;
  }));
}
function keep(msg) {
  try { localStorage.setItem(DATES_KEY, JSON.stringify(dates)); } catch (e) { msg = 'This browser did not allow saving.'; }
  $('weekDone').textContent = msg || '';
  draw();
}
$('weekForm').addEventListener('submit', e => {
  e.preventDefault();
  const t = $('weekWhat').value.trim(), d = $('weekWhen').value;
  if (!t || isNaN(day(d))) { $('weekDone').textContent = 'Write what it is and pick the date.'; return; }
  if (dates.length >= 50) { $('weekDone').textContent = 'The list is full. Remove an old date first.'; return; }
  dates = cleanDates(dates.concat({ t, d }));
  $('weekForm').reset();
  keep('Saved on this device.');
});
$('weekKinds').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { $('weekWhat').value = b.textContent + ': '; $('weekWhat').focus(); } });
$('weekList').addEventListener('change', e => { const i = e.target.dataset.i; if (i === undefined) return; dates[i].done = e.target.checked; keep(); const box = $('weekList').querySelector('[data-i="' + i + '"]'); if (box) box.focus(); });
$('weekList').addEventListener('click', e => { const i = e.target.dataset.del; if (i === undefined) return; dates.splice(+i, 1); keep('Removed.'); $('weekWhat').focus(); });
$('weekWa').addEventListener('click', () => { if (share) open('https://wa.me/?text=' + encodeURIComponent(share), '_blank', 'noopener'); });
$('weekCopy').addEventListener('click', () => { if (!share) return; (navigator.clipboard ? navigator.clipboard.writeText(share) : Promise.reject()).then(() => { $('weekShared').textContent = 'Copied.'; }, () => { $('weekShared').textContent = 'Copy did not work in this browser.'; }); });
// fresh again after coming back from a tool, or when a tool saves in another tab
addEventListener('pageshow', draw);
addEventListener('storage', draw);
addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
$('week').hidden = false;
$('weekJump').parentNode.hidden = false;
draw();
})(this);
