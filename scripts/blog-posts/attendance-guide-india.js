module.exports = {
  slug: "attendance-guide-india",
  noTrackers: true,
  title: "75% Attendance Rule in College: Condonation and Recovery",
  crumb: "Attendance guide",
  h1: "How to <em>Never Get Detained</em>: The College Attendance Guide",
  dek: "Where the 75% rule comes from, how many classes you can miss, what each university asks for, and what to do if you are already short.",
  desc: "The 75% attendance rule in Indian colleges: how to count safe skips, university rules with sources, condonation, and how to recover before exams.",
  section: "College Life",
  keywords: "75 percent attendance rule, college attendance rules India, attendance condonation, how to recover low attendance",
  published: "2026-03-11",
  modified: "2027-01-02",
  checked: "2027-01-02",
  image: "/images/tools/attendance-classes-you-can-miss-chart.webp",
  tldr: ["75% is common but not national: since 2025 each university fixes its own minimum.", "Mid-semester skips left = attended ÷ 0.75 − held, rounded down.", "Classes needed to get back to 75% = (0.75 × held − attended) ÷ 0.25, rounded up.", "If you are short, talk to your HOD early and keep medical or event documents."],
  script: "(function(){var a=document.getElementById('qc-attended'),t=document.getElementById('qc-total'),r=document.getElementById('qc-result');\nfunction run(){var x=Number(a.value),y=Number(t.value);if(a.value===''||!Number.isInteger(x)||!Number.isInteger(y)||y<1||x<0||x>y){r.textContent='Enter whole numbers: attended cannot be more than held.';return;}\nvar p=(x/y*100).toFixed(1),m=Math.floor((x*4-y*3)/3),n=y*3-x*4;r.textContent=x*4>=y*3?p+'%: safe. You can miss the next '+m+(m===1?' class':' classes')+' and stay at 75%.':p+'%: short. Attend the next '+n+(n===1?' class':' classes')+' in a row to reach 75%.';}\na.addEventListener('input',run);t.addEventListener('input',run);run();})();",
  faqs: [["What is the minimum attendance required in Indian colleges?", "75% is the most common number, but it is not one national rule. UGC's 2025 regulations leave the minimum to each university. IIT Madras (BTech) and Christ University ask for 85%, Delhi University's rule is two-thirds, and BITS Pilani sets no fixed minimum in its regulations."], ["How many classes can I skip with the 75% rule?", "Over a whole semester, up to one class in four: 25 out of 100. In the middle of a semester, divide the classes you attended by 0.75 and subtract the classes held. With 80 attended out of 100, you can miss the next 6."], ["How do I calculate my attendance percentage?", "Attendance % = classes attended ÷ classes held × 100. If you attended 58 of 76 classes, that is 76.3%."], ["How many classes do I need to get back to 75%?", "Classes needed = (0.75 × classes held − classes attended) ÷ 0.25, rounded up. At 72 out of 100, you need 12 classes in a row, not 3."], ["Can I be detained if my attendance is below 75%?", "Yes, if your college's rule says so. Many universities let students between about 65% and 75% sit the exam on medical, sports or similar grounds with documents, but this is never automatic. Apply before the exam form or hall ticket date."]],
  sources: [["UGC regulations of 2025 (clause 8)", "https://daa.uok.edu.in/Files/358d2f43-9d2b-4d45-aa03-618b7d58f8e7/Link/ugc_regulations_2025_UGPG_64d93f47-f833-4b42-b58f-4d654764b004.pdf"], ["VTU 2025 B.E./B.Tech regulations", "https://vtu.ac.in/wp-content/uploads/2026/05/B.E.B.Tech2025.pdf"], ["Delhi University attendance rules", "https://shyamlale.du.ac.in/wp-content/uploads/2024/12/Rules-Attendance.pdf"], ["VTU 2022 scheme regulations", "https://www.acsce.edu.in/acsce/wp-content/uploads/2025/08/View-2022-Scheme-Regulations.pdf"], ["Anna University 2021 regulations", "https://rcet.org.in/uploads/files/COE/Regulation/PG%20Regulation%202021.pdf"], ["IIT Madras BTech ordinances", "https://www.iitm.ac.in/sites/default/files/Ordinances/b.tech-2015.pdf"], ["VIT academic regulations", "https://vit.ac.in/sites/default/files/academic/Academic-Regulations.pdf"], ["Christ University general regulations", "https://christuniversity.in/general-regulations"], ["BITS Pilani academic regulations", "https://www.bits-pilani.ac.in/wp-content/uploads/AR_28_04_2023.pdf"], ["National Medical Commission MBBS rules", "https://nmc.org.in/whats-new/download/546"], ["CBSE 2027 attendance guidelines (Careers360 report)", "https://news.careers360.com/cbse-board-exams-2027-guidelines-schools-attendance-shortage-submission-sports-olympiad-students-exam-rescheduling-class-10th-12th"], ["Supreme Court stay on law-student attendance (Bar and Bench)", "https://www.barandbench.com/news/supreme-court-stays-delhi-hc-direction-allowing-law-students-with-low-attendance-to-sit-for-exams"], ["Supreme Court, 17 December 2026 (Verdictum)", "https://www.verdictum.in/supreme-court/ankita-j-sonawale-v-maharashtra-national-law-university-chhatrapati-sambhajinagar-2026-insc-1388-1628020"]],
  related: [["/tools/attendance.html", "Tool", "Attendance calculator by subject"], ["/blog/how-to-improve-cgpa-in-one-semester.html", "CGPA", "How to improve CGPA in one semester"], ["/tools/letter-writer.html", "Tool", "Write a leave application"], ["/blog/how-to-check-college-is-genuine.html", "College", "Is your college genuine? 21-point check"]],
  body: `


<p><strong>The fear is real.</strong> Every Indian college student has had that moment — checking their attendance percentage and feeling their stomach drop. This guide shows where the 75% rule comes from, how to work out your safe skips, and what to do if you are already short. The rules below link to the documents we read.
</p>

<h2 id="quick-check">Quick attendance check</h2>
<div class="box">
  <label for="qc-attended">Classes attended</label><input type="number" id="qc-attended" min="0" inputmode="numeric" value="58">
  <label for="qc-total">Total classes held</label><input type="number" id="qc-total" min="1" inputmode="numeric" value="76">
  <p id="qc-result" aria-live="polite"></p>
  <p>For subjects, other targets and a saved tracker, use the <a href="/tools/attendance.html">attendance calculator</a>.</p>
</div>
<h2 id="the-75-rule-what-it-actually-means">The 75% Rule: What It Actually Means</h2>
<p>Most Indian colleges ask for <strong>at least 75% attendance</strong> before you can write the semester exam. If you fall short and it is not condoned, you can be <strong>detained</strong>: you miss the exam and usually have to repeat the course or the semester.</p>
<p>You will often read that UGC makes 75% compulsory. That is out of date. The older 2003 regulations said ordinarily not less than 75%. The <a href="https://daa.uok.edu.in/Files/358d2f43-9d2b-4d45-aa03-618b7d58f8e7/Link/ugc_regulations_2025_UGPG_64d93f47-f833-4b42-b58f-4d654764b004.pdf" rel="noopener" target="_blank">UGC regulations of 2025 (clause 8)</a> replaced them and let each university fix its own minimum, with approval from its statutory bodies. So the number that counts is the one in <strong>your</strong> university's rules.</p>

<div class="box warn"><strong>Check two things in your handbook:</strong> the minimum percentage, and whether it applies to each subject or to all subjects together. A safe overall figure can hide one subject that is short.
</div>

<h2 id="the-attendance-formula-calculated-once-a">The Attendance Formula — Calculated Once and For All</h2>
<p>Stop guessing. Here is the exact formula every student needs to know:</p>

<div class="box info"><span class="t">Attendance Percentage Formula</span><p><b>Classes Attended ÷ Total Classes Held × 100</b></p><p>Example: Attended 58 out of 76 classes = (58 ÷ 76) × 100 = <strong>76.3%</strong>, safe</p></div>

<h3>How many classes can you safely skip?</h3>
<p>This is the question every student actually wants answered. Here is the formula for calculating your safe skip limit:</p>

<div class="box info"><span class="t">Maximum Skips in a Full Semester (75% rule)</span><p><b>Total Planned Classes × 0.25</b></p><p>Example: 120 planned classes → you can miss up to <strong>30 classes</strong></p></div>

<div class="tbl"><table>
  <thead><tr><th>Classes in semester</th><th>You can miss</th><th>Attend at least (75%)</th></tr></thead><tbody><tr><td>40</td><td>10</td><td>30</td></tr><tr><td>60</td><td>15</td><td>45</td></tr><tr><td>80</td><td>20</td><td>60</td></tr><tr><td>100</td><td>25</td><td>75</td></tr><tr><td>120</td><td>30</td><td>90</td></tr><tr><td>150</td><td>37</td><td>113</td></tr><tr><td>180</td><td>45</td><td>135</td></tr></tbody>
</table></div>

<figure><img src="/images/tools/attendance-classes-you-can-miss-chart.webp" width="1200" height="900" loading="lazy" alt="Bar chart of classes you can miss: in a 60 class subject, 15 at 75%, 12 at 80% and 9 at 85%"><figcaption>Classes you can miss in one subject over a semester, at a 75%, 80% or 85% minimum.</figcaption></figure>
<h3>Mid-semester: how many can you skip right now?</h3>
<p>Use this one during the semester: <strong>classes attended ÷ 0.75 − classes held</strong>, rounded down. With 80 attended out of 100, 80 ÷ 0.75 = 106.67, so you can miss the next 6 classes. A seventh takes you to 74.8%.</p>

<div class="box tip"><strong>Pro tip:</strong> Never cut it exactly at 75%. Always aim for at least 78–80%. A sudden illness, festival, or family emergency can drop you below the limit instantly if you're sitting right at the edge.
</div>

<div class="cta-banner">
  <h3>Calculate Your Attendance Instantly — Free</h3>
  <p>Enter your classes attended and total classes held. Know your exact percentage, safe skips, and how many more classes to attend — in seconds.</p>
  <a href="/tools/attendance.html" class="cta-btn">📊 Open Free Attendance Calculator →</a>
</div>

<h2 id="the-5-attendance-scenarios-every-student">The 5 Attendance Scenarios Every Student Faces</h2>

<div class="tbl"><table><thead><tr><th>Attendance</th><th>Zone</th><th>What to do</th></tr></thead><tbody><tr><td><b>85%+</b></td><td>Comfortable Zone</td><td>You have a healthy buffer. You can afford to miss a few more classes without stress. Keep it up.</td></tr><tr><td><b>78–84%</b></td><td>Safe Zone</td><td>You're safe but don't get complacent. An unexpected illness or trip could still cause problems.</td></tr><tr><td><b>75–77%</b></td><td>Danger Zone</td><td>You have a very small margin. At exactly 75%, the next missed class takes you below. Skip only for emergencies.</td></tr><tr><td><b>65–74%</b></td><td>Recovery Needed</td><td>You need to attend every remaining class AND explore condonation options. Talk to your HOD now.</td></tr><tr><td><b>Below 65%</b></td><td>Critical</td><td>Detention is likely unless you act immediately. Read the recovery section below and see your HOD today.</td></tr></tbody></table></div>
<h2 id="how-to-recover-low-attendance-step-by-st">How to Recover Low Attendance — Step by Step</h2>
<p>If your attendance is below 75%, you are not necessarily doomed. Here is exactly what to do, in order:</p>

<ol class="steps">
  <li>
    <b>Calculate exactly how many classes you need</b><br>Use our free calculator to find out how many consecutive classes you need to attend to reach 75%. This gives you a concrete target and stops the anxiety spiral.
  </li>
  <li>
    <b>Attend every single remaining class — zero exceptions</b><br>No "just one more skip". Starting today, treat every class as mandatory. Each class you attend increases your percentage. Recovery takes longer than it looks: going from 72 out of 100 to 75% needs 12 classes in a row (84 out of 112).
  </li>
  <li>
    <b>Talk to your HOD or professor early</b><br>Most colleges have a condonation policy. Many rules allow condonation between about 65% and 75% for medical, sports or similar reasons, with documents. The earlier you approach them, the better. Waiting until exam week is a mistake.
  </li>
  <li>
    <b>Apply for medical condonation if applicable</b><br>If your low attendance was due to illness, hospitalisation or a medical condition, get a proper doctor's certificate or hospital discharge summary. Submit it formally to your department. The limit differs: VTU's 2022 scheme allows up to 10%, and Anna University's 2021 regulations consider cases from 65% to 74%.
  </li>
  <li>
    <b>Check if online classes or extra sessions count</b><br>Some departments run extra or make-up classes that count. Ask in writing which sessions are counted, and check that cancelled classes are not in your total.
  </li>
  <li>
    <b>Know the exam back option as a last resort</b><br>If you are detained despite everything, find out whether your college allows you to appear in the exam in the next semester or as a back paper. It is not ideal — but it is not the end of the world either. Many students have recovered from a detained semester.
  </li>
</ol>

<h2 id="smart-attendance-strategy-for-the-whole">Smart Attendance Strategy for the Whole Semester</h2>
<p>The smartest students do not just try to hit 75% — they plan their attendance like a budget. Here is how to do it:</p>

<h3>The "Attendance Budget" Method</h3>
<p>At the start of every semester, calculate your total allowed skips. If 120 classes are scheduled and you need 75%, you have 30 classes you can miss. Think of these as a fixed budget. Spend them wisely on days when you genuinely need a break, have an important event, or are unwell. Do not "spend" them on laziness.</p>

<h3>Which subjects to prioritise</h3>
<p>Not all subjects track attendance equally strictly. Typically: lab practicals and clinical postings have stricter attendance than theory lectures. Internal marks based on attendance vary by subject. Always prioritise subjects where the professor personally marks attendance versus automated systems.</p>

<h3>Track it weekly, not monthly</h3>
<p>Most students only check their attendance when they receive a warning email — which is often too late. Check your percentage once a week. A small drop is easy to fix. A big drop accumulated over months is very difficult to recover from.</p>

<div class="cta-banner">
  <h3>Track Your Attendance Every Week — Takes 10 Seconds</h3>
  <p>Our free attendance calculator shows your current %, how many classes you can still skip, and how many you need to attend to reach 75%, 80% or any custom target.</p>
  <a href="/tools/attendance.html" class="cta-btn">📊 Try Free Attendance Calculator →</a>
</div>

<h2 id="university-wise-attendance-rules-with-so">University-Wise Attendance Rules, With Sources</h2>
<div class="tbl"><table>
  <thead><tr><th>University or course</th><th>Minimum</th><th>If you are short</th><th>Source</th></tr></thead>
  <tbody>
    <tr><td>Delhi University (UG)</td><td>Two-thirds, all subjects together</td><td>40% to two-thirds: at the Principal's discretion, shortfall to be made up</td><td><a href="https://shyamlale.du.ac.in/wp-content/uploads/2024/12/Rules-Attendance.pdf" rel="noopener" target="_blank">Read</a></td></tr>
    <tr><td>VTU, 2025 scheme (joined 2025-26 or later)</td><td>85% per course</td><td>Up to 10% on valid grounds with documents, so 75% is the floor</td><td><a href="https://vtu.ac.in/wp-content/uploads/2026/05/B.E.B.Tech2025.pdf" rel="noopener" target="_blank">Read</a></td></tr>
    <tr><td>VTU, 2022 scheme</td><td>85% per course</td><td>Up to 10%, so 75% is the floor</td><td><a href="https://www.acsce.edu.in/acsce/wp-content/uploads/2025/08/View-2022-Scheme-Regulations.pdf" rel="noopener" target="_blank">Read</a></td></tr>
    <tr><td>Anna University, R2021</td><td>75% overall</td><td>65% to 74% with a medical or sports certificate</td><td><a href="https://rcet.org.in/uploads/files/COE/Regulation/PG%20Regulation%202021.pdf" rel="noopener" target="_blank">Read</a></td></tr>
    <tr><td>IIT Madras, BTech</td><td>85%</td><td>None for casual absence</td><td><a href="https://www.iitm.ac.in/sites/default/files/Ordinances/b.tech-2015.pdf" rel="noopener" target="_blank">Read</a></td></tr>
    <tr><td>VIT</td><td>75% per course</td><td>Exempt with CGPA 9+ and no backlog</td><td><a href="https://vit.ac.in/sites/default/files/academic/Academic-Regulations.pdf" rel="noopener" target="_blank">Read</a></td></tr>
    <tr><td>Christ University</td><td>85%</td><td>Leave credit only above 75% actual attendance</td><td><a href="https://christuniversity.in/general-regulations" rel="noopener" target="_blank">Read</a></td></tr>
    <tr><td>BITS Pilani</td><td>No fixed minimum</td><td>Teachers may still consider regularity</td><td><a href="https://www.bits-pilani.ac.in/wp-content/uploads/AR_28_04_2023.pdf" rel="noopener" target="_blank">Read</a></td></tr>
    <tr><td>MBBS (NMC)</td><td>75% theory, 80% practical</td><td>College may arrange extra classes before the exam</td><td><a href="https://nmc.org.in/whats-new/download/546" rel="noopener" target="_blank">Read</a></td></tr>
    <tr><td>CBSE Class 10 and 12</td><td>75%</td><td>Up to 25% in serious cases, with documents</td><td><a href="https://news.careers360.com/cbse-board-exams-2027-guidelines-schools-attendance-shortage-submission-sports-olympiad-students-exam-rescheduling-class-10th-12th" rel="noopener" target="_blank">Read</a></td></tr>
  </tbody>
</table></div>
<p>Last checked: 2 January 2027. The Delhi University text we read covers the older three-year degrees, and other rules may change by batch, so confirm yours. For law: the Delhi High Court said in November 2025 that students should not be stopped from exams only for short attendance, but the Supreme Court <a href="https://www.barandbench.com/news/supreme-court-stays-delhi-hc-direction-allowing-law-students-with-low-attendance-to-sit-for-exams" rel="noopener" target="_blank">stayed that direction</a> from 26 May 2026. On 17 December 2026 it also said <a href="https://www.verdictum.in/supreme-court/ankita-j-sonawale-v-maharashtra-national-law-university-chhatrapati-sambhajinagar-2026-insc-1388-1628020" rel="noopener" target="_blank">condoning a shortage is at the university's discretion</a>. Ask your law school what it applies now.</p>

<h2 id="the-bottom-line">The Bottom Line</h2>
<p>Attendance in Indian colleges is not optional. Whatever number your college uses, being detained can cost you a semester. A two-minute check every week is usually enough to avoid it.</p>
<p>Start treating your attendance like a bank account. Check it weekly, budget your skips wisely, and act early if you see it dropping. And when in doubt — use the calculator.</p>


`
};
