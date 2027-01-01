import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('../tools/writer/templates.js');

for (const t of L.TEMPLATES) for (const tone of ['formal', 'polite', 'confident']) {
  const r = L.compose(t, { ...L.PROFILE_SAMPLE, ...L.exampleSample(t, '2027-01-02') }, { tone, length: 'standard', date: '2027-01-02' });
  assert.ok(r.subject && r.text.length > 80, t.id);
  assert.doesNotMatch(r.text, /undefined|NaN|\[[^\]]{1,40}\]/, t.id + ' ' + tone);
}
const t = id => L.TEMPLATES.find(x => x.id === id);
const rem = L.compose(t('reminder-application'), { name: 'Asha', course: 'B.A.', about: 'a TC', sent: '2026-12-15' }, { date: '2027-01-02' });
assert.match(rem.subject, /^Reminder: my application of 15 December 2026 for a TC$/);
assert.equal(L.exampleSample(t('reminder-email'), '2027-01-02').sent, '2026-12-23');

// three date cases worked by hand, today 2 January 2027
assert.deepEqual(L.dateProblems({ from: '2027-01-05', till: '2027-01-04' }, { date: '2027-01-02' }, '2027-01-02'), ['The end date is before the start date']);
assert.deepEqual(L.dateProblems({ from: '2026-12-20', till: '2026-12-22' }, {}, '2027-01-02'), ['These leave dates are already over: say you are applying after the leave']);
assert.deepEqual(L.dateProblems({ from: '2027-01-05', till: '2027-01-06', sent: '2027-02-01' }, { date: '2027-01-01' }, '2027-01-02'), ['The letter date is in the past', 'The date you sent it cannot be in the future']);
assert.equal(L.attachmentLines('I was ill. I have attached a medical certificate.\nThank you.').length, 1);
assert.equal(L.attachmentLines('मैं प्रमाण पत्र संलग्न कर रहा हूँ।').length, 1);
assert.equal(L.attachmentLines('Please grant me leave.').length, 0);
assert.equal(L.daysAgo(0, 864e5 * 7.5), 7);
console.log(`letter tests passed (${L.TEMPLATES.length} templates)`);
