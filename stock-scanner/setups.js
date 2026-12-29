// Possible trade setups from price and volume only, so the same rules can be tested on past data (scripts/test-setups.mjs).
// A setup needs a finished 5-minute candle. Entry is that candle's close; results count from the next candle's open.
import { atr, swings } from './analysis.js';
const r2 = (n) => Math.round(n * 100) / 100;

export const RULES = {
  first: 6, // candles to wait after the open (30 minutes)
  last: 12, // no new setups in the final hour
  exit: 3, // everything is closed 15 minutes before the end
  pad: 0.1, // stop goes this many ATRs beyond the zone
  minRisk: 1, maxRisk: 3, minRiskPct: 0.3, maxRiskPct: 1.5,
  t1: 1.5, t2: 3, // targets, in multiples of the risk
  room: 1, // no earlier swing level closer than this many risks
  market: 10, // the average stock must have moved this far (hundredths of a percent) in the same direction
  perDay: 2, volume: 1, kinds: ['block', 'sweep'],
};

// Results of scripts/test-setups.mjs on 5-minute candles, 30 Sep to 29 Dec 2026, after estimated costs (0.10% India, 0.04% US).
// avg is the average result per trade in risks: -0.1 means losing a tenth of the planned risk. Update these if RULES change.
export const TESTED = {
  in: { trades: 323, won: 46, avg: -0.06, verdict: 'Following every one would have lost a little money.' },
  us: { trades: 214, won: 50, avg: 0.2, verdict: 'Nearly all of that gain came from a single day, 20 November. Without it the result is about zero.' },
};

// Everything about the series that does not depend on the moment being looked at.
export function prepare(bars) {
  const a = atr(bars), sw = swings(bars), blocks = { 1: [], '-1': [] };
  for (const d of [1, -1]) for (let i = 14; i < bars.length - 1; i++) {
    const b = bars[i];
    if (d * (b.c - b.o) >= 0) continue;
    const edge = d > 0 ? b.h : b.l, far = d > 0 ? b.l : b.h;
    let made = -1;
    for (let j = i + 1; j <= i + 4 && j < bars.length; j++) {
      if (d * (bars[j].c - edge) >= 2 * a[i]) { made = j; break; }
      if (d * (bars[j].c - bars[j].o) < 0) break;
    }
    if (made < 0) continue;
    let dead = Infinity;
    for (let j = i + 1; j < bars.length; j++) if (d * (bars[j].c - far) < 0) { dead = j; break; }
    if (dead > made) blocks[d].push({ i, made, dead, lo: b.l, hi: b.h });
  }
  // The candle at which each swing point is first traded through.
  const mark = (pts, d) => pts.map((s) => { let hit = Infinity; for (let j = s.i + 1; j < bars.length; j++) if (d * (s.p - (d > 0 ? bars[j].l : bars[j].h)) > 0) { hit = j; break; } return { ...s, hit }; });
  return { a, blocks, lows: mark(sw.lows, 1), highs: mark(sw.highs, -1) };
}

