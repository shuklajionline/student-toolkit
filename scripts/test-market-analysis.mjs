// Run: node scripts/test-market-analysis.mjs
import assert from 'node:assert/strict';
import { orderBlock, swings, sweep, levels, buildUp, analyse } from '../stock-scanner/analysis.js';

const bar = (i, o, h, l, c, v = 100) => ({ t: i * 300, o, h, l, c, v });
const flip = (bars) => bars.map((b) => ({ ...b, o: 200 - b.o, h: 200 - b.l, l: 200 - b.h, c: 200 - b.c }));
const quiet = Array.from({ length: 20 }, (_, i) => bar(i, 100, 100.5, 99.5, 100.2));
const rally = [...quiet, bar(20, 100.2, 100.4, 99.4, 99.6), bar(21, 99.6, 102, 99.6, 101.9), bar(22, 101.9, 104, 101.8, 103.9), bar(23, 103.9, 104.5, 103.5, 104.2)];

assert.deepEqual(orderBlock(rally, 1), { t: 6000, lo: 99.4, hi: 100.4 }, 'last red candle before the rally');
assert.equal(orderBlock([...rally, bar(24, 104, 104, 98, 98.5)], 1), null, 'a close through the block cancels it');
assert.equal(orderBlock(flip(rally), -1).t, 6000, 'mirror image is a bearish block');
assert.equal(orderBlock(quiet, 1), null, 'no block in a quiet market');

const dip = [105, 104, 103, 100, 103, 104, 105, 105, 105].map((l, i) => bar(i, l + 1, l + 2, l, l + 1));
const swept = [...dip, bar(9, 104, 105, 99.5, 103)];
assert.deepEqual(swings(dip).lows, [{ i: 3, p: 100 }]);
assert.deepEqual(sweep(swept, swings(swept), 1, 0), { t: 2700, p: 100 }, 'dips under the low, closes back above');
assert.equal(sweep([...dip, bar(9, 104, 105, 99.5, 99.7)], swings(dip), 1, 0), null, 'closing below is a break, not a sweep');

assert.deepEqual(levels([{ p: 99 }, { p: 99.1 }, { p: 95 }, { p: 101 }], 100, -1), [99.1, 95], 'close levels merge');
assert.equal(buildUp(1, 2), 'Long build-up');
assert.equal(buildUp(-1, 2), 'Short build-up');
assert.equal(buildUp(1, -2), 'Short covering');
assert.equal(buildUp(-1, -2), 'Long unwinding');

const base = { bars: rally, from: 0, prevClose: 100, close: 104.2, oiPct: 1, oiDayChg: 1, sectorChg: 1, relVol: 1.5, deliv: { now: 60, usual: 50 }, flow: 500 };
const a = analyse(base), swept10 = a.sweep ? 10 : 0;
assert.equal(a.score, 90 + swept10, 'every signal agrees');
assert.equal(analyse({ ...base, flow: -500 }).parts.flow, 0, 'institutions selling does not support a bullish stock');
assert.equal(analyse({ ...base, oiDayChg: -1 }).parts.oi, 0);
assert.equal(analyse({ ...base, oiPct: null, deliv: null, flow: null }).score, Math.round((65 + swept10) / 0.75), 'missing signals are scaled out');
console.log('all checks passed');
