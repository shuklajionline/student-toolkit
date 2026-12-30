// Updates the scanner's once-a-day data. Run after about 7 pm IST: node scripts/build-market.js
// Writes stock-scanner/base.json (sector, open interest and delivery per F&O stock, plus FII and DII activity) and the price proxy's stock list.
// Live prices do not come from here: see workers/market-proxy.
const fs = require('fs');
const path = require('path');
const { openInterest, positions, delivery, cashFlows } = require('./nse-fo.js');
// The last 20 days of FII and DII figures this job has seen, newest first.
const history = (before, cash) => [...new Map([...(before.flows || []), before.cash, cash].filter(Boolean).map((x) => [x.day, x])).values()].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 20);

const SECTORS = {
  Bank: 'AUBANK AXISBANK BANDHANBNK BANKBARODA BANKINDIA CANBK CUB FEDERALBNK HDFCBANK ICICIBANK IDFCFIRSTB INDIANB INDUSINDBK KARURVYSYA KOTAKBANK MAHABANK PNB RBLBANK SBIN UJJIVANSFB UNIONBANK YESBANK',
  'Finance and markets': '360ONE ABCAPITAL ANANDRATHI ANGELONE BAJAJFINSV BAJFINANCE BSE CAMS CDSL CHOLAFIN HDFCAMC IRFC JIOFIN KFINTECH LICHSGFIN LTF MANAPPURAM MCX MOTILALOFS MUTHOOTFIN NAM-INDIA PAYTM PFC PNBHOUSING POLICYBZR RECLTD SBICARD SHRIRAMFIN',
  Insurance: 'HDFCLIFE ICICIGI ICICILIFE LICI MFSL SBILIFE',
  IT: 'COFORGE HCLTECH INFY KPITTECH LTM MPHASIS OFSS PERSISTENT SAGILITY TATAELXSI TCS TECHM WIPRO',
  Auto: 'ASHOKLEY ATHERENERG BAJAJ-AUTO BHARATFORG BOSCHLTD EICHERMOT FORCEMOT HEROMOTOCO HYUNDAI M&M MARUTI MOTHERSON SONACOMS TIINDIA TMPV TVSMOTOR UNOMINDA',
  'Pharma and health': 'ACUTAAS ALKEM APOLLOHOSP AUROPHARMA BIOCON CIPLA DIVISLAB DRREDDY FORTIS GLENMARK LAURUSLABS LUPIN MANKIND MAXHEALTH SUNPHARMA TORNTPHARM ZYDUSLIFE',
  FMCG: 'BRITANNIA COLPAL DABUR GODFRYPHLP GODREJCP HINDUNILVR ITC MARICO NESTLEIND PATANJALI RADICO TATACONSUM UNITDSPR VBL',
  'Metals and mining': 'ADANIENT APLAPOLLO COALINDIA HINDALCO HINDZINC JINDALSTEL JSWSTEEL NATIONALUM NMDC SAIL TATASTEEL VEDL',
  'Oil and gas': 'BPCL GAIL HINDPETRO IOC OIL ONGC PETRONET RELIANCE',
  Power: 'ADANIENSOL ADANIGREEN ADANIPOWER INOXWIND JSWENERGY NHPC NTPC POWERGRID PREMIERENE SUZLON TATAPOWER WAAREEENER',
  'Capital goods': 'ABB APARINDS BHEL CGPOWER CUMMINSIND ENRIN GVT&D KEI LT NBCC POLYCAB POWERINDIA RVNL SIEMENS',
  Defence: 'BDL BEL COCHINSHIP DATAPATTNS HAL MAZDOCK SOLARINDS',
  'Cement and paints': 'AMBUJACEM ASIANPAINT GRASIM SHREECEM ULTRACEMCO',
  Chemicals: 'COROMANDEL NAVINFLUOR PIDILITIND PIIND SRF UPL',
  Realty: 'DLF GODREJPROP LODHA OBEROIRLTY PHOENIXLTD PRESTIGE',
  'Consumer goods': 'AMBER ASTRAL BLUESTARCO CROMPTON DIXON HAVELLS KALYANKJIL KAYNES PAGEIND PGEL SUPREMEIND SYRMA TITAN VOLTAS',
  'Retail and internet': 'DMART ETERNAL JUBLFOOD NAUKRI NYKAA SWIGGY TRENT VMM',
  'Travel and logistics': 'ADANIPORTS CONCOR DELHIVERY GMRAIRPORT INDHOTEL INDIGO',
  Telecom: 'BHARTIARTL IDEA INDUSTOWER',
};
const sectorOf = {};
for (const [k, v] of Object.entries(SECTORS)) for (const s of v.split(' ')) sectorOf[s] = k;


