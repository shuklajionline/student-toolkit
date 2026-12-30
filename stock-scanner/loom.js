import { Feed, MARKETS, GIFT_API, INDEX_API, OPTIONS_API } from './feed.js';
import { readChart, WEIGHTS } from './analysis.js';
import { TESTED } from './setups.js';
import { yahooStream } from './stream.js';
import { panel } from './chain.js';
import { techPanel, latest, past } from './techpanel.js';
import { patterns, readings, verdict, PATTERNS } from './technicals.js';
import { loadEvents, nextResults, warnings, soon } from './events.js';
import { pickExpiry, perLot, table } from './fno.js';
import { startFlows, apply } from './flows.js';
import { startPractice, startAlerts } from './practice.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pct = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(2) + '%';
const ud = (n) => (n >= 0 ? 'u' : 'd');
const UP = '#3fe07f', DOWN = '#ff4760';
const wideMq = matchMedia('(min-width:820px)'), bigMq = matchMedia('(min-width:1100px)'), calm = matchMedia('(prefers-reduced-motion:reduce)');
const LIST_MS = 60000, CHART_MS = 15000, LOOM_MS = 1000;
const STREAM = ['localhost', '127.0.0.1'].includes(location.hostname) && !/[?&]online/.test(location.search) ? '/api/stream' : ''; // empty on the public site, and here with ?online to preview it
const dayName = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const feeds = { in: new Feed(MARKETS.in), us: new Feed(MARKETS.us) };
// Each loom: its market, address, and for an index the name of its price. Its stocks come from indexes.json.
const LOOMS = { in: { m: 'in', hash: 'india' }, n50: { m: 'in', hash: 'nifty50', index: 'Nifty 50' }, sensex: { m: 'in', hash: 'sensex', index: 'Sensex' }, bank: { m: 'in', hash: 'banknifty', index: 'Bank Nifty' }, us: { m: 'us', hash: 'us' } };
const views = Object.fromEntries(Object.keys(LOOMS).map((k) => [k, { sector: '', slot: null }]));
const fromHash = () => Object.keys(LOOMS).find((k) => '#' + LOOMS[k].hash === location.hash) || 'in';
let vk = fromHash(), id = LOOMS[vk].m, idx = null, snap = null, picks = { up: [], down: [] }, hover = '', open = '', tf = 5;
let deals = [], asked = new URLSearchParams(location.search).get('s') || '';
let G = null, base = document.createElement('canvas'), links = [], playing = 0, listTimer = 0, chartTimer = 0, note = '';
const F = () => feeds[id], V = () => views[vk], main = () => LOOMS[vk].index;
const own = () => (main() ? idx?.members[vk] || [] : null); // the stocks of this index, or null for the whole market
// The market as it stood, cut down to the stocks of this loom.
function view(slot) {
  const all = F().at(slot), list = own(); if (!list) return all;
  const mine = new Set(list), rows = all.rows.filter((r) => mine.has(r.s)), sums = {};
  for (const r of rows) (sums[r.sector] ||= []).push(r.chg);
  return { rows, sectors: Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length])) };
}
// An index as shown now. A Sensex that is more than a minute late is worked out from its members instead.
function indexNow(name) {
  const f = F(), x = f.indices?.[name]; if (!x) return null;
  if (name === 'Sensex' && f.isLive() && Date.now() / 1000 - x.time > 60) { const e = f.sensex(idx?.live); return e ? { ...x, price: e.price, bars: e.bars, est: true } : { ...x, late: true }; }
  // Its price can be live here while its free candles are still 15 minutes late.
  if (name === 'Sensex' && f.isLive() && x.time - (x.upto ?? x.time) > 300) { const e = f.sensex(idx?.live); if (e) return { ...x, bars: e.bars }; }
  return x;
}
const loadIndexes = () => fetch('indexes.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((d) => { idx = d; if (F().ready) render(); chain.refresh(); }).catch(() => { setTimeout(loadIndexes, 5000); });

/* ---------- tiles ---------- */
const COLS = [['c3', 12, 20], ['c2', 7, 12], ['c1', 3, 7], ['c0', 0, 3], ['cd', 0, 3]];
for (const w of [$('wu'), $('wd')]) {
  w.innerHTML = COLS.map(([c, a, b]) => `<div class="col ${c}">${Array.from({ length: b - a }, (_, i) => (c === 'cd'
    ? `<button type="button" class="card" data-r="${i}" hidden><canvas></canvas><span class="nm"></span><span class="sc"></span><span class="chg"></span><span class="lv"></span></button>`
    : `<button type="button" class="tile" data-r="${a + i}" hidden><canvas></canvas><span class="t"></span><span class="k"></span></button>`)).join('')}</div>`).join('') + '<p class="empty" hidden></p>';
}

function fit(c) {
  const w = c.clientWidth, h = c.clientHeight, k = Math.min(2, devicePixelRatio || 1);
  if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
  const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
  return [g, w, h];
}

function profile(bars, n) {
  const lo = Math.min(...bars.map((b) => b.l)), hi = Math.max(...bars.map((b) => b.h)), bin = (hi - lo) / n || 1;
  const buy = Array(n).fill(0), sell = Array(n).fill(0);
  for (const b of bars) {
    const i0 = Math.min(n - 1, Math.floor((b.l - lo) / bin)), i1 = Math.min(n - 1, Math.floor((b.h - lo) / bin));
    for (let i = i0; i <= i1; i++) (b.c >= b.o ? buy : sell)[i] += b.v / (i1 - i0 + 1);
  }
  return { lo, hi, bin, buy, sell, max: Math.max(1, ...buy.map((v, i) => v + sell[i])) };
}

function tileArt(c, r) {
  const [g, w, h] = fit(c);
  if (!w || !h) return;
  const n = Math.max(6, Math.floor(h / 4)), p = profile(r.bars.slice(r.from), n), bh = h / n;
  for (let i = 0; i < n; i++) {
    const y = h - (i + 1) * bh, a = (p.buy[i] / p.max) * w, b = (p.sell[i] / p.max) * w;
    g.globalAlpha = 0.72; g.fillStyle = r.dir > 0 ? UP : DOWN; g.fillRect(0, y, r.dir > 0 ? a : b, bh - 1.4);
    g.globalAlpha = 0.42; g.fillStyle = r.dir > 0 ? DOWN : UP; const o = r.dir > 0 ? b : a; g.fillRect(w - o, y, o, bh - 1.4);
  }
  g.globalAlpha = 1;
  const y = Math.min(h - 1, Math.max(1, h - ((r.price - p.lo) / (p.hi - p.lo || 1)) * h));
  g.strokeStyle = '#fff'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); g.setLineDash([]);
}

function candles(g, bars, x, y, bw, up, down) {
  for (const b of bars) {
    g.strokeStyle = g.fillStyle = b.c >= b.o ? up : down;
    const X = x(b); g.beginPath(); g.moveTo(X, y(b.h)); g.lineTo(X, y(b.l)); g.stroke();
    g.fillRect(X - bw / 2, Math.min(y(b.o), y(b.c)), bw, Math.max(1, Math.abs(y(b.o) - y(b.c))));
  }
}

function cardArt(c, r) {
  const [g, w, h] = fit(c), bars = r.bars.slice(r.from);
  if (!w || !h) return;
  const lo = Math.min(...bars.map((b) => b.l)), hi = Math.max(...bars.map((b) => b.h));
  const y = (p) => h - 5 - ((p - lo) / (hi - lo || 1)) * (h - 10), st = (w - 6) / bars.length;
  if (r.ob && r.ob.hi > lo && r.ob.lo < hi) { g.fillStyle = '#ffffff30'; g.fillRect(0, y(Math.min(hi, r.ob.hi)), w, Math.max(3, y(Math.max(lo, r.ob.lo)) - y(Math.min(hi, r.ob.hi)))); }
  candles(g, bars, (b) => (bars.indexOf(b) + 0.5) * st, y, Math.max(1, st * 0.6), r.dir > 0 ? '#b9ffd3' : '#7d8894', r.dir > 0 ? '#7d8894' : '#ffc2ca');
}

