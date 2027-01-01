/* Reading-style pages (/ui.css + /reading.css) for the study abroad index and the guides listed in NEW.
 * Used by build-study-abroad.js. Countries not listed in NEW keep the older template. */
'use strict';
const fs = require('fs');
const path = require('path');

const NEW = ['usa', 'uk', 'canada', 'australia', 'germany', 'ireland', 'new-zealand', 'france', 'singapore', 'uae', 'netherlands', 'italy', 'japan', 'sweden', 'malaysia', 'austria', 'denmark', 'finland', 'hong-kong', 'norway', 'poland', 'south-korea', 'spain', 'switzerland'];
// Short answers for "how long can I stay" and "can I work", where one number would mislead.
const STAY = {
  usa: '1 year, or 3 years for STEM degrees', uk: '18 months', canada: 'up to 3 years', australia: '2 to 3 years',
  germany: '18 months', ireland: '1 to 2 years', 'new-zealand': 'up to 3 years after an eligible master’s',
  france: '1 year (up to 2 may be possible for Indian master’s graduates)', singapore: 'No post-study work visa', uae: 'No general post-study visa', netherlands: '1 year orientation permit', italy: '9 to 12 months', japan: 'up to 1 year of job hunting', sweden: 'up to 1 year', malaysia: 'Do not count on one',
  austria: 'up to 12 months', denmark: 'up to 1 year', finland: 'up to 2 years', 'hong-kong': '24 months', norway: 'up to 1 year',
  poland: 'up to 9 months', 'south-korea': '6 months, extendable', spain: 'up to 12 months', switzerland: '6 months'
};
const WORK = {
  usa: '20 hours a week on campus', uk: '20 hours a week', canada: '24 hours a week off campus', australia: '48 hours a fortnight',
  germany: '140 full days a year', ireland: '20 hours a week, 40 in holidays', 'new-zealand': '25 hours a week',
  france: '964 hours a year', singapore: '16 hours a week at approved institutions', uae: 'Only with university approval and a permit', netherlands: '16 hours a week or full-time June to August', italy: '20 hours a week, 1,040 a year', japan: '28 hours a week', sweden: '15 hours a week', malaysia: 'Only in breaks over 7 days, with approval',
  austria: '20 hours a week, employer gets the permit', denmark: '90 hours a month, full-time June to August', finland: '30 hours a week',
  'hong-kong': 'No hour limit for now, with a No Objection Letter', norway: '20 hours a week, full-time in holidays', poland: 'No work permit needed for full-time students',
  'south-korea': 'With permission; hours depend on Korean level', spain: '30 hours a week', switzerland: '15 hours a week after 6 months'
};

