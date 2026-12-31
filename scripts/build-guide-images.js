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
  'education-loan-emi-moratorium': page('₹40 lakh loan: two EMIs', '10.5% a year, repaid over 10 years after a 2-year course',
    [['Interest paid while studying', '₹54,000 a month'], ['Interest not paid, added to loan', '₹65,300 a month'], ['Total interest, paid as you go', '₹33.2 lakh'], ['Total interest, left unpaid', '₹38.4 lakh']], 'Our calculation, loan disbursed in two halves. Your lender’s figures will differ.'),
  'btech-check-before-you-pay': page('BTech: check before you pay', 'Five questions for any engineering college',
    [['1. Approved by AICTE?', 'check the list'], ['2. University on the UGC fake list?', 'check the list'], ['3. Median pay, not highest?', 'ask in writing'], ['4. Placed out of the whole batch?', 'ask both numbers'], ['5. Total fee for 4 years?', 'with hostel']], 'A checklist, not a ranking.'),
  'war-and-schooling-un-figures': page('War and school: UN figures, 2026', 'Each place is counted differently, so do not add them up',
    [['Gaza: school buildings damaged', 'nearly 98%'], ['Yemen: children out of school', '3.2 million'], ['Syria: children out of school', '2.45 million +'], ['Lebanon: schools damaged or destroyed', '352 +']], 'UNICEF figures; sources and dates are in the guide.'),
  'upsc-cse-three-stages': page('UPSC Civil Services: three stages', 'Marks as in the 2025 and 2026 notices',
    [['1. Prelims: General Studies I', '200'], ['Prelims: CSAT, pass with 33%', '200'], ['2. Mains: counted written papers', '1750'], ['3. Interview', '275'], ['Final rank is out of', '2025']], 'Prelims marks are not added to the rank.'),
  'btech-branch-choice-checks': page('Choosing a BTech branch', 'Five checks for each branch and college',
    [['1. Do you want these subjects?', 'read the syllabus'], ['2. What is taught?', 'course list'], ['3. Can you change later?', 'often no'], ['4. Who got placed?', 'that branch'], ['5. What does it cost?', '4 years']], 'A checklist, not a ranking.'),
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
