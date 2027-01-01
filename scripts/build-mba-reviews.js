#!/usr/bin/env node
/* Builds the MBA review pages listed in scripts/data/mba-reviews.js into colleges/mba/.
 *   node scripts/build-mba-reviews.js            pages only
 *   node scripts/build-mba-reviews.js --images   also redraw the fee-and-pay charts (needs Playwright)
 * Change a figure in the data file, then run with --images so the picture matches the text. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
// Reviews that carry the "2026 list not out" line under the figures (add a slug after checking it).
const NIRF_NOTE = ['iim-bangalore', 'iim-calcutta', 'iim-lucknow', 'iim-kozhikode', 'iim-indore'];
const { CHECKED, ISO, COLLEGES, COMPARE } = require('./data/mba-reviews.js');
const SITE = 'https://studenttoolkit.online';
if (!fs.existsSync(path.join(ROOT, 'reading.css'))) throw new Error('reading.css is missing: merge main first');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plain = s => String(s).replace(/<[^>]+>/g, '');
const lakh = n => '₹' + (Math.round(n * 100) / 100) + ' lakh';
const emi = l => { const r = 0.09 / 12, p = l * 1e5; return Math.round(p * r / (1 - Math.pow(1 + r, -84)) / 100) * 100; };
const a = ([url, text]) => `<a href="${url.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">${text}</a>`;
const img = c => `/images/colleges/${c.slug}-fee-and-pay.webp`;
const table = (head, rows) => `<div class="tbl"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const bars = c => [[c.feeBar, c.feeNum], ...(c.median ? [['Median pay a year', c.median]] : []), ['Average pay a year', c.average]];
const altText = c => `Bar chart for ${c.name}: ${bars(c).map(([n, v]) => `${n.toLowerCase()} ${lakh(v)}`).join(', ')}`;

const HEADER = `<a class="skip" href="#main">Skip to the review</a>
<header class="top solid" id="top">
<a class="logo" href="/">Student Toolkit</a>
<nav aria-label="Main"><a href="/colleges/">Colleges</a><a href="/study-abroad/">Study abroad</a><a href="/blog/">Guides</a></nav>
<a class="btn" href="/tools/">All tools</a>
<details class="menu"><summary>Menu</summary><div><a href="/tools/">All tools</a><a href="/tools/college-predictor.html">College predictor</a><a href="/colleges/">College reviews</a><a href="/study-abroad/">Study abroad</a><a href="/blog/">Guides</a></div></details>
</header>`;
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FOOTER = index.match(/<footer class="foot">[\s\S]*?<\/footer>/)[0]
  .replace(/<button[^>]*id="installBtn"[\s\S]*?<\/button>/, '')
  .replace(/<span>3D student[\s\S]*?<\/span>/, '<span>Fees and pay change. Confirm them with the college before you apply.</span>');

/* page-only: reading.css gives wide tables a minimum width; these small ones must fit a phone */
const CSS = `.sheet table{min-width:0}@media(max-width:600px){.sheet table{font-size:14px}.sheet th,.sheet td{padding:9px 7px}}`;

