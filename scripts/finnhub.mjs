// Live US trades from Finnhub's free plan: at most 50 stocks, one shared connection.
// The key is read from private/broker-keys.env. It stays in this process: never logged, never sent to the page.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KEY_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'private', 'broker-keys.env');
const LIMIT = 50;
export async function readKey(file = KEY_FILE) {
  try { return (await fs.readFile(file, 'utf8')).match(/^[ \t]*FINNHUB_API_KEY[ \t]*=[ \t]*["']?([^\s"'#]+)/m)?.[1] || ''; } catch { return ''; }
}

const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
// Finnhub also sends pre-market and after-hours trades. The loom shows regular hours only.
export function regularHours(ms) {
  const p = Object.fromEntries(clock.formatToParts(ms).map((x) => [x.type, x.value])), m = p.hour * 60 + +p.minute;
  return p.weekday !== 'Sat' && p.weekday !== 'Sun' && m >= 570 && m < 960;
}

const listeners = new Set(); // newest tab last
let ws = null, starting = false, live = false, retry, wait = 5000, subscribed = new Set();

// The newest tab's stocks come first when several tabs want more than 50 between them.
function sync() {
  if (ws?.readyState !== 1) return;
  const want = new Set([...listeners].reverse().flatMap((l) => l.stocks).slice(0, 500)), keep = new Set([...want].slice(0, LIMIT));
  for (const s of subscribed) if (!keep.has(s)) { ws.send(JSON.stringify({ type: 'unsubscribe', symbol: s })); subscribed.delete(s); }
  for (const s of keep) if (!subscribed.has(s)) { ws.send(JSON.stringify({ type: 'subscribe', symbol: s })); subscribed.add(s); }
}
const tell = (on) => { live = on; for (const l of listeners) l.state(on); };

async function start() {
  if (ws || starting || !listeners.size) return;
  starting = true;
  const key = await readKey();
  starting = false;
  if (!key || !listeners.size || ws) return;
  const sock = ws = new WebSocket(`wss://ws.finnhub.io?token=${encodeURIComponent(key)}`);
  sock.onopen = () => { subscribed = new Set(); sync(); };
  sock.onmessage = (e) => {
    try {
      const d = JSON.parse(e.data);
      if (d.type !== 'trade') return;
      wait = 5000;
      if (!live) tell(true);
      for (const t of d.data) if (t.p > 0 && regularHours(t.t)) for (const l of listeners) if (l.has.has(t.s)) l.tick(t.s, t.p, t.t);
    } catch { /* skip a message that cannot be read */ }
  };
  sock.onerror = () => {};
  sock.onclose = () => {
    if (ws !== sock) return;
    ws = null; tell(false);
    // Wait longer after each failure, so a refused key does not hammer Finnhub.
    if (listeners.size) { retry = setTimeout(start, wait); wait = Math.min(wait * 2, 300000); }
  };
}

// state(true) once trades arrive, state(false) if the connection drops. Returns a function that stops listening.
export function listen(stocks, tick, state) {
  const l = { stocks, has: new Set(stocks), tick, state }; listeners.add(l);
  if (live) state(true);
  if (ws) sync(); else { clearTimeout(retry); retry = setTimeout(start, wait > 5000 ? wait : 0); }
  return () => {
    listeners.delete(l);
    // A tab changing its list closes and reopens at once, so give it a moment before hanging up.
    setTimeout(() => { if (listeners.size) return sync(); clearTimeout(retry); const w = ws; ws = null; live = false; w?.close(); }, 2000);
  };
}
