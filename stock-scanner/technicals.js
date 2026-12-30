// Trend readings and candle patterns, worked out from finished candles only, so the same code can be tested on past data.
// A candle is { t, o, h, l, c }. step is its length in seconds.
import { atr, swings } from './analysis.js';

export const FRAMES = { 5: { name: '5 min', step: 300, ahead: 6, later: '30 minutes' }, 15: { name: '15 min', step: 900, ahead: 4, later: '1 hour' }, day: { name: '1 day', step: 86400, ahead: 5, later: '5 trading days' } };
export const PATTERNS = {
  engulf: ['Engulfing candle', 'one candle covered the whole body of the candle before it'],
  hammer: ['Hammer', 'price fell well below the open, then buyers brought it back'],
  star: ['Shooting star', 'price rose well above the open, then sellers pushed it back'],
  turn: ['Three-candle turn', 'a big candle, a small pause, then a big candle the other way (morning or evening star)'],
  three: ['Three in a row', 'three strong candles in the same direction'],
  double: ['Double top or bottom', 'price stopped twice near the same level, then broke the other way'],
  head: ['Head and shoulders', 'a higher peak (or lower dip) between two similar ones, then a break of the line between them'],
  range: ['Range breakout', 'price closed outside a narrow range of the last 20 candles'],
};

export function group(bars, size) {
  const out = [];
  for (const b of bars) { const t = b.t - (b.t % size), x = out[out.length - 1]; if (x?.t === t) { x.h = Math.max(x.h, b.h); x.l = Math.min(x.l, b.l); x.c = b.c; } else out.push({ t, o: b.o, h: b.h, l: b.l, c: b.c }); }
  return out;
}
export function ema(v, n) { const k = 2 / (n + 1); let e = v[0]; return v.map((x) => (e += (x - e) * k)); }
export function rsi(v, n = 14) {
  let up = 0, dn = 0; return v.map((x, i) => { if (!i) return 50; const d = x - v[i - 1], w = i <= n ? i : n; up += (Math.max(0, d) - up) / w; dn += (Math.max(0, -d) - dn) / w; return up + dn ? (100 * up) / (up + dn) : 50; });
}
export function supertrend(bars, n = 10, m = 3) {
  const a = atr(bars, n); let up = -Infinity, dn = Infinity, d = 1;
  return bars.map((b, i) => {
    const mid = (b.h + b.l) / 2, p = i ? bars[i - 1].c : b.c, lo = mid - m * a[i], hi = mid + m * a[i];
    const nu = p > up ? Math.max(lo, up) : lo, nd = p < dn ? Math.min(hi, dn) : hi;
    if (d > 0 && b.c < nu) d = -1; else if (d < 0 && b.c > nd) d = 1;
    up = nu; dn = nd; return { d, line: d > 0 ? nu : nd };
  });
}

// All patterns completed in the series: [{ i, t, k, d }], d is 1 for bullish and -1 for bearish. Nothing after candle i is used.
export function patterns(bars, step) {
  const out = [], a = atr(bars), sw = swings(bars), n = bars.length;
  const joined = (i, k) => step >= 86400 || bars[i].t - bars[i - k].t <= k * step + 1; // no pattern across a night
  const body = (b) => Math.abs(b.c - b.o), way = (b) => Math.sign(b.c - b.o), add = (i, k, d) => out.push({ i, t: bars[i].t, k, d });
  let hot = -99;
  for (let i = 25; i < n; i++) {
    const b = bars[i], p = bars[i - 1], q = bars[i - 2], A = a[i - 1], d = way(b);
    const before = (k) => Math.sign(bars[i - k].c - bars[i - k - 5].c) * (Math.abs(bars[i - k].c - bars[i - k - 5].c) > A ? 1 : 0); // direction of the move before the pattern
    if (joined(i, 1) && d && way(p) === -d && body(b) > body(p) * 1.05 && body(b) > 0.6 * A && body(p) > 0.15 * A && d * (b.c - p.o) > 0 && d * (b.o - p.c) <= 0.05 * A && before(1) === -d) add(i, 'engulf', d);
    const low = Math.min(b.o, b.c) - b.l, high = b.h - Math.max(b.o, b.c), size = b.h - b.l;
    if (size > 0.8 * A && body(b) < size * 0.35) {
      if (low > size * 0.6 && high < size * 0.15 && before(1) < 0) add(i, 'hammer', 1);
      if (high > size * 0.6 && low < size * 0.15 && before(1) > 0) add(i, 'star', -1);
    }
    if (joined(i, 2) && d && way(q) === -d && body(q) > 0.7 * A && body(p) < 0.35 * body(q) && body(b) > 0.6 * A && d * (b.c - (q.o + q.c) / 2) > 0 && before(2) === -d) add(i, 'turn', d);
    if (joined(i, 2) && d && way(p) === d && way(q) === d && [b, p, q].every((x) => body(x) > 0.5 * A && body(x) > 0.6 * (x.h - x.l)) && d * (b.c - p.c) > 0 && d * (p.c - q.c) > 0 && way(bars[i - 3]) !== d) add(i, 'three', d);
    // Shapes made of swing points. A swing is only known three candles later.
    for (const s of [1, -1]) {
      const tips = (s > 0 ? sw.lows : sw.highs).filter((x) => x.i + 3 <= i && x.i > i - 60).slice(-3), mids = s > 0 ? sw.highs : sw.lows;
      const neck = (x, y) => { const m = bars.slice(x.i, y.i + 1).map((z) => (s > 0 ? z.h : z.l)); return s > 0 ? Math.max(...m) : Math.min(...m); };
      const cross = (lv) => s * (b.c - lv) > 0 && s * (p.c - lv) <= 0;
      if (tips.length > 1) { const [x, y] = tips.slice(-2), lv = neck(x, y); if (y.i - x.i >= 6 && i - y.i <= 25 && Math.abs(x.p - y.p) < 0.6 * A && s * (lv - y.p) > 2 * A && cross(lv)) add(i, 'double', s); }
      if (tips.length > 2) { const [x, y, z] = tips, l1 = neck(x, y), l2 = neck(y, z), lv = s > 0 ? Math.max(l1, l2) : Math.min(l1, l2); if (i - z.i <= 25 && s * (x.p - y.p) > 0.8 * A && s * (z.p - y.p) > 0.8 * A && Math.abs(x.p - z.p) < 1.2 * A && Math.abs(l1 - l2) < 1.5 * A && cross(lv) && mids.length) add(i, 'head', s); }
    }
    const w = bars.slice(i - 20, i), top = Math.max(...w.map((x) => x.h)), bot = Math.min(...w.map((x) => x.l));
    if (top - bot < 5 * A && i - hot > 10) { const s = b.c > top ? 1 : b.c < bot ? -1 : 0; if (s && body(b) > 0.5 * A) { add(i, 'range', s); hot = i; } }
  }
  return out;
}

