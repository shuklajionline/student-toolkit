const GAZA = 'https://www.unicef.org/media/180596/file/State-of-Palestine-Humanitarian-Situation-Update(Education),30-April-2026.pdf.pdf';
const OCHA = 'https://www.ochaopt.org/sites/default/files/Gaza_Reported_Impact_Snapshot_28_October_2026.pdf';
const YEMEN = 'https://www.unicef.org/yemen/education';
const SYRIA = 'https://www.unicef.org/emergencies/syrian-crisis';
const SYRIA_Q3 = 'https://www.unicef.org/media/185401/file/UNICEF-Syrian-Arab-Republic-Humanitarian-Situation-Report-No.3.pdf.pdf';
const LEBANON = 'https://www.unicef.org/media/184086/file/Lebanon-Humanitarian-Situation-Report-No.5,July-2026.pdf.pdf';
const MOSUL = 'https://news.un.org/en/story/2025/02/1159891';
const SINDHU = 'https://www.newsonair.gov.in/india-launches-operation-sindhu-to-evacuate-indian-nationals-from-iran';
const a = (u, t) => `<a href="${u}" rel="noopener" target="_blank">${t}</a>`;

module.exports = {
  slug: 'students-affected-middle-east-wars',
  noTrackers: true,
  robots: 'noindex,follow',
  title: 'How War Affects Students: Gaza, Yemen, Syria, Lebanon',
  crumb: 'War and students',
  h1: 'How War Is Affecting <em>Students in the Middle East</em>',
  dek: 'Damaged schools and lost years in Gaza, Yemen, Syria, Lebanon and Iraq, with the UN source next to each figure.',
  desc: 'How war affects education in Gaza, Yemen, Syria, Lebanon and Iraq: damaged schools and children out of school, with UNICEF and OCHA sources.',
  section: 'World',
  keywords: 'students affected by war, education in gaza, yemen children out of school, syria education crisis',
  published: '2026-03-06', modified: '2026-12-31', checked: '2026-12-31',
  image: '/images/guides/war-and-schooling-un-figures.webp',
  tldr: [
    'Gaza: nearly 98% of school buildings were damaged, UNICEF said in April 2026.',
    'Yemen: about 3.2 million school-age children are out of school.',
    'Syria: at least 2.45 million children are out of school.',
    'Lebanon: more than 352 schools were damaged or destroyed in the 2026 escalation, by UNICEF’s July report.'
  ],
  body: `
    <h2 id="numbers">The figures</h2>
    <figure><img src="/images/guides/war-and-schooling-un-figures.webp" width="1200" height="784" alt="UNICEF figures for 2026: nearly 98 percent of Gaza school buildings damaged, 3.2 million children out of school in Yemen, at least 2.45 million in Syria, more than 352 schools damaged or destroyed in Lebanon"><figcaption>War zones are hard to count in. Treat every figure as of its date.</figcaption></figure>

    <h2 id="gaza">Gaza</h2>
    <p>UNICEF’s ${a(GAZA, 'education update of 30 April 2026')} reported damage to nearly 98% of school buildings, with over 93% needing major repair or full rebuilding. Much of the learning that goes on is in temporary spaces: about 570,000 preschool and school-age children were enrolled in them as of September 2026, according to the ${a(OCHA, 'OCHA snapshot of 28 October 2026')}.</p>

    <h2 id="yemen">Yemen</h2>
    <p>About ${a(YEMEN, '3.2 million school-age children are out of school')}, UNICEF says, up from 1.8 million in 2015. More than half of them are girls. It also reports that fighting since August 2026 closed or suspended more than 1,160 schools, affecting over half a million students.</p>

    <h2 id="syria">Syria</h2>
    <p>UNICEF’s ${a(SYRIA, 'Syria crisis page')} puts the number of children out of school at 2.45 million, with a million more at risk of dropping out. Its ${a(SYRIA_Q3, 'later situation report')} gives about 2.7 million. Schools have been destroyed, damaged or used as shelters.</p>

    <h2 id="lebanon">Lebanon</h2>
    <p>The escalation that began in March 2026 damaged or destroyed more than 352 public and private schools, and many others were used as shelters (${a(LEBANON, 'UNICEF report, July 2026')}).</p>

    <h2 id="iraq">Iraq: rebuilding takes years</h2>
    <p>The war against ISIS wrecked much of Mosul, including the university library. Restoration with UN support went on for years after the fighting ended (${a(MOSUL, 'UN News, February 2025')}).</p>

    <h2 id="why">Why the damage lasts</h2>
    <ul>
      <li>Families move again and again, so children cannot stay in one school.</li>
      <li>Teachers leave or go unpaid.</li>
      <li>Records and certificates are lost, which makes admission elsewhere harder.</li>
      <li>Fear and loss make it hard to study even where a class is open.</li>
    </ul>

    <h2 id="india">If you are an Indian student going to the region</h2>
    <ul>
      <li>Read the current advisory of the ${a('https://www.mea.gov.in', 'Ministry of External Affairs')} and of the Indian embassy before you pay any fee.</li>
      <li>Register with the embassy when you arrive, and keep copies of your passport and study records online.</li>
      <li>Ask the university in writing what happens to fees and credits if classes stop.</li>
      <li>Plans can break suddenly: in June 2025 India had to bring students out of Iran under ${a(SINDHU, 'Operation Sindhu')}.</li>
    </ul>`,
  faqs: [
    ['How many children are out of school in Yemen?', 'UNICEF puts it at about 3.2 million school-age children in 2026.'],
    ['What happened to schools in Gaza?', 'UNICEF reported in April 2026 that nearly 98% of school buildings had been damaged.'],
    ['Why do different reports give different numbers?', 'They count different things on different dates, and access in a war zone is limited. Check the date and the source of every figure.']
  ],
  sources: [['UNICEF: State of Palestine education update, 30 April 2026', GAZA], ['OCHA: Gaza reported impact snapshot, 28 October 2026', OCHA], ['UNICEF Yemen: education', YEMEN], ['UNICEF: Syrian crisis', SYRIA], ['UNICEF Syria: humanitarian situation report No. 3, 2026', SYRIA_Q3], ['UNICEF Lebanon: situation report No. 5, July 2026', LEBANON], ['UN News: Mosul, February 2025', MOSUL], ['All India Radio News: Operation Sindhu, June 2025', SINDHU]],
  related: [['/study-abroad/index.html', 'Study abroad', 'Study abroad guides'], ['/blog/education-loan-for-study-abroad.html', 'Money', 'Education loan for study abroad'], ['/blog/what-to-do-after-12th.html', 'After 12th', 'What to do after 12th'], ['/blog/', 'Guides', 'All guides']]
};
