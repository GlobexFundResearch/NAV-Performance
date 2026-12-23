/* ============================================================
   GBS Fund Dashboard v4.7 — assets/breadth.js
   Market Breadth tab: how many funds are healthy right now.
   Loaded on demand the first time the tab opens (loadBreadth() in core.js), like portfolio.js.
   Uses only nav_data.json fields that already exist:
     trend     nav, ema50, ema200        momentum  macd_line, macd_signal, rsi14
     returns   pct1d / pct1w / pct1m / pct3m / pct1y
   Sections: filters + Save · strength score + 4 gauges · up/down by period ·
             EMA200 distance · RSI distribution · breadth by fund group.
   Almost everything is clickable and opens a fund list (drawer) that can be copied,
   downloaded as CSV, opened in NAV Report or added to the DIY portfolio.
   Relies on globals: allFunds, LANG, t(), esc(), escAttr(), trCls(), trType(), trStyle(),
   showToast(), switchTab(), loadPortfolio(), setNavList(), xpMenu(), DATA_GEN, dtf().
   ============================================================ */
(function () {
  const CSS = `
.br-page { padding: 14px 20px 0; max-width: 1280px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
.br-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px 18px; min-width: 0; }
.br-h { display: flex; align-items: baseline; justify-content: space-between; gap: 6px 12px; flex-wrap: wrap; margin-bottom: 12px; }
.br-t { font-size: 15px; font-weight: 600; }
.br-s { font-size: 12px; color: var(--muted); }
.br-mono { font-family: var(--mono); font-variant-numeric: tabular-nums; }
.br-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }

/* head + filters */
.br-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.br-head h2 { font-size: 18px; font-weight: 600; line-height: 1.3; }
.br-fbar { display: flex; gap: 8px 12px; flex-wrap: wrap; align-items: center; margin-top: 12px; }
.br-seg { display: inline-flex; padding: 2px; gap: 2px; background: var(--surface-2); border-radius: 8px; }
.br-seg button { border: 0; background: none; padding: 5px 11px; border-radius: 6px; font-size: 12.5px; color: var(--text-2); cursor: pointer; white-space: nowrap; }
.br-seg button.on { background: var(--surface); color: var(--text); box-shadow: 0 1px 2px rgba(16,24,40,.1); }
.br-sel { font: inherit; font-size: 12.5px; height: 32px; padding: 0 8px; border-radius: 8px; border: 1px solid var(--border); background: var(--surface); color: var(--text); max-width: 240px; }
.br-chk { display: inline-flex; gap: 6px; align-items: center; font-size: 12.5px; color: var(--text-2); cursor: pointer; }
.br-chk input { accent-color: var(--accent); width: 15px; height: 15px; }
.br-fsum { display: none; font-size: 12px; color: var(--text-2); margin-top: 8px; }

/* score + gauges */
.br-top { display: grid; grid-template-columns: 290px minmax(0, 1fr); gap: 18px; }
.br-score { display: grid; justify-items: center; text-align: center; align-content: start; }
.br-score svg { width: 240px; height: 128px; }
.br-big { font-size: 40px; font-weight: 600; font-family: var(--mono); line-height: 1; margin-top: 4px; }
.br-zn { font-size: 14px; font-weight: 600; margin-top: 6px; }
.br-zn.pos { color: var(--pos); } .br-zn.neg { color: var(--neg); }
.br-ex { font-size: 11.5px; color: var(--muted); margin-top: 8px; line-height: 1.5; }
.br-g4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.br-gc { border: 1px solid var(--border); border-radius: 12px; padding: 10px 12px; display: grid; justify-items: center; text-align: center; cursor: pointer; background: var(--surface); color: inherit; font: inherit; transition: border-color .15s, background .15s; }
.br-gc:hover { border-color: var(--accent); background: var(--hover); }
.br-gc h4 { font-size: 12.5px; font-weight: 500; color: var(--text-2); justify-self: start; text-align: left; min-height: 34px; }
.br-gc svg { width: 130px; height: 76px; }
.br-gc .v { font-size: 22px; font-weight: 600; font-family: var(--mono); line-height: 1.15; }
.br-gc .s { font-size: 11px; color: var(--muted); }
.br-arc { fill: none; stroke-width: 11; }
.br-arc-big { fill: none; stroke-width: 18; }
.br-ndl { stroke: var(--text); stroke-linecap: round; }
.br-ndl-c { fill: var(--text); }
.br-tick { font: 10px var(--mono); fill: var(--muted); }

/* up / down */
.br-ad { display: grid; gap: 8px; }
.br-adr { display: grid; grid-template-columns: 30px minmax(0, 1fr) 50px; gap: 8px; align-items: center; font-size: 12px; }
.br-adr .p { font-family: var(--mono); color: var(--text-2); }
.br-adb { display: flex; height: 26px; border-radius: 6px; overflow: hidden; background: var(--surface-2); }
.br-adb button { border: 0; color: #fff; font-size: 11.5px; font-family: var(--mono); cursor: pointer; display: flex; align-items: center; padding: 0 8px; min-width: 0; overflow: hidden; white-space: nowrap; }
.br-adb .up { background: rgba(var(--pos-rgb), .85); justify-content: flex-start; }
.br-adb .dn { background: rgba(var(--neg-rgb), .85); justify-content: flex-end; }
.br-adb button:hover { filter: brightness(1.1); }
.br-net { font-family: var(--mono); font-size: 12px; text-align: right; }
.br-net.pos { color: var(--pos); } .br-net.neg { color: var(--neg); }
.br-adn { font-size: 11px; color: var(--muted); text-align: right; }
.br-read { font-size: 12.5px; color: var(--text-2); margin-top: 10px; padding: 9px 11px; border-radius: 8px; background: var(--surface-2); line-height: 1.55; }
.br-read b { color: var(--text); font-weight: 600; }

/* histograms */
.br-hist { width: 100%; height: auto; display: block; }
.br-hist text { font-size: 10.5px; fill: var(--muted); font-family: var(--mono); }
.br-hist .lb { font-family: 'Prompt', sans-serif; font-size: 11px; }
.br-hist .bar { cursor: pointer; }
.br-hist .bar:hover { opacity: .72; }

/* group table */
.br-tbw { max-height: 460px; overflow: auto; border: 1px solid var(--border); border-radius: 10px; }
table.br-tb { min-width: 720px; table-layout: auto; font-size: 12.5px; }
.br-tb thead { position: static; z-index: auto; }
.br-tb thead th { position: sticky; top: 0; z-index: 2; text-align: center; cursor: pointer; padding: 9px 6px; }
.br-tb thead th.on { color: var(--accent-fg); }
.br-tb th:first-child, .br-tb td:first-child { position: sticky; left: 0; z-index: 1; background: var(--surface); text-align: left; padding-left: 12px; }
.br-tb thead th:first-child { z-index: 3; min-width: 190px; }
.br-tb td { padding: 0; text-align: center; }
.br-tb td.nm { padding: 7px 8px 7px 12px; white-space: nowrap; max-width: 260px; overflow: hidden; text-overflow: ellipsis; }
.br-tb td.n { color: var(--muted); font-family: var(--mono); font-size: 12px; }
.br-tb .c { display: block; padding: 8px 4px; font-family: var(--mono); font-size: 12px; color: var(--text); }
.br-tb tbody tr { cursor: pointer; }
.br-tb tbody tr:hover td.nm { color: var(--accent-fg); }
.br-sh, .br-nn { display: none; }   /* phone-only: short headings, fund count under the group name */
.br-note { font-size: 11.5px; color: var(--muted); line-height: 1.55; }

/* fund list drawer */
.br-dbg { position: fixed; inset: 0; background: rgba(11,15,23,.35); z-index: 300; opacity: 0; pointer-events: none; transition: opacity .2s; }
.br-dr { position: fixed; top: 0; right: 0; bottom: 0; width: min(540px, 100vw); z-index: 301; background: var(--surface); border-left: 1px solid var(--border);
  box-shadow: var(--shadow-pop); transform: translateX(100%); transition: transform .22s; display: grid; grid-template-rows: auto auto minmax(0, 1fr); grid-template-columns: minmax(0, 1fr); visibility: hidden; }
.br-dr.open { transform: none; visibility: visible; } .br-dbg.open { opacity: 1; pointer-events: auto; }
.br-drh { padding: 14px 16px 10px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; gap: 10px; align-items: flex-start; }
.br-drh .t { font-size: 15px; font-weight: 600; }
.br-drh .s { font-size: 12px; color: var(--muted); margin-top: 2px; }
.br-x { border: 0; background: var(--surface-2); width: 32px; height: 32px; border-radius: 8px; cursor: pointer; color: var(--text-2); display: grid; place-items: center; flex-shrink: 0; }
.br-act { display: flex; gap: 6px; flex-wrap: wrap; padding: 10px 16px; border-bottom: 1px solid var(--border); }
.br-btn { display: inline-flex; align-items: center; gap: 6px; height: 32px; border: 1px solid var(--border-strong); background: var(--surface); color: var(--text); padding: 0 11px; border-radius: 8px; font-size: 12.5px; font-weight: 500; cursor: pointer; white-space: nowrap; }
.br-btn:hover { background: var(--hover); }
.br-btn.pri { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
.br-btn .ico { width: 15px; height: 15px; }
.br-dl { overflow: auto; }
.br-dl table { min-width: 0; table-layout: fixed; font-size: 12.5px; }
.br-dl thead { position: sticky; top: 0; z-index: 2; }
.br-dl thead th { text-align: right; padding: 8px; }
.br-dl thead th:first-child, .br-dl td:first-child { text-align: left; padding-left: 16px; }
.br-dl th.w { width: 70px; } .br-dl th.r { width: 50px; } .br-dl th.e { width: 84px; padding-right: 16px; }
.br-dl td { padding: 7px 8px; text-align: right; font-family: var(--mono); font-size: 12px; }
.br-dl td:last-child { padding-right: 16px; }
.br-dl td:first-child { font-family: inherit; }
.br-dl td:first-child b { font-family: var(--mono); font-weight: 600; font-size: 12px; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.br-dl td:first-child small { color: var(--muted); font-size: 11px; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.br-dl tbody tr { cursor: pointer; }
.br-dl .pos { color: var(--pos); } .br-dl .neg { color: var(--neg); }
.br-hl-r { color: var(--accent); } .br-hl-m { color: var(--mom-rising); }
body.br-dr-open { overflow: hidden; }

@media (max-width: 960px) { .br-top { grid-template-columns: 1fr; } .br-g4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } .br-row { grid-template-columns: 1fr; } }
@media (max-width: 720px) {
  .br-page { padding: 12px 12px 0; }
  .br-card { padding: 14px; }
  .br-head h2 { font-size: 16px; }
  .br-sel { max-width: 100%; flex: 1 1 100%; }
  .br-gc svg { width: 112px; height: 66px; }
  /* Group table: every column fits the screen, no sideways scrolling. Scoped to #tab-breadth so
     saved images/PDFs (built outside the tab) keep the full desktop table even from a phone. */
  #tab-breadth .br-tbw { margin: 0 -14px; border-left: 0; border-right: 0; border-radius: 0; overflow-x: hidden; }
  #tab-breadth .br-tb { min-width: 0; table-layout: fixed; }
  #tab-breadth .br-tb th:nth-child(2), #tab-breadth .br-tb td.n { display: none; }
  #tab-breadth .br-tb thead th { width: 37px; padding: 7px 1px; font-size: 10.5px; line-height: 1.25; white-space: normal; letter-spacing: 0; vertical-align: bottom; }
  #tab-breadth .br-tb thead th:first-child { width: auto; min-width: 0; padding-left: 14px; font-size: 11.5px; }
  #tab-breadth .br-tb td.nm { white-space: normal; max-width: none; padding: 6px 6px 6px 14px; font-size: 12px; line-height: 1.3; overflow-wrap: break-word; }
  #tab-breadth .br-tb .c { padding: 8px 0; font-size: 11px; }
  #tab-breadth .br-lg { display: none; } #tab-breadth .br-sh { display: inline; }
  #tab-breadth .br-nn { display: block; font-size: 10.5px; color: var(--muted); }
}
@media (max-width: 350px) { #tab-breadth .br-tb thead th { width: 34px; } #tab-breadth .br-tb td.nm { padding: 6px 3px 6px 10px; font-size: 11px; } }
`;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  // ── state ──
  const F = { cat: '', sty: '', grp: '', hl: false };
  let tbSort = 'score', tbDir = -1;
  let cur = { key: '', title: '', list: [] };

  const pool = () => allFunds.filter(f => (!F.cat || f.category === F.cat) && (!F.sty || f.style === F.sty) &&
    (!F.grp || f.classification === F.grp) && (!F.hl || f.recommend || f.monthly));
  const d200 = f => (f.nav && f.ema200 ? (f.nav / f.ema200 - 1) * 100 : null);

  // ── the four main gauges ──
  const M = [
    { id: 'e50', ok: f => f.ema50 != null && f.nav != null, hit: f => f.nav > f.ema50 },
    { id: 'e200', ok: f => f.ema200 != null && f.nav != null, hit: f => f.nav > f.ema200 },
    { id: 'macd', ok: f => f.macd_line != null && f.macd_signal != null, hit: f => f.macd_line > f.macd_signal },
    { id: 'm1', ok: f => f.pct1m != null, hit: f => f.pct1m > 0 },
  ];
  const rate = (P, m) => { const b = P.filter(m.ok); return b.length ? b.filter(m.hit).length / b.length * 100 : null; };
  const scoreOf = P => { const r = M.map(m => rate(P, m)).filter(v => v != null); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null; };
  const ZONES = [[20, 'brZ1', 'neg'], [40, 'brZ2', 'neg'], [60, 'brZ3', ''], [80, 'brZ4', 'pos'], [101, 'brZ5', 'pos']];
  const zoneOf = v => ZONES.find(z => v < z[0]);

  // ── small drawing helpers (colours via CSS variables so light/dark switch live) ──
  const P2 = (cx, cy, r, v) => { const a = Math.PI * (1 - v / 100); return [(cx + r * Math.cos(a)).toFixed(1), (cy - r * Math.sin(a)).toFixed(1)]; };
  const arc = (cx, cy, r, a, b) => { const [x0, y0] = P2(cx, cy, r, a), [x1, y1] = P2(cx, cy, r, b); return `M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`; };
  const needle = (cx, cy, len, p, w) => { const [x, y] = P2(cx, cy, len, p);
    return `<line class="br-ndl" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke-width="${w}"/><circle class="br-ndl-c" cx="${cx}" cy="${cy}" r="${w + 2}"/>`; };
  function smallGauge(p) {
    const cx = 65, cy = 70, r = 54;
    return `<svg viewBox="0 0 130 76" aria-hidden="true"><path class="br-arc" d="${arc(cx, cy, r, 0, 30)}" style="stroke:rgba(var(--neg-rgb),.55)"/>`
      + `<path class="br-arc" d="${arc(cx, cy, r, 30.8, 69.2)}" style="stroke:var(--border-strong)"/><path class="br-arc" d="${arc(cx, cy, r, 70, 100)}" style="stroke:rgba(var(--pos-rgb),.6)"/>`
      + (p == null ? '' : needle(cx, cy, r - 14, p, 2.5)) + '</svg>';
  }
  function bigGauge(p) {
    const cx = 120, cy = 116, r = 96;
    const cols = ['rgba(var(--neg-rgb),.85)', 'rgba(var(--neg-rgb),.45)', 'var(--border-strong)', 'rgba(var(--pos-rgb),.45)', 'rgba(var(--pos-rgb),.85)'];
    let s = '';
    [0, 20, 40, 60, 80].forEach((a, i) => { s += `<path class="br-arc-big" d="${arc(cx, cy, r, a + (i ? .8 : 0), a + 20 - (i < 4 ? .8 : 0))}" style="stroke:${cols[i]}"/>`; });
    [0, 50, 100].forEach(v => { const [x, y] = P2(cx, cy, r + 15, v); s += `<text class="br-tick" x="${x}" y="${(+y + 4).toFixed(1)}" text-anchor="middle">${v}</text>`; });
    return `<svg viewBox="-14 -10 268 136" aria-hidden="true">${s}${p == null ? '' : needle(cx, cy, r - 26, p, 3.5)}</svg>`;
  }
  // bins: [{lo, hi, lbl, tick}] · opt: { col(bin) → css colour, zones: [[i0, i1, rgbVar, label, colourVar]], last }
  function hist(vals, bins, opt, kind) {
    const w = 520, h = 190, l = 10, r = 12, tp = 20, b = 26, bw = (w - l - r) / bins.length;
    const n = bins.map(bn => vals.filter(v => v >= bn.lo && v < bn.hi).length), mx = Math.max(...n, 1);
    let s = '';
    (opt.zones || []).forEach(([i0, i1, rgb, lbl, col]) => {
      s += `<rect x="${l + i0 * bw}" y="${tp}" width="${(i1 - i0) * bw}" height="${h - b - tp}" style="fill:rgba(var(${rgb}),.07)"/>`
        + `<text class="lb" x="${l + (i0 + i1) / 2 * bw}" y="${tp + 12}" text-anchor="middle" style="fill:var(${col})">${esc(lbl)}</text>`; });
    bins.forEach((bn, i) => {
      const bh = n[i] / mx * (h - b - tp - 18), x = l + i * bw;
      s += `<rect class="bar" data-k="${kind}" data-i="${i}" x="${(x + 1.5).toFixed(1)}" y="${(h - b - Math.max(bh, n[i] ? 2 : 0)).toFixed(1)}" width="${(bw - 3).toFixed(1)}" height="${Math.max(bh, n[i] ? 2 : 0).toFixed(1)}" rx="2" style="fill:${opt.col(bn)}"><title>${esc(bn.lbl)}: ${n[i]}</title></rect>`;
      if (n[i]) s += `<text x="${(x + bw / 2).toFixed(1)}" y="${(h - b - bh - 4).toFixed(1)}" text-anchor="middle">${n[i]}</text>`;
      if (bn.tick != null) s += `<text x="${x.toFixed(1)}" y="${h - 8}" text-anchor="middle">${bn.tick}</text>`;
    });
    if (opt.last != null) s += `<text x="${w - r}" y="${h - 8}" text-anchor="middle">${opt.last}</text>`;
    return `<svg class="br-hist" viewBox="0 0 ${w} ${h}" role="img">${s}</svg>`;
  }
  const sg = v => (v > 0 ? '+' : '');
  const EMA_BINS = [[-1e9, -20], [-20, -15], [-15, -10], [-10, -5], [-5, 0], [0, 5], [5, 10], [10, 15], [15, 20], [20, 1e9]].map(([lo, hi]) => ({
    lo, hi, tick: lo === -1e9 ? null : sg(lo) + lo,
    lbl: lo === -1e9 ? '< −20%' : hi === 1e9 ? '> +20%' : `${sg(lo)}${lo}% … ${sg(hi)}${hi}%` }));
  const RSI_BINS = Array.from({ length: 20 }, (_, i) => ({ lo: i * 5, hi: i === 19 ? 101 : i * 5 + 5, lbl: `${i * 5}–${i * 5 + 5}`, tick: i % 2 ? null : i * 5 }));
  const PERS = [['pct1d', '1D'], ['pct1w', '1W'], ['pct1m', '1M'], ['pct3m', '3M'], ['pct1y', '1Y']];
  const pct = v => (v == null ? '—' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)}%`);
  const pc = v => (v == null || Math.abs(v) < 0.005 ? '' : v > 0 ? 'pos' : 'neg');

  const filterText = () => [F.cat ? trType(F.cat) : t('brAll'), F.sty ? trStyle(F.sty) : t('brAllSty'), F.grp ? trCls(F.grp) : t('brAllGrp'), F.hl ? t('brHL') : ''].filter(Boolean).join(' · ');

  // ── page ──
  function render() {
    const root = document.getElementById('tab-breadth');
    if (!root) return;
    if (!allFunds.length) { root.innerHTML = `<div class="state-msg"><div class="spinner"></div><div>${esc(t('loading'))}</div></div>`; return; }
    const P = pool();
    const groups = [...new Set(allFunds.map(f => f.classification).filter(Boolean))].sort((a, b) => trCls(a).localeCompare(trCls(b)));
    const sc = scoreOf(P), z = sc == null ? null : zoneOf(sc);
    const segBtns = (k, opts) => opts.map(([v, lbl]) => `<button type="button" data-f="${k}" data-v="${escAttr(v)}" class="${F[k] === v ? 'on' : ''}">${esc(lbl)}</button>`).join('');
    const date = (document.getElementById('upd-date') || {}).textContent || '';

    // up / down
    let sUp = null, lUp = null;
    const adRows = PERS.map(([k, l]) => {
      const v = P.filter(f => f[k] != null), up = v.filter(f => f[k] > 0).length, dn = v.filter(f => f[k] < 0).length, tot = up + dn || 1;
      const net = (up - dn) / tot * 100;
      if (k === 'pct1w') sUp = up / tot * 100;
      if (k === 'pct3m') lUp = up / tot * 100;
      return `<div class="br-adr"><span class="p">${l}</span><div class="br-adb">`
        + `<button type="button" class="up" data-ad="${k}" data-d="up" style="flex:${up}" title="${escAttr(t('brUpIn', { p: l }))}: ${up}">${up / tot >= .12 ? `▲ ${up}` : ''}</button>`
        + `<button type="button" class="dn" data-ad="${k}" data-d="dn" style="flex:${dn}" title="${escAttr(t('brDnIn', { p: l }))}: ${dn}">${dn / tot >= .12 ? `${dn} ▼` : ''}</button>`
        + `</div><span class="br-net ${pc(net)}">${sg(net)}${net.toFixed(0)}%</span></div>`;
    }).join('');
    const rd = { s: sUp == null ? '' : sUp.toFixed(0), l: lUp == null ? '' : lUp.toFixed(0) };
    const read = sUp == null || lUp == null ? '' : sUp > 60 && lUp < 40 ? t('brRdBounce', rd) : sUp < 40 && lUp > 60 ? t('brRdPause', rd) : t('brRdSame', rd);

    const emaVals = P.map(d200).filter(v => v != null), rsiVals = P.map(f => f.rsi14).filter(v => v != null);

    root.innerHTML = `<div class="br-page">
      <section class="br-card">
        <div class="br-head"><div><h2>${esc(t('brTitle'))}</h2><div class="br-s">${esc(t('brSub', { n: P.length, d: date }))}</div></div>${xpMenu()}</div>
        <div class="br-fbar">
          <div class="br-seg" role="group">${segBtns('cat', [['', t('brAll')], ['Mutual Fund', trType('Mutual Fund')], ['ETF', trType('ETF')]])}</div>
          <div class="br-seg" role="group">${segBtns('sty', [['', t('brAllSty')], ['Active', trStyle('Active')], ['Passive', trStyle('Passive')]])}</div>
          <select class="br-sel" id="br-grp" aria-label="${escAttr(t('brAllGrp'))}"><option value="">${esc(t('brAllGrp'))}</option>${groups.map(g => `<option value="${escAttr(g)}"${F.grp === g ? ' selected' : ''}>${esc(trCls(g))}</option>`).join('')}</select>
          <label class="br-chk"><input type="checkbox" id="br-hl"${F.hl ? ' checked' : ''}>${esc(t('brHL'))}</label>
        </div>
        <div class="br-fsum">${esc(filterText())}</div>
      </section>

      <section class="br-card br-top">
        <div class="br-score">
          <div class="br-t" style="justify-self:start">${esc(t('brScore'))}</div>
          ${bigGauge(sc)}
          <div class="br-big">${sc == null ? '—' : sc.toFixed(0)}</div>
          <div class="br-zn ${z ? z[2] : ''}">${esc(z ? t(z[1]) : t('noData'))}</div>
          <div class="br-ex">${esc(t('brScoreNote'))}<br>${esc(t('brZones'))}</div>
        </div>
        <div>
          <div class="br-s" style="margin-bottom:8px">${esc(t('brGaugesSub'))}</div>
          <div class="br-g4">${M.map(m => { const b = P.filter(m.ok), h = b.filter(m.hit).length, p = b.length ? h / b.length * 100 : null;
            return `<button type="button" class="br-gc" data-m="${m.id}"><h4>${esc(t('brG_' + m.id))}</h4>${smallGauge(p)}<div class="v">${p == null ? '—' : p.toFixed(0) + '%'}</div><div class="s">${esc(t('brOf', { h, n: b.length }))} · ${esc(t('brG_' + m.id + 'D'))}</div></button>`; }).join('')}</div>
        </div>
      </section>

      <section class="br-card">
        <div class="br-h"><div class="br-t">${esc(t('brAD'))}</div><div class="br-s">${esc(t('brADSub'))}</div></div>
        <div class="br-ad">${adRows}<div class="br-adn">${esc(t('brADNet'))}</div></div>
        ${read ? `<div class="br-read"><b>${esc(t('brRead'))}</b> ${esc(read)}</div>` : ''}
      </section>

      <div class="br-row">
        <section class="br-card">
          <div class="br-h"><div class="br-t">${esc(t('brEma'))}</div><div class="br-s">${esc(t('brEmaSub'))}</div></div>
          ${hist(emaVals, EMA_BINS, { col: bn => bn.hi <= 0 ? `rgba(var(--neg-rgb),${bn.hi <= -10 ? .8 : .45})` : `rgba(var(--pos-rgb),${bn.lo >= 10 ? .8 : .45})`,
            zones: [[0, 2, '--neg-rgb', t('brDeep'), '--neg'], [8, 10, '--pos-rgb', t('brStretch'), '--pos']] }, 'ema')}
        </section>
        <section class="br-card">
          <div class="br-h"><div class="br-t">${esc(t('brRsi'))}</div><div class="br-s">${esc(t('brRsiSub'))}</div></div>
          ${hist(rsiVals, RSI_BINS, { last: 100, col: bn => bn.hi <= 30 ? 'rgba(var(--neg-rgb),.75)' : bn.lo >= 70 ? 'rgba(var(--pos-rgb),.75)' : 'var(--mom-neutral)',
            zones: [[0, 6, '--neg-rgb', t('rsiLow'), '--neg'], [14, 20, '--pos-rgb', t('rsiHigh'), '--pos']] }, 'rsi')}
        </section>
      </div>

      <section class="br-card">
        <div class="br-h"><div class="br-t">${esc(t('brGrp'))}</div><div class="br-s">${esc(t('brGrpSub'))}</div></div>
        <div class="br-tbw"><table class="br-tb" id="br-tb">${groupTable(P)}</table></div>
      </section>

      <div class="br-note">${esc(t('brNote'))}</div>
    </div>
    <div class="br-dbg" id="br-dbg"></div>
    <aside class="br-dr" id="br-dr" aria-label="${escAttr(t('brTitle'))}" aria-hidden="true">
      <div class="br-drh"><div style="min-width:0"><div class="t" id="br-dt"></div><div class="s" id="br-ds"></div></div>
        <button type="button" class="br-x" data-close aria-label="${escAttr(t('brClose'))}"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
      <div class="br-act">
        <button type="button" class="br-btn" data-a="copy"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>${esc(t('brCopy'))}</button>
        <button type="button" class="br-btn" data-a="csv"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>${esc(t('brCsv'))}</button>
        <button type="button" class="br-btn" data-a="nav"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg>${esc(t('brOpenNav'))}</button>
        <button type="button" class="br-btn pri" data-a="diy"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>${esc(t('brToDiy'))}</button>
      </div>
      <div class="br-dl"><table id="br-dtb"></table></div>
    </aside>`;
    if (cur.key) openList(cur.key, true);   // language / data change while the list is open: redraw it
  }

  function groupTable(P) {
    const by = {};
    P.forEach(f => { if (f.classification) (by[f.classification] = by[f.classification] || []).push(f); });
    const rows = Object.entries(by).filter(([, fs]) => fs.length >= 3).map(([name, fs]) => {
      const r = { name, n: fs.length };
      M.forEach(m => { r[m.id] = rate(fs, m); });
      r.score = scoreOf(fs);
      const rs = fs.map(f => f.rsi14).filter(v => v != null);
      r.rsi = rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : null;
      return r;
    });
    rows.sort((a, b) => tbSort === 'name' ? trCls(a.name).localeCompare(trCls(b.name)) * tbDir : ((a[tbSort] ?? -1e9) - (b[tbSort] ?? -1e9)) * tbDir);
    const sh = (v, mid = 50, span = 50) => v == null ? 'transparent' : `rgba(var(${v >= mid ? '--pos-rgb' : '--neg-rgb'}),${(Math.min(Math.abs(v - mid) / span, 1) * .7 + .04).toFixed(2)})`;
    const SHORT = { e50: 'EMA 50', e200: 'EMA 200', macd: 'MACD', m1: '1M', rsi: 'RSI' };   // phone headings
    const th = (k, key) => `<th data-s="${k}" class="${tbSort === k ? 'on' : ''}" title="${escAttr(t(key))}">${SHORT[k] ? `<span class="br-lg">${esc(t(key))}</span><span class="br-sh">${SHORT[k]}</span>` : esc(t(key))}${tbSort === k ? (tbDir < 0 ? ' ↓' : ' ↑') : ''}</th>`;
    if (!rows.length) return `<tbody><tr><td class="nm" style="text-align:center;color:var(--muted)">${esc(t('brNoGrp'))}</td></tr></tbody>`;
    return `<thead><tr>${th('name', 'brThGrp')}${th('n', 'brThN')}${th('e50', 'brThE50')}${th('e200', 'brThE200')}${th('macd', 'brThMacd')}${th('m1', 'brThM1')}${th('rsi', 'brThRsi')}${th('score', 'brThScore')}</tr></thead><tbody>`
      + rows.map(r => `<tr data-g="${escAttr(r.name)}"><td class="nm" title="${escAttr(trCls(r.name))}">${esc(trCls(r.name))}<span class="br-nn">${esc(t('brThN'))} ${r.n}</span></td><td class="n">${r.n}</td>`
        + ['e50', 'e200', 'macd', 'm1'].map(k => `<td style="background:${sh(r[k])}"><span class="c">${r[k] == null ? '—' : r[k].toFixed(0) + '%'}</span></td>`).join('')
        + `<td style="background:${sh(r.rsi, 50, 25)}"><span class="c">${r.rsi == null ? '—' : r.rsi.toFixed(0)}</span></td>`
        + `<td style="background:${sh(r.score)}"><span class="c"><b>${r.score == null ? '—' : r.score.toFixed(0)}</b></span></td></tr>`).join('') + '</tbody>';
  }

  // ── fund list drawer ──
  // key: 'm:e50' · 'ad:pct1w:up' · 'ema:3' · 'rsi:10' · 'g:<classification>'
  function listFor(key) {
    const P = pool(), [k, a, b] = key.split(':');
    if (k === 'm') { const m = M.find(x => x.id === a); return { title: t('brG_' + a), list: P.filter(m.ok).filter(m.hit), slug: 'gauge-' + a }; }
    if (k === 'ad') { const l = PERS.find(p => p[0] === a)[1], up = b === 'up';
      return { title: t(up ? 'brUpIn' : 'brDnIn', { p: l }), list: P.filter(f => f[a] != null && (up ? f[a] > 0 : f[a] < 0)), slug: `${up ? 'up' : 'down'}-${l}` }; }
    if (k === 'ema') { const bn = EMA_BINS[+a]; return { title: t('brEmaBin', { r: bn.lbl }), list: P.filter(f => { const v = d200(f); return v != null && v >= bn.lo && v < bn.hi; }), slug: 'ema200-' + a }; }
    if (k === 'rsi') { const bn = RSI_BINS[+a]; return { title: t('brRsiBin', { r: bn.lbl }), list: P.filter(f => f.rsi14 != null && f.rsi14 >= bn.lo && f.rsi14 < bn.hi), slug: `rsi-${bn.lo}-${bn.lo + 5}` }; }
    if (k === 'g') { const g = key.slice(2); return { title: trCls(g), list: P.filter(f => f.classification === g), slug: 'group-' + g }; }
    return { title: '', list: [], slug: '' };
  }
  function openList(key, keepScroll) {
    const r = listFor(key);
    cur = { key, title: r.title, slug: r.slug, list: r.list.slice().sort((a, b) => (b.pct1m ?? -1e9) - (a.pct1m ?? -1e9)) };
    const dr = document.getElementById('br-dr');
    if (!dr) return;
    document.getElementById('br-dt').textContent = cur.title;
    document.getElementById('br-ds').textContent = t('brListSub', { f: filterText(), n: cur.list.length });
    document.getElementById('br-dtb').innerHTML = `<thead><tr><th>${esc(t('brThFund'))}</th><th class="w">1W</th><th class="w">1M</th><th class="r">RSI</th><th class="e">${esc(t('brThVs200'))}</th></tr></thead><tbody>`
      + (cur.list.length ? cur.list.map(f => { const e = d200(f);
        return `<tr data-id="${escAttr(f.id)}"><td><b>${esc(f.mutual_fund)}${f.recommend ? ' <span class="br-hl-r" title="' + escAttr(t('hlRec')) + '">●</span>' : ''}${f.monthly ? ' <span class="br-hl-m" title="' + escAttr(t('hlMon')) + '">▲</span>' : ''}</b><small>${esc(trCls(f.classification))} · ${esc(trType(f.category))}</small></td>`
          + `<td class="${pc(f.pct1w)}">${pct(f.pct1w)}</td><td class="${pc(f.pct1m)}">${pct(f.pct1m)}</td><td>${f.rsi14 == null ? '—' : f.rsi14.toFixed(1)}</td><td class="${pc(e)}">${pct(e)}</td></tr>`; }).join('')
        : `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:30px">${esc(t('brEmpty'))}</td></tr>`) + '</tbody>';
    dr.classList.add('open'); dr.setAttribute('aria-hidden', 'false');
    document.getElementById('br-dbg').classList.add('open');
    document.body.classList.add('br-dr-open');
    if (!keepScroll) dr.querySelector('.br-dl').scrollTop = 0;
  }
  function closeList() {
    cur = { key: '', title: '', list: [] };
    const dr = document.getElementById('br-dr');
    if (dr) { dr.classList.remove('open'); dr.setAttribute('aria-hidden', 'true'); }
    const bg = document.getElementById('br-dbg'); if (bg) bg.classList.remove('open');
    document.body.classList.remove('br-dr-open');
  }

  // ── drawer actions ──
  function copyCodes() {
    const txt = cur.list.map(f => f.mutual_fund).join('\n');
    const ok = () => showToast(t('brCopied', { n: cur.list.length })), no = () => showToast(t('brCopyFail'));
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, no); else no();
  }
  function downloadCsv() {
    const cols = ['mutual_fund', 'fund_name', 'classification', 'category', 'style', 'nav', 'pct1d', 'pct1w', 'pct1m', 'pct3m', 'pct1y', 'rsi14', 'ema50', 'ema200', 'momentum'];
    const q = v => v == null ? '' : /[",\r\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
    const lines = [cols.concat('vs_ema200_pct', 'recommended', 'monthly_pick').join(',')]
      .concat(cur.list.map(f => { const e = d200(f); return cols.map(c => q(f[c])).concat(e == null ? '' : e.toFixed(2), f.recommend ? 'Y' : '', f.monthly ? 'Y' : '').join(','); }));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });   // BOM: Excel reads Thai correctly
    const day = (DATA_GEN || new Date().toISOString()).slice(0, 10);
    const slug = String(cur.slug || 'list').replace(/[^A-Za-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `GBS_Breadth_${slug}_${day}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    showToast(t('brCsvDone'));
  }
  function toNav() {
    const ids = cur.list.map(f => f.id), title = cur.title;
    closeList();
    setNavList(ids, title);
  }
  function toDiy() {
    const ids = [...new Set(cur.list.map(f => f.id))];
    loadPortfolio().then(pf => {
      const room = Math.max(0, pf.max - pf.count());
      const todo = ids.filter(id => !pf.has(id));
      if (!room && todo.length) { showToast(t('brDiyNone', { max: pf.max })); return; }
      let n = 0;
      todo.slice(0, room).forEach(id => { if (pf.add(id)) n++; });
      closeList();
      switchTab('diy');
      showToast(todo.length > room ? t('brDiyFull', { n, max: pf.max }) : t('brDiyAdded', { n }));
    }).catch(() => showToast(t('pfLoadErr')));
  }

  // ── events (one delegated listener for the whole tab) ──
  const root = document.getElementById('tab-breadth');
  root.addEventListener('click', e => {
    const fb = e.target.closest('[data-f]');
    if (fb) { F[fb.dataset.f] = fb.dataset.v; render(); return; }
    const g = e.target.closest('.br-gc[data-m]');
    if (g) { openList('m:' + g.dataset.m); return; }
    const ad = e.target.closest('[data-ad]');
    if (ad) { openList(`ad:${ad.dataset.ad}:${ad.dataset.d}`); return; }
    const bar = e.target.closest('.bar[data-k]');
    if (bar) { openList(`${bar.dataset.k}:${bar.dataset.i}`); return; }
    const th = e.target.closest('#br-tb th[data-s]');
    if (th) { const k = th.dataset.s; if (tbSort === k) tbDir = -tbDir; else { tbSort = k; tbDir = k === 'name' ? 1 : -1; }
      document.getElementById('br-tb').innerHTML = groupTable(pool()); return; }
    const tr = e.target.closest('#br-tb tr[data-g]');
    if (tr) { openList('g:' + tr.dataset.g); return; }
    if (e.target.closest('[data-close]') || e.target.id === 'br-dbg') { closeList(); return; }
    const act = e.target.closest('[data-a]');
    if (act) { ({ copy: copyCodes, csv: downloadCsv, nav: toNav, diy: toDiy })[act.dataset.a](); return; }
    const fr = e.target.closest('#br-dtb tr[data-id]');
    if (fr) { const id = fr.dataset.id; closeList(); selectFund(id); }
  });
  root.addEventListener('change', e => {
    if (e.target.id === 'br-grp') { F.grp = e.target.value; render(); }
    else if (e.target.id === 'br-hl') { F.hl = e.target.checked; render(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur.key) closeList(); });

  window.BR = { render, close: closeList };
})();