// Is there a setup when candle j closes? Uses nothing after j.
function find(bars, p, j, from, prev, vwap, R) {
  const b = bars[j], a = p.a[j], d = b.c > b.o ? 1 : -1;
  if (d * (b.c - prev) <= 0 || d * (b.c - vwap) <= 0) return null;
  let v = 0; for (let k = j - 20; k < j; k++) v += bars[k].v;
  if (b.v < (v / 20) * R.volume) return null;
  let kind = '', zone = null;
  if (R.kinds.includes('sweep')) {
    const s = (d > 0 ? p.lows : p.highs).filter((x) => x.i + 3 < j && (x.hit === j || (x.hit === j - 1 && j - 1 >= from)) && d * (b.c - x.p) > 0).pop();
    if (s) { kind = 'sweep'; const ext = d > 0 ? Math.min(b.l, bars[s.hit].l) : Math.max(b.h, bars[s.hit].h); zone = { level: s.p, far: ext, t: bars[s.hit].t }; }
  }
  if (!kind && R.kinds.includes('block')) {
    const o = p.blocks[d].filter((x) => x.made <= j - 3 && x.dead > j).pop(), near = o && (d > 0 ? o.hi : o.lo);
    if (o && d * ((d > 0 ? b.l : b.h) - near) <= 0.1 * a && d * (b.c - near) > 0) { kind = 'block'; zone = { level: near, far: d > 0 ? o.lo : o.hi, t: bars[o.i].t }; }
  }
  if (!kind) return null;
  const entry = b.c, stop = zone.far - d * R.pad * a, risk = d * (entry - stop);
  if (risk < R.minRisk * a || risk > R.maxRisk * a || risk < (entry * R.minRiskPct) / 100 || risk > (entry * R.maxRiskPct) / 100) return null;
  const ahead = (d > 0 ? p.highs : p.lows).filter((x) => x.i + 3 <= j && x.hit > j && d * (x.p - entry) > 0);
  if (ahead.some((x) => d * (x.p - entry) < R.room * risk)) return null;
  return { j, t: b.t, d, kind, zone, entry: r2(entry), stop: r2(stop), t1: r2(entry + d * R.t1 * risk), t2: r2(entry + d * R.t2 * risk), risk, vol: b.v / (v / 20) };
}

// Follows a setup candle by candle: half is closed at target 1, then the stop moves to entry for the rest.
// If one candle touches both stop and target, the stop counts. Results are in multiples of the risk (R).
function follow(bars, s, end, over) {
  const { d } = s; s.state = 'new'; s.r = 0;
  if (s.j + 1 >= bars.length) return s;
  s.fill = bars[s.j + 1].o; s.state = 'open';
  const R = (px) => (d * (px - s.fill)) / s.risk;
  let half = false, k = s.j + 1;
  for (; k < Math.min(end, bars.length); k++) {
    const b = bars[k], stop = half ? s.fill : s.stop, worst = d > 0 ? b.l : b.h, best = d > 0 ? b.h : b.l;
    if (d * (worst - stop) <= 0) { const px = d * (b.o - stop) < 0 ? b.o : stop; s.r = half ? (R(s.t1) + R(px)) / 2 : R(px); s.state = half ? 'half' : 'stop'; s.out = k; return s; }
    if (!half && d * (best - s.t1) >= 0) half = true;
    if (half && d * (best - s.t2) >= 0) { s.r = (R(s.t1) + R(s.t2)) / 2; s.state = 'target'; s.out = k; return s; }
  }
  const px = bars[k - 1].c;
  s.r = half ? (R(s.t1) + R(px)) / 2 : R(px); s.t1hit = half;
  if (over || k >= end) { s.state = 'time'; s.out = k - 1; }
  return s;
}

// agree(direction, time) can veto a setup, for example when the wider market points the other way.
// All setups of the session starting at bars[from]. slots: candles in a full session. closed: how many candles are finished.
export function scan(bars, from, prev, slots, { closed = bars.length, to = bars.length, over = false, rules = RULES, prep = prepare(bars), agree = null } = {}) {
  const out = [], at = (k) => Math.round((bars[k].t - bars[from].t) / 300);
  let pv = 0, vol = 0, busy = -1, end = from;
  while (end < to && at(end) < slots - rules.exit) end++;
  for (let j = from; j < Math.min(closed, to); j++) {
    const b = bars[j]; pv += ((b.h + b.l + b.c) / 3) * b.v; vol += b.v;
    if (at(j) < rules.first || at(j) >= slots - rules.last || j < 20 || j <= busy || !vol || out.length >= rules.perDay) continue;
    const s = find(bars, prep, j, from, prev, pv / vol, rules);
    if (!s || (agree && !agree(s.d, b.t))) continue;
    follow(bars.length === to ? bars : bars.slice(0, to), s, end < to ? end : slots - rules.exit + from, over);
    out.push(s);
    busy = s.out ?? Infinity;
  }
  return out;
}
