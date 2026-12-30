// The options table under an index loom. Live on a computer with Upstox connected, otherwise the exchange's prices from the last close.
const SHOW = 10; // strikes above and below the index

// What the whole table says. rows: [{ k, c: { p, o, d, v }, p: { ... } }] with p price, o open interest, d its change, v volatility.
export function summary(rows, spot) {
  let calls = 0, puts = 0; for (const r of rows) { calls += r.c.o; puts += r.p.o; }
  let pain = null, least = Infinity;
  for (const { k } of rows) { let n = 0; for (const r of rows) n += r.c.o * Math.max(0, k - r.k) + r.p.o * Math.max(0, r.k - k); if (n < least) { least = n; pain = k; } }
  const top = (s, ok) => rows.filter(ok).reduce((b, r) => (r[s].o > (b?.[s].o || 0) ? r : b), null)?.k ?? null;
  const near = rows.reduce((b, r) => (!b || Math.abs(r.k - spot) < Math.abs(b.k - spot) ? r : b), null);
  const move = near?.c.p > 0 && near?.p.p > 0 ? near.c.p + near.p.p : null;
  return { pcr: calls ? puts / calls : null, pain: calls + puts ? pain : null, ceiling: top('c', (r) => r.k >= spot), floor: top('p', (r) => r.k <= spot), move, near: near?.k ?? null };
}
export function around(rows, spot, n = SHOW) {
  const mid = rows.reduce((b, r, i) => (Math.abs(r.k - spot) < Math.abs(rows[b].k - spot) ? i : b), 0);
  return rows.slice(Math.max(0, mid - n), mid + n + 1);
}
export const fromClose = (o, d) => o.exp[d].rows.map(([k, cp, co, cd, pp, po, pd]) => ({ k, c: { p: cp, o: co, d: cd, v: 0 }, p: { p: pp, o: po, d: pd, v: 0 } }));
// Expiry dates that still trade.
export function trading(dates, now = Date.now()) { const t = new Date(now + 19800e3).toISOString(), day = t.slice(0, 10); return dates.filter((d) => d > day || (d === day && t.slice(11, 16) < '15:30')); }

// NSE's answer -> the same rows as the live stream. NSE counts contracts, everyone else counts shares, so multiply by the lot.
export function fromNse(d, lot) {
  const side = (x) => ({ p: x?.lastPrice || 0, q: x?.lastPrice > 0 ? x.lastPrice - (x.change || 0) : 0, o: (x?.openInterest || 0) * lot, d: (x?.changeinOpenInterest || 0) * lot, v: x?.impliedVolatility || 0 });
  const m = String(d?.records?.timestamp).match(/^(\d\d)-(\w{3})-(\d{4}) ([\d:]{8})$/), spot = d?.records?.underlyingValue, t = m ? Date.parse(`${m[1]} ${m[2]} ${m[3]} ${m[4]} +0530`) : NaN;
  const rows = (d?.records?.data || []).map((r) => ({ k: r.CE?.strikePrice ?? r.PE?.strikePrice ?? r.strikePrice, c: side(r.CE), p: side(r.PE) })).filter((r) => Math.abs(r.k / spot - 1) < 0.15).sort((a, b) => a.k - b.k);
  if (!(spot > 0) || !(t > 0) || rows.length < 5) throw new Error('no option prices');
  return { spot, t, rows };
}
// Black's formula on the index future. NSE's prices come once a minute; in between they are moved with the live index.
const cdf = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), p = 0.3989422804 * Math.exp((-x * x) / 2) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
export function black(call, f, k, v, years) { const s = v * Math.sqrt(years), a = Math.log(f / k) / s + s / 2, b = a - s; return call ? f * cdf(a) - k * cdf(b) : k * cdf(-b) - f * cdf(-a); }
export function impliedVol(call, f, k, price, years) {
  if (!(price > Math.max(0, call ? f - k : k - f) + 0.02)) return 0;
  let lo = 0.01, hi = 3; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (black(call, f, k, m, years) > price) hi = m; else lo = m; } return (lo + hi) / 2;
}
// Prices each option again for an index that is now at spot.
export function moved(d, day, spot) {
  const shift = spot - d.spot, years = Math.max(1 / 8760, (Date.parse(day + 'T10:00:00Z') - d.t) / 31536e6);
  if (!shift || Math.abs(shift / d.spot) > 0.02) return d.rows;
  const at = d.rows.filter((r) => r.c.p > 0 && r.p.p > 0).reduce((b, r) => (!b || Math.abs(r.k - d.spot) < Math.abs(b.k - d.spot) ? r : b), null), f = at ? at.k + at.c.p - at.p.p : d.spot;
  const one = (x, call, k) => { if (!(x.p > 0)) return x; x.w ??= impliedVol(call, f, k, x.p, years); const add = x.w ? black(call, f + shift, k, x.w, years) - black(call, f, k, x.w, years) : (call ? f > k : f < k) ? (call ? shift : -shift) : 0; return { ...x, p: Math.max(0.05, Math.round((x.p + add) * 20) / 20) }; };
  return d.rows.map((r) => ({ k: r.k, c: one(r.c, true, r.k), p: one(r.p, false, r.k) }));
}

