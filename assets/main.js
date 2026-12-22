// GBS Fund Dashboard v4.7 — assets/main.js
// Start-up: wires page events, then loads data and opens the first tab.
// Loaded LAST — it calls functions from every file above.
// Load order (index.html): i18n.js → core.js → overview.js → nav-report.js → holiday.js → main.js. All files share globals (classic scripts).
// Loaded on demand: portfolio.js (DIY tab), breadth.js (Market Breadth tab), peers.js (Peer Ranking tab), export.js (Save menu).

(function setupE() {
  document.getElementById('per-seg').addEventListener('click', e => {
    const b = e.target.closest('button[data-p]');
    if (!b) return;
    listPer = b.dataset.p;
    try { localStorage.setItem('navPer', listPer); } catch {}
    const s = document.getElementById('fl-sort').value;
    if (s === 'high' || s === 'low') sortCol = listPer;
    render();
  });
  document.getElementById('fl-sort').addEventListener('change', e => {
    const v = e.target.value;
    if (v === 'default') { sortCol = null; }
    else if (v === 'high') { sortCol = listPer; sortDir = -1; }
    else if (v === 'low')  { sortCol = listPer; sortDir = 1; }
    else if (v === 'code') { sortCol = 'fund'; sortDir = 1; }
    else if (v === 'mom')  { sortCol = 'momentum'; sortDir = -1; }
    render();
    document.getElementById('fl-list').scrollIntoView({ block: 'nearest' });
  });
  document.getElementById('fl-list').addEventListener('click', e => {
    if (e.target.closest('input')) return;
    const r = e.target.closest('.fl-row');
    if (r) openDetail(r.dataset.id);
  });
  document.getElementById('summary').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]');
    if (b) selectFund(b.dataset.pick);
  });
  document.getElementById('fd').addEventListener('click', e => {
    const c = e.target.closest('[data-cmp]');
    if (c) { const id = c.dataset.cmp; toggleCompare(id, !selectedIds.has(id)); return; }
    const pb = e.target.closest('[data-pf]');
    if (pb) {
      const id = pb.dataset.pf;
      if (pfHas(id)) { switchTab('diy'); return; }
      loadPortfolio().then(pf => { if (pf.add(id)) showToast(t('pfAdded')); renderDetail(); }).catch(() => showToast(t('pfLoadErr')));
      return;
    }
    const k = e.target.closest('[data-cal]');
    if (k) { closeDetail(); switchTab('holiday'); if (FUND_HOLIDAYS[k.dataset.cal]) selectHolFund(k.dataset.cal); return; }
    const p = e.target.closest('tr[data-pick]');
    if (p) { compareMode = false; curId = p.dataset.pick; render(); }
  });
  // Save menus (fund detail, compare view, DIY page): open/close, run, close on outside click
  document.addEventListener('click', e => {
    const xb = e.target.closest('.xp-btn');
    if (xb) {
      const menu = xb.nextElementSibling, open = menu.hidden;
      xpClose();
      menu.hidden = !open; xb.setAttribute('aria-expanded', String(open));
      return;
    }
    const xi = e.target.closest('[data-xp]');
    if (xi) { xpClose(); runExport(xi.dataset.xp, xi.closest('#tab-diy') ? 'diy' : xi.closest('#tab-breadth') ? 'breadth' : xi.closest('#tab-peer') ? 'peer' : 'fd'); return; }
    if (!e.target.closest('.xp-dd')) xpClose();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') xpClose(); });
  const inp = document.getElementById('cmdk-input');
  inp.addEventListener('input', cmdkSearch);
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); cmdkIdx = Math.min(cmdkRes.length - 1, cmdkIdx + 1); drawCmdk(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cmdkIdx = Math.max(0, cmdkIdx - 1); drawCmdk(); }
    else if (e.key === 'Enter') { e.preventDefault(); cmdkPick(cmdkIdx); }
    else if (e.key === 'Escape') { e.preventDefault(); closeCmdk(); }
  });
  document.getElementById('cmdk-list').addEventListener('click', e => {
    const it = e.target.closest('.cmdk-item');
    if (it) cmdkPick(+it.dataset.i);
  });
  document.getElementById('cmdk').addEventListener('click', e => { if (e.target.id === 'cmdk') closeCmdk(); });

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (document.getElementById('cmdk').hidden) openCmdk(); else closeCmdk();
      return;
    }
    if (!document.getElementById('cmdk').hidden) return;
    const el = document.activeElement;
    const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
    if (e.key === 'Escape' && document.body.classList.contains('fd-open')) { closeDetail(); return; }
    // Up / Down arrows move through the fund list (desktop)
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !typing && currentTab === 'nav' && !compareMode && filtered.length && !isMobileView()) {
      e.preventDefault();
      let i = filtered.findIndex(f => f.id === curId);
      i = e.key === 'ArrowDown' ? Math.min(filtered.length - 1, i + 1) : Math.max(0, i - 1);
      openDetail(filtered[i].id);
      const row = document.querySelector(`.fl-row[data-id="${CSS.escape(filtered[i].id)}"]`);
      if (row) row.scrollIntoView({ block: 'nearest' });
    }
  });
})();


applyI18n();
initMarket();
load();
(() => {
  const [h0, q] = location.hash.slice(1).split('?');
  if (h0 === 'diy' && q) window.PF_SHARE = q;
  switchTab(['holiday', 'nav', 'peer', 'diy', 'breadth'].includes(h0) ? h0 : 'overview');
})();

// ── Sticky table header offset (header + tabs + filterbar height can vary by content/font) ──
function updateStickyOffset() {
  const header = document.querySelector('header');
  const tabbar = document.querySelector('.tabbar');
  const filterbar = document.querySelector('.filterbar');
  if (!header || !filterbar) return;
  if (!filterbar.offsetHeight) return; // NAV tab hidden — keep the last good value
  document.documentElement.style.setProperty('--sticky-offset', (header.offsetHeight + (tabbar ? tabbar.offsetHeight : 0) + filterbar.offsetHeight) + 'px');
}
updateStickyOffset();
window.addEventListener('resize', updateStickyOffset);
window.addEventListener('load', updateStickyOffset);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateStickyOffset);

// Re-render only when crossing the mobile/desktop breakpoint, so whichever view
// (table vs cards) just became visible gets populated instead of staying stale.
let lastIsMobileView = isMobileView();
window.addEventListener('resize', debounce(() => {
  const nowMobile = isMobileView();
  if (nowMobile !== lastIsMobileView) { lastIsMobileView = nowMobile; render(); }
}, 150));
