// Live price proxy for the stock scanner. Browsers cannot call Yahoo Finance directly (no CORS), so this does.
// GET /?market=in&batch=0&range=5d  ->  { batches, stocks: { SYMBOL: Yahoo chart answer }, index, failed: [] }
// GET /?market=in&stock=FORTIS  ->  one stock with 1-minute candles for today, shared for 8 seconds.
// market is in (NSE F&O stocks) or us (large US stocks). Only those fixed lists can be requested, and batch answers are shared for 45 seconds.
import INDIA from './symbols.js';
import US from './symbols-us.js';
import { news } from './news.js';
import { gift } from './gift.js';
import { address, chain } from './options.js';
import { flows } from './flows.js';

const ALLOWED_ORIGINS = new Set(['https://studenttoolkit.online', 'https://www.studenttoolkit.online']);
const SIZE = 40; // Cloudflare's free plan allows 50 outgoing requests per call.
const TTL = 45000, STOCK_TTL = 8000;
const MARKETS = { in: { list: INDIA, suffix: '.NS', index: { 'Nifty 50': '^NSEI', 'Bank Nifty': '^NSEBANK', Sensex: '^BSESN', 'India VIX': '^INDIAVIX' } }, us: { list: US, suffix: '', index: { 'S&P 500': '^GSPC', Nasdaq: '^IXIC', VIX: '^VIX' } } };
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
  const [stocks, extra] = await Promise.all([get(list.map((s) => [s, s, suffix, range])), get(batch === 0 ? Object.entries(index).map(([name, s]) => [name, s, '', range]) : [])]);
  if (!stocks.length) throw new Error('price source unavailable');
  return join([`{"batches":${Math.ceil(all.length / SIZE)},"failed":${JSON.stringify(failed.filter((s) => list.includes(s)))},"stocks":{`, ...stocks, '}', ...(batch === 0 ? [',"index":{', ...extra, '}'] : []), '}']);
}

// GET /index?market=in  ->  { "Nifty 50": { price, prev, t }, ... }, shared for 4 seconds. Also moves in India's pre-open session from 9:00 am.
const latest = new Map();
// Before the opening bell Yahoo already gives today's price but still the older previous close, so take the last finished day instead.
export function lastClose(x) {
  const m = x.meta, day = (t) => Math.floor((t + m.gmtoffset) / 86400), i = x.timestamp.findLastIndex((t) => day(t) < day(m.regularMarketTime)), close = x.indicators.quote[0].close[i];
  return close > 0 ? close : m.regularMarketTime >= m.currentTradingPeriod.regular.start ? m.previousClose : 0;
}
async function indices(market) {
  const old = latest.get(market); if (old && Date.now() - old.at < 4000) return old.body;
  const got = await Promise.all(Object.entries(MARKETS[market].index).map(async ([name, s]) => {
    try {
      const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?interval=1d&range=5d`, { headers: { 'User-Agent': 'Mozilla/5.0', 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(8000) });
      const x = (await r.json()).chart.result[0], m = x.meta, prev = lastClose(x);
      return m.regularMarketPrice > 0 && prev > 0 ? [name, { price: m.regularMarketPrice, prev, t: m.regularMarketTime }] : null;
    } catch { return null; }
  }));
  const ok = got.filter(Boolean); if (!ok.length) throw new Error('index prices unavailable');
  const body = JSON.stringify(Object.fromEntries(ok)); latest.set(market, { at: Date.now(), body });
  return body;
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
  if (url.pathname.endsWith('/flows')) {
    try { return new Response(JSON.stringify(await flows()), { headers: { ...headers, 'Cache-Control': 'public, max-age=60' } }); }
    catch (e) { return new Response(JSON.stringify({ error: e.message }), { status: 502, headers }); }
  }
  if (url.pathname.endsWith('/options')) {
    const from = address(q.get('index'), q.get('expiry')); if (!from) return new Response('{"error":"bad request"}', { status: 400, headers });
    try { return new Response(await chain(from), { headers: { ...headers, 'Cache-Control': 'no-store' } }); }
    catch (e) { return new Response(JSON.stringify({ error: e.message }), { status: 502, headers }); }
  }
  const market = q.get('market') || 'in', m = Object.hasOwn(MARKETS, market) ? MARKETS[market] : null;
  if (url.pathname.endsWith('/index') && m) {
    try { return new Response(await indices(market), { headers: { ...headers, 'Cache-Control': 'no-store' } }); }
    catch (e) { return new Response(JSON.stringify({ error: e.message }), { status: 502, headers }); }
  }
  const batch = Number(q.get('batch') ?? 0), range = q.get('range') || '1d';
  if (!m || !Number.isInteger(batch) || batch < 0 || batch * SIZE >= m.list.length || !['1d', '5d'].includes(range)) {
    return new Response('{"error":"bad request"}', { status: 400, headers });
  }
  const stock = q.get('stock');
  if (stock !== null && !m.list.includes(stock)) return new Response('{"error":"unknown stock"}', { status: 400, headers });
  const key = stock === null ? `${market}-${range}-${batch}` : `${market}:${stock}`;
  let hit = memory.get(key);
  if (!hit || Date.now() - hit.at > (stock === null ? TTL : STOCK_TTL)) {
    hit = null;
  }
  try {
    // Only finished answers are shared. An unfinished one dies with the visitor who asked for it, and would leave everyone else waiting.
    if (!hit) { hit = { body: await (stock === null ? build(m, batch, range) : load(stock, m.suffix, '1d', '1m')), at: Date.now() }; memory.set(key, hit); }
    return new Response(hit.body, { headers: { ...headers, 'Cache-Control': `public, max-age=${stock === null ? 30 : 5}` } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 502, headers });
  }
}

export default { fetch: handle };
