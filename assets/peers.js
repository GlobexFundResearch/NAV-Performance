/* ============================================================
   GBS Fund Dashboard v4.11 — assets/peers.js
   Peer Ranking tab: ranks the funds inside one Fund Classification.
   Loaded on demand the first time the tab opens (loadPeers() in core.js), like breadth.js.
   Score (0–100) = average of 4 percentiles inside the group, 25 points each:
     Return 1Y · Volatility 1Y (low is good) · Max Drawdown 3Y · Sharpe 3Y
   Funds missing any of the 4 numbers are left out completely.
   The scoring itself is peerGroups() in nav-report.js, shared with the radar, so both always match.
   Relies on globals: allFunds, peerGroups(), PEER_KEYS, PEER_MIN, rdSigned(), t(), trCls(), esc(), escAttr(),
   fmtMom(), xpMenu(), selectFund(), switchTab(), loadPortfolio(), pfHas(), showToast().
   ============================================================ */
(function () {
  const CSS = `
.pr-page { padding: 14px 20px 0; max-width: 1280px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
.pr-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.pr-head h2 { font-size: 18px; font-weight: 600; line-height: 1.3; }
.pr-sub { font-size: 12.5px; color: var(--text-2); margin-top: 2px; }
.pr-bar { display: flex; align-items: center; gap: 8px 14px; flex-wrap: wrap; }
.pr-bar label { font-size: 12.5px; color: var(--text-2); }
.pr-sel { font: inherit; font-size: 13.5px; height: 36px; padding: 0 10px; border-radius: 8px; border: 1px solid var(--border-strong); background: var(--surface); color: var(--text); max-width: 100%; }
#pr-grp { font-weight: 500; }
.pr-cnt { font-size: 12.5px; color: var(--text-2); }
.pr-fsum { display: none; font-size: 13px; }
.pr-fsum b { font-weight: 600; }

/* top 3 */
.pr-top { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.pr-t { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px; display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: auto auto 1fr auto; gap: 2px 12px; }
.pr-t.first { border-color: var(--accent); }
.pr-t-r { font-size: 12px; color: var(--text-2); }
.pr-t-c { font-size: 14.5px; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; }
.pr-t-m { font-size: 12px; color: var(--muted); line-height: 1.4; }
.pr-t-s { grid-column: 2; grid-row: 1 / span 3; text-align: right; }
.pr-t-s b { display: block; font-size: 32px; font-weight: 500; line-height: 1.1; font-family: var(--mono); }
.pr-t-s span { font-size: 11px; color: var(--muted); }
.pr-tr { font-size: 12.5px; color: var(--text-2); display: grid; gap: 3px; }
.pr-t .pr-tr { grid-column: 1 / -1; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border); }

/* table */
.pr-box { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
.pr-scroll { overflow-x: auto; }
.pr-tb { min-width: 1000px; }
.pr-tb thead { position: static; }
.pr-tb .c-rk { width: 64px; } .pr-tb .c-sc { width: 156px; } .pr-tb .c-dm { width: 136px; } .pr-tb .c-mo { width: 158px; }
.pr-tb thead th, .pr-tb thead th:first-child { font-size: 12px; font-weight: 500; color: var(--text-2); text-align: left; text-transform: none; letter-spacing: 0; padding: 9px 12px; background: var(--surface-2); vertical-align: bottom; line-height: 1.3; white-space: normal; }
.pr-tb th button { border: 0; background: none; padding: 0; font: inherit; color: inherit; cursor: pointer; text-align: left; }
.pr-tb th button:hover { color: var(--text); }
.pr-tb thead th.on { color: var(--accent-fg); }
.pr-tb th small { display: block; font-size: 11px; font-weight: 400; color: var(--muted); }
.pr-tb td { padding: 9px 12px; font-size: 13px; }
.pr-tb tr.f { cursor: pointer; }
.pr-tb tr.med td { background: var(--surface-2); font-size: 12px; color: var(--text-2); padding: 7px 12px; }
.pr-tb tr.ex td { background: var(--surface-2); padding: 14px 16px; }
.pr-m { font-family: var(--mono); font-variant-numeric: tabular-nums; }
.pr-rk { font-family: var(--mono); font-size: 14px; color: var(--text-2); }
.pr-tb td.pr-rk { text-align: center; }
.pr-rk.top { color: var(--accent-fg); font-weight: 500; }
.pr-nm { display: block; border: 0; background: none; padding: 0; font: inherit; font-weight: 500; color: inherit; text-align: left; line-height: 1.35; overflow-wrap: anywhere; cursor: pointer; }
.pr-nm-s { font-size: 11.5px; color: var(--muted); line-height: 1.35; }
.pr-sc b { font-family: var(--mono); font-size: 17px; font-weight: 500; }
.pr-q { font-size: 11px; color: var(--text-2); margin-left: 6px; }
.pr-b { height: 5px; border-radius: 3px; background: var(--surface-2); margin-top: 4px; overflow: hidden; }
.pr-b i { display: block; height: 100%; border-radius: 3px; background: var(--border-strong); }
.pr-b.tot i, .pr-d.best .pr-b i { background: var(--accent); }
.pr-d .v { font-family: var(--mono); font-size: 13px; }
.pr-d .p { font-size: 11px; color: var(--muted); font-family: var(--mono); float: right; line-height: 1.7; }
.pr-d.best .v { font-weight: 500; color: var(--accent-fg); }

/* opened fund */
.pr-ex { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px 24px; align-items: center; }
.pr-ex-s { font-size: 13px; line-height: 1.7; }
.pr-ex-s .pr-m { font-weight: 500; }
.pr-ex-s .dim { color: var(--muted); }
.pr-ex-b { display: flex; gap: 8px; flex-wrap: wrap; }
.pr-btn { height: 34px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--border-strong); background: var(--surface); color: var(--text); font-size: 12.5px; font-weight: 500; cursor: pointer; }
.pr-btn:hover { background: var(--hover); }

.pr-info { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 12px 16px; font-size: 13px; }
.pr-info summary { cursor: pointer; font-weight: 500; }
.pr-skip { margin-top: 8px; display: grid; }
.pr-skip > div { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 16px; padding: 8px 0; border-top: 1px solid var(--border); font-size: 12.5px; }
.pr-skip span { overflow-wrap: anywhere; }
.pr-skip .why { color: var(--muted); font-size: 12px; text-align: right; }
.pr-how { margin: 8px 0 0 18px; display: grid; gap: 5px; font-size: 12.5px; line-height: 1.55; color: var(--text-2); }

/* phone: one card per fund instead of the wide table */
.pr-cards, .pr-msort { display: none; }
@media (max-width: 760px) {
  .pr-page { padding: 12px 12px 0; }
  .pr-head h2 { font-size: 16px; }
  #pr-grp { width: 100%; }
  .pr-top, .pr-box { display: none; }
  .pr-msort { display: flex; align-items: center; gap: 8px; width: 100%; }
  .pr-msort label { white-space: nowrap; }
  .pr-msort .pr-sel { flex: 1; min-width: 0; }
  .pr-cards { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .pr-cd { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px; cursor: pointer; }
  .pr-cd-h { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 8px; align-items: start; }
  .pr-cd-h .pr-rk { line-height: 1.5; }
  .pr-cd-h .big { font-family: var(--mono); font-size: 22px; font-weight: 500; line-height: 1.1; }
  .pr-cd-h .pr-q { display: block; margin: 0; }
  .pr-cd-g { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 16px; margin-top: 10px; }
  .pr-cd-g .l { font-size: 11px; color: var(--muted); }
  .pr-cd .pr-ex { grid-template-columns: minmax(0, 1fr); margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border); }
  .pr-skip > div { grid-template-columns: minmax(0, 1fr); }
  .pr-skip .why { text-align: left; }
}
`;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  // ── state (kept while moving between tabs) ──
  let cur = 'Healthcare and Biotech', sort = 'score', open = null, shown = [];

  // ── values: a peer row holds raw numbers (x.raw), percentiles (x.pct), score and rank ──
  const rawOf = (x, k) => k === 'stab' ? x.raw.vol : x.raw[k];
  const txt = (k, v) => v == null ? '—' : k === 'stab' ? v.toFixed(1) + '%' : k === 'sharpe' ? (v < 0 ? '−' : '') + Math.abs(v).toFixed(2) : rdSigned(v, 1, '%');
  const tier = (x, n) => { const q = (x.rank - .5) / n; return t(q <= .25 ? 'prQ1' : q <= .5 ? 'prQ2' : q <= .75 ? 'prQ3' : 'prQ4'); };
  const tags = f => (f.category === 'ETF' ? `<span class="type-tag type-etf">${esc(t('typeETF'))}</span> ` : '')
    + (f.monthly ? `<span class="hl-badge mon-badge">${esc(t('hlMon'))}</span>` : '') + (f.recommend ? `<span class="hl-badge rec-badge">${esc(t('hlRec'))}</span>` : '');
  function traits(x) {
    const g = PEER_KEYS.filter(k => x.pct[k] >= 75).map(k => t('prG_' + k)), b = PEER_KEYS.filter(k => x.pct[k] <= 25).map(k => t('prB_' + k));
    return `<div class="pr-tr"><div>${esc(g.length ? `${t('prGood')}: ${g.join(', ')}` : t('prEven'))}</div>${b.length ? `<div>${esc(`${t('prBad')}: ${b.join(', ')}`)}</div>` : ''}</div>`;
  }
  // One of the 4 areas: real number, its 0–100 score and a bar. Top 3 of the group are highlighted.
  function dim(x, k, top) {
    const s = x.rank ? `<span class="p">${Math.round(x.pct[k])}</span>` : '';
    return { cls: `pr-d${x.rank && x.pct[k] >= top[k] ? ' best' : ''}`,
      html: `${s}<span class="v">${txt(k, rawOf(x, k))}</span>${x.rank ? `<div class="pr-b"><i style="width:${x.pct[k].toFixed(1)}%"></i></div>` : ''}` };
  }
  function opened(x) {
    const sum = x.rank ? `<div class="pr-ex-s">${esc(t('prScore'))} <span class="pr-m">${x.score.toFixed(1)}</span> = ${PEER_KEYS.map(k => `${esc(t('prD_' + k))} <span class="pr-m">${(x.pct[k] / 4).toFixed(1)}</span>`).join(' + ')} <span class="dim">(${esc(t('prEach'))})</span>${traits(x)}</div>` : '<div></div>';
    return `<div class="pr-ex">${sum}<div class="pr-ex-b"><button type="button" class="pr-btn" data-pr="nav">${esc(t('prOpenNav'))}</button>
      <button type="button" class="pr-btn" data-pr="diy">${esc(pfHas(x.f.id) ? t('pfInBtn') : t('pfAddBtn'))}</button></div></div>`;
  }

  // ── page ──
  function render() {
    const root = document.getElementById('tab-peer');
    if (!root) return;
    if (!allFunds.length) { root.innerHTML = `<div class="state-msg"><div class="spinner"></div><div>${esc(t('loading'))}</div></div>`; return; }
    const all = [...peerGroups().values()].sort((a, b) => b.n - a.n || trCls(a.cls).localeCompare(trCls(b.cls)));
    if (!all.length) { root.innerHTML = `<div class="ov-empty">${esc(t('prNone'))}</div>`; return; }
    const G = all.find(g => g.cls === cur) || all[0];
    cur = G.cls;
    if (!G.ranked) sort = 'score';
    const n = G.rows.length, date = (document.getElementById('upd-date') || {}).textContent || '';
    const top = {};
    PEER_KEYS.forEach(k => { top[k] = G.rows.map(x => x.pct[k]).sort((a, b) => b - a)[Math.min(2, n - 1)]; });
    shown = G.ranked && sort !== 'score' ? [...G.rows].sort((a, b) => b.pct[sort] - a.pct[sort] || a.rank - b.rank) : G.rows;

    const opt = g => `<option value="${escAttr(g.cls)}"${g.cls === cur ? ' selected' : ''}>${esc(trCls(g.cls))} (${g.n})</option>`;
    const th = (k, name, hint) => G.ranked
      ? `<th class="${sort === k ? 'on' : ''}"><button type="button" data-sort="${k}">${esc(name)}${sort === k ? ' ↓' : ''}</button><small>${esc(hint)}</small></th>` : `<th>${esc(name)}</th>`;
    const cnt = [t(G.ranked ? 'prCnt' : 'prCntSmall', { n }), G.skip.length ? t('prCntSkip', { n: G.skip.length }) : ''].filter(Boolean).join(' · ');
    const nm = x => `<button type="button" class="pr-nm" aria-expanded="${open === x.f}">${esc(x.f.mutual_fund)}</button><div class="pr-nm-s">${esc(x.f.fund_name)}</div>${tags(x.f)}`;

    root.innerHTML = `<div class="pr-page">
      <div class="pr-head"><div><h2>${esc(t('prTitle'))}</h2><div class="pr-sub">${esc(t('prSub', { d: date }))}</div></div>${n ? xpMenu() : ''}</div>
      <div class="pr-bar">
        <label for="pr-grp">${esc(t('prGroup'))}</label>
        <select id="pr-grp" class="pr-sel"><optgroup label="${escAttr(t('prOptRank'))}">${all.filter(g => g.ranked).map(opt).join('')}</optgroup><optgroup label="${escAttr(t('prOptSmall'))}">${all.filter(g => !g.ranked).map(opt).join('')}</optgroup></select>
        <span class="pr-cnt">${esc(cnt)}</span>
        ${G.ranked ? `<div class="pr-msort"><label for="pr-sort">${esc(t('prSort'))}</label><select id="pr-sort" class="pr-sel"><option value="score">${esc(t('prScore'))}</option>${PEER_KEYS.map(k => `<option value="${k}"${sort === k ? ' selected' : ''}>${esc(t('prD_' + k))}</option>`).join('')}</select></div>` : ''}
      </div>
      <div class="pr-fsum"><b>${esc(trCls(cur))}</b> · ${esc(cnt)}${G.ranked ? ` · ${esc(t('prSort'))} ${esc(sort === 'score' ? t('prScore') : t('prD_' + sort))}` : ''}</div>
      ${G.ranked ? `<div class="pr-top">${G.rows.slice(0, 3).map((x, i) => `<div class="pr-t${i ? '' : ' first'}">
          <div class="pr-t-r">${esc(t('prRankOf', { r: x.rank, n }))}</div><div class="pr-t-c">${esc(x.f.mutual_fund)}</div><div class="pr-t-m">${esc(x.f.fund_name)}</div>
          <div class="pr-t-s"><b>${Math.round(x.score)}</b><span>${esc(t('prOutOf'))}</span></div>${traits(x)}</div>`).join('')}</div>`
      : `<div class="pr-info">${esc(n ? t('prSmall', { n: PEER_MIN }) : t('prNone'))}</div>`}
      ${n ? `<div class="pr-box"><div class="pr-scroll"><table class="pr-tb">
        <colgroup>${G.ranked ? '<col class="c-rk">' : ''}<col>${G.ranked ? '<col class="c-sc">' : ''}${PEER_KEYS.map(() => '<col class="c-dm">').join('')}<col class="c-mo"></colgroup>
        <thead><tr>${G.ranked ? `<th>${esc(t('prRank'))}</th>` : ''}<th>${esc(t('prFund'))}</th>${G.ranked ? th('score', t('prScore'), t('prOutOf')) : ''}${PEER_KEYS.map(k => th(k, t('prD_' + k), t('prH_' + k))).join('')}<th>Momentum<small>${esc(t('prMomNote'))}</small></th></tr></thead>
        <tbody>${G.ranked ? `<tr class="med"><td></td><td>${esc(t('prMedian'))}</td><td></td>${PEER_KEYS.map(k => `<td class="pr-m">${txt(k, G.med[k])}</td>`).join('')}<td></td></tr>` : ''}
        ${shown.map((x, i) => `<tr class="f" data-i="${i}">${G.ranked ? `<td class="pr-rk${x.rank <= 3 ? ' top' : ''}">${x.rank}</td>` : ''}<td>${nm(x)}</td>
          ${G.ranked ? `<td class="pr-sc"><b>${Math.round(x.score)}</b><span class="pr-q">${esc(tier(x, n))}</span><div class="pr-b tot"><i style="width:${x.score.toFixed(1)}%"></i></div></td>` : ''}
          ${PEER_KEYS.map(k => { const d = dim(x, k, top); return `<td class="${d.cls}">${d.html}</td>`; }).join('')}<td>${fmtMom(x.f.momentum)}</td></tr>
          ${open === x.f ? `<tr class="ex" data-i="${i}"><td colspan="${G.ranked ? 8 : 6}">${opened(x)}</td></tr>` : ''}`).join('')}</tbody></table></div></div>
      <div class="pr-cards">${shown.map((x, i) => `<div class="pr-cd" data-i="${i}"><div class="pr-cd-h"><span class="pr-rk${x.rank && x.rank <= 3 ? ' top' : ''}">${x.rank || ''}</span><div>${nm(x)}</div>
          ${G.ranked ? `<div style="text-align:right"><span class="big">${Math.round(x.score)}</span><span class="pr-q">${esc(tier(x, n))}</span></div>` : ''}</div>
          <div class="pr-cd-g">${PEER_KEYS.map(k => { const d = dim(x, k, top); return `<div class="${d.cls}"><div class="l">${esc(t('prD_' + k))}</div>${d.html}</div>`; }).join('')}</div>${open === x.f ? opened(x) : ''}</div>`).join('')}</div>` : ''}
      ${G.skip.length ? `<details class="pr-info pr-skp"><summary>${esc(t('prSkip', { n: G.skip.length }))}</summary><div class="pr-skip">${G.skip.map(s => `<div><span>${esc(s.f.mutual_fund)}</span><span class="why">${esc(`${t('prMiss')} ${s.miss.map(k => t('prD_' + k)).join(', ')}`)}</span></div>`).join('')}</div></details>` : ''}
      <details class="pr-info"><summary>${esc(t('prHowT'))}</summary><ul class="pr-how">${t('prHow', { n: PEER_MIN }).split('|').map(l => `<li>${esc(l)}</li>`).join('')}</ul></details>
    </div>`;
  }

  // ── events (one delegated listener for the whole tab) ──
  const root = document.getElementById('tab-peer');
  root.addEventListener('change', e => {
    if (e.target.id === 'pr-grp') { cur = e.target.value; sort = 'score'; open = null; render(); document.getElementById('pr-grp').focus(); }
    else if (e.target.id === 'pr-sort') { sort = e.target.value; render(); }
  });
  root.addEventListener('click', e => {
    const s = e.target.closest('[data-sort]');
    if (s) { sort = s.dataset.sort; render(); return; }
    if (e.target.closest('.mom-badge')) return;            // shows the momentum tip instead
    const row = e.target.closest('[data-i]');
    if (!row) return;
    const f = shown[+row.dataset.i].f, act = e.target.closest('[data-pr]');
    if (act && act.dataset.pr === 'nav') { selectFund(f.id); return; }
    if (act) {
      if (pfHas(f.id)) { switchTab('diy'); return; }
      loadPortfolio().then(pf => { if (pf.add(f.id)) showToast(t('pfAdded')); render(); }).catch(() => showToast(t('pfLoadErr')));
      return;
    }
    if (e.target.closest('.pr-ex')) return;
    open = open === f ? null : f;
    render();
  });

  window.PR = { render };
})();
