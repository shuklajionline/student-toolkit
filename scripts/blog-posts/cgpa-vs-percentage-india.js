module.exports = {
  slug: "cgpa-vs-percentage-india",
  noTrackers: true,
  title: "CGPA vs Percentage: What Recruiters in India Check",
  crumb: "CGPA vs percentage",
  h1: "<em>CGPA vs Percentage</em>: Which One Matters to Indian Recruiters?",
  dek: "How to convert with your own university’s rule, what each kind of employer checks, and how to find a company’s real cut-off.",
  desc: "CGPA vs percentage for placements in India: university conversion rules with sources, a two-way converter, employer checks and how to find real cut-offs.",
  section: "Academic",
  keywords: "cgpa vs percentage, cgpa to percentage rule university, minimum cgpa for placements",
  published: "2026-03-11",
  modified: "2027-01-02",
  checked: "2027-01-02",
  image: "/images/guides/cgpa-to-percentage-by-university.webp",
  tldr: ["Most campus notices use marks as an eligibility line, often 60% or 6.0 CGPA.", "There is no single conversion for India: use the formula in your regulations.", "VTU (2022 and 2025), Anna (R2021), VIT and KTU (2019) use CGPA × 10; × 9.5 is CBSE’s old Class 10 formula.", "Read the current notice for each company; do not round 59.6% up to 60%."],
  script: "const convMsg='Enter either CGPA or percentage above';\nfunction convRule(){return parseFloat(document.getElementById('convRule').value);}\nfunction convertCGPA(){\n  const v=parseFloat(document.getElementById('cgpaInput').value),out=document.getElementById('convResult'),pct=document.getElementById('pctInput');\n  if(isNaN(v)){out.textContent=convMsg;pct.value='';return;}\n  if(v<0||v>10){out.textContent='CGPA must be from 0 to 10.';pct.value='';return;}\n  const r=(v*convRule()).toFixed(1);\n  pct.value=r;out.textContent=v+' CGPA × '+convRule()+' = '+r+'%';\n}\nfunction convertPct(){\n  const v=parseFloat(document.getElementById('pctInput').value),out=document.getElementById('convResult'),cg=document.getElementById('cgpaInput');\n  if(isNaN(v)){out.textContent=convMsg;cg.value='';return;}\n  const r=v/convRule();\n  if(v<0||r>10){out.textContent='That percentage is outside this formula\\'s range.';cg.value='';return;}\n  cg.value=r.toFixed(2);out.textContent=v+'% ÷ '+convRule()+' = '+r.toFixed(2)+' CGPA';\n}",
  faqs: [["Do Indian companies care more about CGPA or percentage?", "Most campus notices accept either. They use it as an eligibility line, often 60% or 6.0 CGPA, and then test you in other ways. Government and PSU forms usually ask for a percentage, so keep your university's conversion rule ready."], ["What is the minimum CGPA for placements in India?", "There is no single number. 60% or 6.0 CGPA is a common line for large recruiters, and some roles ask for more. The line changes by company, role and year, so use the notice your placement cell shares, not an old list on a website."], ["How do I convert CGPA to percentage?", "Use the formula in your university's regulations. VTU (2022 scheme), Anna University (R2021), VIT and KTU (2019 scheme) use CGPA × 10. So 8.0 is 80%. The × 9.5 formula comes from CBSE's old Class 10 grading, not from a UGC rule for colleges."], ["Is a 7.0 CGPA good for placements?", "It clears the common 6.0 line, so you can apply to most large campus recruiters. For roles with a higher line, check the notice. After that, tests, projects and interviews decide."], ["Does CGPA matter after 5 years of work experience?", "Much less in private jobs, where recruiters look at your work. Government jobs, some PSUs, higher studies and visa or background checks can still ask for your marks, so keep your marksheets safe."]],
  sources: [["VTU 2025 B.E./B.Tech regulations", "https://vtu.ac.in/wp-content/uploads/2026/05/B.E.B.Tech2025.pdf"], ["VTU 2022 scheme regulations", "https://www.acsce.edu.in/acsce/wp-content/uploads/2025/08/View-2022-Scheme-Regulations.pdf"], ["Anna University 2021 regulations", "https://rcet.org.in/uploads/files/COE/Regulation/PG%20Regulation%202021.pdf"], ["VIT academic regulations", "https://vit.ac.in/sites/default/files/academic/Academic-Regulations.pdf"], ["KTU order on CGPA conversion", "https://ece.cet.ac.in/wp-content/uploads/2023/07/1584-2023-KTU_230701_195752.pdf"], ["Mumbai University rule (GradeKar, third party)", "https://gradekar.com/cgpa-to-percentage/mumbai-university"], ["IIM Ahmedabad admission policy", "https://www.iima.ac.in/sites/default/files/2026-09/AdmissionProcedure_PGP_1109_2026.pdf"]],
  related: [["/tools/cgpa.html", "Tool", "CGPA calculator: SGPA, CGPA, percentage"], ["/blog/how-to-improve-cgpa-in-one-semester.html", "CGPA", "How to improve CGPA in one semester"], ["/blog/ats-resume-for-freshers-india.html", "Resume", "ATS-friendly resume for freshers"], ["/blog/first-internship-zero-experience.html", "Internships", "Internship with no experience"]],
  body: `


<p>
  <strong>Short answer:</strong> For most Indian companies, a minimum threshold in either CGPA or percentage is used as a filter — not a ranking. Once you clear it, nobody cares anymore. But <em>which</em> system matters, and <em>how much</em>, depends heavily on who you're applying to. Here's the complete breakdown.
</p>

<h2 id="cgpa-and-percentage-what-s-the-actual-di">CGPA and Percentage — What's the Actual Difference?</h2>
<p><strong>Percentage</strong> is the classic system used by Indian schools and many universities — it's a score out of 100. <strong>CGPA</strong> (Cumulative Grade Point Average) is a 10-point scale used by most modern colleges. Both measure academic performance — they're just different scales.</p>

<div class="grid2"><div class="card"><h3>CGPA System</h3><p>Graded on a 10-point scale. Used by IITs, NITs, BITS, and most autonomous universities. Your regulations say how it converts to a percentage.</p></div><div class="card"><h3>Percentage System</h3><p>Score out of 100. Still used on many older degrees and most school marksheets. PSU and government application forms usually ask for it.</p></div></div>
<h2 id="cgpa-to-percentage-use-your-university-s">CGPA to Percentage: Use Your University's Formula</h2>
<p>There is no single formula for all of India. Many websites say × 9.5 is the UGC standard. It is not. It comes from CBSE's old Class 10 grading. The university regulations we read use <strong>CGPA × 10</strong>:</p>
<div class="tbl"><table>
  <thead><tr><th>University</th><th>Formula</th><th>8.0 CGPA</th><th>Source</th></tr></thead>
  <tbody>
    <tr><td><strong>VTU, 2025 scheme</strong> (joined 2025-26 or later)</td><td>CGPA × 10</td><td>80%</td><td><a href="https://vtu.ac.in/wp-content/uploads/2026/05/B.E.B.Tech2025.pdf" rel="noopener" target="_blank">25OB26.0</a></td></tr>
    <tr><td><strong>VTU, 2022 scheme</strong></td><td>CGPA × 10</td><td>80%</td><td><a href="https://www.acsce.edu.in/acsce/wp-content/uploads/2025/08/View-2022-Scheme-Regulations.pdf" rel="noopener" target="_blank">22OB 6.7</a></td></tr>
    <tr><td><strong>Anna University, R2021</strong></td><td>CGPA × 10</td><td>80%</td><td><a href="https://rcet.org.in/uploads/files/COE/Regulation/PG%20Regulation%202021.pdf" rel="noopener" target="_blank">Clause 15.5.1</a></td></tr>
    <tr><td><strong>VIT</strong></td><td>CGPA × 10</td><td>80%</td><td><a href="https://vit.ac.in/sites/default/files/academic/Academic-Regulations.pdf" rel="noopener" target="_blank">FFCS regulations</a></td></tr>
    <tr><td><strong>KTU, 2019 scheme</strong></td><td>CGPA × 10 (was × 10 − 2.5 before 2023)</td><td>80%</td><td><a href="https://ece.cet.ac.in/wp-content/uploads/2023/07/1584-2023-KTU_230701_195752.pdf" rel="noopener" target="_blank">KTU order</a></td></tr>
    <tr><td><strong>Mumbai University</strong></td><td>No formula from 1 January 2026, actual marks are used</td><td>Ask your college</td><td><a href="https://gradekar.com/cgpa-to-percentage/mumbai-university" rel="noopener" target="_blank">GradeKar</a></td></tr>
  </tbody>
</table></div>

<figure><img src="/images/guides/cgpa-to-percentage-by-university.webp" width="1200" height="1000" loading="lazy" alt="8.0 CGPA is 80% under the VTU, Anna, VIT and KTU rules and 76% under the old CBSE formula; Mumbai University gives no formula from 2026"><figcaption>The same 8.0 CGPA under different written rules.</figcaption></figure>
<div class="box" id="converter">
  <h3>CGPA ↔ Percentage Converter</h3>
  <p>Pick the formula your university uses, then type in either box.</p>
  <div>
    <label for="convRule">Formula</label>
    <select id="convRule" onchange="convertCGPA()">
      <option value="10">CGPA × 10 (VTU 2022 and 2025, Anna, VIT, KTU)</option>
      <option value="9.5">CGPA × 9.5 (old CBSE formula)</option>
    </select>
  </div>
  <div class="grid2">
    <div>
      <label for="cgpaInput">Your CGPA (out of 10)</label>
      <input type="number" id="cgpaInput" placeholder="e.g. 7.8" min="0" max="10" step="0.01" oninput="convertCGPA()"/>
    </div>
    <div>
      <label for="pctInput">Your Percentage</label>
      <input type="number" id="pctInput" placeholder="e.g. 78" min="0" max="100" step="0.1" oninput="convertPct()"/>
    </div>
  </div>
  <div aria-live="polite" id="convResult">Enter either CGPA or percentage above</div>
</div>

<p><strong>On a form:</strong> write the percentage your university's rule gives, and keep the regulation page or a conversion certificate as proof. An employer can ask for it during verification.</p>

<h2 id="what-each-type-of-employer-actually-chec">What Each Type of Employer Actually Checks</h2>

<div class="grid2"><div class="card"><h3>Mass Recruiters (TCS, Infosys, Wipro)</h3><p><span class="pill">Often 60% / 6.0 CGPA</span></p><p>Marks mostly work as an eligibility line. After that, the aptitude test, coding round and interview decide. Check the notice for the year you apply.</p></div><div class="card"><h3>Product Startups & MNCs (Google, Flipkart, Razorpay)</h3><p><span class="pill">CGPA loosely checked</span></p><p>Rarely enforce strict cutoffs. They care far more about your GitHub, projects, problem-solving in interviews, and internship experience. Strong projects can matter more than a high CGPA.</p></div><div class="card"><h3>PSUs (BHEL, ONGC, NTPC via GATE)</h3><p><span class="pill">Percentage usually required</span></p><p>Each PSU sets its own minimum percentage in the recruitment notice, often with a relaxation for reserved categories. The GATE score then does most of the ranking.</p></div><div class="card"><h3>Banking & Government (IBPS, SBI, SSC)</h3><p><span class="pill">Graduation required</span></p><p>Just need a valid graduation degree. No minimum percentage in most cases (except some specialist officer roles). Focus on clearing the competitive exam, not CGPA.</p></div><div class="card"><h3>MBA (CAT → IIM, XAT → XLRI)</h3><p><span class="pill">IIM A: 50% minimum</span></p><p>IIM Ahmedabad needs 50% in graduation (45% for SC, ST and PwD). Marks are more than a filter there: Class 10, Class 12 and degree marks add points to the rating used for shortlisting (<a href="https://www.iima.ac.in/sites/default/files/2026-09/AdmissionProcedure_PGP_1109_2026.pdf" rel="noopener" target="_blank">official policy</a>).</p></div><div class="card"><h3>Core Engineering (L&T, Tata Steel, DRDO)</h3><p><span class="pill">Higher lines are common</span></p><p>Core employers often set a higher eligibility line than IT services firms, and technical questions go deeper. DRDO scientist posts ask for a first class degree. Read each notice.</p></div></div>
<h2 id="how-to-find-a-company-s-real-cutoff">How to Find a Company's Real Cutoff</h2>
<p>We removed our old company-by-company table, because we could not back every number with a current notice. Cutoffs change with the role and the year. Check them this way:</p>
<ul>
  <li><strong>Campus drive:</strong> read the job notice from your placement cell. Look for three things: the minimum in Class 10, 12 and degree, whether active backlogs are allowed, and the allowed education gap.</li>
  <li><strong>Off-campus:</strong> open the company's own careers page, not a forwarded message.</li>
  <li><strong>PSU or government:</strong> download the official notification and search for “minimum percentage” and “CGPA”. It normally says how to convert.</li>
  <li><strong>Borderline score:</strong> do not round up. 59.6% is not 60% unless the notice says rounding is allowed.</li>
</ul>

<h2 id="the-cgpa-paradox-when-a-higher-number-hu">The CGPA Paradox: When a Higher Number Hurts You</h2>
<p>Here's something most students don't realise: <strong>a 9.2 and a 7.1 CGPA often pass the same first filter</strong>, because both clear a 6.0 line. After that, the test and interview carry more weight in most IT hiring.</p>
<p>This creates a situation where students who obsess over grades at the cost of projects, internships, and skills end up worse off than students with average grades but a strong GitHub profile and one solid internship.</p>
<p>Extra points do matter for research and PhD admissions, many foreign universities, scholarships and some MBA shortlists. The civil services exam needs a degree but sets no minimum percentage.</p>

<h2 id="when-does-cgpa-actually-stop-mattering">When Does CGPA Actually Stop Mattering?</h2>

<ul><li><b>Fresher (0 years): CGPA matters as a filter.</b> Used to shortlist from thousands of applicants. Clear 6.0–6.5 and you're through. After that, it's skills and interview performance.</li><li><b>1–2 Years Experience: Mentioned, rarely weighted.</b> Still on your resume, still asked in interviews, but your job performance and current skills are the real evaluation criteria.</li><li><b>3–5 Years Experience: Almost completely irrelevant.</b> Nobody asks. Your work history, projects, and skills are all that matters. CGPA stays on your resume but is never discussed.</li><li><b>5+ Years Experience: Completely irrelevant (except PSU/govt).</b> Only government jobs and some PSUs still check academic marks at senior levels. In private sector — your degree isn't even on your resume anymore.</li></ul>

<h2 id="the-honest-verdict">The Honest Verdict</h2>
<p>Stop asking whether CGPA or percentage is "better." The real question is: <strong>are you clearing the threshold?</strong> For many campus jobs, 60% or 6.0 CGPA is the first gate. After that it is your skills, projects, internships, and communication that decide.</p>
<p>If you're below the threshold — focus on the next semester. If you're above it — stop worrying about grades and start building something.</p>

<div class="cta-banner">
  <h3>Know Your Exact CGPA in Seconds — Free</h3>
  <p>Our free CGPA calculator works out your semester and cumulative CGPA, then shows the percentage with the formula your university uses.</p>
  <a href="/tools/cgpa.html" class="cta-btn">📈 Open Free CGPA Calculator →</a>
</div>


`
};
