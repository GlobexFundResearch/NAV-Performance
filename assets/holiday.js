// GBS Fund Dashboard v4.8 — assets/holiday.js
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
// Top: one working week (Mon–Fri). Below: months from the current one onwards; past months folded.
const CAL_MONTHS = {
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
  th: ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม']
};
const CAL_WEEKDAYS = {
  en: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
  th: ['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.']
};
let holFund = null, holDay = null, holWeek = 0;   // holWeek: 0 = this week, 1 = next week, -1 = last week
let holScope = 'web';                             // 'web' = funds on this site, 'all' = every fund in the files
let HOL_WEB = new Set(), HOL_MONTHS = new Set();  // codes on this site · months ('YYYY-MM') that have data

function holKey(s) {
  return String(s || '').replace(/\s*-\s*/g, '-').replace(/\xad/g, '-').trim().toUpperCase();
}
// Dates are plain 'YYYY-MM-DD' strings; the maths runs in UTC so no time zone can shift a day
const holD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const holAdd = (s, n) => { const d = holD(s); d.setUTCDate(d.getUTCDate() + n); return utcYmd(d); };
const holDow = s => holD(s).getUTCDay();
const holAddYm = (ym, n) => { const [y, m] = ym.split('-').map(Number); return utcYmd(new Date(Date.UTC(y, m - 1 + n, 1))).slice(0, 7); };
const holShort = s => dtf({ day: 'numeric', month: 'short', timeZone: 'UTC' }).format(holD(s));
const holWdShort = s => `${CAL_WEEKDAYS[LANG][holDow(s)]} ${holShort(s)}`;
const holFull = s => `${holShort(s)} ${s.slice(0, 4)}`;
// Monday of "this week"; on a weekend the coming week is the useful one
function holMonday() {
  const s = ymd(new Date()), w = holDow(s);
  return holAdd(s, w === 6 ? 2 : 1 - w);
}
const holWeekDays = () => [0, 1, 2, 3, 4].map(i => holAdd(holMonday(), holWeek * 7 + i));
const holHasData = s => HOL_MONTHS.has(s.slice(0, 7));
const holClosed = s => (HOL_BY_DATE[s] || []).filter(c => holScope === 'all' || HOL_WEB.has(c));

function initHolidayData() {
  HOL_WEB = new Set(allFunds.flatMap(f => f.mutual_fund.split('/').map(holKey)).filter(Boolean));
  const dates = Object.keys(HOL_BY_DATE).sort();
  HOL_MONTHS = new Set(dates.map(d => d.slice(0, 7)));
  const codes = [...new Set([...Object.keys(FUND_HOLIDAYS), ...HOL_WEB])].sort();
  document.getElementById('hol-fund-list').innerHTML = codes.map(c => `<option value="${escAttr(c)}">`).join('');
  document.getElementById('hol-range').textContent = dates.length
    ? t('holRange', { from: holFull(dates[0]), to: holFull(dates[dates.length - 1]) })
    : t('holNoData');
}

function renderHolidayCal() {
  if (!document.getElementById('hol-week')) return;   // an old cached index.html without the new layout
  document.querySelectorAll('#tab-holiday [data-hscope]').forEach(b => {
    b.classList.toggle('on', b.dataset.hscope === holScope);
    b.setAttribute('aria-pressed', b.dataset.hscope === holScope);
  });
  document.getElementById('hol-clear').hidden = !document.getElementById('hol-search').value;
  renderHolWeek();
  renderHolMonths();
}

function renderHolWeek() {
  const days = holWeekDays();
  document.getElementById('hol-week').innerHTML = `
    <div class="hol-box-h">
      <h3>${t(holWeek === 0 ? 'holThisWeek' : holWeek === 1 ? 'holNextWeek' : holWeek === -1 ? 'holLastWeek' : 'holOtherWeek')}</h3>
      <span class="hol-box-r">${holShort(days[0])} – ${holFull(days[4])}</span>
      <div class="hol-nav">
        <button type="button" data-hweek="-1">${t('holPrev')}</button>
        <button type="button" data-hweek="0"${holWeek === 0 ? ' disabled' : ''}>${t('holThisWeek')}</button>
        <button type="button" data-hweek="1">${t('holNext')}</button>
      </div>
    </div>
    ${holFundLine(days)}
    <div class="hol-days">${days.map(holDayCard).join('')}</div>
    ${holDay ? holDayList() : ''}`;
}

