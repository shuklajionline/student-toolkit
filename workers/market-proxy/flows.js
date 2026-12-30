// NSE's provisional FII and DII cash figures for the latest published day. NSE adds each day in the evening.
// GET /flows  ->  { day, fii, dii, checked, stale }, NSE is asked at most once in five minutes.
const URL = 'https://www.nseindia.in/api/fiidiiTradeReact';
const TTL = 300000, REST = 60000, MONTHS = 'JanFebMarAprMayJunJulAugSepOctNovDec';
let saved = null, restUntil = 0;

export function parse(rows) {
  const pick = (k) => rows.find((r) => r.category?.startsWith(k));
  const f = pick('FII'), d = pick('DII'), [dd, mon, yy] = String(f?.date).split('-'), mm = MONTHS.indexOf(mon) / 3 + 1;
  if (!d || f.date !== d.date || !Number.isInteger(mm) || mm < 1 || !(dd > 0 && yy > 2000) || [f, d].some((x) => String(x.netValue).trim() === '' || !Number.isFinite(+x.netValue))) throw new Error('FII/DII format changed');
  return { day: `${yy}-${String(mm).padStart(2, '0')}-${dd.padStart(2, '0')}`, fii: +f.netValue, dii: +d.netValue };
}

export async function flows(fetcher = fetch, now = Date.now()) {
  if (saved && now - saved.checked < TTL) return { ...saved, stale: false };
  try {
    if (now < restUntil) throw new Error('NSE is resting');
    const r = await fetcher(URL, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', Accept: 'application/json', 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`NSE error ${r.status}`);
    const next = parse(await r.json());
    if (saved && next.day < saved.day) throw new Error('NSE sent an older day'); // one of its servers can lag behind
    saved = { ...next, checked: now };
    return { ...saved, stale: false };
  } catch (e) {
    if (now >= restUntil) restUntil = now + REST;
    if (saved) return { ...saved, stale: true };
    throw e;
  }
}
