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
const charts = {
  'student-visa-money-in-rupees': page('Money to show for a student visa', 'Living money for one student, one year (UK: 9 months). Tuition is extra, except Germany.', money, Math.max(...money.map(r => r[1])), false),
  'masters-cost-by-country': page('One year of a master’s abroad', 'Tuition, living and insurance. Low to high estimate, in rupees.', top, Math.max(...top.map(r => r[2])), true)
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
