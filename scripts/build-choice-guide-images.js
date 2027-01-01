// Pictures for the college choice guides. node scripts/build-choice-guide-images.js
// The figures also stand in the text of the pages; change both together.
const path = require('path'), fs = require('fs'), os = require('os');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'images/guides');
// college, total fee, median yearly pay (₹ lakh), note
const MBA = [['IIM Calcutta', 27, 35, 'reported'], ['IIM Bangalore', 26, 34.75], ['IIM Ahmedabad', 27.5, 37, 'pay reported'], ['IIM Lucknow', 20.75, 32.9], ['XLRI', 30.6, 29, 'pay reported'], ['SPJIMR', 24.86, 34, 'fee indicative'], ['MDI Gurgaon', 26.55, 29], ['SIBM Pune', 26.2, 27, 'academic fee'], ['IIM Kozhikode', 23.5, 27.5, 'fee reported'], ['IIM Indore', 25.16, 25]];
const bar = (label, v, max, cls) => `<div class="t"><i class="${cls}" style="width:${v / max * 100}%"></i><b>${label}</b></div>`;
const name = m => `<h2>${m[0]}${m[3] ? ` <em>(${m[3]})</em>` : ''}</h2>`;
const steps = list => list.map((t, i) => `<div class="s"><b>${i + 1}</b><span><strong>${t[0]}</strong>${t[1]}</span></div>`).join('');
const pictures = [
  ['mba-fee-vs-median-pay', 'MBA: total fee and median yearly pay', 'Blue: whole course fee. Light: median pay a year, before tax. ₹ lakh.',
    [...MBA].sort((a, b) => b[2] - a[2]).map(m => name(m) + bar(m[1], m[1], 46, '') + bar(m[2], m[2], 46, 'p')).join('')],
  ['mba-payback-fee-over-median', 'Fee ÷ median pay, in years', 'Before tax, living cost and loan interest. A lower number is better.',
    MBA.map(m => [m, m[1] / m[2]]).sort((a, b) => a[1] - b[1]).map(([m, y]) => name(m) + bar(y.toFixed(2), y, 1.25, '')).join('')],
  ['bba-college-warning-signs', 'BBA college: five warning signs', 'And the question that tests each one.',
    steps([['“100% placement”', 'How many were placed, at what median pay?'], ['Unclear degree', 'Which university’s name is on it?'], ['“Pay today”', 'Why can I not compare first?'], ['Growing fees', 'Total for all years, signed?'], ['No real work', 'Where did students intern last year?']])],
  ['college-check-in-6-steps', 'Check a college in 6 steps', 'Before you pay any fee.',
    steps([['University', 'On UGC’s lists, not on the fake list'], ['Course approval', 'AICTE, NMC, BCI or other regulator'], ['Quality', 'NAAC grade, validity, NIRF data'], ['Placements', 'Median pay and number placed'], ['Money', 'Full fee and refund rule in writing'], ['People', 'Talk to students and graduates']])]
];
const CSS = 'body{margin:0;width:1200px;padding:52px 56px;box-sizing:border-box;background:#06143A;color:#F2F7FF;font:38px/1.3 "Hanken Grotesk",Arial,sans-serif}h1{font-size:54px;line-height:1.15;margin:0 0 12px}p{color:#AFC1E0;margin:0 0 30px;font-size:34px}h2{font-size:36px;margin:18px 0 6px}em{color:#AFC1E0;font-weight:400;font-style:normal;font-size:30px}.t{display:flex;align-items:center;gap:16px;margin:0 0 6px}.t b{font-size:32px}i{height:28px;border-radius:14px;background:#4C8BFF;flex:0 0 auto}i.p{background:#8FD0FF}.s{display:flex;gap:32px;align-items:center;background:#0B1A3D;border-radius:20px;padding:28px 32px;margin:0 0 20px}.s>b{font-size:60px;color:#8FD0FF}strong{display:block;font-size:44px}small{display:block;color:#AFC1E0;font-size:30px;margin-top:26px}';
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1200, height: 400 } });
  fs.mkdirSync(OUT, { recursive: true });
  for (const [file, title, note, body] of pictures) {
    await pg.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style><h1>${title}</h1><p>${note}</p>${body}<small>studenttoolkit.online · checked 2 January 2027</small>`);
    const png = path.join(os.tmpdir(), file + '.png'), webp = path.join(OUT, file + '.webp');
    await pg.screenshot({ path: png, fullPage: true });
    execFileSync('convert', [png, '-quality', '82', webp]);
    const d = fs.readFileSync(webp);
    console.log(file, d.readUInt16LE(26) & 0x3fff, d.readUInt16LE(28) & 0x3fff, Math.round(d.length / 1024) + ' KB');
  }
  await b.close();
})();