function fillWalls() {
  for (const [k, w] of [['up', $('wu')], ['down', $('wd')]]) {
    const list = picks[k];
    for (const b of w.querySelectorAll('button')) {
      const r = list[+b.dataset.r]; b.hidden = !r;
      if (!r) { delete b.dataset.s; continue; }
      b.dataset.s = r.s;
      const m = F().money.bind(F());
      if (b.className.startsWith('card')) {
        const [n, sc, ch, lv] = b.querySelectorAll('span');
        n.textContent = r.s; sc.textContent = `${k === 'up' ? 'Bullish' : 'Bearish'} ${r.score}`; ch.textContent = pct(r.chg);
        lv.innerHTML = `${m(r.price)}<br>${r.sup[0] ? `S ${m(r.sup[0])}` : 'No support'}<br>${r.res[0] ? `R ${m(r.res[0])}` : 'No resistance'}`;
        cardArt(b.querySelector('canvas'), r);
      } else {
        b.querySelector('.t').innerHTML = `${esc(r.s)}<span>${pct(r.chg)}</span>`;
        b.querySelector('.k').textContent = r.score;
        b.setAttribute('aria-label', `${r.s}, ${pct(r.chg)}, score ${r.score}`);
        tileArt(b.querySelector('canvas'), r);
      }
    }
    const e = w.querySelector('.empty'); e.hidden = list.length > 0; e.textContent = `No ${k === 'up' ? 'bullish' : 'bearish'} stocks${V().sector ? ' in ' + V().sector : ''} right now.`;
  }
}

/* ---------- loom ---------- */
function layout() {
  const wide = wideMq.matches, st = $('stage').getBoundingClientRect(), f = $('fan').getBoundingClientRect();
  const W = wide ? st.width : f.width, H = f.height, big = bigMq.matches, k = Math.min(2, devicePixelRatio || 1);
  for (const c of [$('loom'), base]) { c.width = Math.round(W * k); c.height = Math.round(H * k); }
  $('loom').style.width = W + 'px'; $('loom').style.height = H + 'px';
  const gap = big ? 86 : wide ? 58 : 14, colW = big ? 76 : 50, x0 = 50, xe = f.width - gap - colW;
  G = { wide, big, W, H, k, x0, xe, colW, xt: xe - 30, top: 82, bot: H - 28, st };
}

function drawBase() {
  if (!G || !snap) return;
  const { W, H, k, x0, xe, xt, colW, top, bot, wide } = G, g = base.getContext('2d'), rows = snap.rows, sec = V().sector;
  g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
  const ups = rows.filter((r) => r.chg > 0).sort((a, b) => a.chg - b.chg), dns = rows.filter((r) => r.chg < 0).sort((a, b) => b.chg - a.chg);
  const share = ups.length / Math.max(1, ups.length + dns.length), zy = top + (bot - top) * Math.min(0.78, Math.max(0.22, share));
  const sizes = rows.map((r) => Math.abs(r.chg)).sort((a, b) => a - b), mx = Math.max(0.5, sizes[Math.floor(sizes.length * 0.985)] || 1);
  const y = (v) => (v >= 0 ? zy - Math.sqrt(Math.min(1, v / mx)) * (zy - top) : zy + Math.sqrt(Math.min(1, -v / mx)) * (bot - zy));
  const n = V().slot ?? F().end, x = (t) => x0 + Math.min(1, (t + 300 - F().t0) / 300 / n) * (xt - x0);
  G.y = y; G.x = x; G.zy = zy; G.slot = {}; G.path = {};
  ups.forEach((r, i) => { G.slot[r.s] = zy - 3 - ((i + 0.5) / ups.length) * (zy - top - 3); });
  dns.forEach((r, i) => { G.slot[r.s] = zy + 3 + ((i + 0.5) / dns.length) * (bot - zy - 3); });
  const sums = {};
  for (const r of rows) {
    const p = new Path2D(), sy = G.slot[r.s] ?? zy; p.moveTo(x0, zy);
    for (let i = r.from; i < r.bars.length; i++) {
      const b = r.bars[i], v = (b.c / r.prev - 1) * 100, X = x(b.t); p.lineTo(X, y(v));
      const q = ((sums[r.sector] ||= {})[b.t - (b.t % 300)] ||= [0, 0]); q[0] += v; q[1]++;
    }
    const ly = y(r.chg); p.lineTo(xt, ly); p.bezierCurveTo(xt + 15, ly, xe - 15, sy, xe, sy); G.path[r.s] = p;
  }
  // Threads: green above the previous close, red below it.
  g.lineWidth = 1;
  for (const [col, y0, y1] of [[UP, 0, zy], [DOWN, zy, H]]) {
    g.save(); g.beginPath(); g.rect(0, y0, xe + 1, y1 - y0); g.clip(); g.strokeStyle = col;
    for (const r of rows) { g.globalAlpha = sec ? (r.sector === sec ? 0.95 : 0.07) : 0.5; g.stroke(G.path[r.s]); }
    g.restore();
  }
  // Blue: average of each sector.
  g.strokeStyle = '#4d86ff';
  const many = {}; for (const r of rows) many[r.sector] = (many[r.sector] || 0) + 1;
  for (const s in sums) {
    if (many[s] < 2) continue; // one stock is not an average
    g.globalAlpha = sec ? (s === sec ? 1 : 0) : 0.75; g.lineWidth = s === sec ? 3 : 1.5; g.beginPath(); g.moveTo(x0, zy);
    for (const t of Object.keys(sums[s]).map(Number).sort((a, b) => a - b)) if (sums[s][t][1] > 1) g.lineTo(x(t), y(sums[s][t][0] / sums[s][t][1]));
    g.stroke();
  }
  g.globalAlpha = 1; g.lineWidth = 1;
  // Column: one bar per stock, as long as its score.
  g.fillStyle = '#ffffff0d'; g.fillRect(xe, top, colW, bot - top);
  for (const [list, col, hgt] of [[ups, UP, zy - top], [dns, DOWN, bot - zy]]) {
    const bh = Math.max(1, Math.min(main() ? 20 : 5, hgt / Math.max(1, list.length) - (main() ? 2 : 0.8))); g.fillStyle = col;
    for (const r of list) { g.globalAlpha = sec && r.sector !== sec ? 0.12 : 0.85; g.fillRect(xe, G.slot[r.s] - bh / 2, (r.score / 100) * colW, bh); }
  }
  // With few stocks there is room to name each one.
  if (main() && Math.min((zy - top) / Math.max(1, ups.length), (bot - zy) / Math.max(1, dns.length)) >= 13) {
    g.font = `600 ${G.big ? 13 : 11}px "Hanken Grotesk",sans-serif`; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 4;
    for (const r of [...ups, ...dns]) { g.globalAlpha = sec && r.sector !== sec ? 0.2 : 1; g.fillText(r.s, xe + 4, G.slot[r.s] + 0.5, colW - 6); }
    g.shadowBlur = 0;
  }
  g.globalAlpha = 1; g.strokeStyle = '#ffffffa0'; g.strokeRect(xe + 0.5, top + 0.5, colW, bot - top);
  // Scale
  g.fillStyle = UP; g.fillRect(6, top, 4, zy - top); g.fillStyle = DOWN; g.fillRect(6, zy, 4, bot - zy);
  g.font = '12px "Hanken Grotesk",sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#AFC1E0';
  let last = [zy];
  for (const v of [5, 4, 3, 2, 1, 0.5, 0.25]) for (const d of [1, -1]) {
    if (v > mx) continue;
    const yy = y(v * d); if (last.some((q) => Math.abs(q - yy) < 17)) continue;
    last.push(yy); g.fillText((d > 0 ? '+' : '−') + v, 14, yy);
  }
  g.fillText('0', 14, zy);
  // Time
  g.textAlign = 'center';
  const every = n > 40 ? 60 : n > 15 ? 30 : 15;
  for (let m = Math.ceil((F().m.open + 1) / every) * every; m < F().m.open + n * 5; m += every) {
    const X = x0 + ((m - F().m.open) / 5 / n) * (xt - x0); if (X < xt - 30 && (G.big || m % 120 === 0 || n < 40)) g.fillText(F().clock(m).replace(':00', ''), X, H - 12);
  }
  // The index itself, in white over its stocks
  const X0 = main() && indexNow(main());
  if (X0?.bars?.length) {
    const cut = V().slot === null ? Infinity : F().t0 + V().slot * 300, line = X0.bars.filter((b) => b.t >= F().t0 && b.t < cut), v = (p) => y((p / X0.prev - 1) * 100);
    if (line.length) {
      const end = V().slot === null ? X0.price : line[line.length - 1].c;
      const path = () => { g.beginPath(); g.moveTo(x0, zy); for (const b of line) g.lineTo(x(b.t), v(b.c)); g.lineTo(xt, v(end)); g.stroke(); };
      g.textAlign = 'left'; g.lineJoin = 'round'; g.strokeStyle = '#010614'; g.lineWidth = 7; path(); g.strokeStyle = '#fff'; g.lineWidth = 3; path(); g.lineWidth = 1;
    }
  }
  // Every stock's move and volume along one line
  const mid = 42, sx0 = 16, sx1 = G.big ? xe - 20 : G.wide ? xe - 40 : W - 165, cx = (sx0 + sx1) / 2;
  g.strokeStyle = '#ffffff45'; g.beginPath(); g.moveTo(sx0, mid); g.lineTo(sx1, mid); g.moveTo(cx, mid - 14); g.lineTo(cx, mid + 14); g.stroke();
  for (const r of rows) {
    const X = cx + Math.max(-1, Math.min(1, r.chg / mx)) * (sx1 - cx), h = Math.min(26, 5 + 7 * (r.relVol || 1));
    g.globalAlpha = 0.75; g.fillStyle = r.chg >= 0 ? UP : DOWN; g.fillRect(X, r.chg >= 0 ? mid - h : mid, 2, h);
  }
  g.globalAlpha = 1; g.textAlign = 'left';
  // Zero line, and links into the walls
  links = []; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, zy); g.lineTo(xe + colW, zy);
  if (wide) {
    const xs = xe + colW, wl = $('walls').getBoundingClientRect(), xw = wl.left - G.st.left, div = ($('wu').getBoundingClientRect().bottom + $('wd').getBoundingClientRect().top) / 2 - G.st.top;
    g.bezierCurveTo(xs + 46, zy, xw - 40, div, xw, div); g.lineTo(W - 14, div); g.stroke(); g.lineWidth = 1;
    for (const [w, col] of [[$('wu'), UP], [$('wd'), DOWN]]) for (const b of w.querySelectorAll('.tile:not([hidden])')) {
      if (!b.offsetWidth) continue;
      const q = b.getBoundingClientRect(), a = G.slot[b.dataset.s]; if (a === undefined) continue;
      const l = { s: b.dataset.s, col, p: [xs, a, xs + 40, a, xw - 40, q.top + q.height / 2 - G.st.top, xw, q.top + q.height / 2 - G.st.top], o: Math.random() };
      links.push(l); g.strokeStyle = col; g.globalAlpha = 0.45; g.beginPath(); g.moveTo(l.p[0], l.p[1]); g.bezierCurveTo(...l.p.slice(2)); g.stroke();
    }
    g.globalAlpha = 1;
  } else g.stroke();
}

