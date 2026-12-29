// Works out which stocks a headline names, and which ones its subject usually moves. Fixed word lists, no guessing about direction.

// Everyday names that differ from the registered company name.
const ALSO = {
  RELIANCE: 'Reliance|RIL', SBIN: 'State Bank of India|SBI', LT: 'Larsen & Toubro|Larsen|L&T', 'M&M': 'Mahindra & Mahindra|M&M', TCS: 'TCS|Tata Consultancy', INFY: 'Infosys', HINDUNILVR: 'Hindustan Unilever|HUL', MARUTI: 'Maruti', BHARTIARTL: 'Airtel', INDIGO: 'IndiGo|InterGlobe Aviation', ETERNAL: 'Zomato|Blinkit|Eternal Ltd', PAYTM: 'Paytm|One97', NYKAA: 'Nykaa', POLICYBZR: 'Policybazaar|PB Fintech', NAUKRI: 'Info Edge|Naukri', DMART: 'DMart|Avenue Supermarts', HAL: 'Hindustan Aeronautics|HAL', BEL: 'Bharat Electronics|BEL', BDL: 'Bharat Dynamics', MAZDOCK: 'Mazagon Dock', COCHINSHIP: 'Cochin Shipyard', IOC: 'Indian Oil|IOC|IOCL', BPCL: 'Bharat Petroleum|BPCL', HINDPETRO: 'Hindustan Petroleum|HPCL', ONGC: 'ONGC', OIL: 'Oil India', LICI: 'LIC|Life Insurance Corporation', VEDL: 'Vedanta', IDEA: 'Vodafone Idea|Vi', TMPV: 'Tata Motors|JLR|Jaguar Land Rover', SUNPHARMA: 'Sun Pharma', DRREDDY: "Dr Reddy's|Dr. Reddy's|Dr Reddy’s", CIPLA: 'Cipla', DIVISLAB: "Divi's|Divi’s", ADANIENT: 'Adani Enterprises|Adani Group', ADANIPORTS: 'Adani Ports', TRENT: 'Trent Ltd|Trent shares', GAIL: 'GAIL', RECLTD: 'REC Ltd|REC Limited', BSE: 'BSE Ltd|BSE shares', MCX: 'MCX shares|MCX Ltd', CAMS: 'CAMS', CDSL: 'CDSL', CONCOR: 'Container Corporation|CONCOR', VBL: 'Varun Beverages', GRASIM: 'Grasim', ULTRACEMCO: 'UltraTech', JIOFIN: 'Jio Financial', LTM: 'LTIMindtree|LTM Ltd', AMBER: 'Amber Enterprises', ASTRAL: 'Astral Ltd|Astral shares', PAGEIND: 'Page Industries', MOTHERSON: 'Motherson', SONACOMS: 'Sona BLW', KOTAKBANK: 'Kotak Mahindra Bank|Kotak Bank', MOTILALOFS: 'Motilal Oswal Financial', ANGELONE: 'Angel One shares|Angel One Ltd', OFSS: 'Oracle Financial Services', COLPAL: 'Colgate-Palmolive India', SIEMENS: 'Siemens Ltd', ABB: 'ABB India', HYUNDAI: 'Hyundai Motor India', TITAN: 'Titan Company|Titan shares',
  NVDA: 'Nvidia|NVIDIA', GOOGL: 'Google|Alphabet|YouTube', META: 'Meta|Facebook|Instagram|WhatsApp', AMZN: 'Amazon|AWS', AAPL: 'Apple', MSFT: 'Microsoft', TSLA: 'Tesla', TSM: 'TSMC|Taiwan Semiconductor', AMD: 'AMD|Advanced Micro Devices', MU: 'Micron', QCOM: 'Qualcomm', ARM: 'Arm Holdings', ON: 'onsemi|ON Semiconductor', IBM: 'IBM', ACN: 'Accenture', JPM: 'JPMorgan', BAC: 'Bank of America|BofA', GS: 'Goldman Sachs', MS: 'Morgan Stanley', C: 'Citigroup', WFC: 'Wells Fargo', 'BRK-B': 'Berkshire Hathaway', T: 'AT&T', VZ: 'Verizon', TMUS: 'T-Mobile', DIS: 'Disney', CMCSA: 'Comcast', WMT: 'Walmart', TGT: 'Target Corp|Target shares|Target stock', HD: 'Home Depot', LOW: "Lowe's|Lowe’s", MCD: "McDonald's|McDonald’s", CMG: 'Chipotle', KO: 'Coca-Cola', PEP: 'PepsiCo|Pepsi', PG: 'Procter & Gamble|P&G', JNJ: 'Johnson & Johnson|J&J', LLY: 'Eli Lilly|Lilly', MRK: 'Merck', PFE: 'Pfizer', UNH: 'UnitedHealth', V: 'Visa Inc|Visa shares|Visa stock', MA: 'Mastercard', AXP: 'American Express', COF: 'Capital One', SCHW: 'Charles Schwab|Schwab', XOM: 'Exxon|ExxonMobil', CVX: 'Chevron', COP: 'ConocoPhillips', SLB: 'SLB|Schlumberger', OXY: 'Occidental', F: 'Ford', GM: 'General Motors|GM', BA: 'Boeing', RTX: 'RTX|Raytheon', LMT: 'Lockheed', NOC: 'Northrop', GD: 'General Dynamics', LHX: 'L3Harris', GE: 'GE Aerospace', GEV: 'GE Vernova', MMM: '3M', DE: 'Deere', CAT: 'Caterpillar', HON: 'Honeywell', DOW: 'Dow Inc', ALL: 'Allstate', PGR: 'Progressive Corp', TRV: 'Travelers Companies', SO: 'Southern Company', D: 'Dominion Energy', WM: 'Waste Management', O: 'Realty Income', NET: 'Cloudflare', NOW: 'ServiceNow', TEAM: 'Atlassian', DAL: 'Delta Air Lines|Delta Airlines', UAL: 'United Airlines', CCL: 'Carnival Corp|Carnival Cruise', MAR: 'Marriott', HLT: 'Hilton Worldwide|Hilton', UPS: 'UPS', FDX: 'FedEx', HPQ: 'HP Inc', HPE: 'Hewlett Packard Enterprise|HPE', ICE: 'Intercontinental Exchange', CME: 'CME Group', CB: 'Chubb', CI: 'Cigna', CVS: 'CVS', WELL: 'Welltower', SPG: 'Simon Property', APO: 'Apollo Global', BX: 'Blackstone', KKR: 'KKR', NKE: 'Nike', STZ: 'Constellation Brands', CEG: 'Constellation Energy', PM: 'Philip Morris', EL: 'Estee Lauder', BLK: 'BlackRock', HOOD: 'Robinhood', COIN: 'Coinbase', SMCI: 'Super Micro|Supermicro',
};
// These also appear in the news as commentators, so they need a word showing the story is about them.
const VOICES = new Set('MOTILALOFS GS MS JPM C BAC WFC BLK SPGI MCO ANGELONE'.split(' '));
const ABOUT = "(?:['’]s)? (?:shares|stock|earnings|profit|results|Q[1-4]|CEO|to acquire|to buy|to cut|layoffs|fined|sued|revenue|posts|reports)\\b";
const NOT = ['Reserve Bank of India', 'Central Bank of India', 'SBI Securities', 'ICICI Securities', 'HDFC Securities', 'Kotak Securities', 'Kotak Institutional', 'Axis Securities', 'Reliance Securities', 'Google News', 'Dow Jones'];
const tidy = (n) => { let s = n.replace(/^The /, ''), old; do { old = s; s = s.replace(/[ ,]+(Limited|Ltd\.?|Inc\.?|Incorporated|Corporation|Corp\.?|Company|Co\.?|plc|N\.V\.|S\.A\.|Holdings?|Group|&|\(India\))$/i, ''); } while (s !== old); return s; };
const safe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Subjects that move groups of stocks. Reasons say what the link is, not which way prices will go.
const THEMES = [
  ['Oil', /\b(crude|oil (price|futures|supply|tanker|field|export|output|slump|jump|rise|fall|surge|climb)s?|brent|WTI|OPEC\+?|Hormuz|petroleum reserve|refiner(y|ies)|pipeline (attack|leak|shut))/i, 'Oil prices change what producers earn and what refiners, airlines and paint makers pay.', 'ONGC OIL RELIANCE BPCL IOC HINDPETRO INDIGO ASIANPAINT', 'XOM CVX COP OXY SLB DAL UAL'],
  ['Conflict', /\b(missiles?|air ?strikes?|drone (attack|strike)s?|invasion|invades?|troops|cease-?fire|war\b|warships?|nuclear (test|weapon)s?|military (strike|action|operation)|naval blockade|(strikes?|attacks?) (on|against|in) (Cuba|Iran|Israel|Ukraine|Russia|Yemen|Gaza|Taiwan|India|Pakistan|China|Syria|Lebanon)|(US|Israel|Russia|Iran|China|India|Pakistan) (has |have )?(struck|strikes|attacks|bombs|invades)|Houthis?|NATO)/i, 'Conflict can shift defence orders, oil supply and demand for safe assets.', 'HAL BEL BDL MAZDOCK SOLARINDS ONGC INDIGO', 'LMT RTX NOC GD LHX XOM NEM'],
  ['Tariffs and trade', /\b(tariffs?|trade (war|deal|talks|pact|agreement)|import dut(y|ies)|export (ban|curb|control)s?|anti-dumping|sanctions?)\b/i, 'Trade rules change costs and sales for exporters, metals and chip makers.', 'BHARATFORG SUNPHARMA DRREDDY TATASTEEL JSWSTEEL INFY PIIND', 'AAPL NVDA TSM F GM NKE CAT NUE'],
  ['US interest rates', /\b(Fed\b|FOMC|Federal Reserve|Powell|Treasury yields?|rate (cut|hike)s?|US (inflation|jobs|payrolls)|(core )?(CPI|PCE)\b|nonfarm payrolls)/, 'US rates affect banks, growth stocks, the rupee and foreign flows into India.', 'HDFCBANK ICICIBANK INFY TCS HCLTECH', 'JPM BAC GS NVDA MSFT PLD O'],
  ['RBI and Indian rates', /\b(RBI|Reserve Bank of India|repo rate|MPC|variable rate repo|CRR)\b/, 'RBI decisions affect bank margins and loan demand for homes and vehicles.', 'HDFCBANK SBIN ICICIBANK BAJFINANCE LICHSGFIN DLF MARUTI', ''],
  ['Chips and AI', /\b(semiconductors?|chip ?(maker|making|export|stock|ban|curb|demand|shortage)s?|AI (chip|data cent(er|re)|spending|capex|infrastructure)s?|data cent(er|re)s?|OpenAI|Anthropic|memory prices)\b/i, 'Chip supply and AI spending drive chip makers, server makers and data centre power demand.', 'KAYNES TATAELXSI HCLTECH POWERINDIA', 'NVDA AMD AVGO TSM MU SMCI DELL VST'],
  ['Gold and silver', /\b(gold|silver|bullion) (price|futures|rate|slip|fall|rise|jump|hit|climb|surge|steady|gain|drop|miner|retreat|rall)\w*|\bbullion\b/i, 'Gold prices affect jewellers, gold lenders and miners.', 'TITAN KALYANKJIL MUTHOOTFIN MANAPPURAM HINDZINC', 'NEM FCX'],
  ['Metals', /\b(copper|alumini?um|steel|iron ore|zinc|nickel) (price|output|demand|tariff|import|export|dut|futures|stock|maker)\w*/i, 'Metal prices and duties move steel, copper and aluminium companies.', 'TATASTEEL JSWSTEEL HINDALCO VEDL SAIL NATIONALUM', 'FCX NUE'],
  ['Rupee and dollar', /\b(rupee|dollar (index|hits?|reaches|rises?|falls?|slips?|gains?|climbs?|surges?|strengthens|weakens))\b/i, 'A weaker rupee helps exporters such as IT and pharma, and raises import costs.', 'INFY TCS WIPRO SUNPHARMA IOC INDIGO', ''],
  ['Foreign money in India', /\b(FIIs?|FPIs?|DIIs?|foreign (portfolio )?investors?)\b/, 'Large funds buying or selling moves the biggest Indian stocks first.', 'HDFCBANK RELIANCE ICICIBANK INFY BHARTIARTL', ''],
  ['Drugs and health policy', /\b(USFDA|US FDA|FDA (approv|reject|clear|grant|warn|panel)\w*|drug (pric|approv|tariff|trial)\w*|Medicare|vaccines?|outbreak|pandemic)\b/i, 'Regulators and drug prices move pharma and health insurers.', 'SUNPHARMA DRREDDY CIPLA LUPIN AUROPHARMA', 'LLY PFE MRK MRNA UNH'],
  ['Crypto', /\b(bitcoin|crypto\w*|ethereum|stablecoins?)\b/i, 'Crypto prices drive trading income at exchanges and brokers.', '', 'COIN HOOD PYPL'],
  ['Electric vehicles', /\b(EVs?|electric (vehicle|car|scooter)s?|EV battery|lithium)\b/, 'EV demand and policy move car and battery makers.', 'TMPV M&M ATHERENERG TVSMOTOR', 'TSLA RIVN GM F'],
  ['Indian budget and tax', /\b(Union Budget|GST (council|rate|cut|hike)\w*|SEBI|Sebi|capital gains tax|STT)\b/, 'Tax and market rules affect brokers, exchanges and spending.', 'BSE ANGELONE MCX CDSL ITC MARUTI', ''],
  ['Weather and disasters', /\b(hurricane|cyclone|earthquake|monsoon|El Ni[nñ]o|wildfires?|major flood\w*)\b/i, 'Weather can hit crops, power demand and insurers.', 'COROMANDEL UPL PIIND DABUR ICICIGI', 'TRV ALL CB DE'],
  ['Whole market', /\b(Sensex|Nifty|Wall Street|Dow\b|S&P 500|Nasdaq|GDP|recession|inflation|stocks? (slip|fall|rise|jump|slump|surge|falter|tumble|rally|rallies|plunge|drop|gain|climb|sink|bounce)s?|(Treasury|10-year|bond) yields?)/i, 'This is about the market as a whole, not one stock.', '', ''],
];
const DULL = /\b(law offices?|class action|shareholder (alert|rights)|investor (alert|deadline)|reminds investors|stocks? to (buy|watch|sell)|target (price|of rs)|trading guide|horoscope|podcast|how to |should you|here['’]s how much|best .{0,20} (deals|cards)|imposes monetary penalty|trade setup for|rate forecast)\b|Law Firm|\bLLP\b|Stock Drop Mean/i;

// companies: [{ s, name, m }] with m 'in' or 'us'.
export function reader(companies) {
  const known = new Map(companies.map((c) => [`${c.m}:${c.s}`, c])), words = [];
  for (const c of companies) {
    const base = tidy(c.name), list = new Set((ALSO[c.s] || '').split('|').filter(Boolean));
    if (!ALSO[c.s] && (base.includes(' ') || base.length > 5)) list.add(base);
    if (base.split(' ').length > 1) list.add(base);
    for (const w of list) words.push([w, c]);
  }
  for (const w of NOT) words.push([w, null]);
  words.sort((a, b) => b[0].length - a[0].length);
  const tests = words.map(([w, c]) => [new RegExp(`(?<![\\w&-])${safe(w)}${c && VOICES.has(c.s) ? ABOUT : '(?![\\w&])'}`, 'g'), c]);
  // Returns null for a headline with no link to the market.
  return (x) => {
    if (DULL.test(x.title)) return null;
    let left = x.title; const named = [];
    for (const [re, c] of tests) if (re.test(left)) { re.lastIndex = 0; left = left.replace(re, ' · '); if (c && !named.includes(c)) named.push(c); }
    if (x.kind === 'halt') { const c = known.get(`us:${x.note}`); return c ? { named: [c], theme: null, linked: [] } : null; }
    if (x.kind === 'filing') return named.length ? { named: named.slice(0, 2), theme: null, linked: [] } : null;
    const hit = x.kind === 'company' ? null : THEMES.find((t) => t[1].test(x.title));
    if (!named.length && !hit) return x.kind === 'official' ? { named, theme: null, linked: [] } : null;
    const linked = hit ? [...hit[3].split(' ').map((s) => known.get(`in:${s}`)), ...hit[4].split(' ').map((s) => known.get(`us:${s}`))].filter((c) => c && !named.includes(c)) : [];
    return { named: named.slice(0, 6), theme: hit ? { name: hit[0], why: hit[2] } : null, linked };
  };
}

// The same story from several publishers becomes one entry, kept at its first time.
const key = (t) => new Set(t.toLowerCase().replace(/['’]s\b/g, '').match(/[a-z0-9]{4,}/g)?.map((w) => w.slice(0, 6)) || []);
export function merge(items) {
  const out = [];
  for (const x of [...items].sort((a, b) => a.t - b.t)) {
    const k = key(x.title);
    const same = k.size > 3 && out.find((o) => x.t - o.t < 6 * 3600e3 && [...k].filter((w) => o.k.has(w)).length / Math.min(k.size, o.k.size) >= 0.6);
    if (same) { if (same.src !== x.src && !same.also.includes(x.src)) same.also.push(x.src); } else out.push({ ...x, k, also: [] });
  }
  return out.reverse();
}
