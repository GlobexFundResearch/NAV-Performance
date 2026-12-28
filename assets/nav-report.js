// GBS Fund Dashboard v4.11 — assets/nav-report.js
// NAV Report tab: momentum popover, compare, filters, sort, table/cards, fund list,
// detail panel, radar profile, openDetail()/selectFund().
// Load order (index.html): i18n.js → core.js → overview.js → nav-report.js → holiday.js → main.js. All files share globals (classic scripts).

function showMomTip(badgeEl, key) {
  const data = MOMENTUM_ACTIONS[key];
  if (!data) return;
  const tip = document.getElementById('mom-tip');
  const backdrop = document.getElementById('mom-backdrop');
  document.getElementById('tip-header').style.setProperty('--c', data.bg);
  document.getElementById('tip-stage').textContent = trMom(data.label);
  document.getElementById('tip-actions').innerHTML = data.actions.map(k => {
    const [name, desc] = ACT[k][LANG];
    return `<div class="tip-action">
      <div class="tip-action-name">${name}</div>
      <div class="tip-action-desc">${desc}</div>
    </div>`;
  }).join('');
  tip.classList.add('show');
  backdrop.classList.add('show');

  // Mobile: bottom sheet — no positioning needed (CSS handles it)
  if (window.innerWidth <= 680) return;

  // Desktop: float near badge
  const rect = badgeEl.getBoundingClientRect();
  const margin = 8;
  const tw = tip.offsetWidth || 340;
  const th = tip.offsetHeight || 220;
  let x = rect.left;
  let y = rect.bottom + 6;
  if (x + tw > window.innerWidth - margin) x = window.innerWidth - tw - margin;
  if (y + th > window.innerHeight - margin) y = rect.top - th - 6;
  tip.style.left = Math.max(margin, x) + 'px';
  tip.style.top  = Math.max(margin, y) + 'px';
}

function hideMomTip() {
  document.getElementById('mom-tip').classList.remove('show');
  document.getElementById('mom-backdrop').classList.remove('show');
}

// ── Compare selection ───────────────────────────────────────────
// Compare mode filters the same table/card view down to just the selected
// funds (no separate window) — selecting/deselecting live-updates the list.
const MAX_COMPARE = 5;
let selectedIds = new Set();
let compareMode = false;

function toggleCompare(id, checked) {
  if (checked) {
    if (selectedIds.size >= MAX_COMPARE) {
      showToast(t('maxCompare', { n: MAX_COMPARE }));
      render();
      return;
    }
    selectedIds.add(id);
  } else {
    selectedIds.delete(id);
    if (selectedIds.size === 0) compareMode = false;
  }
  render();
}

function updateCompareBar() {
  const bar = document.getElementById('compare-bar');
  const label = document.getElementById('compare-bar-label');
  const btn = document.getElementById('compare-open-btn');
  const n = selectedIds.size;
  bar.classList.toggle('show', n > 0);
  bar.classList.toggle('mode', compareMode);
  if (compareMode) {
    label.textContent = t('comparing', { n });
    btn.textContent = t('showAll');
    btn.disabled = false;
  } else {
    label.textContent = t('nSelectedCompare', { n, max: MAX_COMPARE });
    btn.textContent = t('compareBtn');
    btn.disabled = n < 2;
  }
}

function toggleCompareMode() {
  if (compareMode) {
    compareMode = false;
  } else {
    if (selectedIds.size < 2) return;
    compareMode = true;
  }
  render();
}

function clearCompare() {
  selectedIds.clear();
  compareMode = false;
  render();
}

// ── Momentum filter ───────────────────────────────────────────
function setMom(btn) {
  const key = btn.dataset.mom;
  if (key === '') {
    selMom.clear();
  } else {
    if (selMom.has(key)) selMom.delete(key); else selMom.add(key);
  }
  document.querySelectorAll('.mom-btn').forEach(b => {
    const k = b.dataset.mom;
    b.className = 'mom-btn';
    if (k === '' && selMom.size === 0) b.classList.add('mom-btn-all');
    else if (k && selMom.has(k)) b.classList.add('active-' + k.toLowerCase());
  });
  render();
}

// ── Filter toggle (mobile) ────────────────────────────────────
function toggleFilters() { document.getElementById('filter-drawer').classList.toggle('open'); }

// ── Sort ─────────────────────────────────────────────────────
function setSort(col) {
  if (sortCol === col) {
    sortDir = -sortDir;
    // third click (back to original dir) → reset
    const defaultDir = col === 'fund' ? 1 : -1;
    if (sortDir === defaultDir) { sortCol = null; }
  } else {
    sortCol = col;
    sortDir = col === 'fund' ? 1 : -1;
  }
  document.querySelectorAll('th.sortable').forEach(th => {
    th.classList.remove('sort-asc', 'sort-desc');
    if (sortCol && th.dataset.sort === sortCol) th.classList.add(sortDir === 1 ? 'sort-asc' : 'sort-desc');
  });
  render();
}