function paint(now = 0) {
  if (!G || !snap) return;
  const g = $('loom').getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, base.width, base.height);
  g.globalAlpha = hover ? 0.35 : 1; g.drawImage(base, 0, 0); g.globalAlpha = 1; g.setTransform(G.k, 0, 0, G.k, 0, 0);
  if (!calm.matches) for (const l of links) {
    const t = (now / 2600 + l.o) % 1, u = 1 - t, p = l.p, c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    g.fillStyle = l.col; g.beginPath(); g.arc(c[0] * p[0] + c[1] * p[2] + c[2] * p[4] + c[3] * p[6], c[0] * p[1] + c[1] * p[3] + c[2] * p[5] + c[3] * p[7], 2.2, 0, 7); g.fill();
  }
  if (hover && G.path[hover]) {
    g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.stroke(G.path[hover]); g.lineWidth = 1;
    if (G.slot[hover] !== undefined) { g.fillStyle = '#fff'; g.fillRect(G.xe, G.slot[hover] - 1.5, G.colW, 3); }
    const l = links.find((q) => q.s === hover);
    if (l) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(l.p[0], l.p[1]); g.bezierCurveTo(...l.p.slice(2)); g.stroke(); }
  }
}
let lastFrame = 0;
function frame(t) { requestAnimationFrame(frame); if (t - lastFrame > 32 && links.length && !calm.matches) { lastFrame = t; paint(t); } }
requestAnimationFrame(frame);

function placeSectors() {
  const list = Object.entries(snap.sectors).sort((a, b) => b[1] - a[1]), had = document.activeElement?.dataset?.k;
  $('sectors').innerHTML = list.map(([k, v]) => `<button type="button" data-k="${esc(k)}" aria-pressed="${V().sector === k}">${esc(k)}<span class="${ud(v)}">${pct(v)}</span></button>`).join('');
  if (had) $('sectors').querySelector(`[data-k="${CSS.escape(had)}"]`)?.focus({ preventScroll: true });
  if (!G.big) return;
  const step = Math.min(24, (G.bot - G.top) / list.length), ys = list.map(([, v]) => G.y(v) - 10);
  for (let i = 0; i < ys.length; i++) ys[i] = Math.max(ys[i], i ? ys[i - 1] + step : G.top);
  for (let i = ys.length - 1; i >= 0; i--) ys[i] = Math.min(ys[i], i === ys.length - 1 ? G.bot - 21 : ys[i + 1] - step);
  [...$('sectors').children].forEach((b, i) => { b.style.top = ys[i] + 'px'; });
}

