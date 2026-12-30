// Checks patterns, technicals and the online option prices: node scripts/test-technicals.mjs
import assert from 'node:assert/strict';
globalThis.location ||= { hostname: 'localhost' };
const { patterns, readings, verdict, group, rsi, ema, supertrend, record } = await import('../stock-scanner/technicals.js'), { fromNse, moved, black, impliedVol } = await import('../stock-scanner/chain.js'), { split, latest, past } = await import('../stock-scanner/techpanel.js'), { address, chain } = await import('../workers/market-proxy/options.js');
const T = 1798602300, mk = (closes, w = 1) => closes.map((c, i) => { const o = i ? closes[i - 1] : c; return { t: T + i * 300, o, c, h: Math.max(o, c) + w, l: Math.min(o, c) - w }; });
const fall = Array.from({ length: 40 }, (_, i) => 200 - i * 1.5), has = (b, k, d) => patterns(b, 300).some((x) => x.i === b.length - 1 && x.k === k && x.d === d), put = (b, ...x) => [...b, ...x.map((q, i) => ({ t: b.at(-1).t + (i + 1) * 300, o: q[0], h: q[1], l: q[2], c: q[3] }))];
const flip = (b) => b.map((x) => ({ t: x.t, o: 400 - x.o, h: 400 - x.l, l: 400 - x.h, c: 400 - x.c })), base = mk(fall), z = base.at(-1).c;
for (const [k, b] of Object.entries({
  engulf: put(base, [z, z + 0.3, z - 2.3, z - 2], [z - 2.1, z + 2.5, z - 2.4, z + 2]),
  turn: put(base, [z, z + 0.2, z - 4.2, z - 4], [z - 4, z - 3.6, z - 4.6, z - 4.2], [z - 4.2, z, z - 4.4, z - 0.3]),
  three: put(base, [z, z + 2.7, z - 0.2, z + 2.5], [z + 2.5, z + 5.2, z + 2.3, z + 5], [z + 5, z + 7.7, z + 4.8, z + 7.5]),
})) { assert.ok(has(b, k, 1), `${k} up`); assert.ok(has(flip(b), k, -1), `${k} down`); assert.ok(!has(b, k, -1)); }
assert.ok(has(put(base, [z, z + 0.4, z - 5, z + 0.3]), 'hammer', 1)); assert.ok(has(flip(put(base, [z, z + 0.4, z - 5, z + 0.3])), 'star', -1));
const legs = (...p) => p.slice(1).flatMap((x, i) => Array.from({ length: 10 }, (_, k) => p[i] + ((x - p[i]) * (k + 1)) / 10)), tip = (b) => b.map((x, i) => (i % 10 === 9 ? { ...x, h: x.h + 0.2, l: x.l - 0.2 } : x)), dbl = tip(mk(legs(150, 130, 115, 100, 115, 100.5, 120), 0.4)), hs = tip(mk(legs(150, 130, 110, 122, 100, 122, 110.5, 130), 0.4)); // tip: a turning candle has a longer wick, so it is a clear swing point
assert.ok(patterns(dbl, 300).some((x) => x.k === 'double' && x.d === 1)); assert.ok(patterns(flip(dbl), 300).some((x) => x.k === 'double' && x.d === -1)); assert.ok(patterns(hs, 300).some((x) => x.k === 'head' && x.d === 1)); assert.ok(patterns(flip(hs), 300).some((x) => x.k === 'head' && x.d === -1));
// Nothing may depend on later candles.
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, walk = [100]; while (walk.length < 400) walk.push(walk.at(-1) + (rnd() - 0.5) * 2); const W = mk(walk, 0.5), full = patterns(W, 300); assert.ok(full.length > 5);
for (const n of [120, 233, 350]) assert.deepEqual(patterns(W.slice(0, n), 300), full.filter((x) => x.i < n));
const night = W.map((b, i) => ({ ...b, t: b.t + (i > 200 ? 64800 : 0) })); assert.ok(!patterns(night, 300).some((x) => x.i === 201 && ['engulf', 'turn', 'three'].includes(x.k)));
assert.ok(rsi(fall).at(-1) < 5 && rsi([...fall].reverse()).at(-1) > 95); assert.equal(ema([5, 5, 5], 9).at(-1), 5); assert.equal(supertrend(base).at(-1).d, -1); assert.equal(supertrend(flip(base)).at(-1).d, 1);
const down = verdict(readings(tip(mk(legs(200, 190, 194, 180, 184, 170, 174, 160), 0.4)), 159, { breadth: 0.1, hi: 210, lo: 195 })), up = verdict(readings(flip(tip(mk(legs(200, 190, 194, 180, 184, 170, 174, 160), 0.4))), 241, { breadth: 0.9, hi: 205, lo: 190 }));
assert.equal(down.d, -1); assert.equal(up.d, 1); assert.deepEqual(readings(base.slice(0, 20), 1), []); assert.equal(verdict([]).say, 'Mixed');
assert.deepEqual(group(mk([1, 2, 3, 4]).map((b, i) => ({ ...b, t: 900 + i * 300 })), 900).map((b) => [b.t, b.c]), [[900, 3], [1800, 4]]);
assert.equal(split([{ t: 0 }, { t: 300 }], 300, 500).done.length, 1); assert.equal(split([{ t: 0 }, { t: 300 }], 300, 600).last, null);
assert.equal(latest([{ i: 8, k: 'star', d: -1 }, { i: 9, k: 'star', d: -1 }], { length: 10 }).length, 1); assert.match(past({ 'star-': [100, 46] }, 'star', -1), /46% of 100/); assert.match(past({ 'star-': [9, 9] }, 'star', -1), /Too few/);
const r = record(W, 300, 6); assert.ok(r.all[0] > 300);
// Options.
const years = 6 / 365, call = black(true, 100, 100, 0.2, years); assert.ok(Math.abs(call - black(false, 100, 100, 0.2, years)) < 1e-6); assert.ok(Math.abs(impliedVol(true, 100, 100, call, years) - 0.2) < 1e-4);
const at = Date.parse('2026-12-30T10:00:00+05:30'), Y = (Date.parse('2027-01-05T10:00:00Z') - at) / 31536e6, q = (k, F) => ({ strikePrice: k, CE: { strikePrice: k, lastPrice: black(true, F, k, 0.13, Y), change: 1, openInterest: 10, changeinOpenInterest: -2 }, PE: { strikePrice: k, lastPrice: black(false, F, k, 0.13, Y), openInterest: 5 } }), strikes = Array.from({ length: 21 }, (_, i) => 25000 + i * 50);
const nse = fromNse({ records: { timestamp: '30-Dec-2026 10:00:00', underlyingValue: 25450, data: strikes.map((k) => q(k, 25480)) } }, 65); assert.equal(nse.t, at); assert.equal(nse.rows[0].c.o, 650); assert.equal(nse.rows[0].c.d, -130);
for (const x of moved(nse, '2027-01-05', 25500)) { assert.ok(Math.abs(x.c.p - black(true, 25530, x.k, 0.13, Y)) < 0.1, `${x.k}`); assert.ok(Math.abs(x.p.p - black(false, 25530, x.k, 0.13, Y)) < 0.1); }
assert.equal(moved(nse, '2027-01-05', 25450), nse.rows); assert.throws(() => fromNse({}, 65));
const now = Date.parse('2026-12-30'); assert.match(address('n50', '2027-01-05', now), /symbol=NIFTY&expiry=05-Jan-2027$/); for (const [a, b] of [['sensex', '2027-01-05'], ['n50', '2027-1-5'], ['n50', '2020-01-05'], ['n50', null], ['toString', '2027-01-05']]) assert.equal(address(a, b, now), null);
let n = 0; const ok = async () => { n++; return new Response('{"records":{}}'); }; await chain('a', ok); await chain('a', ok); assert.equal(n, 1); await assert.rejects(chain('b', async () => new Response('<html>'))); await assert.rejects(chain('c', ok)); assert.equal(n, 1);
console.log('all technicals checks passed');
