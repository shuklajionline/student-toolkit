#!/usr/bin/env node
/* Builds tools/letter-writer.html from tools/writer/templates.js.
 *   node scripts/build-writer.js
 * Every template's sample letter is rendered into the page as crawlable HTML.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const L = require(path.join(ROOT, 'tools', 'writer', 'templates.js'));
const SITE = 'https://studenttoolkit.online';
const URL = `${SITE}/tools/letter-writer.html`;
const UPDATED = '2027-01-02';
const CHECKED = '30 December 2026';
const IMG = `${SITE}/images/tools/formal-application-format.webp`;
const V = '20270102'; // cache buster for writer.js, templates.js, writer.css
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const N = L.TEMPLATES.length;
const EN = L.TEMPLATES.filter(t => t.lang !== 'hi').length;
const HI = N - EN;

const title = `Leave Application Writer for Students: ${N} Free Formats`;
const desc = 'Write a leave application to your principal or HOD, plus bonafide, TC, fee and internship letters, in English or Hindi. Edit, copy or send on WhatsApp.';

const faqs = [
  ['How do I write a leave application for college?', 'Address it to the Principal or HOD with “To,” and the college name, add the date and a clear subject line (for example “Application for sick leave from 10 to 12 November”), greet with “Respected Sir/Madam,”, state who you are (name, course, roll number), the reason and exact dates, mention any medical certificate, request leave, and close with “Thanking you, Yours obediently,” followed by your name, roll number and course. The sick leave format on this page fills all of this for you.'],
  ['How do I ask for half-day leave?', 'Name the date and which half you need, give the reason in one or two lines, say when you will leave or arrive, and hand it to your class teacher or HOD before you go. Choose “Half-day leave application” and the writer lays it out.'],
  ['How do I ask my class teacher for leave on WhatsApp?', 'Keep it to a few lines: greet them, give your name and roll number, say which dates you will miss and why, and ask for leave. Under “Format, length and recipient” choose the “Message” format, then press WhatsApp. If your college needs a signed application, submit that too.'],
  ['What is the format of a formal letter to a principal in India?', 'To, → The Principal, → College name, → City. Then Date, Subject, salutation (Respected Sir/Madam), body paragraphs, “Thanking you,”, “Yours obediently,” (or “Yours sincerely,”), your name, roll number, course and phone, and Place.'],
  ['How should I write an email to a professor?', 'Use a specific subject line, greet them by title and name (Dear Dr. Iyer), introduce yourself in one line with your course and roll number, make one clear request with dates, keep it under 150–200 words, and close politely with your full name and course.'],
  ['How do I write a reminder letter when my application gets no reply?', 'Pick “Reminder letter for a pending application”, say what you applied for and the date you gave it, and attach a copy of the first application. If you wrote the first letter here, open “Recent letters” and press “Write reminder”: the date and subject are filled in for you.'],
  ['Can I write applications in Hindi?', `Yes. The writer includes ${HI} Hindi formats — sick leave, family function leave, fee concession, transfer certificate and bonafide certificate — with the standard “सेवा में” layout. Choose छात्र or छात्रा under “About you” and the letter uses that form throughout.`],
  ['Is my information saved or sent anywhere?', 'No. Everything runs in your browser. Your profile, drafts and history are saved only on your own device (local storage), and nothing is sent to our servers or to any AI service.'],
  ['Can I download the letter as Word or PDF?', 'Yes. Use “Word (.doc)” to download an editable Word file, “Print / PDF” to print or save as PDF from your browser, or open it directly in Gmail or Outlook with the subject and body filled in.']
];

const cats = L.CATS.map(([id, ic, name]) => [id, ic, name, L.TEMPLATES.filter(t => t.cat === id).length]);

const sample = t => {
  const r = L.compose(t, Object.assign({}, L.PROFILE_SAMPLE, L.exampleSample(t, UPDATED)), { date: UPDATED });
  const text = r.format === 'email' ? `Subject: ${r.subject}\n\n${r.text}` : r.text;
  return `<details class="sample" id="s-${t.id}"${t.lang === 'hi' ? ' lang="hi"' : ''}>
<summary><h3>${esc(t.title)}</h3><span>${esc(t.desc)}</span></summary>
<pre>${esc(text)}</pre>
<a class="btn" href="#${t.id}" data-use="${t.id}">Use this format</a>
</details>`;
};
const groups = L.CATS.map(([id, , name]) => `<h3 class="group">${esc(name)}</h3>\n${L.TEMPLATES.filter(t => t.cat === id).map(sample).join('\n')}`).join('\n');

const schema = [
  { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Student Application & Letter Writer', url: URL, description: desc, applicationCategory: 'EducationalApplication', operatingSystem: 'Any (web browser)', inLanguage: ['en-IN', 'hi-IN'], isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, image: IMG, dateModified: UPDATED, publisher: { '@type': 'Organization', name: 'Student Toolkit', url: SITE + '/' }, featureList: [`${N} templates (${HI} in Hindi)`, 'Formal letter and email formats', 'Tone and length control', 'Saved student profile', 'Editable live preview', 'Copy, Gmail, Outlook, Word, PDF and TXT export', 'Letter history on your device', 'WhatsApp message format', 'No AI, no sign-up'] },
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'Tools', item: SITE + '/tools/' }, { '@type': 'ListItem', position: 3, name: 'Letter Writer', item: URL }] },
  { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Student application and email formats', itemListElement: L.TEMPLATES.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.title, url: `${URL}#s-${t.id}` })) }
];

const popular = ['sick-leave', 'urgent-leave', 'half-day-leave', 'bonafide', 'tc', 'internship-application', 'hi-sick-leave'];
const short = { 'sick-leave': 'Sick leave', 'urgent-leave': 'Family function leave', 'half-day-leave': 'Half day', 'bonafide': 'Bonafide', 'tc': 'TC', 'internship-application': 'Internship email', 'hi-sick-leave': 'हिंदी अवकाश पत्र' };
popular.forEach(id => { if (!L.TEMPLATES.some(t => t.id === id)) throw new Error('unknown template ' + id); });

const html = `<!DOCTYPE html>
<html lang="en-IN">
<head>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-J60HJ54DY0"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-J60HJ54DY0');</script>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}"/>
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1"/>
<link rel="canonical" href="${URL}"/>
<meta name="theme-color" content="#010614"/>
<meta property="og:title" content="${esc(title)}"/>
<meta property="og:description" content="${esc(desc)}"/>
<meta property="og:type" content="website"/>
<meta property="og:url" content="${URL}"/>
<meta property="og:site_name" content="Student Toolkit"/>
<meta property="og:locale" content="en_IN"/>
<meta property="og:image" content="${IMG}"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:site" content="@StudentToolkitIN"/>
<meta name="twitter:title" content="${esc(title)}"/>
<meta name="twitter:description" content="${esc(desc)}"/>
<meta name="twitter:image" content="${IMG}"/>
<link rel="icon" href="/logo-icon.png"/>
<link rel="apple-touch-icon" href="/logo-icon.png"/>
<link rel="manifest" href="/manifest.json?v=4"/>
${schema.map(ld).join('\n')}
<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1248976636881567');fbq('track','PageView');</script>
<link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@100..150,400..900&family=Hanken+Grotesk:wght@400;600;700&display=swap"/>
<link rel="stylesheet" href="/ui.css?v=1"/>
<link rel="stylesheet" href="/tools/writer/writer.css?v=${V}"/>
</head>
<body>
<a class="skip" href="#workspace">Skip to the letter writer</a>
<header class="top solid" id="top">
<a class="logo" href="/">Student Toolkit</a>
<nav aria-label="Main"><a href="/colleges/">Colleges</a><a href="/study-abroad/">Study abroad</a><a href="/blog/">Guides</a></nav>
<a class="btn" href="/tools/">All tools</a>
<details class="menu"><summary>Menu</summary><div><a href="/tools/">All tools</a><a href="/tools/college-predictor.html">College predictor</a><a href="/colleges/">College reviews</a><a href="/study-abroad/">Study abroad</a><a href="/blog/">Guides</a><a href="#faq">Questions</a></div></details>
</header>
<main>
<section class="band first"><div class="in">
<h1>Leave application and letter writer for students</h1>
<p class="lead">Pick what you need, type your details, and send it. ${N} formats in English and Hindi.</p>
<div id="popular" class="chips" aria-label="Most used formats">${popular.map(id => '<button type="button" class="chip" data-id="' + id + '" aria-pressed="' + (id === 'sick-leave') + '"' + (id.startsWith('hi-') ? ' lang="hi"' : '') + '>' + short[id] + '</button>').join('')}</div>
<details class="box" id="all"><summary>All ${N} formats</summary>
<label for="q">Search formats</label><input id="q" type="search" placeholder="leave, bonafide, fee, internship, hindi" autocomplete="off"/>
<div class="chips cats" role="toolbar" aria-label="Categories"><button type="button" class="chip cat" data-cat="all" aria-pressed="true">All</button>${cats.map(([id, , name]) => '<button type="button" class="chip cat" data-cat="' + id + '" aria-pressed="false">' + esc(name) + '</button>').join('')}</div>
<div id="tgrid"></div>
</details>
<noscript><p class="lead">Turn on JavaScript to use the writer, or copy a sample from the formats lower on this page.</p></noscript>

<div class="ws" id="workspace">
<div class="form">
<div id="tplHead" class="tplhead"><span><b>Sick leave application</b><small>Formal letter</small></span></div>
<div id="fields"></div>
<div class="row"><button class="btn alt" id="fillEx" type="button">Fill example</button><button class="btn alt" id="clearF" type="button">Clear fields</button><button class="btn" id="see" type="button">See my letter</button></div>
<h2 class="small">About you</h2>
<div class="two">
<div><label for="pf-name">Full name</label><input id="pf-name" autocomplete="name" placeholder="Ananya Sharma"/></div>
<div><label for="pf-roll">Roll number</label><input id="pf-roll" placeholder="22CS1047"/></div>
<div><label for="pf-course">Course and year</label><input id="pf-course" placeholder="B.Com, 2nd Year"/></div>
<div><label for="pf-college">College</label><input id="pf-college" placeholder="College name"/></div>
<div><label for="pf-city">City</label><input id="pf-city" placeholder="Bengaluru"/></div>
<div><label for="pf-gender">Hindi letters: write as</label><select id="pf-gender"><option value="">छात्र/छात्रा (both)</option><option value="m">छात्र</option><option value="f">छात्रा</option></select></div>
</div>
<details class="box"><summary>Phone, email and portfolio link</summary>
<label for="pf-phone">Phone</label><input id="pf-phone" autocomplete="tel" placeholder="+91"/>
<label for="pf-email">Email</label><input id="pf-email" type="email" autocomplete="email" placeholder="you@example.com"/>
<label for="pf-link">Portfolio, LinkedIn or GitHub (for job emails)</label><input id="pf-link" placeholder="linkedin.com/in/your-name"/>
</details>
<p class="lab">Tone</p><div class="seg" id="tone"><button data-v="formal" type="button">Formal</button><button data-v="polite" type="button">Polite</button><button data-v="confident" type="button">Confident</button></div>
<details class="box"><summary>Format, length and recipient</summary>
<p class="lab">Format</p><div class="seg" id="fmt"><button data-v="auto" type="button">Auto</button><button data-v="letter" type="button">Letter</button><button data-v="email" type="button">Email</button><button data-v="message" type="button">Message</button></div>
<p class="lab">Length</p><div class="seg" id="len"><button data-v="short" type="button">Short</button><button data-v="standard" type="button">Standard</button><button data-v="detailed" type="button">Detailed</button></div>
<div id="toWrap"><label for="to">Addressed to (letters)</label><select id="to"></select><input id="toCustom" aria-label="Custom recipient" placeholder="The Dean of Student Welfare" style="display:none"/></div>
<label for="toName">Recipient name (optional)</label><input id="toName" placeholder="Dr. R. K. Sharma"/>
<div id="saluteWrap"><label for="salute">Salutation</label><select id="salute"><option value="Sir/Madam">Respected Sir/Madam</option><option value="Sir">Respected Sir</option><option value="Madam">Respected Madam</option><option value="Dear">Dear Sir/Madam</option></select></div>
<label for="closing">Closing</label><select id="closing"><option value="auto">Auto</option><option value="traditional">Yours obediently</option><option value="modern">Yours sincerely</option></select>
<label for="ldate">Letter date</label><input type="date" id="ldate"/>
</details>
<div class="tips" id="tips"></div>
<button class="btn alt" id="clearProfile" type="button">Clear my saved details</button>
<p class="note">Your details stay in this browser. They are not sent to us or to any AI service.</p>
</div>

<section class="out" id="letter" aria-label="Your letter">
<p id="example" class="flag">This is an example. Type your own details and it becomes your letter.</p>
<div class="paper-wrap">
<div id="stale" style="display:none">You have edited the letter by hand, so field changes are not applied. <button class="btn" id="regen" type="button">Write it again from the fields</button></div>
<div class="subj" id="subjLine"><span>Subject:</span> <b id="subjText"></b> <button type="button" id="copySubj">Copy subject</button></div>
<div class="paper" id="paper" contenteditable="true" spellcheck="true" role="textbox" aria-multiline="true" aria-label="Letter preview, click to edit"></div>
</div>
<div class="quality" id="quality" aria-live="polite"></div>
<div class="attach" id="attach" hidden><p id="attachText"></p><label><input type="checkbox" id="attachOk"> <span>I have added this attachment</span></label></div>
<div class="bar">
<button class="btn" id="copyAll" type="button">Copy</button>
<button class="btn" id="whatsapp" type="button">WhatsApp</button>
<button class="btn alt" id="gmail" type="button">Gmail</button>
<button class="btn alt" id="outlook" type="button">Outlook</button>
<button class="btn alt" id="mailto" type="button">Mail app</button>
<button class="btn alt" id="dlDoc" type="button">Word (.doc)</button>
<button class="btn alt" id="print" type="button">Print / PDF</button>
<button class="btn alt" id="dlTxt" type="button">Text file</button>
<span id="edited" class="edited">Edited by you</span>
</div>
<details class="box hist"><summary>Recent letters <span id="histCount"></span></summary><ul id="histList"></ul></details>
</section>
</div>
</div></section>

<section class="band read"><div class="in">
<h2>How to write a formal application</h2>
<p>A college application has the same parts every time. Keep it to one page and ask for one thing.</p>
<figure><img src="/images/tools/formal-application-format.webp" width="1200" height="1764" loading="lazy" alt="Parts of a college leave application in order: To and the Principal’s address, date, subject, salutation, body with dates and reason, Thanking you, Yours obediently, name, roll number and course, place"/><figcaption>The order of a formal application, with an example sick leave letter.</figcaption></figure>
<ol>
<li><strong>Address:</strong> “To,” then the designation, college and city, each on its own line. In Hindi, start with “सेवा में,”.</li>
<li><strong>Date and subject:</strong> write the date in full. The subject says exactly what you want, for example “Application for sick leave from 12 to 14 January 2027”.</li>
<li><strong>Salutation:</strong> “Respected Sir/Madam,” for the Principal or HOD. “Dear Dr. Iyer,” in an email to a professor.</li>
<li><strong>Body:</strong> who you are (name, course, roll number), what happened and on which dates, what you request, and what you attach.</li>
<li><strong>Closing:</strong> “Thanking you,” then “Yours obediently,” for college authorities or “Yours sincerely,” for offices and companies, followed by your name, roll number, course and place.</li>
</ol>
<p>These are the usual conventions. If your college has its own form or format, use that.</p>

<h2>Before you hand it in</h2>
<ul>
<li>Attach what the letter mentions: medical certificate, invitation, offer letter or fee receipt.</li>
<li>Keep a photo of the signed copy and note the date you gave it.</li>
<li>No reply? Open “Recent letters” in the writer and press “Write reminder”.</li>
<li>Short of attendance? Work out your numbers first with the <a href="/tools/attendance.html">attendance calculator</a>.</li>
</ul>

<h2>Fees, certificates and ragging: check the official rule</h2>
<ul>
<li>UGC’s <a href="https://www.ugc.gov.in/pdfnews/1857727_Fee-Refund-Policy-2025-26.pdf" rel="noopener">fee refund notice for 2025-26</a> (October 2025) asks institutions to refund within 15 days of a written application and not to keep original certificates. Refund cut-off dates change by year, so ask for those of your batch. This 2025-26 notice is the latest we found (checked 2 January 2027).</li>
<li>Ragging: call the national anti-ragging helpline 1800-180-5522, listed on <a href="https://samadhaan.ugc.ac.in/" rel="noopener">UGC e-Samadhaan</a> and in <a href="https://www.ugc.gov.in/oldpdf/ragging/public_noitce_ragging110711.pdf" rel="noopener">UGC’s public notice</a>, or write to helpline@antiragging.in. In immediate danger, call 112.</li>
</ul>
<p>Last checked: ${CHECKED}.</p>

<h2 id="formats">All ${N} application and email formats, with samples</h2>
<p>The names, dates and figures in these samples are made up. Open one to read it, then use it with your own details.</p>
${groups}

<h2 id="faq">Questions students ask</h2>
${faqs.map(([q, a]) => '<details class="faq"><summary>' + esc(q) + '</summary><p>' + esc(a) + '</p></details>').join('\n')}

<h2>Related guides</h2>
<ul>
<li><a href="/blog/ats-resume-for-freshers-india.html">ATS-friendly resume for freshers: format, examples, checklist</a></li>
<li><a href="/blog/ctc-vs-in-hand-salary-freshers.html">CTC vs in-hand salary: how to read your first job offer</a></li>
<li><a href="/blog/how-to-check-college-is-genuine.html">Is your college genuine? 21-point check before paying fees</a></li>
</ul>
</div></section>
</main>
<footer class="foot"><div class="in"><div class="cols">
<div><a class="logo" href="/" style="color:var(--ink)">Student Toolkit</a><p style="margin:12px 0 18px;max-width:22em">Free tools and honest college reviews for students in India.</p><button class="btn alt" id="installBtn" type="button" hidden>Install the app</button></div>
<div><h3>Tools</h3><ul><li><a href="/tools/attendance.html">Attendance</a></li><li><a href="/tools/cgpa.html">CGPA</a></li><li><a href="/tools/college-predictor.html">College predictor</a></li><li><a href="/tools/salary-calculator.html">Salary</a></li><li><a href="/stock-scanner/">Stock scanner</a></li><li><a href="/tools/">All tools</a></li></ul></div>
<div><h3>Colleges</h3><ul><li><a href="/colleges/">BBA and MBA reviews</a></li><li><a href="/colleges/directory/">College directory</a></li><li><a href="/study-abroad/">Study abroad guides</a></li></ul></div>
<div><h3>Guides</h3><ul><li><a href="/blog/career-path-finder-india.html">Career paths by stream</a></li><li><a href="/blog/cgpa-vs-percentage-india.html">CGPA vs percentage</a></li><li><a href="/blog/mba-scam-colleges-india-2026.html">MBA scam colleges</a></li><li><a href="/blog/fraud-bba-colleges-india-2026.html">Fraud BBA colleges</a></li><li><a href="/blog/earn-with-ai-before-its-too-late.html">Earn with AI</a></li></ul></div>
<div><h3>About</h3><ul><li><a href="/about.html">About us</a></li><li><a href="/contact.html">Contact</a></li><li><a href="/editorial-policy.html">Editorial policy</a></li><li><a href="/privacy.html">Privacy</a></li><li><a href="https://instagram.com/studenttoolkit" rel="noopener">Instagram</a></li><li><a href="https://twitter.com/StudentToolkitIN" rel="noopener">X</a></li></ul></div>
</div><div class="end"><span>© 2026 Student Toolkit</span><span>3D student: Microsoft Rocketbox, <a href="/home/student-license.txt"><u>MIT licence</u></a></span></div></div></footer>
<div class="toast" id="toast" role="status"></div>
<script src="/tools/writer/templates.js?v=${V}"></script>
<script src="/tools/writer/writer.js?v=${V}"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'tools', 'letter-writer.html'), html);
console.log(`wrote tools/letter-writer.html ${(html.length / 1024).toFixed(0)} KB · ${N} templates · title ${title.length}c · desc ${desc.length}c`);
