// NSE's public option chain for an index, passed on as it is. NSE itself refreshes it every minute or two.
// GET /options?index=n50&expiry=2027-01-05  ->  NSE's answer, shared for 10 seconds. BSE offers no such page for the Sensex.
const NAMES = { n50: 'NIFTY', bank: 'BANKNIFTY' }, TTL = 10000, REST = 20000;
const saved = new Map(); let restUntil = 0;
const HEAD = '{"records":';

export function address(index, expiry, now = Date.now()) {
  if (!Object.hasOwn(NAMES, index) || !/^\d{4}-\d\d-\d\d$/.test(expiry || '')) return null;
  const t = Date.parse(expiry + 'T10:00:00Z'); if (!(t > now - 864e5 && t < now + 400 * 864e5)) return null;
  const d = `${expiry.slice(8)}-${'JanFebMarAprMayJunJulAugSepOctNovDec'.substr((+expiry.slice(5, 7) - 1) * 3, 3)}-${expiry.slice(0, 4)}`;
  return `https://www.nseindia.in/api/option-chain-v3?type=Indices&symbol=${NAMES[index]}&expiry=${d}`;
}

export async function chain(url, fetcher = fetch) {
  const hit = saved.get(url); if (hit && Date.now() - hit.at < TTL) return hit.body;
  if (Date.now() < restUntil) throw new Error('NSE is resting');
  try {
    const r = await fetcher(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`NSE error ${r.status}`);
    const body = new Uint8Array(await r.arrayBuffer());
    if (new TextDecoder().decode(body.subarray(0, HEAD.length)) !== HEAD) throw new Error('no option prices');
    if (saved.size > 16) saved.clear();
    saved.set(url, { at: Date.now(), body }); return body;
  } catch (e) { restUntil = Date.now() + REST; throw e; } // leave NSE alone for a while after a failure
}
