// The hub repeats figures from the review pages: fail when they disagree.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { MBA, BBA } = require('./build-colleges-hub.js');
const { COLLEGES } = require('./data/mba-reviews.js');

let bad = 0;
const fail = m => { bad++; console.log('FAIL ' + m); };
const text = f => fs.readFileSync(new URL('../colleges/' + f, import.meta.url), 'utf8').replace(/<[^>]+>/g, ' ');
const has = (page, v) => { const n = parseFloat(v); return [String(n), n.toFixed(1), n.toFixed(2)].some(s => new RegExp(`(?<![\\d.])${s.replace('.', '\\.')}(?![\\d])`).test(page)); };

for (const r of MBA) {
  const [slug, name, , , , nirf, fee, median, average] = r, page = text(`mba/${slug}.html`);
  for (const [label, v] of [['fee', fee], ['median', median], ['average', average]]) if (v && !has(page, v)) fail(`${name}: ${label} ${v} is not in the review`);
  if (nirf && !new RegExp(`(#|rank(ed)? )\\s*${nirf}\\b`, 'i').test(page)) console.log(`note ${name}: NIRF ${nirf} not found as "#${nirf}" in the review`);
  const d = COLLEGES.find(c => c.slug === slug);
  if (d) for (const [label, v, w] of [['fee', fee, d.feeNum], ['median', median, d.median], ['average', average, d.average]])
    if ((v ? parseFloat(v) : null) !== (w ?? null)) fail(`${name}: ${label} ${v} but review data says ${w}`);
}
for (const r of BBA) {
  const page = text(`bba/${r[0]}.html`).replace(/lakh/g, 'L');
  for (const [v] of [r[6], r[7]]) {
    const n = (v.match(/\d+(\.\d+)?/) || [])[0];
    const rupees = / L$/.test(v) && Math.round(n * 1e5).toLocaleString('en-IN');
    if (/₹|^\d+\.\d\d$/.test(v) && !v.includes(',') && !has(page, n) && !(rupees && page.includes(rupees))) fail(`${r[1]}: ${v} is not in the review`);
  }
}
console.log(`${MBA.length + BBA.length} colleges checked, ${bad} disagreements`);
process.exit(bad ? 1 : 0);
