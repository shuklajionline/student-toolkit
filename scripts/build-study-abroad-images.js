#!/usr/bin/env node
/* Draws the two charts on the Study Abroad Finder from study-abroad/data.js.
 *   node scripts/build-study-abroad-images.js     (needs Playwright)
 * Run it again after money or exchange rates change, then run build-study-abroad.js. */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const D = require(path.join(ROOT, 'study-abroad', 'data.js'));
const OUT = path.join(ROOT, 'images', 'study-abroad');
const BY = s => D.COUNTRIES.find(c => c.slug === s);
const lakh = n => '₹' + (n / 1e5).toFixed(1) + ' lakh';
const date = '29 December 2026'; // day of the exchange rates in data.js

const page = (title, sub, rows, max, ranged) => `<!DOCTYPE html><meta charset="utf-8"><style>
body{margin:0;width:1200px;background:#041341;color:#F2F7FF;font-family:"Hanken Grotesk",system-ui,Arial,sans-serif;padding:56px;box-sizing:border-box}
h1{font-size:58px;line-height:1.1;margin:0 0 10px}p{margin:0 0 34px;font-size:36px;color:#AFC1E0}
.r{margin-bottom:26px}.t{display:flex;justify-content:space-between;gap:20px;font-size:40px;margin-bottom:10px}.t b{color:#8FD0FF;white-space:nowrap}
.b{position:relative;height:30px;background:#020B2A;border-radius:15px}.b i{position:absolute;top:0;bottom:0;background:#4C8BFF;border-radius:15px}
footer{font-size:30px;color:#AFC1E0;margin-top:18px}</style><h1>${title}</h1><p>${sub}</p>
${rows.map(([n, a, b]) => `<div class="r"><div class="t"><span>${n}</span><b>${ranged ? '₹' + (a / 1e5).toFixed(0) + '–' + (b / 1e5).toFixed(0) + ' lakh' : lakh(a)}</b></div><div class="b"><i style="left:${ranged ? a / max * 100 : 0}%;width:${(ranged ? b - a : a) / max * 100}%"></i></div></div>`).join('')}
<footer>studenttoolkit.online · rates of ${date}</footer>`;

const money = D.MONEY.map(m => [m.label, m.amount * D.FX[BY(m.slug).cur]]).sort((a, b) => b[1] - a[1]);
const cost = (c, i) => (c.tuition.pg[i] + c.living[i] * 12 + (c.insurance.amount || 0)) * D.FX[c.cur];
const top = ['usa', 'uk', 'canada', 'australia', 'germany', 'ireland', 'new-zealand', 'france', 'netherlands', 'italy']
  .map(s => [BY(s).short, cost(BY(s), 0), cost(BY(s), 1)]).sort((a, b) => a[1] - b[1]);
const GUIDES = ['usa', 'uk', 'canada', 'australia', 'germany', 'ireland', 'new-zealand', 'france', 'singapore', 'uae', 'netherlands', 'italy', 'japan', 'sweden', 'malaysia', 'austria', 'denmark', 'finland', 'hong-kong', 'norway', 'poland', 'south-korea', 'spain', 'switzerland'];
const guideChart = c => {
  const fx = D.FX[c.cur], r = a => [a[0] * fx, a[1] * fx];
  const show = D.MONEY.filter(m => m.slug === c.slug).map(m => ['Visa money to show: ' + (m.label.includes(', ') ? m.label.split(', ')[1] : 'living'), m.amount * fx, m.amount * fx]);
  const ins = c.insurance.amount * fx;
  const rows = [[c.mbbs ? 'Tuition, one year' : 'Master’s tuition, one year', ...r(c.mbbs ? c.tuition.ug : c.tuition.pg)], ['Living, 12 months', ...r(c.living).map(v => v * 12)], ...(ins ? [['Health insurance, one year', ins, ins]] : []), ...show];
  const max = Math.max(...rows.map(x => x[2]));
  const f = n => n < 1e6 ? (n / 1e5).toFixed(n < 1e5 ? 2 : 1) : (n / 1e5).toFixed(0);
  return `${page((c.mbbs ? 'MBBS in ' + c.name : c.short) + ': the money in rupees', show.length ? 'One student, one year. Planning estimates; visa money is the official figure.' : 'One student, one year. Planning estimates.', [], 1, true).split('<footer>')[0]}${rows.map(([n, a, b]) => `<div class="r"><div class="t"><span>${n}</span><b>₹${a === b ? f(a) : f(a) + '–' + f(b)} lakh</b></div><div class="b"><i style="left:${a === b ? 0 : a / max * 100}%;width:${Math.max(1, (a === b ? a : b - a) / max * 100)}%"></i></div></div>`).join('')}<footer>studenttoolkit.online · rates of ${date}</footer>`;
};
const MED = D.COUNTRIES.filter(c => c.mbbs);
const fmge = k => D.FMGE[k][1] / D.FMGE[k][0] * 100;
const fmgeRows = [...MED.map(c => [c.name, fmge(c.slug)]), ['All countries', fmge('all')]].sort((a, b) => b[1] - a[1]);
const fmgeChart = `${page('FMGE pass rate, December 2025', 'Share of candidates who passed, by the country of their medical degree.', [], 1).split('<footer>')[0]}${fmgeRows.map(([n, v]) => `<div class="r"><div class="t"><span>${n}</span><b>${v.toFixed(1)}%</b></div><div class="b"><i style="left:0;width:${v}%"></i></div></div>`).join('')}<footer>studenttoolkit.online · NBEMS data as published by GetOnCourse</footer>`;
const charts = {
  'mbbs-abroad-fmge-pass-rate': fmgeChart,
  ...Object.fromEntries(MED.map(c => [c.slug + '-cost-in-rupees', guideChart(c)])),
  'student-visa-money-in-rupees': page('Money to show for a student visa', 'Living money for one student, one year (UK: 9 months). Tuition is extra, except Germany.', money, Math.max(...money.map(r => r[1])), false),
  'masters-cost-by-country': page('One year of a master’s abroad', 'Tuition, living and insurance. Low to high estimate, in rupees.', top, Math.max(...top.map(r => r[2])), true),
  'study-abroad-masters-cost-2027': page('One year of a master’s abroad', 'Tuition, living and insurance. Planning estimates in rupees.', GUIDES.map(g => [BY(g).short, cost(BY(g), 0), cost(BY(g), 1)]).sort((a, b) => a[1] - b[1]), Math.max(...GUIDES.map(g => cost(BY(g), 1))), true),
  ...Object.fromEntries(GUIDES.map(g => ['study-in-' + g + '-cost-in-rupees', guideChart(BY(g))]))
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  for (const [name, html] of Object.entries(charts)) {
    await p.setContent(html);
    const png = await p.screenshot({ fullPage: true });
    const webp = await p.evaluate(async src => {
      const img = new Image(); img.src = src; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/webp', 0.82);
    }, 'data:image/png;base64,' + png.toString('base64'));
    fs.writeFileSync(path.join(OUT, name + '.webp'), Buffer.from(webp.split(',')[1], 'base64'));
    console.log(name, (fs.statSync(path.join(OUT, name + '.webp')).size / 1024).toFixed(0) + ' KB');
  }
  await browser.close();
})();
