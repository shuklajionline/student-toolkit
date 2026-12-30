// The FII and DII panel. Live figures come from the site's Worker; the daily GitHub job's copy in base.json is the fallback.
const API = 'https://student-toolkit-market.rs2584328.workers.dev/flows';
const EVERY = 300000, KEEP = 'loom-flows';

// Newest day first, one row per day. A later list wins for the same day.
export function merge(...lists) {
  const days = new Map();
  for (const x of lists.flat()) if (x && /^\d{4}-\d\d-\d\d$/.test(x.day) && Number.isFinite(x.fii) && Number.isFinite(x.dii)) days.set(x.day, { day: x.day, fii: x.fii, dii: x.dii });
  return [...days.values()].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 20);
}

const nice = (day) => new Date(day + 'T12:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const trading = (day, closed) => ![0, 6].includes(new Date(day + 'T12:00:00Z').getUTCDay()) && !closed.has(day);

// Says whether the newest figures are today's. An older day is never called today.
export function say(day, now, closed = new Set()) {
  const today = new Date(now + 19800000).toISOString().slice(0, 10);
  if (day === today) return `Today's figures, ${nice(day)}.`;
  let last = today;
  do last = new Date(Date.parse(last + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10); while (!trading(last, closed));
  const why = trading(today, closed) ? "Today's figures are not out yet. NSE usually publishes them in the evening." : 'The Indian market is closed today.';
  return `${why} These are for ${nice(day)}.${day < last ? ` Figures for ${nice(last)} could not be read yet.` : ''}`;
}

let rows = [], closed = new Set(), checked = 0, failed = false, waiting = true, onNew = () => {};

// Gives the scanner the newest figures for its top bar and score.
export function apply(base) {
  if (base?.cash && rows[0]?.day >= base.cash.day) base.cash = rows[0];
}

const money = (n) => `<b class="${n >= 0 ? 'u' : 'd'}">${n >= 0 ? '+' : '−'}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')} cr</b>`;
const clock = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });

function draw() {
  const box = document.getElementById('fd'); if (!box) return;
  const x = rows[0];
  box.querySelector('.fds').textContent = x ? say(x.day, Date.now(), closed) : waiting ? 'Loading the figures.' : 'The figures could not be loaded. Try again later.';
  box.querySelector('.fdn').innerHTML = x ? [['FII', 'Foreign institutions', x.fii], ['DII', 'Indian institutions', x.dii], ['Both together', 'FII plus DII', x.fii + x.dii]]
    .map(([k, who, n]) => `<div><span>${k} net</span>${money(n)}<small>${who} ${n >= 0 ? 'bought' : 'sold'} more than they ${n >= 0 ? 'sold' : 'bought'}</small></div>`).join('') : '';
  box.querySelector('tbody').innerHTML = rows.slice(0, 10).map((r) => `<tr><th scope="row">${nice(r.day)}</th><td>${money(r.fii)}</td><td>${money(r.dii)}</td><td>${money(r.fii + r.dii)}</td></tr>`).join('');
  box.querySelector('.fdc').textContent = (failed ? 'The live check did not work just now, so these are the last saved figures.' : waiting ? 'Checking with NSE.' : 'The live check worked.') + (checked ? ` NSE last read: ${clock(checked)} IST.` : '');
}

async function check() {
  try {
    const x = await fetch(API, { signal: AbortSignal.timeout(12000) }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    if (!merge(x).length) throw new Error('bad figures');
    rows = merge(rows, x); checked = x.checked; failed = !!x.stale;
    try { localStorage.setItem(KEEP, JSON.stringify(rows)); } catch {}
  } catch { failed = true; }
  waiting = false; draw(); onNew();
}

export async function startFlows(changed) {
  onNew = changed;
  try { rows = merge(JSON.parse(localStorage.getItem(KEEP)) || []); } catch {}
  const get = (file) => fetch(file, { cache: 'no-cache' }).then((r) => r.json()).catch(() => ({}));
  const [base, events] = await Promise.all([get('base.json'), get('events.json')]);
  rows = merge(rows, base.flows || [], base.cash, rows.slice(0, 1));
  closed = new Set((events.days || []).filter((d) => d.m === 'in' && d.kind === 'closed').map((d) => d.d));
  draw(); check();
  setInterval(() => { if (!document.hidden) check(); }, EVERY);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}
