// Reads NSE's daily F&O bhavcopy (in memory) and totals stock-futures open interest per symbol.
const zlib = require('zlib');

function unzipFirst(buf) {
  let e = buf.length - 22;
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a zip file');
  const cd = buf.readUInt32LE(e + 16);
  const size = buf.readUInt32LE(cd + 20);
  const local = buf.readUInt32LE(cd + 42);
  const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
  const body = buf.subarray(start, start + size);
  return (buf.readUInt16LE(cd + 10) === 8 ? zlib.inflateRawSync(body) : body).toString('utf8');
}

// day is YYYY-MM-DD. expiry is true on contract expiry day, when open interest falls as contracts end.
// Returns null when NSE has no file for that day.
async function openInterest(day) {
  const url = `https://nsearchives.nseindia.com/content/fo/BhavCopy_NSE_FO_0_0_0_${day.replace(/-/g, '')}_F_0000.csv.zip`;
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(60000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`NSE bhavcopy ${day}: HTTP ${r.status}`);
  const [head, ...rows] = unzipFirst(Buffer.from(await r.arrayBuffer())).trim().split(/\r?\n/).map((l) => l.split(','));
  const col = (n) => { const i = head.indexOf(n); if (i < 0) throw new Error(`bhavcopy column missing: ${n}`); return i; };
  const type = col('FinInstrmTp'), sym = col('TckrSymb'), oi = col('OpnIntrst'), ch = col('ChngInOpnIntrst'), exp = col('XpryDt'), lot = col('NewBrdLotQty');
  const stocks = {}, dates = new Set(), nifty = new Set();
  let expiry = false;
  for (const x of rows) {
    if (x[type] === 'IDO' && x[sym] === 'NIFTY' && x[exp] > day && Date.parse(x[exp]) - Date.parse(day) < 62 * 86400e3) nifty.add(x[exp]);
    if (x[type] !== 'STF') continue;
    const o = (stocks[x[sym]] ||= { oi: 0, change: 0 });
    o.oi += +x[oi]; o.change += +x[ch];
    if (x[exp] === day) expiry = true;
    else { dates.add(x[exp]); o.lot = +x[lot]; }
  }
  return { stocks, expiry, dates: [...dates].sort(), nifty: [...nifty].sort() };
}


async function text(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0', Accept: '*/*' }, signal: AbortSignal.timeout(60000) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
}
const ddmmyyyy = (day) => day.split('-').reverse().join('');
const table = (csv) => csv.trim().split(/\r?\n/).map((l) => l.split(',').map((x) => x.trim()));

// Futures contracts held by FII and DII at the close: { FII: { indexLong, indexShort, stockLong, stockShort }, DII: ... }
async function positions(day) {
  const csv = await text(`https://nsearchives.nseindia.com/content/nsccl/fao_participant_oi_${ddmmyyyy(day)}.csv`);
  if (!csv) return null;
  const rows = table(csv), head = rows.find((r) => r[0] === 'Client Type');
  const get = (r, n) => { const i = head.indexOf(n); if (i < 0) throw new Error(`participant column missing: ${n}`); return +r[i]; };
  const out = {};
  for (const r of rows) if (r[0] === 'FII' || r[0] === 'DII') {
    out[r[0]] = { indexLong: get(r, 'Future Index Long'), indexShort: get(r, 'Future Index Short'), stockLong: get(r, 'Future Stock Long'), stockShort: get(r, 'Future Stock Short') };
  }
  if (!out.FII || !out.DII) throw new Error('FII or DII row missing');
  return out;
}

// Share of traded volume taken as delivery, in percent, per symbol.
async function delivery(day) {
  const csv = await text(`https://nsearchives.nseindia.com/products/content/sec_bhavdata_full_${ddmmyyyy(day)}.csv`);
  if (!csv) return null;
  const [head, ...rows] = table(csv), s = head.indexOf('SYMBOL'), e = head.indexOf('SERIES'), p = head.indexOf('DELIV_PER');
  if (s < 0 || e < 0 || p < 0) throw new Error('delivery columns changed');
  return Object.fromEntries(rows.filter((r) => r[e] === 'EQ' && +r[p] > 0).map((r) => [r[s], +r[p]]));
}

// Provisional net cash buying in crore rupees for the latest published day.
async function cashFlows() {
  const d = JSON.parse(await text('https://www.nseindia.com/api/fiidiiTradeReact'));
  const pick = (k) => { const x = d.find((r) => r.category.startsWith(k)); if (!x || !Number.isFinite(+x.netValue)) throw new Error('FII/DII format changed'); return x; };
  const f = pick('FII'), i = pick('DII');
  const [dd, mon, yy] = f.date.split('-');
  const mm = String('JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(mon) / 3 + 1).padStart(2, '0');
  return { day: `${yy}-${mm}-${dd}`, fii: +f.netValue, dii: +i.netValue };
}

module.exports = { unzipFirst, openInterest, positions, delivery, cashFlows };
