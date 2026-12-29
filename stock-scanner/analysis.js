// Pure calculations on 5-minute candles. A candle is {t,o,h,l,c,v}; prices in rupees.
const r2 = (n) => Math.round(n * 100) / 100;

export function atr(bars, n = 14) {
  let a = 0;
  return bars.map((b, i) => {
    const p = i ? bars[i - 1].c : b.o;
    const tr = Math.max(b.h - b.l, Math.abs(b.h - p), Math.abs(b.l - p));
    a = i < n ? (a * i + tr) / (i + 1) : (a * (n - 1) + tr) / n;
    return a;
  });
}

// Order block: the last opposite candle before price moves 2 ATR away within 4 candles.
// It stays valid until a later candle closes through its far side. Returns the most recent valid one.
export function orderBlock(bars, dir) {
  const a = atr(bars);
  for (let i = bars.length - 2; i >= 14; i--) {
    const b = bars[i];
    if (dir * (b.c - b.o) >= 0) continue;
    const edge = dir > 0 ? b.h : b.l;
    const run = bars.slice(i + 1, i + 5);
    const hit = run.findIndex((x) => dir * (x.c - edge) >= 2 * a[i]);
    if (hit < 0 || run.slice(0, hit).some((x) => dir * (x.c - x.o) < 0)) continue;
    const far = dir > 0 ? b.l : b.h;
    if (bars.slice(i + 1).some((x) => dir * (x.c - far) < 0)) continue;
    return { t: b.t, lo: r2(b.l), hi: r2(b.h) };
  }
  return null;
}

// Swing points: a high (or low) beyond the 3 candles on each side. Resting stop orders tend to sit there.
export function swings(bars, k = 3) {
  const highs = [], lows = [];
  for (let i = k; i < bars.length - k; i++) {
    const w = [...bars.slice(i - k, i), ...bars.slice(i + 1, i + k + 1)];
    if (w.every((x) => x.h < bars[i].h)) highs.push({ i, p: bars[i].h });
    if (w.every((x) => x.l > bars[i].l)) lows.push({ i, p: bars[i].l });
  }
  return { highs, lows };
}

// Liquidity sweep: a candle today trades past an earlier untouched swing point, then closes back inside it.
export function sweep(bars, sw, dir, from) {
  const pts = dir > 0 ? sw.lows : sw.highs;
  const ext = (x) => (dir > 0 ? x.l : x.h);
  for (let j = bars.length - 1; j >= from; j--) {
    for (const s of [...pts].reverse()) {
      if (s.i + 3 >= j) continue;
      if (dir * (s.p - ext(bars[j])) <= 0 || dir * (bars[j].c - s.p) <= 0) continue;
      if (bars.slice(s.i + 1, j).some((x) => dir * (s.p - ext(x)) > 0)) continue;
      return { t: bars[j].t, p: r2(s.p) };
    }
  }
  return null;
}

// Two nearest swing levels beyond price on one side, at least 0.3% apart from price and each other.
export function levels(points, price, dir) {
  const out = [];
  for (const p of points.map((s) => s.p).filter((x) => dir * (x - price) > price * 0.003).sort((a, b) => dir * (a - b))) {
    if (!out.length || Math.abs(p - out[out.length - 1]) > price * 0.003) out.push(r2(p));
    if (out.length === 2) break;
  }
  return out;
}

export function buildUp(chg, oi) {
  if (oi === null || !oi || !chg) return null;
  if (chg > 0) return oi > 0 ? 'Long build-up' : 'Short covering';
  return oi > 0 ? 'Short build-up' : 'Long unwinding';
}

export const WEIGHTS = { move: 20, vwap: 15, block: 15, sweep: 10, volume: 10, flow: 10, oi: 10, delivery: 5, sector: 5 };

