/* College Predictor: application dates and checklist for the shortlist. Saved on this device only.
   Dates: checked 2 January 2027 through web search. src "official" = the link is the exam body's own site;
   "reported" = only news or coaching sites showed the date. Add a date only with a source. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api; else { root.CPPlan = api; api.start(root); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CHECKED = '2 January 2027';
  const d = (date, label, src, url, end, note) => ({ date, label, src, url, end: end || null, note: note || '' });
  const NTA_CAL = 'https://nta.ac.in/Download/Notice/ExamcalendarRevised.pdf';
  const MHCET = 'https://cetcell.mahacet.org';
  const NIFT = 'https://www.nift.ac.in/admissions';
  const EXAMS = {
    cuet: { label: 'CUET UG 2027', url: 'https://cuet.nta.nic.in', waiting: 'NTA has not announced the 2027 form or exam dates. Check this site every week in January.', dates: [],
      todo: ['Match your CUET subjects with what each course asks for', 'After the result: register on the university portal (DU: CSAS) and fill your course and college choices'] },
    jee: { label: 'JEE Main 2027', url: 'https://jeemain.nta.nic.in', waiting: '', dates: [
        d('2027-01-05', 'Session 2 form expected to open', 'reported', 'https://jeemain.nta.nic.in', '2027-02-03', 'Confirm both dates in the NTA notice.'),
        d('2027-01-20', 'Session 1 exam (20 to 24 and 28 January)', 'official', NTA_CAL, '2027-01-28', 'NTA calls its calendar tentative.'),
        d('2027-04-02', 'Session 2 exam (2 to 7 April)', 'official', NTA_CAL, '2027-04-07', 'NTA calls its calendar tentative.')],
      todo: ['Decide if you will take Session 2', 'After the ranks: register on JoSAA and fill your choices'] },
    jeeadv: { label: 'JEE Advanced 2027', url: 'https://jeeadv.ac.in', waiting: 'Registration dates are not announced.', dates: [
        d('2027-05-23', 'Exam day', 'official', 'https://jeeadv.ac.in/documents/JEEAdv2027PressRelease.pdf')],
      todo: ['Check the JEE Advanced eligibility rules', 'After the ranks: register on JoSAA and fill your choices'] },
    cat: { label: 'CAT 2026 (admission 2027)', url: 'https://iimcat.ac.in', waiting: 'Each IIM announces its own shortlist and interview dates.', dates: [
        d('2026-12-23', 'CAT 2026 result declared', 'official', 'https://iimcat.ac.in/per/g06/pub/32842/EForms/image/CAT2026/Media_Release_Result_Published_23-12-2026.pdf')],
      todo: ['Open the admission page of every shortlisted institute and note its last date', 'Graduation marksheets and work experience letters', 'Prepare for the interview and writing test'] },
    ipmat: { label: 'IPMAT 2027', url: 'https://iimidr.ac.in/programmes/academic-programmes/five-year-integrated-programme-in-management-ipm/ipm-admissions-details/', waiting: 'Check the form dates on the IIM Indore and IIM Rohtak pages.', dates: [
        d('2027-04-24', 'IIM Indore IPMAT exam', 'official', 'https://iimidr.ac.in/programmes/academic-programmes/five-year-integrated-programme-in-management-ipm/ipm-admissions-details/'),
        d('2027-05-08', 'IIM Rohtak IPM aptitude test', 'official', 'https://iimrohtak.ac.in/ipl-important-date.php')],
      todo: ['Apply to IIM Indore and IIM Rohtak separately'] },
    jipmat: { label: 'JIPMAT 2027', url: 'https://exams.nta.nic.in/jipmat/', waiting: 'NTA has not announced the 2027 dates.', dates: [], todo: [] },
    xat: { label: 'XAT 2027', url: 'https://xatonline.in', waiting: '', dates: [
        d('2027-01-03', 'XAT exam, 2 pm to 5 pm', 'official', 'https://xatonline.in/faq'),
        d('2027-01-25', 'Result expected (last week of January)', 'official', 'https://xatonline.in/assets/pdf/xat-bulletin-2027.pdf', '2027-01-31')],
      todo: ['Apply to XLRI and other XAT colleges on their own sites'] },
    nmat: { label: 'NMAT by GMAC', url: 'https://www.mba.com/exams/nmat-exam', waiting: 'We have no date loaded. Check the exam site and each college.', dates: [], todo: [] },
    mhcet: { label: 'MAH-MBA CET 2027', url: MHCET, waiting: 'We found no official opening date for the form. Check the CET Cell site this week.', dates: [
        d('2027-01-28', 'First attempt (28 to 30 January, tentative)', 'reported', MHCET, '2027-01-30'),
        d('2027-04-01', 'Second attempt (1 to 3 April, tentative)', 'reported', MHCET, '2027-04-03')],
      todo: ['After the result: register for the CAP rounds'] },
    mhtcet: { label: 'MHT-CET 2027', url: MHCET, waiting: 'Form dates are not announced.', dates: [
        d('2027-04-08', 'PCB first attempt (8 to 13 April, tentative)', 'reported', MHCET, '2027-04-13'),
        d('2027-04-16', 'PCM first attempt (16 to 26 April, tentative)', 'reported', MHCET, '2027-04-26'),
        d('2027-05-06', 'PCB second attempt (from 6 May, tentative)', 'reported', MHCET, '2027-05-08'),
        d('2027-05-10', 'PCM second attempt (10 to 15 May, tentative)', 'reported', MHCET, '2027-05-15')],
      todo: ['After the result: register for the CAP rounds'] },
    clat: { label: 'CLAT 2027', url: 'https://consortiumofnlus.ac.in', waiting: 'Counselling is on hold while courts hear challenges to the result.', dates: [
        d('2027-01-07', 'Delhi High Court hearing', 'reported', 'https://www.aninews.in/news/national/general-news/clat-2027-consortium-tells-delhi-high-court-it-will-not-proceed-with-counselling-amid-challenge-to-final-answer-key20261221180032/')],
      todo: ['Watch the Consortium site for the new counselling schedule', 'Keep the counselling fee ready'] },
    ailet: { label: 'AILET 2027', url: 'https://nationallawuniversitydelhi.in', waiting: '', dates: [
        d('2026-12-17', 'Result declared', 'official', 'https://nationallawuniversitydelhi.in/notification/Announcement%20of%20AILET%202027%20Result.pdf'),
        d('2027-01-08', 'First provisional merit list expected', 'reported', 'https://www.shiksha.com/law/ailet-exam-counselling', null, 'Confirm on the university site.')],
      todo: ['Read the counselling notice on the university site and complete its steps'] },
    nift: { label: 'NIFT 2027', url: NIFT, waiting: '', dates: [
        d('2027-01-04', 'Admit card download starts', 'official', 'https://www.nift.ac.in/sites/default/files/2026-10/Information%20Bulletin%20-NIFTEE%202027%20-16.10.2026.pdf'),
        d('2027-01-10', 'Entrance exam', 'official', 'https://www.nift.ac.in/sites/default/files/2026-10/Information%20Bulletin%20-NIFTEE%202027%20-16.10.2026.pdf')],
      todo: ['Keep your portfolio and practice work ready for the next round'] }
  };
  const DATA_KEYS = { 'jee-main': 'jee', 'jee-adv': 'jeeadv', 'mah-mba-cet': 'mhcet', 'mht-cet': 'mhtcet' };
  const SRC = { official: 'Official site', reported: 'Reported, confirm it' };

  function examKey(k) { return DATA_KEYS[k] || k; }
  /* exams of the saved colleges, in shortlist order; the open tab if nothing is saved */
  function examsFor(saved, meta, current) {
    const out = [];
    (saved || []).forEach(e => { const k = examKey(((meta || {})[e] || {}).exam); if (EXAMS[k] && !out.includes(k)) out.push(k); });
    if (!out.length && EXAMS[examKey(current)]) out.push(examKey(current));
    return out;
  }
  const dayNo = s => { const [y, m, n] = s.split('-').map(Number); return Date.UTC(y, m - 1, n) / 864e5; };
  function daysText(item, today) {
    const a = dayNo(item.date) - dayNo(today), b = dayNo(item.end || item.date) - dayNo(today);
    if (b < 0) return 'over';
    if (a < 0) return 'on now';
    return a === 0 ? 'today' : a === 1 ? 'tomorrow' : 'in ' + a + ' days';
  }
  function nextDate(keys, today) {
    const all = [];
    keys.forEach(k => EXAMS[k].dates.forEach(x => { if (dayNo(x.date) >= dayNo(today)) all.push({ key: k, item: x }); }));
    all.sort((p, q) => dayNo(p.item.date) - dayNo(q.item.date));
    return all[0] || null;
  }
  function checklist(key, category) {
    const base = [['elig', 'Read the eligibility rule in the official notice'], ['marks', 'Class 10 and 12 marksheets'], ['id', 'Photo ID, passport photo and signature scan']];
    if (category && category !== 'general') base.push(['cat', 'Your category certificate, in the format and date the notice asks for']);
    base.push(['last', 'Note the last date for the form and fee']);
    return base.concat((EXAMS[key].todo || []).map((t, i) => ['x' + i, t])).map(([id, text]) => ({ id: key + ':' + id, text }));
  }
  const niceDate = s => new Date(dayNo(s) * 864e5).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

  function start(win) {
    const doc = win.document;
    const get = (k, f) => { try { const v = JSON.parse(win.localStorage.getItem(k)); return v == null ? f : v; } catch (e) { return f; } };
    const set = (k, v) => { try { win.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const today = () => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
    let current = 'cuet', keys = [], done = get('cp_checklist', {});
    if (!done || typeof done !== 'object' || Array.isArray(done)) done = {};

    function countText(k) { const list = checklist(k, doc.getElementById('category').value); return list.filter(i => done[i.id]).length + ' of ' + list.length + ' done'; }
    function render() {
      const box = doc.getElementById('planBody'); if (!box) return;
      const saved = get('cp_saved', []), now = today(), cat = doc.getElementById('category').value;
      keys = examsFor(Array.isArray(saved) ? saved : [], get('cp_saved_meta', {}), current);
      const nx = nextDate(keys, now);
      doc.getElementById('planNext').innerHTML = nx ? 'Next date: <strong>' + esc(EXAMS[nx.key].label) + ', ' + esc(nx.item.label) + '</strong> · ' + esc(niceDate(nx.item.date)) + ' (' + daysText(nx.item, now) + ', ' + SRC[nx.item.src].toLowerCase() + '). <a href="#toolPlan" data-plan="open">Dates and checklist</a>'
        : keys.length ? 'No coming date is announced for ' + esc(keys.map(k => EXAMS[k].label).join(', ')) + '. <a href="#toolPlan" data-plan="open">Your checklist</a>' : '';
      box.innerHTML = '<p class="field-help">' + (Array.isArray(saved) && saved.length ? 'For the exams in your shortlist.' : 'For the exam you picked above. Save colleges to see every exam on your list.') + ' Ticks stay on this device. Dates checked ' + CHECKED + '; they can change.</p>' +
        keys.map(k => {
          const ex = EXAMS[k];
          return '<h3>' + esc(ex.label) + '</h3>' + (ex.waiting ? '<p class="plan-wait">' + esc(ex.waiting) + '</p>' : '') +
            '<ul class="plan-dates">' + ex.dates.map((x, i) => '<li' + (daysText(x, now) === 'over' ? ' class="past"' : '') + '><span><strong>' + esc(niceDate(x.date)) + '</strong> ' + esc(x.label) + ' <small>(' + daysText(x, now) + ') · <a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + SRC[x.src] + '</a>' + (x.note ? ' · ' + esc(x.note) : '') + '</small></span>' +
              (daysText(x, now) !== 'over' && x.date >= now ? '<button type="button" class="cc-action-btn" data-plan="ics" data-key="' + k + '" data-i="' + i + '" aria-label="Add ' + esc(ex.label + ' ' + x.label) + ' to calendar">Add to calendar</button>' : '') + '</li>').join('') + '</ul>' +
            '<p><a href="' + esc(ex.url) + '" target="_blank" rel="noopener noreferrer">Official site of ' + esc(ex.label) + '</a> · <span data-count="' + k + '">' + countText(k) + '</span></p>' +
            '<ul class="plan-list">' + checklist(k, cat).map(i => '<li><label><input type="checkbox" data-tick="' + i.id + '"' + (done[i.id] ? ' checked' : '') + '> <span>' + esc(i.text) + '</span></label></li>').join('') + '</ul>';
        }).join('') + (keys.length ? '<button type="button" class="cc-action-btn" data-plan="share">Share my plan on WhatsApp</button>' : '');
    }
    function shareText() {
      const now = today(), cat = doc.getElementById('category').value;
      return 'My admission plan\n' + keys.map(k => {
        const coming = EXAMS[k].dates.filter(x => daysText(x, now) !== 'over').map(x => '- ' + niceDate(x.date) + ': ' + x.label + (x.src === 'reported' ? ' (confirm)' : ''));
        const left = checklist(k, cat).filter(i => !done[i.id]).length;
        return '\n' + EXAMS[k].label + '\n' + (coming.join('\n') || '- No date announced yet') + '\n- Checklist: ' + left + ' left';
      }).join('\n') + '\n\nhttps://studenttoolkit.online/tools/college-predictor.html';
    }
    function ready() {
      doc.addEventListener('change', e => {
        const t = e.target;
        if (t.id === 'category') return render();
        if (!t.dataset || !t.dataset.tick) return;
        if (t.checked) done[t.dataset.tick] = 1; else delete done[t.dataset.tick];
        set('cp_checklist', done);
        const k = t.dataset.tick.split(':')[0], el = doc.querySelector('[data-count="' + k + '"]'); if (el) el.textContent = countText(k);
      });
      doc.addEventListener('click', e => {
        const b = e.target.closest('[data-plan]'); if (!b) return;
        const a = b.dataset.plan;
        if (a === 'open') doc.getElementById('toolPlan').open = true;
        else if (a === 'share') win.open('https://wa.me/?text=' + encodeURIComponent(shareText()), '_blank', 'noopener');
        else if (a === 'ics') {
          const ex = EXAMS[b.dataset.key], x = ex.dates[Number(b.dataset.i)];
          const text = win.CPFinance.buildICS({ date: x.date, title: ex.label + ': ' + x.label, note: 'From the Student Toolkit College Predictor. Confirm the date on the official site.', url: ex.url, daysBefore: 1, uid: 'plan-' + b.dataset.key + '-' + x.date });
          const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' })), link = doc.createElement('a');
          link.href = url; link.download = 'admission-date.ics'; doc.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
        }
      });
      render();
    }
    doc.addEventListener('cp:change', e => { current = (e.detail && e.detail.exam) || current; if (doc.readyState !== 'loading') render(); });
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ready); else ready();
  }
  return { CHECKED, EXAMS, examKey, examsFor, daysText, nextDate, checklist, start };
});
