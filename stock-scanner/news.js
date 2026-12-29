import { Feed, MARKETS, NEWS_API } from './feed.js';
import { reader, merge } from './affects.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const NEWS_MS = 20000, PRICE_MS = 60000, BREAKING = 15; // minutes
const WORLD = new Set(['Oil', 'Conflict', 'Tariffs and trade', 'US interest rates', 'Gold and silver', 'Weather and disasters']);
const feeds = { in: new Feed(MARKETS.in), us: new Feed(MARKETS.us) };
let raw = null, stories = [], at = 0, down = [], sources = 0, failed = '', tag = null, known = null, newest = 0;
let what = 'all', hours = 3, sound = null;
try { what = localStorage.newsWhat || what; hours = +localStorage.newsHours || hours; } catch { /* storage is off */ }
const keep = (k, v) => { try { localStorage[k] = v; } catch { /* storage is off */ } };

const ago = (t) => { const m = Math.max(0, Math.floor((Date.now() - t) / 60000)); return m < 1 ? 'Now' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`; };
function chip(c, named) {
  const x = feeds[c.m].raw[c.s], p = x && (x.price / x.prev - 1) * 100;
  return `<a href="./?s=${encodeURIComponent(c.s)}#${c.m === 'in' ? 'india' : 'us'}" class="${named ? 'n' : ''}" title="${esc(c.name)}">${esc(c.s)}${x ? `<span class="${p >= 0 ? 'u' : 'd'}">${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p).toFixed(2)}%</span>` : ''}</a>`;
}
const fits = (x) => what === 'all' || (what === 'world' ? WORLD.has(x.a.theme?.name) : [...x.a.named, ...x.a.linked].some((c) => c.m === what) || (what === 'in' ? /Sensex|Nifty|India|Sebi|RBI/.test(x.title) || ['RBI', 'NSE filing'].includes(x.src) : /Wall Street|Dow|S&P|Nasdaq|Fed\b|U\.?S\.? stocks/i.test(x.title)));

function draw() {
  for (const [id, v] of [['what', what], ['age', String(hours)]]) for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.v === v);
  if (!raw) { $('status').textContent = failed || 'Loading headlines'; return; }
  const secs = Math.round((Date.now() - at) / 1000);
  $('status').className = failed ? '' : 'on';
  $('status').innerHTML = failed ? `<b>Not updating</b>. ${esc(failed)}` : `<b>Live</b>, checked ${secs < 5 ? 'just now' : `${secs} seconds ago`}, ${sources - down.length} of ${sources} sources working`;
  const show = stories.filter((x) => Date.now() - x.t < hours * 3600e3 && fits(x));
  $('none').hidden = show.length > 0;
  $('none').textContent = `Nothing that affects the market in the last ${hours === 1 ? 'hour' : `${hours} hours`}. Try a longer time.`;
  const html = show.map((x) => {
    const late = Date.now() - x.t < BREAKING * 60000, { named, theme, linked } = x.a, side = what === 'in' || what === 'us' ? linked.filter((c) => c.m === what) : linked;
    const why = theme ? `<p class="why"><b>${esc(theme.name)}.</b> ${esc(theme.why)}</p>` : '', chips = [...named.map((c) => chip(c, true)), ...side.map((c) => chip(c, false))].join('');
    return `<li class="${late ? 'hot-news' : ''}${x.first > Date.now() - 2500 ? ' fresh' : ''}"><time datetime="${new Date(x.t).toISOString()}">${ago(x.t)}</time><div><a class="h" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a><p class="by">${late ? 'Breaking, ' : ''}${esc([x.src, ...x.also].join(', '))}</p>${why}${chips ? `<div class="chips">${chips}</div>` : ''}</div></li>`;
  }).join('');
  if ($('list').dataset.h !== html) {
    const had = $('list').contains(document.activeElement) ? document.activeElement.getAttribute('href') : '';
    $('list').innerHTML = html; $('list').dataset.h = html;
    if (had) $('list').querySelector(`a[href="${CSS.escape(had)}"]`)?.focus({ preventScroll: true });
  }
}

const firstSeen = new Map();
function sort() {
  if (!raw || !tag) return;
  const start = !firstSeen.size;
  stories = merge(raw.map((x) => ({ ...x, a: tag(x) })).filter((x) => x.a));
  for (const x of stories) { const k = x.link; if (!firstSeen.has(k)) firstSeen.set(k, start ? 0 : Date.now()); x.first = firstSeen.get(k); }
  const top = stories.find((x) => x.first > Date.now() - 1500 && Date.now() - x.t < BREAKING * 60000 && fits(x));
  if (top && top.t >= newest - 600e3) beep();
  newest = Math.max(newest, stories[0]?.t || 0);
  const n = stories.filter((x) => Date.now() - x.t < BREAKING * 60000 && fits(x)).length;
  document.title = `${n ? `(${n}) ` : ''}Breaking market news: Time loom`;
}
function beep() {
  if (!sound) return;
  const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime;
  o.frequency.value = 880; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(g).connect(sound.destination); o.start(t); o.stop(t + 0.5);
}

async function headlines() {
  if (!document.hidden || sound || !raw) {
    try {
      const r = await fetch(NEWS_API, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(`error ${r.status}`);
      const d = await r.json(); raw = d.items; down = d.down; sources = d.sources; at = d.at; failed = ''; sort();
    } catch (e) { failed = `Headlines could not be loaded (${e.message}). Trying again.`; }
    draw();
  }
  setTimeout(headlines, NEWS_MS);
}

// Company names come with the prices, so tags appear once both markets have loaded.
async function prices() {
  if (!document.hidden || !known) {
    await Promise.all(Object.values(feeds).map(async (f) => {
      if (f.latest && !f.isOpen()) return;
      try { await f.batch(0, '1d'); await Promise.allSettled(Array.from({ length: f.batches - 1 }, (_, i) => f.batch(i + 1, '1d'))); f.latest = Date.now() / 1000; } catch { /* moves are left out until the next try */ }
    }));
    const list = Object.entries(feeds).flatMap(([m, f]) => Object.entries(f.raw).map(([s, x]) => ({ s, m, name: x.name })));
    if (!known || known.length !== list.length) { known = list; tag = reader(list); sort(); }
    draw();
  }
  setTimeout(prices, PRICE_MS);
}

$('what').onclick = (e) => { const v = e.target.dataset.v; if (v) { what = v; keep('newsWhat', v); draw(); } };
$('age').onclick = (e) => { const v = e.target.dataset.v; if (v) { hours = +v; keep('newsHours', v); draw(); } };
$('sound').onclick = () => { if (sound) { sound.close(); sound = null; } else { sound = new AudioContext(); beep(); } $('sound').setAttribute('aria-pressed', !!sound); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
setInterval(draw, 5000);
draw(); headlines(); prices();
