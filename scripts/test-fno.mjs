// Checks the futures and options arithmetic: node scripts/test-fno.mjs
import assert from 'node:assert/strict';
import { pickExpiry, perLot, optionAt, table } from '../stock-scanner/fno.js';
const dates = ['2026-12-29', '2027-01-25', '2027-02-23'];
assert.equal(pickExpiry(dates, '2026-12-10'), '2026-12-29');
assert.equal(pickExpiry(dates, '2026-12-26'), '2027-01-25'); // last days of a contract are skipped
assert.equal(pickExpiry(dates, '2027-02-22'), null);
const buy = { d: 1, entry: 100, stop: 99, t1: 101.5, t2: 103, state: 'open' }, sell = { d: -1, entry: 100, stop: 101, t1: 98.5, t2: 97, state: 'open' };
assert.equal(perLot(buy, buy.stop, 500), -500); assert.equal(perLot(sell, sell.stop, 500), -500); assert.equal(perLot(sell, sell.t2, 500), 1500);
// Compare the quick option estimate with the full Black-Scholes price for a 2% move.
const N = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), p = 0.3989423 * Math.exp((-x * x) / 2) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
const bs = (S, K, T, v, r) => { const d = (Math.log(S / K) + (r + (v * v) / 2) * T) / (v * Math.sqrt(T)); return S * N(d) - K * Math.exp(-r * T) * N(d - v * Math.sqrt(T)); };
const P = (S) => bs(S, 1220, 26 / 365, 0.22, 0.065), h = 0.5, S = 1221, o = { price: P(S), delta: (P(S + h) - P(S - h)) / (2 * h), gamma: (P(S + 5) - 2 * P(S) + P(S - 5)) / 25, theta: -0.54, bid: 33, ask: 33.2 };
for (const m of [-0.02, -0.01, 0.01, 0.02]) assert.ok(Math.abs(optionAt(o, S, S * (1 + m)) - P(S * (1 + m))) < 0.35, `estimate off at ${m}`);
assert.equal(optionAt({ price: 1, delta: 0.5, gamma: 0 }, 100, 50), 0.05); // never below the smallest price
const f = { money: (n, d = 2) => `₹${n.toFixed(d)}`, day: (x) => x }, live = { future: 101, spot: 100, strike: 100, call: { price: 5, delta: 0.5, gamma: 0, theta: -0.1, bid: 4.9, ask: 5.3 }, put: { price: 4, delta: -0.5, gamma: 0, theta: -0.1, bid: 3.98, ask: 4.02 } };
const a = table(buy, 500, dates[1], live, f), b = table(sell, 500, dates[1], live, f), c = table({ ...buy, state: 'stop' }, 500, dates[1], live, f), d = table(buy, 500, dates[1], null, f);
assert.match(a, /Buy 100 call/); assert.match(a, /−₹250/); assert.match(a, /at ₹100\.00/); assert.match(a, /8\.0%/); assert.match(b, /Buy 100 put/); assert.match(b, /Sell futures/); assert.doesNotMatch(b, /gap between/);
assert.match(c, /setup is over/); assert.doesNotMatch(c + d, /call/);
console.log('all F&O checks passed');