function holDayCard(s) {
  const today = s === ymd(new Date()), n = holClosed(s).length;
  const cls = ['hol-d'];
  if (today) cls.push('today');
  if (s === holDay) cls.push('open');
  // "No data" must never look like "no funds closed"
  const known = holHasData(s) && (!holFund || !!FUND_HOLIDAYS[holFund]);
  let body, more = '';
  if (!known) {
    cls.push('nodata');
    body = `<div class="hol-d-n txt">${t('holNoDataDay')}<small>${t('holAskAmc')}</small></div>`;
  } else if (holFund) {
    const shut = FUND_HOLIDAYS[holFund].includes(s);
    if (shut) cls.push('shut');
    body = `<div class="hol-d-n txt">${t(shut ? 'holShut' : 'holOpen')}</div>`;
  } else if (!n) {
    body = `<div class="hol-d-n txt">${t('holNoneClosed')}</div>`;
  } else {
    body = `<div class="hol-d-n"><b>${n.toLocaleString('en-US')}</b> <span>${t('holClosedUnit')}</span></div>`;
    more = `<div class="hol-d-m">${t('holSeeList')}</div>`;
  }
  const click = known && n;
  return `<button type="button" class="${cls.join(' ')}"${click ? ` data-date="${s}" aria-expanded="${s === holDay}"` : ' disabled'}>
    <div class="hol-d-dt">${holWdShort(s)}${today ? `<em>${t('today')}</em>` : ''}</div>${body}${more}</button>`;
}

// Line above the week: the picked fund, or codes that match a partly typed search
function holFundLine(days) {
  const q = holKey(document.getElementById('hol-search').value);
  if (holFund) {
    const list = FUND_HOLIDAYS[holFund];
    let msg;
    if (!list) msg = t('holNotFound');
    else {
      const wk = days.filter(d => list.includes(d)), known = days.some(holHasData);
      const next = list.find(d => d > days[4] && d >= ymd(new Date()) && holDow(d) % 6);
      msg = (wk.length ? t('holFundWeek', { d: wk.map(holWdShort).join(', ') }) : t(known ? 'holFundNone' : 'holNoDataDay'))
        + (next ? ` · ${t('holFundNext', { d: holWdShort(next) })}` : '');
    }
    return `<div class="hol-fund"><b>${esc(holFund)}</b> · ${msg}</div>`;
  }
  if (!q) return '';
  const hits = [...new Set([...Object.keys(FUND_HOLIDAYS), ...HOL_WEB])].filter(k => k.includes(q)).sort();
  if (!hits.length) return `<div class="hol-fund">${t('holNoMatch', { q: esc(q) })}</div>`;
  return `<div class="hol-fund">${t('holPick')}
    <div class="hol-chips">${hits.slice(0, 40).map(holChip).join('')}${hits.length > 40 ? `<span class="hol-more">+${hits.length - 40}</span>` : ''}</div></div>`;
}
const holChip = c => `<button type="button" class="hol-chip${c === holFund ? ' on' : ''}" data-fund="${escAttr(c)}">${esc(c)}</button>`;

function holDayList() {
  const funds = holClosed(holDay).sort();
  return `<div class="hol-list" id="hol-day-list">
    <div class="hol-list-h">
      <b>${holWdShort(holDay)} ${holDay.slice(0, 4)}</b><span>${t('holClosedN', { n: funds.length.toLocaleString('en-US') })}</span>
      ${funds.length > 12 ? `<input class="hol-day-filter" placeholder="${escAttr(t('holDayFilter'))}" aria-label="${escAttr(t('holDayFilter'))}" autocomplete="off">` : ''}
      <button type="button" class="hol-btn" data-hclose>${t('holClose')}</button>
    </div>
    <div class="hol-chips">${funds.map(holChip).join('')}</div>
  </div>`;
}

