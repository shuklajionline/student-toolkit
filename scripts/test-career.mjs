// Tests the data and matching inside tools/career-path-finder.html. Run: node scripts/test-career.mjs
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';
const html = fs.readFileSync(new URL('../tools/career-path-finder.html', import.meta.url), 'utf8');
const code = html.slice(html.indexOf('/* career data and matching'), html.indexOf("if(typeof document!=='undefined'){"));
const D = vm.runInNewContext(code + ';({CAREERS,SOURCES,STREAMS,LIKES,SUBJECTS,VALUES,access,shortlist,TASKS,DATES,NODATE,FEES,nextDate,total,verdict})', {});
const career = id => D.CAREERS.find(c => c.id === id);
const state = (id, stream) => D.access(career(id), stream)[0];
const ids = list => list.map(m => m.c.id);

// every career is complete and points only at known keys
for (const c of D.CAREERS) {
  for (const x of c.likes) assert(D.LIKES[x], c.id + ' like ' + x);
  for (const x of c.subjects) assert(D.SUBJECTS.includes(x), c.id + ' subject ' + x);
  for (const x of c.values) assert(D.VALUES[x], c.id + ' value ' + x);
  for (const x of c.src || []) assert(D.SOURCES[x], c.id + ' source ' + x);
  for (const s in D.STREAMS) assert(['open', 'step', 'closed'].includes(D.access(c, s)[0]), c.id + ' ' + s);
}
// subject rules
for (const s of ['pcm', 'commerce', 'arts']) assert.equal(state('doctor', s), 'closed');
assert.equal(state('doctor', 'pcb'), 'open');
assert.equal(state('doctor', 'pcmb'), 'open');
assert.equal(state('doctor', 'class10'), 'step');
assert.equal(state('architect', 'pcb'), 'closed');
assert.equal(state('architect', 'pcm'), 'open');
assert.equal(state('pharma', 'pcm'), 'open');
assert.equal(state('pharma', 'commerce'), 'closed');
assert.equal(state('nurse', 'arts'), 'open');
assert.equal(state('software', 'commerce'), 'step');
assert.equal(state('civil', 'pcm'), 'step');
assert.equal(state('civil', 'artscol'), 'open');

// example 1: the page's opening example. software = 2 likes*3 + 2 subjects*1.5 + job security 2 = 11
let r = D.shortlist({ stream: 'pcm', marks: 65, likes: ['tech', 'building'], subjects: ['Maths', 'Computer/IT'], value: 'stable' });
assert.equal(r.list[0].c.id, 'software');
assert.equal(r.list[0].score, 11);
assert.equal(r.list.length, 8);
// example 2: an Arts student who likes caring and science is never offered MBBS, even with 95%
r = D.shortlist({ stream: 'arts', marks: 95, likes: ['helping', 'science'], subjects: ['Biology'], value: 'respect' });
assert(!ids(r.list).includes('doctor') && ids(r.closed).includes('doctor'));
// example 3: below 45% the CLAT route is flagged
r = D.shortlist({ stream: 'commerce', marks: 42, likes: ['writing', 'social'], subjects: ['English'], value: 'respect' });
assert.equal(r.list.find(m => m.c.id === 'lawyer').low, true);
assert.equal(D.shortlist({ stream: 'pcm', marks: 90, likes: [], subjects: ['Maths'], value: 'stable' }).list.length, 0);
// one-week trial: every career has five tasks; dates, fees and verdicts point at real careers and sources
for (const c of D.CAREERS) assert.equal(D.TASKS[c.id].length, 5, c.id + ' tasks');
for (const [id, list] of Object.entries(D.DATES)) { assert(career(id), id); list.forEach((e, i) => { assert(D.SOURCES[e[2]], id + ' ' + e[2]); if (i) assert(e[0] > list[i - 1][0], id + ' date order'); }); }
for (const [id, f] of Object.entries(D.FEES)) { assert(career(id), id); assert(D.SOURCES[f[2]], id + ' ' + f[2]); }
// by hand: 2 January to 3 February 2027 = 29 days left in January + 3 = 32
assert.equal(D.nextDate('software', '2027-01-02').days, 32);
// after registration closes the exam is next: 4 February to 2 April = 24 + 31 + 2 = 57
assert.equal(D.nextDate('software', '2027-02-04').days, 57);
// NDA (I) has passed on 12 April, so NDA (II) on 19 September: 18+31+30+31+31+19 = 160
assert.equal(D.nextDate('officer', '2027-04-12').days, 160);
assert.equal(D.nextDate('software', '2027-05-01'), null);
assert.equal(D.nextDate('doctor', '2027-01-02'), null);
// course fee plus one application: 400000+1000, 0+1700, no sourced fee for a web designer
assert.equal(D.total('software', 400000), 401000);
assert.equal(D.total('doctor', 0), 1700);
assert.equal(D.total('webdev', 25000), 25000);
assert.equal(D.total('software', ''), null);
assert.equal(D.total('software', -5), null);
const v = (a, b, s, ...r) => D.verdict(career(a), career(b), s, ...r);
assert.match(v('doctor', 'software', 'pcm', 0, 0), /Doctor \(MBBS\) needs other subjects/);
assert.match(v('software', 'data', 'pcm', 5, 5, 'no', 'like'), /better about Data analyst/);
assert.match(v('software', 'data', 'pcm', 2, 0), /Finish the tasks for Data analyst/);
assert.match(v('software', 'software', 'pcm', 0, 0), /different/);
console.log('career tests passed: ' + D.CAREERS.length + ' careers');
