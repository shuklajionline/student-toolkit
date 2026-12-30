// Practice desk: works out how many shares fit a chosen risk, and keeps pretend trades in this browser. No orders are placed.
const KEEP = 'loom-practice';

// d is 1 for buy and -1 for sell. Shares are limited by the money you can lose and, if given, by the money you have.
export function size({ d, entry, stop, target, risk, capital }) {
  if (!(entry > 0 && stop > 0 && risk > 0)) return { error: 'Fill in the entry price, stop loss and the money you can lose.' };
  const gap = d * (entry - stop);
  if (!(gap > 0)) return { error: `For a ${d > 0 ? 'buy' : 'sell'} trade the stop loss must be ${d > 0 ? 'below' : 'above'} the entry price.` };
  const byRisk = Math.floor(risk / gap + 1e-9), byMoney = capital > 0 ? Math.floor(capital / entry + 1e-9) : Infinity, qty = Math.min(byRisk, byMoney);
  if (!qty) return { error: byMoney ? 'Even one share would lose more than you allowed at the stop loss.' : 'The money you have does not cover one share.' };
  const reward = target > 0 && d * (target - entry) > 0 ? d * (target - entry) : null;
  return { qty, value: qty * entry, loss: qty * gap, gain: reward && qty * reward, ratio: reward && reward / gap, capped: byMoney < byRisk };
}

export const pnl = (t, price) => t.d * (price - t.entry) * t.qty;
export const crossed = (t, price) => (t.d * (price - t.stop) <= 0 ? 'Price is past your stop loss' : t.target && t.d * (price - t.target) >= 0 ? 'Price has reached your target' : '');

export function startPractice({ market, price }) {
  const $ = (id) => document.getElementById(id), form = $('ptf');
  let trades = [], shown = '';
  try { const x = JSON.parse(localStorage.getItem(KEEP)); if (Array.isArray(x)) trades = x.filter((t) => t?.entry > 0 && t.qty > 0); } catch {}
  const save = () => { try { localStorage.setItem(KEEP, JSON.stringify(trades)); } catch { $('ptn').textContent = 'This browser did not let the page save your practice trades.'; } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const money = (n) => market().sign + Math.abs(n).toLocaleString(market().locale, { maximumFractionDigits: 2 });
  const signed = (n) => `<b class="${n >= 0 ? 'u' : 'd'}">${n >= 0 ? '+' : '−'}${money(n)}</b>`;
  const symbol = () => form.stock.value.trim().toUpperCase();
  const num = (name) => parseFloat(form.elements[name].value);
  const plan = (entry) => size({ d: +form.side.value, entry, stop: num('stop'), target: num('target'), risk: num('risk'), capital: num('capital') });

  function result() {
    const r = plan(num('entry')), now = price(symbol()), box = $('ptr');
    box.innerHTML = r.error ? `<p>${r.error}</p>` : `<p><b>${r.qty.toLocaleString(market().locale)} shares</b> worth ${money(r.value)}.</p><p>If the stop loss is hit you lose about <b class="d">${money(r.loss)}</b>.${r.gain ? ` At the target you gain about <b class="u">${money(r.gain)}</b>, ${r.ratio.toFixed(1)} times the risk.` : ''}${r.capped ? ' The number is limited by the money you have.' : ''}</p>`;
    const live = now ? plan(now) : null, add = $('pta');
    add.disabled = !live || !!live.error;
    add.textContent = now ? `Practise at ${money(now)}` : 'Type a listed stock to practise';
    $('ptn').textContent = live?.error && !r.error ? `At the current price: ${live.error}` : '';
  }

  function list() {
    const mine = trades.filter((t) => t.m === market().id);
    let open = 0, done = 0;
    const html = mine.map((t) => {
      const now = t.out ?? price(t.s), p = now ? pnl(t, now) : null;
      if (p !== null) t.out ? (done += p) : (open += p);
      const note = t.out ? 'Closed' : now ? crossed(t, now) : 'No price for this stock right now';
      return `<li><p><b>${esc(t.s)}</b> ${t.d > 0 ? 'Buy' : 'Sell'} ${t.qty} at ${money(t.entry)}${p === null ? '' : ` ${signed(p)}`}</p><small>${t.out ? `Closed at ${money(t.out)}` : `${now ? `Now ${money(now)}. ` : ''}Stop ${money(t.stop)}${t.target ? `, target ${money(t.target)}` : ''}`}${note && !t.out ? `. <em>${note}</em>` : ''}</small><button type="button" data-id="${t.id}" data-do="${t.out ? 'remove' : 'close'}"${t.out || now ? '' : ' disabled'}>${t.out ? 'Remove' : 'Close'}</button></li>`;
    }).join('');
    const sum = mine.length ? `<p>Open trades: ${signed(open)} &nbsp; Closed trades: ${signed(done)}</p><ul>${html}</ul>` : '<p>No practice trades yet.</p>';
    if (sum !== shown) $('ptl').innerHTML = shown = sum;
  }

  form.addEventListener('input', (e) => {
    if (e.target.name === 'stock') { const now = price(symbol()); form.entry.value = now ? now.toFixed(2) : ''; }
    result();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = symbol(), now = price(s), r = now && plan(now);
    if (!r || r.error) return result();
    trades.unshift({ id: Date.now(), m: market().id, s, d: +form.side.value, qty: r.qty, entry: now, stop: num('stop'), target: num('target') > 0 ? num('target') : null });
    save(); list(); $('ptn').textContent = `Added ${s} as a practice trade.`;
  });
  $('ptl').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]'); if (!b) return;
    const t = trades.find((x) => x.id === +b.dataset.id); if (!t) return;
    if (b.dataset.do === 'remove') trades = trades.filter((x) => x !== t);
    else { const now = price(t.s); if (!now) return; t.out = now; }
    save(); list();
  });

  let at = '';
  return {
    draw() {
      if (at !== market().id) { if (at) form.reset(); at = market().id; }
      result(); list();
    },
    // Fills the calculator from a setup on the scanner.
    fill(q) {
      form.stock.value = q.s; form.side.value = String(q.d); form.entry.value = q.entry; form.stop.value = q.stop; form.target.value = q.t1;
      result(); $('pt').scrollIntoView(); form.risk.focus({ preventScroll: true });
    },
  };
}

