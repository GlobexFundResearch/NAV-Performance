// GBS Fund Dashboard v4.5 — assets/holiday.js
// Fund Holiday: loads Fund_data/Fundholiday_MMYYYY.xlsx (Excel library is fetched in the
// background, so it never blocks the first paint) and draws the Holiday Calendar tab.
// Load order (index.html): i18n.js → core.js → overview.js → nav-report.js → holiday.js → main.js. All files share globals (classic scripts).

// ── Fund Holiday (loaded live from Fundholiday.xlsx — no code changes needed monthly) ──
let FUND_HOLIDAYS = {};
let HOL_BY_DATE = {};
let HOLIDAY_FILES = []; // which holiday files were found and merged
let HOLIDAY_TODAY_STR = '', HOLIDAY_NEXT_STR = '', HOLIDAY_WEEK_START_STR = '', HOLIDAY_WEEK_END_STR = '';
let HOLIDAY_NEXTWEEK_START_STR = '', HOLIDAY_NEXTWEEK_END_STR = '';
function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function utcYmd(d) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')}`;
}
function nextBusinessDay(d) {
  const n = new Date(d);
  do { n.setDate(n.getDate() + 1); } while (n.getDay() === 0 || n.getDay() === 6);
  return n;
}
function weekEnd(d) {
  const n = new Date(d);
  const day = n.getDay(); // 0=Sun..6=Sat
  const toFriday = (day === 0 || day === 6) ? -1 : 5 - day; // business week ends Friday; weekends -> no valid range
  n.setDate(n.getDate() + toFriday);
  return n;
}
function weekStart(d) {
  const n = new Date(d);
  const day = n.getDay();
  const toMonday = day === 0 ? -6 : 1 - day;
  n.setDate(n.getDate() + toMonday);
  return n;
}
function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}
function fmtHolidayDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return dtf({ day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}
function fmtDateRange(startStr, endStr) {
  const [ys, ms] = startStr.split('-');
  const [ye, me] = endStr.split('-');
  if (ys === ye && ms === me) {
    return `${startStr.split('-')[2]} - ${fmtHolidayDate(endStr)}`;
  }
  return `${fmtHolidayDate(startStr)} - ${fmtHolidayDate(endStr)}`;
}
function fmtWeekDates(dates) {
  if (!dates.length) return '';
  if (dates.length === 1) return fmtHolidayDate(dates[0]);
  const [y0, m0] = dates[0].split('-');
  const sameMonth = dates.every(d => d.startsWith(`${y0}-${m0}-`));
  if (sameMonth) {
    const days = dates.map(d => d.split('-')[2]);
    const last = days.pop();
    const monthYear = fmtHolidayDate(dates[dates.length - 1]).split(' ').slice(1).join(' ');
    return `${days.join(', ')} & ${last} ${monthYear}`;
  }
  const full = dates.map(fmtHolidayDate);
  const last = full.pop();
  return `${full.join(', ')} & ${last}`;
}
// SheetJS (Excel reader, ~900 KB) is only needed to read the holiday files, so it is fetched
// in the background instead of blocking the first paint. load() starts it early.
let xlsxLoading = null;
function loadXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (!xlsxLoading) xlsxLoading = new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
    sc.onload = () => (window.XLSX ? res(window.XLSX) : rej(new Error('XLSX missing')));
    sc.onerror = () => { xlsxLoading = null; rej(new Error('XLSX load failed')); };
    document.head.appendChild(sc);
  });
  return xlsxLoading;
}

