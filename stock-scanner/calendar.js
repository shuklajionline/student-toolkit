import { loadEvents, NAMES } from './events.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const today = () => new Date(Date.now() + 19800e3).toISOString().slice(0, 10), show = (d, o) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-IN', { timeZone: 'UTC', ...o });
const clock = (t) => new Date(t).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
let ev = null, where = 'all', far = 30, all = [];
try { where = localStorage.eventsWhere || where; far = +localStorage.eventsFar || far; } catch { /* storage is off */ }
const keep = (k, v) => { try { localStorage[k] = v; } catch { /* storage is off */ } };
const FLAG = { in: 'India', us: 'US' };

function draw() {
  for (const [id, v] of [['where', where], ['far', String(far)]]) for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.v === v);
  if (!ev) return;
  const now = today(), end = new Date(Date.parse(now) + far * 86400e3).toISOString().slice(0, 10), q = $('q').value.trim().toUpperCase();
  const list = all.filter((x) => x.d >= now && x.d <= end && (where === 'all' || x.m === where) && (!q || x.s.includes(q))), byDay = new Map();
  for (const x of list) byDay.set(x.d, [...(byDay.get(x.d) || []), x]);
  $('list').innerHTML = [...byDay].map(([d, xs]) => {
    const n = Math.round((Date.parse(d) - Date.parse(now)) / 86400e3);
    const big = xs.filter((x) => !x.s).map((x) => `<div class="ev big"><b>${esc(x.name)}</b> <small>${FLAG[x.m]}${x.t ? `, ${clock(x.t)}` : ''}</small>${x.why ? `<p>${esc(x.why)}${x.tentative ? ` <em>${esc(x.tentative)}</em>` : ''}</p>` : ''}</div>`).join('');
    const groups = [['results', 'in'], ['results', 'us'], ['ex', 'in'], ['board', 'in']].map(([k, m]) => {
      const g = xs.filter((x) => x.s && x.kind === k && x.m === m); if (!g.length) return '';
      return `<div class="ev"><b>${NAMES[k]}</b> <small>${FLAG[m]}, ${g.length} ${g.length > 1 ? 'stocks' : 'stock'}</small><div class="chips">${g.map((x) => `<a href="./?s=${encodeURIComponent(x.s)}#${m === 'in' ? 'india' : 'us'}">${esc(x.s)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</a>`).join('')}</div></div>`;
    }).join('');
    return `<li${n === 0 ? ' class="hot-news"' : ''}><time datetime="${d}">${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : show(d, { day: 'numeric', month: 'short' })}<small>${show(d, { weekday: 'long' })}</small></time><div>${big}${groups}</div></li>`;
  }).join('');
  $('none').hidden = list.length > 0;
  $('none').textContent = q ? `No dates found for ${q} in the next ${far} days. The company may not have announced one yet.` : `No events in the next ${far} days.`;
}

async function start() {
  try {
    const [e, base] = await Promise.all([loadEvents(), fetch('base.json', { cache: 'no-cache' }).then((r) => r.json())]);
    const local = (t) => new Date(t + 19800e3).toISOString().slice(0, 10), monthly = new Set(base.expiries || []);
    all = [
      ...e.macro.map((x) => ({ ...x, d: local(x.t), s: '' })),
      ...[...new Set([...(base.nifty || []), ...monthly])].map((d) => (monthly.has(d) ? { d, m: 'in', s: '', name: 'Monthly expiry, Nifty and all stocks', why: 'Prices can swing near the close. Stock contracts still open end in delivery of shares.' } : { d, m: 'in', s: '', name: 'Nifty weekly expiry', why: 'Nifty options lose their remaining time value by the close.' })),
      ...e.days.map((x) => (x.kind === 'closed' ? { ...x, name: `Market closed: ${x.note}` } : x)),
    ].sort((a, b) => a.d.localeCompare(b.d) || (a.t || 0) - (b.t || 0));
    ev = e;
    const made = Object.values(e.made).sort()[0], old = Date.parse(today()) - Date.parse(made) > 4 * 86400e3;
    $('status').className = old ? '' : 'on'; $('status').innerHTML = `<b>${old ? 'Some dates may be old' : 'Up to date'}</b>, updated ${show(made, { day: 'numeric', month: 'short' })}`;
  } catch (e) { $('status').textContent = `Dates could not be loaded (${e.message}). Reload to try again.`; }
  draw();
}
$('where').onclick = (e) => { const v = e.target.dataset.v; if (v) { where = v; keep('eventsWhere', v); draw(); } };
$('far').onclick = (e) => { const v = e.target.dataset.v; if (v) { far = +v; keep('eventsFar', v); draw(); } };
$('q').oninput = draw;
draw(); start();