// Price alerts, checked only while the page is on screen because prices do not refresh otherwise.
export const reached = (a, now) => now > 0 && (a.above ? now >= a.at : now <= a.at);

export function startAlerts({ market, price }) {
  const KEY = 'loom-alerts', $ = (id) => document.getElementById(id), form = $('alf');
  let alerts = [], shown = '', sound = null;
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(x)) alerts = x.filter((a) => a?.at > 0 && a.s); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(alerts)); } catch {} };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const money = (n) => market().sign + n.toLocaleString(market().locale, { maximumFractionDigits: 2 });
  const text = (a) => `<b>${esc(a.s)}</b> ${a.above ? 'at or above' : 'at or below'} ${money(a.at)}`;
  const beep = () => {
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(300); // phones block it before a tap
    if (!sound) return;
    const o = sound.createOscillator(), g = sound.createGain();
    o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(sound.destination); o.start(); o.stop(sound.currentTime + 0.35);
  };

  function draw() {
    let fired = false;
    for (const a of alerts) if (a.m === market().id && !a.hit && reached(a, price(a.s))) { a.hit = price(a.s); fired = true; $('alb').innerHTML += `<p>Price alert: ${text(a)}. Price ${money(a.hit)}.</p>`; }
    if (fired) { save(); beep(); $('alp').hidden = false; }
    const html = alerts.filter((a) => a.m === market().id).map((a) => `<li><p>${text(a)}</p><small>${a.hit ? `Reached at ${money(a.hit)}` : 'Waiting'}</small><button type="button" data-id="${a.id}">Remove</button></li>`).join('');
    if (html !== shown) $('all').innerHTML = shown = html;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = form.stock.value.trim().toUpperCase(), at = parseFloat(form.at.value), now = price(s);
    $('aln').textContent = !now ? 'Type a stock code listed in this market.' : !(at > 0) || at === now ? `Type a price other than the current one, ${money(now)}.` : '';
    if ($('aln').textContent) return;
    try { sound ||= new AudioContext(); sound.resume(); } catch {}
    alerts.unshift({ id: Date.now(), m: market().id, s, at, above: at > now });
    form.reset(); save(); draw();
  });
  $('all').addEventListener('click', (e) => { const b = e.target.closest('button[data-id]'); if (!b) return; alerts = alerts.filter((a) => a.id !== +b.dataset.id); save(); draw(); });
  $('alx').addEventListener('click', () => { $('alp').hidden = true; $('alb').innerHTML = ''; });
  return { draw };
}
