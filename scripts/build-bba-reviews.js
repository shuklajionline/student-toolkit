#!/usr/bin/env node
// Writes the 8 BBA reviews in colleges/bba/ from scripts/bba-review-data.js.
// Usage: node scripts/build-bba-reviews.js [--images]   (--images also redraws the charts; needs playwright and ImageMagick)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), SITE = 'https://studenttoolkit.online';
const pages = require('./bba-review-data.js');
const DATE = '2026-12-31', SHOWN = '31 December 2026';
const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const header = home.match(/<header class="top"[\s\S]*?<\/header>/)[0].replace('class="top" id="top"', 'class="top solid" id="top"');
const footer = home.match(/<footer class="foot">[\s\S]*?<\/footer>/)[0]
  .replace(/<button class="btn alt" id="installBtn"[^>]*>[^<]*<\/button>/, '')
  .replace(/<span>3D student:[\s\S]*?<\/span>/, '<span>Fees and placement figures change. Confirm them with the college before you apply. <a href="/editorial-policy.html"><u>How we check</u></a></span>');
const shared = fs.existsSync(path.join(ROOT, 'reading.css'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const fmt = (v, c) => c.unit ? v + c.unit : String(v);

function chartHtml(c) {
  const body = c.steps
    ? c.steps.map((t, i) => `<div class="s"><b>${i + 1}</b><span>${t}</span></div>`).join('')
    : c.bars.map(([l, v]) => `<div class="r"><div class="l"><span>${l}</span><b>${fmt(v, c)}</b></div><div class="t"><i style="width:${v / c.max * 100}%"></i></div></div>`).join('');
  return `<!doctype html><meta charset="utf-8"><style>body{margin:0;width:1200px;padding:52px 56px;box-sizing:border-box;background:#06143A;color:#F2F7FF;font:40px/1.3 "Hanken Grotesk",Arial,sans-serif}h1{font-size:52px;line-height:1.15;margin:0 0 12px}p{color:#AFC1E0;margin:0 0 30px;font-size:34px}.r{margin:0 0 20px}.l{display:flex;justify-content:space-between;gap:24px}.t{height:22px;background:#0B1A3D;border-radius:11px}i{display:block;height:22px;border-radius:11px;background:#4C8BFF}.s{display:flex;gap:30px;align-items:center;background:#0B1A3D;border-radius:20px;padding:28px 32px;margin:0 0 20px;font-size:42px}.s b{font-size:56px;color:#8FD0FF}small{display:block;color:#AFC1E0;font-size:30px;margin-top:26px}</style><h1>${c.title}</h1><p>${c.note}</p>${body}<small>studenttoolkit.online · checked ${SHOWN}</small>`;
}

async function images() {
  const { chromium } = require('playwright');
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1200, height: 400 } });
  fs.mkdirSync(path.join(ROOT, 'images/colleges'), { recursive: true });
  for (const d of pages) {
    await pg.setContent(chartHtml(d.chart));
    const png = path.join(require('os').tmpdir(), d.chart.file + '.png');
    await pg.screenshot({ path: png, fullPage: true });
    execFileSync('convert', [png, '-quality', '82', path.join(ROOT, 'images/colleges', d.chart.file + '.webp')]);
  }
  await b.close();
}