function page(c) {
  const url = `${SITE}/colleges/mba/${c.slug}.html`;
  const loan = c.feeNum, m = emi(loan);
  const faq = [...c.faq, [`What would an education loan for the ${c.name} fee cost each month?`, `${lakh(loan)} borrowed at 9% a year over 7 years is about ₹${m.toLocaleString('en-IN')} a month. The rate is our assumption; your bank's rate and the interest during the course change it.`]];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: c.title, description: c.desc, image: SITE + img(c), inLanguage: 'en-IN', datePublished: c.published, dateModified: c.checked ? c.checked[1] : ISO, mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'Student Toolkit', url: SITE + '/' }, publisher: { '@type': 'Organization', name: 'Student Toolkit', logo: { '@type': 'ImageObject', url: SITE + '/logo-icon.png' } },
      about: { '@type': 'CollegeOrUniversity', name: c.full, url: c.official[0] } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', SITE + '/'], ['Colleges', SITE + '/colleges/'], [c.name, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, t]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(t) } })) }];
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.desc)}">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">
<meta name="theme-color" content="#010614">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.desc)}">
<meta property="og:image" content="${SITE + img(c)}">
<meta property="og:image:alt" content="${esc(altText(c))}">
<meta property="og:site_name" content="Student Toolkit">
<meta name="twitter:card" content="summary_large_image">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
<link rel="manifest" href="/manifest.json?v=4">
<link rel="icon" href="/logo-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@100..150,400..900&family=Hanken+Grotesk:wght@400;600;700&display=swap">
<link rel="stylesheet" href="/ui.css?v=1">
<link rel="stylesheet" href="/reading.css?v=2">
<style>
${CSS}
</style>
</head>
<body class="read">
${HEADER}
<main id="main">
<div class="rhead"><div class="in">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/colleges/">Colleges</a> › ${c.name}</nav>
<h1>${c.h1}</h1>
<p class="dek">${c.lead}</p>
<div class="byline"><span>By <b>Student Toolkit</b></span><span>Last checked: <b>${c.checked ? c.checked[0] : CHECKED}</b></span><span><a href="/editorial-policy.html">How we check</a></span></div>
</div></div>
<div class="sheet"><div class="layout">
<nav class="toc" aria-label="On this page"><b>On this page</b><a href="#fees">Fees</a><a href="#placements">Placements</a><a href="#admission">${c.cutLabel}</a><a href="#compare">Compare</a><a href="#faq">Questions</a><a href="#sources">Sources</a></nav>
<article>
<section class="tldr" aria-label="Short answer"><h2>Short answer</h2><p>${c.verdict}</p></section>
<div class="stat-row">${c.facts.map(([k, v]) => `<div class="stat"><b>${v}</b><span>${k}</span></div>`).join('')}</div>

${NIRF_NOTE.includes(c.slug) ? '<p><small>NIRF 2025 is the latest published ranking: the 2026 list is not out (checked 2 January 2027).</small></p>\n\n' : ''}<h2 id="fees">${c.name} fees</h2>
<p>${c.feeIntro}</p>
${table(['What you pay', 'Amount'], c.fees)}
${c.feeNote ? `<p>${c.feeNote}</p>` : ''}
<h3>If you take a loan</h3>
<p>${lakh(loan)} at 9% a year over 7 years is about <strong>₹${m.toLocaleString('en-IN')} a month</strong>. The rate is our assumption. Interest that builds up during the course, food, travel and a laptop come on top. Pay in a placement report is before tax and often includes variable pay, so plan with less than the headline figure.</p>

<h2 id="placements">${c.name} placements</h2>
<p>${c.placeIntro}</p>
${table(['Measure', 'Figure'], c.placements)}
<figure><img src="${img(c)}" width="1200" height="${c.median ? 760 : 640}" loading="lazy" alt="${esc(altText(c))}"><figcaption>${c.caption}</figcaption></figure>
${c.sectors ? `<h3>${c.sectors.title}</h3>\n${table(['Sector', 'Share'], c.sectors.rows)}` : ''}
${c.placeNote ? `<p>${c.placeNote}</p>` : ''}${c.latest ? `\n<p><strong>How new is this?</strong> ${c.latest}${c.noNirf || c.slug === 'isb-hyderabad' ? '' : ' The NIRF 2025 rank is the latest we could confirm; we found no 2026 management list.'}</p>` : ''}

<h2 id="admission">${c.cutHead}</h2>
${c.admission.map(x => typeof x === 'string' ? `<p>${x}</p>` : table(x.head, x.rows)).join('\n')}

<h2>Good to know before you choose</h2>
<h3>In its favour</h3><ul>${c.pros.map(x => `<li>${x}</li>`).join('')}</ul>
<h3>Think about</h3><ul>${c.cons.map(x => `<li>${x}</li>`).join('')}</ul>

