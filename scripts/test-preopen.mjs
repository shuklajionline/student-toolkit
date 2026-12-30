// Checks that prices in India's pre-open session (9:00 to 9:15) are read correctly: node scripts/test-preopen.mjs
import assert from 'node:assert/strict';
globalThis.location ||= { hostname: 'localhost' };
const { Feed, MARKETS, readYahoo } = await import('../stock-scanner/feed.js'), { lastClose } = await import('../workers/market-proxy/worker.js');
const ist = (s) => Date.parse(`${s}+05:30`) / 1000, bar = (n) => ({ open: Array(n).fill(100), high: Array(n).fill(102), low: Array(n).fill(99), close: Array(n).fill(101), volume: Array(n).fill(10) });
const open = ist('2026-12-30T09:15:00'), chart = (times, now, price) => ({ chart: { result: [{ timestamp: times, indicators: { quote: [bar(times.length)] }, meta: { regularMarketPrice: price, previousClose: 95, regularMarketTime: now, gmtoffset: 19800, currentTradingPeriod: { regular: { start: open } } } }] } });
const day = (d) => Array.from({ length: 75 }, (_, i) => ist(`${d}T09:15:00`) + i * 300), old = [...day('2026-12-28'), ...day('2026-12-29')];
const early = readYahoo(chart(old, ist('2026-12-30T09:09:57'), 110), 'A'), live = readYahoo(chart([...old, open], open + 60, 110), 'A');
assert.equal(early.price, 101); assert.equal(early.time, old.at(-1)); assert.equal(live.price, 110); assert.equal(live.time, open + 60);
const f = new Feed(MARKETS.in); f.base = { oiDay: '2026-12-29', stocks: { A: ['Bank', 1, null, null] } }; f.raw = { A: early }; f.index();
assert.equal(f.day, '2026-12-29'); assert.ok(Number.isFinite(f.t0)); assert.equal(f.items.length, 1);
const daily = (times, closes, now) => { const x = chart(times, now, 110).chart.result[0]; x.indicators.quote[0].close = closes; return x; }, d28 = ist('2026-12-28T09:15:00'), d29 = ist('2026-12-29T09:15:00'), pre = ist('2026-12-30T09:09:00');
assert.equal(lastClose(daily([d28, d29, pre], [97, 98, 110], pre)), 98); // yesterday's close, not the day before
assert.equal(lastClose(daily([d28, d29], [97, 98], pre)), 98); assert.equal(lastClose(daily([d28, d29], [97, 98], d29 + 600)), 97);
assert.equal(lastClose(daily([d28, d29], [97, null], pre)), 0); assert.equal(lastClose(daily([d28, d29], [97, null], open + 60)), 95);
console.log('all pre-open checks passed');