// GIFT Nifty trades about 21 hours a day, so it has its own timer and shows the time of its last trade.
// Every 2 seconds here. Every 5 online, to stay inside the free service's daily limit.
const GIFT_MS = STREAM ? 2000 : 5000;
let gift = null, giftTimer = 0, giftBusy = false;
async function readGift() {
  clearTimeout(giftTimer);
  let wait = GIFT_MS;
  if (id === 'in' && !document.hidden && !giftBusy) {
    giftBusy = true;
    try {
      const r = await fetch(GIFT_API, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(r.status);
      const old = gift; gift = await r.json();
      if (Date.now() - gift.t > 1200e3) wait = 30000; // no trade for 20 minutes: the exchange is closed
      if (id === 'in' && F().ready) {
        const box = $('gift'); if (box) box.innerHTML = giftText(); else showFlow();
        if (old && old.price !== gift.price && !calm.matches) $('gift')?.querySelector('b').animate([{ color: gift.price > old.price ? UP : DOWN }, { color: '#f3f5f7' }], 900);
      }
    } catch { wait = 15000; /* keep the last price; its time is shown */ }
    giftBusy = false;
  }
  clearTimeout(giftTimer); giftTimer = setTimeout(readGift, wait);
}
document.addEventListener('visibilitychange', readGift); addEventListener('hashchange', () => setTimeout(readGift)); setTimeout(readGift);
// Nifty, S&P 500 and the others move every few seconds, starting with the pre-open session.
const INDEX_MS = 10000; // a safety net: the streams are much faster
async function readIndex() {
  const f = F(), mine = id;
  if (!document.hidden && f.ready && (f.isOpen() || f.isEarly())) {
    try {
      const r = await fetch(`${INDEX_API}?market=${mine}`, { signal: AbortSignal.timeout(10000) });
      if (r.ok) { for (const [n, x] of Object.entries(await r.json())) if (!(f.indices?.[n]?.time > x.t)) f.indices = { ...f.indices, [n]: { ...f.indices?.[n], price: x.price, prev: x.prev, time: x.t } }; if (mine === id) { showFlow(); status(); } }
    } catch { /* keep the last values */ }
  }
  setTimeout(readIndex, INDEX_MS);
}
setTimeout(readIndex, 3000);
function giftText() {
  const l = F().local(gift.t / 1000), old = Date.now() - gift.t > 43200e3, sec = String(new Date(gift.t).getUTCSeconds()).padStart(2, '0');
  return `<span>GIFT Nifty, ${old ? dayName(l.day) + ' ' : ''}${gift.slow ? F().clock(l.min) : F().clock(l.min).replace(' ', `:${sec} `)}</span><b>${gift.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</b> <small class="${ud(gift.pct)}">${pct(gift.pct)}${gift.slow ? ', delayed' : ''}</small>`;
}
function showFlow() {
  const f = F(), b = f.base, out = [], early = id === 'in' && f.isEarly();
  apply(b);
  // The index of this loom comes first.
  const names = Object.keys(f.indices || {}).sort((a, b) => (b === main()) - (a === main()));
  for (const n of names) { const x = indexNow(n), c = (x.price / x.prev - 1) * 100; out.push(`<div data-i="${esc(n)}"${n === main() ? ' class="main"' : ''}><span>${esc(n)}${x.est ? ', calculated live' : x.late ? ', 15 min late' : ''}${early && f.local(x.time).day === f.local(Date.now() / 1000).day ? ', pre-open' : ''}</span><b>${x.price.toLocaleString(f.m.locale, { maximumFractionDigits: 2 })}</b> <small class="${ud(c)}">${pct(c)}</small></div>`); }
  if (id === 'in' && gift) out.splice(1, 0, `<div id="gift">${giftText()}</div>`);
  const cr = (n) => `<b class="${ud(n)}">${n >= 0 ? '+' : '−'}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')} cr</b>`;
  if (b.cash) out.push(`<div><span>FII net cash, ${dayName(b.cash.day)}</span>${cr(b.cash.fii)}</div>`, `<div><span>DII net cash, ${dayName(b.cash.day)}</span>${cr(b.cash.dii)}</div>`);
  const p = b.positions?.[0], old = b.positions?.[1];
  if (p) for (const [k, who] of [['FII', p.FII], ['DII', p.DII]]) {
    const share = (z) => (100 * z.indexLong) / (z.indexLong + z.indexShort), a = share(who);
    out.push(`<div><span>${k} index futures, ${dayName(p.day)}</span><b>${a.toFixed(0)}% long</b> <small>${old ? `was ${share(old[k]).toFixed(0)}%` : ''}</small><i style="--w:${a}%"></i></div>`);
  }
  if (id === 'us') out.push('<div><span>FII and DII</span><small>India only. US exchanges publish no daily equivalent.</small></div>');
  if (STREAM) {
    const say = { ok: ['Upstox', 'connected, all stocks'], missing: ['Yahoo', 'no Upstox token added yet'], rejected: ['Yahoo', 'Upstox did not accept the token'], unreachable: ['Yahoo', 'Upstox could not be reached'] }[id === 'in' ? broker : ''] || (id === 'us' && usFeed !== 'Yahoo' ? [usFeed, 'fastest prices for up to 50 stocks'] : ['Yahoo', '']);
    out.push(`<div><span>Price feed</span><b>${say[0]}</b> <small>${say[1]}</small></div>`);
  }
  $('flow').innerHTML = out.join('');
}

function status() {
  const f = F(); if (!f.ready) return;
  const l = f.local(f.latest), live = f.isLive();
  $('status').className = live ? 'on' : '';
  $('status').innerHTML = `<b>${live ? 'Live' : f.isOpen() ? 'Not live' : f.isEarly() ? `Opens at ${f.clock(f.m.open)}` : 'Market closed'}</b>, prices at ${f.clock(l.min)} ${f.m.zone}, ${dayName(f.day)}${live && rate ? `, ${rate} price changes a second` : ''}${esc(note)}`;
}

function render() {
  const f = F(), v = V();
  for (const b of $('markets').children) b.setAttribute('aria-pressed', b.dataset.m === vk);
  document.title = `${main() || (id === 'us' ? 'US market' : 'Indian market')}: Time loom`;
  const inMarket = f.ready && (!main() || !!idx);
  chain.show(inMarket && main() && v.slot === null ? vk : '');
  $('msg').hidden = inMarket; $('walls').style.visibility = $('sectors').style.visibility = inMarket ? '' : 'hidden';
  if (!inMarket) { tech.draw(''); snap = null; deals = []; $('setups').hidden = $('jump').hidden = $('fd').hidden = document.querySelector('.fdj').hidden = true; links = []; $('counts').textContent = ''; $('flow').innerHTML = '<div><span>Loading market data</span><b>…</b></div>'; const c = $('loom'); c.getContext('2d').setTransform(1, 0, 0, 1, 0, 0); c.getContext('2d').clearRect(0, 0, c.width, c.height); return; }
  if (v.slot !== null && v.slot >= f.end && !playing) v.slot = null;
  snap = view(v.slot); deals = f.setups(v.slot).filter((q) => !main() || own().includes(q.s));
  const by = (a, b) => b.score - a.score || Math.abs(b.chg) - Math.abs(a.chg), inS = (r) => !v.sector || r.sector === v.sector;
  const up = snap.rows.filter((r) => r.chg > 0), dn = snap.rows.filter((r) => r.chg < 0);
  picks = { up: up.filter(inS).sort(by).slice(0, 20), down: dn.filter(inS).sort(by).slice(0, 20) };
  $('counts').innerHTML = `<span class="u">Bullish<b>${up.length}</b></span><span class="d">Bearish<b>${dn.length}</b></span>`;
  if ($('names').dataset.m !== vk) { $('names').dataset.m = vk; $('names').innerHTML = snap.rows.map((r) => `<option value="${esc(r.s)}">${esc(r.name)}</option>`).join(''); }
  $('time').max = f.end; $('time').value = v.slot ?? f.end;
  $('at').textContent = f.clock(v.slot === null ? f.local(f.latest).min : f.m.open + v.slot * 5);
  showSetups(); showFlow(); fillWalls(); layout(); drawBase(); placeSectors(); paint(performance.now()); status(); about(); watch(); tech.draw(main() && v.slot === null ? main() : '');
  if (open) popup();
  else if (asked) { const s = asked; asked = ''; if (snap.rows.some((r) => r.s === s)) openStock(s); }
}

/* ---------- trade setups ---------- */
const running = (q) => q.out === undefined;
function stage(q) {
  if (q.state === 'target') return ['Reached target 2', 'u'];
  if (q.state === 'half') return ['Reached target 1, then back to entry', 'u'];
  if (q.state === 'stop') return ['Stop loss hit', 'd'];
  if (q.state === 'time') return [q.t1hit ? 'Reached target 1, closed at day end' : 'Closed at day end', q.r > 0 ? 'u' : 'd'];
  if (q.t1hit) return ['Target 1 reached, stop now at entry', 'u'];
  const gone = (q.d * (q.price - q.entry)) / q.risk;
  if (gone > 0.5) return ['Price has already moved away from entry', ''];
  if (gone < -0.5) return ['Price is close to the stop', 'd'];
  return ['Price is near entry', ''];
}
const because = (q, m) => `${q.kind === 'sweep' ? `Price swept the ${q.d > 0 ? 'low' : 'high'} at ${m(q.zone.level)} and closed back ${q.d > 0 ? 'above' : 'below'} it` : `Price bounced ${q.d > 0 ? 'up' : 'down'} from the order block at ${m(q.zone.level)}`}, ${q.d > 0 ? 'above' : 'below'} VWAP, on ${q.vol.toFixed(1)} times recent volume.`;
const planRows = (q, m) => [['Entry', q.entry, ''], ['Stop loss', q.stop, 'd'], ['Target 1', q.t1, 'u'], ['Target 2', q.t2, 'u']].map(([n, p, c]) => `<div><dt>${n}</dt><dd class="${c}">${m(p)}${n === 'Entry' ? '' : ` <small>${pct((p / q.entry - 1) * 100)}</small>`}</dd></div>`).join('');
// Known dates that can upset a trade. Without them the page still works, only without warnings.
let events = null;
const readEvents = () => loadEvents().then((e) => { events = e; if (snap) { showSetups(); if (open) popup(); } }).catch(() => {});
readEvents(); setInterval(readEvents, 6 * 3600e3);
const careful = (s) => warnings(events, id, s, F().day, F().base.expiries);
function ahead() {
  const list = V().slot === null ? soon(events, id, Date.now()) : [];
  $('ahead').hidden = !list.length;
  $('ahead').innerHTML = list.map((x) => `<b>${esc(x.name)}</b>, ${new Date(x.t).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', hour: 'numeric', minute: '2-digit' })} IST. ${esc(x.why)}`).join('<br>') + ' <a href="events.html">All events</a>';
}
// Futures and options exist here for Indian stocks only. Live prices need Upstox, so they show on this computer; lot sizes show everywhere.
const live = {};
const lotOf = (s) => (id === 'in' && F().base.stocks[s]?.[4]) || 0, expiryNow = () => pickExpiry(F().base.expiries || [], F().day);
const lotLine = (q, m) => { const n = lotOf(q.s); return n ? `<span class="sw">One futures lot (${n.toLocaleString('en-IN')} shares) loses about ${m(Math.abs(Math.round(perLot(q, q.stop, n))), 0)} at the stop.</span>` : ''; };
const foPlan = (q, m) => { const n = lotOf(q.s), e = expiryNow(), x = V().slot === null && live[q.s]; return n && e ? table(q, n, x?.expiry || e, x || null, { money: m, day: dayName }) : ''; };
async function readFno() {
  const s = open, q = deals.find((z) => z.s === s);
  if (!STREAM || id !== 'in' || !q || !running(q) || V().slot !== null || document.hidden) return;
  try { const r = await fetch(`/api/fno?stock=${encodeURIComponent(s)}`); if (r.ok) live[s] = await r.json(); else delete live[s]; } catch { delete live[s]; }
  if (open === s) popup();
}
const when = (q) => F().clock(F().local(q.t + 300).min);
function showSetups() {
  const f = F(), m = f.money.bind(f), on = deals.filter(running), done = deals.filter((q) => !running(q)), t = TESTED[id];
  $('setups').hidden = $('jump').hidden = false; $('fd').hidden = document.querySelector('.fdj').hidden = id === 'us';
  $('jump').textContent = `Setups ${on.length || deals.length}`;
  $('sn').textContent = V().slot !== null ? `As they stood at ${f.clock(f.m.open + V().slot * 5)}` : f.isOpen() ? `${on.length} running, ${done.length} finished today` : `Market closed. These are from ${dayName(f.day)}`;
  $('tested').innerHTML = `<b>Read this first.</b> Tested on the last 60 trading days, these rules won ${t.won}% of ${t.trades} trades and ${t.avg > 0 ? 'made' : 'lost'} on average ${Math.abs(t.avg).toFixed(2)} times the risk per trade after costs. ${t.verdict} Use this to learn, not as advice to trade.`;
  const card = (q) => { const [say, c] = stage(q); return `<button type="button" class="setup ${q.d > 0 ? 'long' : 'short'}${running(q) ? '' : ' done'}" data-s="${esc(q.s)}"><span class="st"><b>${esc(q.s)}</b><i>${q.d > 0 ? 'Buy side' : 'Sell side'}</i><span>${m(q.price)}</span></span><span class="sg ${c}">${say}${running(q) ? '' : `, ${q.r > 0 ? '+' : q.r < 0 ? '−' : ''}${Math.abs(q.r).toFixed(1)}× risk`}</span><dl>${planRows(q, m)}</dl><span class="sw">Found at ${when(q)}. ${esc(because(q, m))}</span>${lotLine(q, m)}${careful(q.s).map((w) => `<span class="care">${esc(w)}</span>`).join('')}</button>`; };
  ahead();
  const had = document.activeElement?.closest?.('.setup')?.dataset.s;
  const html = [...on, ...done].map(card).join('') || `<p class="none">${f.isOpen() ? 'No setup passes every rule right now. That is normal: most of the time there is nothing to do.' : 'No setup passed every rule in this session.'}</p>`;
  if ($('slist').dataset.h !== html) { $('slist').innerHTML = html; $('slist').dataset.h = html; if (had) $('slist').querySelector(`[data-s="${CSS.escape(had)}"]`)?.focus({ preventScroll: true }); }
}

const LABEL = { move: 'size of move', vwap: 'side of VWAP', block: 'order block', sweep: 'liquidity sweep', volume: 'volume above normal', flow: 'FII + DII net cash', oi: 'open interest', delivery: 'delivery above usual', sector: 'sector' };
function about() {
  const r = snap.rows[0]; if (!r) return;
  const used = Object.keys(LABEL).filter((k) => r.parts[k] !== null), off = Object.keys(LABEL).filter((k) => r.parts[k] === null);
  $('uses').textContent = `Points out of 100: ${used.map((k) => `${LABEL[k]} ${WEIGHTS[k]}`).join(', ')}.` + (off.length ? ` Not counted right now: ${off.map((k) => LABEL[k]).join(', ')}; the rest is scaled up to 100.` : '');
  const liveText = STREAM && id === 'in' && broker === 'ok' ? 'While the market is open, prices and volume for all Indian stocks stream in from Upstox trade by trade. The loom and scores redraw every second.' : 'While the market is open, prices for up to 100 stocks stream in trade by trade: every tile, the open chart and the most traded names. The loom and scores redraw every second. Other stocks and all volumes refresh every minute.';
  $('fresh').textContent = id === 'in'
    ? (main() ? `This loom shows only the ${snap.rows.length} stocks in the ${main()}. The white thread is the index itself. ` : '') + (vk === 'sensex' ? 'The stock prices are from NSE. ' : '') + (indexNow('Sensex')?.est ? `The free Sensex price is 15 minutes late, so the live one is calculated from its 30 stocks. In a test, 95% of values were within ${idx.live.err}%. ` : '') + liveText + ' FII/DII, open interest and delivery are published by NSE only once a day after the close. FII/DII is one figure for the whole market, so it lifts all bullish or all bearish stocks equally.'
    : liveText + ' There is no daily FII/DII, delivery or stock futures data for US stocks, so the score leaves them out.';
}

/* ---------- pop-up chart ---------- */
function popup() {
  const r = snap?.rows.find((q) => q.s === open); if (!r) return;
  const f = F(), m = f.money.bind(f);
  $('pn').textContent = r.s; $('ps').textContent = `${r.name}, ${r.sector}`;
  $('pp').textContent = m(r.price); $('pc').textContent = pct(r.chg); $('pc').className = ud(r.chg);
  const live = f.isLive() && V().slot === null, t = new Date(f.raw[r.s].time * 1000).toLocaleTimeString('en-IN', { timeZone: f.m.tz, hour: 'numeric', minute: '2-digit', second: '2-digit' });
  $('pl').className = live ? 'on' : '';
  $('pl').textContent = V().slot !== null ? `Replay at ${$('at').textContent}` : `${live ? 'Live' : 'Last price'}, ${t} ${f.m.zone}`;
  for (const b of document.querySelectorAll('.tf button')) b.setAttribute('aria-pressed', +b.dataset.tf === tf);
  const lines = readChart(r, m);
  if (r.oiPct !== null) lines.push(`Futures open interest changed ${pct(r.oiPct)} on ${dayName(f.base.oiDay)}${r.label ? `: ${r.label.toLowerCase()}` : ''}.`);
  if (r.deliv) lines.push(`Delivery was ${r.deliv.now.toFixed(1)}% on ${dayName(f.base.oiDay)}, against a usual ${r.deliv.usual.toFixed(1)}%.`);
  const q = deals.find((z) => z.s === r.s);
  $('plan').hidden = !q;
  if (q) { const [say, c] = stage(q); $('plan').innerHTML = `<p><button type="button" class="size">Size and practise this trade</button></p><p><b>Possible ${q.d > 0 ? 'buy' : 'sell'} setup, ${when(q)}</b> <span class="${c}">${say}</span></p><dl>${planRows(q, m)}</dl><p>${esc(because(q, m))} The idea is wrong if price reaches ${m(q.stop)}.</p>${careful(r.s).map((w) => `<p class="care">${esc(w)}</p>`).join('')}${foPlan(q, m)}`; }
  else lines.push(...careful(r.s));
  const due = nextResults(events, id, r.s, f.day); if (due) lines.push(`Next results: ${dayName(due.d)}${due.note ? ` (${due.note.toLowerCase()})` : ''}.`);
  if (V().slot === null) {
    const all = r.bars.filter((b) => b.t % 300 === 0), done = all.length && all[all.length - 1].t + 300 > Date.now() / 1000 ? all.slice(0, -1) : all, v = verdict(readings(done, r.price)), p = latest(patterns(done, 300), done)[0];
    if (v.up + v.down) lines.unshift(`Technicals on 5-minute candles: ${v.say.toLowerCase()} (${v.up} bullish, ${v.down} bearish).`);
    if (p) lines.splice(1, 0, `${p.d > 0 ? 'Bullish' : 'Bearish'} pattern at ${f.clock(f.local(done[p.i].t + 300).min)}: ${PATTERNS[p.k][0].toLowerCase()}. On the indices this was${idx ? ' ' + past(idx.record?.[5], p.k, p.d).replace(/^Right/, 'right').replace(/^Too few past cases to judge\.$/, 'too rare to judge') : ' not tested'}.`);
  }
  $('read').innerHTML = lines.map((l) => `<li>${esc(l)}</li>`).join('');
  $('why').textContent = `${r.dir > 0 ? 'Bullish' : 'Bearish'} score ${r.score} of 100`;
  $('parts').innerHTML = Object.keys(LABEL).filter((k) => r.parts[k] !== null).map((k) => `<div class="${r.parts[k] ? '' : 'no'}"><span>${LABEL[k][0].toUpperCase() + LABEL[k].slice(1)}</span><span>${r.parts[k]} / ${WEIGHTS[k]}</span></div>`).join('');
  chart(r);
}

function chart(r) {
  const [g, W, H] = fit($('chart')), f = F(), cut = V().slot === null ? Infinity : f.t0 + V().slot * 300;
  let bars = tf === 1 && f.minute[r.s] ? f.minute[r.s].filter((b) => b.t < cut) : r.bars.slice(r.from), sec = tf === 1 && f.minute[r.s] ? 60 : 300;
  if (!bars.length || !W) return;
  let pv = 0, vol = 0; const vw = new Map(bars.map((b) => { pv += ((b.h + b.l + b.c) / 3) * b.v; vol += b.v; return [b.t, vol ? pv / vol : b.c]; }));
  if (sec === 60) bars = bars.slice(-120);
  const t0 = bars[0].t, axis = 78, prof = Math.min(100, W * 0.16), right = W - axis - prof - 8, bot = H - 22, top = 8;
  const n = sec === 60 ? Math.max(60, (bars[bars.length - 1].t - t0) / sec + 4) : f.slots, step = right / n, x = (t) => ((t - t0) / sec + 0.5) * step;
  let lo = Math.min(...bars.map((b) => b.l)), hi = Math.max(...bars.map((b) => b.h)); const span = hi - lo || hi * 0.01, near = (p) => p > lo - span * 0.35 && p < hi + span * 0.35;
  const lv = [...r.sup.map((p, i) => [p, 'S' + (i + 1), UP]), ...r.res.map((p, i) => [p, 'R' + (i + 1), DOWN])].filter((q) => near(q[0])), ob = r.ob && near(r.ob.lo) && near(r.ob.hi) ? r.ob : null;
  const deal = deals.find((z) => z.s === r.s), dl = deal ? [[deal.entry, 'Entry', '#fff'], [deal.stop, 'Stop', DOWN], [deal.t1, 'T1', UP], [deal.t2, 'T2', UP]] : [];
  const ext = [...dl.map((q) => q[0]), ...lv.map((q) => q[0]), ...(ob ? [ob.lo, ob.hi] : []), r.price]; lo = Math.min(lo, ...ext) - span * 0.05; hi = Math.max(hi, ...ext) + span * 0.05;
  const y = (p) => bot - ((p - lo) / (hi - lo)) * (bot - top);
  g.font = '12px "Hanken Grotesk",sans-serif'; g.textBaseline = 'middle';
  const raw = (hi - lo) / 5, mag = 10 ** Math.floor(Math.log10(raw)), gr = [1, 2, 5, 10].map((q) => q * mag).find((q) => q >= raw), fmt = (p) => p.toLocaleString(f.m.locale, { maximumFractionDigits: 2 });
  for (let p = Math.ceil(lo / gr) * gr; p < hi; p += gr) { g.strokeStyle = '#13306B'; g.beginPath(); g.moveTo(0, y(p)); g.lineTo(W - axis, y(p)); g.stroke(); g.fillStyle = '#AFC1E0'; if (Math.abs(y(p) - y(r.price)) > 16) g.fillText(fmt(p), W - axis + 5, y(p)); }
  g.textAlign = 'center'; const ev = sec === 60 ? 30 : 60;
  const m0 = f.m.open + Math.round((t0 - f.t0) / 60);
  for (let m = Math.ceil((m0 + 1) / ev) * ev; m < m0 + (n * sec) / 60; m += ev) { const X = x(t0 + (m - m0) * 60); if (X > 24 && X < right - 20 && (W > 520 || sec === 60 || m % 120 === 0)) g.fillText(f.clock(m).replace(':00', ''), X, H - 8); }
  g.textAlign = 'left';
  if (ob) { const X = Math.max(0, x(ob.t)); g.fillStyle = r.dir > 0 ? '#3fe07f38' : '#ff476038'; g.fillRect(X, y(ob.hi), right - X, Math.max(3, y(ob.lo) - y(ob.hi))); g.fillStyle = '#fff'; g.fillText('Order block', Math.min(X + 5, right - 90), y(ob.hi) - 8); }
  for (const [p, name, col] of dl) { const X = Math.max(0, x(deal.t)); g.strokeStyle = g.fillStyle = col; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X, y(p)); g.lineTo(right, y(p)); g.stroke(); g.lineWidth = 1; g.textAlign = 'right'; g.fillText(name, right - 3, y(p) - 8); g.textAlign = 'left'; }
  g.setLineDash([2, 4]); for (const [p, name, col] of lv) { g.strokeStyle = g.fillStyle = col; g.beginPath(); g.moveTo(0, y(p)); g.lineTo(right, y(p)); g.stroke(); g.fillText(name, 2, y(p) - 8); } g.setLineDash([]);
  candles(g, bars, (b) => x(b.t), y, Math.max(1.5, step * 0.64), UP, DOWN);
  g.strokeStyle = '#5b93ff'; g.lineWidth = 1.8; g.beginPath(); bars.forEach((b, i) => { const q = Math.max(top, Math.min(bot, y(vw.get(b.t)))); i ? g.lineTo(x(b.t), q) : g.moveTo(x(b.t), q); }); g.stroke(); g.lineWidth = 1;
  if (r.sweep && r.sweep.t >= t0) { const d = r.dir, b = bars.filter((q) => q.t >= r.sweep.t && q.t < r.sweep.t + 300).sort((p, q) => (d > 0 ? p.l - q.l : q.h - p.h))[0]; if (b) { const Y = y(d > 0 ? b.l : b.h) + d * 5, X = x(b.t); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 6, Y + d * 10); g.lineTo(X + 6, Y + d * 10); g.fill(); } }
  const N = 26, p = profile(bars, N);
  for (let i = 0; i < N; i++) { const Y = y(p.lo + (i + 1) * p.bin), h = Math.max(1, y(p.lo + i * p.bin) - Y - 1), a = (p.buy[i] / p.max) * prof, b = (p.sell[i] / p.max) * prof; g.fillStyle = '#2c9c5a'; g.fillRect(right + 8, Y, a, h); g.fillStyle = '#b23446'; g.fillRect(right + 8 + a, Y, b, h); }
  g.fillStyle = r.dir > 0 ? UP : DOWN; g.fillRect(W - axis, y(r.price) - 10, axis, 20); g.fillStyle = '#010614'; g.fillText(fmt(r.price), W - axis + 5, y(r.price) + 1);
}

