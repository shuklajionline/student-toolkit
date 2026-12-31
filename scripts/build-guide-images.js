#!/usr/bin/env node
/* Draws the pictures of the student guides into images/guides/. Run: node scripts/build-guide-images.js
 * Every figure shown here also stands in the text of its guide; change both together. */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'images', 'guides');

const page = (title, sub, rows, note) => `<!DOCTYPE html><meta charset="utf-8"><style>
body{margin:0;width:1200px;background:#041341;color:#F2F7FF;font-family:"Hanken Grotesk",system-ui,Arial,sans-serif;padding:56px;box-sizing:border-box}
h1{font-size:58px;line-height:1.1;margin:0 0 10px}p{margin:0 0 30px;font-size:36px;color:#AFC1E0}
.r{display:flex;justify-content:space-between;align-items:center;gap:24px;background:#0B2163;border-radius:18px;padding:22px 30px;margin-bottom:14px;font-size:40px;line-height:1.25}
.r b{color:#8FD0FF;text-align:right;white-space:nowrap}footer{font-size:30px;color:#AFC1E0;margin-top:22px;line-height:1.4}</style>
<h1>${title}</h1><p>${sub}</p>${rows.map(([a, b]) => `<div class="r"><span>${a}</span><b>${b}</b></div>`).join('')}<footer>${note}<br>studenttoolkit.online</footer>`;

const charts = {
  'cgpa-to-percentage-by-university': page('CGPA 8.0 as a percentage', 'The rule your university writes, not one rule for India',
    [['VTU, 2022 scheme: CGPA × 10', '80%'], ['Anna University, R2021: × 10', '80%'], ['VIT: × 10', '80%'], ['KTU, 2019 scheme: × 10', '80%'], ['Old CBSE Class 10 formula: × 9.5', '76%'], ['Mumbai University, from 2026', 'no formula']], 'Sources are linked in the guide.'),
  'sgpa-needed-to-reach-7-cgpa': page('SGPA you need to move 6.5 to 7.0', 'Next semester of 20 credits',
    [['After 20 credits', '7.5'], ['After 40 credits', '8.0'], ['After 60 credits', '8.5'], ['After 80 credits', '9.0'], ['After 100 credits', '9.5']], '(7.0 × all credits − 6.5 × past credits) ÷ 20'),
  'ats-resume-one-page-order': page('One-page fresher resume', 'One column, top to bottom',
    [['1. Name and contact', 'phone, email, links'], ['2. Summary', 'optional, 2 lines'], ['3. Education', 'degree, years, marks'], ['4. Skills', 'grouped'], ['5. Projects', '2 to 4, with links'], ['6. Internships and work', 'anything real'], ['7. Achievements', 'ranks, certificates'], ['8. Positions of responsibility', 'with numbers']], 'No photo, no skill bars, no second column.'),
  'first-internship-30-day-plan': page('First internship: 30 days', 'For a student with no experience',
    [['Week 1: one small project', 'publish a link'], ['Week 2: resume and profiles', 'one page'], ['Week 3: apply', '25 + 10 emails'], ['Week 4: follow up, practise', '3 stories']], 'Our plan and rule of thumb, not an official figure.'),
};

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1200, height: 600 } });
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
    const size = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
    console.log(name, size.join('x'), (fs.statSync(path.join(OUT, name + '.webp')).size / 1024).toFixed(0) + ' KB');
  }
  await browser.close();
})();
