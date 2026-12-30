// Live data for one market: loads prices, merges refreshes, and works out every stock at any minute of the day.
import { analyse } from './analysis.js';
import { scan, RULES } from './setups.js';
// The deployed workers/market-proxy.
const MARKET_API = 'https://student-toolkit-market.rs2584328.workers.dev/';
export const NEWS_API = ['localhost', '127.0.0.1'].includes(location.hostname) ? '/api/news' : MARKET_API + 'news';
export const GIFT_API = NEWS_API.replace(/news$/, 'gift'), INDEX_API = NEWS_API.replace(/news$/, 'index'), OPTIONS_API = NEWS_API.replace(/news$/, 'options');
const API = ['localhost', '127.0.0.1'].includes(location.hostname) ? '/api/market' : MARKET_API;

export const MARKETS = {
  in: { id: 'in', name: 'India', base: 'base.json', sign: '₹', locale: 'en-IN', tz: 'Asia/Kolkata', zone: 'IST', suffix: '.NS', index: { '^NSEI': 'Nifty 50', '^NSEBANK': 'Bank Nifty', '^BSESN': 'Sensex', '^INDIAVIX': 'India VIX' }, open: 555, close: 930, what: 'NSE F&O stocks' },
  us: { id: 'us', name: 'US', base: 'base-us.json', sign: '$', locale: 'en-US', tz: 'America/New_York', zone: 'New York', suffix: '', index: { '^GSPC': 'S&P 500', '^IXIC': 'Nasdaq', '^VIX': 'VIX' }, open: 570, close: 960, what: 'large US stocks' },
};

// Yahoo chart answer -> { name, price, prev, time, bars: [{ t, o, h, l, c, v }] }, or null if it has no price.
const r2 = (n) => Math.round(n * 100) / 100;
export function readYahoo(d, symbol) {
  const x = d?.chart?.result?.[0], q = x?.indicators?.quote?.[0], m = x?.meta;
  if (!q || !(m.regularMarketPrice > 0) || !(m.previousClose > 0)) return null;
  const bars = [];
  (x.timestamp || []).forEach((t, i) => { if (q.open[i] > 0 && q.high[i] > 0 && q.low[i] > 0 && q.close[i] > 0) bars.push({ t, o: r2(q.open[i]), h: r2(q.high[i]), l: r2(q.low[i]), c: r2(q.close[i]), v: q.volume[i] || 0 }); });
  // In India's pre-open session Yahoo already dates the price today, but there are no candles and prev is a day old. Stay on the last session until trading starts.
  const day = (t) => Math.floor((t + (m.gmtoffset || 0)) / 86400), end = bars[bars.length - 1], early = end && day(end.t) < day(m.regularMarketTime);
  return { name: m.longName || m.shortName || symbol, price: early ? end.c : m.regularMarketPrice, prev: m.previousClose, time: early ? end.t : m.regularMarketTime, bars };
}

export class Feed {
  constructor(m) {
    this.m = m; this.raw = {}; this.base = null; this.latest = 0; this.batches = 1; this.ready = false; this.minute = {}; this.full = new Set();
    this.parts = new Intl.DateTimeFormat('en-US', { timeZone: m.tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' });
    this.slots = (m.close - m.open) / 5;
  }
  local(t) {
    const p = Object.fromEntries(this.parts.formatToParts(t * 1000).map((x) => [x.type, x.value]));
    return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute, wd: p.weekday };
  }
  isOpen() { const n = this.local(Date.now() / 1000); return !/^S/.test(n.wd) && n.min >= this.m.open && n.min <= this.m.close + 5; }
  // From 15 minutes before the bell, when India's pre-open session starts.
  isEarly() { const n = this.local(Date.now() / 1000); return !/^S/.test(n.wd) && n.min >= this.m.open - 15 && n.min < this.m.open; }
  isLive() { return this.isOpen() && Date.now() / 1000 - this.latest < 1200; }
  money(n, digits = 2) { return this.m.sign + n.toLocaleString(this.m.locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }); }
  clock(min) { return `${((Math.floor(min / 60) + 11) % 12) + 1}:${String(min % 60).padStart(2, '0')} ${min < 720 ? 'am' : 'pm'}`; }

