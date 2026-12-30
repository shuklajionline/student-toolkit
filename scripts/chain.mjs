// Live option chain of an index from Upstox, sent to one browser tab as server-sent events. Read-only: nothing here can place an order.
// The whole chain every 5 seconds, and every trade in the strikes near the index as it happens.
import { readToken, listen, follow } from './upstox.mjs';

const API = 'https://api.upstox.com/v2/option/', KEYS = { n50: 'NSE_INDEX|Nifty 50', bank: 'NSE_INDEX|Nifty Bank', sensex: 'BSE_INDEX|SENSEX' };
const CHAIN_MS = 5000, FLUSH_MS = 100, NEAR = 14;
const ist = () => new Date(Date.now() + 19800e3).toISOString(), saved = new Map();

async function ask(path) {
  const token = await readToken(); if (!token) throw new Error('no Upstox token');
  const r = await fetch(API + path, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`Upstox error ${r.status}`);
  return (await r.json()).data || [];
}
async function shared(key, ms, job) { const hit = saved.get(key); if (hit && Date.now() - hit.at < ms) return hit.data; const data = await job(); saved.set(key, { at: Date.now(), data }); return data; }

// Expiry dates still trading, with their lot sizes: [[date, lot], ...]
async function expiries(ix) {
  const all = await shared(`exp:${ix}`, 6 * 3600e3, async () => { const m = new Map(); for (const c of await ask(`contract?instrument_key=${encodeURIComponent(KEYS[ix])}`)) m.set(c.expiry, c.lot_size); return [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1)); });
  const now = ist(), day = now.slice(0, 10), over = now.slice(11, 16) >= '15:30';
  return all.filter(([d]) => d > day || (d === day && !over)).slice(0, 4);
}
// The table can be a few seconds behind the trades, so a streamed price or open interest replaces the table's.
export function side(o, t) { const m = o?.market_data, g = o?.option_greeks; const oi = t?.oi || m?.oi || 0; return { p: t?.price || m?.ltp || 0, q: m?.close_price || 0, o: oi, d: oi - (m?.prev_oi || 0), v: g?.iv || 0, g: g?.delta || 0 }; }
const chain = (ix, d) => shared(`${ix}:${d}`, CHAIN_MS - 500, async () => (await ask(`chain?instrument_key=${encodeURIComponent(KEYS[ix])}&expiry_date=${d}`)).sort((a, b) => a.strike_price - b.strike_price));

export async function chainStream(url, req, res) {
  const ix = url.searchParams.get('index');
  if (!Object.hasOwn(KEYS, ix)) { res.writeHead(400); return res.end('bad request'); }
  let closed = false, timer, off = () => {}, followed = '', first = true, waiting = new Map(), newest = new Map();
  const stop = listen(() => {}, () => {}); // keeps the shared connection open
  req.on('close', () => { closed = true; clearTimeout(timer); clearInterval(flush); off(); stop(); });
  const flush = setInterval(() => { if (waiting.size && !closed) { res.write(`data: ${JSON.stringify([...waiting.values()])}\n\n`); waiting = new Map(); } }, FLUSH_MS);
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
  res.write('retry: 4000\n\n');
  const round = async () => {
    try {
      const dates = await expiries(ix), want = url.searchParams.get('expiry'), d = dates.some(([x]) => x === want) ? want : dates[0]?.[0];
      if (!d) throw new Error('no expiry');
      const rows = await chain(ix, d), spot = rows.find((r) => r.underlying_spot_price > 0)?.underlying_spot_price;
      if (!spot) throw new Error('empty chain');
      if (closed) return;
      const mid = rows.reduce((b, r, i) => (Math.abs(r.strike_price - spot) < Math.abs(rows[b].strike_price - spot) ? i : b), 0), where = new Map();
      for (const r of rows.slice(Math.max(0, mid - NEAR), mid + NEAR + 1)) { if (r.call_options?.instrument_key) where.set(r.call_options.instrument_key, [r.strike_price, 'c']); if (r.put_options?.instrument_key) where.set(r.put_options.instrument_key, [r.strike_price, 'p']); }
      const list = [...where.keys()].join();
      if (list !== followed) { const old = off; off = follow([...where.keys()], (t) => { const [k, s] = where.get(t.key); newest.set(t.key, t); waiting.set(t.key, [k, s, t.price, t.oi || 0]); }); followed = list; old(); for (const k of newest.keys()) if (!where.has(k)) newest.delete(k); }
      res.write(`event: chain\ndata: ${JSON.stringify({ ix, day: d, dates, spot, t: Date.now(), rows: rows.filter((r) => Math.abs(r.strike_price / spot - 1) < 0.15).map((r) => ({ k: r.strike_price, c: side(r.call_options, newest.get(r.call_options?.instrument_key)), p: side(r.put_options, newest.get(r.put_options?.instrument_key)) })) })}\n\n`);
      first = false;
    } catch (e) { if (!closed) res.write(`event: down\ndata: ${JSON.stringify({ why: e.message, first })}\n\n`); }
    if (!closed) timer = setTimeout(round, CHAIN_MS);
  };
  round();
}
