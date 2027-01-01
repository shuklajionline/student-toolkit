/* The Study Abroad Finder page (tools/study-abroad-finder.html) in the site design (ui.css).
   Called by build-study-abroad.js. Header and footer are copied from the salary calculator page. */
'use strict';
const fs = require('fs');
const path = require('path');

module.exports = function hub(x) {
  const { D, C, MAIN, MBBS, YEAR, SITE, ROOT, esc, attr, yr, range, lakh, loc, inr, flag, pswShort, prWord, guideTitle, faqLd, faqHtml, breadcrumbLd, jsonld, cheapest, byPsw, noIelts, prStrong } = x;
  const url = `${SITE}/tools/study-abroad-finder.html`;
  const human = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const CHECKED = human(D.CHECKED), REVIEWED = human(D.REVIEWED);
  const V = D.VERSION;
  const BY = s => C.find(c => c.slug === s);
  const rs = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const money = D.MONEY.map(m => ({ ...m, c: BY(m.slug), rupees: inr(m.amount, BY(m.slug).cur) }));
  const m = label => money.find(r => r.label === label);
  const IMG1 = '/images/study-abroad/student-visa-money-in-rupees.webp';
  const IMG2 = '/images/study-abroad/masters-cost-by-country.webp';
  const size = f => { const b = fs.readFileSync(path.join(ROOT, f)); // WebP canvas size
    const t = b.toString('ascii', 12, 16);
    return t === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : t === 'VP8L' ? [1 + (b.readUInt32LE(21) & 0x3fff), 1 + ((b.readUInt32LE(21) >> 14) & 0x3fff)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
  const [w1, h1] = size(IMG1), [w2, h2] = size(IMG2);

  const title = `Study Abroad Finder ${YEAR}: Compare Country Costs in ₹`;
  const desc = `Pick your budget and course and see which of ${C.length} countries fit, with yearly cost in ₹, visa money to show, work rules and scholarships. Free, no sign-up.`;
  const faqs = [
    ['Which country should I choose to study abroad?', 'There is no one best country. It depends on your yearly budget, your course, whether you want to work there after the degree, and the language you can work in. Put those into the finder and it ranks the countries for you. Treat the rank as a shortlist, then read each country guide and the university pages.'],
    ['How much money must I show for a student visa, in rupees?', `For one student, living money for one year: UK ${lakh(m('UK, outside London').rupees)} outside London or ${lakh(m('UK, London').rupees)} in London (9 months), Canada ${lakh(m('Canada (not Quebec)').rupees)}, Australia ${lakh(m('Australia').rupees)}, New Zealand ${lakh(m('New Zealand').rupees)}, Germany ${lakh(m('Germany (blocked account)').rupees)}, Ireland ${lakh(m('Ireland').rupees)}, France ${lakh(m('France').rupees)}. Except for Germany, add your unpaid first-year tuition; Canada and Australia also ask for travel money. Rupee figures use rates of 29 December 2026.`],
    ['Which is the cheapest country to study abroad for Indian students?', `By our ranges for tuition, living and insurance, the lowest for a master’s are ${cheapest.slice(0, 4).map(c => `${c.name} (from about ${lakh(yr(c, 'pg', 'min'))} a year)`).join(', ')}. These ranges were reviewed on ${REVIEWED}; your university can cost more.`],
    ['Which countries give the longest work visa after study?', `${byPsw.slice(0, 6).map(c => `${c.name} (${pswShort(c)})`).join(', ')}. The UK Graduate visa is 18 months, not 2 years, for bachelor’s and master’s graduates who apply from 1 January ${YEAR}.`],
    ['Can I study abroad without IELTS?', `Often yes. Some universities in ${noIelts.slice(0, 8).map(c => c.short).join(', ')} and elsewhere waive it for high Class 12 English marks or an English-medium degree, and many accept Duolingo, PTE or TOEFL. Some visas still need a test, so check both the university and the visa page.`],
    ['Do I pay TCS when I send fees abroad?', 'There is no TCS on money sent from an education loan of a specified financial institution. If you pay from your own funds, TCS is 2% on the amount above ₹10 lakh in a financial year, and you can claim it back in your income tax return.'],
    ['Do I need a consultant to study abroad?', 'No. You can apply to universities, for scholarships and for the visa yourself using the official links in each country guide. If you use an agent, ask what universities pay them and never pay for “guaranteed” admission or visas.']
  ];

  const cards = C.map(c => `
<article class="cc" data-slug="${c.slug}">
  <div class="cc-h">${flag(c)}<div><h3><a href="/study-abroad/${c.page}">${esc(c.mbbs ? c.short : c.name)}</a></h3><small>${esc(c.region)}${c.mbbs ? ' · Medicine' : ''}</small></div></div>
  <p>${esc(c.tagline)}</p>
  <div class="kv">
    <span>${c.mbbs ? 'MBBS' : 'Master’s'}, a year</span><b>${c.mbbs ? range(c, 'ug') : range(c, 'pg')}</b>
    <span>Work after study</span><b>${pswShort(c)}</b>
    <span>Part-time</span><b>${c.work.hours ? (c.work.hours >= 40 ? 'No weekly cap' : c.work.hours + ' hrs/wk') : 'Very limited'}</b>
    <span>IELTS</span><b>${c.english.ielts[0] ? c.english.ielts[0] + '–' + c.english.ielts[1] + (c.english.waiver ? ' · waivers' : '') : 'NEET instead'}</b>
  </div>
  <div class="cc-a"><a class="btn sm" href="/study-abroad/${c.page}">Full guide</a><button type="button" class="btn sm ghost" data-calc="${c.slug}">Cost in ₹</button><button type="button" class="btn sm ghost" data-cmp="${c.slug}" aria-pressed="false">Compare</button><button type="button" class="btn sm ghost star" data-star="${c.slug}" aria-pressed="false">☆ Save</button></div>
</article>`).join('');

  const moneyTable = `<div class="tbl-wrap"><table class="stack"><thead><tr><th scope="col">Country</th><th scope="col">Living money to show</th><th scope="col">In rupees</th><th scope="col">Tuition on top?</th><th scope="col">Source</th></tr></thead><tbody>
${money.map(r => `<tr><th scope="row">${esc(r.label)}</th><td>${loc(r.amount, r.c.cur)}<small>${esc(r.note)}</small></td><td class="num">${rs(r.rupees)}</td><td>${r.tuition ? 'Yes, unpaid first-year fees' : 'No, living money only'}</td><td><a href="${attr(r.url)}" rel="noopener">${r.official ? 'Official page' : 'Official page (amount taken from reports, confirm it there)'}</a></td></tr>`).join('\n')}
</tbody></table></div>`;

  const table = `<div class="tbl-wrap" tabindex="0" role="region" aria-label="Cost table, scrolls sideways"><table class="wide">
<thead><tr><th scope="col">Country</th><th scope="col">Master’s, a year</th><th scope="col">Bachelor’s, a year</th><th scope="col">Work after study</th><th scope="col">Part-time</th><th scope="col">Visa fee</th><th scope="col">IELTS</th><th scope="col">PR outlook</th></tr></thead><tbody>
${MAIN.map(c => `<tr><th scope="row"><a href="/study-abroad/${c.page}">${esc(c.name)}</a></th><td class="num">${range(c, 'pg')}</td><td class="num">${range(c, 'ug')}</td><td>${pswShort(c)}</td><td>${c.work.hours >= 40 ? 'No cap' : c.work.hours + ' hrs/wk'}</td><td>${c.visa.fee ? loc(c.visa.fee, c.cur) : 'Varies'}</td><td>${c.english.ielts[0]}–${c.english.ielts[1]}</td><td>${prWord(c.pr.level)}</td></tr>`).join('\n')}
</tbody></table></div>`;

  const fieldOpts = Object.entries(D.FIELDS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  const schema = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Study Abroad Finder for Indian Students', url, description: desc, image: SITE + IMG1, applicationCategory: 'EducationalApplication', operatingSystem: 'Any (web browser)', inLanguage: 'en-IN', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, dateModified: D.CHECKED, publisher: { '@type': 'Organization', name: 'Student Toolkit', url: SITE + '/', logo: SITE + '/logo-icon.png' } },
    faqLd(faqs),
    breadcrumbLd([['Home', SITE + '/'], ['Tools', SITE + '/tools/'], ['Study Abroad Finder', url]]),
    { '@context': 'https://schema.org', '@type': 'ItemList', name: `Study abroad country guides for Indian students ${YEAR}`, itemListElement: C.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: guideTitle(c), url: `${SITE}/study-abroad/${c.page}` })) }
  ];

  const chrome = fs.readFileSync(path.join(ROOT, 'tools/salary-calculator.html'), 'utf8');
  const part = re => { const r = chrome.match(re); if (!r) throw new Error('header or footer not found in the salary page'); return r[0]; };
  const header = part(/<header class="top[\s\S]*?<\/header>/), footer = part(/<footer class="foot">[\s\S]*?<\/footer>/);

  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="UTF-8">
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-J60HJ54DY0"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-J60HJ54DY0');</script>
<!-- Meta Pixel -->
<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1248976636881567');fbq('track','PageView');</script>
<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=1248976636881567&ev=PageView&noscript=1" alt=""></noscript>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${attr(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-IN" href="${url}">
<link rel="alternate" hreflang="x-default" href="${url}">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Student Toolkit">
<meta property="og:locale" content="en_IN">
<meta property="og:image" content="${SITE}${IMG1}">
<meta property="og:image:width" content="${w1}">
<meta property="og:image:height" content="${h1}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@StudentToolkitIN">
<meta name="theme-color" content="#010614">
<link rel="icon" href="/logo-icon.png">
<link rel="apple-touch-icon" href="/logo-icon.png">
<link rel="manifest" href="/manifest.json?v=4">
${schema.map(jsonld).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@100..150,400..900&family=Hanken+Grotesk:wght@400;600;700&display=swap">
<link rel="stylesheet" href="/ui.css?v=1">
<link rel="stylesheet" href="/study-abroad/finder.css?v=${V}">
</head>
<body>
<a class="skip" href="#tool">Skip to the finder</a>
${header}
<main>
<section class="band first" id="tool"><div class="in">
<h1>Study abroad finder: which country fits your budget?</h1>
<p class="lead">Choose what you can spend and what you want. ${C.length} countries are ranked for you, with costs in rupees.</p>
<noscript><p class="note">The finder needs JavaScript. The tables below work without it.</p></noscript>
<div class="tabs" role="tablist" aria-label="Study abroad tools">
  <button type="button" class="tab" role="tab" data-tab="match" aria-selected="true">Find my country</button>
  <button type="button" class="tab" role="tab" data-tab="plan" aria-selected="false">My plan</button>
  <button type="button" class="tab" role="tab" data-tab="calc" aria-selected="false">Cost and loan</button>
  <button type="button" class="tab" role="tab" data-tab="compare" aria-selected="false">Compare</button>
  <button type="button" class="tab" role="tab" data-tab="schol" aria-selected="false">Scholarships</button>
  <button type="button" class="tab" role="tab" data-tab="docs" aria-selected="false">Documents</button>
</div>

<div class="panel on" id="p-match" role="tabpanel"><div class="split">
  <form id="matchForm" class="box">
    <div class="field"><label for="mLevel">I want to study</label><select id="mLevel"><option value="pg">Master’s / MS / MBA</option><option value="ug">Bachelor’s (after Class 12)</option><option value="mbbs">MBBS / Medicine</option></select></div>
    <div class="field"><label for="mBudget">Budget a year, tuition and living: <span id="mBudgetOut">₹25 lakh</span></label><input type="range" id="mBudget" min="3" max="80" step="1" value="25"></div>
    <div class="row">
      <div class="field"><label for="mField">Course</label><select id="mField"><option value="">Any field</option>${fieldOpts}</select></div>
      <div class="field"><label for="mIelts">English test</label><select id="mIelts"><option value="">Not decided</option><option value="none">No IELTS, want a waiver</option><option value="5.5">IELTS 5.5</option><option value="6">IELTS 6.0</option><option value="6.5">IELTS 6.5</option><option value="7">IELTS 7.0+</option></select></div>
    </div>
    <fieldset class="field"><legend>What matters most? Pick any</legend><div class="chips">
      <label class="chip"><input type="checkbox" name="pri" value="cost"> Low cost</label>
      <label class="chip"><input type="checkbox" name="pri" value="psw" checked> Work visa after study</label>
      <label class="chip"><input type="checkbox" name="pri" value="pr"> Settling there (PR)</label>
      <label class="chip"><input type="checkbox" name="pri" value="work"> Part-time job</label>
      <label class="chip"><input type="checkbox" name="pri" value="english"> English-speaking</label>
      <label class="chip"><input type="checkbox" name="pri" value="near"> Close to India</label>
      <label class="chip"><input type="checkbox" name="pri" value="schol"> Scholarships</label>
    </div></fieldset>
    <button class="btn" type="submit">Show my countries</button>
  </form>
  <div id="matchOut" class="res" aria-live="polite"></div>
</div></div>

<div class="panel box" id="p-calc" role="tabpanel">
  <h2>Cost and education loan calculator</h2>
  <div class="row">
    <div class="field"><label for="cCountry">Country</label><select id="cCountry" data-countries="all"></select></div>
    <div class="field"><label for="cLevel">Level</label><select id="cLevel"><option value="pg">Master’s</option><option value="ug">Bachelor’s / MBBS</option></select></div>
    <div class="field"><label for="cCity">City and university</label><select id="cCity"><option value="budget">Cheaper city, public</option><option value="typical" selected>Typical</option><option value="expensive">Big city, costly</option></select></div>
    <div class="field"><label for="cYears">Course length, years</label><input id="cYears" type="number" min="0.5" max="7" step="0.5"></div>
    <div class="field"><label for="cTuition">Tuition a year (<span class="curr"></span>)</label><input id="cTuition" type="number" min="0" step="100"></div>
    <div class="field"><label for="cLiving">Living a month (<span class="curr"></span>)</label><input id="cLiving" type="number" min="0" step="10"></div>
    <div class="field"><label for="cRate">₹ for 1 <span class="curr"></span></label><input id="cRate" type="number" min="0" step="0.001"></div>
    <div class="field"><label for="cSchol">Scholarship a year, ₹ lakh</label><input id="cSchol" type="number" min="0" step="0.5" value="0"></div>
    <div class="field"><label for="cApps">Applications</label><input id="cApps" type="number" min="0" max="20" value="5"></div>
    <div class="field"><label for="cOwn">Own funds, ₹ lakh</label><input id="cOwn" type="number" min="0" step="1" value="5"></div>
    <div class="field"><label for="cInt">Loan interest, % a year</label><input id="cInt" type="number" min="0" max="20" step="0.1" value="10.5"></div>
    <div class="field"><label for="cTenure">Repayment, years</label><input id="cTenure" type="number" min="1" max="15" value="10"></div>
    <div class="field"><label for="cSalary">Take-home a month (<span class="curr"></span>)</label><input id="cSalary" type="number" min="0" step="100" placeholder="optional"></div>
  </div>
  <div id="calcOut" aria-live="polite"></div>
</div>

<div class="panel box" id="p-compare" role="tabpanel">
  <h2>Compare countries side by side</h2>
  <div class="row" id="cmpSel">
    <div class="field"><label for="cmp1">Country 1</label><select id="cmp1" data-countries="blank"></select></div>
    <div class="field"><label for="cmp2">Country 2</label><select id="cmp2" data-countries="blank"></select></div>
    <div class="field"><label for="cmp3">Country 3</label><select id="cmp3" data-countries="blank"></select></div>
  </div>
  <div id="cmpOut"></div>
</div>

<div class="panel box" id="p-plan" role="tabpanel">
  <h2>My application plan</h2>
  <p class="meta-line">Pick a country and a start month. Tick what you have done; the cost, loan EMI and missing documents come with it.</p>
  <div class="row">
    <div class="field"><label for="tCountry">Country</label><select id="tCountry" data-countries="all"></select></div>
    <div class="field"><label for="pLevel">Level</label><select id="pLevel"><option value="pg">Master’s</option><option value="ug">Bachelor’s / MBBS</option></select></div>
    <div class="field"><label for="tStart">Course starts</label><select id="tStart"></select></div>
  </div>
  <div id="tOut"></div>
</div>

<div class="panel box" id="p-schol" role="tabpanel">
  <h2>Scholarships for Indian students</h2>
  <div class="row">
    <div class="field"><label for="sQ">Search</label><input id="sQ" placeholder="Germany, fully funded, DAAD"></div>
    <div class="field"><label for="sLvl">Level</label><select id="sLvl"><option value="">All levels</option><option value="UG">Bachelor’s</option><option value="PG">Master’s</option><option value="PHD">PhD</option></select></div>
  </div>
  <div id="sOut"></div>
</div>

<div class="panel box" id="p-docs" role="tabpanel">
  <h2>Visa document checklist</h2>
  <div class="field" style="max-width:320px"><label for="kCountry">Country</label><select id="kCountry" data-countries="all"></select></div>
  <div id="kOut"></div>
</div>
</div></section>

<section class="band read" id="money"><div class="in">
<h2>Money to show for a student visa, in rupees</h2>
<p>This is the bank balance or loan you must prove before the visa, for one student without family. It is not the full cost of the course. Checked on ${CHECKED}; the France, Canada and Germany figures again on 31 December 2026.</p>
<figure><img src="${IMG1}" width="${w1}" height="${h1}" alt="Bar chart of the living money to show for a student visa in rupees for the UK, Canada, Australia, New Zealand, Germany, Ireland, France, the Netherlands, Italy and Sweden"><figcaption>Living money for one year (UK: 9 months), at exchange rates of 29 December 2026. The same figures are in the table below.</figcaption></figure>
${moneyTable}
<p class="small">The United States has no fixed figure: show one year of cost as written on your I-20. Ask your university and the official page about other countries. Rupee rates, rounded, 29 December 2026: 1 USD ₹${D.FX.USD}, 1 GBP ₹${D.FX.GBP}, 1 EUR ₹${D.FX.EUR} (<a href="https://www.rbi.org.in/scripts/referenceratearchive.aspx" rel="noopener">RBI reference rates</a>), 1 CAD ₹${D.FX.CAD}, 1 AUD ₹${D.FX.AUD}, 1 NZD ₹${D.FX.NZD}. Banks charge more than the reference rate.</p>
</div></section>

<section class="band" id="countries"><div class="in">
  <h2>All ${C.length} destinations</h2>
  <div class="box"><div class="row">
    <div class="field"><label for="gQ">Search country or university</label><input id="gQ" placeholder="Canada, TU Munich"></div>
    <div class="field"><label for="gRegion">Region</label><select id="gRegion"><option value="">All regions</option><option>Europe</option><option>North America</option><option>Asia</option><option>Oceania</option><option value="mbbs">MBBS abroad</option></select></div>
    <div class="field"><label for="gField">Strong in</label><select id="gField"><option value="">Any field</option>${fieldOpts}</select></div>
    <div class="field"><label for="gMax">Highest cost: <span id="gMaxOut">Any</span></label><input id="gMax" type="range" min="5" max="80" value="80"></div>
  </div>
  <div class="chips"><label class="chip"><input type="checkbox" id="gEng"> English-speaking</label><label class="chip"><input type="checkbox" id="gPsw"> 2+ years of work after study</label><label class="chip"><input type="checkbox" id="gSaved"> My saved <span id="starCount"></span></label><span class="meta-line" id="gCount" style="align-self:center"></span></div></div>
  <div class="cgrid">${cards}</div>
</div></section>

<section class="band read"><div class="in">
<h2>Yearly cost of a master’s by country</h2>
<figure><img src="${IMG2}" width="${w2}" height="${h2}" loading="lazy" alt="Chart of the yearly cost range of a master’s in rupees for popular study abroad countries"><figcaption>Tuition, living and health insurance for one student, one year. Estimates; the full table follows.</figcaption></figure>
<p>Ranges for tuition and living were reviewed on ${REVIEWED}; rupee values use the rates of 29 December 2026. Flights and visa fees are extra.</p>
${table}
<p class="small">Each country guide shows the date its money and visa rules were last checked.</p>

<h2>How to choose a country</h2>
<h3>Start with total cost, not tuition</h3><p>Living costs, insurance, visa fees and flights can be more than the tuition. A German public university may charge little, but you still block ${loc(BY('germany').funds.amount, 'EUR')} a year for living.</p>
<h3>Check work rights after the degree</h3><p>Longest work visas after study: ${byPsw.slice(0, 6).map(c => `<a href="/study-abroad/${c.page}">${esc(c.short)}</a> (${pswShort(c)})`).join(', ')}. A work visa is not a job, and PR is never promised. The clearest study-to-PR routes today are in ${prStrong.map(c => esc(c.short)).join(' and ')}.</p>
<h3>Be honest about language</h3><p>Many degrees are taught in English, but part-time and graduate jobs in Germany, France, Italy, Japan or Korea usually need the local language.</p>
<h3>Match the country to your course</h3><p>Common shortlists: engineering and research in Germany, the Netherlands, Sweden or Switzerland; business and finance in the UK, USA, France, Singapore or Hong Kong; health and nursing in Canada, Australia, the UK or Ireland; design in Italy, the UK or the Netherlands. Use the “Strong in” filter above.</p>
<h3>Avoid common traps</h3><ul><li>Never pay for “guaranteed” admission or visas.</li><li>Check that the university is recognised (and meets NMC rules for MBBS).</li><li>Older blogs say Norway is free. It is not for students from outside the EU since 2023.</li></ul>
<h3>Plan the money from India</h3>
${D.INDIA_NOTES.map(([h, t]) => `<p><strong>${esc(h)}.</strong> ${esc(t)}</p>`).join('\n')}
<p class="small">Sources: <a href="https://www.indiabudget.gov.in/doc/memo.pdf" rel="noopener">Finance Bill 2026 memorandum (TCS)</a> · <a href="https://www.incometaxindia.gov.in/w/section-129-90" rel="noopener">Section 129, Income-tax Act, 2025</a> · <a href="/blog/education-loan-for-study-abroad.html">Education loan guide</a></p>

<h2>MBBS abroad</h2>
<p>${MBBS.map(c => `<a href="/study-abroad/${c.page}">${esc(c.name)}</a> (${range(c, 'ug')} a year)`).join(', ')}. The course must meet the <a href="https://www.nmc.org.in/" rel="noopener">National Medical Commission</a> rules: at least 54 months in English, a 12-month internship at the same institution and eligibility for a licence in that country. You need NEET-UG.</p>

<h2>IELTS, TOEFL, PTE and Duolingo scores</h2>
<div class="tbl-wrap"><table><thead><tr><th scope="col">IELTS</th><th scope="col">TOEFL iBT</th><th scope="col">PTE</th><th scope="col">Duolingo</th></tr></thead><tbody>${D.ENGLISH_TABLE.map(r => `<tr>${r.map(v => `<td class="num">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<p class="small">Approximate equivalents. Each university sets its own accepted score.</p>

<h2 id="faq">Questions students ask</h2>
${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('\n')}

<h2>Sources and dates</h2>
<p>Each <a href="/study-abroad/">country guide</a> lists its official sources. Checked on ${CHECKED}: the visa money table, exchange rates, UK and Australian visa rules named above, TCS and education loan tax rules. We could not open government sites directly that day; we read them through web search, so confirm on the linked page before you pay. Visa rules for fifteen countries were checked again on 31 December 2026. Tuition, living costs, scholarships and other country details were reviewed on ${REVIEWED}. This is not immigration or financial advice. <a href="/contact.html">Tell us</a> if a figure is old, and see our <a href="/editorial-policy.html">editorial policy</a>.</p>
<h2>Read next</h2>
<ul><li><a href="/study-abroad/">Study abroad guides by country</a></li><li><a href="/blog/education-loan-for-study-abroad.html">Education loan for study abroad</a></li><li><a href="/tools/letter-writer.html">Write your application letter</a></li><li><a href="/tools/cgpa.html">CGPA calculator</a></li></ul>
</div></section>
</main>

<div class="cbar" id="cbar" role="region" aria-label="Compare tray"><span>Compare:</span><span id="cbarList"></span><button type="button" class="btn sm" id="cbarGo">Compare now</button></div>
${footer}
<script src="/study-abroad/data.js?v=${V}" defer></script>
<script src="/study-abroad/plan.js?v=${V}" defer></script>
<script src="/study-abroad/finder.js?v=${V}" defer></script>
</body></html>
`;
};
