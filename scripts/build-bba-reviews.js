#!/usr/bin/env node
// Writes the 8 BBA reviews in colleges/bba/ from scripts/bba-review-data.js.
// Usage: node scripts/build-bba-reviews.js [--images]   (--images also redraws the charts; needs playwright and ImageMagick)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), SITE = 'https://studenttoolkit.online';
const pages = require('./bba-review-data.js');
const DATE = '2026-12-31', SHOWN = '31 December 2026';
// a page checked again later carries its own date in the data file
const longDate = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const header = home.match(/<header class="top"[\s\S]*?<\/header>/)[0].replace(' id="top"', '');
const footer = home.match(/<footer class="foot">[\s\S]*?<\/footer>/)[0]
  .replace(/<button class="btn alt" id="installBtn"[^>]*>[^<]*<\/button>/, '')
  .replace(/<span>3D student:[\s\S]*?<\/span>/, '<span>Fees and placement figures change. Confirm them with the college before you apply. <a href="/editorial-policy.html"><u>How we check</u></a></span>');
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
const table = rows => `<div class="tbl" tabindex="0" role="region" aria-label="Table, scrolls sideways"><table><thead><tr>${rows[0].map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
// Shared look comes from /ui.css and /reading.css; only the small-phone table width is set here.
const CSS = `.sheet .stat b{font-size:21px}@media(max-width:560px){.sheet table{min-width:0;font-size:14.5px}.sheet th,.sheet td{padding:9px 8px}}`;
const id = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function page(d) {
  const url = `${SITE}/colleges/bba/${d.slug}.html`, img = `/images/colleges/${d.chart.file}.webp`;
  const [w, h] = size(path.join(ROOT, img));
  const alt = d.chart.steps ? `${d.chart.title}. ${d.chart.steps.join('. ')}.` : `${d.chart.title}: ${d.chart.bars.map(([l, v]) => l + ' ' + fmt(v, d.chart)).join(', ')}`;
  const fig = `<figure><img src="${img}" width="${w}" height="${h}" loading="lazy" alt="${esc(alt)}"><figcaption>${d.chart.note}</figcaption></figure>`;
  const toc = [['view', 'Our view'], ...d.sections.map(([t]) => [id(t), t]), ['faq', 'Questions']];
  const sections = d.sections.map(([t, html, tables]) => `<h2 id="${id(t)}">${t}</h2>\n${html.replace('{chart}', fig).replace(/\{table:(\w+)\}/g, (_, k) => table(tables[k]))}`).join('\n');
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: d.title, description: d.desc, image: SITE + img, datePublished: '2026-03-13', dateModified: d.checked || DATE, mainEntityOfPage: url, author: { '@type': 'Organization', name: 'Student Toolkit', url: SITE + '/' }, publisher: { '@type': 'Organization', name: 'Student Toolkit' }, about: { '@type': 'CollegeOrUniversity', name: d.name } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', SITE + '/'], ['College reviews', SITE + '/colleges/'], [d.short, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
  ];
  const others = pages.filter(o => o !== d).map(o => `<a href="/colleges/bba/${o.slug}.html"><b>${o.short} review</b></a>`).join('');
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
<link rel="stylesheet" href="/reading.css?v=1">
<style>${CSS}</style>
</head>
<body class="read">
<a class="skip" href="#content">Skip to the review</a>
${header}
<main id="content">
<div class="rhead"><div class="in">
<div class="crumbs"><a href="/">Home</a> › <a href="/colleges/">College reviews</a> › ${d.short}</div>
<h1>${d.h1}</h1>
<p class="dek">${d.lead}</p>
<div class="byline"><span>By <b>Student Toolkit</b></span><span>Last checked: <b>${d.checked ? longDate(d.checked) : SHOWN}</b></span><span>No college pays for a review</span><span><a href="/editorial-policy.html">How we check</a></span></div>
</div></div>
<div class="sheet">
<div class="layout">
<nav class="toc" aria-label="Contents"><b>On this page</b>${toc.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</nav>
<article>
<div class="stat-row">${d.facts.map(([k, v, y]) => `<div class="stat"><span>${k}</span><b>${v}</b>${y ? `<span>${y}</span>` : ''}</div>`).join('')}</div>
<div class="box info" id="view"><span class="t">Our view</span><p>${d.verdict}</p></div>
<div class="grid2"><div class="card do"><h3>Good</h3><ul>${d.good.map(x => `<li>${x}</li>`).join('')}</ul></div><div class="card dont"><h3>Watch out</h3><ul>${d.bad.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
${sections}
<h2 id="faq">Questions students ask</h2>
${d.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
<p>Sources are linked next to each figure. Also useful: <a href="/tools/college-predictor.html">college predictor</a>, <a href="/blog/how-to-check-college-is-genuine.html">how to check a college is genuine</a> and the <a href="${d.url}" target="_blank" rel="noopener">official website of this college</a>. Found a wrong figure? <a href="/contact.html">Tell us</a>.</p>
</article>
</div>
<div class="related"><h2>Other BBA and BMS reviews</h2><div class="rgrid">${others}</div></div>
</div>
</main>
${footer}
</body>
</html>
`;
}

(async () => {
  if (process.argv.includes('--images')) await images();
  for (const d of pages) fs.writeFileSync(path.join(ROOT, 'colleges/bba', d.slug + '.html'), page(d));
  console.log('wrote', pages.length, 'reviews');
})();
