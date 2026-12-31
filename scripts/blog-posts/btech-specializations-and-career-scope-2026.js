const JOSAA = 'https://josaa.admissions.nic.in';
const NTA = 'https://nta.ac.in/Download/Notice/ExamcalendarRevised.pdf';
const GATE = 'https://gate2027.iitm.ac.in/important_dates';
const ESE = 'https://www.upsc.gov.in/uploads/2026/09/Notif-ESEP-2027-Engl-160926.pdf';

module.exports = {
  slug: 'btech-specializations-and-career-scope-2026',
  noTrackers: true,
  robots: 'noindex,follow',
  title: 'BTech Branches: Which Specialisation to Choose in 2027',
  crumb: 'BTech branches',
  h1: 'BTech Branches: <em>Which One Should You Choose?</em>',
  dek: 'What each main branch studies, where it can lead, and what to check before you fill your choices.',
  desc: 'BTech specialisations compared: CSE, electronics, electrical, mechanical, civil, chemical and newer branches, branch change rules and 2027 dates.',
  section: 'Careers',
  keywords: 'btech specializations, which btech branch to choose, btech branches career scope',
  published: '2026-03-01', modified: '2026-12-31', checked: '2026-12-31',
  image: '/images/guides/btech-branch-choice-checks.webp',
  tldr: [
    'Choose by the subjects you can study for four years, not by one year’s hiring news.',
    'Do not count on changing branch later: several institutes have stopped it.',
    'For newer branches such as AI or data science, read the actual course list of that college.',
    'JEE Main 2027 has sessions in January and in April.'
  ],
  body: `
    <h2 id="branches">The main branches</h2>
    <div class="tbl"><table><thead><tr><th>Branch</th><th>You study</th><th>It can lead to</th></tr></thead><tbody>
      <tr><td><b>Computer science (CSE, IT)</b></td><td>Programming, data structures, operating systems, networks, databases</td><td>Software, data, security and cloud work</td></tr>
      <tr><td><b>Electronics and communication (ECE)</b></td><td>Circuits, signals, chips, communication systems</td><td>Chip design, embedded systems, telecom, also software</td></tr>
      <tr><td><b>Electrical (EE, EEE)</b></td><td>Machines, power systems, control, power electronics</td><td>Power and renewable energy, electric vehicles, automation</td></tr>
      <tr><td><b>Mechanical</b></td><td>Mechanics, thermodynamics, design, manufacturing</td><td>Automobile, manufacturing, energy, design work</td></tr>
      <tr><td><b>Civil</b></td><td>Structures, soil, transport, water and environment</td><td>Construction, infrastructure, government engineering posts</td></tr>
      <tr><td><b>Chemical</b></td><td>Process design, reactions, heat and mass transfer</td><td>Refineries, chemicals, pharmaceuticals, food processing</td></tr>
    </tbody></table></div>

    <h2 id="newer">Newer branches: AI, data science, cyber security, robotics</h2>
    <p>Many of these are computer science or core engineering with a set of special subjects. The name alone does not tell you the quality. Ask for the four-year course list, see who teaches the special subjects and whether the labs exist, and ask where the last batch of that branch was placed. A new branch may not have a passed-out batch yet.</p>

    <h2 id="choose">How to choose</h2>
    <figure><img src="/images/guides/btech-branch-choice-checks.webp" width="1200" height="892" loading="lazy" alt="Five checks before filling BTech branch choices: subjects you like, the course list, branch change rule, placements of that branch and total fee"><figcaption>Do these for each branch and college pair on your list.</figcaption></figure>
    <ol class="steps">
      <li><b>Look at the subjects.</b><br>Open a second-year syllabus of the branch. If you do not want to study those subjects, the job list will not save it.</li>
      <li><b>Compare college and branch together.</b><br>Ask each college for the placements of that branch, the median pay and how many of the whole batch were placed.</li>
      <li><b>Order your choices as you really want them.</b><br>Put a branch in the list only if you would join it.</li>
      <li><b>Count the full cost.</b><br>Four years of tuition, hostel and fees. See <a href="/blog/how-to-check-college-is-genuine.html">how to check a college</a>.</li>
    </ol>

    <h2 id="change">Can you change branch later?</h2>
    <p>Do not plan on it. The rule is set by each institute. For 2026-27, IIT Jodhpur’s <a href="${JOSAA}" rel="noopener" target="_blank">JoSAA institute profile</a> says branch change is not permitted, while IIT Delhi’s allows it only at the end of the first year, with conditions. Read the profile of every institute on your list.</p>

    <h2 id="after">After BTech: where the branch matters</h2>
    <ul>
      <li><b>GATE</b> (for MTech and other postgraduate admission) has 30 papers. GATE 2027 is run by IIT Madras on 6, 7, 13, 14, 20 and 21 February 2027 (<a href="${GATE}" rel="noopener" target="_blank">official dates</a>).</li>
      <li><b>UPSC Engineering Services</b> recruits in four disciplines only: civil, mechanical, electrical, and electronics and telecommunication (<a href="${ESE}" rel="noopener" target="_blank">ESE 2027 notice</a>).</li>
      <li><b>UPSC Civil Services, MBA entrance and many private jobs</b> are open to graduates of any branch. See the <a href="/blog/how-to-prepare-for-upsc-after-graduation.html">UPSC guide</a>.</li>
    </ul>

    <h2 id="dates">If you are taking JEE in 2027</h2>
    <p>NTA’s <a href="${NTA}" rel="noopener" target="_blank">exam calendar</a> lists JEE Main session 2 on 2 to 7 April 2027; session 1 is in January. NTA calls calendar dates tentative. Use the <a href="/tools/college-predictor.html">college predictor</a> for a first idea, and the official JoSAA ranks before you decide.</p>`,
  faqs: [
    ['Which BTech branch is best?', 'No branch is best for everyone. Pick subjects you can study for four years, then compare the placements of that branch at each college.'],
    ['Can I change my branch after first year?', 'It depends on the institute. Some have stopped branch change, some allow it on conditions, so read the institute’s rule before you join.'],
    ['Is CSE (AI and ML) different from CSE?', 'It usually adds compulsory AI subjects. Compare the two course lists at the same college.'],
    ['Can a mechanical or civil graduate work in software?', 'Some do, but it needs programming learnt and shown through projects, and each company sets which branches may apply.']
  ],
  sources: [['JoSAA institute profiles (branch change rules)', JOSAA], ['NTA examination calendar', NTA], ['GATE 2027, IIT Madras: important dates', GATE], ['UPSC Engineering Services Examination 2027 notice', ESE]],
  related: [['/blog/btech-reality-india-2026.html', 'Engineering', 'Reality of BTech in India'], ['/tools/college-predictor.html', 'Tool', 'College predictor'], ['/tools/career-path-finder.html', 'Tool', 'Career path finder'], ['/blog/what-to-do-after-12th.html', 'After 12th', 'What to do after 12th']]
};
