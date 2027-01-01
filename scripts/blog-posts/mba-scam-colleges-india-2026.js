// MBA red flags. The fake list is copied word for word from UGC's February 2026 list (checked 30 and 31 December 2026).
// Build: node scripts/build-blog.js --only=mba-scam-colleges-india-2026
const fs = require('fs'), path = require('path');
const link = (u, t) => `<a href="${u}" rel="noopener" target="_blank">${t}</a>`;
const FAKE = fs.readFileSync(path.join(__dirname, 'ugc-fake-list-feb-2026.txt'), 'utf8').trim();

module.exports = {
  slug: 'mba-scam-colleges-india-2026',
  title: 'MBA Scam Colleges in India: UGC Fake List and Red Flags',
  crumb: 'MBA red flags',
  h1: 'MBA Scam Colleges in India: <em>UGC’s Fake List, Red Flags</em> and Payback',
  dek: 'What is officially fake, what is only a poor deal, and how to tell them apart before you take a loan.',
  desc: 'The 32 names on UGC’s February 2026 fake university list, MBA red flags, MBA or PGDM, and how to work out whether the fee is worth it.',
  section: 'Colleges',
  keywords: 'mba scam colleges, ugc fake university list mba, mba red flags, is mba worth it, pgdm vs mba, mba fees roi',
  published: '2026-04-20', modified: '2026-12-31', checked: '2026-12-31',
  image: '/images/guides/mba-payback-fee-over-median.webp',
  noPixel: true,
  tldr: [
    'UGC’s list dated February 2026 has <b>32 fake universities</b>, 12 of them in Delhi. Their degrees are not valid.',
    'A college that is not on that list can still be a poor deal. That is not the same as fake.',
    'For a PGDM, check <b>AICTE</b> approval. For an MBA degree, check the university with <b>UGC</b>.',
    'Divide the total fee by the <b>median</b> pay before you borrow.'
  ],
  body: `
    <h2 id="kinds">Fake, or only a poor deal?</h2>
    <div class="grid2">
      <div class="card dont"><h3>Officially fake</h3><p>UGC has named it. Its degrees are not valid.</p></div>
      <div class="card"><h3>Legal but weak</h3><p>It may be approved, yet charge a lot and place few students well. Judge it on fee, median pay and roles. We name no such college as a fraud.</p></div>
    </div>

    <h2 id="fake-list">UGC’s fake university list, February 2026</h2>
    <p>We name only what UGC itself has listed. If any body on this list offers you an MBA or any other degree, the degree is not valid unless UGC changes its status.</p>
    <p>${link('https://www.ugc.gov.in/universitydetails/Fakeuniversity', 'UGC’s official list')}, dated February 2026, has <strong>32 names</strong>, and 12 of them are in Delhi. Names in bold sound like business or management institutes, so MBA applicants should take extra care. We found no newer list on 31 December 2026.</p>
    <div class="tbl" tabindex="0" role="region" aria-label="UGC fake university list">${FAKE}</div>
    <div class="box warn"><span class="t">Match the address too</span><p>The names are copied from the UGC list. Some are close to the names of genuine colleges, so match the address on the UGC page. Or type the name into <a href="/tools/check-my-college.html">Check My College</a>.</p></div>

    <h2 id="signs">Red flags of a poor MBA college</h2>
    <ul>
      <li><b>“100% placement” with no numbers.</b> Ask for batch size, number who sought a job, number placed and median pay.</li>
      <li><b>Only the highest package.</b> One student’s offer says nothing about the middle student.</li>
      <li><b>Cold calls and “pay today” scholarships.</b></li>
      <li><b>Recruiter logos with no proof</b> of who hired whom last year.</li>
      <li><b>“Approval is under process.”</b> Do not pay.</li>
      <li><b>A new buzzword specialisation</b> and no company that hires for it from that campus.</li>
    </ul>

    <h2 id="pgdm">MBA or PGDM?</h2>
    <p>An MBA is a degree from a university. A PGDM is a diploma from an autonomous institute and should have ${link('https://www.aicte-india.org/', 'AICTE')} approval. Some PGDMs, such as those of XLRI, SPJIMR and MDI, are highly regarded. For government jobs or a PhD, ask whether the PGDM has equivalence to an MBA. An online MBA is valid only if UGC’s ${link('https://deb.ugc.ac.in/', 'Distance Education Bureau')} recognises the institution and programme for that year.</p>

    <h2 id="roi">Is the fee worth it?</h2>
    <p><b>Total fee ÷ median yearly pay</b> gives a first comparison in years. It leaves out tax, living cost and loan interest, so real repayment takes longer. Add those before you borrow.</p>
    <figure><img src="/images/guides/mba-payback-fee-over-median.webp?v=2" width="1200" height="1423" alt="Total fee divided by median yearly pay for ten MBA colleges, from 0.63 years at IIM Lucknow to 1.06 at XLRI" loading="lazy" decoding="async"><figcaption>Our own division of the figures in the <a href="/blog/bba-mba-colleges-india.html#mba">comparison table</a>. Years of the figures differ, and some are reported, not official.</figcaption></figure>
    <p>An example with made-up numbers: a ₹12 lakh fee with a ₹4 lakh median is 3 years even before tax and rent. That is a warning. A bank giving a loan does not mean the college is good.</p>

    <h2 id="abroad">MBA in India or abroad?</h2>
    <p>For a career in India, a strong Indian MBA usually costs much less. A foreign MBA adds living cost and visa risk, and many good ones expect work experience. Compare with the <a href="/tools/study-abroad-finder.html">study abroad finder</a>.</p>

    <h2 id="fit">Choosing a specialisation</h2>
    <p>Choose by the work you want: finance (numbers and accounts), marketing (customers and sales), analytics (data tools), operations (processes and supply chains), HR (people and policy). Then check which companies hire for it from that campus.</p>

    <h2 id="before">Before you pay</h2>
    <p>Run the <a href="/blog/how-to-check-college-is-genuine.html#checklist">21-point college check</a>, then get median pay, number placed, total cost and the refund rule in writing.</p>
`,
  faqs: [
    ['Are there scam MBA colleges in India?', 'UGC names fake universities whose degrees are not valid. Separately, some legal colleges mislead with placement claims or pressure. Check approval with UGC or AICTE and ask for median pay.'],
    ['Is an MBA worth it in India?', 'It can be, when the fee is reasonable against the median pay and the college places students in the kind of work you want. A high fee with weak placements is a bad deal.'],
    ['How do I identify fake placement claims?', 'Ask for batch size, number placed, median and average salary and company-wise offers. Then look up recent graduates on LinkedIn.'],
    ['Is a PGDM valid?', 'A PGDM from an AICTE-approved institute is a recognised diploma, not a university degree. Ask about MBA equivalence if you need it for government jobs or a PhD.']
  ],
  sources: [
    ['UGC: fake universities (February 2026 list)', 'https://www.ugc.gov.in/universitydetails/Fakeuniversity'],
    ['AICTE', 'https://www.aicte-india.org/'],
    ['UGC Distance Education Bureau', 'https://deb.ugc.ac.in/'],
    ['NAAC', 'https://www.naac.gov.in/'],
    ['NIRF', 'https://www.nirfindia.org/']
  ],
  related: [
    ['/blog/how-to-check-college-is-genuine.html', 'Check', 'Is your college genuine? 21 points'],
    ['/blog/bba-mba-colleges-india.html', 'Compare', 'BBA and MBA colleges: fees and pay'],
    ['/tools/check-my-college.html', 'Tool', 'Check My College'],
    ['/colleges/', 'Directory', 'College reviews and directory']
  ]
};
