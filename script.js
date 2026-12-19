(() => {
  'use strict';
  const dateInput = document.querySelector('#runDate');
  const alertBox = document.querySelector('#alert');
  const content = document.querySelector('#content');
  const tabButtons = [...document.querySelectorAll('[data-platform]')];
  let runs = [];
  let platform = 'CC';
  let currentDate = '';
  let selectedRegion = null;
  const DAY = 86400000;
  const clean = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Local calendar dates avoid UTC timezone drift.
  const dayNumber = input => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input || '');
    if (!m) return NaN;
    const n = Date.UTC(+m[1], +m[2]-1, +m[3]);
    const d = new Date(n);
    return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2]-1 && d.getUTCDate() === +m[3] ? n / DAY : NaN;
  };
  const localToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  };
  const displayDate = d => {
    const [y,m,day] = d.split('-').map(Number);
    return new Date(Date.UTC(y,m-1,day)).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  };
  const showAlert = message => { alertBox.textContent = message; alertBox.hidden = false; window.alert(message); };
  const clearAlert = () => { alertBox.hidden = true; alertBox.textContent = ''; };
  const validDate = date => {
    const diff = dayNumber(localToday()) - dayNumber(date);
    if (!Number.isFinite(diff)) return 'Please choose a valid date';
    if (diff < 0) return 'Please select a Past date';
    if (diff >= 30) return 'Only 30 days of past data stored. Please reselect again';
    return '';
  };
  function renderDetails(row) {
    if (!row) return '';
    return `<section class="panel detail" id="regionDetail" aria-label="Selected region details">
      <div class="detail-head"><div><h2>${clean(row.homeRegion)} · Detailed Run</h2><p class="hint">${displayDate(row.date)} · CC · Selected region only</p></div><button type="button" class="close" id="closeDetail">✕ Close</button></div>
      <div class="table-scroll"><table><thead><tr>${['Date','Home Region','User Type','Host Region','Type','Submitted','Created','Status'].map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody><tr>${[displayDate(row.date),row.homeRegion,row.userType,row.hostRegion,row.type,row.submitted,row.created].map(x=>`<td>${clean(x)}</td>`).join('')}<td><span class="badge ${row.status.toLowerCase() === 'pass' ? 'pass':'fail'}">${clean(row.status)}</span></td></tr></tbody></table></div></section>`;
  }
  function render() {
    tabButtons.forEach(button => {
      const active = button.dataset.platform === platform;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (platform !== 'CC') {
      content.innerHTML = `<section class="empty"><div class="symbol">✧</div><h2>${clean(platform)} · Not run yet</h2><p>No sanity runs have been recorded for this platform.</p></section>`;
      return;
    }
    const results = runs.filter(r => r.platform === 'CC' && r.date === currentDate);
    if (!results.length) {
      content.innerHTML = `<section class="empty"><div class="symbol">☁</div><h2>No run data available</h2><p>No CC sanity run results are stored for ${displayDate(currentDate)}.</p><p>Select another date to view an available run.</p></section>`;
      return;
    }
    const passed = results.filter(r => String(r.status).toLowerCase() === 'pass').length;
    const failed = results.length - passed;
    const percent = Math.round(passed / results.length * 100);
    const failures = results.filter(r => String(r.status).toLowerCase() !== 'pass');
    const selected = results.find(r => r.homeRegion === selectedRegion);
    content.innerHTML = `<section class="metrics" aria-label="Key performance indicators">
      <div class="metric"><span>◇ Total Runs</span><strong>${results.length}</strong></div>
      <div class="metric"><span>✓ Passed</span><strong>${passed}</strong></div>
      <div class="metric"><span>✕ Failed</span><strong>${failed}</strong></div>
      <div class="metric"><span>◉ Pass Rate</span><strong>${percent}%</strong></div>
    </section><div class="grid">
      <section class="panel"><h2>Execution Health</h2><p class="hint">Status for ${displayDate(currentDate)}</p>
        <div class="ring" role="img" aria-label="${percent} percent passed and ${100-percent} percent failed" style="background:conic-gradient(#9edfc0 0 ${percent}%,#f4adc2 ${percent}% 100%)"><div class="ring-center"><strong>${percent}%</strong><span>Pass Rate</span></div></div>
        <div class="legend"><span><i class="dot" style="background:#9edfc0"></i>${passed} Passed</span><span><i class="dot" style="background:#f4adc2"></i>${failed} Failed</span></div>
      </section>
      <section class="panel"><h2>Region Status Map</h2><p class="hint">Choose a region to see its detailed result ↗</p>
        <div class="tiles">${results.map(r=>`<button type="button" class="tile ${r.status.toLowerCase() === 'pass' ? '' : 'failed'} ${selectedRegion===r.homeRegion?'selected':''}" data-region="${clean(r.homeRegion)}" aria-pressed="${selectedRegion===r.homeRegion}"><strong>${clean(r.homeRegion)}</strong><span>${r.status.toLowerCase()==='pass'?'✓ Pass':'✕ Fail'}</span></button>`).join('')}</div>
        <p class="hint" style="margin-top:18px">${results.length} records · Click any tile for details</p>
      </section></div>
      <div class="notice ${failed ? '' : 'good'}">${failed ? `🌸 <strong>${failed} region${failed===1?'':'s'} need attention:</strong> ${failures.map(r=>clean(r.homeRegion)).join(', ')}. ${failures.every(r=>r.submitted==='Yes'&&r.created==='No')?'Submitted but not created.':'Review the selected region details.'}` : '✓ All regions passed for this date.'}</div>
      ${renderDetails(selected)}`;
    content.querySelectorAll('[data-region]').forEach(button => button.addEventListener('click', () => {
      selectedRegion = button.dataset.region;
      render();
      document.querySelector('#regionDetail')?.scrollIntoView({behavior:'smooth',block:'nearest'});
    }));
    document.querySelector('#closeDetail')?.addEventListener('click', () => {selectedRegion=null;render();});
  }
  dateInput.addEventListener('change', () => {
    const candidate = dateInput.value;
    const error = validDate(candidate);
    if (error) { showAlert(error); dateInput.value = currentDate; return; }
    clearAlert(); currentDate = candidate; selectedRegion = null; render();
  });
  tabButtons.forEach(button => button.addEventListener('click', () => {
    platform = button.dataset.platform; selectedRegion = null; render();
  }));
  async function init() {
    currentDate = localToday();
    dateInput.value = currentDate;
    dateInput.max = currentDate;
    // The min is guidance only: manual inputs still receive the requested alert.
    try {
      const response = await fetch('./sanity-results.json', {cache:'no-store'});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (!Array.isArray(payload)) throw new Error('Expected a JSON array');
      runs = payload.filter(r=>r && typeof r.date==='string' && r.platform && r.homeRegion && r.status);
      // Start on latest available date if it is still in the last 30 calendar days.
      const dates = [...new Set(runs.map(r=>r.date))].filter(d=>!validDate(d)).sort().reverse();
      if (dates.length) { currentDate=dates[0]; dateInput.value=currentDate; }
      render();
    } catch(error) {
      content.innerHTML = `<section class="empty"><h2>Unable to load results</h2><p>Check that sanity-results.json is uploaded beside index.html and the site is served over HTTP(S).</p><p class="hint">${clean(error.message)}</p></section>`;
    }
  }
  init();
})();