  async batch(i, range) {
    const r = await fetch(`${API}?market=${this.m.id}&batch=${i}&range=${range}`, { cache: 'no-store', signal: AbortSignal.timeout(14000) });
    if (!r.ok) throw new Error(`price feed error ${r.status}`);
    const d = await r.json();
    this.batches = d.batches;
    if (d.index) this.indices = Object.fromEntries(Object.entries(d.index).map(([k, v]) => { const x = readYahoo(v, k), old = this.indices?.[k]; if (!x) return [k, old]; const first = x.bars[0]?.t ?? Infinity, bars = [...(old && range === '1d' ? old.bars.filter((b) => b.t < first) : []), ...x.bars]; return [k, { ...x, upto: x.time, bars, ...(old?.time > x.time && { price: old.price, time: old.time }) }]; }).filter(([, v]) => v));
    let lost = d.failed.length;
    for (const [s, y] of Object.entries(d.stocks)) {
      const x = readYahoo(y, s); if (!x) { lost++; continue; }
      const old = this.raw[s], first = x.bars[0]?.t ?? Infinity;
      const kept = old && range === '1d' ? old.bars.filter((b) => b.t < first) : [];
      const bars = [...kept, ...x.bars], late = old?.time > x.time ? old.bars.filter((b) => b.t >= x.bars.at(-1)?.t) : [];
      // The stream can be ahead of this answer: keep its price and newest candles.
      for (const b of late) { const same = bars.at(-1); if (b.t > same.t) bars.push(b); else Object.assign(same, { c: b.c, h: Math.max(same.h, b.h), l: Math.min(same.l, b.l), v: Math.max(same.v, b.v) }); }
      this.raw[s] = { ...x, dayVolume: old?.dayVolume, bars, ...(late.length && { price: old.price, time: old.time }) };
    }
    return lost;
  }

  // Returns how many stocks did not refresh.
  async load() {
    if (!API) throw new Error('the live price service is not connected yet');
    this.base = await fetch(this.m.base, { signal: AbortSignal.timeout(20000) }).then((r) => { if (!r.ok) throw new Error('stock list missing'); return r.json(); });
    // Each group needs five days once, then only today. A group that fails is asked for once more straight away.
    const get = async (i) => {
      const ask = () => this.batch(i, this.full.has(i) ? '1d' : '5d'), n = await ask().catch(ask);
      this.full.add(i); return n;
    };
    let lost = await get(0);
    const rest = await Promise.allSettled(Array.from({ length: this.batches - 1 }, (_, i) => get(i + 1)));
    for (const r of rest) lost += r.status === 'fulfilled' ? r.value : 40;
    this.index();
    this.ready = true;
    return lost;
  }

