// Upcoming events from events.json (made once a day by scripts/build-events.mjs), and the warnings they cause.
const DAY = 86400e3, days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export async function loadEvents() { const r = await fetch('events.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(`error ${r.status}`); return r.json(); }
export const NAMES = { results: 'Results', board: 'Board meeting', ex: 'Ex-date', closed: 'Market closed', expiry: 'Expiry' };

// The next day the market is open after `day`.
export function nextOpen(ev, m, day) { for (let t = Date.parse(day) + DAY; ; t += DAY) { const d = new Date(t).toISOString().slice(0, 10); if (new Date(t).getUTCDay() % 6 && !ev.days.some((x) => x.kind === 'closed' && x.m === m && x.d === d)) return d; } }

// The nearest results date of a stock, for its pop-up.
export const nextResults = (ev, m, s, day) => ev?.days.find((x) => x.m === m && x.s === s && x.kind === 'results' && x.d >= day) || null;

// Reasons to be careful with a trade in stock s on `day`: events up to and including the next session.
export function warnings(ev, m, s, day, expiries = []) {
  if (!ev) return [];
  const until = nextOpen(ev, m, day), out = [], say = (d) => (d === day ? 'today' : d === until ? 'at the next session' : 'before the next session');
  for (const x of ev.days) if (x.m === m && x.s === s && x.d >= day && x.d <= until) {
    if (x.kind === 'results') out.push(`Results are due ${say(x.d)}. Price can jump past the stop.`);
    else if (x.kind === 'ex') out.push(`${x.note}: ex-date is ${say(x.d)}, so the price adjusts by itself.`);
    else out.push(`Board meeting ${say(x.d)}${x.note && x.note !== 'Board meeting' ? ` (${x.note.toLowerCase()})` : ''}.`);
  }
  const left = expiries.filter((e) => e >= day).map((e) => days(day, e))[0];
  if (m === 'in' && left !== undefined && left <= 4) out.push(left ? `Monthly futures and options end in ${left} day${left > 1 ? 's' : ''}.` : 'Monthly futures and options end today.');
  return out;
}

// Market-wide events from now until `hours` later. US events matter for India too.
export const soon = (ev, m, now, hours = 24) => (ev?.macro || []).filter((x) => x.t > now - 1800e3 && x.t < now + hours * 3600e3 && (x.m === m || m === 'in'));
