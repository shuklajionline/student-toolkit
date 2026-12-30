// Checks the index looms' numbers: node scripts/test-indexes.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
globalThis.location ||= { hostname: 'localhost' };
const { summary, around, trading, fromClose } = await import('../stock-scanner/chain.js'), { solve, options } = await import('./build-indexes.mjs'), { Feed, MARKETS } = await import('../stock-scanner/feed.js'), { side } = await import('./chain.mjs'), { default: SYMBOLS } = await import('../workers/market-proxy/symbols.js');
const row = (k, cp, co, pp, po) => ({ k, c: { p: cp, o: co, d: 0, v: 0 }, p: { p: pp, o: po, d: 0, v: 0 } });
const rows = [row(90, 12, 10, 1, 300), row(100, 5, 50, 4, 100), row(110, 1, 400, 11, 20)], s = summary(rows, 101);
assert.equal(s.pcr, 420 / 460); assert.equal(s.ceiling, 110); assert.equal(s.floor, 90); assert.equal(s.move, 9); assert.equal(s.near, 100);
assert.equal(s.pain, 100); // at 90 option sellers pay 100*10+20*20=1400, at 100 100+200=300, at 110 200+500=700
assert.deepEqual(around(rows, 109, 1).map((r) => r.k), [100, 110]); assert.equal(summary([], 100).pcr, null);
const at = (t) => Date.parse(t + '+05:30'); assert.deepEqual(trading(['2026-12-31', '2027-01-07'], at('2026-12-31T15:00:00')), ['2026-12-31', '2027-01-07']); assert.deepEqual(trading(['2026-12-31', '2027-01-07'], at('2026-12-31T15:31:00')), ['2027-01-07']);
assert.deepEqual(side({ market_data: { ltp: 5, close_price: 4, oi: 30, prev_oi: 10 }, option_greeks: { iv: 12, delta: 0.5 } }), { p: 5, q: 4, o: 30, d: 20, v: 12, g: 0.5 }); assert.equal(side(undefined).p, 0);
assert.deepEqual(side({ market_data: { ltp: 5, close_price: 4, oi: 30, prev_oi: 10 } }, { price: 6, oi: 35 }), { p: 6, q: 4, o: 35, d: 25, v: 0, g: 0 }); // the newer trade wins
// Fixed sum: found again from prices alone.
const true_ = [2, 0.5, 7], P = Array.from({ length: 80 }, (_, i) => [100 + Math.sin(i) * 3, 900 + Math.cos(i * 1.7) * 20, 40 + Math.sin(i * 0.6) * 2]), w = solve(P, P.map((r) => r.reduce((n, x, i) => n + x * true_[i], 0)));
w.forEach((x, i) => assert.ok(Math.abs(x / true_[i] - 1) < 0.002, `${x} for ${true_[i]}`));
// Live Sensex: 15 minutes late, corrected by its own gap.
const f = new Feed(MARKETS.in), t0 = at('2026-12-30T09:15:00') / 1000, A = Array.from({ length: 12 }, (_, i) => 100 + i), B = Array.from({ length: 12 }, (_, i) => 50 - i), bar = (c, i) => ({ t: t0 + i * 300, c });
f.latest = t0 + 11 * 300 + 200; f.raw = { A: { price: 112, bars: A.map(bar) }, B: { price: 38, bars: B.map(bar) } }; const live = { sum: { A: 10, B: 4 } };
f.indices = { Sensex: { price: 0, time: t0 + 9 * 300 + 90, bars: [...A.slice(0, 9).map((a, i) => bar(a * 10 + B[i] * 4 + 5, i)), bar(1, 9), { t: t0 + 9 * 300 + 90, c: 1 }] } };
const e = f.sensex(live); assert.ok(Math.abs(e.price - (1120 + 152 + 5)) < 1e-9); assert.equal(e.bars.length, 12); assert.equal(e.bars[9].c, 109 * 10 + 41 * 4 + 5); // the unfinished candle is replaced
 assert.equal(f.sensex({ sum: { A: 10, Z: 1 } }), null); assert.equal(f.sensex(null), null);
const csv = 'FinInstrmTp,TckrSymb,XpryDt,StrkPric,OptnTp,ClsPric,UndrlygPric,OpnIntrst,ChngInOpnIntrst,NewBrdLotQty\nIDO,NIFTY,2027-01-05,100.00,CE,5,101,50,-5,65\nIDO,NIFTY,2027-01-05,100.00,PE,4,101,70,7,65\nIDO,NIFTY,2026-12-29,100.00,CE,1,101,9,9,65\nIDO,NIFTYNXT50,2027-01-05,100.00,CE,1,900,9,9,25';
assert.deepEqual(options(csv, 'NIFTY', '2026-12-29'), { day: '2026-12-29', spot: 101, exp: { '2027-01-05': { lot: 65, rows: [[100, 5, 50, -5, 4, 70, 7]] } } });
// The published file.
const d = JSON.parse(fs.readFileSync(new URL('../stock-scanner/indexes.json', import.meta.url)));
assert.equal(d.members.n50.length, 50); assert.equal(d.members.sensex.length, 30); assert.ok(d.members.bank.length >= 12);
for (const [k, l] of Object.entries(d.members)) { assert.equal(new Set(l).size, l.length); assert.deepEqual(l.filter((x) => !SYMBOLS.includes(x)), [], k); }
for (const o of Object.values(d.options)) for (const x of Object.keys(o.exp)) assert.ok(summary(fromClose(o, x), o.spot).near);
console.log('all index checks passed');
