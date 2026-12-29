// Collects dates that can move prices: node scripts/build-events.mjs   (the daily GitHub job runs it)
// Writes stock-scanner/events.json: { made, days: [{ d, m, s, kind, note }], macro: [{ t, m, name, why, tentative }] }
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import INDIA from '../workers/market-proxy/symbols.js';
import US from '../workers/market-proxy/symbols-us.js';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'stock-scanner', 'events.json');
const MONTHS = 'JanFebMarAprMayJunJulAugSepOctNovDec', DAY = 86400e3, AHEAD = 60;
const iso = (s) => { const m = String(s).match(/^(\d\d)-(\w{3})-(\d{4})$/); return m && `${m[3]}-${String(MONTHS.indexOf(m[2]) / 3 + 1).padStart(2, '0')}-${m[1]}`; };
export const newYork = (d, time) => { const utc = Date.parse(`${d}T${time}:00Z`), h = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(utc); return utc + ((new Date(utc).getUTCHours() - h + 24) % 24) * 3600e3; };
const india = (d, time) => Date.parse(`${d}T${time}:00+05:30`);

// Official schedules, published once a year. Add the next year's dates when they come out:
// RBI: rbi.org.in press release on the MPC calendar. Fed: federalreserve.gov/monetarypolicy/fomccalendars.htm. US data: White House "Principal Federal Economic Indicators" 2027. Holidays: NSE circular 179/2026 and NYSE.
const RBI = ['2027-02-05'];
const FED = ['2026-12-09', '2027-01-27', '2027-03-17', '2027-04-28', '2027-06-09', '2027-07-28', '2027-09-15', '2027-10-27', '2027-11-17'];
const CPI = '2027-01-13 2027-02-11 2027-03-10 2027-04-13 2027-05-12 2027-06-10 2027-07-14 2027-08-11 2027-09-14 2027-10-14 2027-11-10 2027-12-10'.split(' ');
const JOBS = '2027-01-08 2027-02-05 2027-03-05 2027-04-02 2027-05-07 2027-06-04 2027-07-02 2027-08-06 2027-09-03 2027-10-08 2027-11-05 2027-12-03'.split(' ');
const CLOSED = {
  in: { '2027-01-26': 'Republic Day', '2027-03-10': 'Id-Ul-Fitr', '2027-03-22': 'Holi', '2027-03-26': 'Good Friday', '2027-04-14': 'Ambedkar Jayanti', '2027-04-15': 'Ram Navami', '2027-04-19': 'Mahavir Jayanti', '2027-05-17': 'Bakri Id', '2027-06-16': 'Muharram', '2027-10-29': 'Diwali (short Muhurat session only)' },
  us: { '2027-01-01': "New Year's Day", '2027-01-18': 'Martin Luther King Jr. Day', '2027-02-15': "Washington's Birthday", '2027-03-26': 'Good Friday', '2027-05-31': 'Memorial Day', '2027-06-18': 'Juneteenth', '2027-07-05': 'Independence Day', '2027-09-06': 'Labor Day', '2027-11-25': 'Thanksgiving', '2027-12-24': 'Christmas' },
};
export function macro() {
  const plus = (d, n) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10);
  return [
    ...RBI.map((d) => ({ t: india(d, '10:00'), m: 'in', name: 'RBI interest rate decision', why: 'Moves banks, finance, property and car stocks within minutes.' })),
    { t: india('2027-02-01', '11:00'), m: 'in', name: 'Union Budget', why: 'Tax and spending changes can move the whole Indian market.', tentative: 'Usually 1 February. Check the official date.' },
    ...FED.map((d) => ({ t: newYork(d, '14:00'), m: 'us', name: 'US Fed interest rate decision', why: 'Moves US stocks at once and Indian stocks at the next open.' })),
    ...FED.map((d) => ({ t: newYork(plus(d, 21), '14:00'), m: 'us', name: 'US Fed meeting minutes', why: 'Details of the last meeting can change what traders expect on rates.' })),
    ...CPI.map((d) => ({ t: newYork(d, '08:30'), m: 'us', name: 'US inflation (CPI)', why: 'A surprise changes rate expectations and moves most stocks.' })),
    ...JOBS.map((d) => ({ t: newYork(d, '08:30'), m: 'us', name: 'US jobs report', why: 'A surprise changes rate expectations and moves most stocks.' })),
  ].sort((a, b) => a.t - b.t);
}