  // Fresh 1-minute candles for one stock. They also replace today's 5-minute candles, so its score follows.
  async loadStock(s) {
    const r = await fetch(`${API}?market=${this.m.id}&stock=${encodeURIComponent(s)}`, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error(`price feed error ${r.status}`);
    const d = readYahoo(await r.json(), s), old = this.raw[s];
    if (!old || !d || !d.bars.length || d.time < old.time) return;
    const mins = d.bars;
    this.minute[s] = mins;
    const five = [];
    for (const b of mins) {
      const t = b.t - (b.t % 300), k = five[five.length - 1];
      if (k && k.t === t) { k.h = Math.max(k.h, b.h); k.l = Math.min(k.l, b.l); k.c = b.c; k.v += b.v; } else five.push({ ...b, t });
    }
    this.raw[s] = { ...old, price: d.price, prev: d.prev, time: d.time, bars: [...old.bars.filter((b) => b.t < five[0].t), ...five] };
    this.index();
  }

  // One streamed trade. dayVolume is only sent by Upstox; otherwise volume comes from the regular refresh.
  tick(s, price, ms, dayVolume) {
    const x = this.raw[s], t = Math.floor(ms / 1000);
    if (!x || t < x.time || t < this.t0 || t > this.t0 + this.slots * 300) return false;
    const traded = dayVolume && x.dayVolume ? Math.max(0, dayVolume - x.dayVolume) : 0;
    if (dayVolume) x.dayVolume = dayVolume;
    x.price = price; x.time = t; this.latest = Math.max(this.latest, t);
    for (const [bars, size] of [[x.bars, 300], [this.minute[s], 60]]) {
      if (!bars?.length) continue;
      const b = bars[bars.length - 1], at = t - (t % size);
      if (b.t - (b.t % size) < at) bars.push({ t: at, o: price, h: price, l: price, c: price, v: traded });
      else { b.c = price; b.h = Math.max(b.h, price); b.l = Math.min(b.l, price); b.v += traded; }
    }
    this.end = Math.max(1, Math.min(this.slots, Math.ceil((this.latest - this.t0) / 300)));
    return true;
  }

  index() {
    const all = Object.entries(this.raw).filter(([s, x]) => this.base.stocks[s] && x.bars.length > 20);
    this.latest = Math.max(...all.map(([, x]) => x.time));
    this.day = this.local(this.latest).day;
    const seen = new Map();
    const dayOf = (t) => { const k = Math.floor(t / 3600); if (!seen.has(k)) seen.set(k, this.local(t).day); return seen.get(k); };
    this.items = [];
    for (const [s, x] of all) {
      if (dayOf(x.time) !== this.day) continue;
      const from = x.bars.findIndex((b) => dayOf(b.t) === this.day);
      if (from < 0) continue;
      let on = null, before = null;
      for (const b of x.bars) { const d = dayOf(b.t); if (d === this.base.oiDay) on = b; else if (d < this.base.oiDay) before = b; }
      // Running volume of each earlier session, to compare like with like at any time of day.
      const past = [];
      let last = '';
      for (let i = 0; i < from; i++) {
        const d = dayOf(x.bars[i].t);
        if (d !== last) { past.push([]); last = d; }
        const p = past[past.length - 1]; p.push((p[p.length - 1] || 0) + x.bars[i].v);
      }
      const [, , now, usual] = this.base.stocks[s];
      this.items.push({ s, x, from, past, deliv: now && usual ? { now, usual } : null, sector: this.base.stocks[s][0], oi: this.base.stocks[s][1], oiMove: on && before ? (on.c / before.c - 1) * 100 : 0 });
    }
    const t0 = Math.min(...this.items.map((i) => i.x.bars[i.from].t));
    const l = this.local(t0);
    this.t0 = t0 - (l.min - this.m.open) * 60; // exact opening bell
    this.end = Math.max(1, Math.min(this.slots, Math.ceil((this.latest - this.t0) / 300)));
  }

  // Yahoo's free Sensex is 15 minutes late. The index is a fixed sum of its members' prices, so it can be worked out from their live ones.
  // live = { sum: { SYMBOL: factor } } from indexes.json. Any small difference is corrected with the late Sensex itself.
  sensex(live) {
    const x = this.indices?.Sensex, list = live && Object.entries(live.sum);
    if (!x?.bars.length || !list?.every(([s]) => this.raw[s]?.bars.length)) return null;
    const maps = list.map(([s, k]) => [new Map(this.raw[s].bars.map((b) => [b.t - (b.t % 300), b])), k]);
    const sumAt = (t, of = 'c') => { let n = 0; for (const [m, k] of maps) { const c = m.get(t)?.[of]; if (!c) return null; n += c * k; } return n; };
    // The newest late candle is unfinished, so it cannot be compared with the finished candles of the members.
    const done = x.bars.filter((q) => q.t % 300 === 0 && q.t + 300 <= (x.upto ?? x.time)), gaps = [];
    for (const b of done.slice(-6)) { const n = sumAt(b.t); if (n) gaps.push(b.c - n); }
    if (gaps.length < 2) return null; // too early in the day to be sure
    gaps.sort((a, b) => a - b); const gap = gaps[gaps.length >> 1], from = done[done.length - 1].t, bars = [...done];
    for (const b of this.raw[list[0][0]].bars) if (b.t % 300 === 0 && b.t > from) { const n = sumAt(b.t); if (n) { const o = (sumAt(b.t, 'o') ?? n) + gap, c = n + gap; bars.push({ t: b.t, o, h: Math.max(o, c), l: Math.min(o, c), c }); } }
    return { price: list.reduce((n, [s, k]) => n + this.raw[s].price * k, gap), bars };
  }

  // Trade setups of the session, newest first. Stocks without one are only checked again when a new candle closes.
  setups(slot) {
    const cut = slot === null ? Infinity : this.t0 + slot * 300, now = Math.min(cut, this.latest), day = `${this.day}:${slot}`;
    if (this.seen?.day !== day) this.seen = { day, map: new Map() };
    const sums = new Map();
    for (const { x, from } of this.items) for (let k = from; k < x.bars.length; k++) { const b = x.bars[k], m = sums.get(b.t) || [0, 0]; m[0] += b.c / x.prev - 1; m[1]++; sums.set(b.t, m); }
    const agree = (d, t) => { const m = sums.get(t); return d * (m[0] / m[1]) * 1e4 > RULES.market; };
    const over = !this.isOpen() && slot === null, out = [];
    for (const { s, x, from, sector } of this.items) {
      let to = x.bars.length; while (to > from && x.bars[to - 1].t >= cut) to--;
      let closed = to; while (closed > from && x.bars[closed - 1].t + 300 > now && !over) closed--;
      const key = `${closed}:${x.bars[closed - 1]?.v}`, old = this.seen.map.get(s);
      if (old === key) continue;
      const found = closed > from ? scan(x.bars, from, x.prev, this.slots, { closed, to, over, agree }) : [];
      if (!found.length) this.seen.map.set(s, key); else this.seen.map.delete(s);
      for (const q of found) out.push({ s, name: x.name, sector, price: slot === null ? x.price : x.bars[to - 1].c, ...q });
    }
    return out.sort((a, b) => b.t - a.t);
  }

  // Everything as it stood after `slot` five-minute candles. slot = null means the latest price.
  at(slot) {
    const cut = slot === null ? Infinity : this.t0 + slot * 300;
    const list = [], sums = {};
    for (const it of this.items) {
      const { x, from } = it;
      let n = x.bars.length;
      while (n > from && x.bars[n - 1].t >= cut) n--;
      if (n <= from) continue;
      const bars = n === x.bars.length ? x.bars : x.bars.slice(0, n);
      const price = slot === null ? x.price : bars[n - 1].c;
      list.push({ it, bars, price });
      (sums[it.sector] ||= []).push((price / x.prev - 1) * 100);
    }
    const sectors = Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length]));
    const same = this.base.oiDay === this.day;
    // Open interest is skipped on expiry day, and in a replay of the day it had not been published for yet.
    const useOi = this.base.oiDay && !this.base.expiry && !(same && slot !== null);
    const useDeliv = this.base.oiDay && !(same && slot !== null);
    const cash = this.base.cash, flow = cash && !(cash.day >= this.day && slot !== null) ? cash.fii + cash.dii : null;
    const rows = list.map(({ it, bars, price }) => {
      const { x, s, sector, from } = it;
      const k = bars.length - from, old = it.past.map((p) => p[Math.min(k, p.length) - 1]).filter((v) => v > 0);
      let vol = 0;
      for (let i = from; i < bars.length; i++) vol += bars[i].v;
      const relVol = old.length && vol ? vol / (old.reduce((p, q) => p + q, 0) / old.length) : null;
      const deliv = useDeliv ? it.deliv : null;
      const a = analyse({ relVol, deliv, flow, bars, from, prevClose: x.prev, close: price, oiPct: useOi ? it.oi : null, oiDayChg: same ? (price / x.prev - 1) * 100 : it.oiMove, sectorChg: sectors[sector] });
      return { s, name: x.name, sector, price, prev: x.prev, bars, from, oiPct: useOi ? it.oi : null, deliv, ...a };
    });
    return { rows, sectors };
  }
}
