// Checks that a visitor who leaves mid-load cannot block others, and that missed stocks are fetched properly: node scripts/test-loading.mjs
import assert from 'node:assert/strict';
globalThis.location ||= { hostname: 'localhost' };
const { handle } = await import('../workers/market-proxy/worker.js'), { Feed, MARKETS } = await import('../stock-scanner/feed.js');
const ask = (q) => handle(new Request(`https://x/?${q}`)), good = async () => new Response('{"chart":{"result":[{"meta":{}}]}}');
let calls = 0;
for (const q of ['market=in&batch=1&range=5d', 'market=in&stock=RELIANCE']) {
  globalThis.fetch = () => new Promise(() => {}); ask(q); // the visitor who left: never finishes
  await new Promise((r) => setTimeout(r, 20));
  globalThis.fetch = (...a) => { calls++; return good(...a); };
  const r = await Promise.race([ask(q), new Promise((_, no) => setTimeout(() => no(new Error('second visitor was blocked')), 1000))]);
  assert.equal(r.status, 200); const n = calls; assert.equal((await ask(q)).status, 200); assert.equal(calls, n); // finished answers are still shared
}
globalThis.fetch = async () => new Response('', { status: 500 }); assert.equal((await ask('market=in&batch=2&range=5d')).status, 502);
globalThis.fetch = good; assert.equal((await ask('market=in&batch=2&range=5d')).status, 200); // a failure is not remembered

const f = new Feed(MARKETS.in), asked = []; let bad = { 1: 1, 2: 2 };
f.index = () => {}; f.batch = async (i, range) => { asked.push(`${i}:${range}`); f.batches = 3; if (bad[i]-- > 0) throw new Error('down'); return 0; };
globalThis.fetch = async () => new Response('{"stocks":{}}');
assert.equal(await f.load(), 40); assert.deepEqual(asked.splice(0).sort(), ['0:5d', '1:5d', '1:5d', '2:5d', '2:5d']);
assert.equal(await f.load(), 0); assert.deepEqual(asked.sort(), ['0:1d', '1:1d', '2:5d']); // the missed group still gets its five days
console.log('all loading checks passed');
