// Checks event times and trade warnings: node scripts/test-events.mjs
import assert from 'node:assert/strict';
import { newYork, macro } from './build-events.mjs';
import { nextOpen, warnings, nextResults, soon } from '../stock-scanner/events.js';
const ist = (t) => new Date(t + 19800e3).toISOString().slice(0, 16);
assert.equal(ist(newYork('2027-01-27', '14:00')), '2027-01-28T00:30'); // winter
assert.equal(ist(newYork('2027-07-28', '14:00')), '2027-07-28T23:30'); // summer time
const days = macro(); assert.ok(days.every((x) => Number.isFinite(x.t) && new Date(x.t).getUTCDay() % 6)); // none on a weekend
assert.equal(days.filter((x) => x.name.includes('CPI')).length, 12); assert.equal(days.filter((x) => x.name.includes('jobs')).length, 12);
const ev = { days: [{ d: '2027-01-22', m: 'in', s: 'A', kind: 'results', note: '' }, { d: '2027-01-23', m: 'in', s: 'B', kind: 'results', note: '' }, { d: '2027-01-25', m: 'in', s: 'C', kind: 'ex', note: 'Dividend' }, { d: '2027-01-26', m: 'in', s: '', kind: 'closed', note: 'x' }, { d: '2027-01-27', m: 'in', s: 'D', kind: 'results', note: '' }], macro: [{ t: 1000 * 3600e3, m: 'us', name: 'Fed' }] };
assert.equal(nextOpen(ev, 'in', '2027-01-22'), '2027-01-25'); assert.equal(nextOpen(ev, 'in', '2027-01-25'), '2027-01-27'); assert.equal(nextOpen(ev, 'us', '2027-01-25'), '2027-01-26');
assert.match(warnings(ev, 'in', 'A', '2027-01-22')[0], /due today/); assert.match(warnings(ev, 'in', 'B', '2027-01-22')[0], /before the next session/); assert.match(warnings(ev, 'in', 'C', '2027-01-22')[0], /ex-date is at the next session/);
assert.match(warnings(ev, 'in', 'D', '2027-01-25')[0], /at the next session/); assert.equal(warnings(ev, 'in', 'D', '2027-01-22').length, 0); assert.equal(warnings(ev, 'us', 'A', '2027-01-22').length, 0); assert.equal(warnings(null, 'in', 'A', '2027-01-22').length, 0);
assert.match(warnings(ev, 'in', 'Z', '2027-01-22', ['2027-01-25'])[0], /end in 3 days/); assert.match(warnings(ev, 'in', 'Z', '2027-01-25', ['2027-01-25'])[0], /end today/); assert.equal(warnings(ev, 'in', 'Z', '2027-01-10', ['2027-01-25']).length, 0);
assert.equal(nextResults(ev, 'in', 'D', '2027-01-22').d, '2027-01-27'); assert.equal(soon(ev, 'in', 990 * 3600e3).length, 1); assert.equal(soon(ev, 'in', 900 * 3600e3).length, 0); assert.equal(soon(ev, 'in', 1001 * 3600e3).length, 0);
console.log('all event checks passed');
