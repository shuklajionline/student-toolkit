// Tests the data and matching inside tools/career-path-finder.html. Run: node scripts/test-career.mjs
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';
const html = fs.readFileSync(new URL('../tools/career-path-finder.html', import.meta.url), 'utf8');
const code = html.slice(html.indexOf('/* career data and matching'), html.indexOf("if(typeof document!=='undefined'){"));
const D = vm.runInNewContext(code + ';({CAREERS,SOURCES,STREAMS,LIKES,SUBJECTS,VALUES,access,shortlist})', {});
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
console.log('career tests passed: ' + D.CAREERS.length + ' careers');
