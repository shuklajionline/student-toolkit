// Once-a-day data for the Nifty 50, Bank Nifty and Sensex looms: node scripts/build-indexes.mjs
// Writes stock-scanner/indexes.json: the member stocks, how to work out a live Sensex from its members, and option prices at the last close.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nse from './nse-fo.js';
import { FRAMES, group, record } from '../stock-scanner/technicals.js';
import SYMBOLS from '../workers/market-proxy/symbols.js';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'stock-scanner', 'indexes.json');
const UA = { 'User-Agent': 'Mozilla/5.0' };
// BSE's list cannot be read by a script. Check it after each half-yearly review (June and December), and set SINCE to the day it took effect.
const SENSEX = 'ADANIPORTS ASIANPAINT AXISBANK BAJAJFINSV BAJFINANCE BEL BHARTIARTL ETERNAL HCLTECH HDFCBANK HINDUNILVR ICICIBANK INDIGO INFY ITC KOTAKBANK LT M&M MARUTI NTPC POWERGRID RELIANCE SBIN SHRIRAMFIN SUNPHARMA TATASTEEL TCS TECHM TITAN ULTRACEMCO'.split(' ');
const SINCE = '2026-12-21';
const ist = (t) => new Date(t + 19800e3).toISOString().slice(0, 10);

async function get(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw Object.assign(new Error(`${new URL(url).hostname}: HTTP ${r.status}`), { status: r.status });
  return Buffer.from(await r.arrayBuffer());
}

async function members(name, min, max) {
  const rows = (await get(`https://www.niftyindices.com/IndexConstituent/ind_${name}list.csv`)).toString('utf8').trim().split(/\r?\n/).map((l) => l.split(','));
  const at = rows[0].indexOf('Symbol'), list = rows.slice(1).map((r) => r[at]);
  if (at < 0 || list.length < min || list.length > max) throw new Error(`${name}: the member list looks wrong`);
  const lost = list.filter((s) => !SYMBOLS.includes(s)); if (lost.length) console.log(`${name}: no prices for ${lost.join(' ')}`);
  return list;
}

async function bars(symbol) {
  const x = JSON.parse(await get(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1m&range=7d`)).chart.result[0], q = x.indicators.quote[0].close;
  return new Map(x.timestamp.map((t, i) => [t, q[i]]).filter(([t, c]) => c > 0 && t % 60 === 0 && ist(t * 1000) >= SINCE));
}

// An index is a fixed sum of its members' prices until its next review. Least squares finds that sum.
export function solve(rows, level) {
  const n = rows[0].length, A = Array.from({ length: n }, () => Array(n + 1).fill(0)), scale = rows[0].slice();
  rows.forEach((r, k) => { for (let i = 0; i < n; i++) { const a = r[i] / scale[i]; A[i][n] += a * level[k]; for (let j = 0; j < n; j++) A[i][j] += (a * r[j]) / scale[j]; } });
  for (let i = 0; i < n; i++) A[i][i] += 1e-8 * rows.length; // keeps similar stocks from cancelling out
  for (let i = 0; i < n; i++) {
    let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
    [A[i], A[p]] = [A[p], A[i]];
    for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; }
  }
  return A.map((r, i) => r[n] / r[i] / scale[i]);
}

async function sensexSum() {
  const index = await bars('^BSESN'), got = await Promise.all(SENSEX.map((s) => bars(s + '.NS')));
  const times = [...index.keys()].filter((t) => got.every((g) => g.has(t))).sort((a, b) => a - b), days = [...new Set(times.map((t) => ist(t * 1000)))];
  if (times.length < 600) throw new Error(`only ${times.length} matching prices since ${SINCE}`);
  const row = (t) => got.map((g) => g.get(t)), dot = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0);
  // Honest check: work it out without the last day, then follow the last day the way the page does, starting 15 minutes behind.
  const lastDay = days.findLast((d) => times.filter((t) => ist(t * 1000) === d).length > 40), before = times.filter((t) => ist(t * 1000) < lastDay), test = times.filter((t) => ist(t * 1000) === lastDay);
  const w = solve(before.map(row), before.map((t) => index.get(t))), gap = (t) => index.get(t) - dot(w, row(t));
  const miss = test.slice(15).map((t, i) => Math.abs(gap(t) - gap(test[i])) / index.get(t) * 100).sort((a, b) => a - b);
  const err = miss[Math.floor(miss.length * 0.95)];
  console.log(`Sensex sum: ${times.length} prices, ${days.length} days; tested on ${lastDay}, 95% of values within ${err?.toFixed(3)}%`);
  if (!(err < 0.05)) throw new Error('the Sensex sum is not accurate enough');
  const all = solve(times.map(row), times.map((t) => index.get(t)));
  return { from: SINCE, err: +err.toFixed(3), sum: Object.fromEntries(SENSEX.map((s, i) => [s, +all[i].toPrecision(8)])) };
}

// Daily candles for the 1-day chart, and how often each pattern was right in the past, over all three indices.
const YAHOO = { n50: '^NSEI', bank: '^NSEBANK', sensex: '^BSESN' };
async function candles(symbol, interval, range) {
  const x = JSON.parse(await get(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`)).chart.result[0], q = x.indicators.quote[0], r = (n) => Math.round(n * 100) / 100;
  return x.timestamp.map((t, i) => ({ t, o: r(q.open[i]), h: r(q.high[i]), l: r(q.low[i]), c: r(q.close[i]) })).filter((b) => b.o > 0 && b.h > 0 && b.l > 0 && b.c > 0);
}
async function history() {
  const keys = Object.keys(YAHOO), [short, long] = await Promise.all([Promise.all(keys.map((k) => candles(YAHOO[k], '5m', '60d'))), Promise.all(keys.map((k) => candles(YAHOO[k], '1d', '10y')))]);
  const today = ist(Date.now()), over = new Date(Date.now() + 19800e3).toISOString().slice(11, 16) >= '15:50', past = long.map((b) => b.filter((x) => over || ist(x.t * 1000) < today));
  if (short.some((b) => b.length < 2000) || past.some((b) => b.length < 1500)) throw new Error('too few candles');
  const rec = { 5: {}, 15: {}, day: {} };
  short.forEach((b) => { const five = b.filter((x) => x.t % 300 === 0); record(five, 300, FRAMES[5].ahead, rec[5]); record(group(five, 900), 900, FRAMES[15].ahead, rec[15]); });
  past.forEach((b) => record(b, 86400, FRAMES.day.ahead, rec.day));
  return { record: rec, daily: Object.fromEntries(keys.map((k, i) => [k, past[i].slice(-200).map((b) => [b.t, b.o, b.h, b.l, b.c])])) };
}