// ── Render ────────────────────────────────────────────────────
function render() {
  const q = document.getElementById('search').value.toLowerCase().trim();

  const hasFilter = navList || selCls.size || selMom.size || selHL.size || selFH.size || selType.size || selStyle.size || document.getElementById('search').value.trim();
  const chip = document.getElementById('list-chip');
  if (chip) {
    chip.hidden = !navList;
    if (navList) { document.getElementById('list-chip-t').textContent = t('brChip', { t: navListTitle, n: navListN }); chip.title = t('brChipClear'); }
  }
  const btn = document.getElementById('clear-btn');
  if (btn) btn.style.display = hasFilter ? '' : 'none';
  // Featured cards are the "home" view — hide them while searching/filtering/comparing
  // so the matching rows sit right under the search bar.

  filtered = allFunds.filter(f => {
    if (compareMode) return selectedIds.has(f.id);
    // Selected funds stay visible (pinned) no matter what filters/search are active,
    // so you can keep building a comparison set without losing track of picks already made.
    if (selectedIds.has(f.id)) return true;
    if (navList && !navList.has(f.id)) return false;
    if (selType.size > 0 && !selType.has(f.category)) return false;
    if (selStyle.size > 0 && !selStyle.has(f.style)) return false;
    if (selCls.size > 0 && !selCls.has(f.classification)) return false;
    if (selMom.size > 0 && !selMom.has(momKey(f.momentum))) return false;
    if (selHL.size > 0) {
      const ok = (selHL.has('rec') && f.recommend) || (selHL.has('mon') && f.monthly);
      if (!ok) return false;
    }
    if (selFH.size > 0) {
      const ok = (selFH.has('today') && f.holiday?.today) || (selFH.has('next') && f.holiday?.next) ||
                 (selFH.has('week') && f.holiday?.week?.length > 0) || (selFH.has('nextweek') && f.holiday?.nextWeek?.length > 0);
      if (!ok) return false;
    }
    if (q) {
      const hay = `${f.mutual_fund||''} ${f.fund_name||''} ${f.classification||''} ${trCls(f.classification)}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  prioritySorted = false;
  if (sortCol) {
    const momOrder = { Strong: 6, Rising: 5, Recovery: 4, Neutral: 3, Fading: 2, Downtrend: 1, NoData: 0, '': 0 };
    filtered.sort((a, b) => {
      let av, bv;
      if (sortCol === 'fund') {
        av = (a.mutual_fund || '').toLowerCase();
        bv = (b.mutual_fund || '').toLowerCase();
      } else if (sortCol === 'momentum') {
        av = momOrder[momKey(a.momentum)] ?? 0;
        bv = momOrder[momKey(b.momentum)] ?? 0;
      } else {
        av = a[sortCol] ?? -Infinity;
        bv = b[sortCol] ?? -Infinity;
      }
      return av < bv ? -sortDir : av > bv ? sortDir : 0;
    });
  } else {
    prioritySorted = true;
    filtered.sort((a, b) => {
      const sa = selectedIds.has(a.id) ? 1 : 0;
      const sb = selectedIds.has(b.id) ? 1 : 0;
      if (sa !== sb) return sb - sa;
      const pa = a.recommend ? 2 : a.monthly ? 1 : 0;
      const pb = b.recommend ? 2 : b.monthly ? 1 : 0;
      if (pa !== pb) return pb - pa;
      return (a.mutual_fund || '').toLowerCase().localeCompare((b.mutual_fund || '').toLowerCase());
    });
  }

  document.getElementById('count-pill').textContent = t('countFunds', { n: filtered.length });
  // Only build the view actually on screen (desktop table vs mobile cards) — building
  // both on every keystroke/selection was doubling the work for no visible benefit.
  renderList();
  updateCompareBar();
}

function isMobileView() {
  return window.matchMedia('(max-width: 720px)').matches;
}

function renderTable() {
  const tbody = document.getElementById('tbl-body');
  if (!filtered.length) { tbody.innerHTML = `<tr class="state-row"><td colspan="12">${t('noResults')}</td></tr>`; return; }
  let html = '', lastCat = null;
  filtered.forEach(f => {
    if (!sortCol && !prioritySorted && f.category !== lastCat) {
      lastCat = f.category;
      html += `<tr class="group-hd"><td colspan="12">${esc(trType(f.category))}</td></tr>`;
    }
    const fn = f.fund_name ? `<div class="fund-name" title="${esc(f.fund_name)}">${esc(f.fund_name)}</div>` : '';
    const dateLine = f.latest_date ? `<div class="fund-date">${fmtDate(f.latest_date)}</div>` : '';
    const hlLine = (f.recommend || f.monthly || f.holiday) ? `<div>${f.recommend ? `<span class="hl-badge rec-badge"${f.recSince ? ` title="${escAttr(t('recSinceTip', { d: fmtDate(f.recSince) }))}"` : ''}>${t('hlRec')}</span>` : ''}${f.monthly ? `<span class="hl-badge mon-badge">${t('hlMon')}</span>` : ''}${fmtHoliday(f.holiday)}</div>` : '';
    const isSel = selectedIds.has(f.id);
    const chk = isSel ? 'checked' : '';
    html += `<tr${isSel ? ' class="compare-row"' : ''}>
      <td class="chk-cell"><input type="checkbox" class="row-chk" data-id="${escAttr(f.id)}" ${chk}></td>
      <td><div class="fund-code">${esc(f.mutual_fund)}</div>${dateLine}${hlLine}${fn}</td>
      <td>${fmtType(f.category)}</td>
      <td>${fmtStyle(f.style)}</td>
      <td><span class="cls-tag" title="${esc(trCls(f.classification))}">${esc(trCls(f.classification))||'—'}</span></td>
      <td class="num">${fmtNav(f.nav, f.nav_label)}</td>
      <td class="num">${fmtPct(f.pct1d,false)}</td>
      <td class="num">${fmtPct(f.pct1w,false)}</td>
      <td class="num">${fmtPct(f.pct1m,false)}</td>
      <td class="num">${fmtPct(f.pct3m,false)}</td>
      <td class="num">${fmtPct(f.pct1y,false)}</td>
      <td>${fmtMom(f.momentum)}</td>
    </tr>`;
  });
  tbody.innerHTML = html;
}

function renderCards() {
  const grid = document.getElementById('card-grid');
  if (!filtered.length) { grid.innerHTML = `<div class="state-msg">${t('noResults')}</div>`; return; }
  let html = '', lastCat = null;
  filtered.forEach(f => {
    if (f.category !== lastCat) { lastCat = f.category; html += `<div class="cat-label">${esc(trType(f.category))}</div>`; }
    const navStr = f.nav != null ? f.nav.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:4}) : '—';
    const fn = f.fund_name ? `<div class="card-fn">${esc(f.fund_name)}</div>` : '';
    const momHtml = f.momentum ? `<div style="margin-top:6px">${fmtMom(f.momentum)}</div>` : '';
    const hlHtml = (f.recommend || f.monthly || f.holiday) ? `<div style="margin-top:4px">${f.recommend ? `<span class="hl-badge rec-badge"${f.recSince ? ` title="${escAttr(t('recSinceTip', { d: fmtDate(f.recSince) }))}"` : ''}>${t('hlRec')}</span>` : ''}${f.monthly ? `<span class="hl-badge mon-badge">${t('hlMon')}</span>` : ''}${fmtHoliday(f.holiday)}</div>` : '';
    const isSel = selectedIds.has(f.id);
    const chk = isSel ? 'checked' : '';
    html += `<div class="card${isSel ? ' compare-row' : ''}">
      <div class="card-head">
        <div class="card-head-left">
          <div class="card-title-row">
            <input type="checkbox" class="card-chk" data-id="${escAttr(f.id)}" ${chk}>
            <div class="card-name">${esc(f.mutual_fund)}</div>
          </div>
          ${fn}${hlHtml}
        </div>
        <div class="card-head-right">
          ${fmtType(f.category)}
          ${fmtStyle(f.style)}
          <span class="card-cls" title="${esc(trCls(f.classification))}">${esc(trCls(f.classification))||'—'}</span>
        </div>
      </div>
      <div class="card-nav-row">
        <div><div class="card-nav-val">${navStr}</div><div class="card-nav-lbl">${esc(trNavLbl(f.nav_label))}</div></div>
        <div class="card-date">${fmtDate(f.latest_date)}</div>
      </div>
      <div class="card-perf">
        <div class="card-pct"><span class="card-pct-label">1D</span>${fmtPct(f.pct1d,true)}</div>
        <div class="card-pct"><span class="card-pct-label">1W</span>${fmtPct(f.pct1w,true)}</div>
        <div class="card-pct"><span class="card-pct-label">1M</span>${fmtPct(f.pct1m,true)}</div>
        <div class="card-pct"><span class="card-pct-label">3M</span>${fmtPct(f.pct3m,true)}</div>
        <div class="card-pct"><span class="card-pct-label">1Y</span>${fmtPct(f.pct1y,true)}</div>
      </div>
      ${momHtml}
    </div>`;
  });
  grid.innerHTML = html;
}

// "Open in NAV Report" from the Market Breadth drawer: show only these funds
function setNavList(ids, title) {
  clearFilters();
  navList = new Set(ids); navListTitle = title || ''; navListN = ids.length;   // two feeder funds can share one id, so count the list itself
  curId = null; compareMode = false;
  switchTab('nav');
}
function clearNavList() { navList = null; navListTitle = ''; render(); }

function clearFilters() {
  navList = null; navListTitle = '';
  selCls.clear(); selMom.clear(); selHL.clear(); selFH.clear(); selType.clear(); selStyle.clear();
  document.getElementById('search').value = '';
  Object.values(ssHandles).forEach(h => h && h.reset());
  document.querySelectorAll('.mom-btn').forEach(b => b.className = b.dataset.mom === '' ? 'mom-btn mom-btn-all' : 'mom-btn');
  sortCol = null; sortDir = 1;
  document.querySelectorAll('th.sortable').forEach(th => th.classList.remove('sort-asc', 'sort-desc'));
  render();
}

// ════════ Design E: list + detail panel ════════
const PERIODS = ['pct1d', 'pct1w', 'pct1m', 'pct3m', 'pct1y'];
const PER_LBL = { pct1d: '1D', pct1w: '1W', pct1m: '1M', pct3m: '3M', pct1y: '1Y' };
// Fixed bar scale per period, same for every fund, so bars compare fairly
const BAR_SCALE = { pct1d: 3, pct1w: 6, pct1m: 10, pct3m: 20, pct1y: 40 };
let listPer = (() => { try { const p = localStorage.getItem('navPer'); return PERIODS.includes(p) ? p : 'pct1m'; } catch { return 'pct1m'; } })();
let curId = null;

const ICO_STAR = '<svg class="ico fl-star rec" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6L12 16.3 6.6 19.3l1.3-6L3.3 9.2l6.1-.6z"/></svg>';
const ICO_PICK = '<svg class="ico fl-star mon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M9 14l2 2 4-4"/></svg>';
const ICO_HOL  = '<svg class="ico fl-star hol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const ICO_X    = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

// ── Fund list (left) ──
function renderList() {
  const box = document.getElementById('fl-list');
  document.getElementById('fl-per-lbl').textContent = PER_LBL[listPer];
  document.querySelectorAll('#per-seg button').forEach(b => b.classList.toggle('on', b.dataset.p === listPer));
  const sel = document.getElementById('fl-sort');
  if (!sortCol) sel.value = 'default';

  // Keep a fund selected on desktop; on phones the sheet opens only when tapped
  if (!isMobileView() && filtered.length && !filtered.some(f => f.id === curId)) curId = filtered[0].id;

  if (!filtered.length) {
    box.innerHTML = `<div class="state-msg">${t('noResults')}</div>`;
  } else {
    box.innerHTML = filtered.map(f => {
      const v = f[listPer];
      const isSel = selectedIds.has(f.id);
      const icons = (f.recommend ? ICO_STAR : '') + (f.monthly ? ICO_PICK : '') + (f.holiday ? ICO_HOL : '');
      return `<div class="fl-row${f.id === curId ? ' on' : ''}${isSel ? ' compare-row' : ''}" data-id="${escAttr(f.id)}">
        <input type="checkbox" class="row-chk" data-id="${escAttr(f.id)}" ${isSel ? 'checked' : ''} aria-label="${escAttr(t('selectCompare'))}">
        <div class="fl-main">
          <div class="fl-code"><span class="fl-dot ${momCls(f.momentum)}" title="${escAttr(trMom(f.momentum))}"></span><span class="c">${esc(f.mutual_fund)}</span>${icons}</div>
          <div class="fl-name">${esc(f.fund_name) || '&nbsp;'}</div>
        </div>
        ${HAS_HIST ? h10Spark(f) : ''}
        <div class="fl-right">
          <div class="fl-ret ${pctCls(v)}">${pctTxt(v)}</div>
          <div class="fl-nav">${navTxt(f.nav)}</div>
        </div>
      </div>`;
    }).join('');
  }
  renderDetail();
  const active = !!(document.getElementById('search').value.trim() || selCls.size || selMom.size || selHL.size ||
    selFH.size || selType.size || selStyle.size || sortCol || pickedFund);
  document.getElementById('reset-btn').hidden = !active;
  document.body.classList.toggle('has-reset', active);
  // Phones: the compare table lives in the bottom sheet, so open/close it with compare mode
  if (isMobileView() && compareMode !== lastCompareMode) document.body.classList.toggle('fd-open', compareMode);
  lastCompareMode = compareMode;
}
let lastCompareMode = false;

// ── Detail panel (right / bottom sheet on phones) ──
function fundHolidays(code) {
  const out = new Set();
  (code || '').split('/').forEach(tok => {
    const list = FUND_HOLIDAYS[holKey(tok)];
    if (list) list.forEach(d => { if (d >= HOLIDAY_TODAY_STR) out.add(d); });
  });
  return [...out].sort();
}
function holKeyFor(code) {
  const tok = (code || '').split('/').map(holKey).find(k => FUND_HOLIDAYS[k]);
  return tok || holKey((code || '').split('/')[0]);
}

function renderDetail() {
  const box = document.getElementById('fd');
  if (compareMode) { box.innerHTML = renderCompareTable(); return; }
  const f = curId && fundById(curId);
  if (!f) {
    box.innerHTML = `<div class="fd-empty"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg>${t('fdPick')}</div>`;
    return;
  }
  const badges = (f.recommend ? `<span class="hl-badge rec-badge">${t('hlRec')}${f.recSince ? ` · ${t('recSince', { d: fmtDate(f.recSince) })}` : ''}</span>` : '') +
                 (f.monthly ? `<span class="hl-badge mon-badge">${t('hlMon')}</span>` : '') + fmtHoliday(f.holiday);
  const bars = PERIODS.map(p => {
    const v = f[p];
    const w = v == null ? 0 : Math.min(Math.abs(v) / BAR_SCALE[p], 1) * 50;
    const fill = v == null || Math.abs(v) < 0.005 ? '' : `<div class="fd-fill ${v > 0 ? 'pos' : 'neg'}" style="width:${w.toFixed(1)}%"></div>`;
    return `<div class="fd-bar"><span class="fd-bar-lbl">${PER_LBL[p]}</span><div class="fd-trk">${fill}</div><span class="fd-bar-val ${pctCls(v)}">${pctTxt(v)}</span></div>`;
  }).join('');

  const key = momKey(f.momentum), m = MOMENTUM_ACTIONS[key];
  const momHtml = m ? `<div class="fd-mom" style="--c:${m.bg}">
      <div class="fd-mom-h">${esc(trMom(f.momentum))}</div>
      <div class="fd-acts">${m.actions.map(k => { const [n, d] = ACT[k][LANG]; return `<div class="fd-act"><div class="fd-act-n">${n}</div><div class="fd-act-d">${d}</div></div>`; }).join('')}</div>
      <div class="fd-disc">${t('techOnly')} ${t('askAnalyst')}</div>
    </div>` : `<div class="fd-none">${key === 'NoData' ? esc(t('momNoDataNote')) : '—'}</div>`;

  const hols = fundHolidays(f.mutual_fund);
  const holHtml = hols.length
    ? `<div class="fd-hols">${hols.slice(0, 8).map(d => `<span class="fd-hol">${fmtHolidayDate(d)}</span>`).join('')}${hols.length > 8 ? `<span class="fd-none">+${hols.length - 8}</span>` : ''}</div>`
    : `<div class="fd-none">${t('fdNoHol')}</div>`;
  const inCmp = selectedIds.has(f.id);

  box.innerHTML = `
    <div class="fd-top">
      <div style="min-width:0">
        <div class="fd-code">${esc(f.mutual_fund)}</div>
        <div class="fd-name">${esc(f.fund_name)}</div>
        ${badges ? `<div class="fd-badges">${badges}</div>` : ''}
      </div>
      <div class="fd-top-r">${xpMenu()}<button type="button" class="fd-close" onclick="closeDetail()" aria-label="${escAttr(t('fdClose'))}">${ICO_X}</button></div>
    </div>
    <div class="fd-tags">${fmtType(f.category)}${fmtStyle(f.style)}${f.classification ? `<span class="cls-pill">${esc(trCls(f.classification))}</span>` : ''}${fmtThm(f.thematic)}</div>
    <div class="fd-nav">
      <span class="fd-nav-val">${navTxt(f.nav)}</span>
      <span class="fd-nav-meta">${esc(trNavLbl(f.nav_label))} · ${fmtDate(f.latest_date)}</span>
    </div>
    ${h10Section(f)}
    <div class="fd-sec">${t('fdReturns')}</div>
    ${bars}
    ${radarSection(f)}
    <div class="fd-sec">${t('thMom')} <span class="hint">${t('techOnly')}</span></div>
    ${momHtml}
    <div class="fd-sec">${t('holUpcomingTitle')}</div>
    ${holHtml}
    <div class="fd-actions">
      <button type="button" class="fd-btn${inCmp ? '' : ' primary'}" data-cmp="${escAttr(f.id)}">${inCmp ? t('fdRemove') : t('fdAdd')}</button>
      <button type="button" class="fd-btn" data-cal="${escAttr(holKeyFor(f.mutual_fund))}">${t('fdOpenCal')}</button>
      <button type="button" class="fd-btn" data-pf="${escAttr(f.id)}">${pfHas(f.id) ? t('pfInBtn') : '+ ' + t('pfAddBtn')}</button>
    </div>
    <div class="fd-warn">${esc(t('invWarn'))}</div>`;
}

// ── Daily NAV, last 10 working days: mini chart in the list, chart + table in the detail panel ──
const H10_W = 560, H10_H = 210, H10_BASE = H10_H - 24;
const h10Chg = (h, i) => i > 0 ? (h[i].v / h[i - 1].v - 1) * 100 : null;
// The newest day shows LSEG's own %1D; older days are worked out from the NAVs (an estimate, see the note under the table)
const h10Lseg = f => f.hist[f.hist.length - 1].d === f.latest_date && f.pct1d != null;
const h10Pct = (f, i) => i === f.hist.length - 1 && h10Lseg(f) ? f.pct1d : h10Chg(f.hist, i);
const h10Total = h => (h[h.length - 1].v / h[0].v - 1) * 100;
const h10Color = v => ({ 'pos-t': 'var(--pos)', 'neg-t': 'var(--neg)', 'zero-t': 'var(--muted)' }[pctCls(v)]);
const h10Day = d => dtf({ day: 'numeric', month: 'short' }).format(new Date(d));
function h10Points(h, w, ht, px, pt, pb) {
  const vs = h.map(x => x.v), lo = Math.min(...vs), r = Math.max(...vs) - lo;
  return h.map((x, i) => [px + i / (h.length - 1) * (w - 2 * px), r ? pt + (1 - (x.v - lo) / r) * (ht - pt - pb) : ht / 2]);
}
const h10Line = p => p.map(q => q.map(n => n.toFixed(1)).join()).join(' ');

// List row: line coloured by the change over the whole period
function h10Spark(f) {
  if (f.hist.length < 2) return '<span class="fl-sp"></span>';
  const p = h10Points(f.hist, 52, 24, 3, 3, 3), c = h10Color(h10Total(f.hist)), e = p[p.length - 1];
  return `<svg class="fl-sp" viewBox="0 0 52 24" aria-hidden="true"><polyline points="${h10Line(p)}" fill="none" style="stroke:${c}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${e[0]}" cy="${e[1].toFixed(1)}" r="1.9" style="fill:${c}"/></svg>`;
}

function h10Section(f) {
  if (!HAS_HIST) return '';
  const h = f.hist, title = `<div class="fd-sec">${t('h10Title')}</div>`;
  if (h.length < 2) return `${title}<div class="fd-none">${t('h10None')}</div>`;
  const p = h10Points(h, H10_W, H10_H, 14, 16, 34), tt = h10Total(h), c = h10Color(tt), n = h.length - 1;
  const last10 = h.slice(-10).map(x => x.v), at = i => `left:${(p[i][0] / H10_W * 100).toFixed(2)}%;top:${(p[i][1] / H10_H * 100).toFixed(2)}%`;
  const rows = h.map((x, i) => i).slice(-10).reverse().map(i => { const g = h10Pct(f, i), k = pctCls(g);
    return `<tr data-k="${i}"><td>${fmtDate(h[i].d)}</td><td class="${k}">${navTxt(h[i].v)}</td><td class="${k}">${pctTxt(g)}</td></tr>`; }).join('');
  // ETFs: the page shows the market price, this table the fund's NAV (sometimes in another unit, e.g. pence)
  const etf = f.category === 'ETF' ? '<br>' + t(f.nav && Math.abs(h[n].v / f.nav - 1) > 0.05 ? 'h10Unit' : 'h10Etf') + (h10Lseg(f) ? ' ' + t('h10EtfLs') : '') : '';
  return `${title}
    <div class="h10">
      <div>
        <div class="h10-c" id="h10-c">
          <svg viewBox="0 0 ${H10_W} ${H10_H}" preserveAspectRatio="none" role="img" aria-label="${escAttr(t('h10Title'))}">
            <line x1="14" x2="${H10_W - 14}" y1="${H10_BASE}" y2="${H10_BASE}" style="stroke:var(--border)" vector-effect="non-scaling-stroke"/>
            <polygon points="14,${H10_BASE} ${h10Line(p)} ${H10_W - 14},${H10_BASE}" style="fill:${c}" opacity=".09"/>
            <polyline points="${h10Line(p)}" fill="none" style="stroke:${c}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
          </svg>
          <span class="h10-dot" style="${at(n)};background:${c}"></span>
          <span class="h10-vl" hidden></span><span class="h10-dot h10-on" style="background:${c}" hidden></span>
          ${[...new Set([0, Math.round(n / 2), n])].map(i => `<span class="h10-x${i === 0 ? ' a' : i === n ? ' z' : ''}" style="${i === 0 || i === n ? '' : `left:${(p[i][0] / H10_W * 100).toFixed(2)}%`}">${h10Day(h[i].d)}</span>`).join('')}
          <div class="h10-tip" hidden></div>
        </div>
        <div class="h10-s">
          <div><span>${t('h10Total')}*</span><b class="${pctCls(tt)}">${pctTxt(tt)}</b></div>
          <div><span>${t('h10High')}</span><b>${navTxt(Math.max(...last10))}</b></div>
          <div><span>${t('h10Low')}</span><b>${navTxt(Math.min(...last10))}</b></div>
        </div>
      </div>
      <table class="h10-t"><thead><tr><th>${t('h10Date')}</th><th>NAV</th><th>${t('h10Chg')}*</th></tr></thead><tbody>${rows}</tbody></table>
    </div>
    <div class="h10-n">${t('h10Note')}${h10Lseg(f) ? ' ' + t('h10NoteLs') : ''}${etf}</div>`;
}

// Point at a day on the chart or in the table: both show the same day (null = nothing marked)
function h10Mark(i) {
  const box = document.getElementById('h10-c'), f = curId && fundById(curId);
  if (!box || !f || f.hist.length < 2) return;
  const h = f.hist, on = i != null, tip = box.querySelector('.h10-tip'), vl = box.querySelector('.h10-vl'), dot = box.querySelector('.h10-on');
  tip.hidden = vl.hidden = dot.hidden = !on;
  document.querySelectorAll('#fd .h10-t tbody tr').forEach(r => r.classList.toggle('hi', on && +r.dataset.k === i));
  if (!on) return;
  const p = h10Points(h, H10_W, H10_H, 14, 16, 34)[i], g = h10Pct(f, i), w = box.clientWidth, x = p[0] / H10_W * w;
  vl.style.left = dot.style.left = x + 'px';
  dot.style.top = p[1] / H10_H * 100 + '%';
  tip.innerHTML = `${fmtDate(h[i].d)}<br><b>${navTxt(h[i].v)}</b>${g == null ? '' : ` <b class="${pctCls(g)}">${pctTxt(g)}</b>`}`;
  tip.style.left = (x + 12 + tip.offsetWidth > w ? Math.max(0, x - tip.offsetWidth - 12) : x + 12) + 'px';
}
(() => {
  const fd = document.getElementById('fd');
  const move = e => {
    const box = e.target.closest('#h10-c'), row = e.target.closest('.h10-t tbody tr');
    if (box) {
      const f = curId && fundById(curId), b = box.getBoundingClientRect(), n = f ? f.hist.length - 1 : 0;
      if (n > 0) h10Mark(Math.max(0, Math.min(n, Math.round(((e.clientX - b.left) / b.width * H10_W - 14) / (H10_W - 28) * n))));
    } else h10Mark(row ? +row.dataset.k : null);
    const cmp = e.target.closest('#c10');
    if (cmp && C10) {
      const b = cmp.getBoundingClientRect(), n = C10.days.length - 1;
      c10Mark(Math.max(0, Math.min(n, Math.round((e.clientX - b.left) / b.width * n))));
    } else c10Mark(null);
  };
  fd.addEventListener('pointermove', move);
  fd.addEventListener('pointerdown', move);
  fd.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { h10Mark(null); c10Mark(null); } });
  // Fund chip above the compare chart: highlight its line (again = back to all lines)
  fd.addEventListener('click', e => {
    const chip = e.target.closest('[data-c10f]');
    if (!chip) return;
    const id = chip.dataset.c10f, on = !chip.classList.contains('on');
    fd.querySelectorAll('[data-c10f]').forEach(c => c.classList.toggle('on', on && c === chip));
    fd.querySelectorAll('[data-c10l]').forEach(l => { l.style.opacity = !on || l.dataset.c10l === id ? '' : .18; });
  });
})();

// ── Compare view: cumulative % from NAV, every fund starting at 0% on the same day ──
// Only the days that all picked funds have are used, because their latest dates can differ.
let C10 = null;   // what the chart shows now: { days, rows: [{ f, color, v }], lo, hi, step, cut }
function c10Series(list) {
  const ok = list.map((f, i) => ({ f, color: `var(--s${i + 1})` })).filter(r => r.f.hist.length > 1);
  if (ok.length < 2) return null;
  const maps = ok.map(r => new Map(r.f.hist.map(x => [x.d, x.v])));
  const days = ok[0].f.hist.map(x => x.d).filter(d => maps.every(m => m.has(d)));
  if (days.length < 2) return null;
  const rows = ok.map((r, k) => ({ ...r, v: days.map(d => (maps[k].get(d) / maps[k].get(days[0]) - 1) * 100) }));
  const end = days.length - 1, all = rows.flatMap(r => r.v);
  rows.sort((a, b) => b.v[end] - a.v[end]);
  let lo = Math.min(0, ...all), hi = Math.max(0, ...all);
  const raw = Math.max(hi - lo, 0.4) / 4, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(s => s >= raw * 0.999);
  lo = Math.floor(lo / step + 1e-9) * step;
  hi = Math.ceil(hi / step - 1e-9) * step;
  if (hi - lo < step / 2) hi = lo + step;
  return { days, rows, lo, hi, step, cut: new Set(ok.map(r => r.f.hist[r.f.hist.length - 1].d)).size > 1 };
}
const c10X = i => i / (C10.days.length - 1) * 100;
const c10Y = v => (C10.hi - v) / (C10.hi - C10.lo) * 100;
const c10Top = y => `calc((100% - 26px) * ${(y / 100).toFixed(4)})`;   // 26px = room for the dates under the plot

function c10Section(list) {
  C10 = HAS_HIST ? c10Series(list) : null;
  if (!C10) return '';
  const { days, rows, lo, hi, step } = C10, n = days.length - 1;
  const ticks = [];
  for (let v = lo; v <= hi + step / 1000; v += step) ticks.push(Math.abs(v) < step / 1000 ? 0 : v);
  const dec = step >= 1 && step % 1 === 0 ? 0 : step >= 0.1 && Math.abs(step * 10 - Math.round(step * 10)) < 1e-9 ? 1 : 2;
  // Labels at the line ends: keep at least one text line between them
  const ends = rows.map(r => ({ r, y: c10Y(r.v[n]) })), gap = 8;
  for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + gap);
  for (let i = ends.length - 1, max = 100; i >= 0; i--, max -= gap) ends[i].y = Math.min(ends[i].y, max);
  const none = list.filter(f => f.hist.length < 2);
  return `<div class="fd-sec">${t('c10Title')}* <span class="hint">${t('c10Range', { a: h10Day(days[0]), b: h10Day(days[n]), n })}</span></div>
    <div>
      <div class="c10-l">${rows.map(r => `<button type="button" data-c10f="${escAttr(r.f.id)}" style="--c:${r.color}" title="${escAttr(r.f.mutual_fund + ' · ' + t('c10Hint'))}"><i></i><span class="full">${esc(r.f.mutual_fund)}</span><span class="shrt">${esc(r.f.mutual_fund.split('/')[0].trim())}</span><b class="${pctCls(r.v[n])}">${pctTxt(r.v[n])}</b></button>`).join('')}</div>
      <div class="c10" id="c10">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${escAttr(t('c10Title'))}">
          ${ticks.map(v => `<line x1="0" x2="100" y1="${c10Y(v).toFixed(2)}" y2="${c10Y(v).toFixed(2)}" style="stroke:var(${v === 0 ? '--border-strong' : '--border'})" vector-effect="non-scaling-stroke"/>`).join('')}
          ${rows.map(r => `<polyline data-c10l="${escAttr(r.f.id)}" points="${r.v.map((v, i) => `${c10X(i).toFixed(2)},${c10Y(v).toFixed(2)}`).join(' ')}" fill="none" style="stroke:${r.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join('')}
        </svg>
        ${ticks.map(v => `<span class="c10-y" style="top:${c10Top(c10Y(v))}">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(v === 0 ? 0 : dec)}%</span>`).join('')}
        ${[...new Set([0, Math.round(n / 2), n])].map(i => `<span class="c10-x" style="left:${c10X(i).toFixed(2)}%">${h10Day(days[i])}</span>`).join('')}
        ${ends.map(({ r, y }) => `<span class="c10-e" data-c10l="${escAttr(r.f.id)}" style="top:${c10Top(y)};color:${r.color}">${pctTxt(r.v[n])}</span>`).join('')}
        <span class="c10-v" hidden></span>${rows.map(r => `<span class="c10-d" style="background:${r.color}" hidden></span>`).join('')}<span class="c10-t" hidden></span>
      </div>
      <div class="h10-n">${t('c10Note')}${C10.cut ? '<br>' + t('c10Cut') : ''}${none.length ? '<br>' + t('c10Skip', { x: esc(none.map(f => f.mutual_fund).join(', ')) }) : ''}</div>
    </div>`;
}

// Point at a day: the fund chips show that day's numbers, so nothing covers the lines (null = back to the last day)
function c10Mark(i) {
  const box = document.getElementById('c10');
  if (!box || !C10) return;
  const on = i != null, k = on ? i : C10.days.length - 1, x = c10X(k).toFixed(2) + '%';
  const tip = box.querySelector('.c10-t'), line = box.querySelector('.c10-v');
  tip.hidden = line.hidden = !on;
  tip.textContent = h10Day(C10.days[k]);
  tip.style.left = line.style.left = x;
  box.querySelectorAll('.c10-d').forEach((d, j) => { d.hidden = !on; d.style.left = x; d.style.top = c10Top(c10Y(C10.rows[j].v[k])); });
  document.querySelectorAll('#fd .c10-l b').forEach((b, j) => { const v = C10.rows[j].v[k]; b.textContent = pctTxt(v); b.className = pctCls(v); });
}

// ── Save as image / PDF (detail panel and compare view) ──
// The menu is drawn here; the work happens in assets/export.js, fetched on first use.
const ICO_DL = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
function xpMenu() {
  const it = (k, icon, cls) => `<button type="button" class="xp-it" role="menuitem" data-xp="${k}"><svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</svg><span>${esc(t('xp_' + k))}<small>${esc(t('xp_' + k + 'D'))}</small></span></button>`;
  return `<div class="xp-dd"><button type="button" class="xp-btn" aria-haspopup="menu" aria-expanded="false">${ICO_DL}<span>${esc(t('xpSave'))}</span><svg class="ico xp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="xp-menu" role="menu" hidden>
      ${it('png', '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>', 'xp-i-png')}
      ${it('pdf', '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', 'xp-i-pdf')}
      ${it('copy', '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', 'xp-i-copy')}
    </div></div>`;
}
function xpClose() {
  document.querySelectorAll('.xp-menu').forEach(m => { m.hidden = true; });
  document.querySelectorAll('.xp-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
}
let xpLoading = null;
function loadExport() {
  if (window.XP) return Promise.resolve(window.XP);
  if (!xpLoading) xpLoading = new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = 'assets/export.js?v=4.11';
    sc.onload = () => { if (window.XP) res(window.XP); else { xpLoading = null; sc.remove(); rej(new Error('export.js did not start')); } };
    sc.onerror = () => { xpLoading = null; sc.remove(); rej(new Error('assets/export.js not found')); };
    document.head.appendChild(sc);
  });
  return xpLoading;
}
let xpBusy = false;
function runExport(kind, src = 'fd') {   // src: 'fd' (detail / compare), 'diy', 'breadth' or 'peer'
  if (xpBusy) return;
  xpBusy = true;
  const done = () => { xpBusy = false; };
  showToast(t('xpWorking'));
  const job = loadExport().then(xp => xp.make(kind, src));
  if (kind === 'copy') {
    // the clipboard call must start inside the click, so it gets a promise of the image
    if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) { done(); showToast(t('xpNoCopy')); job.catch(() => {}); return; }
    navigator.clipboard.write([new ClipboardItem({ 'image/png': job })])
      .then(() => showToast(t('xpCopied')), err => { console.error('Copy image:', err); showToast(t('xpNoCopy')); }).finally(done);
    return;
  }
  job.then(() => showToast(t('xpSaved')), err => { console.error('Save file:', err); showToast(t('xpFail')); }).finally(done);
}

function renderCompareTable() {
  const list = [...selectedIds].map(fundById).filter(Boolean);
  const head = `<tr><th>${t('thFund')}</th><th class="n">${t('thNav')}</th>${PERIODS.map(p => `<th class="n">${PER_LBL[p]}</th>`).join('')}<th>${t('thMom')}</th></tr>`;
  const rows = list.map(f => `<tr data-pick="${escAttr(f.id)}">
      <td><div class="cmp-code">${radarReady() ? `<span class="cmp-dot" style="--c:var(--s${list.indexOf(f) + 1})"></span>` : ''}${esc(f.mutual_fund)}</div><div class="cmp-name">${esc(f.fund_name)}</div></td>
      <td class="n">${navTxt(f.nav)}</td>
      ${PERIODS.map(p => `<td class="n">${fmtPct(f[p], false)}</td>`).join('')}
      <td>${f.momentum && momKey(f.momentum) !== 'NoData' ? `<span class="mom-badge ${momCls(f.momentum)}">${esc(trMom(f.momentum))}</span>` : '—'}</td>
    </tr>`).join('');
  return `<div class="fd-top"><div class="fd-code" style="font-size:18px">${t('comparing', { n: list.length })}</div>
      <div class="fd-top-r">${xpMenu()}<button type="button" class="fd-close" onclick="closeDetail()" aria-label="${escAttr(t('fdClose'))}">${ICO_X}</button></div></div>
    ${radarCompare(list)}
    ${c10Section(list)}
    <div class="fd-sec">${t('fdReturns')}</div>
    <div class="cmp-wrap" style="margin-top:0"><table class="cmp"><thead>${head}</thead><tbody>${rows}</tbody></table></div>
    <div class="fd-actions"><button type="button" class="fd-btn" onclick="toggleCompareMode()">${t('showAll')}</button></div>
    <div class="fd-warn">${esc(t('invWarn'))}</div>`;
}


// ── Peer scores: used by the radar here and by the Peer Ranking tab (peers.js) ──
// Each score is a percentile inside the fund's group: 100 = best in the group, 0 = lowest, ties share the middle.
// Peers = funds in the same Fund Classification that have all 4 PEER_KEYS numbers. A fund missing any of them
// is never used as a peer; its radar still shows the axes it has, measured against those complete peers.
// Groups with fewer than PEER_MIN complete funds are compared with all complete funds instead (and not ranked).
// Axis order runs clockwise from the top: return/trend on the top half, risk on the bottom half.
const PEER_MIN = 5;
const PEER_KEYS = ['r1y', 'stab', 'mdd', 'sharpe'];   // Peer Ranking score = their average (25 points each)
const RADAR_AXES = ['r1y', 'r3m', 'stab', 'mdd', 'sharpe', 'trend'];
const RADAR_3Y = new Set(['mdd', 'sharpe']); // missing = fund younger than 3 years (or no data)
let RADAR = null, RADAR_SRC = null, PEERS = new Map();
function rdNum(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
// LSEG (Lipper) gives 3Y Alpha and Sharpe from monthly returns, not annualised.
// Annualise them the standard way (as Morningstar shows): Alpha compounded x12, Sharpe x sqrt(12).
function rdAlphaYr(f) { const a = rdNum(f.alpha3y); return a == null ? null : (Math.pow(1 + a / 100, 12) - 1) * 100; }
function rdSharpeYr(f) { const s = rdNum(f.sharpe3y); return s == null ? null : s * Math.sqrt(12); }
// Share of the other peers below v, 0–100 (ties count half). inPool = v itself is one of the values.
function rdPctile(sorted, v, inPool) {
  let lo = 0, hi = sorted.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < v) lo = m + 1; else hi = m; }
  let eq = 0; while (lo + eq < sorted.length && sorted[lo + eq] === v) eq++;
  const others = sorted.length - (inPool ? 1 : 0), ties = eq - (inPool ? 1 : 0);
  return others < 1 ? 50 : ((lo + ties / 2) / others) * 100;
}
// Old data files have none of the radar fields: hide the radar then
function radarReady() {
  return allFunds.some(f => f.vol1y != null || f.mdd3y != null || f.ema200 != null);
}
function buildRadar() {
  RADAR_SRC = allFunds;
  RADAR = new Map();
  PEERS = new Map();
  if (!radarReady()) return;
  // Keys below are fund objects, not ids: two pairs of feeder funds share one master-fund id
  const raw = new Map();
  allFunds.forEach(f => {
    const nav = rdNum(f.nav), e50 = rdNum(f.ema50), e200 = rdNum(f.ema200), ml = rdNum(f.macd_line), ms = rdNum(f.macd_signal), vol = rdNum(f.vol1y);
    raw.set(f, {
      r1y: rdNum(f.pct1y), r3m: rdNum(f.pct3m),
      t50: nav > 0 && e50 > 0 ? nav / e50 - 1 : null,
      t200: nav > 0 && e200 > 0 ? nav / e200 - 1 : null,
      // MACD grows with the price, so use it as % of NAV to compare funds fairly
      tmacd: nav > 0 && ml != null && ms != null ? (ml - ms) / nav : null,
      vol: vol > 0 ? vol : null,
      mdd: rdNum(f.mdd3y),          // e.g. -25.3 (%); closer to 0 = smaller worst fall
      sharpe: rdSharpeYr(f)
    });
  });
  const srcKey = m => m === 'stab' ? 'vol' : m;
  const missing = f => PEER_KEYS.filter(m => raw.get(f)[srcKey(m)] == null);
  const full = new Set(allFunds.filter(f => !missing(f).length));
  const sortedOf = (list, k) => list.map(f => raw.get(f)[k]).filter(v => v != null).sort((a, b) => a - b);
  const every = [...full];
  // Trend = average of three percentiles (vs all complete funds), then ranked vs peers like the other axes
  const tSorted = { t50: sortedOf(every, 't50'), t200: sortedOf(every, 't200'), tmacd: sortedOf(every, 'tmacd') };
  raw.forEach((r, f) => {
    const parts = ['t50', 't200', 'tmacd'].filter(k => r[k] != null).map(k => rdPctile(tSorted[k], r[k], full.has(f)));
    r.trend = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
  });
  const listsOf = list => Object.fromEntries(RADAR_AXES.map(m => [m, sortedOf(list, srcKey(m))]));
  const allLists = listsOf(every);
  const byCls = new Map();
  allFunds.forEach(f => { const k = f.classification || ''; if (!byCls.has(k)) byCls.set(k, []); byCls.get(k).push(f); });
  byCls.forEach((all, cls) => {
    const list = all.filter(f => full.has(f));
    const ranked = !!cls && list.length >= PEER_MIN;
    const lists = ranked ? listsOf(list) : allLists;
    all.forEach(f => {
      const r = raw.get(f), pct = {}, sc = {};
      RADAR_AXES.forEach(m => {
        const v = r[srcKey(m)];
        if (v == null) { pct[m] = sc[m] = null; return; }
        const p = rdPctile(lists[m], v, full.has(f));
        pct[m] = m === 'stab' ? 100 - p : p;     // low volatility = high stability score
        sc[m] = Math.round(pct[m]);
      });
      RADAR.set(f, { sc, pct, raw: r, peers: ranked ? list.length : every.length, byCls: ranked });
    });
    if (!cls) return;
    const rows = list.map(f => ({ f, raw: raw.get(f), pct: RADAR.get(f).pct, score: null, rank: null }));
    if (ranked) {
      rows.forEach(x => { x.score = PEER_KEYS.reduce((a, m) => a + x.pct[m], 0) / PEER_KEYS.length; });
      rows.sort((a, b) => b.score - a.score);
      rows.forEach((x, i) => { x.rank = i && Math.abs(x.score - rows[i - 1].score) < 1e-9 ? rows[i - 1].rank : i + 1; });
    } else rows.sort((a, b) => b.raw.r1y - a.raw.r1y);
    const mid = k => { const s = sortedOf(list, k), h = s.length >> 1; return !s.length ? null : s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
    PEERS.set(cls, { cls, ranked, rows, n: all.length,
      skip: all.filter(f => !full.has(f)).map(f => ({ f, miss: missing(f) })),
      med: Object.fromEntries(PEER_KEYS.map(m => [m, mid(srcKey(m))])) });
  });
}
function radarOf(f) {
  if (RADAR_SRC !== allFunds || !RADAR) buildRadar();
  return RADAR.get(f) || null;
}
// Map: fund classification → { cls, ranked, rows (best first), skip, med, n }
function peerGroups() {
  if (RADAR_SRC !== allFunds || !RADAR) buildRadar();
  return PEERS;
}
function rdAxisNames(short) {
  return RADAR_AXES.map(a => t((short ? 'rs_' : 'rd_') + a));
}
// SVG radar. series = [{ sc, color, id }]. Missing axes sit at the centre with a hollow dot.
function radarSvg(series) {
  const W = 320, H = 268, cx = W / 2, cy = 134, R = 92;
  const ang = i => (-90 + i * 60) * Math.PI / 180;
  const pt = (i, v) => [cx + Math.cos(ang(i)) * R * v / 100, cy + Math.sin(ang(i)) * R * v / 100];
  const xy = ([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`;
  const ring = v => RADAR_AXES.map((_, i) => xy(pt(i, v))).join(' ');
  const names = rdAxisNames(true);
  let g = [25, 50, 75, 100].map(v => `<polygon class="rd-ring${v === 50 ? ' mid' : ''}" points="${ring(v)}"/>`).join('');
  g += RADAR_AXES.map((_, i) => { const [x, y] = pt(i, 100); return `<line class="rd-spoke" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  g += [50, 100].map(v => `<text class="rd-tick" x="${cx + 4}" y="${(cy - R * v / 100 + 11).toFixed(1)}">${v}</text>`).join('');
  g += names.map((n, i) => {
    const [x, y] = pt(i, 116), c = Math.cos(ang(i));
    const anchor = Math.abs(c) < 0.1 ? 'middle' : c > 0 ? 'start' : 'end';
    return `<text class="rd-lbl" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}">${esc(n)}</text>`;
  }).join('');
  const multi = series.length > 1;
  g += series.map(s => {
    const pts = RADAR_AXES.map((a, i) => pt(i, s.sc[a] ?? 0));
    const dots = pts.map((p, i) => {
      const v = s.sc[RADAR_AXES[i]];
      return `<circle class="rd-dot${v == null ? ' nil' : ''}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${multi ? 2.5 : 3.5}"><title>${esc(names[i])}: ${v ?? t('rdNoData')}</title></circle>`;
    }).join('');
    return `<g class="rd-g" data-rd="${escAttr(s.id)}" style="--c:${s.color}"><polygon class="rd-poly${multi ? ' multi' : ''}" points="${pts.map(xy).join(' ')}"/>${dots}</g>`;
  }).join('');
  return `<svg class="rd-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escAttr(t('rdTitle'))}">${g}</svg>`;
}
function rdSigned(v, d, unit) { return `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(d)}${unit || ''}`; }
function rdRawTxt(f, a, r) {
  switch (a) {
    case 'r1y': return pctTxt(f.pct1y);
    case 'r3m': return pctTxt(f.pct3m);
    case 'trend': return r.t200 == null ? '—' : t('rdEma', { v: rdSigned(r.t200 * 100, 1, '%') });
    case 'stab': return r.vol == null ? '—' : t('rdVol', { v: r.vol.toFixed(1) + '%' });
    case 'mdd': return r.mdd == null ? '—' : t('rdMddV', { v: rdSigned(r.mdd, 1, '%') });
    case 'sharpe': return r.sharpe == null ? '—' : r.sharpe.toFixed(2);
  }
  return '';
}
// Generic 3-zone gauge (RSI, Beta). zones = [lowEnd, highEnd] on a 0..max scale
function rdGauge({ title, value, txt, max, lo, hi, labels, state }) {
  const pos = Math.max(0, Math.min(100, value / max * 100));
  const cols = `${lo / max * 100}fr ${(hi - lo) / max * 100}fr ${(max - hi) / max * 100}fr`;
  return `<div class="rsi-g">
    <div class="rsi-h"><b>${title}: ${txt}</b><span>${state}</span></div>
    <div class="rsi-bar" style="grid-template-columns:${cols}"><span class="x"></span><span></span><span class="x"></span><i class="rsi-pin" style="left:${pos.toFixed(1)}%"></i></div>
    <div class="rsi-ax" style="grid-template-columns:${cols}"><span>${labels[0]}</span><span>${labels[1]}</span><span>${labels[2]}</span></div>
  </div>`;
}
function rsiGauge(v) {
  if (v == null) return '';
  return rdGauge({ title: t('rsiTitle'), value: v, txt: v.toFixed(1), max: 100, lo: 30, hi: 70,
    state: t(v < 30 ? 'rsiLow' : v > 70 ? 'rsiHigh' : 'rsiMid'),
    labels: [`${t('rsiLow')} &lt;30`, t('rsiMid'), `&gt;70 ${t('rsiHigh')}`] });
}
function betaGauge(v) {
  if (v == null) return '';
  return rdGauge({ title: t('betaTitle'), value: v, txt: v.toFixed(2), max: 2, lo: 0.8, hi: 1.2,
    state: t(v < 0.8 ? 'betaLow' : v > 1.2 ? 'betaHigh' : 'betaMid'),
    labels: [`${t('betaLow')} &lt;0.8`, t('betaMid'), `&gt;1.2 ${t('betaHigh')}`] });
}
function alphaLine(f) {
  const a = rdAlphaYr(f);
  if (a == null) return '';
  const st = Math.abs(a) < 0.005 ? '' : t(a > 0 ? 'alphaPos' : 'alphaNeg');
  return `<div class="rd-alpha">
    <div class="rsi-h"><b>${t('alphaTitle')}: <span class="${pctCls(a)}">${rdSigned(a, 2, '%')}</span> <small class="rd-yr">${t('perYr')}</small></b><span>${st}</span></div>
    ${f.benchmark ? `<div class="rd-bmk">${t('alphaVs', { b: esc(f.benchmark) })}</div>` : ''}
  </div>`;
}
function radarSection(f) {
  if (!radarReady()) return '';
  const rd = radarOf(f);
  if (!rd) return '';
  const peers = rd.byCls ? t('rdVsCls', { n: rd.peers, c: trCls(f.classification) }) : t('rdVsAll', { n: rd.peers });
  const names = rdAxisNames(false);
  // List in reading order: returns first, then risk
  const order = ['r1y', 'r3m', 'trend', 'stab', 'mdd', 'sharpe'];
  const rows = order.map(a => {
    const v = rd.sc[a], n = names[RADAR_AXES.indexOf(a)];
    return `<div class="rd-row"><span class="rd-row-n" title="${escAttr(n)}">${esc(n)}</span>
      <span class="rd-row-raw">${v == null ? t(RADAR_3Y.has(a) ? 'rdNo3y' : 'rdNoData') : rdRawTxt(f, a, rd.raw)}</span>
      <span class="rd-trk">${v == null ? '' : `<b style="width:${v}%"></b>`}</span>
      <span class="rd-sc">${v ?? '—'}</span></div>`;
  }).join('');
  const mkt = alphaLine(f) + betaGauge(rdNum(f.beta3y));
  return `<div class="fd-sec">${t('rdTitle')} <span class="hint">${esc(peers)}</span></div>
    ${radarSvg([{ sc: rd.sc, color: 'var(--accent)', id: f.id }])}
    <div class="rd-key"><i></i>${t('rdMedian')}</div>
    <div class="rd-rows">${rows}</div>
    <div class="rd-note">${t('rdNote')}</div>
    <div class="fd-sec">${t('mkTitle')} <span class="hint">${t('techOnly')}</span></div>
    ${mkt || `<div class="fd-none">${t('rdNo3y')}</div>`}
    ${rsiGauge(rdNum(f.rsi14))}`;
}
function radarCompare(list) {
  if (!radarReady() || !list.length) return '';
  const series = list.map((f, i) => ({ f, rd: radarOf(f), color: `var(--s${i + 1})`, id: f.id })).filter(s => s.rd);
  const names = rdAxisNames(false);
  const order = ['r1y', 'r3m', 'trend', 'stab', 'mdd', 'sharpe'];
  const head = `<tr><th>${t('rdFactor')}</th>${series.map(s => `<th class="n" title="${escAttr(s.f.mutual_fund)}"><span class="cmp-dot" style="--c:${s.color}"></span>${esc(s.f.mutual_fund.split('/')[0].trim())}</th>`).join('')}</tr>`;
  const best = vals => { const ok = vals.filter(v => v != null); return ok.length && series.length > 1 ? Math.max(...ok) : null; };
  const rows = order.map(a => {
    const vals = series.map(s => s.rd.sc[a]), b = best(vals);
    return `<tr><td>${esc(names[RADAR_AXES.indexOf(a)])}</td>${vals.map(v => `<td class="n"${v != null && v === b ? ' style="color:var(--pos)"' : ''}>${v ?? '—'}</td>`).join('')}</tr>`;
  }).join('');
  // Alpha / Beta: raw values, not scores (Beta is not "better" when higher)
  const alphas = series.map(s => rdAlphaYr(s.f)), ab = best(alphas);
  const raws = `<tr class="sc-raw"><td>${t('alphaTitle')} <small class="rd-yr">${t('perYr')}</small></td>${alphas.map(v => `<td class="n ${v == null ? '' : pctCls(v)}"${v != null && v === ab ? ' style="font-weight:700"' : ''}>${v == null ? '—' : rdSigned(v, 2, '%')}</td>`).join('')}</tr>
    <tr><td>${t('betaTitle')}</td>${series.map(s => { const v = rdNum(s.f.beta3y); return `<td class="n">${v == null ? '—' : v.toFixed(2)}</td>`; }).join('')}</tr>`;
  return `<div class="fd-sec">${t('rdTitle')} <span class="hint">${t('rdScores')}</span></div>
    <div class="rd-legend">${series.map(s => `<button type="button" class="rd-chip" data-rdfocus="${escAttr(s.id)}" style="--c:${s.color}"><i></i><span>${esc(s.f.mutual_fund)}</span></button>`).join('')}</div>
    ${radarSvg(series.map(s => ({ sc: s.rd.sc, color: s.color, id: s.id })))}
    <div class="rd-key"><i></i>${t('rdMedian')}</div>
    <div class="cmp-wrap" style="margin-top:4px"><table class="cmp sc"><thead>${head}</thead><tbody>${rows}${raws}</tbody></table></div>
    <div class="rd-note">${t('rdNote')}</div>`;
}
// Compare legend: tap a fund to highlight its shape, tap again to show all
document.addEventListener('click', e => {
  const chip = e.target.closest('[data-rdfocus]');
  if (!chip) return;
  const box = chip.closest('.fd'), svg = box && box.querySelector('.rd-svg');
  if (!svg) return;
  const id = chip.dataset.rdfocus, on = !chip.classList.contains('on');
  box.querySelectorAll('[data-rdfocus]').forEach(c => c.classList.toggle('on', on && c === chip));
  svg.classList.toggle('focus', on);
  svg.querySelectorAll('.rd-g').forEach(g => g.classList.toggle('on', on && g.dataset.rd === id));
});

function openDetail(id) {
  if (id) curId = id;
  document.querySelectorAll('.fl-row').forEach(r => r.classList.toggle('on', r.dataset.id === curId));
  renderDetail();
  document.getElementById('fd').scrollTop = 0;
  if (isMobileView()) document.body.classList.add('fd-open');
}
function closeDetail() {
  document.body.classList.remove('fd-open');
}

// Jump to one fund from anywhere (summary tiles, Ctrl+K, old featured links)
function selectFund(id) {
  if (currentTab !== 'nav') switchTab('nav');
  if (compareMode && !selectedIds.has(id)) compareMode = false;
  if (!filtered.some(f => f.id === id)) clearFilters();
  curId = id;
  pickedFund = true;
  render();
  const row = document.querySelector(`.fl-row[data-id="${CSS.escape(id)}"]`);
  if (row) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  openDetail(id);
}
let pickedFund = false;
function resetView() {
  pickedFund = false;
  curId = null;
  closeDetail();
  document.getElementById('filter-drawer').classList.remove('open');
  document.getElementById('search').blur();
  clearFilters(); // also re-renders the list and shows the summary tiles again
  document.getElementById('fd').scrollTop = 0;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function focusFund(code) {
  const f = allFunds.find(x => x.mutual_fund === code);
  if (f) selectFund(f.id);
}
