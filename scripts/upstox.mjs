// Live NSE prices from Upstox (Market Data Feed V3), using a read-only Analytics Token.
// The token is read from private/broker-keys.env. It stays in this process: never logged, never sent to the page.
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import SYMBOLS from '../workers/market-proxy/symbols.js';

const KEY_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'private', 'broker-keys.env');
const AUTHORIZE = 'https://api.upstox.com/v3/feed/market-data-feed/authorize';
const INSTRUMENTS = 'https://assets.upstox.com/market-quote/instruments/exchange/NSE.json.gz';

export async function readToken(file = KEY_FILE) {
  try { return (await fs.readFile(file, 'utf8')).match(/^\s*UPSTOX_ANALYTICS_TOKEN\s*=\s*["']?([^\s"'#]+)/m)?.[1] || ''; } catch { return ''; }
}

// Reads protobuf into { fieldNumber: [values] }. Nested messages stay as buffers.
function fields(buf) {
  const out = {}; let i = 0;
  const varint = () => { let r = 0n, s = 0n, b; do { if (i >= buf.length) throw new Error('cut short'); b = buf[i++]; r |= BigInt(b & 127) << s; s += 7n; } while (b & 128); return r; };
  while (i < buf.length) {
    const key = Number(varint()), wire = key & 7; let v;
    if (wire === 0) v = Number(varint());
    else if (wire === 1) { v = buf.readDoubleLE(i); i += 8; }
    else if (wire === 2) { const n = Number(varint()); if (i + n > buf.length) throw new Error('cut short'); v = buf.subarray(i, i + n); i += n; }
    else if (wire === 5) { v = buf.readFloatLE(i); i += 4; }
    else throw new Error('unknown field type');
    (out[key >> 3] ||= []).push(v);
  }
  return out;
}

// FeedResponse -> [{ key, price, time, volume }]. Follows Upstox's MarketDataFeed.proto (v3).
export function decodeFeed(buf) {
  const ticks = [];
  for (const entry of fields(buf)[2] || []) {
    const e = fields(entry), feed = fields(e[2][0]);
    const both = feed[2] && fields(feed[2][0]), market = both && (both[1] || both[2]); // a stock or an index
    const full = market && fields(market[0]);
    const ltpc = full ? full[1]?.[0] : feed[1]?.[0];
    if (!ltpc) continue;
    const p = fields(ltpc), price = p[1]?.[0], time = p[2]?.[0];
    if (price > 0 && time > 0) ticks.push({ key: e[1][0].toString(), price, time, volume: full?.[6]?.[0] || 0, ...(full?.[7]?.[0] > 0 && { oi: full[7][0] }) });
  }
  return ticks;
}

async function authorize(token) {
  const r = await fetch(AUTHORIZE, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  if (r.status === 401 || r.status === 403) throw Object.assign(new Error('token not accepted'), { rejected: true });
  if (!r.ok) throw new Error(`Upstox error ${r.status}`);
  const d = (await r.json()).data || {}, url = new URL(d.authorized_redirect_uri || d.authorizedRedirectUri);
  if (url.protocol !== 'wss:' || !/(^|\.)upstox\.com$/.test(url.hostname)) throw new Error('unexpected feed address');
  return url.href;
}

let checked = { token: null, at: 0, state: '' };
// 'missing', 'ok', 'rejected' or 'unreachable'
export async function status() {
  const token = await readToken();
  if (!token) return 'missing';
  if (checked.token === token && Date.now() - checked.at < 60000) return checked.state;
  let state = 'ok';
  try { await authorize(token); } catch (e) { state = e.rejected ? 'rejected' : 'unreachable'; }
  checked = { token, at: Date.now(), state };
  return state;
}

let names; const lots = new Map(); // instrument key -> NSE symbol
export function instruments() {
  names ||= (async () => {
    const r = await fetch(INSTRUMENTS, { signal: AbortSignal.timeout(60000) });
    if (!r.ok) throw new Error(`instrument list ${r.status}`);
    const want = new Set(SYMBOLS), map = new Map();
    for (const x of JSON.parse(zlib.gunzipSync(Buffer.from(await r.arrayBuffer())))) if (x.segment === 'NSE_FO' && x.instrument_type === 'FUT' && want.has(x.underlying_symbol)) {
      const c = lots.get(x.underlying_symbol) || { key: x.underlying_key, futures: {} }; lots.set(x.underlying_symbol, c);
      c.futures[new Date(x.expiry + 19800e3).toISOString().slice(0, 10)] = { key: x.instrument_key, lot: x.lot_size };
    } else if (x.segment === 'NSE_EQ' && x.instrument_type === 'EQ' && want.has(x.trading_symbol)) map.set(x.instrument_key, x.trading_symbol);
    if (map.size < 150) throw new Error('instrument list looks wrong');
    return map;
  })().catch((e) => { names = null; throw e; });
  return names;
}

// NSE symbol -> { key, futures: { expiry: { key, lot } } }
export async function contracts() { await instruments(); return lots; }

// Indices are passed on under the names the page shows, marked with ^.
const INDEX = [['NSE_INDEX|Nifty 50', '^Nifty 50'], ['NSE_INDEX|Nifty Bank', '^Bank Nifty'], ['BSE_INDEX|SENSEX', '^Sensex'], ['NSE_INDEX|India VIX', '^India VIX']];

// One Upstox connection shared by every open tab, since Upstox allows two per user.
const listeners = new Set(), last = new Map(), extra = new Map(); // extra: option key -> the functions that want it
let ws = null, starting = false, retry;
const ask = (sock, method, keys) => sock.send(new TextEncoder().encode(JSON.stringify({ guid: 'time-loom', method, data: { mode: 'full', instrumentKeys: keys } })));
async function start() {
  if (ws || starting || !listeners.size) return;
  starting = true;
  try {
    const [map, url] = [new Map([...INDEX, ...await instruments()]), await authorize(await readToken())];
    if (!listeners.size) return;
    const sock = ws = new WebSocket(url);
    sock.binaryType = 'arraybuffer';
    // Upstox wants the request as a binary message.
    sock.onopen = () => ask(sock, 'sub', [...map.keys(), ...extra.keys()]);
    sock.onmessage = (e) => {
      try {
        for (const t of decodeFeed(Buffer.from(e.data))) {
          const want = extra.get(t.key); if (want) for (const f of want) f(t);
          const s = map.get(t.key); if (!s) continue;
          const old = last.get(s);
          if (old && old.time === t.time && old.price === t.price && old.volume === t.volume) continue; // only the order book moved
          last.set(s, t);
          for (const l of listeners) l.tick(s, t.price, t.time, t.volume);
        }
      } catch { /* skip a message that cannot be read */ }
    };
    sock.onerror = () => {};
    sock.onclose = () => { if (ws === sock) { ws = null; if (listeners.size) retry = setTimeout(start, 5000); } };
  } catch (e) {
    for (const l of [...listeners]) l.fail(e.rejected ? 'rejected' : 'unreachable');
  } finally { starting = false; }
}

// Returns a function that stops listening. fail() is called if Upstox cannot be used.
export function listen(tick, fail) {
  const l = { tick, fail }; listeners.add(l); start();
  for (const [s, t] of last) tick(s, t.price, t.time, t.volume);
  return () => { listeners.delete(l); if (!listeners.size) { clearTimeout(retry); const w = ws; ws = null; last.clear(); w?.close(); } };
}

// Adds option contracts to the same connection. Needs a listen() to be running. Returns a function that drops them again.
export function follow(keys, tick) {
  const fresh = keys.filter((k) => !extra.has(k));
  for (const k of keys) extra.set(k, (extra.get(k) || new Set()).add(tick));
  if (fresh.length && ws?.readyState === 1) ask(ws, 'sub', fresh);
  return () => {
    const gone = keys.filter((k) => { const f = extra.get(k); f?.delete(tick); if (f?.size) return false; return extra.delete(k); });
    if (gone.length && ws?.readyState === 1) ask(ws, 'unsub', gone);
  };
}
