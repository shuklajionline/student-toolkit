// The "chart and technicals" section of an index loom.
import { FRAMES, PATTERNS, group, ema, patterns, readings, verdict } from './technicals.js';
const UP = '#3fe07f', DOWN = '#ff4760', num = (n) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 });

// Finished candles of one frame, and the one still being made.
export function split(bars, step, now) { const k = bars.length && bars[bars.length - 1].t + step > now ? 1 : 0; return { done: k ? bars.slice(0, -1) : bars, last: k ? bars[bars.length - 1] : null }; }
// Two patterns of the same kind close together are one event.
export const latest = (list, bars, n = 24) => list.filter((x) => x.i > bars.length - 1 - n).reverse().filter((x, i, a) => !a.slice(0, i).some((y) => y.k === x.k && y.d === x.d && y.i - x.i < 4)).slice(0, 4);
export function past(rec, k, d) { const c = rec?.[k + (d > 0 ? '+' : '-')]; return !c || c[0] < 30 ? 'Too few past cases to judge.' : `Right ${Math.round((100 * c[1]) / c[0])}% of ${c[0]} past times`; }

// opts: { data(): { bars5, day: [[t,o,h,l,c]], price, record, breadth, now, today }, when(t, frame) }
export function techPanel(box, opts) {
  let frame = '5', memo = { key: '' };
  const el = (c) => box.querySelector('.' + c);
  el('tt').innerHTML = Object.entries(FRAMES).map(([k, f]) => `<button type="button" data-f="${k}">${f.name}</button>`).join('');
  function draw(name) {
    box.hidden = !name; if (!name) return;
    const x = opts.data(), f = FRAMES[frame]; el('th').textContent = `${name} chart and technicals`;
    for (const b of el('tt').children) b.setAttribute('aria-pressed', b.dataset.f === frame);
    let all = frame === 'day' ? (x?.day || []).map(([t, o, h, l, c]) => ({ t, o, h, l, c })) : group(x?.bars5 || [], f.step);
    if (frame === 'day' && x) { const t = x.bars5.filter((b) => b.t >= x.today); if (t.length && !(all[all.length - 1]?.t >= x.today - 3600)) all.push({ t: x.today, o: t[0].o, h: Math.max(...t.map((b) => b.h)), l: Math.min(...t.map((b) => b.l)), c: x.price }); }
    const ok = x && all.length >= 40; el('tb').hidden = !ok; el('tn').hidden = ok; if (!ok) return;
    const { done, last } = frame === 'day' && x.open ? { done: all.slice(0, -1), last: all[all.length - 1] } : split(all, f.step, x.now), key = `${name}:${frame}:${done.length}:${done[done.length - 1].t}:${done[done.length - 1].c}`;
    if (memo.key !== key) memo = { key, found: patterns(done, f.step) };
    const list = readings(done, x.price, { breadth: x.breadth, ...(frame !== 'day' && { hi: x.hi, lo: x.lo }) }), v = verdict(list), side = (d) => (d > 0 ? 'u' : d < 0 ? 'd' : '');
    el('tv').innerHTML = `<b class="${side(v.d)}">${v.say}</b> <span>${v.up} bullish, ${v.down} bearish, ${v.flat} neutral on ${f.name} candles</span>`;
    el('tl').innerHTML = list.map(([n, t, d]) => `<li><span>${n}</span><b class="${side(d)}">${d > 0 ? 'Bullish' : d < 0 ? 'Bearish' : 'Neutral'}</b><small>${t}</small></li>`).join('');
    const seen = latest(memo.found, done);
    el('tp').innerHTML = seen.length ? seen.map((p) => `<li><b class="${side(p.d)}">${p.d > 0 ? 'Bullish' : 'Bearish'}: ${PATTERNS[p.k][0].toLowerCase()}</b> <span>${opts.when(done[p.i].t + (frame === 'day' ? 0 : f.step), frame)}</span><small>${PATTERNS[p.k][1][0].toUpperCase() + PATTERNS[p.k][1].slice(1)}. ${past(x.record?.[frame], p.k, p.d)}${/^Right/.test(past(x.record?.[frame], p.k, p.d)) ? `, ${f.later} later.` : ''}</small></li>`).join('') : `<li><small>No pattern in the last 24 candles.</small></li>`;
    chart([...done, ...(last ? [{ ...last, c: x.price, h: Math.max(last.h, x.price), l: Math.min(last.l, x.price) }] : [])], seen.map((p) => ({ ...p, t: done[p.i].t })), x.price);
  }
  function chart(bars, marks, price) {
    const c = el('tc'), W = c.clientWidth, H = c.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!W) return;
    if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); }
    const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    const axis = 78, right = W - axis, n = Math.min(bars.length, Math.max(40, Math.floor(right / 9))), v = bars.map((b) => b.c), lines = [[9, '#ffc24a'], [21, '#5b93ff'], [50, '#b57bff']].map(([p, col]) => [ema(v, p).slice(-n), col]), show = bars.slice(-n);
    let lo = Math.min(...show.map((b) => b.l)), hi = Math.max(...show.map((b) => b.h)); const pad = (hi - lo) * 0.09 || 1; lo -= pad; hi += pad;
    const y = (p) => 6 + ((hi - p) / (hi - lo)) * (H - 30), st = right / n, X = (i) => (i + 0.5) * st;
    g.font = '12px "Hanken Grotesk",sans-serif'; g.textBaseline = 'middle';
    const raw = (hi - lo) / 5, mag = 10 ** Math.floor(Math.log10(raw)), gr = [1, 2, 5, 10].map((q) => q * mag).find((q) => q >= raw);
    for (let p = Math.ceil(lo / gr) * gr; p < hi; p += gr) { g.strokeStyle = '#13306B'; g.beginPath(); g.moveTo(0, y(p)); g.lineTo(right, y(p)); g.stroke(); g.fillStyle = '#AFC1E0'; if (Math.abs(y(p) - y(price)) > 16) g.fillText(num(p), right + 5, y(p)); }
    g.textAlign = 'center'; g.fillStyle = '#AFC1E0'; let lastX = -99;
    show.forEach((b, i) => { const s = opts.tick(b.t, i ? show[i - 1].t : 0, frame); if (s && X(i) - lastX > 74 && X(i) > 26 && X(i) < right - 26) { lastX = X(i); g.fillText(s, X(i), H - 9); } });
    show.forEach((b, i) => { g.strokeStyle = g.fillStyle = b.c >= b.o ? UP : DOWN; g.beginPath(); g.moveTo(X(i), y(b.h)); g.lineTo(X(i), y(b.l)); g.stroke(); g.fillRect(X(i) - st * 0.32, Math.min(y(b.o), y(b.c)), Math.max(1.5, st * 0.64), Math.max(1, Math.abs(y(b.o) - y(b.c)))); });
    g.lineWidth = 1.6; for (const [l, col] of lines) { g.strokeStyle = col; g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(X(i), y(p)) : g.moveTo(X(i), y(p)))); g.save(); g.beginPath(); g.rect(0, 0, right, H - 22); g.clip(); g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(X(i), y(p)) : g.moveTo(X(i), y(p)))); g.stroke(); g.restore(); } g.lineWidth = 1;
    for (const m of marks) { const i = show.findIndex((b) => b.t === m.t); if (i < 0) continue; const b = show[i], Y = m.d > 0 ? y(b.l) + 6 : y(b.h) - 6; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X(i), Y); g.lineTo(X(i) - 6, Y + m.d * 11); g.lineTo(X(i) + 6, Y + m.d * 11); g.fill(); }
    const lastBar = show[show.length - 1]; g.fillStyle = price >= lastBar.o ? UP : DOWN; g.fillRect(right, y(price) - 10, axis, 20); g.fillStyle = '#010614'; g.textAlign = 'left'; g.fillText(num(price), right + 5, y(price) + 1);
  }
  let name = ''; el('tt').addEventListener('click', (e) => { if (e.target.dataset.f) { frame = e.target.dataset.f; draw(name); } });
  return { draw: (n) => { name = n; draw(n); } };
}