async function json(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${new URL(url).hostname} HTTP ${r.status}`);
  return r.json();
}
const NSE = 'https://www.nseindia.in/api/', want = { in: new Set(INDIA), us: new Set(US) };
async function indiaResults() {
  const list = await json(`${NSE}event-calendar`); if (!Array.isArray(list)) throw new Error('NSE event calendar changed');
  return list.filter((x) => want.in.has(x.symbol) && iso(x.date)).map((x) => ({ d: iso(x.date), m: 'in', s: x.symbol, kind: /Financial Results/.test(x.purpose) ? 'results' : 'board', note: x.purpose.split('/').filter((p) => !/Financial Results|Other business/.test(p)).join(', ') || (/Financial Results/.test(x.purpose) ? '' : 'Board meeting') }));
}
async function indiaActions(from, to) {
  const f = (d) => d.split('-').reverse().join('-');
  const list = await json(`${NSE}corporates-corporateActions?index=equities&from_date=${f(from)}&to_date=${f(to)}`); if (!Array.isArray(list)) throw new Error('NSE corporate actions changed');
  return list.filter((x) => x.series === 'EQ' && want.in.has(x.symbol) && iso(x.exDate)).map((x) => ({ d: iso(x.exDate), m: 'in', s: x.symbol, kind: 'ex', note: x.subject.replace(/\s+/g, ' ').trim() }));
}
async function usResults(from) {
  const days = Array.from({ length: AHEAD }, (_, i) => new Date(Date.parse(from) + i * DAY)).filter((d) => d.getUTCDay() % 6).map((d) => d.toISOString().slice(0, 10)), out = [];
  const work = async () => { for (let d; (d = days.shift());) for (const x of (await json(`https://api.nasdaq.com/api/calendar/earnings?date=${d}`)).data?.rows || []) { const s = x.symbol.replace(/[./]/g, '-'); if (want.us.has(s)) out.push({ d, m: 'us', s, kind: 'results', note: { 'time-pre-market': 'Before the market opens', 'time-after-hours': 'After the market closes' }[x.time] || 'Expected date, may change' }); } };
  await Promise.all(Array.from({ length: 5 }, work));
  if (!out.length) throw new Error('Nasdaq returned no results dates');
  return out;
}

export async function build() {
  const today = new Date(Date.now() + 19800e3).toISOString().slice(0, 10), past = new Date(Date.parse(today) - 2 * DAY).toISOString().slice(0, 10), to = new Date(Date.parse(today) + AHEAD * DAY).toISOString().slice(0, 10);
  let old = { days: [] }; try { old = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { /* first run */ }
  const got = { made: { ...old.made } }, days = [];
  // If a source fails, its last known dates stay and the page shows how old they are.
  for (const [name, load, mine] of [['nse', indiaResults, (x) => x.m === 'in' && ['results', 'board'].includes(x.kind)], ['actions', () => indiaActions(today, to), (x) => x.kind === 'ex'], ['nasdaq', () => usResults(past), (x) => x.m === 'us' && x.kind === 'results']]) {
    const kept = (old.days || []).filter(mine);
    try { const now = await load(); days.push(...now, ...kept.filter((x) => x.d >= past && x.d <= today && !now.some((y) => y.s === x.s && y.kind === x.kind))); got.made[name] = today; }
    catch (e) { console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}${name} dates not updated, keeping ${got.made[name] || 'nothing'}: ${e.message}`); days.push(...kept); }
  }
  for (const [m, list] of Object.entries(CLOSED)) for (const [d, note] of Object.entries(list)) days.push({ d, m, s: '', kind: 'closed', note });
  const out = { made: got.made, days: days.filter((x) => x.d >= past).sort((a, b) => a.d.localeCompare(b.d) || a.m.localeCompare(b.m) || a.s.localeCompare(b.s)), macro: macro().filter((x) => x.t > Date.now() - 2 * DAY) };
  fs.writeFileSync(FILE, JSON.stringify(out));
  console.log(`events: ${out.days.length} dates, ${out.macro.length} market-wide`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await build();