async function loadFundHolidays() {
  const xlsxReady = loadXlsx().catch(() => null);   // if it fails, holidays are simply skipped
  const today = new Date();
  HOLIDAY_TODAY_STR = ymd(today);
  HOLIDAY_NEXT_STR = ymd(nextBusinessDay(today));
  HOLIDAY_WEEK_START_STR = ymd(weekStart(today));
  HOLIDAY_WEEK_END_STR = ymd(weekEnd(today));
  HOLIDAY_NEXTWEEK_START_STR = ymd(addDays(weekStart(today), 7));
  HOLIDAY_NEXTWEEK_END_STR = ymd(addDays(weekEnd(today), 7));

  // Monthly files: Fund_data/Fundholiday_MMYYYY.xlsx (e.g. Fundholiday_102026.xlsx = Oct 2026).
  // A static site can't list a folder, so try every month from 12 months back to 12 ahead
  // and merge whichever files exist. The old single Fundholiday.xlsx is still read too.
  const files = ['Fundholiday.xlsx'];
  for (let i = -12; i <= 12; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
    files.push(`Fundholiday_${String(d.getMonth() + 1).padStart(2, '0')}${d.getFullYear()}.xlsx`);
  }
  const bust = Date.now();
  const buffers = await Promise.all(files.map(async name => {
    try {
      const res = await fetch(`Fund_data/${name}?t=${bust}`);
      return res.ok ? await res.arrayBuffer() : null;
    } catch { return null; }
  }));
  HOLIDAY_FILES = files.filter((_, i) => buffers[i]);
  await xlsxReady;

  const map = {};
  buffers.forEach(buf => {
    if (!buf) return;
    let rows;
    try {
      // Note: cellDates is intentionally NOT used — SheetJS builds those Date objects at
      // local midnight, and reading them back with UTC getters shifts the date by one day
      // in any timezone ahead of UTC (e.g. Thailand, UTC+7). Raw numeric serials avoid that.
      const wb = XLSX.read(buf, { type: 'array' });
      rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: null, raw: true });
    } catch { return; } // skip a corrupt / half-uploaded file, keep the rest
    rows.forEach(row => {
      const code = row.fund_code ?? row['Fund Code'] ?? row['fund code'];
      const dateVal = row.holiday_date ?? row['Holiday Date'] ?? row['holiday date'];
      if (!code || !dateVal) return;
      const key = String(code).replace(/\s*-\s*/g, '-').replace(/\xad/g, '-').trim().toUpperCase();
      let dateStr = null;
      if (typeof dateVal === 'number') {
        const p = XLSX.SSF.parse_date_code(dateVal);
        if (p) dateStr = `${p.y}-${String(p.m).padStart(2,'0')}-${String(p.d).padStart(2,'0')}`;
      } else if (dateVal instanceof Date) dateStr = `${dateVal.getFullYear()}-${String(dateVal.getMonth()+1).padStart(2,'0')}-${String(dateVal.getDate()).padStart(2,'0')}`;
      else if (typeof dateVal === 'string') { const d = new Date(dateVal); if (!isNaN(d)) dateStr = utcYmd(d); }
      if (!dateStr) return;
      if (!map[key]) map[key] = [];
      map[key].push(dateStr);
    });
  });
  FUND_HOLIDAYS = map; // empty if no holiday files are uploaded — badges simply won't show
  // Reverse index for the calendar tab: date -> fund codes closed that day
  HOL_BY_DATE = {};
  for (const [code, dates] of Object.entries(FUND_HOLIDAYS)) {
    FUND_HOLIDAYS[code] = [...new Set(dates)].sort();
    FUND_HOLIDAYS[code].forEach(d => (HOL_BY_DATE[d] = HOL_BY_DATE[d] || []).push(code));
  }
}
function getHolidayCaution(code) {
  if (!code) return null;
  const tokens = code.split('/');
  let today = false, next = false;
  const weekSet = new Set();
  const nextWeekSet = new Set();
  for (const token of tokens) {
    const key = token.replace(/\s*-\s*/g, '-').replace(/\xad/g, '-').trim().toUpperCase();
    const list = FUND_HOLIDAYS[key];
    if (!list) continue;
    if (list.includes(HOLIDAY_TODAY_STR)) today = true;
    if (list.includes(HOLIDAY_NEXT_STR)) next = true;
    list.forEach(d => {
      if (d >= HOLIDAY_TODAY_STR && d <= HOLIDAY_WEEK_END_STR) weekSet.add(d);
      if (d >= HOLIDAY_NEXTWEEK_START_STR && d <= HOLIDAY_NEXTWEEK_END_STR) nextWeekSet.add(d);
    });
  }
  weekSet.delete(HOLIDAY_TODAY_STR);
  weekSet.delete(HOLIDAY_NEXT_STR);
  const week = [...weekSet].sort();
  const nextWeek = [...nextWeekSet].sort();
  return (today || next || week.length || nextWeek.length) ? { today, next, week, nextWeek } : null;
}
function fmtHoliday(flag) {
  if (!flag) return '';
  let out = '';
  const b = (key, d) => `<span class="hl-badge holiday-badge">${t(key, { d })}</span>`;
  if (flag.today) out += b('badgeToday', fmtHolidayDate(HOLIDAY_TODAY_STR));
  if (flag.next)  out += b('badgeNext', fmtHolidayDate(HOLIDAY_NEXT_STR));
  if (flag.week && flag.week.length) out += b('badgeWeek', fmtWeekDates(flag.week));
  if (flag.nextWeek && flag.nextWeek.length) out += b('badgeNextWeek', fmtWeekDates(flag.nextWeek));
  return out;
}

// ── Fund Holiday calendar tab ────────────────────────────────
const CAL_MONTHS = {
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
  th: ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม']
};
const CAL_WEEKDAYS = {
  en: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
  th: ['อา','จ','อ','พ','พฤ','ศ','ส']
};
let holYear = new Date().getFullYear(), holFund = null, holDay = null;