async function pollChart() {
  clearTimeout(chartTimer); const s = open, f = F(); if (!s) return;
  try { await f.loadStock(s); if (open === s && f === F()) { snap = view(V().slot); popup(); } } catch { if (open === s) $('pl').textContent += '. Chart did not refresh'; }
  if (open === s) readFno();
  if (open === s) chartTimer = setTimeout(pollChart, f.isOpen() ? CHART_MS : 60000);
}
function openStock(s) { open = s; popup(); if (!$('pop').open) $('pop').showModal(); popup(); $('pop').scrollTop = 0; pollChart(); watch(); }

/* ---------- live updates and controls ---------- */
async function refresh() {
  clearTimeout(listTimer); const f = F(), mine = id;
  if (!document.hidden || !f.ready) {
    try { if (STREAM && mine === 'in') fetch('/api/broker').then((r) => r.json()).then((d) => { broker = d.upstox; if (id === 'in' && f.ready) { showFlow(); about(); } }).catch(() => {}); const lost = await f.load(); note = lost ? `. ${lost} stocks did not refresh` : ''; if (mine === id && !playing) render(); }
    catch (e) { note = `. Could not refresh: ${e.message}`; if (mine === id && !f.ready) { $('msg').textContent = `Prices could not be loaded: ${e.message}. Trying again in a few seconds.`; $('status').textContent = 'Not connected'; } else status(); }
  }
  if (mine === id) { clearTimeout(listTimer); listTimer = setTimeout(tick, f.ready ? LIST_MS : 8000); }
}
function tick() { if (F().isOpen() || !F().ready) refresh(); else { status(); listTimer = setTimeout(tick, F().isEarly() ? 10000 : LIST_MS); } }
function stop() { clearTimeout(playing); playing = 0; $('play').textContent = 'Replay the day'; }

