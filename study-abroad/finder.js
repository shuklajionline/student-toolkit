/* Student Toolkit — Study Abroad Finder app (runs fully in the browser, no API calls). */
(function () {
  'use strict';
  const D = window.SA_DATA, SP = window.SA_PLAN;
  if (!D || !SP) return;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BY = Object.fromEntries(D.COUNTRIES.map(c => [c.slug, c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('sa_' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('sa_' + k, JSON.stringify(v)); } catch {} }
  };
  const fx = Object.assign({}, D.FX, store.get('fx', {}));
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const track = (name, params) => { try { window.gtag && gtag('event', name, params || {}); } catch {} };

  // ── Money helpers ─────────────────────────────────────
  const toInr = (amt, cur) => amt * (fx[cur] || 1);
  function lakh(n) {
    if (!isFinite(n)) return '—';
    if (Math.abs(n) >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
    if (Math.abs(n) >= 1e5) return '₹' + (n / 1e5).toFixed(1) + ' lakh';
    return '₹' + Math.round(n).toLocaleString('en-IN');
  }
  const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const loc = (n, cur) => (D.SYM[cur] || cur + ' ') + Math.round(n).toLocaleString('en-US');
  const mid = a => (a[0] + a[1]) / 2;
  const lvlKey = l => (l === 'pg' ? 'pg' : 'ug');
  function yearly(c, level, pick = 'mid') {
    const f = pick === 'min' ? a => a[0] : pick === 'max' ? a => a[1] : mid;
    const t = f(c.tuition[lvlKey(level)]);
    const l = f(c.living) * 12;
    return toInr(t + l + (c.insurance.amount || 0), c.cur);
  }

  // ── Tabs (deep-linkable: #tab=calc&c=germany) ─────────
  const tabs = $$('.tab');
  function showTab(id, push) {
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === id)));
    $$('.panel').forEach(p => p.classList.toggle('on', p.id === 'p-' + id));
    if (push) history.replaceState(null, '', '#tab=' + id);
    // cost numbers and ticks may have changed on another tab
    if (id === 'plan') plan();
    if (id === 'docs') checklist();
  }
  tabs.forEach(t => t.addEventListener('click', () => { showTab(t.dataset.tab, true); track('sa_tab', { tab: t.dataset.tab }); }));

  // Fill every country <select>
  function countryOptions(filter) {
    return D.COUNTRIES.filter(filter || (() => true)).map(c => `<option value="${c.slug}">${esc(c.short)}</option>`).join('');
  }
  $$('select[data-countries]').forEach(s => { s.innerHTML = (s.dataset.countries === 'blank' ? '<option value="">— choose —</option>' : '') + countryOptions(); });

  // ── 1. MATCHER ────────────────────────────────────────
  const mForm = $('#matchForm');
  const budgetEl = $('#mBudget'), budgetOut = $('#mBudgetOut');
  if (budgetEl) budgetEl.addEventListener('input', () => { budgetOut.textContent = budgetEl.value >= 80 ? '₹80 lakh+' : '₹' + budgetEl.value + ' lakh'; });

  function match(silent) {
    const level = $('#mLevel').value, field = $('#mField').value;
    const budget = +budgetEl.value * 1e5, noLimit = +budgetEl.value >= 80;
    const ielts = $('#mIelts').value; // '', 'none', '5.5'…
    const pri = $$('input[name=pri]:checked').map(i => i.value);
    const w = k => (pri.includes(k) ? 2.2 : 1);
    const med = level === 'mbbs' || field === 'med';
    const pool = D.COUNTRIES.filter(c => (med ? (c.mbbs || c.strong.includes('med')) : !c.mbbs));
    const fit = [], over = [];
    pool.forEach(c => {
      const lowCost = yearly(c, level, 'min'), typCost = yearly(c, level, 'mid');
      const why = [], warn = [];
      let s = 0, max = 0;
      // Budget (25)
      max += 25 * w('cost');
      if (noLimit || typCost <= budget) { s += 25 * w('cost'); why.push(`Typical yearly cost ${lakh(typCost)} fits your budget`); }
      else if (lowCost <= budget) { s += 12 * w('cost'); why.push(`Fits only with a cheaper city/university (from ${lakh(lowCost)}/yr)`); }
      // Field strength (20)
      max += 20;
      if (field && c.strong.includes(field)) { s += 20; why.push(`Strong for ${D.FIELDS[field]}`); }
      else if (field) { s += 6; }
      else s += 12;
      // Post-study work (15)
      max += 15 * w('psw');
      s += Math.min(c.psw.months, 36) / 36 * 15 * w('psw');
      if (c.psw.months >= 24) why.push(`Post-study work up to ${c.psw.months} months`);
      else if (!med && c.psw.months === 0) warn.push('No post-study work visa');
      // PR (10)
      max += 10 * w('pr');
      s += (c.pr.level / 4) * 10 * w('pr');
      if (c.pr.level >= 4 && pri.includes('pr')) why.push('Clearer route to permanent residence');
      // Part-time work (10)
      max += 10 * w('work');
      s += Math.min(c.work.hours, 24) / 24 * 10 * w('work');
      if (pri.includes('work') && c.work.hours >= 20) why.push(`Part-time work: ${c.work.hours >= 40 ? 'no weekly cap for full-time students' : c.work.hours + ' hrs/week in term'}`);
      // English-only life (10)
      max += 10 * w('english');
      if (c.englishLife) { s += 10 * w('english'); if (pri.includes('english')) why.push('Daily life and jobs work in English'); }
      else if (pri.includes('english')) warn.push('Local language needed for most jobs');
      // Near India (5)
      max += 5 * w('near');
      s += Math.max(0, 1 - (c.flightInr[0] - 10000) / 60000) * 5 * w('near');
      if (pri.includes('near') && c.flightInr[0] <= 30000) why.push('Short, cheap flights from India');
      // Scholarships (5)
      max += 5 * w('schol');
      const big = c.scholarships.some(x => /full|fully|stipend|tuition \+/i.test(x[2]));
      if (big) { s += 5 * w('schol'); if (pri.includes('schol')) why.push('Fully funded scholarships exist (competitive)'); }
      // English test
      if (!med && ielts) {
        const need = c.english.ielts[0];
        if (ielts === 'none') { if (c.english.waiver) why.push('IELTS waiver possible at some universities'); else { s -= 8; warn.push(`Usually needs IELTS ${need}+`); } }
        else if (+ielts < need) { s -= 10; warn.push(`Most programs ask IELTS ${need}+`); }
      }
      const score = Math.max(5, Math.min(99, Math.round((s / max) * 100)));
      const row = { c, score, why: why.slice(0, 4), warn, lowCost, typCost };
      (noLimit || lowCost <= budget ? fit : over).push(row);
    });
    fit.sort((a, b) => b.score - a.score);
    over.sort((a, b) => a.lowCost - b.lowCost);
    renderMatches(fit, over, level);
    if (!silent) track('sa_match', { level, field, budget: budgetEl.value, priorities: pri.join(',') });
  }
  function renderMatches(fit, over, level) {
    const out = $('#matchOut');
    if (!fit.length) {
      out.innerHTML = `<div class="note warn">No country fits that budget at typical costs. Try raising the budget, choosing Germany/Italy/Poland-type low-tuition options, or count scholarships. Closest options:</div>` + over.slice(0, 5).map(r => item(r, level)).join('');
      return;
    }
    out.innerHTML = `<p class="meta-line">${fit.length} countries fit · ranked by how well they match your priorities · costs include tuition, living and insurance per year, at exchange rates of 29 December 2026</p>` +
      fit.slice(0, 4).map(r => item(r, level)).join('') +
      (fit.length > 4 ? `<details><summary>Show ${fit.length - 4} more</summary>${fit.slice(4).map(r => item(r, level)).join('')}</details>` : '') +
      (over.length ? `<details><summary>Over your budget (${over.length})</summary><p>${over.map(r => `${esc(r.c.short)} from ${lakh(r.lowCost)}/yr`).join(' · ')}</p></details>` : '');
  }
  function item(r, level) {
    const c = r.c;
    return `<div class="ri"><div class="score" title="Match score">${r.score}</div><div>
      <h3><a href="/study-abroad/${c.page}">${esc(c.name)}</a></h3>
      <div><span class="pill o">${lakh(r.lowCost)} – ${lakh(yearly(c, level, 'max'))} / yr</span><span class="pill b">Work after study: ${c.psw.months ? c.psw.months + ' mo' : 'none'}</span><span class="pill">${esc(c.work.hours ? c.work.hours + ' hrs/wk' : 'limited work')}</span></div>
      <ul>${r.why.map(x => `<li>${esc(x)}</li>`).join('')}${r.warn.map(x => `<li style="color:var(--red)">${esc(x)}</li>`).join('')}</ul></div>
      <div class="cc-a" style="flex-direction:column"><button type="button" class="btn sm ghost" data-calc="${c.slug}">Cost</button><button type="button" class="btn sm ghost" data-cmp="${c.slug}">Compare</button></div></div>`;
  }
  if (mForm) {
    mForm.addEventListener('submit', e => { e.preventDefault(); match(); $('#matchOut').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    budgetEl.dispatchEvent(new Event('input'));
    match(true); // results are on screen from the start
  }

  // ── 2. COST + LOAN CALCULATOR ─────────────────────────
  const cc = { c: $('#cCountry'), lvl: $('#cLevel'), city: $('#cCity'), yrs: $('#cYears'), tui: $('#cTuition'), liv: $('#cLiving'), rate: $('#cRate'), sch: $('#cSchol'), own: $('#cOwn'), int: $('#cInt'), ten: $('#cTenure'), sal: $('#cSalary'), apps: $('#cApps') };
  const NUMS = ['yrs', 'tui', 'liv', 'sch', 'own', 'int', 'ten', 'sal', 'apps'];
  function prefill() {
    const c = BY[cc.c.value]; if (!c) return;
    if (c.mbbs) cc.lvl.value = 'ug';
    const def = SP.defaults(c, cc.lvl.value, cc.city.value), mine = store.get('nums', {})[c.slug];
    ['tui', 'liv', 'yrs'].forEach(k => (cc[k].value = def[k]));
    if (mine && mine.lvl === cc.lvl.value && mine.city === cc.city.value) NUMS.forEach(k => (cc[k].value = mine.v[k]));
    cc.rate.value = fx[c.cur];
    $$('.curr').forEach(s => (s.textContent = c.cur));
    calc();
  }
  function keepNumbers() {
    const c = BY[cc.c.value]; if (!c) return;
    const all = store.get('nums', {});
    all[c.slug] = { lvl: cc.lvl.value, city: cc.city.value, v: Object.fromEntries(NUMS.map(k => [k, cc[k].value])) };
    store.set('nums', all);
    store.set('loan', { own: cc.own.value, int: cc.int.value, ten: cc.ten.value });
  }
  function calc() {
    const c = BY[cc.c.value]; if (!c) return;
    const rate = +cc.rate.value || fx[c.cur];
    if (rate !== D.FX[c.cur]) { fx[c.cur] = rate; store.set('fx', Object.fromEntries(Object.entries(fx).filter(([k, v]) => v !== D.FX[k]))); }
    const e = SP.estimate(c, Object.fromEntries(NUMS.map(k => [k, cc[k].value])), rate);
    const { yrs, tuiY, livY, insY, schY, visa, flights, tests, apps, setup, perYear, total, r, n, accrued, emi, totalPay, sal, emiShare } = e;
    const P = e.loan;
    // Proof of funds
    // UK asks more for London; the "Big city" choice is treated as London
    const living = cc.city.value === 'expensive' && c.funds.amountHigh ? c.funds.amountHigh : c.funds.amount;
    const pof = living ? living * rate + (['uk', 'canada', 'australia', 'ireland', 'new-zealand', 'netherlands'].includes(c.slug) ? tuiY : 0) : null;

    $('#calcOut').innerHTML = `
      <div class="out">
        <div class="card"><small>Total course cost</small><b>${lakh(total)}</b><div class="meta-line">${yrs} yr${yrs > 1 ? 's' : ''} incl. one-time costs</div></div>
        <div class="card"><small>Per year</small><b>${lakh(perYear)}</b><div class="meta-line">tuition + living + insurance${schY ? ' − scholarship' : ''}</div></div>
        <div class="card"><small>Monthly living</small><b>${inr(livY / 12)}</b><div class="meta-line">${loc(+cc.liv.value || 0, c.cur)} / month</div></div>
        <div class="card"><small>Show for visa</small><b>${pof ? lakh(pof) : 'Varies'}</b><div class="meta-line">${pof ? 'approx. proof of funds' : 'see official rule'}</div></div>
      </div>
      <div class="tbl-wrap" style="margin-top:12px"><table><tbody>
        <tr><td>Tuition × ${yrs} yrs</td><td class="num">${lakh(tuiY * yrs)}</td></tr>
        <tr><td>Living × ${yrs} yrs</td><td class="num">${lakh(livY * yrs)}</td></tr>
        <tr><td>Health insurance × ${yrs} yrs</td><td class="num">${lakh(insY * yrs)}</td></tr>
        ${schY ? `<tr><td>Scholarship × ${yrs} yrs</td><td class="num" style="color:var(--green)">−${lakh(schY * yrs)}</td></tr>` : ''}
        <tr><td>Visa fees${c.visa.extraName ? ' + ' + c.visa.extraName : ''}</td><td class="num">${c.visa.fee ? inr(visa) : 'not counted, check the embassy'}</td></tr>
        <tr><td>Flights (return, approx.)</td><td class="num">${inr(flights)}</td></tr>
        <tr><td>English test + ${+cc.apps.value || 0} applications</td><td class="num">${inr(tests + apps)}</td></tr>
        <tr><td>Arrival setup (deposit, first month)</td><td class="num">${inr(setup)}</td></tr>
      </tbody></table></div>
      <h3 style="margin-top:20px">Education loan estimate</h3>
      <div class="out">
        <div class="card"><small>Loan needed</small><b>${lakh(P)}</b></div>
        <div class="card"><small>EMI after moratorium</small><b>${inr(emi)}</b><div class="meta-line">for ${n / 12} yrs at ${(r * 100).toFixed(1)}%</div></div>
        <div class="card"><small>Total interest</small><b>${lakh(totalPay - P)}</b><div class="meta-line">incl. ~${lakh(accrued)} accrued while studying</div></div>
        <div class="card"><small>EMI vs salary</small><b>${sal ? emiShare.toFixed(0) + '%' : '—'}</b><div class="bar"><i style="width:${Math.min(100, emiShare)}%;background:${emiShare > 40 ? 'var(--red)' : emiShare > 25 ? 'var(--gold)' : 'var(--green)'}"></i></div><div class="meta-line">${sal ? (emiShare > 40 ? 'Risky — over 40% of take-home' : emiShare > 25 ? 'Manageable but tight' : 'Comfortable') : 'enter expected salary'}</div></div>
      </div>
      <p class="note">Estimate only. Exchange rate used: 1 ${c.cur} = ₹${rate}. Moratorium assumed as course length + 6 months with simple interest accruing on money already disbursed. Loan interest is deductible only in the old tax regime (Section 129 of the Income-tax Act, 2025; earlier 80E). <a href="/study-abroad/${c.page}">Full ${esc(c.short)} guide →</a></p>`;
    store.set('calc', { c: cc.c.value, lvl: cc.lvl.value });
  }
  if (cc.c) {
    const saved = store.get('calc', null);
    if (saved && BY[saved.c]) { cc.c.value = saved.c; cc.lvl.value = saved.lvl; const m = store.get('nums', {})[saved.c]; if (m) cc.city.value = m.city; } else cc.c.value = 'germany';
    ['c', 'lvl', 'city'].forEach(k => cc[k].addEventListener('change', prefill));
    ['yrs', 'tui', 'liv', 'rate', 'sch', 'own', 'int', 'ten', 'sal', 'apps'].forEach(k => cc[k].addEventListener('input', () => { calc(); keepNumbers(); }));
    prefill();
  }

  // ── 3. COMPARE ────────────────────────────────────────
  let cmp = store.get('cmp', []).filter(s => BY[s]).slice(0, 3);
  const ROWS = [
    ['Yearly cost (bachelor’s)', c => `${lakh(yearly(c, 'ug', 'min'))} – ${lakh(yearly(c, 'ug', 'max'))}`],
    ['Yearly cost (master’s)', c => `${lakh(yearly(c, 'pg', 'min'))} – ${lakh(yearly(c, 'pg', 'max'))}`],
    ['Tuition / year', c => `${loc(c.tuition.pg[0], c.cur)} – ${loc(c.tuition.pg[1], c.cur)}`],
    ['Living / month', c => `${loc(c.living[0], c.cur)} – ${loc(c.living[1], c.cur)}`],
    ['Proof of funds', c => esc(c.funds.text)],
    ['Visa', c => esc(c.visa.name + ' — ' + c.visa.feeText)],
    ['Work while studying', c => esc(c.work.text)],
    ['Post-study work', c => esc(c.psw.text)],
    ['PR outlook', c => ['', 'Limited', 'Possible', 'Moderate', 'Strong'][c.pr.level] + ' — ' + esc(c.pr.text)],
    ['English requirement', c => esc(c.english.text)],
    ['Language for jobs', c => esc(c.lang)],
    ['Intakes', c => esc(c.intakes.join(' · '))],
    ['Safety', c => esc(c.safety)],
    ['Best for', c => c.strong.map(f => D.FIELDS[f].split(' / ')[0]).join(', ')],
    ['Full guide', c => `<a href="/study-abroad/${c.page}">${esc(c.short)} guide →</a>`]
  ];
  function renderCompare() {
    store.set('cmp', cmp);
    $$('[data-cmp]').forEach(b => b.setAttribute('aria-pressed', String(cmp.includes(b.dataset.cmp))));
    const bar = $('#cbar');
    if (bar) {
      bar.classList.toggle('on', cmp.length > 0);
      $('#cbarList').innerHTML = cmp.map(s => `<span class="pill o">${esc(BY[s].short)} <a href="#" data-uncmp="${s}" aria-label="Remove">✕</a></span>`).join('');
    }
    $$('#cmpSel select').forEach((s, i) => (s.value = cmp[i] || ''));
    const out = $('#cmpOut'); if (!out) return;
    if (!cmp.length) { out.innerHTML = '<p class="note">Pick up to 3 countries above, or press “Compare” on any country card.</p>'; return; }
    const cs = cmp.map(s => BY[s]);
    out.innerHTML = `<div class="tbl-wrap"><table><thead><tr><th>Factor</th>${cs.map(c => `<th>${esc(c.name)}</th>`).join('')}</tr></thead><tbody>` +
      ROWS.map(([k, f]) => `<tr><td><b>${k}</b></td>${cs.map(c => `<td>${f(c)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>' +
      `<p class="meta-line" style="margin-top:8px">Share this comparison: <a href="#tab=compare&c=${cmp.join(',')}">copy link</a></p>`;
  }
  function toggleCmp(s) {
    if (cmp.includes(s)) cmp = cmp.filter(x => x !== s);
    else { if (cmp.length >= 3) cmp.shift(); cmp.push(s); track('sa_compare_add', { country: s }); }
    renderCompare();
  }
  $$('#cmpSel select').forEach((s, i) => s.addEventListener('change', () => { cmp = $$('#cmpSel select').map(x => x.value).filter(Boolean); cmp = [...new Set(cmp)]; renderCompare(); }));
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cmp],[data-uncmp],[data-calc],[data-star],#cbarGo');
    if (!b) return;
    if (b.dataset.cmp) toggleCmp(b.dataset.cmp);
    else if (b.dataset.uncmp) { e.preventDefault(); toggleCmp(b.dataset.uncmp); }
    else if (b.dataset.calc) { cc.c.value = b.dataset.calc; if (b.dataset.lvl) { cc.lvl.value = b.dataset.lvl; const m = store.get('nums', {})[b.dataset.calc]; if (m) cc.city.value = m.city; } prefill(); showTab('calc', true); $('#tool').scrollIntoView({ behavior: 'smooth' }); }
    else if (b.dataset.star) toggleStar(b.dataset.star);
    else if (b.id === 'cbarGo') { showTab('compare', true); $('#tool').scrollIntoView({ behavior: 'smooth' }); }
  });

  // ── Shortlist (stars) ─────────────────────────────────
  let stars = store.get('stars', []);
  function toggleStar(s) { stars = stars.includes(s) ? stars.filter(x => x !== s) : [...stars, s]; store.set('stars', stars); paintStars(); track('sa_shortlist', { country: s }); }
  function paintStars() {
    $$('[data-star]').forEach(b => { const on = stars.includes(b.dataset.star); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '★ Saved' : '☆ Save'; });
    const n = $('#starCount'); if (n) n.textContent = stars.length ? `(${stars.length})` : '';
  }

  // ── Country grid filters ──────────────────────────────
  const gf = { q: $('#gQ'), region: $('#gRegion'), max: $('#gMax'), field: $('#gField'), eng: $('#gEng'), psw: $('#gPsw'), saved: $('#gSaved') };
  function filterGrid() {
    const q = (gf.q.value || '').toLowerCase().trim();
    const max = +gf.max.value;
    let shown = 0;
    $$('.cc[data-slug]').forEach(card => {
      const c = BY[card.dataset.slug];
      const ok = (!q || (c.name + ' ' + c.unis.map(u => u[0]).join(' ') + ' ' + c.tagline).toLowerCase().includes(q)) &&
        (!gf.region.value || c.region === gf.region.value || (gf.region.value === 'mbbs' && c.mbbs)) &&
        (max >= 80 || yearly(c, 'pg', 'min') <= max * 1e5) &&
        (!gf.field.value || c.strong.includes(gf.field.value)) &&
        (!gf.eng.checked || c.englishLife) &&
        (!gf.psw.checked || c.psw.months >= 24) &&
        (!gf.saved.checked || stars.includes(c.slug));
      card.hidden = !ok; if (ok) shown++;
    });
    $('#gCount').textContent = shown + ' of ' + D.COUNTRIES.length + ' destinations';
    $('#gMaxOut').textContent = max >= 80 ? 'Any' : '₹' + max + ' lakh/yr';
  }
  if (gf.q) Object.values(gf).forEach(el => el.addEventListener('input', filterGrid));

  // ── 6. DOCUMENT CHECKLIST ─────────────────────────────
  const kC = $('#kCountry');
  const BASE_DOCS = ['Valid passport (6+ months beyond course end)', 'Class 10 & 12 mark sheets and certificates', 'Bachelor’s transcripts, degree/provisional certificate (for PG)', 'English test score report (or waiver letter / MOI)', 'Statement of Purpose (SOP)', '2–3 Letters of Recommendation', 'Updated CV/resume', 'Offer / admission letter', 'Proof of funds: bank statements, loan sanction letter, sponsor affidavit, ITRs', 'Passport photos (country-specific size)', 'Health insurance proof', 'Medical / TB test if required', 'Visa application form + fee receipt', 'Gap explanation letter (if any study gap)'];
  const XDOCS = {
    germany: ['APS certificate', 'Blocked account confirmation', 'Health insurance confirmation (public/private)', 'Motivation letter'],
    uk: ['CAS number', '28-day bank statement', 'TB test certificate (from approved clinic)', 'IHS payment reference'],
    usa: ['I-20 form', 'SEVIS I-901 fee receipt', 'DS-160 confirmation page', 'Visa interview appointment letter'],
    canada: ['Provincial Attestation Letter (PAL)', 'Proof of funds (C$23,448 + first-year tuition)', 'Medical exam (if required)', 'Biometrics receipt'],
    australia: ['Confirmation of Enrolment (CoE)', 'OSHC policy', 'Genuine Student statement', 'Financial capacity evidence (A$29,710 + tuition + travel)'],
    france: ['Campus France NOC / Études en France approval', 'Accommodation proof', 'Proof of €877.50/month (from 1 August 2026)'],
    italy: ['Universitaly pre-enrolment summary', 'Declaration of Value / CIMEA statement', 'Accommodation proof'],
    ireland: ['Fee payment receipt', '€10,000 funds evidence', 'Private medical insurance'],
    'mbbs-in-russia': ['NEET-UG scorecard', 'University invitation letter', 'HIV test report', 'NMC eligibility check of the university'],
    'mbbs-in-georgia': ['NEET-UG scorecard', 'Admission order', 'NMC compliance check'],
    'mbbs-in-kazakhstan': ['NEET-UG scorecard', 'Invitation letter', 'NMC compliance check'],
    'mbbs-in-uzbekistan': ['NEET-UG scorecard', 'Invitation letter', 'NMC compliance check']
  };
  function checklist() {
    if (!kC) return;
    const s = kC.value, done = store.get('ck_' + s, []);
    const docs = BASE_DOCS.concat(XDOCS[s] || []);
    $('#kOut').innerHTML = `<p class="meta-line">${done.length} of ${docs.length} ready · saved on this device</p><div class="bar" style="margin-bottom:10px"><i style="width:${done.length / docs.length * 100}%"></i></div><ul class="ck">${docs.map((d, i) => `<li><input type="checkbox" id="ck${i}" data-doc="${i}" ${done.includes(i) ? 'checked' : ''}><label for="ck${i}" style="text-transform:none;letter-spacing:0;font-size:14px;color:var(--ink2);font-weight:500;margin:0">${esc(d)}</label></li>`).join('')}</ul><button class="btn ghost sm noprint" onclick="window.print()">Print checklist</button>`;
  }
  if (kC) {
    kC.value = 'germany';
    kC.addEventListener('change', checklist);
    $('#kOut').addEventListener('change', e => {
      const i = +e.target.dataset.doc; if (isNaN(i)) return;
      const k = 'ck_' + kC.value; let d = store.get(k, []);
      d = e.target.checked ? [...new Set([...d, i])] : d.filter(x => x !== i); store.set(k, d); checklist();
    });
    checklist();
  }

  // ── 4. MY PLAN: dated steps to tick, cost against the loan, documents still missing ──
  const tC = $('#tCountry'), tStart = $('#tStart'), pL = $('#pLevel');
  const pad = n => String(n).padStart(2, '0');
  const ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const fmtM = v => new Date(+v.slice(0, 4), +v.slice(5) - 1, 1).toLocaleString('en-IN', { month: 'short', year: 'numeric' });
  function planState() {
    const c = BY[tC.value], lvl = c.mbbs ? 'ug' : pL.value;
    const done = store.get('done_' + c.slug, []);
    const steps = SP.steps(c, tStart.value, ym(new Date()));
    const all = store.get('nums', {})[c.slug];
    const mine = all && all.lvl === lvl ? all : null;
    const v = mine ? mine.v : Object.assign(SP.defaults(c, lvl, 'typical'), store.get('loan', {}));
    const rate = fx[c.cur], e = SP.estimate(c, v, rate);
    const docs = BASE_DOCS.concat(XDOCS[c.slug] || []), have = store.get('ck_' + c.slug, []);
    return { c, lvl, done, steps, v, mine, rate, e, docs, have, missing: docs.map((d, i) => [d, i]).filter(([, i]) => !have.includes(i)) };
  }
  const due = s => (s.away < 0 ? `was due ${fmtM(s.month)}` : s.away === 0 ? 'this month' : `by ${fmtM(s.month)}`);
  function plan() {
    if (!tC || !tStart.value) return;
    // MBBS has one level; the student's own choice comes back for other countries
    const med = !!BY[tC.value].mbbs;
    if (med) { if (!pL.disabled) pL.dataset.own = pL.value; pL.value = 'ug'; } else if (pL.disabled) pL.value = pL.dataset.own || 'pg';
    pL.disabled = med;
    const p = planState(), { c, e, steps, done } = p;
    const open = steps.filter(s => !done.includes(s.id)), late = open.filter(s => s.away < 0), next = open[0];
    const more = SP.estimate(c, Object.assign({}, p.v, { own: (+p.v.own || 0) + 1 }), p.rate);
    const ownPct = e.total ? Math.min(100, e.own / e.total * 100) : 0;
    const months = [...new Set(steps.map(s => s.month))];
    const wasOpen = $('#docsLeft') && $('#docsLeft').open;
    $('#tOut').innerHTML = `
      <div class="nextbox"><small>Do this next</small>${next ? `<p><b>${esc(next.text)}</b></p><p class="meta-line">${due(next)}${late.length > 1 ? ` · ${late.length} steps are already due: finish the oldest first` : ''}</p><button type="button" class="btn sm" data-step="${next.id}">Mark done</button>` : '<p><b>Every step is ticked. Have a good journey.</b></p>'}
        <div class="bar" aria-hidden="true"><i style="width:${(steps.length - open.length) / steps.length * 100}%"></i></div><p class="meta-line">${steps.length - open.length} of ${steps.length} steps done · saved on this device</p></div>
      <div class="out">
        <div class="card"><small>Total course cost</small><b>${lakh(e.total)}</b><div class="meta-line">${e.yrs} years, ${p.mine ? 'your numbers' : 'typical figures'}</div></div>
        <div class="card"><small>Loan EMI after study</small><b>${inr(e.emi)}</b><div class="meta-line">a month for ${e.n / 12} years at ${(e.r * 100).toFixed(1)}%</div></div>
        <div class="card"><small>EMI vs take-home</small><b>${e.sal ? e.emiShare.toFixed(0) + '%' : '—'}</b><div class="meta-line">${e.sal ? (e.emiShare > 40 ? 'Risky: over 40%' : e.emiShare > 25 ? 'Tight: over 25%' : 'Manageable: 25% or less') : 'add expected pay in Cost and loan'}</div></div>
        <div class="card"><small>Documents</small><b>${p.docs.length - p.missing.length} of ${p.docs.length}</b><div class="meta-line">${p.missing.length} still missing</div></div>
      </div>
      <div class="split-bar" aria-hidden="true"><i style="width:${ownPct}%"></i></div>
      <p class="meta-line">Your own money ${lakh(Math.min(e.own, e.total))} · loan ${lakh(e.loan)}${e.loan ? ` · ₹1 lakh more of your own money lowers the EMI by about ${inr(e.emi - more.emi)}` : ''}</p>
      <p><button type="button" class="btn sm ghost" data-calc="${c.slug}" data-lvl="${p.lvl}">Change cost numbers</button> <a class="btn sm ghost" href="/study-abroad/${c.page}">${esc(c.short)} guide</a></p>
      <details id="docsLeft"${wasOpen ? ' open' : ''}><summary>Documents still missing (${p.missing.length})</summary>${p.missing.length ? `<ul class="ck">${p.missing.map(([d, i]) => `<li><input type="checkbox" id="pd${i}" data-pdoc="${i}"><label for="pd${i}">${esc(d)}</label></li>`).join('')}</ul>` : '<p class="note">All ticked. Check the official visa page once more before you apply.</p>'}</details>
      <h3 class="mh">Month by month</h3>
      <ol class="tl">${months.map(m => { const list = steps.filter(s => s.month === m), left = list.some(s => !done.includes(s.id)); return `<li class="${left && list[0].away < 0 ? 'past' : ''}"><time>${fmtM(m)}${left && list[0].away < 0 ? ' · do this now' : left && list[0].away === 0 ? ' · this month' : ''}</time><ul class="ck">${list.map(s => `<li><input type="checkbox" id="st-${s.id}" data-step="${s.id}" ${done.includes(s.id) ? 'checked' : ''}><label for="st-${s.id}">${esc(s.text)}</label></li>`).join('')}</ul></li>`; }).join('')}</ol>
      <p class="note">These months are our usual planning order, not official deadlines. Intakes for ${esc(c.name)}: ${esc(c.intakes.join(' · '))}. Check every deadline on the university’s page. The loan figure is an estimate.</p>
      <p class="noprint"><button type="button" class="btn sm" id="planShare">Share on WhatsApp</button> <button type="button" class="btn ghost sm" onclick="window.print()">Print / save as PDF</button></p>`;
  }
  function shareText() {
    const p = planState(), open = p.steps.filter(s => !p.done.includes(s.id));
    return `My ${p.c.name} study plan (course starts ${fmtM(tStart.value)})\nEstimated total cost: ${lakh(p.e.total)}\nLoan EMI estimate: ${inr(p.e.emi)} a month\nNext step: ${open[0] ? open[0].text + ' (' + due(open[0]) + ')' : 'all steps done'}\nMake yours: https://studenttoolkit.online/tools/study-abroad-finder.html#tab=plan&c=${p.c.slug}`;
  }
  // saved only once the student chooses or ticks something
  const keepPlan = () => store.set('plan', { c: tC.value, lvl: pL.disabled ? pL.dataset.own || 'pg' : pL.value, start: tStart.value });
  function tick(key, value, on) {
    keepPlan();
    let d = store.get(key, []);
    d = on ? [...new Set([...d, value])] : d.filter(x => x !== value); store.set(key, d);
  }
  if (tC) {
    const now = new Date(), y = now.getFullYear();
    const soon = y * 12 + now.getMonth() + 2; // at least two months ahead
    const list = [];
    for (let yy = y; yy <= y + 2; yy++) [[1, 'January'], [2, 'February'], [4, 'April'], [7, 'July'], [9, 'September'], [10, 'October']]
      .forEach(([m, n]) => { if (yy * 12 + m - 1 >= soon && list.length < 10) list.push([`${yy}-${pad(m)}`, `${n} ${yy}`]); });
    const saved = store.get('plan', null);
    // a saved start month stays in the list after it has come close, so the plan does not move by itself
    if (saved && saved.start && !list.some(([v]) => v === saved.start)) list.unshift([saved.start, fmtM(saved.start)]);
    tStart.innerHTML = list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    const calcSaved = store.get('calc', null);
    const first = [saved && saved.c, calcSaved && calcSaved.c, store.get('stars', [])[0], 'germany'].find(s => s && BY[s]);
    tC.value = first;
    pL.value = (saved && saved.lvl) || 'pg';
    tStart.value = (saved && saved.start) || (list.find(([v], i) => v.endsWith('-09') && i >= 2) || list[0])[0];
    [tC, tStart, pL].forEach(el => el.addEventListener('change', () => { plan(); keepPlan(); track('sa_timeline', { country: tC.value }); }));
    $('#tOut').addEventListener('click', ev => {
      if (ev.target.closest('#planShare')) { window.open('https://wa.me/?text=' + encodeURIComponent(shareText()), '_blank', 'noopener'); track('sa_plan_share', { country: tC.value }); return; }
      const b = ev.target.closest('button[data-step]');
      if (b) { tick('done_' + tC.value, b.dataset.step, true); plan(); const n = $('#tOut .nextbox button'); if (n) n.focus(); }
    });
    $('#tOut').addEventListener('change', ev => {
      const t = ev.target, id = t.id;
      if (t.dataset.step) tick('done_' + tC.value, t.dataset.step, t.checked);
      else if (t.dataset.pdoc !== undefined) tick('ck_' + tC.value, +t.dataset.pdoc, t.checked);
      else return;
      plan();
      const again = document.getElementById(id) || $('#docsLeft summary'); if (again) again.focus({ preventScroll: true });
    });
  }

  // ── 5. SCHOLARSHIPS ───────────────────────────────────
  const sQ = $('#sQ'), sLvl = $('#sLvl');
  function schol() {
    if (!sQ) return;
    const q = sQ.value.toLowerCase(), lv = sLvl.value;
    const rows = [];
    D.COUNTRIES.forEach(c => c.scholarships.forEach(s => {
      if (/^rare$/i.test(s[0])) return;
      if (lv && !s[1].toUpperCase().includes(lv)) return;
      if (q && !(c.name + ' ' + s.join(' ')).toLowerCase().includes(q)) return;
      rows.push(`<tr><td><b>${esc(s[0])}</b></td><td>${esc(c.short)}</td><td>${esc(s[1])}</td><td>${esc(s[2])}</td></tr>`);
    }));
    $('#sOut').innerHTML = rows.length ? `<div class="tbl-wrap"><table><thead><tr><th>Scholarship</th><th>Country</th><th>Level</th><th>What it covers</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>` : '<p class="note">No scholarships match.</p>';
  }
  if (sQ) { sQ.addEventListener('input', schol); sLvl.addEventListener('change', schol); schol(); }

  // ── Deep links: #tab=calc&c=germany | #tab=compare&c=uk,canada ──
  function route() {
    const h = new URLSearchParams(location.hash.slice(1));
    const tab = h.get('tab'), c = h.get('c');
    if (tab === 'compare' && c) { cmp = c.split(',').filter(s => BY[s]).slice(0, 3); }
    if (tab === 'calc' && c && BY[c]) { cc.c.value = c; prefill(); }
    if (tab === 'plan' && c && BY[c]) { tC.value = c; plan(); }
    if (tab) { showTab(tab); setTimeout(() => $('#tool').scrollIntoView(), 50); }
  }
  window.addEventListener('hashchange', route);
  route();
  plan();
  renderCompare();
  paintStars();
  if (gf.q) filterGrid();
})();