// bars: finished candles, oldest first. price: the latest price. more: { breadth: share of member stocks rising, day: first candle of today, hi, lo: yesterday's range }
// Returns the readings as [name, text, 1 bullish | -1 bearish | 0 neutral].
export function readings(bars, price, more = {}) {
  if (bars.length < 40) return [];
  const v = [...bars.map((b) => b.c), price], end = v.length - 1, e9 = ema(v, 9)[end], e21 = ema(v, 21)[end], e50 = ema(v, 50)[end], r = rsi(v)[end];
  const f = ema(v, 12), s = ema(v, 26), m = f.map((x, i) => x - s[i]), hist = m[end] - ema(m, 9)[end], st = supertrend([...bars, { ...bars[bars.length - 1], o: price, h: price, l: price, c: price }])[end];
  const { highs, lows } = swings(bars), two = (x) => (x.length > 1 ? Math.sign(x[x.length - 1].p - x[x.length - 2].p) : 0), h = two(highs), l = two(lows), near = (a, b) => Math.abs(a / b - 1) < 0.0001;
  const out = [
    ['Short trend', `9 average is ${e9 > e21 ? 'above' : 'below'} the 21 average`, near(e9, e21) ? 0 : e9 > e21 ? 1 : -1],
    ['Longer trend', `price is ${price > e50 ? 'above' : 'below'} the 50 average`, near(price, e50) ? 0 : price > e50 ? 1 : -1],
    ['Supertrend', `${st.d > 0 ? 'up, turns below' : 'down, turns above'} ${Math.round(st.line).toLocaleString('en-IN')}`, st.d],
    ['MACD', hist > 0 ? 'upward push is stronger' : 'downward push is stronger', hist > 0 ? 1 : -1],
    ['RSI', `${r.toFixed(0)}${r > 70 ? ', stretched after a rise' : r < 30 ? ', stretched after a fall' : ''}`, r > 55 ? 1 : r < 45 ? -1 : 0],
    ['Swings', h > 0 && l > 0 ? 'higher highs and higher lows' : h < 0 && l < 0 ? 'lower highs and lower lows' : 'no clear direction', h > 0 && l > 0 ? 1 : h < 0 && l < 0 ? -1 : 0],
  ];
  if (more.hi) out.push(["Yesterday's range", price > more.hi ? 'above the high' : price < more.lo ? 'below the low' : 'inside', price > more.hi ? 1 : price < more.lo ? -1 : 0]);
  if (more.breadth >= 0) out.push(['Its stocks', `${Math.round(more.breadth * 100)}% are up today`, more.breadth > 0.6 ? 1 : more.breadth < 0.4 ? -1 : 0]);
  return out;
}
export function verdict(list) {
  const up = list.filter((x) => x[2] > 0).length, down = list.filter((x) => x[2] < 0).length, n = list.length ? (up - down) / list.length : 0;
  return { up, down, flat: list.length - up - down, d: n > 0.2 ? 1 : n < -0.2 ? -1 : 0, say: n > 0.6 ? 'Strongly bullish' : n > 0.2 ? 'Bullish' : n < -0.6 ? 'Strongly bearish' : n < -0.2 ? 'Bearish' : 'Mixed' };
}

// How often price was on the pattern's side some candles later. count: { key: [times, right] }, all: the same for every candle, as a yardstick.
export function record(bars, step, ahead, into = {}) {
  const same = (i) => i + ahead < bars.length && (step >= 86400 || bars[i + ahead].t - bars[i].t <= ahead * step + 1);
  for (const x of patterns(bars, step)) if (same(x.i)) { const c = (into[`${x.k}${x.d > 0 ? '+' : '-'}`] ||= [0, 0]); c[0]++; if (x.d * (bars[x.i + ahead].c - bars[x.i].c) > 0) c[1]++; }
  const all = (into.all ||= [0, 0]); for (let i = 25; i < bars.length; i++) if (same(i)) { all[0]++; if (bars[i + ahead].c > bars[i].c) all[1]++; }
  return into;
}