/* ---------- streamed prices ---------- */
let es = null, watching = '', source = '', broker = '', usFeed = 'Yahoo', ticks = 0, rate = 0, dirty = false, chartDue = false;
let stopYahoo = null, yahooList = '';
function watch() {
  const f = F(), on = f.ready && !document.hidden && (f.isOpen() || f.isEarly());
  if (!on) { es?.close(); es = null; stopYahoo?.(); stopYahoo = null; yahooList = ''; watching = ''; rate = 0; return; }
  const must = [open, ...picks.up.map((r) => r.s), ...picks.down.map((r) => r.s)].filter(Boolean), have = new Set(watching.split(':')[1]?.split(','));
  const fine = watching.startsWith(id + ':') && (source === 'Upstox' || must.every((s) => have.has(s)));
  if (!fine) {
    const busy = [...(snap?.rows || [])].sort((a, b) => b.vol * b.price - a.vol * a.price).map((r) => r.s);
    // An index loom, and the calculated Sensex, need every one of their stocks.
    const need = id === 'in' ? [...(own() || []), ...(idx?.members.sensex || [])] : [];
    const list = [...new Set([...must, ...need, ...busy])].slice(0, STREAM ? 100 : 96), mine = id;
    watching = `${mine}:${list.join()}`;
    if (STREAM) {
      es?.close(); source = '';
      es = new EventSource(`${STREAM}?market=${mine}&stocks=${encodeURIComponent(list.join())}`);
      es.addEventListener('source', (e) => { if (mine !== id) return; const d = JSON.parse(e.data); source = d.name; if (mine === 'in' && d.why) broker = d.why; if (mine === 'us' && !(d.why && usFeed !== 'Yahoo')) usFeed = d.name; showFlow(); });
      es.onmessage = (e) => { if (mine === id) for (const [s, p, ms, n, vol] of JSON.parse(e.data)) { ticks += n; if (s[0] === '^') showIndex(s.slice(1), p, ms); else if (f.tick(s, p, ms, vol)) show(s); } };
    }
  }
  // Yahoo's own stream: indices on this computer unless Upstox sends them, indices and stocks online.
  const list = STREAM ? (id === 'in' && (source === 'Upstox' || !source) ? [] : Object.keys(f.m.index)) : [...Object.keys(f.m.index), ...watching.split(':')[1].split(',').filter(Boolean).map((s) => s + f.m.suffix)];
  if (yahooList === list.join()) return;
  yahooList = list.join(); stopYahoo?.(); stopYahoo = null;
  const mine = id;
  if (list.length) stopYahoo = yahooStream(list, (y, p, ms, regular) => {
    if (mine !== id) return;
    ticks++;
    const name = f.m.index[y]; if (name) return showIndex(name, p, ms);
    const s = f.m.suffix ? y.slice(0, -f.m.suffix.length) : y; if (regular && f.tick(s, p, ms)) show(s);
  });
}
// Indices change on screen at once, without redrawing the rest of the bar.
function showIndex(name, price, ms) {
  const f = F(), x = f.indices?.[name], t = Math.floor(ms / 1000); if (!x || t < x.time) return;
  x.price = price; x.time = t;
  if (name === 'Sensex' && Date.now() / 1000 - t > 60) return;
  paintIndex(name);
}
function paintIndex(name) {
  const f = F(), x = indexNow(name); if (!x) return; const price = x.price;
  const box = $('flow').querySelector(`[data-i="${CSS.escape(name)}"]`); if (!box) return;
  const c = (price / x.prev - 1) * 100, small = box.querySelector('small');
  box.querySelector('b').textContent = price.toLocaleString(f.m.locale, { maximumFractionDigits: 2 }); small.textContent = pct(c); small.className = ud(c);
}
// Numbers change the moment a trade arrives; the threads and scores follow once a second.
function show(s) {
  dirty = true;
  if (V().slot !== null) return;
  const x = F().raw[s], c = pct((x.price / x.prev - 1) * 100);
  for (const b of document.querySelectorAll(`#walls [data-s="${CSS.escape(s)}"]`)) {
    const n = b.querySelector('.t span') || b.querySelector('.chg');
    if (n.textContent !== c) { n.textContent = c; if (!calm.matches) n.animate([{ background: '#ffffff80' }, { background: 'transparent' }], 450); }
    const lv = b.querySelector('.lv'); if (lv?.firstChild) lv.firstChild.textContent = F().money(x.price);
  }
  if (s === open && !chartDue) { chartDue = true; requestAnimationFrame(() => { chartDue = false; if (s !== open || !snap) return; const r = snap.rows.find((q) => q.s === s); if (r) { r.price = x.price; r.chg = (x.price / x.prev - 1) * 100; r.bars = x.bars; popup(); } }); }
}
setInterval(() => { if (id === 'in' && F().ready && idx && !document.hidden) { const x = indexNow('Sensex'); if (x?.est) paintIndex('Sensex'); } }, 250);
setInterval(() => { rate = Math.round(rate * 0.6 + ticks * 0.4); ticks = 0; if (dirty && V().slot === null && !playing && F().ready) { dirty = false; render(); } else status(); }, LOOM_MS);