function renderHolMonths() {
  const cur = ymd(new Date()).slice(0, 7), known = [...HOL_MONTHS].sort(), last = known[known.length - 1] || cur;
  const ahead = [];                                   // this month + 2, or further when the files reach further
  for (let i = 0; i < 3 || holAddYm(cur, i) <= last; i++) ahead.push(holAddYm(cur, i));
  document.getElementById('hol-months').innerHTML = `
    <div class="hol-box-h"><h3>${t('holAhead')}</h3></div>
    <div class="hol-mos">${ahead.map(holMonth).join('')}</div>
    <div class="hol-legend">${holFund ? `<i class="f"></i>${t('holLgFund')}` : `<i></i>${t('holLgShade')}`}</div>`;
  const past = known.filter(m => m < cur), box = document.getElementById('hol-past');
  box.hidden = !past.length;
  box.querySelector('summary').textContent = `${t('holPastMonths')} (${past.length})`;
  document.getElementById('hol-past-mos').innerHTML = past.map(holMonth).join('');
}

function holMonth(ym) {
  const [y, m] = ym.split('-').map(Number), nd = !HOL_MONTHS.has(ym), today = ymd(new Date());
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const total = (holScope === 'all' ? Object.keys(FUND_HOLIDAYS).length : HOL_WEB.size) || 1;
  let g = CAL_WEEKDAYS[LANG].map(w => `<span class="w">${w}</span>`).join('') + '<span></span>'.repeat(holDow(`${ym}-01`));
  for (let d = 1; d <= count; d++) {
    const s = `${ym}-${String(d).padStart(2, '0')}`, off = nd || holDow(s) % 6 === 0;   // no data, or a weekend
    const n = off ? 0 : holClosed(s).length;
    const cls = ['hol-dy'];
    if (holDow(s) % 6 === 0) cls.push('we');
    if (s < today) cls.push('past');
    if (s === today) cls.push('today');
    if (s === holDay) cls.push('picked');
    let style = '', num = '';
    if (holFund) { if (!off && (FUND_HOLIDAYS[holFund] || []).includes(s)) cls.push('shut'); }
    else if (n) {
      style = ` style="background:rgba(var(--neg-rgb),${(.06 + .5 * Math.min(n / total, 1)).toFixed(2)})"`;
      num = `<small>${n.toLocaleString('en-US')}</small>`;
    }
    g += `<button type="button" class="${cls.join(' ')}"${style}${n ? ` data-date="${s}" title="${escAttr(t('holClosedN', { n }))}"` : ' disabled'}>${d}${num}</button>`;
  }
  return `<div class="hol-mo${nd ? ' nodata' : ''}">
    <div class="hol-mo-t">${CAL_MONTHS[LANG][m - 1]} ${y}</div>
    ${nd ? `<div class="hol-mo-nd">${t('holNoDataMonth')}</div>` : ''}
    <div class="hol-mo-g">${g}</div>
  </div>`;
}

function selectHolFund(code) {
  holFund = code;
  holDay = null;
  document.getElementById('hol-search').value = code;
  renderHolidayCal();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function clearHolSearch() {
  document.getElementById('hol-search').value = '';
  holFund = null;
  renderHolidayCal();
}
// Open (or close) the list for one day and bring its week to the top section
function pickHolDay(s) {
  holDay = holDay === s ? null : s;
  if (holDay) holWeek = Math.floor((holD(s) - holD(holMonday())) / (7 * 864e5));
  renderHolidayCal();
  const list = document.getElementById('hol-day-list');
  if (list) list.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// One-time listeners (delegation on the tab, so re-rendering needs no re-binding)
(function setupHolidayUI() {
  const tab = document.getElementById('tab-holiday'), search = document.getElementById('hol-search');
  search.addEventListener('input', debounce(() => {
    const k = holKey(search.value);
    holFund = k && (FUND_HOLIDAYS[k] || HOL_WEB.has(k)) ? k : null;
    if (holFund) holDay = null;
    renderHolidayCal();
  }, 150));

  tab.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.date) pickHolDay(d.date);
    else if (d.fund) selectHolFund(d.fund);
    else if (d.hscope) { holScope = d.hscope; renderHolidayCal(); }
    else if (d.hweek) { holWeek = d.hweek === '0' ? 0 : holWeek + Number(d.hweek); holDay = null; renderHolidayCal(); }
    else if ('hclose' in d) { holDay = null; renderHolidayCal(); }
  });
  // Filter the open list in place (no re-render, keeps focus)
  tab.addEventListener('input', e => {
    if (!e.target.classList.contains('hol-day-filter')) return;
    const q = holKey(e.target.value);
    document.querySelectorAll('#hol-day-list .hol-chip').forEach(c => { c.hidden = !!q && !c.dataset.fund.includes(q); });
  });
})();