function holKey(s) {
  return String(s || '').replace(/\s*-\s*/g, '-').replace(/\xad/g, '-').trim().toUpperCase();
}
function fmtHolLong(ds) {
  const [y, m, d] = ds.split('-').map(Number);
  return dtf({ weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

function initHolidayData() {
  const codes = Object.keys(FUND_HOLIDAYS).sort();
  document.getElementById('hol-fund-list').innerHTML = codes.map(c => `<option value="${escAttr(c)}">`).join('');
  const dates = Object.keys(HOL_BY_DATE).sort();
  document.getElementById('hol-range').textContent = dates.length
    ? t('holRange', { from: fmtHolidayDate(dates[0]), to: fmtHolidayDate(dates[dates.length - 1]), n: codes.length })
    : t('holNoData');
}

function renderHolidayCal() {
  document.getElementById('hol-year').textContent = holYear;
  const today = ymd(new Date());
  const fundDates = holFund ? new Set(FUND_HOLIDAYS[holFund] || []) : null;
  const pad = n => String(n).padStart(2, '0');
  let html = '';
  for (let m = 0; m < 12; m++) {
    const lead = new Date(holYear, m, 1).getDay();
    const days = new Date(holYear, m + 1, 0).getDate();
    let cells = '', monthHasFundHol = false;
    for (let i = 0; i < lead; i++) cells += '<span class="hol-day empty"></span>';
    for (let d = 1; d <= days; d++) {
      const ds = `${holYear}-${pad(m + 1)}-${pad(d)}`;
      const dow = (lead + d - 1) % 7;
      const cls = ['hol-day'];
      let title = '';
      if (ds < today) cls.push('past');
      if (dow === 0 || dow === 6) cls.push('weekend');
      if (ds === today) cls.push('today');
      if (ds === holDay) cls.push('picked');
      if (fundDates) {
        if (fundDates.has(ds)) { cls.push('is-hol'); title = t('holFundClosed', { code: holFund }); monthHasFundHol = true; }
      } else if (HOL_BY_DATE[ds]) {
        cls.push('has-hol'); title = t('holClosedCount', { n: HOL_BY_DATE[ds].length });
      }
      cells += `<button type="button" class="${cls.join(' ')}" data-date="${ds}"${title ? ` title="${escAttr(title)}"` : ''}>${d}</button>`;
    }
    html += `<div class="hol-month${monthHasFundHol ? ' has-fund-hol' : ''}" data-m="${m}">
      <div class="hol-month-title">${CAL_MONTHS[LANG][m]} ${holYear}</div>
      <div class="hol-grid">${CAL_WEEKDAYS[LANG].map(w => `<span class="hol-wd">${w}</span>`).join('')}${cells}</div>
    </div>`;
  }
  document.getElementById('hol-cal').innerHTML = html;
  renderHolPanel();
}

function renderHolPanel() {
  const today = ymd(new Date());
  const q = holKey(document.getElementById('hol-search').value);
  let html = '';
  if (holFund) {
    const list = FUND_HOLIDAYS[holFund] || [];
    const upcoming = list.filter(d => d >= today), past = list.filter(d => d < today).reverse();
    const li = d => `<li><button type="button" data-jump="${d}">${fmtHolLong(d)}</button></li>`;
    html += `<div class="hol-card">
      <div class="hol-card-title">${esc(holFund)}</div>
      <div class="hol-card-sub">${t('holTotal', { n: list.length, u: upcoming.length })}</div>
      <ul class="hol-list">${upcoming.map(li).join('') || `<li class="hol-empty">${t('holNoUpcoming')}</li>`}</ul>
      ${past.length ? `<details><summary>${t('holPast', { n: past.length })}</summary><ul class="hol-list past">${past.map(li).join('')}</ul></details>` : ''}
    </div>`;
  } else if (q) {
    const matches = Object.keys(FUND_HOLIDAYS).filter(k => k.includes(q)).sort().slice(0, 40);
    html += `<div class="hol-card">
      <div class="hol-card-title">${esc(t('holSearchResult', { q }))}</div>
      <div class="hol-card-sub">${matches.length ? t('holPick') : ''}</div>
      ${matches.length
        ? `<div class="hol-chips">${matches.map(c => `<button type="button" class="hol-chip" data-fund="${escAttr(c)}">${esc(c)}</button>`).join('')}</div>`
        : `<div class="hol-empty">${t('holNotFound')}</div>`}
    </div>`;
  } else {
    const dates = Object.keys(HOL_BY_DATE).filter(d => d >= today).sort().slice(0, 10);
    html += `<div class="hol-card">
      <div class="hol-card-title">${t('holUpcomingTitle')}</div>
      <div class="hol-card-sub">${t('holHint')}</div>
      ${dates.length
        ? `<ul class="hol-list">${dates.map(d => `<li><button type="button" data-jump="${d}"><span>${fmtHolLong(d)}</span><span class="hol-count">${t('holCountShort', { n: HOL_BY_DATE[d].length })}</span></button></li>`).join('')}</ul>`
        : `<div class="hol-empty">${t('holNoUpcomingAll')}</div>`}
    </div>`;
  }
  if (holDay) {
    const funds = (HOL_BY_DATE[holDay] || []).slice().sort();
    html += `<div class="hol-card" id="hol-day-card">
      <div class="hol-card-title">${fmtHolLong(holDay)}</div>
      <div class="hol-card-sub">${t('holClosedN', { n: funds.length })}</div>
      ${funds.length
        ? `${funds.length > 12 ? `<input class="hol-day-filter" placeholder="${escAttr(t('holDayFilter'))}" autocomplete="off">` : ''}
           <div class="hol-chips">${funds.map(c => `<button type="button" class="hol-chip${c === holFund ? ' on' : ''}" data-fund="${escAttr(c)}">${esc(c)}</button>`).join('')}</div>`
        : `<div class="hol-empty">${t('holNoneClosed')}</div>`}
    </div>`;
  }
  document.getElementById('hol-panel').innerHTML = html;
}

function selectHolFund(code) {
  holFund = code;
  holDay = null;
  document.getElementById('hol-search').value = code;
  document.getElementById('hol-clear').hidden = false;
  // If this fund has nothing in the year on screen, jump to the year of its next (or latest) holiday
  const list = FUND_HOLIDAYS[code] || [];
  if (list.length && !list.some(d => d.startsWith(holYear + '-'))) {
    const today = ymd(new Date());
    holYear = Number((list.find(d => d >= today) || list[list.length - 1]).slice(0, 4));
  }
  renderHolidayCal();
  const first = list.find(d => d.startsWith(holYear + '-'));
  if (first) scrollToHolMonth(Number(first.slice(5, 7)) - 1);
}

function scrollToHolMonth(m) {
  const el = document.querySelector(`.hol-month[data-m="${m}"]`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// Stacked layout (mobile/tablet): the panel sits above the calendar
function holStacked() {
  return window.matchMedia('(max-width: 900px)').matches;
}
// After picking a date: on the stacked layout show the "funds closed that day" list;
// side-by-side, the list is already visible, so bring the month into view instead.
function revealHolDay(ds) {
  const card = document.getElementById('hol-day-card');
  if (holStacked() && card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else if (!holStacked()) scrollToHolMonth(Number(ds.slice(5, 7)) - 1);
}

function jumpToHolDay(ds) {
  holDay = ds;
  holYear = Number(ds.slice(0, 4));
  renderHolidayCal();
  revealHolDay(ds);
}

function clearHolSearch() {
  document.getElementById('hol-search').value = '';
  document.getElementById('hol-clear').hidden = true;
  holFund = null;
  renderHolidayCal();
}
function changeHolYear(delta) { holYear += delta; renderHolidayCal(); }
function goHolToday() {
  holYear = new Date().getFullYear();
  renderHolidayCal();
  scrollToHolMonth(new Date().getMonth());
}

// One-time listeners for the featured cards and calendar (all use delegation)
(function setupFeatureUI() {
  const search = document.getElementById('hol-search');
  search.addEventListener('input', debounce(() => {
    const k = holKey(search.value);
    document.getElementById('hol-clear').hidden = !search.value;
    if (k && FUND_HOLIDAYS[k]) { if (k !== holFund) selectHolFund(k); return; }
    holFund = null;
    renderHolidayCal();
  }, 150));

  document.getElementById('hol-cal').addEventListener('click', e => {
    const day = e.target.closest('[data-date]');
    if (!day) return;
    holDay = holDay === day.dataset.date ? null : day.dataset.date;
    renderHolidayCal();
    if (holDay) revealHolDay(holDay);
  });

  const panel = document.getElementById('hol-panel');
  panel.addEventListener('click', e => {
    const f = e.target.closest('[data-fund]');
    if (f) { selectHolFund(f.dataset.fund); return; }
    const j = e.target.closest('[data-jump]');
    if (j) jumpToHolDay(j.dataset.jump);
  });
  // Filter the long "funds closed on this day" chip list in place (no re-render, keeps focus)
  panel.addEventListener('input', e => {
    if (!e.target.classList.contains('hol-day-filter')) return;
    const q = holKey(e.target.value);
    e.target.nextElementSibling.querySelectorAll('.hol-chip').forEach(c => {
      c.hidden = !!q && !c.dataset.fund.includes(q);
    });
  });
})();