function step() { const v = V(); v.slot = (v.slot ?? 0) + 1; const end = v.slot >= F().end; if (end) { stop(); v.slot = null; } render(); if (!end) playing = setTimeout(step, 260); }
function market(k) {
  if (k === vk) return; const same = LOOMS[k].m === id;
  stop(); vk = k; id = LOOMS[k].m; hover = ''; open = ''; if ($('pop').open) $('pop').close(); $('markets').querySelector(`[data-m="${k}"]`).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (same && F().ready) return render(); // the prices are already here
  note = ''; $('msg').textContent = 'Loading live prices'; $('status').textContent = 'Loading live prices'; render(); refresh(); }

$('markets').onclick = (e) => { const m = e.target.dataset.m; if (m) { history.pushState(null, '', '#' + LOOMS[m].hash); market(m); } };
addEventListener('hashchange', () => market(fromHash())); addEventListener('popstate', () => market(fromHash()));
$('jump').onclick = (e) => { e.preventDefault(); $('setups').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); };
$('slist').onclick = (e) => { const s = e.target.closest('button')?.dataset.s; if (s) openStock(s); };
$('play').onclick = () => { if (playing) return stop(); if (!F().ready) return; V().slot = 0; $('play').textContent = 'Stop'; step(); };
$('time').oninput = () => { stop(); V().slot = +$('time').value >= F().end ? null : +$('time').value; if (F().ready) render(); };
$('live').onclick = () => { stop(); V().slot = null; if (F().ready) render(); };
$('sectors').onclick = (e) => { const k = e.target.closest('button')?.dataset.k; if (k) { V().sector = V().sector === k ? '' : k; render(); } };
$('find').onsubmit = (e) => { e.preventDefault(); pick(true); };
$('q').onchange = () => pick(false);
function pick(loose) { const q = $('q').value.trim().toUpperCase(); if (!q || !snap) return; const r = snap.rows.find((x) => x.s === q) || (loose && snap.rows.find((x) => x.s.startsWith(q) || x.name.toUpperCase().includes(q))); if (r) { $('q').value = ''; $('q').blur(); openStock(r.s); } }
const setHover = (s) => { if (s === hover) return; hover = s; for (const b of document.querySelectorAll('.hot')) b.classList.remove('hot'); if (s) for (const b of document.querySelectorAll(`#walls [data-s="${CSS.escape(s)}"]`)) b.classList.add('hot'); paint(performance.now()); };
$('walls').onpointerover = (e) => e.pointerType === 'mouse' && setHover(e.target.closest('button')?.dataset.s || '');
$('walls').onpointerleave = () => setHover('');
$('walls').onclick = (e) => { const s = e.target.closest('button')?.dataset.s; if (s) openStock(s); };
function nearest(e) {
  if (!snap || !G) return null; const b = $('fan').getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top; if (py < G.top - 8 || px < G.x0) return null;
  let best = null, d = 14; for (const r of snap.rows) { let y; if (px >= G.xe) y = G.slot[r.s]; else { let i = r.from; while (i < r.bars.length - 1 && G.x(r.bars[i].t) < px) i++; y = G.y((r.bars[i].c / r.prev - 1) * 100); } const q = Math.abs(y - py); if (q < d) { d = q; best = r; } }
  return best && { r: best, px, py, w: b.width };
}
$('fan').onpointermove = (e) => { if (e.pointerType !== 'mouse') return; const n = nearest(e); setHover(n?.r.s || ''); $('tip').hidden = !n; if (n) { $('tip').textContent = `${n.r.s} ${pct(n.r.chg)}`; $('tip').style.left = Math.min(n.px + 14, n.w - 150) + 'px'; $('tip').style.top = n.py - 34 + 'px'; } };
$('fan').onpointerleave = () => { $('tip').hidden = true; setHover(''); };
$('fan').onclick = (e) => { const n = nearest(e); if (n) openStock(n.r.s); };
$('close').onclick = () => $('pop').close();
$('pop').onclick = (e) => { if (e.target === $('pop')) $('pop').close(); };
$('pop').onclose = () => { open = ''; clearTimeout(chartTimer); };
document.querySelector('.tf').onclick = (e) => { if (e.target.dataset.tf) { tf = +e.target.dataset.tf; popup(); } };
document.addEventListener('visibilitychange', () => { watch(); if (!document.hidden && F().isOpen() && Date.now() / 1000 - F().latest > 60) refresh(); });
let sizeTimer; addEventListener('resize', () => { clearTimeout(sizeTimer); sizeTimer = setTimeout(() => F().ready && render(), 120); });
document.fonts?.ready.then(() => F().ready && render());
const chain = panel($('chain'), { live: STREAM && '/api/chain', saved: () => idx?.options, name: (k) => LOOMS[k].index, spot: (k) => F().ready && indexNow(LOOMS[k].index)?.price, day: dayName, still: calm, web: OPTIONS_API, open: () => F().isOpen(), clock: (t) => new Date(t).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', second: '2-digit' }) });
const istDay = (t) => F().local(t).day;
const tech = techPanel($('tech'), {
  data: () => {
    const f = F(), x = indexNow(main()); if (!x?.bars?.length) return null;
    const bars5 = x.bars.filter((b) => b.t % 300 === 0), before = bars5.filter((b) => b.t < f.t0), y = before.length && istDay(before[before.length - 1].t), old = before.filter((b) => istDay(b.t) === y), now = Date.now() / 1000;
    return { bars5, day: idx.daily?.[vk], price: x.price, record: idx.record, breadth: snap.rows.length ? snap.rows.filter((r) => r.chg > 0).length / snap.rows.length : -1, now, today: f.t0, open: f.isOpen() && f.day === istDay(now), hi: old.length ? Math.max(...old.map((b) => b.h)) : 0, lo: old.length ? Math.min(...old.map((b) => b.l)) : 0 };
  },
  when: (t, k) => (k === 'day' ? dayName(istDay(t)) : `${istDay(t) === F().day ? '' : dayName(istDay(t)) + ', '}${F().clock(F().local(t).min)}`),
  tick: (t, was, k) => { const a = F().local(t), b = was ? F().local(was) : null; return k === 'day' ? (a.day.slice(0, 7) !== b?.day.slice(0, 7) ? new Date(a.day).toLocaleDateString('en-IN', { month: 'short', year: '2-digit', timeZone: 'UTC' }) : '') : a.day !== b?.day ? dayName(a.day) : a.min % 60 === 0 ? F().clock(a.min).replace(':00', '') : ''; },
});
loadIndexes(); setInterval(() => chain.refresh(), 500);
render(); refresh();
// The US market has no FII or DII figures, so the panel is only for India.
startFlows(() => { if (F().ready) showFlow(); });
const desk = startPractice({ market: () => F().m, price: (s) => { const x = F().raw[s]; return x?.price > 0 ? x.price : 0; } });
desk.draw();
const bell = startAlerts({ market: () => F().m, price: (s) => { const x = F().raw[s]; return x?.price > 0 ? x.price : 0; } });
setInterval(() => { if (!document.hidden) { desk.draw(); bell.draw(); } }, 5000);
$('plan').addEventListener('click', (e) => { if (!e.target.closest('button.size')) return; const q = deals.find((z) => z.s === open); if (q) { $('close').click(); desk.fill(q); } });
