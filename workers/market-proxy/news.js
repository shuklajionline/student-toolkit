// Newest headlines from public news feeds. Browsers cannot read these feeds directly, so this does.
// GET /news  ->  { at, down: [source], items: [{ t, title, link, src, kind, note }] }, newest first, last 24 hours, shared for 20 seconds.
// Only headlines and links are passed on; the story stays on the publisher's site.
const SOURCES = [
  ['CNBC', 'world', 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114'],
  ['CNBC', 'world', 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100727362'],
  ['MarketWatch', 'market', 'https://feeds.content.dowjones.io/public/rss/mw_bulletins'],
  ['WSJ', 'market', 'https://feeds.content.dowjones.io/public/rss/RSSMarketsMain'],
  ['FT', 'world', 'https://www.ft.com/rss/home'],
  ['BBC', 'world', 'https://feeds.bbci.co.uk/news/world/rss.xml'],
  ['BBC', 'world', 'https://feeds.bbci.co.uk/news/business/rss.xml'],
  ['Al Jazeera', 'world', 'https://www.aljazeera.com/xml/rss/all.xml'],
  ['OilPrice', 'market', 'https://oilprice.com/rss/main'],
  ['Investing.com', 'market', 'https://www.investing.com/rss/news_25.rss'],
  ['Federal Reserve', 'official', 'https://www.federalreserve.gov/feeds/press_all.xml'],
  ['Mint', 'market', 'https://www.livemint.com/rss/markets'],
  ['CNBC-TV18', 'market', 'https://www.cnbctv18.com/commonfeeds/v1/cne/rss/market.xml'],
  ['NDTV Profit', 'market', 'https://feeds.feedburner.com/ndtvprofit-latest'],
  ['Economic Times', 'market', 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms'],
  ['Business Standard', 'market', 'https://www.business-standard.com/rss/markets-106.rss'],
  ['BusinessLine', 'market', 'https://www.thehindubusinessline.com/markets/feeder/default.rss'],
  ['RBI', 'official', 'https://www.rbi.org.in/pressreleases_rss.xml'],
  ['NSE filing', 'filing', 'https://nsearchives.nseindia.com/content/RSS/Online_announcements.xml'],
  ['PR Newswire', 'company', 'https://www.prnewswire.com/rss/news-releases-list.rss'],
  ['GlobeNewswire', 'company', 'https://www.globenewswire.com/RssFeed/orgclass/1/feedTitle/GlobeNewswire%20-%20News%20about%20Public%20Companies'],
  ['Nasdaq halt', 'halt', 'https://www.nasdaqtrader.com/rss.aspx?feed=tradehalts', 60000],
];
const TTL = 20000, KEEP = 24 * 3600e3, HEAD = 48000; // read only the top of each feed, where the newest stories are
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—' };
const plain = (s) => s.replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1').replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => { if (e[0] !== '#') return NAMED[e] ?? m; const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m; }).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const get = (x, tag) => { const a = x.indexOf(`<${tag}`); if (a < 0) return ''; const b = x.indexOf('>', a) + 1, c = x.indexOf(`</${tag}>`, b); return c < 0 ? '' : plain(x.slice(b, c)); };

// India's exchange and central bank leave out the time zone; so does Nasdaq, which means New York time.
export function when(s, zone = '') {
  const m = s.match(/^(\d\d)-(\w{3})-(\d{4}) (\d\d:\d\d:\d\d)$/);
  if (m) return Date.parse(`${m[1]} ${m[2]} ${m[3]} ${m[4]} +0530`);
  if (/(GMT|UTC|Z|[+-]\d\d:?\d\d|E[SD]T)$/i.test(s)) return Date.parse(s);
  if (/IST$/.test(s)) return Date.parse(s.replace(/IST$/, '+0530'));
  return Date.parse(`${s} ${zone || '+0000'}`);
}
function newYork(date, time) {
  const [m, d, y] = date.split('/'), utc = Date.UTC(+y, m - 1, +d, ...time.split(/[:.]/).slice(0, 3).map(Number));
  const h = +new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23' }).format(utc);
  return utc + ((new Date(utc).getUTCHours() - h + 24) % 24) * 3600e3;
}

export function parse(xml, src, kind) {
  const out = [], entry = xml.includes('<entry') && !xml.includes('<item'), open = entry ? '<entry' : '<item', shut = entry ? '</entry>' : '</item>';
  for (let i = xml.indexOf(open + '>') < 0 ? xml.indexOf(open + ' ') : xml.indexOf(open + '>'); i >= 0 && out.length < 40;) {
    const e = xml.indexOf(shut, i); if (e < 0) break;
    const x = xml.slice(i, e); i = xml.indexOf(open, e);
    let title = get(x, 'title'), link = get(x, 'link') || x.match(/<link[^>]*href="([^"]+)"/)?.[1] || '', note = '', t;
    if (kind === 'halt') {
      const sym = get(x, 'ndaq:IssueSymbol'); t = newYork(get(x, 'ndaq:HaltDate'), get(x, 'ndaq:HaltTime'));
      title = `Trading paused in ${get(x, 'ndaq:IssueName') || sym}`; note = sym; link = 'https://www.nasdaqtrader.com/Trader.aspx?id=TradeHalts';
    } else {
      t = when(get(x, 'pubDate') || get(x, 'updated') || get(x, 'dc:date'), /^(RBI|NSE)/.test(src) ? '+0530' : '');
      if (src === 'NSE filing') { note = title; title = `${title}: ${get(x, 'description').split('|SUBJECT:').pop().trim()}`; link = link.replace('.nseindia.in/', '.nseindia.com/'); }
    }
    if (title && t > 0 && /^https?:\/\//.test(link)) out.push({ t, title: title.slice(0, 260), link, src, kind, ...(note && { note }) });
  }
  return out;
}

const store = new Map();
async function read([src, kind, url, ttl = TTL], fetcher) {
  const old = store.get(url);
  if (old && Date.now() - old.at < ttl - 1000) return old;
  const now = { at: Date.now(), items: old?.items || [], ok: false };
  try {
    const r = await fetcher(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; time-loom-reader)' }, signal: AbortSignal.timeout(9000) });
    if (!r.ok) throw new Error(r.status);
    now.items = parse(new TextDecoder().decode(new Uint8Array(await r.arrayBuffer()).subarray(0, HEAD)), src, kind); now.ok = true;
  } catch { /* keep the last headlines from this source */ }
  store.set(url, now);
  return now;
}

let shared = null;
export async function news(extra = [], fetcher = fetch) {
  if (shared && Date.now() - shared.at < TTL) return shared.body;
  const at = Date.now(), list = [...SOURCES, ...extra];
  const all = await Promise.all(list.map((s) => read(s, fetcher)));
  const now = Date.now(), seen = new Set(), items = [];
  for (const { items: part } of all) for (const x of part) if (now - x.t < KEEP && x.t < now + 300e3 && !seen.has(x.link + x.title)) { seen.add(x.link + x.title); items.push(x); }
  const body = JSON.stringify({ at: now, sources: list.length, down: [...new Set(list.filter((_, i) => !all[i].ok).map((s) => s[0]))], items: items.sort((a, b) => b.t - a.t).slice(0, 300) });
  // Only finished answers are shared: Cloudflare does not let one visitor's request wait on another's.
  shared = { at, body };
  return body;
}
