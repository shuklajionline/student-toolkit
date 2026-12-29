// Tests the trade setup rules on past 5-minute candles: node scripts/test-setups.mjs <folder with in.json and us.json> [grid]
// Each file is { SYMBOL: [[t,o,h,l,c,v], ...] }. The first half of the days is for choosing rules, the second half for judging them.
import fs from 'node:fs';
import { scan, prepare, RULES } from '../stock-scanner/setups.js';

const [,, dir, mode] = process.argv;
const COST = { in: 0.1, us: 0.04 }, SLOTS = { in: 75, us: 78 }; // round-trip cost and slippage, percent of price

export function load(id) {
  const raw = JSON.parse(fs.readFileSync(`${dir}/${id}.json`)), zone = id === 'in' ? 19800 : -18000, stocks = [], sums = new Map();
  for (const [s, rows] of Object.entries(raw)) {
    const bars = rows.map(([t, o, h, l, c, v]) => ({ t, o, h, l, c, v })), days = [];
    bars.forEach((b, i) => { const d = Math.floor((b.t + zone) / 86400); if (days.at(-1)?.d !== d) days.push({ d, from: i }); days.at(-1).to = i + 1; });
    days.forEach((x, i) => { x.prev = i ? bars[x.from - 1].c : 0; if (x.prev) for (let k = x.from; k < x.to; k++) { const m = sums.get(bars[k].t) || [0, 0]; m[0] += bars[k].c / x.prev - 1; m[1]++; sums.set(bars[k].t, m); } });
    stocks.push({ s, bars, days, prep: prepare(bars) });
  }
  const all = [...new Set(stocks.flatMap((x) => x.days.map((d) => d.d)))].sort((a, b) => a - b);
  return { id, stocks, all, mid: all[Math.floor(all.length / 2)], market: (t) => { const m = sums.get(t); return m ? m[0] / m[1] : 0; } };
}
export function run(m, rules) {
  const out = [];
  for (const { s, bars, days, prep } of m.stocks) for (const x of days.slice(5)) {
    if (x.to - x.from < SLOTS[m.id] - 5) continue; // short sessions and gaps in the data
    for (const t of scan(bars, x.from, x.prev, SLOTS[m.id], { to: x.to, over: true, rules, prep, agree: rules.market ? (d, at) => d * m.market(at) > rules.market / 1e4 : null })) if (t.fill) out.push({ s, day: x.d, half: x.d < m.mid ? 0 : 1, kind: t.kind, d: t.d, state: t.state, gross: t.r, r: t.r - (t.fill * COST[m.id]) / 100 / t.risk });
  }
  return out;
}
export function sum(a) {
  if (!a.length) return { trades: 0 };
  const n = a.length, avg = (f) => a.reduce((p, x) => p + f(x), 0) / n, mean = avg((x) => x.r), byDay = {};
  for (const x of a) (byDay[x.day] ||= []).push(x.r);
  // Trades on one day move together, so the error is worked out from daily totals.
  const days = Object.values(byDay), se = Math.sqrt(days.reduce((p, d) => p + (d.reduce((q, v) => q + v - mean, 0)) ** 2, 0)) / n;
  return { trades: n, perDay: +(n / days.length).toFixed(1), 'won %': +(100 * avg((x) => x.r > 0)).toFixed(1), 'hit T1 %': +(100 * avg((x) => ['half', 'target'].includes(x.state) || (x.state === 'time' && x.gross > 0.5))).toFixed(1), 'full target %': +(100 * avg((x) => x.state === 'target')).toFixed(1), 'stopped %': +(100 * avg((x) => x.state === 'stop')).toFixed(1), 'before costs R': +avg((x) => x.gross).toFixed(3), 'after costs R': +mean.toFixed(3), '± R': +(2 * se).toFixed(3) };
}
const variants = { base: {}, 'sweep only': { kinds: ['sweep'] }, 'block only': { kinds: ['block'] }, 'volume 1.5x': { volume: 1.5 }, 'with market': { market: 10 }, 'market + volume': { market: 10, volume: 1.5 }, 'wider stop': { minRisk: 1, minRiskPct: 0.3 }, 'wide + market': { minRisk: 1, minRiskPct: 0.3, market: 10 }, 'wide + market + volume': { minRisk: 1, minRiskPct: 0.3, market: 10, volume: 1.5 }, 'targets 1.5 and 3': { t1: 1.5, t2: 3, minRisk: 1, minRiskPct: 0.3, market: 10 }, 'near target 0.5 and 1': { t1: 0.5, t2: 1, minRisk: 1, minRiskPct: 0.3, market: 10 } };
for (const id of ['in', 'us']) {
  const m = load(id), t = {};
  console.log(id, m.stocks.length, 'stocks,', m.all.length, 'days');
  if (mode === 'grid') { for (const [k, v] of Object.entries(variants)) t[k] = sum(run(m, { ...RULES, ...v }).filter((x) => x.half === 0)); console.log('older half, for choosing'); } else { const a = run(m, RULES); t.older = sum(a.filter((x) => !x.half)); t.newer = sum(a.filter((x) => x.half)); for (const k of ['block', 'sweep']) t[`newer ${k}`] = sum(a.filter((x) => x.half && x.kind === k)); }
  console.table(t);
}
