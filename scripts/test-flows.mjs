// Run: node scripts/test-flows.mjs
import assert from 'node:assert/strict';
import { parse, flows } from '../workers/market-proxy/flows.js';
import { merge, say } from '../stock-scanner/flows.js';

const rows = (date, f = '-369.08', d = '2479.38') => [{ category: 'DII', date, netValue: d }, { category: 'FII/FPI', date, netValue: f }];
assert.deepEqual(parse(rows('30-Dec-2026')), { day: '2026-12-30', fii: -369.08, dii: 2479.38 });
assert.throws(() => parse(rows('30-Xyz-2026')), /format/);
assert.throws(() => parse(rows('30-Dec-2026', '')), /format/);
assert.throws(() => parse([]), /format/);

const answer = (date) => async () => ({ ok: true, json: async () => rows(date) });
const down = async () => ({ ok: false, status: 403 });
const t = Date.parse('2026-12-31T14:00:00Z');
await assert.rejects(flows(down, t), /403/, 'no figures to give yet');
assert.equal((await flows(answer('30-Dec-2026'), t + 61000)).day, '2026-12-30');
assert.equal((await flows(down, t + 100000)).stale, false, 'shared for five minutes');
assert.deepEqual([(await flows(down, t + 400000)).day, (await flows(down, t + 400001)).stale], ['2026-12-30', true], 'keeps the last good figures');
assert.equal((await flows(answer('29-Dec-2026'), t + 800000)).day, '2026-12-30', 'never goes back a day');
assert.equal((await flows(answer('31-Dec-2026'), t + 1200000)).day, '2026-12-31');

const one = { day: '2026-12-29', fii: 1, dii: 2 };
assert.deepEqual(merge([one], { day: '2026-12-30', fii: 3, dii: 4 }, undefined, [{ ...one, fii: 5 }, { day: 'x' }]).map((x) => [x.day, x.fii]), [['2026-12-30', 3], ['2026-12-29', 5]]);

const at = (s) => Date.parse(s + '+05:30'), shut = new Set(['2027-01-26']);
assert.match(say('2026-12-31', at('2026-12-31T19:00:00')), /^Today's/);
assert.match(say('2026-12-30', at('2026-12-31T19:00:00')), /not out yet.*30 Dec 2026\.$/);
assert.match(say('2026-12-30', at('2026-12-31T00:30:00')), /not out yet/, 'just after midnight in India');
assert.match(say('2027-01-01', at('2027-01-02T12:00:00')), /closed today\. These are for 1 Jan 2027\.$/);
assert.match(say('2027-01-25', at('2027-01-26T12:00:00'), shut), /closed today\. These are for 25 Jan 2027\.$/);
assert.match(say('2026-12-29', at('2027-01-01T12:00:00')), /31 Dec 2026 could not be read/);
console.log('flows: all checks passed');
