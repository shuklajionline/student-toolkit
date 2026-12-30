#!/usr/bin/env node
/* Draws the two pictures of the college directory (needs playwright and its Chromium).
 *   node scripts/build-directory-images.js
 * Run again when the AISHE file or the four check steps in build-directory.js change. */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const { rows } = require('./data/aishe-institutions.json');
const n = k => rows.filter(r => r[2] === k).length;
const page = body => `<body style="margin:0;width:1200px;height:900px;background:linear-gradient(160deg,#010614,#041341 55%,#0B2E86);color:#F2F7FF;font-family:'Hanken Grotesk',Arial,sans-serif;padding:44px 48px;box-sizing:border-box">${body}</body>`;
const h = t => `<div style="font-size:64px;font-weight:800;line-height:1.1;margin-bottom:28px">${t}</div>`;
const steps = [['Regulator’s list', 'Is the college and course on it?'], ['NIRF data file', 'Median salary, students placed'], ['NAAC grade', 'And is it still valid?'], ['Students', 'Where do recent graduates work?']];
const bars = [['Colleges', n('C')], ['Standalone institutions', n('S')], ['Universities', n('U')]];
const max = bars[0][1];
const pictures = {
  'check-college-before-admission': page(h('Check before you pay') + steps.map(([a, b], i) => `<div style="display:flex;gap:32px;align-items:center;height:162px;margin-bottom:18px;background:#06143A;border:2px solid #2B62D9;border-radius:24px;padding:0 30px"><div style="font-size:76px;font-weight:800;color:#8FD0FF">${i + 1}</div><div><div style="font-size:62px;font-weight:700">${a}</div><div style="font-size:50px;color:#D5E2F8">${b}</div></div></div>`).join('')),
  'aishe-institutions-india': page(h(`${rows.length.toLocaleString('en-IN')} institutions<br>in the AISHE directory`) + bars.map(([a, v]) => `<div style="margin-bottom:50px"><div style="display:flex;justify-content:space-between;font-size:48px;margin-bottom:14px"><span>${a}</span><b>${v.toLocaleString('en-IN')}</b></div><div style="height:54px;width:${v / max * 100}%;background:#4C8BFF;border-radius:12px"></div></div>`).join('') + '<div style="font-size:34px;color:#AFC1E0">Source: AISHE, Ministry of Education</div>')
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  for (const [name, html] of Object.entries(pictures)) {
    await p.setContent(html);
    const png = (await p.screenshot()).toString('base64');
    const webp = await p.evaluate(async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = 1200; c.height = 900; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .86).split(',')[1]; }, 'data:image/png;base64,' + png);
    fs.writeFileSync(path.join(ROOT, 'images', 'directory', name + '.webp'), Buffer.from(webp, 'base64'));
  }
  await b.close();
})();