const root = path.join(__dirname, '..');
const BASE = path.join(root, 'stock-scanner', 'base.json');

async function main() {
  let before = {};
  try { before = JSON.parse(fs.readFileSync(BASE, 'utf8')); } catch { /* first run */ }
  let day, fo;
  for (let back = 0; back < 10 && !fo; back++) {
    day = new Date(Date.now() + 19800e3 - back * 86400e3).toISOString().slice(0, 10);
    fo = await openInterest(day);
  }
  if (!fo) throw new Error('NSE has no open interest file for the last 10 days');
  const symbols = Object.keys(fo.stocks).sort();
  if (symbols.length < 150) throw new Error(`only ${symbols.length} stocks in the NSE file; keeping the old data`);
  // Up to five recent sessions, newest first.
  const recent = [];
  for (let back = 0; back < 12 && recent.length < 5; back++) {
    const d = new Date(Date.parse(day) - back * 86400e3).toISOString().slice(0, 10);
    const p = await positions(d);
    if (p) recent.push({ day: d, ...p, delivery: await delivery(d) });
  }
  // NSE publishes its files at different times. Wait for all of them, so a half-finished day never replaces a full one.
  if (recent[0]?.day !== day || !recent[0].delivery) {
    if (before.oiDay && Date.now() - Date.parse(before.oiDay) > 6 * 86400e3) throw new Error(`data is stuck at ${before.oiDay}: NSE's files for ${day} are incomplete`);
    return console.log(`NSE has not published everything for ${day} yet; keeping ${before.oiDay || 'nothing'}`);
  }
  const now = recent[0].delivery, past = recent.slice(1).map((r) => r.delivery).filter(Boolean);
  let cash = before.cash || null;
  try { const next = await cashFlows(); if (!cash || next.day >= cash.day) cash = next; } catch (e) { console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : ''}FII/DII cash not updated, keeping ${cash?.day || 'nothing'}: ${e.message}`); }
  const stocks = {};
  for (const s of symbols) {
    const { oi, change, lot } = fo.stocks[s];
    const usual = past.map((p) => p[s]).filter(Boolean);
    const avg = usual.length ? Math.round((usual.reduce((a, b) => a + b, 0) / usual.length) * 10) / 10 : null;
    stocks[s] = [sectorOf[s] || 'Other', oi - change > 0 ? Math.round((change / (oi - change)) * 1e4) / 100 : null, now[s] ?? null, avg, lot || null];
  }
  fs.writeFileSync(BASE, JSON.stringify({ oiDay: day, expiry: fo.expiry, expiries: fo.dates, nifty: fo.nifty, cash, flows: history(before, cash), positions: recent.map(({ day: d, FII, DII }) => ({ day: d, FII, DII })), stocks }));
  fs.writeFileSync(path.join(root, 'workers', 'market-proxy', 'symbols.js'),
    `// Generated by scripts/build-market.js\nexport default ${JSON.stringify(symbols)};\n`);
  console.log(`${day}: ${symbols.length} stocks${fo.expiry ? ' (expiry day)' : ''}`);
  const other = symbols.filter((s) => !sectorOf[s]);
  if (other.length) console.log('No sector set for:', other.join(' '));
}

main().catch((e) => { console.error(e.message); process.exit(1); });