<h2 id="compare">How it compares</h2>
<p>Money is in ₹ lakh. Batches and ways of counting differ, so treat small gaps as no gap.</p>
${table(['Institute', 'Fee', 'Median pay', 'Average pay'], (c.compare || COMPARE).map(([slug, ...r]) => [slug === c.slug ? `<strong>${r[0]}</strong>` : `<a href="/colleges/mba/${slug}.html">${r[0]}</a>`, ...r.slice(1)]))}
<p>${c.compareNote || "* Reported by a third-party site, or for an earlier batch than the others. † ISB is a one-year course; its fee includes 18% GST as worked out by us. IIM Ahmedabad's average is the most its students could earn with all variable pay."}</p>
<p>Also see the <a href="/colleges/mba/xlri-jamshedpur.html">XLRI review</a>, the <a href="/colleges/mba/fms-delhi.html">FMS Delhi review</a> and our <a href="/blog/bba-mba-colleges-india.html">MBA college rankings</a>. Have a score already? Try the <a href="/tools/college-predictor.html">college predictor</a>.</p>

<h2 id="faq">Questions students ask</h2>
${faq.map(([q, t]) => `<details><summary>${q}</summary><p>${t}</p></details>`).join('\n')}

<h2 id="sources">Sources</h2>
<ul class="sources">${[...c.sources, ['https://www.nirfindia.org/Rankings/2025/ManagementRanking.html', NIRF_NOTE.includes(c.slug) || c.latest ? 'NIRF 2025 management ranking (latest published; the 2026 list is not out, checked 2 January 2027)' : 'NIRF 2025 management ranking (we found no 2026 management list)']].filter(s => !((c.slug === 'isb-hyderabad' || c.noNirf) && /nirf/.test(s[0]))).map(s => `<li>${a(s)}</li>`).join('')}</ul>
<p>These pages were read ${c.checked ? `between 30 December 2026 and ${c.checked[0]}` : 'on 30 and 31 December 2026'}, some only through search results. Open the official file before you pay anything. Found a mistake? <a href="/contact.html">Tell us</a>. See <a href="/editorial-policy.html">how we check information</a>.</p>
</article>
</div></div>
</main>
${FOOTER}
<script>
{const menu=document.querySelector('.menu');document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js?v=4').catch(()=>{}))}
</script>
</body>
</html>
`;
}

async function images() {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1200, height: 760 } });
  for (const c of COLLEGES) {
    const max = Math.max(...bars(c).map(r => r[1])), h = c.median ? 760 : 640;
    await p.setViewportSize({ width: 1200, height: h });
    await p.setContent(`<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;width:1200px;height:${h}px;background:#041341;color:#F2F7FF;font-family:"Hanken Grotesk",system-ui,Arial,sans-serif;padding:52px 56px;box-sizing:border-box}
h1{font-size:60px;line-height:1.1;margin:0 0 8px}p{margin:0 0 36px;font-size:36px;color:#AFC1E0}.r{margin-bottom:34px}.t{display:flex;justify-content:space-between;gap:20px;font-size:42px;margin-bottom:12px}.t b{color:#8FD0FF}
.b{height:44px;background:#020B2A;border-radius:12px}.b i{display:block;height:100%;background:#4C8BFF;border-radius:12px}.r:first-of-type i{background:#FFC27A}footer{font-size:30px;color:#AFC1E0}</style>
<h1>${c.name}: fee and pay</h1><p>${c.chartSub}</p>${bars(c).map(([n, v]) => `<div class="r"><div class="t"><span>${n}</span><b>${lakh(v)}</b></div><div class="b"><i style="width:${v / max * 100}%"></i></div></div>`).join('')}<footer>studenttoolkit.online · checked ${c.checked ? c.checked[0] : CHECKED}</footer>`);
    const png = (await p.screenshot()).toString('base64');
    const webp = await p.evaluate(async src => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; k.getContext('2d').drawImage(i, 0, 0); return k.toDataURL('image/webp', 0.86).split(',')[1]; }, png);
    fs.writeFileSync(path.join(ROOT, img(c)), Buffer.from(webp, 'base64'));
  }
  await browser.close();
}

(async () => {
  for (const c of COLLEGES) fs.writeFileSync(path.join(ROOT, 'colleges', 'mba', c.slug + '.html'), page(c));
  if (process.argv.includes('--images')) await images();
  console.log(COLLEGES.length + ' review pages written');
})();