// width and height of a lossy WebP (VP8)
const size = f => { const b = fs.readFileSync(f); return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
const table = rows => `<div class="scroll" tabindex="0" role="region" aria-label="Table, scrolls sideways"><table><thead><tr>${rows[0].map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const CSS = `.rv-head{padding:112px var(--gut) 48px;background:linear-gradient(180deg,#041341,#010614)}.rv-head .in,.rv-body .in{max-width:860px}.rv-head h1{font-weight:850;font-size:clamp(29px,4.6vw,52px);line-height:1.08;overflow-wrap:anywhere}.crumb{font-size:15px;color:var(--dim);margin-bottom:18px}.crumb a{text-decoration:underline}.checked{color:var(--dim);font-size:15px;margin-top:18px}
.facts{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--line);border-radius:16px;overflow:hidden;margin-top:28px}.facts div{background:#06143A;padding:16px}.facts dt{color:var(--dim);font-size:14px}.facts dd{font-weight:700;font-size:20px;line-height:1.25;margin-top:4px}.facts small{display:block;color:var(--dim);font-size:13px;font-weight:400}
.rv-body{background:#F2F6FF;color:#04123A;padding:44px var(--gut) 72px;--dim:#3C4E78}.rv-body h2{font-size:clamp(24px,3vw,34px);margin:44px 0 14px}.rv-body h2:first-child{margin-top:0}.rv-body h3{margin:22px 0 8px}.rv-body p{margin:0 0 14px}.rv-body a{color:#0B4FE0;text-decoration:underline;overflow-wrap:anywhere}.rv-body :focus-visible{outline-color:#0B4FE0}
.verdict{border-left:5px solid #1F6BFF;background:#fff;border-radius:0 14px 14px 0;padding:18px 22px;font-size:19px}
.scroll{overflow-x:auto;margin:0 0 14px;background:#fff;border-radius:14px}table{border-collapse:collapse;width:100%;font-size:16px}th,td{padding:11px 14px;text-align:left;border-bottom:1px solid #04123A1F;vertical-align:top}thead th{background:#DCE7FF}
figure{margin:20px 0 26px}figure img{border-radius:16px;width:100%}figcaption{color:var(--dim);font-size:15px;margin-top:8px}
.pc{display:grid;grid-template-columns:1fr 1fr;gap:18px}.pc div{background:#fff;border-radius:14px;padding:18px 20px}.rv-body .pc ul,.rv-body .more{list-style:disc;padding-left:20px}.pc li,.more li{margin-bottom:8px}
details.q{border-top:1px solid #04123A2E;padding:4px 0}details.q summary{cursor:pointer;font-weight:700;padding:12px 0;min-height:44px}
@media(max-width:700px){.facts{grid-template-columns:1fr 1fr}.pc{grid-template-columns:1fr}.facts dd{font-size:18px}}`;

function page(d) {
  const url = `${SITE}/colleges/bba/${d.slug}.html`, img = `/images/colleges/${d.chart.file}.webp`;
  const [w, h] = size(path.join(ROOT, img));
  const alt = d.chart.steps ? `${d.chart.title}. ${d.chart.steps.join('. ')}.` : `${d.chart.title}: ${d.chart.bars.map(([l, v]) => l + ' ' + fmt(v, d.chart)).join(', ')}`;
  const fig = `<figure><img src="${img}" width="${w}" height="${h}" loading="lazy" alt="${esc(alt)}"><figcaption>${d.chart.note}</figcaption></figure>`;
  const sections = d.sections.map(([t, html, tables]) => `<h2>${t}</h2>\n${html.replace('{chart}', fig).replace(/\{table:(\w+)\}/g, (_, k) => table(tables[k]))}`).join('\n');
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: d.title, description: d.desc, image: SITE + img, datePublished: '2026-03-13', dateModified: DATE, mainEntityOfPage: url, author: { '@type': 'Organization', name: 'Student Toolkit', url: SITE + '/' }, publisher: { '@type': 'Organization', name: 'Student Toolkit' }, about: { '@type': 'CollegeOrUniversity', name: d.name } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', SITE + '/'], ['College reviews', SITE + '/colleges/'], [d.short, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  ];
  const others = pages.filter(o => o !== d).map(o => `<li><a href="/colleges/bba/${o.slug}.html">${o.short} review</a></li>`).join('');
  return `<!DOCTYPE html>
<!-- Made by scripts/build-bba-reviews.js: edit scripts/bba-review-data.js, not this file. -->
<html lang="en-IN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(d.title)}</title>
<meta name="description" content="${esc(d.desc)}">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">
<meta name="theme-color" content="#010614">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(d.title)}">
<meta property="og:description" content="${esc(d.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE + img}">
<meta property="og:site_name" content="Student Toolkit">
<meta name="twitter:card" content="summary_large_image">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
<link rel="icon" href="/logo-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@100..150,400..900&family=Hanken+Grotesk:wght@400;600;700&display=swap">
<link rel="stylesheet" href="/ui.css?v=1">
<style>${CSS}</style>
</head>
<body>
<a class="skip" href="#main">Skip to the review</a>
${header.replace('<a href="#faq">', '<a href="#faq">')}
<main id="main">
<div class="rv-head"><div class="in">
<p class="crumb"><a href="/">Home</a> / <a href="/colleges/">College reviews</a> / ${d.short}</p>
<h1>${d.h1}</h1>
<p class="lead">${d.lead}</p>
<dl class="facts">${d.facts.map(([k, v, y]) => `<div><dt>${k}</dt><dd>${v}${y ? `<small>${y}</small>` : ''}</dd></div>`).join('')}</dl>
<p class="checked">Last checked: ${SHOWN}. Sources are linked next to each figure. No college pays for a review.</p>
</div></div>
<div class="rv-body"><div class="in">
<p class="verdict"><strong>Our view:</strong> ${d.verdict}</p>
<h2>Good and not so good</h2>
<div class="pc"><div><h3>Good</h3><ul>${d.good.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h3>Watch out</h3><ul>${d.bad.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
${sections}
<h2 id="faq">Questions students ask</h2>
${d.faq.map(([q, a]) => `<details class="q"><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
<h2>Other BBA and BMS reviews</h2>
<ul class="more">${others}</ul>
<p>Also useful: <a href="/tools/college-predictor.html">college predictor</a>, <a href="/blog/how-to-check-college-is-genuine.html">how to check a college is genuine</a> and the <a href="${d.url}" target="_blank" rel="noopener">official website of this college</a>. Found a wrong figure? <a href="/contact.html">Tell us</a>.</p>
</div></div>
</main>
${footer}
</body>
</html>
`;
}

(async () => {
  if (process.argv.includes('--images')) await images();
  for (const d of pages) fs.writeFileSync(path.join(ROOT, 'colleges/bba', d.slug + '.html'), page(d));
  console.log('wrote', pages.length, 'reviews', shared ? '(reading.css exists: see note)' : '');
})();