// bars: several sessions, oldest first. from: index of the first candle of the session being shown.
// oiPct and oiDayChg: open interest change and price change on the last day NSE published open interest.
// deliv: { now, usual } delivery percent that day. relVol: volume so far against the same time on earlier days.
// flow: FII plus DII net cash buying. Any of these may be null; the score is then scaled over the rest.
export function analyse({ bars, from, prevClose, close, oiPct, oiDayChg, sectorChg, deliv = null, relVol = null, flow = null }) {
  const today = bars.slice(from);
  const chg = (close / prevClose - 1) * 100;
  const dir = chg >= 0 ? 1 : -1;
  let pv = 0, vol = 0;
  for (const b of today) { pv += ((b.h + b.l + b.c) / 3) * b.v; vol += b.v; }
  const vwap = vol ? pv / vol : close;
  const sw = swings(bars);
  const ob = orderBlock(bars, dir);
  const sp = sweep(bars, sw, dir, from);
  const parts = {
    move: Math.round(WEIGHTS.move * Math.min(1, Math.abs(chg) / 3)),
    vwap: dir * (close - vwap) > 0 ? WEIGHTS.vwap : 0,
    block: ob ? WEIGHTS.block : 0,
    sweep: sp ? WEIGHTS.sweep : 0,
    volume: relVol === null ? null : relVol >= 1.2 ? WEIGHTS.volume : 0,
    flow: flow === null ? null : dir * flow > 0 ? WEIGHTS.flow : 0,
    oi: oiPct === null ? null : oiPct > 0 && dir * oiDayChg > 0 ? WEIGHTS.oi : 0,
    delivery: deliv === null ? null : deliv.now > deliv.usual && dir * oiDayChg > 0 ? WEIGHTS.delivery : 0,
    sector: dir * sectorChg > 0 ? WEIGHTS.sector : 0,
  };
  const used = Object.keys(parts).filter((k) => parts[k] !== null);
  const sum = (f) => used.reduce((n, k) => n + f(k), 0);
  return {
    chg, dir, vwap, vol, ob, sweep: sp, parts,
    sup: levels(sw.lows, close, -1), res: levels(sw.highs, close, 1),
    label: buildUp(oiDayChg, oiPct),
    relVol,
    score: Math.round((sum((k) => parts[k]) * 100) / sum((k) => WEIGHTS[k])),
  };
}

// Plain-language reading of a stock's chart. money formats a price.
export function readChart(r, money) {
  const up = r.dir > 0, out = [], gap = (p) => `${Math.abs((p / r.price - 1) * 100).toFixed(2)}%`;
  const { highs, lows } = swings(r.bars.slice(r.from), 2);
  const two = (a) => (a.length > 1 ? Math.sign(a[a.length - 1].p - a[a.length - 2].p) : 0);
  const h = two(highs), l = two(lows);
  const shape = h > 0 && l > 0 ? 'making higher highs and higher lows' : h < 0 && l < 0 ? 'making lower highs and lower lows' : 'moving sideways between recent swings';
  out.push(`Price is ${r.price >= r.vwap ? 'above' : 'below'} VWAP and ${shape}.`);
  if (r.ob) {
    const inside = r.price >= r.ob.lo && r.price <= r.ob.hi;
    out.push(inside ? `Price is inside the ${up ? 'bullish' : 'bearish'} order block, ${money(r.ob.lo)} to ${money(r.ob.hi)}.`
      : `The ${up ? 'bullish' : 'bearish'} order block at ${money(r.ob.lo)} to ${money(r.ob.hi)} is ${gap(up ? r.ob.hi : r.ob.lo)} away and still holding.`);
  } else out.push(`There is no valid ${up ? 'bullish' : 'bearish'} order block.`);
  if (r.sweep) out.push(`Price swept the ${up ? 'low' : 'high'} at ${money(r.sweep.p)} and closed back ${up ? 'above' : 'below'} it.`);
  const lv = [r.res[0] && `resistance ${money(r.res[0])} (${gap(r.res[0])} up)`, r.sup[0] && `support ${money(r.sup[0])} (${gap(r.sup[0])} down)`].filter(Boolean);
  if (lv.length) out.push(`Nearest levels: ${lv.join(', ')}.`);
  if (r.relVol) out.push(`Volume is ${r.relVol.toFixed(1)} times normal for this time of day.`);
  return out;
}
