// Run: node scripts/test-upstox.mjs   (no token needed; uses made-up messages)
import assert from 'node:assert/strict';
import { decodeFeed, instruments } from './upstox.mjs';
import SYMBOLS from '../workers/market-proxy/symbols.js';

const varint = (n) => { const b = []; n = BigInt(n); do { let x = Number(n & 127n); n >>= 7n; if (n) x |= 128; b.push(x); } while (n); return Buffer.from(b); };
const int = (f, n) => Buffer.concat([varint(f << 3), varint(n)]);
const dbl = (f, n) => { const b = Buffer.alloc(8); b.writeDoubleLE(n); return Buffer.concat([varint((f << 3) | 1), b]); };
const msg = (f, ...p) => { const b = Buffer.concat(p.map((x) => (typeof x === 'string' ? Buffer.from(x) : x))); return Buffer.concat([varint((f << 3) | 2), varint(b.length), b]); };

const time = 1798538400123, ltpc = [dbl(1, 920.95), int(2, time), int(3, 10), dbl(4, 918)];
const full = msg(2, msg(1, 'NSE_EQ|INE061F01013'), msg(2, msg(2, msg(1, msg(1, ...ltpc), dbl(5, 921.1), int(6, 2115351))), int(4, 1)));
const light = msg(2, msg(1, 'NSE_EQ|X'), msg(2, msg(1, ...ltpc)));
assert.deepEqual(decodeFeed(Buffer.concat([int(1, 1), full, light, int(3, time)])), [
  { key: 'NSE_EQ|INE061F01013', price: 920.95, time, volume: 2115351 },
  { key: 'NSE_EQ|X', price: 920.95, time, volume: 0 },
]);
assert.deepEqual(decodeFeed(Buffer.concat([int(1, 2), int(3, time), msg(4, msg(1, msg(1, 'NSE_EQ'), int(2, 3)))])), [], 'market status has no prices');
assert.throws(() => decodeFeed(full.subarray(0, 30)));

const map = await instruments(), have = new Set(map.values());
console.log(`${have.size} of ${SYMBOLS.length} stocks found at Upstox`, SYMBOLS.filter((s) => !have.has(s)).join(' '));
assert.equal(map.get('NSE_EQ|INE061F01013'), 'FORTIS');

// Real call with a made-up token must be refused, not crash.
const r = await fetch('https://api.upstox.com/v3/feed/market-data-feed/authorize', { headers: { Authorization: 'Bearer not-a-real-token', Accept: 'application/json' } });
assert.equal(r.status, 401);
console.log('all checks passed');