const num = (n, d = 2) => n.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
const lakh = (n) => { const a = Math.abs(n), s = n < 0 ? '−' : ''; return a >= 1e7 ? `${s}${(a / 1e7).toFixed(2)} cr` : a >= 1e5 ? `${s}${(a / 1e5).toFixed(1)} L` : a >= 1000 ? `${s}${(a / 1000).toFixed(1)}k` : `${s}${Math.round(a)}`; };

// box: the section element. opts: { live: url or '', saved(): closing data, name(ix), spot(ix): live index price, day(d): short date, still: no animations }
export function panel(box, opts) {
  let ix = '', expiry = '', es = null, data = null, shape = '', retry = 0, web = null, asked = 0;
  const el = (c) => box.querySelector('.' + c);
  const stopLive = () => { clearTimeout(retry); es?.close(); es = null; web = null; asked++; };

  function useClose() {
    const o = opts.saved()?.[ix]; if (!o) { data = null; return draw(); }
    const dates = trading(Object.keys(o.exp)), d = dates.includes(expiry) ? expiry : dates[0];
    data = d ? { ix, day: d, dates: dates.map((x) => [x, o.exp[x].lot]), spot: o.spot, closed: o.day, rows: fromClose(o, d) } : null;
    draw();
  }
  // Online: NSE's public option chain. BSE has none for the Sensex, so that one stays at the closing prices.
  async function readWeb() {
    const mine = ++asked, o = opts.saved()?.[ix], dates = o ? trading(Object.keys(o.exp)) : [], d = dates.includes(expiry) ? expiry : dates[0]; let wait = 12000;
    if (d) try {
      const r = await fetch(`${opts.web}?index=${ix}&expiry=${d}`, { cache: 'no-store', signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(r.status);
      const x = fromNse(await r.json(), o.exp[d].lot); if (mine !== asked) return;
      if (web?.t !== x.t || web.day !== d) web = { ...x, day: d, dates: dates.map((q) => [q, o.exp[q].lot]) };
      moveWeb(true);
    } catch { if (mine !== asked) return; if (!web || Date.now() - web.t > 600e3) { web = null; useClose(); } wait = 20000; }
    else { data = null; draw(); wait = 3000; }
    if (mine === asked) retry = setTimeout(readWeb, opts.open() ? wait : 120000);
  }
  function moveWeb(full) {
    const spot = opts.open() && Date.now() - web.t < 600e3 ? opts.spot(ix) || web.spot : web.spot, old = data?.web === web.day && !full ? data.rows : null, rows = moved(web, web.day, spot);
    data = { ix, day: web.day, dates: web.dates, spot, rows, web: web.day, t: web.t };
    if (!old || near(rows, spot) !== near(old, spot)) return draw();
    rows.forEach((r, i) => { for (const s of ['c', 'p']) if (r[s].p !== old[i][s].p) paint(r.k, s, r[s], old[i][s].p); });
  }
  const near = (rows, spot) => around(rows, spot, 0)[0]?.k;
  function connect() {
    stopLive(); if (!ix || document.hidden) return;
    if (!opts.live) { if (ix === 'sensex') return useClose(); data = null; draw(); return readWeb(); }
    const mine = ix; es = new EventSource(`${opts.live}?index=${ix}${expiry ? `&expiry=${expiry}` : ''}`);
    es.addEventListener('chain', (e) => { if (mine === ix) { data = JSON.parse(e.data); draw(); } });
    es.addEventListener('down', () => { if (mine === ix && !(data?.ix === ix && !data.closed && Date.now() - data.t < 30000)) useClose(); });
    es.onmessage = (e) => { if (mine === ix && data && !data.closed) for (const t of JSON.parse(e.data)) tick(...t); };
  }
  function tick(k, s, price, oi) {
    const r = data.rows.find((q) => q.k === k); if (!r) return;
    const x = r[s], was = x.p; if (oi) { x.d += oi - x.o; x.o = oi; } x.p = price;
    if (was !== price) paint(k, s, x, was);
  }
  function paint(k, s, x, was) {
    const price = x.p, cell = box.querySelector(`[data-k="${k}"] .${s}p`); if (!cell) return;
    write(cell, x);
    if (!opts.still.matches) cell.animate([{ background: price > was ? '#3fe07f80' : '#ff476080' }, { background: 'transparent' }], 500);
  }
  function write(cell, x) { const c = x.q > 0 ? (x.p / x.q - 1) * 100 : null; cell.innerHTML = `${x.p ? num(x.p) : '–'}${c === null || !x.p ? '' : `<small class="${c >= 0 ? 'u' : 'd'}">${c >= 0 ? '+' : '−'}${Math.abs(c).toFixed(0)}%</small>`}`; }

  function draw() {
    box.hidden = !ix; if (!ix) return;
    el('ch').textContent = `${opts.name(ix)} options`;
    if (!data) { el('cn').textContent = (opts.live && es) || ix !== 'sensex' ? 'Loading option prices' : 'No option prices are available right now.'; el('ct').hidden = el('cf').hidden = el('ce').hidden = true; shape = ''; return; }
    el('ct').hidden = el('cf').hidden = el('ce').hidden = false;
    const lot = data.dates.find(([d]) => d === data.day)?.[1];
    el('cn').textContent = data.closed ? `Prices at the close on ${opts.day(data.closed)}, not live. One lot is ${lot}.` : data.web ? `${opts.open() ? 'NSE prices from' : 'Last prices from NSE,'} ${opts.clock(data.t)}${opts.open() ? ', refreshed every minute or two and moved with the live index in between, so prices are close estimates' : ''}. One lot is ${lot}.` : `Live from Upstox. One lot is ${lot}.`;
    el('cn').classList.toggle('late', !!data.closed);
    const had = document.activeElement?.dataset?.d;
    el('ce').innerHTML = data.dates.map(([d]) => `<button type="button" data-d="${d}" aria-pressed="${d === data.day}">${opts.day(d)}</button>`).join('');
    if (had) el('ce').querySelector(`[data-d="${had}"]`)?.focus({ preventScroll: true });
    const spot = (data.closed && opts.spot(ix)) || data.spot, s = summary(data.rows, spot), move = summary(data.rows, data.spot).move, whole = (n) => (n === null ? '–' : n.toLocaleString('en-IN'));
    el('cf').innerHTML = [
      ['Most open calls above', whole(s.ceiling), 'often acts as a ceiling'], ['Most open puts below', whole(s.floor), 'often acts as a floor'],
      ['Puts for each call', s.pcr === null ? '–' : s.pcr.toFixed(2), 'open contracts'], ['Max pain', whole(s.pain), 'buyers lose most here at expiry'],
      ['Move priced in', move === null ? '–' : `±${num(move, 0)}`, `points by ${opts.day(data.day)}`],
    ].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}<small>${c}</small></dd></div>`).join('');
    const rows = around(data.rows, spot), want = `${ix}:${data.day}:${rows.map((r) => r.k)}`, most = Math.max(1, ...rows.flatMap((r) => [r.c.o, r.p.o]));
    if (want !== shape) { shape = want; el('cb').innerHTML = rows.map((r) => `<tr data-k="${r.k}"><td class="cz"></td><td class="co"><span></span></td><td class="cp"></td><th scope="row">${r.k.toLocaleString('en-IN')}</th><td class="pp"></td><td class="po"><span></span></td><td class="pz"></td></tr>`).join(''); }
    for (const r of rows) {
      const tr = el('cb').querySelector(`[data-k="${r.k}"]`); tr.className = `${r.k === s.near ? 'near ' : ''}${r.k < spot ? 'below' : 'above'}`;
      for (const [k, x] of [['c', r.c], ['p', r.p]]) {
        write(tr.querySelector(`.${k}p`), x);
        const o = tr.querySelector(`.${k}o`); o.style.setProperty('--w', `${(100 * x.o) / most}%`); o.firstChild.textContent = lakh(x.o);
        const d = tr.querySelector(`.${k}z`); d.textContent = `${x.d > 0 ? '+' : ''}${lakh(x.d)}`; d.className = `${k}z ${x.d > 0 ? 'u' : x.d < 0 ? 'd' : ''}`;
      }
    }
  }
  box.addEventListener('click', (e) => { const d = e.target.dataset?.d; if (d && d !== expiry) { expiry = d; connect(); } });
  document.addEventListener('visibilitychange', connect);
  return {
    show(next) { if (next === ix) return; ix = next; expiry = ''; data = null; shape = ''; if (!ix) { stopLive(); box.hidden = true; return; } draw(); connect(); },
    // Closing prices stay the same, but the row nearest the index moves with it.
    refresh() { if (!ix || es || document.hidden) return; if (web) moveWeb(false); else if (ix === 'sensex') useClose(); },
  };
}
