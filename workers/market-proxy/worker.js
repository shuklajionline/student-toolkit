// Live price proxy for the stock scanner. Browsers cannot call Yahoo Finance directly (no CORS), so this does.
// GET /?market=in&batch=0&range=5d  ->  { batches, stocks: { SYMBOL: Yahoo chart answer }, index, failed: [] }
// GET /?market=in&stock=FORTIS  ->  one stock with 1-minute candles for today, shared for 8 seconds.
// market is in (NSE F&O stocks) or us (large US stocks). Only those fixed lists can be requested, and batch answers are shared for 45 seconds.
import INDIA from './symbols.js';
import US from './symbols-us.js';
import { news } from './news.js';
import { gift } from './gift.js';

const ALLOWED_ORIGINS = new Set(['https://studenttoolkit.online', 'https://www.studenttoolkit.online']);
const SIZE = 40; // Cloudflare's free plan allows 50 outgoing requests per call.
const TTL = 45000, STOCK_TTL = 8000;
const MARKETS = { in: { list: INDIA, suffix: '.NS', index: { 'Nifty 50': '^NSEI', 'Bank Nifty': '^NSEBANK', 'India VIX': '^INDIAVIX' } }, us: { list: US, suffix: '', index: { 'S&P 500': '^GSPC', Nasdaq: '^IXIC', VIX: '^VIX' } } };
const memory = new Map();
const encode = (t) => new TextEncoder().encode(t);
const HEAD = '{"chart":{"result":[{';

// Yahoo's answer is passed on as it is and read in the browser: Cloudflare's free plan allows 10 ms of work per call.
async function load(symbol, suffix, range, interval = '5m') {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol + suffix)}?interval=${interval}&range=${range}`;
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0', ...(interval === '1m' && { 'Cache-Control': 'no-cache' }) }, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const body = new Uint8Array(await r.arrayBuffer());
  if (new TextDecoder().decode(body.subarray(0, HEAD.length)) !== HEAD) throw new Error('no price');
  return body;
}

function join(parts) {
  const bytes = parts.map((p) => (typeof p === 'string' ? encode(p) : p)), out = new Uint8Array(bytes.reduce((n, p) => n + p.length, 0));
  let at = 0; for (const p of bytes) { out.set(p, at); at += p.length; }
  return out;
}

async function build({ list: all, suffix, index }, batch, range) {
  const list = all.slice(batch * SIZE, (batch + 1) * SIZE), failed = [];
  const get = async (names) => {
    const got = await Promise.all(names.map(async ([name, s, end, r]) => { try { return [name, await load(s, end, r)]; } catch { failed.push(name); return null; } }));
    return got.filter(Boolean).flatMap(([name, body], i) => [`${i ? ',' : ''}${JSON.stringify(name)}:`, body]);
  };
  const [stocks, extra] = await Promise.all([get(list.map((s) => [s, s, suffix, range])), get(batch === 0 ? Object.entries(index).map(([name, s]) => [name, s, '', '1d']) : [])]);
  if (!stocks.length) throw new Error('price source unavailable');
  return join([`{"batches":${Math.ceil(all.length / SIZE)},"failed":${JSON.stringify(failed.filter((s) => list.includes(s)))},"stocks":{`, ...stocks, '}', ...(batch === 0 ? [',"index":{', ...extra, '}'] : []), '}']);
}

export async function handle(request) {
  const origin = request.headers.get('Origin');
  const headers = { 'Content-Type': 'application/json', Vary: 'Origin' };
  if (ALLOWED_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  if (request.method !== 'GET') return new Response('{"error":"GET only"}', { status: 405, headers });
  const url = new URL(request.url), q = url.searchParams;
  if (url.pathname.endsWith('/news')) return new Response(await news(), { headers: { ...headers, 'Cache-Control': 'public, max-age=10' } });
  if (url.pathname.endsWith('/gift')) {
    try { return new Response(await gift(), { headers: { ...headers, 'Cache-Control': 'no-store' } }); }
    catch (e) { return new Response(JSON.stringify({ error: e.message }), { status: 502, headers }); }
  }
  const market = q.get('market') || 'in', m = Object.hasOwn(MARKETS, market) ? MARKETS[market] : null;
  const batch = Number(q.get('batch') ?? 0), range = q.get('range') || '1d';
  if (!m || !Number.isInteger(batch) || batch < 0 || batch * SIZE >= m.list.length || !['1d', '5d'].includes(range)) {
    return new Response('{"error":"bad request"}', { status: 400, headers });
  }
  const stock = q.get('stock');
  if (stock !== null && !m.list.includes(stock)) return new Response('{"error":"unknown stock"}', { status: 400, headers });
  const key = stock === null ? `${market}-${range}-${batch}` : `${market}:${stock}`;
  let hit = memory.get(key);
  if (!hit || Date.now() - hit.at > (stock === null ? TTL : STOCK_TTL)) {
    hit = { at: Date.now(), body: stock === null ? build(m, batch, range) : load(stock, m.suffix, '1d', '1m') };
    memory.set(key, hit);
  }
  try {
    return new Response(await hit.body, { headers: { ...headers, 'Cache-Control': `public, max-age=${stock === null ? 30 : 5}` } });
  } catch (e) {
    if (memory.get(key) === hit) memory.delete(key);
    return new Response(JSON.stringify({ error: e.message }), { status: 502, headers });
  }
}

export default { fetch: handle };