// Official end-of-day option files. [strike, call price, call OI, call OI change, put price, put OI, put OI change]
export function options(csv, symbol, day) {
  const [head, ...rows] = csv.trim().split(/\r?\n/).map((l) => l.split(',')), col = Object.fromEntries(['FinInstrmTp', 'TckrSymb', 'XpryDt', 'StrkPric', 'OptnTp', 'ClsPric', 'UndrlygPric', 'OpnIntrst', 'ChngInOpnIntrst', 'NewBrdLotQty'].map((n) => { const i = head.indexOf(n); if (i < 0) throw new Error(`option column missing: ${n}`); return [n, i]; }));
  const mine = rows.filter((r) => r[col.FinInstrmTp] === 'IDO' && r[col.TckrSymb] === symbol && r[col.XpryDt] > day), spot = +mine[0]?.[col.UndrlygPric];
  if (!(spot > 0)) throw new Error(`no ${symbol} options`);
  const exp = {};
  for (const d of [...new Set(mine.map((r) => r[col.XpryDt]))].sort().slice(0, 4)) {
    const map = new Map(); let lot = 0;
    for (const r of mine) if (r[col.XpryDt] === d) { const k = +r[col.StrkPric], at = r[col.OptnTp] === 'CE' ? 1 : 4, x = map.get(k) || [k, 0, 0, 0, 0, 0, 0]; x[at] = +r[col.ClsPric]; x[at + 1] = +r[col.OpnIntrst]; x[at + 2] = +r[col.ChngInOpnIntrst]; map.set(k, x); lot = +r[col.NewBrdLotQty]; }
    exp[d] = { lot, rows: [...map.values()].filter((x) => (x[2] || x[5]) && Math.abs(x[0] / spot - 1) < 0.15).sort((a, b) => a[0] - b[0]) };
  }
  return { day, spot, exp };
}

async function latest(read) {
  for (let back = 0; back < 10; back++) { const day = ist(Date.now() - back * 86400e3); try { return [await read(day.replace(/-/g, '')), day]; } catch (e) { if (e.status !== 404) throw e; } }
  throw new Error('no option file for the last 10 days');
}
const nseFile = async (d) => nse.unzipFirst(await get(`https://nsearchives.nseindia.com/content/fo/BhavCopy_NSE_FO_0_0_0_${d}_F_0000.csv.zip`));
const bseFile = async (d) => { const t = (await get(`https://www.bseindia.com/download/Bhavcopy/Derivative/BhavCopy_BSE_FO_0_0_0_${d}_F_0000.CSV`)).toString('utf8'); if (!t.startsWith('TradDt')) throw Object.assign(new Error('no file'), { status: 404 }); return t; };

async function main() {
  let old = {}; try { old = JSON.parse(await fs.readFile(FILE, 'utf8')); } catch { /* first run */ }
  const out = { members: { ...old.members }, live: old.live, record: old.record, daily: old.daily, options: { ...old.options } };
  out.members.sensex = SENSEX;
  const part = async (name, job) => { try { await job(); } catch (e) { console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}${name} not updated: ${e.message}`); } };
  await Promise.all([
    part('Nifty 50 members', async () => { out.members.n50 = await members('nifty50', 50, 51); }),
    part('Bank Nifty members', async () => { out.members.bank = await members('niftybank', 12, 16); }),
    part('Live Sensex sum', async () => { out.live = await sensexSum(); }),
    part('Pattern record and daily candles', async () => { Object.assign(out, await history()); }),
    part('Nifty options', async () => { const [csv, day] = await latest(nseFile); out.options.n50 = options(csv, 'NIFTY', day); out.options.bank = options(csv, 'BANKNIFTY', day); }),
    part('Sensex options', async () => { const [csv, day] = await latest(bseFile); out.options.sensex = options(csv, 'SENSEX', day); }),
  ]);
  if (!out.members.n50 || !out.members.bank) throw new Error('member lists missing');
  // A sum from an older member list must not be used.
  if (out.live && Object.keys(out.live.sum).join() !== SENSEX.join()) delete out.live;
  await fs.writeFile(FILE, JSON.stringify({ members: { n50: out.members.n50, bank: out.members.bank, sensex: SENSEX }, live: out.live, record: out.record, daily: out.daily, options: out.options }));
  for (const [k, o] of Object.entries(out.options)) console.log(k, o.day, o.spot, Object.entries(o.exp).map(([d, e]) => `${d} (${e.rows.length} strikes, lot ${e.lot})`).join(', '));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(1); });
