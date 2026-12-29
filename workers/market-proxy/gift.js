// GIFT Nifty, the Nifty future traded in GIFT City for about 21 hours a day.
// Read from the exchange's public derivatives table (live to the second), or from NSE's market status page (minutes behind) if that fails.
// GET /gift  ->  { price, pct, expiry, t, bid, ask, slow }, shared for about 2 seconds.
const LIVE = 'https://www.nseix.com/api/derivatives-watch?inst_type1=IDX&type=live', BACKUP = 'https://www.nseindia.in/api/marketStatus';
const TTL = 1500, REST = 30000; // after a failure the exchange is left alone for 30 seconds
let shared = null, restUntil = 0;

const time = (s) => { const m = String(s).match(/^(\d\d)-(\w{3})-(\d{4}) (\d\d:\d\d(?::\d\d)?)$/); return m ? Date.parse(`${m[1]} ${m[2]} ${m[3]} ${m[4]} +0530`) : NaN; };
export function read(g) {
  const t = time(g?.TIMESTMP);
  if (!(+g?.LASTPRICE > 0) || !Number.isFinite(+g.PERCHANGE) || !(t > 0)) throw new Error('GIFT Nifty is not available');
  return { price: +g.LASTPRICE, pct: +g.PERCHANGE, expiry: g.EXPIRYDATE, t, bid: +g.BIDPRICE || null, ask: +g.ASKPRICE || null };
}
// The most traded Nifty future, which is the contract people quote.
export const pick = (d) => (d?.data || []).filter((x) => x.SYMBOL === 'NIFTY' && x.INSTRUMENTTYPE === 'FUTIDX').sort((a, b) => b.VOLUME - a.VOLUME)[0];

async function get(url, fetcher, ms) {
  const r = await fetcher(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', Accept: 'application/json' }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`error ${r.status}`);
  return r.json();
}

export async function gift(fetcher = fetch) {
  if (shared && Date.now() - shared.at < (shared.slow ? 15000 : TTL)) return shared.body;
  let x = null;
  if (Date.now() >= restUntil) try { x = read(pick(await get(LIVE, fetcher, 4000))); } catch { restUntil = Date.now() + REST; }
  const slow = !x;
  if (slow) x = read((await get(BACKUP, fetcher, 10000)).giftnifty);
  const body = JSON.stringify({ ...x, slow });
  shared = { at: Date.now(), body, slow };
  return body;
}