module.exports = ctx => {
  const { D, C, MAIN, MBBS, YEAR, SITE, ROOT, esc, attr, yr, range, lakh, loc, inr, rShort, fields, guideTitle, related, faqLd, breadcrumbLd, jsonld } = ctx;
  const human = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const DATE = '2026-12-31', RATES = '29 December 2026';
  const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const part = re => home.match(re)[0];
  const HEADER = part(/<header class="top"[\s\S]*?<\/header>/).replace(' id="top"', '').replace(/href="#/g, 'href="/#');
  const FOOTER = part(/<footer class="foot">[\s\S]*?<\/footer>/).replace(/<button[^>]*id="installBtn"[^>]*>[\s\S]*?<\/button>/, '').replace(/<span>3D student[\s\S]*?<\/span>/, '').replace(/href="#/g, 'href="/#');

  const size = f => { const b = fs.readFileSync(path.join(ROOT, f)), t = b.toString('ascii', 12, 16);
    return t === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
  const figure = (src, alt, cap) => { const [w, h] = size(src); return `<figure><img src="${src}" width="${w}" height="${h}" alt="${attr(alt)}" loading="lazy"><figcaption>${cap}</figcaption></figure>`; };
  const rupee = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const span = (a, b, f) => a === b ? f(a) : `${f(a)} – ${f(b)}`;
  const faqHtml = qa => qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('\n');
  const table = (head, rows) => `<div class="tbl"><table>${head ? `<thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>` : ''}<tbody>\n${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('\n')}\n</tbody></table></div>`;
  const rgrid = list => `<div class="rgrid">${list.map(([href, small, b]) => `<a href="${href}"><small>${small}</small><b>${b}</b></a>`).join('')}</div>`;

  function page({ title, desc, url, keywords, image, schema, type, crumbs, h1, dek, by, toc, body, related: rel }) {
    return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-J60HJ54DY0"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-J60HJ54DY0');</script>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${esc(title)}</title>
<meta name="description" content="${attr(desc)}"/>
${keywords ? `<meta name="keywords" content="${attr(keywords)}"/>\n` : ''}<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1"/>
<link rel="canonical" href="${url}"/>
<link rel="alternate" hreflang="en-IN" href="${url}"/>
<link rel="alternate" hreflang="x-default" href="${url}"/>
<meta property="og:title" content="${attr(title)}"/>
<meta property="og:description" content="${attr(desc)}"/>
<meta property="og:type" content="${type}"/>
<meta property="og:url" content="${url}"/>
<meta property="og:site_name" content="Student Toolkit"/>
<meta property="og:locale" content="en_IN"/>
<meta property="og:image" content="${SITE}${image}"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:site" content="@StudentToolkitIN"/>
<meta name="twitter:title" content="${attr(title)}"/>
<meta name="twitter:description" content="${attr(desc)}"/>
<meta name="twitter:image" content="${SITE}${image}"/>
<meta name="theme-color" content="#010614"/>
<link rel="icon" href="/logo-icon.png"/>
<link rel="manifest" href="/manifest.json"/>
${schema.map(jsonld).join('\n')}
<!-- Meta Pixel -->
<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1248976636881567');fbq('track','PageView');</script>
<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=1248976636881567&ev=PageView&noscript=1" alt=""/></noscript>
<link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@100..150,400..900&family=Hanken+Grotesk:wght@400;600;700&display=swap"/>
<link rel="stylesheet" href="/ui.css?v=1"/>
<link rel="stylesheet" href="/reading.css?v=2"/>
</head>
<body class="read">
<a class="skip" href="#content">Skip to the guide</a>
<div id="bar" aria-hidden="true"></div>
${HEADER}
<main id="content">
<div class="rhead"><div class="in">
  <div class="crumbs">${crumbs}</div>
  <h1>${h1}</h1>
  <p class="dek">${dek}</p>
  <div class="byline">${by.map(x => `<span>${x}</span>`).join('')}</div>
</div></div>
<div class="sheet">
<div class="layout">
  <nav class="toc" aria-label="Contents"><b>On this page</b>${toc.map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join('')}</nav>
  <article>
${body}
  </article>
</div>
<section class="related"><h2>${rel[0]}</h2>${rgrid(rel[1])}</section>
</div>
</main>
${FOOTER}
<script>
(function(){
  var menu=document.querySelector('.menu');document.addEventListener('click',function(e){if(!menu.contains(e.target))menu.open=false;});document.addEventListener('keydown',function(e){if(e.key==='Escape')menu.open=false;});
  var bar=document.getElementById('bar'),links=[].slice.call(document.querySelectorAll('.toc a')),heads=links.map(function(a){return document.getElementById(a.getAttribute('href').slice(1));});
  function onScroll(){var h=document.documentElement,max=h.scrollHeight-h.clientHeight;bar.style.width=(max>0?h.scrollTop/max*100:0)+'%';var cur=0;heads.forEach(function(el,i){if(el&&el.getBoundingClientRect().top<120)cur=i;});links.forEach(function(a,i){a.classList.toggle('on',i===cur);});}
  document.addEventListener('scroll',onScroll,{passive:true});onScroll();
})();
</script>
</body></html>
`;
  }

  // Medicine abroad needs its own text: NMC rules, FMGE results and warnings matter more than visa or work after study.
  const FMGE_PCT = k => (D.FMGE[k][1] / D.FMGE[k][0] * 100).toFixed(1);
  const ext = (u, t) => `<a href="${attr(u)}" rel="noopener" target="_blank">${t}</a>`;
  const link = (c, word) => c.links.find(l => l[0].includes(word))[1];
  function mbbsGuide(c) {
    const url = `${SITE}/study-abroad/${c.page}`, title = guideTitle(c), name = c.name, checked = human(c.checked);
    const years = c.years[0], year = [yr(c, 'ug', 'min'), yr(c, 'ug', 'max')], total = year.map(n => n * years);
    const [appeared, passed] = D.FMGE[c.slug], pct = FMGE_PCT(c.slug), all = FMGE_PCT('all');
    const image = `/images/study-abroad/${c.slug}-cost-in-rupees.webp`;
    const desc = `MBBS in ${name}: about ${rShort(total[0], total[1])} for ${years} years. ${pct}% passed FMGE in December 2025. NMC rules to check before you pay any fee.`;
    const cur = (a, b) => span(a, b, n => loc(n, c.cur)), rs = (a, b) => span(inr(a, c.cur), inr(b, c.cur), n => n >= 100000 ? lakh(n) : rupee(n));
    const both = (a, b) => `${rs(a, b)}<br><small>${cur(a, b)}</small>`;
    const nmc = link(c, 'FAQ on the FMGL'), portal = link(c, 'recognition of foreign'), notice = link(c, 'opens that portal'), next = link(c, 'NExT');
    const fmge = link(c, 'December 2025'), newest = link(c, 'October 2026'), latest = D.FMGE_LATEST, latestPct = (latest.passed / latest.appeared * 100).toFixed(1);
    const warn = {
      uzbekistan: () => `<div class="box warn" id="advisory"><p class="t">Read this first: NMC advisory of 1 April 2026</p><p>The National Medical Commission warned students about <b>Samarkand State Medical University, Bukhara State Medical Institute, Tashkent State Medical University</b> (which took over Tashkent Medical Academy in 2025) and <b>TIT Institute of Medical Sciences, Bengaluru</b>, an offshore campus of its Termez branch. The concerns it reported: more students than the sanctioned intake, teaching not in English, and agents. ${ext(link(c, 'advisory of 1 April'), 'NMC advisory')} · ${ext(link(c, 'advisory explained'), 'summary')}.</p><p>The Indian Embassy in Tashkent later said the advisory is a precaution and <b>not a ban</b> (${ext(link(c, 'not a ban'), 'report')}). That does not make any admission safe: check the university, the language of teaching and the campus yourself, and do not join an offshore or “study in India first” arrangement.</p></div>`,
      georgia: () => `<div class="box warn" id="advisory"><p class="t">Ask this first: which licence does the degree give?</p><p>In October 2026 the NMC said a graduate needs a licence to practise in the country of the degree before sitting FMGE. A “junior doctor” status counts only if Georgian law lets you practise at the required level with it (${ext(link(c, 'Georgia licence'), 'report')}). Get a written answer from the university on the licence its graduates receive, and check it against Georgian rules before you pay.</p></div>`
    }[c.slug.replace('mbbs-in-', '')];
    const faqs = [
      [`What is the total cost of MBBS in ${name} for Indian students?`, `By our estimate ${lakh(total[0])} to ${lakh(total[1])} for ${years} years, covering tuition, living and insurance. Flights, deposits, agent charges and the internship year in India are extra.`],
      [`Is MBBS from ${name} valid in India?`, `The country alone does not decide it. Your course must meet the NMC FMGL Regulations, 2021: at least 54 months in English, a 12-month internship at the same institution and eligibility to be licensed in ${name}. After that you pass FMGE (or NExT once it starts) and do a 12-month internship in India.`],
      [`What is the FMGE pass rate for ${name}?`, `In the December 2025 session ${passed.toLocaleString('en-IN')} of ${appeared.toLocaleString('en-IN')} candidates from ${name} passed, ${pct}%. Across all countries it was ${all}%. These are country totals, not a result for one university. They are the latest country figures published: none are out for the 2026 sessions (checked 2 January 2027).`],
      ...(c.slug === 'mbbs-in-uzbekistan' ? [['Is MBBS in Uzbekistan banned?', 'No ban: the Indian Embassy in Tashkent called the NMC advisory of 1 April 2026 a precaution. The advisory still stands as a warning about the institutions it names.']] : []),
      [`Is NEET required for MBBS in ${name}?`, 'Yes. You need to qualify NEET-UG to study medicine abroad and later practise in India.'],
      ['What changes from the 2028-29 academic year?', 'The NMC has asked foreign medical institutions to get enlisted through their own country’s authority. For admissions from 2028-29, only enlisted institutions are to be recognised. Check again before you apply for that year or later.']
    ];
    const body = `<section class="tldr" aria-label="Short answer"><h2>The short answer</h2><ul>
<li>Cost for ${years} years: <b>${lakh(total[0])} – ${lakh(total[1])}</b> (our estimate, with living costs).</li>
<li>FMGE, December 2025: <b>${pct}% passed</b> (${passed.toLocaleString('en-IN')} of ${appeared.toLocaleString('en-IN')}). All countries together: ${all}%.</li>
<li>Needed: <b>NEET-UG</b>, at least <b>54 months in English</b> and a <b>12-month internship</b> at the same institution.</li>
<li>Do not count on earning while you study, or on staying to work afterwards.</li>
</ul></section>
${warn ? warn() : ''}
<h2 id="nmc">NMC checklist before you pay any fee</h2>
<p>These come from the NMC’s Foreign Medical Graduate Licentiate Regulations, 2021 (${ext(nmc, 'official FAQ')}). Get each answer in writing.</p>
<ol class="steps">
<li><b>You have qualified NEET-UG.</b></li>
<li><b>The course is at least 54 months</b>, taught in English.</li>
<li><b>A further 12-month internship</b> is done at the same foreign institution.</li>
<li><b>The degree lets you be licensed to practise in ${esc(name)}</b>, as a citizen there would be.</li>
<li><b>The whole course is finished within 10 years</b> of joining.</li>
<li><b>Back in India you pass the licensing exam and do a 12-month internship</b> before permanent registration.</li>
</ol>
<div class="box info"><p class="t">FMGE and NExT</p><p>NExT has not started yet, so FMGE is still the exam and no start date for NExT is confirmed (${ext(next, 'report')}). The NMC does not give a list of “approved” universities that you can rely on today; an agent’s “NMC approved” claim is not proof.</p></div>
<div class="box warn"><p class="t">New rule for admissions from 2028-29</p><p>In December 2026 the NMC opened a portal where foreign medical institutions apply for enlistment through their country’s authority. For admissions from 2028-29 onwards only enlisted institutions are to be recognised (${ext(portal, 'NMC portal')}, ${ext(notice, 'report')}). Applying is not the same as being enlisted.</p></div>

<h2 id="fmge">FMGE result of students from ${esc(name)}</h2>
${table(['December 2025', 'Passed', 'Appeared'], [[`<b>${esc(name)}</b>`, `<b>${pct}%</b><br><small>${passed.toLocaleString('en-IN')}</small>`, appeared.toLocaleString('en-IN')], ['All countries', `${all}%<br><small>${D.FMGE.all[1].toLocaleString('en-IN')}</small>`, D.FMGE.all[0].toLocaleString('en-IN')]])}
<p>Source: NBEMS FMGE Performance Report 2025 ${ext(fmge, 'as published by GetOnCourse')}; we could not open the NBEMS file ourselves. It counts exam attempts in one session, not how many students pass in the end, and says nothing about one university. These are the latest country figures published: none are out for the 2026 sessions (checked 2 January 2027). The latest overall result, the ${latest.session} session, was ${latestPct}% across all countries (${latest.passed.toLocaleString('en-IN')} of ${latest.appeared.toLocaleString('en-IN')}; ${ext(newest, 'report')}).</p>
${figure('/images/study-abroad/mbbs-abroad-fmge-pass-rate.webp', 'Bar chart of FMGE December 2025 pass rates for graduates from Uzbekistan, Georgia, Russia, Kazakhstan and all countries together', 'FMGE pass rate, December 2025 session. The figures are also in the text.')}

<h2 id="cost">Cost of MBBS in ${esc(name)} in rupees</h2>
${table(['Expense', `In rupees and ${c.cur}`], [
      ['Tuition, one year', both(...c.tuition.ug)], ['Living, one month', both(...c.living)],
      ['Health insurance, one year', `${rupee(inr(c.insurance.amount, c.cur))}<br><small>${loc(c.insurance.amount, c.cur)}</small>`],
      ['Flight from India, one way', span(c.flightInr[0], c.flightInr[1], rupee)],
      [`<b>${years} years</b><br><small>tuition, living, insurance</small>`, `<b>${lakh(total[0])} – ${lakh(total[1])}</b>`]])}
<p>${esc(c.tuition.note)} ${esc(c.livingNote)}</p>
<div class="box info"><p class="t">These are estimates</p><p>Tuition and living ranges are our planning estimates (reviewed ${human(D.REVIEWED)}), not an official fee list. Ask for the university’s own fee sheet for your intake year. Rupees use 1 ${c.cur} = ₹${D.FX[c.cur]}, the rate of ${RATES}; a weaker rupee raises every year’s bill.</p></div>
${figure(image, `Bar chart of one year of MBBS in ${name} in rupees: tuition, twelve months of living and insurance`, `One year in ${esc(name)}, at exchange rates of ${RATES}. The same figures are in the table.`)}
<a class="tool-cta" href="/tools/study-abroad-finder.html#tab=calc&c=${c.slug}"><div><b>Your own cost in rupees</b><span>Change the city budget, exchange rate and loan in the calculator.</span></div><em>Calculate →</em></a>
<p>Planning to borrow? Read the <a href="/blog/education-loan-for-study-abroad.html">education loan guide</a>.</p>

<h2 id="visa">Visa, language and work</h2>
${table(null, [['<b>Visa</b>', esc(c.visa.name)], ['<b>Fee</b>', esc(c.visa.feeText)], ['<b>Money to show</b>', 'We found no official fixed amount. Ask the embassy and the university.'], ['<b>Language</b>', `The course must be in English; you still need ${esc(c.lang.split(' for ')[0])} to talk to patients.`], ['<b>Intakes</b>', esc(c.intakes.join(' · '))], ['<b>Work while studying</b>', 'Do not plan to pay fees from a job. Ask what your student visa allows before taking any work.'], ['<b>Climate</b>', esc(c.climate)], ['<b>Safety</b>', esc(c.safety)]])}

<h2 id="unis">Universities Indian students ask about</h2>
${table(['University', 'City'], c.unis.map(u => [esc(u[0]), esc(u[1])]))}
<p><b>This is not a list of approved or recommended universities.</b> Run the checklist above for the exact university, campus and course.</p>
${c.slug === 'mbbs-in-russia' ? '<div class="box tip"><p class="t">Sending money to Russia</p><p>Sanctions can block or delay transfers. Ask your bank how it will send the fee before you accept an offer, and never pay an agent in cash.</p></div>' : ''}

<h2 id="faq">Questions about MBBS in ${esc(name)}</h2>
${faqHtml(faqs)}

<h2 id="sources">Sources</h2>
<p>Checked on ${checked}: ${esc(c.checkedNote)}. We could not open several of these pages ourselves, so open the link and confirm before you pay or apply. Tell us if something is old: <a href="/contact.html">contact</a>.</p>
<ul class="sources">${c.links.map(([n, u]) => `<li><a href="${attr(u)}" rel="noopener" target="_blank">${esc(n)}</a></li>`).join('')}</ul>`;
    return page({
      title, desc, url, image, type: 'article',
      keywords: `mbbs in ${name.toLowerCase()} for indian students, mbbs in ${name.toLowerCase()} fees, fmge pass rate ${name.toLowerCase()}, mbbs abroad nmc rules`,
      schema: [
        { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, mainEntityOfPage: url, inLanguage: 'en-IN', datePublished: D.REVIEWED, dateModified: c.checked, image: SITE + image, author: { '@type': 'Organization', name: 'Student Toolkit Editorial Team', url: SITE + '/about.html' }, publisher: { '@type': 'Organization', name: 'Student Toolkit', logo: { '@type': 'ImageObject', url: SITE + '/logo-icon.png' } }, about: { '@type': 'Country', name } },
        faqLd(faqs),
        breadcrumbLd([['Home', SITE + '/'], ['Study Abroad', SITE + '/study-abroad/'], [`MBBS in ${name}`, url]])
      ],
      crumbs: `<a href="/">Home</a> › <a href="/study-abroad/">Study abroad</a> › MBBS in ${esc(name)}`,
      h1: `MBBS in ${esc(name)} <em>for Indian Students ${YEAR}</em>`,
      dek: `${esc(c.tagline)}.`,
      by: ['By <b>Student Toolkit Editorial Team</b>', `Last checked: <b>${checked}</b>`, '<a href="/editorial-policy.html">How we research</a>'],
      toc: [...(warn ? [['advisory', 'Read this first']] : []), ['nmc', 'NMC checklist'], ['fmge', 'FMGE result'], ['cost', 'Cost in rupees'], ['visa', 'Visa, language, work'], ['unis', 'Universities'], ['faq', 'Questions'], ['sources', 'Sources']],
      body,
      related: ['Compare other MBBS countries', [...MBBS.filter(x => x !== c).map(x => [`/study-abroad/${x.page}`, `${FMGE_PCT(x.slug)}% passed FMGE`, `MBBS in ${esc(x.name)}`]), ['/study-abroad/', 'All guides', `${C.length} country guides`]]]
    });
  }

  function guide(c) {
    if (c.mbbs) return mbbsGuide(c);
    const url = `${SITE}/study-abroad/${c.page}`, title = guideTitle(c), name = c.short;
    const [ugY, pgY] = c.years, checked = human(c.checked || DATE);
    const totUg = [yr(c, 'ug', 'min') * ugY, yr(c, 'ug', 'max') * ugY], totPg = [yr(c, 'pg', 'min') * pgY, yr(c, 'pg', 'max') * pgY];
    const show = D.MONEY.filter(m => m.slug === c.slug);
    const showLine = show.length
      ? show.map(m => `${show.length > 1 ? m.label.replace(/^[^,]+, /, '') + ': ' : ''}${loc(m.amount, c.cur)} (${lakh(inr(m.amount, c.cur))})`).join('; ')
      : 'no single fixed amount';
    const image = `/images/study-abroad/study-in-${c.slug}-cost-in-rupees.webp`;
    const desc = `Study in ${name} from India: about ${rShort(yr(c, 'pg', 'min'), yr(c, 'pg', 'max'))} a year for a master’s. Visa money in rupees, fees, part-time work, work after study and scholarships.`;
    const tUg = c.tuition.ug, tPg = c.tuition.pg;
    const cur = (a, b) => span(a, b, n => loc(n, c.cur)), rs = (a, b) => span(inr(a, c.cur), inr(b, c.cur), n => n >= 100000 ? lakh(n) : rupee(n));
    const both = (a, b) => `${rs(a, b)}<br><small>${cur(a, b)}</small>`;
    const costRows = [
      ['Master’s tuition, one year', both(...tPg)],
      ['Bachelor’s tuition, one year', both(...tUg)],
      ['Living, one month', both(...c.living)],
      ['Health insurance, one year', c.insurance.amount ? `${rupee(inr(c.insurance.amount, c.cur))}<br><small>${loc(c.insurance.amount, c.cur)}</small>` : 'No extra premium'],
      ['Flight from India, one way', span(c.flightInr[0], c.flightInr[1], rupee)],
      [`<b>Full master’s (${pgY} year${pgY > 1 ? 's' : ''})</b><br><small>tuition, living, insurance</small>`, `<b>${lakh(totPg[0])} – ${lakh(totPg[1])}</b>`],
      [`<b>Full bachelor’s (${ugY} years)</b><br><small>tuition, living, insurance</small>`, `<b>${lakh(totUg[0])} – ${lakh(totUg[1])}</b>`]
    ];
    const faqs = [
      [`How much does it cost to study in ${name} for Indian students?`, `By our estimate a master’s costs about ${range(c, 'pg')} a year and a bachelor’s about ${range(c, 'ug')} a year, including tuition, living and insurance.`],
      [`How much money do I need to show for ${/^[AEIO]/.test(name) ? 'an' : 'a'} ${name} student visa?`, esc(c.funds.text)],
      [`Can Indian students work part-time in ${name}?`, esc(c.work.text)],
      [`How long can I stay in ${name} after graduation?`, esc(c.psw.text)],
      [`Can I get PR in ${name} after studying?`, esc(c.pr.text)],
      [`Do I need IELTS to study in ${name}?`, esc(c.english.text)],
      [`What are the intakes in ${name}?`, esc(c.intakes.join('. ')) + '.']
    ];
    const proof = ['netherlands', 'italy', 'japan', 'sweden', 'malaysia', 'austria', 'denmark', 'finland', 'hong-kong', 'norway', 'poland', 'south-korea', 'spain', 'switzerland'].includes(c.slug) ? 'Check on the official page which kind of money proof is accepted before you rely on a loan letter. See our <a href="/blog/education-loan-for-study-abroad.html">education loan guide</a>.' : c.slug === 'germany' ? 'The blocked account, a scholarship or a formal sponsor letter from Germany is what counts.' : 'An education loan sanction letter is often accepted as part of this money; check the rule for your visa. See our <a href="/blog/education-loan-for-study-abroad.html">education loan guide</a>.';
    const offer = { germany: 'Get an admission and your APS certificate', france: 'Get an admission and complete the Campus France India process' }[c.slug] || 'Get an offer from a recognised university';
    const paper = { uk: 'your CAS', usa: 'your I-20, then pay the SEVIS fee', australia: 'your CoE', canada: 'your letter of acceptance and PAL (if needed)' }[c.slug] || 'your admission letter';
    const body = `<section class="tldr" aria-label="Short answer"><h2>The short answer</h2><ul>
<li>Master’s: <b>${range(c, 'pg')} a year</b>; bachelor’s: <b>${range(c, 'ug')} a year</b> (our estimate, with living costs).</li>
<li>Visa money to show: <b>${showLine}</b>.</li>
<li>Work while studying: <b>${WORK[c.slug]}</b>.</li>
<li>Work after study: <b>${STAY[c.slug]}</b>.</li>
</ul></section>
<a class="tool-cta" href="/tools/study-abroad-finder.html#tab=calc&c=${c.slug}"><div><b>Your own cost in rupees</b><span>Change the city budget, exchange rate and loan in the calculator.</span></div><em>Calculate →</em></a>

<h2 id="cost">Cost of studying in ${esc(name)} in rupees</h2>
${table(['Expense', `In rupees and ${c.cur}`], costRows)}
<p>${esc(c.tuition.note)} ${esc(c.livingNote)}</p>
<div class="box info"><p class="t">What is checked and what is an estimate</p><p>Visa rules were checked on ${checked}. Tuition and living ranges are our planning estimates (reviewed ${human(D.REVIEWED)}), not an official fee list: use the fee on your own course page. Rupees use 1 ${c.cur} = ₹${D.FX[c.cur]}, the rate of ${RATES}.</p></div>
${figure(image, `Bar chart of studying in ${name} in rupees: one year of master’s tuition, twelve months of living${c.insurance.amount ? ', insurance' : ''}${show.length ? ' and the money to show for the visa' : ''}`, `The main amounts for ${esc(name)}, at exchange rates of ${RATES}. The same figures are in the table and text.`)}

<h2 id="visa">Student visa and money to show</h2>
${table(null, [['<b>Visa</b>', esc(c.visa.name)], ['<b>Fee</b>', esc(c.visa.feeText)], ['<b>Time</b>', esc(c.visa.time)], ['<b>Money to show</b>', esc(c.funds.text)]])}
${show.length ? `<p>In rupees: <b>${showLine}</b>. ${esc([...new Set(show.map(m => m.note))].join('; '))}. ${show[0].tuition ? 'Unpaid tuition is extra.' : ''}</p>` : ''}
<p>${proof}</p>
<h3>Steps</h3>
<ol class="steps"><li><b>${offer}.</b></li><li><b>Pay the deposit and get ${paper}.</b></li><li><b>Arrange the money proof and health insurance.</b></li><li><b>Apply for the visa and give biometrics if asked.</b>${c.slug === 'usa' ? ' Attend the interview.' : ''}</li><li><b>Book a room and the flight, then register after you land.</b></li></ol>

<h2 id="work">Work during and after study</h2>
<div class="grid2"><div class="card"><h3>While studying</h3><p>${esc(c.work.text)}</p></div><div class="card"><h3>After the degree</h3><p>${esc(c.psw.text)}</p></div></div>
<h3>Staying long term</h3><p>${esc(c.pr.text)}</p>

<h2 id="admission">English test, intakes and subjects</h2>
${table(null, [['<b>English test</b>', esc(c.english.text)], ['<b>Language</b>', esc(c.lang)], ['<b>Intakes</b>', esc(c.intakes.join(' · '))], ['<b>Strong subjects</b>', esc(fields(c))], ['<b>Safety</b>', esc(c.safety)], ['<b>Climate</b>', esc(c.climate)]])}

<h2 id="unis">Universities in ${esc(c.name)} that Indian students consider</h2>
${table(['University', 'City'], c.unis.map(u => [esc(u[0]), esc(u[1])]))}
<p>This is not a ranking. Check fees and entry rules on the university’s own course page.</p>

<h2 id="scholarships">Scholarships</h2>
${table(['Scholarship', 'Level', 'What it covers'], c.scholarships.map(s => [`<b>${esc(s[0])}</b>`, esc(s[1]), esc(s[2])]))}
<p>Amounts and deadlines change each year: open the scholarship’s own page before you count on one.</p>

<h2 id="know">Know this before you apply</h2>
<ul>${c.special.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
<div class="grid2"><div class="card do"><h3>Good points</h3><ul>${c.pros.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div><div class="card dont"><h3>Hard points</h3><ul>${c.cons.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div></div>

<h2 id="faq">Questions about studying in ${esc(name)}</h2>
${faqHtml(faqs)}

<h2 id="sources">Sources</h2>
<p>Checked on ${checked}: ${esc(c.checkedNote)}. We read official pages through web search, so open the link and confirm before you pay or apply. Tell us if something is old: <a href="/contact.html">contact</a>.</p>
<ul class="sources">${c.links.map(([n, u]) => `<li><a href="${attr(u)}" rel="noopener" target="_blank">${esc(n)}</a></li>`).join('')}</ul>`;
    return page({
      title, desc, url, image, type: 'article',
      keywords: `study in ${name.toLowerCase()} for indian students, cost of studying in ${name.toLowerCase()} in rupees, ${name.toLowerCase()} student visa ${YEAR}`,
      schema: [
        { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, mainEntityOfPage: url, inLanguage: 'en-IN', datePublished: D.REVIEWED, dateModified: c.checked || DATE, image: SITE + image, author: { '@type': 'Organization', name: 'Student Toolkit Editorial Team', url: SITE + '/about.html' }, publisher: { '@type': 'Organization', name: 'Student Toolkit', logo: { '@type': 'ImageObject', url: SITE + '/logo-icon.png' } }, about: { '@type': 'Country', name: c.name } },
        faqLd(faqs),
        breadcrumbLd([['Home', SITE + '/'], ['Study Abroad', SITE + '/study-abroad/'], [`Study in ${name}`, url]])
      ],
      crumbs: `<a href="/">Home</a> › <a href="/study-abroad/">Study abroad</a> › ${esc(name)}`,
      h1: `Study in ${esc(name)} <em>for Indian Students ${YEAR}</em>`,
      dek: `${esc(c.tagline)}. Costs in rupees, visa money, work rules and official links.`,
      by: ['By <b>Student Toolkit Editorial Team</b>', `Last checked: <b>${checked}</b>`, '<a href="/editorial-policy.html">How we research</a>'],
      toc: [['cost', 'Cost in rupees'], ['visa', 'Visa and money to show'], ['work', 'Work during and after study'], ['admission', 'English test and intakes'], ['unis', 'Universities'], ['scholarships', 'Scholarships'], ['know', 'Before you apply'], ['faq', 'Questions'], ['sources', 'Sources']],
      body,
      related: ['Compare with similar countries', [...related(c).map(x => [`/study-abroad/${x.page}`, `${range(x, 'pg')} a year`, `Study in ${esc(x.short)}`]), ['/study-abroad/', 'All guides', `${C.length} country guides`]]]
    });
  }

  function index() {
    const url = `${SITE}/study-abroad/`, image = '/images/study-abroad/study-abroad-masters-cost-2027.webp';
    const title = `Study Abroad Country Guides for Indian Students ${YEAR}`;
    const desc = `Compare countries for study abroad from India: yearly cost in rupees, visa money to show, work after study, and a sourced guide for each country.`;
    const top = NEW.map(s => C.find(c => c.slug === s)).sort((a, b) => yr(a, 'pg', 'min') - yr(b, 'pg', 'min'));
    const link = c => `<a href="/study-abroad/${c.page}">${esc(c.short)}</a>`;
    const money = c => { const m = D.MONEY.filter(x => x.slug === c.slug); return m.length ? span(Math.min(...m.map(x => inr(x.amount, c.cur))), Math.max(...m.map(x => inr(x.amount, c.cur))), lakh) : 'No fixed amount'; };
    const rest = MAIN.filter(c => !NEW.includes(c.slug));
    const cards = list => rgrid(list.map(c => [`/study-abroad/${c.page}`, `${c.mbbs ? range(c, 'ug') : range(c, 'pg')} a year`, esc(c.mbbs ? 'MBBS in ' + c.name : 'Study in ' + c.short)]));
    const low = top.slice(0, 3);
    const faqs = [
      ['Which of these countries is cheapest for a master’s?', `By our estimates, ${low.map(c => `${c.short} (from about ${lakh(yr(c, 'pg', 'min'))} a year)`).join(', ')} have the lowest starting cost among the ${NEW.length} countries in the table.`],
      ['Is the visa money the same as the total cost?', 'No. It is only the money you must show before the visa, mostly living money for one year. Tuition and flights are usually extra.'],
      ['Which countries have no general post-study work visa?', 'Singapore and the UAE. There you need an employer to sponsor a work visa. In Malaysia, do not count on one either.']
    ];
    const body = `<a class="tool-cta" href="/tools/study-abroad-finder.html"><div><b>Not sure where to go?</b><span>The Study Abroad Finder matches countries to your budget, subject and plans.</span></div><em>Find my country →</em></a>

<h2 id="compare">${NEW.length} countries side by side</h2>
<p>Sorted from the lowest starting cost. Cost is our estimate for one year of a master’s with living and insurance. Visa rules were checked on ${human(DATE)}; rupees use the rates of ${RATES}.</p>
${table(['Country', 'Master’s, one year', 'Visa money to show', 'Work after study'], top.map(c => [`<b>${link(c)}</b>`, range(c, 'pg'), money(c), STAY[c.slug]]))}
${figure(image, 'Bar chart of one year of a master’s degree in rupees in ${NEW.length} countries, from the lowest to the highest starting cost', `One year of a master’s: tuition, living and insurance. Planning estimates at exchange rates of ${RATES}.`)}
<div class="box warn"><p class="t">Before you rely on a number</p><p>Visa money and work rules change during the year. Each country guide links its official sources; open them before you pay. Germany asks for living money in a blocked account. For many other countries tuition is on top of the amount shown; read the country guide.</p></div>

<h2 id="choose">How to choose in four steps</h2>
<ol class="steps"><li><b>Set the full budget, not only tuition.</b> Add living money, insurance, visa fee and flight.</li><li><b>Check the visa money.</b> You need it, or a loan sanction that is accepted, before you apply.</li><li><b>Check work after study.</b> It decides how long you have to find a job and repay a loan.</li><li><b>Then shortlist courses</b> on university websites and note their deadlines.</li></ol>

${rest.length ? `<h2 id="more">More countries</h2>\n${cards(rest)}\n` : ''}<h2 id="mbbs">MBBS abroad</h2>
<p>A medicine degree from abroad must meet the <a href="https://www.nmc.org.in/" rel="noopener" target="_blank">National Medical Commission</a> rules to practise in India, and NEET-UG is required. Read the guide before you pay any fee.</p>
${cards(MBBS)}

<h2 id="faq">Questions</h2>
${faqHtml(faqs)}`;
    return page({
      title, desc, url, image, type: 'website', keywords: '',
      schema: [breadcrumbLd([['Home', SITE + '/'], ['Study Abroad', url]]), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description: desc, url, dateModified: DATE, image: SITE + image, hasPart: C.map(c => ({ '@type': 'Article', name: guideTitle(c), url: `${SITE}/study-abroad/${c.page}` })) }, faqLd(faqs)],
      crumbs: '<a href="/">Home</a> › Study abroad',
      h1: 'Study Abroad <em>Country Guides</em>',
      dek: 'For Indian students: what a year costs in rupees, how much money the visa asks for, and whether you can work after the degree.',
      by: ['By <b>Student Toolkit Editorial Team</b>', `Last checked: <b>${human(DATE)}</b>`, '<a href="/editorial-policy.html">How we research</a>'],
      toc: [['compare', `${NEW.length} countries side by side`], ['choose', 'How to choose'], ...(rest.length ? [['more', 'More countries']] : []), ['mbbs', 'MBBS abroad'], ['faq', 'Questions']],
      body,
      related: ['Next steps', [['/tools/study-abroad-finder.html', 'Tool', 'Study Abroad Finder'], ['/blog/education-loan-for-study-abroad.html', 'Guide', 'Education loan for study abroad'], ['/tools/letter-writer.html', 'Tool', 'SOP and letter writer']]]
    });
  }

  return { NEW, guide, index };
};
