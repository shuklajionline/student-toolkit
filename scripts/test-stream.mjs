// Checks reading of the price streams: node scripts/test-stream.mjs
import assert from 'node:assert/strict';
globalThis.location ||= { hostname: 'localhost' };
const { decode } = await import('../stock-scanner/stream.js'), { decodeFeed } = await import('./upstox.mjs'), { Feed, MARKETS } = await import('../stock-scanner/feed.js');
const vi = (n) => { const o = []; n = BigInt(n); do { let b = Number(n & 127n); n >>= 7n; if (n) b |= 128; o.push(b); } while (n); return o; }, len = (f, b) => [(f << 3) | 2, ...vi(b.length), ...b], text = (f, s) => len(f, [...Buffer.from(s)]);
const f32 = Buffer.alloc(4); f32.writeFloatLE(25401.5); const ms = 1798602600000;
const d = decode(Uint8Array.from([...text(1, '^NSEI'), (2 << 3) | 5, ...f32, 3 << 3, ...vi(BigInt(ms) * 2n), 7 << 3, 1]));
assert.deepEqual([d[1], d[2], d[3], d[7]], ['^NSEI', 25401.5, ms, 1]); assert.throws(() => decode(Uint8Array.from([8, 128])));
const f64 = Buffer.alloc(8); f64.writeDoubleLE(25400.25); const ltpc = [(1 << 3) | 1, ...f64, 2 << 3, ...vi(ms)];
const msg = (part) => Buffer.from(len(2, [...text(1, 'NSE_INDEX|Nifty 50'), ...len(2, len(2, len(part, len(1, ltpc))))]));
for (const part of [1, 2]) assert.deepEqual(decodeFeed(msg(part)), [{ key: 'NSE_INDEX|Nifty 50', price: 25400.25, time: ms, volume: 0 }]); // stock and index layouts
// A slower answer must not undo newer streamed prices.
const t = Date.parse('2026-12-30T09:15:00+05:30') / 1000, yahoo = (closes, now) => ({ chart: { result: [{ timestamp: closes.map((_, i) => t + i * 300), indicators: { quote: [{ open: closes, high: closes, low: closes, close: closes, volume: closes.map(() => 5) }] }, meta: { regularMarketPrice: closes.at(-1), previousClose: 90, regularMarketTime: now, gmtoffset: 19800 } }] } });
const f = new Feed(MARKETS.in); let answer; globalThis.fetch = async () => ({ ok: true, json: async () => ({ batches: 1, failed: [], stocks: { A: answer } }) });
answer = yahoo([100, 101], t + 310); await f.batch(0, '5d'); f.t0 = t; f.latest = t + 310; f.tick('A', 104, (t + 620) * 1000);
answer = yahoo([100, 102], t + 500); await f.batch(0, '1d');
assert.equal(f.raw.A.price, 104); assert.equal(f.raw.A.time, t + 620); assert.deepEqual(f.raw.A.bars.map((b) => b.c), [100, 101, 104]);
answer = yahoo([100, 102, 105], t + 700); await f.batch(0, '1d'); assert.equal(f.raw.A.price, 105); assert.deepEqual(f.raw.A.bars.map((b) => b.c), [100, 102, 105]);
console.log('all stream checks passed');
