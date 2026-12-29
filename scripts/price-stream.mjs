// Relays live prices to one browser tab as server-sent events: Upstox for India when a token is set, otherwise Yahoo Finance.
// For the US, Finnhub adds faster trades for up to 50 stocks when a key is set. The newest trade wins.
// Yahoo sends at most 100 symbols per connection, so the page asks for the ones that matter most.
import { listen, status } from './upstox.mjs';
import { listen as finnhub } from './finnhub.mjs';
import INDIA from '../workers/market-proxy/symbols.js';
import US from '../workers/market-proxy/symbols-us.js';

const MARKETS = { in: { list: new Set(INDIA), suffix: '.NS' }, us: { list: new Set(US), suffix: '' } };
const FLUSH_MS = 50;

// Minimal protobuf reader for the fields used here: 1 symbol, 2 price, 3 time in ms, 7 market hours.
export function decode(buf) {
  let i = 0; const out = {};
  const varint = () => { let r = 0n, s = 0n, b; do { if (i >= buf.length) throw new Error('cut short'); b = buf[i++]; r |= BigInt(b & 127) << s; s += 7n; } while (b & 128); return r; };
  while (i < buf.length) {
    const key = Number(varint()), field = key >> 3, wire = key & 7;
    if (wire === 0) { const v = varint(); out[field] = field === 3 ? Number((v >> 1n) ^ -(v & 1n)) : Number(v); }
    else if (wire === 5) { out[field] = buf.readFloatLE(i); i += 4; }
    else if (wire === 1) i += 8;
    else if (wire === 2) { const n = Number(varint()); if (field === 1) out[1] = buf.toString('utf8', i, i + n); i += n; }
    else throw new Error('unknown field type');
  }
  return out;
}

export async function stream(url, req, res) {
  const m = MARKETS[url.searchParams.get('market')];
  const want = m && [...new Set((url.searchParams.get('stocks') || '').split(','))].filter((s) => m.list.has(s)).slice(0, 100);
  if (!want?.length) { res.writeHead(400); return res.end('bad request'); }
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
  res.write('retry: 3000\n\n');
  let ws, waiting = new Map(), closed = false, retry, unlisten = () => {};
  const newest = new Map();
  const put = (s, price, time) => {
    if (time < (newest.get(s) || 0)) return;
    newest.set(s, time);
    waiting.set(s, [s, Math.round(price * 100) / 100, time, (waiting.get(s)?.[3] || 0) + 1]);
  };
  const connect = () => {
    ws = new WebSocket('wss://streamer.finance.yahoo.com/?version=2');
    ws.onopen = () => ws.send(JSON.stringify({ subscribe: want.map((s) => s + m.suffix) }));
    ws.onmessage = (e) => {
      try {
        const d = decode(Buffer.from(JSON.parse(e.data).message, 'base64'));
        if (d[7] !== 1 || !(d[2] > 0)) return; // regular trading hours only
        put(m.suffix ? d[1].slice(0, -m.suffix.length) : d[1], d[2], d[3]);
      } catch { /* skip a message that cannot be read */ }
    };
    ws.onclose = () => { if (!closed) retry = setTimeout(connect, 3000); };
    ws.onerror = () => {};
  };
  const source = (name, why = '') => res.write(`event: source\ndata: ${JSON.stringify({ name, why })}\n\n`);
  const yahoo = (why) => { if (closed) return; source('Yahoo', why); connect(); };
  req.on('close', () => { closed = true; unlisten(); });
  const state = url.searchParams.get('market') === 'in' ? await status() : 'missing';
  if (closed) return;
  if (state === 'ok') {
    source('Upstox');
    unlisten = listen(
      (s, price, time, volume) => waiting.set(s, [s, price, time, (waiting.get(s)?.[3] || 0) + 1, volume]),
      (why) => { unlisten(); yahoo(why); },
    );
  } else {
    yahoo(state);
    if (m === MARKETS.us) unlisten = finnhub(want, put, (on) => source(on ? 'Finnhub + Yahoo' : 'Yahoo'));
  }
  const flush = setInterval(() => { if (waiting.size) { res.write(`data: ${JSON.stringify([...waiting.values()])}\n\n`); waiting = new Map(); } }, FLUSH_MS);
  const beat = setInterval(() => res.write(': still here\n\n'), 20000);
  req.on('close', () => { clearInterval(flush); clearInterval(beat); clearTimeout(retry); ws?.close(); });
}
