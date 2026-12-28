// GBS Fund Dashboard v4.11 — assets/overview.js
// Overview tab: previous-day market strip, summary tiles (Monthly Pick / Recommended /
// Top gainers & losers), gainers/losers period dropdown, risk-return map.
// Load order (index.html): i18n.js → core.js → overview.js → nav-report.js → holiday.js → main.js. All files share globals (classic scripts).

// ── Overview: previous-day market strip (data.market from the Daily sheet) ──
// Known RICs get a short name + flag/asset icon; unknown rows fall back to the Excel name.
const MK_MAP = {
  '.DJI': ['us', 'Dow Jones'], '.INX': ['us', 'S&P 500'], '.SPXEW1': ['us', 'S&P 500 EW'], '.IXIC': ['us', 'Nasdaq'], '.NDX': ['us', 'Nasdaq 100'],
  '.RUT': ['us', 'Russell 2000'], '.STOXX': ['eu', 'STOXX 600'], '.GDAXI': ['de', 'DAX'], '.FTSE': ['gb', 'FTSE 100'],
  '.N225': ['jp', 'Nikkei 225'], '.HSI': ['hk', 'Hang Seng'], '.SSEC': ['cn', 'Shanghai'], '.KS11': ['kr', 'KOSPI'],
  '.BSESN': ['in', 'Sensex'], '.SETI': ['th', 'SET'], '.VNI': ['vn', 'VN Index'],
  'US3MT=RRPS': ['us', 'US 3M'], 'US2YT=RRPS': ['us', 'US 2Y'], 'US10YT=RRPS': ['us', 'US 10Y'],
  'WTC-': ['oil', 'mktOil'], 'XAU-CLS-LOW': ['gold', 'mktGold'],
  'BTC=BTSP': ['btc', 'Bitcoin'], 'ETH=BTSP': ['eth', 'Ethereum'],
  '.DXY': ['us', 'Dollar Index'], 'EUR=': ['eu', 'EUR/USD'], 'JPY=': ['jp', 'USD/JPY'], 'CNH=': ['cn', 'USD/CNH'], 'THB=': ['th', 'USD/THB']
};
const MK_KEY = ['.INX', '.NDX', 'WTC-', 'XAU-CLS-LOW', '.DXY'];     // shown first in the strip
const MK_WEST = new Set(['us', 'eu', 'de', 'gb', 'fr', 'ch', 'ca', 'it', 'es', 'nl']);
const MK_ASSET = {
  oil: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c3.3 4.4 6.5 8.2 6.5 12a6.5 6.5 0 0 1-13 0c0-3.8 3.2-7.6 6.5-12z"/></svg>',
  gold: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 5.5h6l1.6 5H7.4z"/><path d="M4.6 12.5h6l1.6 5H3z"/><path d="M13.4 12.5h6l1.6 5h-9.2z"/></svg>', btc: '₿', eth: 'Ξ'
};
let MKT = null, mkPer = 'chg1d', mkPaused = false, mkPos = 0, mkLast = 0, mkResume = 0;

function mkGroup(g) {
  const u = String(g || '').toUpperCase();
  if (u.includes('STOCK') || u.includes('EQUIT')) return 'eq';
  if (u.includes('BOND') || u.includes('YIELD')) return 'bd';
  if (u.includes('COMMOD')) return 'cm';
  if (u.includes('DIGITAL') || u.includes('CRYPTO')) return 'cr';
  if (u.includes('CURRENC') || u.includes('FX')) return 'fx';
  return 'ot';
}
function mkTitleCase(s) { return String(s || '').toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()); }
function mkPrep(m) {
  return (m.items || []).filter(it => typeof it.last === 'number').map(it => {
    const k = MK_MAP[it.ric] || null;
    const g = mkGroup(it.group);
    const icon = k ? k[0] : '';
    return { ...it, g, icon, nameKey: k ? k[1] : null, fallback: mkTitleCase(it.name || it.mnemonic),
             west: g === 'eq' && MK_WEST.has(icon), pct: g === 'bd' };
  });
}
function mkName(it) { return it.nameKey ? (I18N.en[it.nameKey] ? t(it.nameKey) : it.nameKey) : it.fallback; }
function mkIcon(it) {
  if (MK_ASSET[it.icon]) return `<span class="mk-ico ${it.icon}" aria-hidden="true">${MK_ASSET[it.icon]}</span>`;
  if (it.icon) return `<span class="mk-ico" aria-hidden="true"><span class="fi fi-${it.icon} fis"></span></span>`;
  return `<span class="mk-ico" aria-hidden="true">${esc(mkName(it).charAt(0))}</span>`;
}
function mkFmt(v) {
  const a = Math.abs(v);
  if (a >= 1000) return v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return v.toFixed(a < 2 ? 4 : a < 10 ? 3 : 2);
}
function mkChg(it) {
  const v = it[mkPer];
  if (typeof v !== 'number') return '<span class="mk-c fx">—</span>';
  const s = (v > 0 ? '+' : '') + v.toFixed(2) + '%';
  if (it.g === 'fx') {
    const tag = it.ric === 'THB=' && v !== 0 ? ` <span class="mk-tag">${esc(t(v > 0 ? 'mktThbWeak' : 'mktThbStrong'))}</span>` : '';
    return `<span class="mk-c fx">${s}</span>${tag}`;
  }
  return `<span class="mk-c ${v >= 0 ? 'up' : 'dn'}">${s}</span>`;
}
function mkVal(it) { return mkFmt(it.last) + (it.pct ? '%' : ''); }

function renderMarket() {
  const sec = document.getElementById('mkt');
  if (!sec) return;
  const items = MKT ? mkPrep(MKT) : [];
  sec.hidden = !items.length;
  if (!items.length) return;

  const d = MKT.date ? new Date(MKT.date + 'T00:00:00') : null;
  document.getElementById('mk-date').textContent = d && !isNaN(d) ? dtf({ day: 'numeric', month: 'short' }).format(d) : '';
  document.getElementById('mk-lbl').title = (d && !isNaN(d) ? dtf({ day: 'numeric', month: 'long', year: 'numeric' }).format(d) + ' · ' : '') + t('mktDateTip');

  // Strip: key items first, then everything else in Excel order; drawn twice for a seamless loop
  const key = MK_KEY.map(r => items.find(it => it.ric === r)).filter(Boolean);
  const order = [...key, ...items.filter(it => !key.includes(it))];
  const one = order.map(it => `<div class="mk-it">${mkIcon(it)}<span class="n">${esc(mkName(it))}</span><span class="v">${mkVal(it)}</span>${mkChg(it)}</div>`).join('');
  const strip = document.getElementById('mk-strip'), track = document.getElementById('mk-track');
  track.innerHTML = one;
  track.dataset.loop = '0';
  if (track.scrollWidth > strip.clientWidth + 4) {
    track.insertAdjacentHTML('beforeend', `<div class="mk-track" aria-hidden="true" style="display:contents">${one}</div>`);
    track.dataset.loop = '1';
  }

  // Expanded view: 3 columns (US/EU stocks | Asia stocks + crypto | bonds + commodities + FX + other)
  const grp = {
    eqW: items.filter(it => it.g === 'eq' && it.west), eqA: items.filter(it => it.g === 'eq' && !it.west),
    cr: items.filter(it => it.g === 'cr'), bd: items.filter(it => it.g === 'bd'),
    cm: items.filter(it => it.g === 'cm'), fx: items.filter(it => it.g === 'fx'), ot: items.filter(it => it.g === 'ot')
  };
  const names = { eqW: 'mktGrpEqW', eqA: 'mktGrpEqA', cr: 'mktGrpCr', bd: 'mktGrpBd', cm: 'mktGrpCm', fx: 'mktGrpFx', ot: 'mktGrpOt' };
  const col = keys => '<div>' + keys.filter(k => grp[k].length).map(k =>
    `<div class="mk-gh">${esc(t(names[k]))}</div>` + grp[k].map(it =>
      `<div class="mk-row">${mkIcon(it)}<span class="n">${esc(mkName(it))}</span><span class="v">${mkVal(it)}</span><span class="mk-cw">${mkChg(it)}</span></div>`).join('')
  ).join('') + '</div>';
  document.getElementById('mk-all').innerHTML = col(['eqW']) + col(['eqA', 'cr']) + col(['bd', 'cm', 'fx', 'ot']);
  document.querySelectorAll('#mk-seg button').forEach(b => b.classList.toggle('on', b.dataset.p === mkPer));
}

function initMarket() {
  const strip = document.getElementById('mk-strip'), track = document.getElementById('mk-track');
  document.querySelectorAll('#mk-seg button').forEach(b => b.addEventListener('click', () => {
    mkPer = b.dataset.p; mkPos = strip.scrollLeft; renderMarket(); strip.scrollLeft = mkPos;
  }));
  document.getElementById('mk-more').addEventListener('click', e => {
    const btn = e.currentTarget, all = document.getElementById('mk-all');
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open);
    all.hidden = !open;
  });
  // Slow auto-scroll; pauses while the pointer/finger/focus is on the strip
  const pause = () => { mkPaused = true; };
  const resume = (delay = 0) => { mkResume = performance.now() + delay; mkPaused = false; mkPos = strip.scrollLeft; };
  strip.addEventListener('mouseenter', pause);
  strip.addEventListener('mouseleave', () => resume());
  strip.addEventListener('focusin', pause);
  strip.addEventListener('focusout', () => resume());
  strip.addEventListener('touchstart', pause, { passive: true });
  strip.addEventListener('touchend', () => resume(3000), { passive: true });
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPEED = 22;   // px per second
  const tick = now => {
    const dt = mkLast ? Math.min((now - mkLast) / 1000, 0.1) : 0;
    mkLast = now;
    const sec = document.getElementById('mkt');
    if (!reduce && !mkPaused && now >= mkResume && track.dataset.loop === '1' && !sec.hidden && currentTab === 'overview') {
      const half = track.scrollWidth / 2;
      mkPos += SPEED * dt;
      if (mkPos >= half) mkPos -= half;
      strip.scrollLeft = mkPos;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  window.addEventListener('resize', () => { if (MKT) renderMarket(); });
}

// ── Summary tiles ──
function sumRow(f, rank, val, tag, since) {
  return `<button type="button" class="sum-row" data-pick="${escAttr(f.id)}">
    ${rank ? `<span class="sum-rank">${rank}</span>` : ''}
    <span class="sum-code" title="${escAttr(f.fund_name || '')}">${esc(f.mutual_fund)}</span>
    ${since ? `<span class="sum-since" title="${escAttr(t('recSinceTip', { d: fmtDate(since) }))}">${esc(fmtSinceShort(since))}</span>` : ''}
    <span class="sum-val ${pctCls(val)}">${pctTxt(val)}${tag ? `<span class="sum-tag">${tag}</span>` : ''}</span>
  </button>`;
}
// ── Market strength (breadth): one formula for the Overview strip and the Market Breadth tab ──
const BR_GAUGES = [
  { id: 'e50', ok: f => f.ema50 != null && f.nav != null, hit: f => f.nav > f.ema50 },
  { id: 'e200', ok: f => f.ema200 != null && f.nav != null, hit: f => f.nav > f.ema200 },
  { id: 'macd', ok: f => f.macd_line != null && f.macd_signal != null, hit: f => f.macd_line > f.macd_signal },
  { id: 'm1', ok: f => f.pct1m != null, hit: f => f.pct1m > 0 },
];
const BR_ZONES = [[20, 'brZ1', 'neg'], [40, 'brZ2', 'neg'], [60, 'brZ3', ''], [80, 'brZ4', 'pos'], [101, 'brZ5', 'pos']];
const brZoneOf = v => BR_ZONES.find(z => v < z[0]);
// % of funds passing one gauge (funds without the numbers are left out) · score = average of the four
const brRate = (P, m) => { const b = P.filter(m.ok); return b.length ? b.filter(m.hit).length / b.length * 100 : null; };
const brScoreOf = P => { const r = BR_GAUGES.map(m => brRate(P, m)).filter(v => v != null); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null; };

// Overview strip: always covers every fund; a click opens the Market Breadth tab
function renderOvBreadth() {
  const el = document.getElementById('ov-br');
  if (!el) return;
  const sc = brScoreOf(allFunds);
  el.hidden = sc == null;
  if (sc == null) return;
  const z = brZoneOf(sc);
  el.innerHTML = `<span class="ob-t">${esc(t('ovBr'))}</span>
    <span class="ob-s"><b>${sc.toFixed(0)}</b> / 100</span>
    <span class="ob-z ${z[2]}">${esc(t(z[1]))}</span>
    <span class="ob-g">${BR_GAUGES.map(m => { const v = brRate(allFunds, m); return `<span>${esc(t('ovBr_' + m.id))} <b>${v == null ? '—' : v.toFixed(0) + '%'}</b></span>`; }).join('')}</span>
    <span class="ob-go"><span class="ob-gt">${esc(t('ovBrGo'))} </span><span aria-hidden="true">→</span></span>`;
}

function renderFeatureCards() {
  renderOvBreadth();
  // Recommended / Monthly Pick use %MTD. Per fund: if MTD is missing or 0, use %1M instead
  // (marked with a small "1M" tag). When MTD arrives, that fund switches back automatically.
  const hasMtd = f => f.pctmtd != null && Math.abs(f.pctmtd) >= 0.005;
  const val = f => hasMtd(f) ? f.pctmtd : f.pct1m;
  const anyMtd = allFunds.some(hasMtd);
  const tag = f => (anyMtd && !hasMtd(f) && f.pct1m != null) ? '1M' : '';
  // Top gainers / losers: period chosen on the Overview tab (default MTD, same 1M fallback)
  const gv = f => glPer === 'mtd' ? val(f) : f[glPer];
  const gt = f => glPer === 'mtd' ? tag(f) : '';
  const mtdLbl = anyMtd ? '%MTD' : '%1M';
  const glLbl = glPer === 'mtd' ? mtdLbl : '%' + PER_LBL[glPer];
  ['sum-mon-per', 'sum-rec-per'].forEach(id => { document.getElementById(id).textContent = mtdLbl; });
  ['sum-gain-per', 'sum-loss-per'].forEach(id => { document.getElementById(id).textContent = glLbl; });
  document.querySelectorAll('.gl-menu button').forEach(b => b.classList.toggle('on', b.dataset.p === glPer));
  const withG = allFunds.filter(f => gv(f) != null);
  const gain = withG.filter(f => gv(f) > 0).sort((a, b) => gv(b) - gv(a)).slice(0, 10);
  const loss = withG.filter(f => gv(f) < 0).sort((a, b) => gv(a) - gv(b)).slice(0, 10);
  const byCode = (a, b) => (a.mutual_fund || '').localeCompare(b.mutual_fund || '');
  const rec = allFunds.filter(f => f.recommend).sort(byCode);
  const mon = allFunds.filter(f => f.monthly).sort(byCode);
  const fill = (id, list, ranked, vf, tf, sf) => {
    document.getElementById(id).innerHTML = list.length
      ? list.map((f, i) => sumRow(f, ranked ? i + 1 : 0, vf(f), tf(f), sf ? sf(f) : null)).join('')
      : `<div class="sum-empty">${t('sumNone')}</div>`;
  };
  fill('sum-gain-list', gain, true, gv, gt);
  fill('sum-loss-list', loss, true, gv, gt);
  fill('sum-rec-list', rec, false, val, tag, f => f.recSince);
  fill('sum-mon-list', mon, false, val, tag);
  document.getElementById('sum-rec-n').textContent = `(${rec.length})`;
  document.getElementById('sum-mon-n').textContent = `(${mon.length})`;
  if (ovGrpSS) ovGrpSS.relabel();
  drawOvMap();
}

// ── Overview tab: Top gainers/losers period + risk–return map ──
const GL_PERS = ['mtd', 'pct1d', 'pct1w', 'pct1m', 'pct3m', 'pct1y'];
let glPer = (() => { try { const p = localStorage.getItem('navGlPer'); return GL_PERS.includes(p) ? p : 'mtd'; } catch { return 'mtd'; } })();
function setGlPer(p) {
  if (!GL_PERS.includes(p)) return;
  glPer = p;
  try { localStorage.setItem('navGlPer', p); } catch {}
  renderFeatureCards();
}

// Up to 3 picked Fund Classifications. Each keeps its colour slot until removed.
const OV_GC = ['var(--s4)', 'var(--s3)', 'var(--s5)'];
// Picking a group hides the other funds by default (the checkbox starts ticked)
let ovSlots = [null, null, null], ovQ = '', ovHide = true, ovGrpSS = null, ovTipId = null, ovBounds = null;
// Map reset: no groups, no search, hide-outside back on
function ovReset() {
  ovSlots = [null, null, null];
  ovQ = '';
  ovHide = true;
  document.getElementById('ov-q').value = '';
  document.getElementById('ov-hide').checked = true;
  if (ovGrpSS) ovGrpSS.setVal(new Set());
  drawOvMap();
}
function ovSel() { return ovSlots.filter(Boolean); }
function onGrpChange(set) {
  ovSlots = ovSlots.map(c => (c && set.has(c)) ? c : null);
  set.forEach(c => { if (!ovSlots.includes(c)) { const i = ovSlots.indexOf(null); if (i >= 0) ovSlots[i] = c; } });
  drawOvMap();
}
function ovRemoveGrp(c) {
  ovSlots = ovSlots.map(x => x === c ? null : x);
  if (ovGrpSS) ovGrpSS.setVal(new Set(ovSel()));
  drawOvMap();
}
function ovNum(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
function ovMedian(sorted) {
  const n = sorted.length, m = n >> 1;
  return !n ? null : n % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2;
}
function ovSigned(v) { return `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}%`; }

function renderOvChips(pts) {
  document.getElementById('ov-chips').innerHTML = ovSlots.map((c, k) => {
    if (!c) return '';
    const rets = pts.filter(f => f.classification === c).map(f => f.pct1y).sort((a, b) => a - b);
    const m = ovMedian(rets);
    return `<span class="ov-chip" style="--c:${OV_GC[k]}"><i></i><span>${esc(trCls(c))} · ${t('mapGrpChip', { n: rets.length, v: m == null ? '—' : pctTxt(m) })}</span><button type="button" data-rmgrp="${escAttr(c)}" aria-label="${escAttr(t('mapRemove'))}">×</button></span>`;
  }).join('');
}

function drawOvMap() {
  const plot = document.getElementById('ov-plot'), svg = document.getElementById('ov-svg');
  if (!plot || !svg) return;
  const W = plot.clientWidth;
  if (!W) return; // tab hidden; drawn when the tab opens
  ovHideTip();
  const pts = allFunds.filter(f => ovNum(f.vol1y) > 0 && ovNum(f.pct1y) != null);
  document.getElementById('ov-sub').textContent = pts.length ? t('mapSub', { n: pts.length }) : '';
  document.getElementById('ov-empty').hidden = !(allFunds.length && !pts.length);
  renderOvChips(pts);
  document.getElementById('ov-reset').hidden = !(ovSel().length || ovQ || !ovHide);
  if (!pts.length) { svg.innerHTML = ''; svg.setAttribute('height', 0); return; }

  const mob = isMobileView(), H = mob ? 340 : 460, M = { l: 44, r: 12, t: 12, b: 40 };
  const pw = W - M.l - M.r, ph = H - M.t - M.b;
  const xs = pts.map(f => f.vol1y).sort((a, b) => a - b), ys = pts.map(f => f.pct1y).sort((a, b) => a - b);
  const q = (s, p) => s[Math.round(p * (s.length - 1))];
  // Trim axes to the 2nd–98th percentile so a few extreme funds don't squash the rest
  const XMAX = Math.max(10, Math.ceil(q(xs, 0.98) / 10) * 10);
  const YMIN = Math.min(-10, Math.floor(q(ys, 0.02) / 10) * 10);
  const YMAX = Math.max(10, Math.ceil(q(ys, 0.98) / 10) * 10);
  ovBounds = { XMAX, YMIN, YMAX };
  const sx = v => M.l + Math.min(Math.max(v, 0), XMAX) / XMAX * pw;
  const sy = v => M.t + (YMAX - Math.min(Math.max(v, YMIN), YMAX)) / (YMAX - YMIN) * ph;
  const r1 = n => n.toFixed(1);
  const mx = ovMedian(xs), my = ovMedian(ys), X = sx(mx), Y = sy(my);

  let g = `<rect class="ov-qg" x="${M.l}" y="${M.t}" width="${r1(X - M.l)}" height="${r1(Y - M.t)}"/>`;
  g += `<rect class="ov-qb" x="${r1(X)}" y="${r1(Y)}" width="${r1(M.l + pw - X)}" height="${r1(M.t + ph - Y)}"/>`;
  const xstep = (XMAX > 60 || pw < 360) ? 20 : 10, ystep = ((YMAX - YMIN) > 100 || ph < 320) ? 20 : 10;
  for (let v = 0; v <= XMAX; v += xstep) {
    g += `<line class="ov-grid" x1="${r1(sx(v))}" y1="${M.t}" x2="${r1(sx(v))}" y2="${M.t + ph}"/>`;
    g += `<text class="ov-axis-t" x="${r1(sx(v))}" y="${M.t + ph + 15}" text-anchor="middle">${v}%</text>`;
  }
  for (let v = Math.ceil(YMIN / ystep) * ystep; v <= YMAX; v += ystep) {
    g += `<line class="${v === 0 ? 'ov-zero' : 'ov-grid'}" x1="${M.l}" y1="${r1(sy(v))}" x2="${M.l + pw}" y2="${r1(sy(v))}"/>`;
    g += `<text class="ov-axis-t" x="${M.l - 6}" y="${r1(sy(v) + 3.5)}" text-anchor="end">${ovSigned(v)}</text>`;
  }
  g += `<line class="ov-med" x1="${r1(X)}" y1="${M.t}" x2="${r1(X)}" y2="${M.t + ph}"/><line class="ov-med" x1="${M.l}" y1="${r1(Y)}" x2="${M.l + pw}" y2="${r1(Y)}"/>`;
  // Zone labels; on narrow screens each splits into two lines so it stays inside its zone
  const two = pw < 520;
  const ql = (key, x, y, anchor, bottom) => {
    const parts = two ? t(key).split(' · ') : [t(key)];
    const y0 = bottom ? y - (parts.length - 1) * 13 : y;
    return `<text class="ov-ql" x="${x}" y="${y0}" text-anchor="${anchor}">${parts.map((p, i) => `<tspan x="${x}" dy="${i ? 13 : 0}">${esc(p)}</tspan>`).join('')}</text>`;
  };
  g += ql('qGood', M.l + 8, M.t + 15, 'start', false);
  g += ql('qHiHi', M.l + pw - 8, M.t + 15, 'end', false);
  g += ql('qLoLo', M.l + 8, M.t + ph - 8, 'start', true);
  g += ql('qBad', M.l + pw - 8, M.t + ph - 8, 'end', true);
  g += `<text class="ov-axis-title" x="${r1(M.l + pw / 2)}" y="${H - 4}" text-anchor="middle">${esc(t('mapX'))}</text>`;
  g += `<text class="ov-axis-title" transform="translate(11 ${r1(M.t + ph / 2)}) rotate(-90)" text-anchor="middle">${esc(t('mapY'))}</text>`;

  // Points, drawn in layers so highlighted funds sit on top
  const sel = ovSel();
  const L = { other: '', grp: '', rec: '', mon: '', hit: '' };
  pts.forEach(f => {
    const s = ovSlots.indexOf(f.classification), inG = !!f.classification && s >= 0;
    const x = sx(f.vol1y), y = sy(f.pct1y), id = escAttr(f.id);
    if (ovQ && (f.mutual_fund || '').toUpperCase().includes(ovQ)) {
      L.hit += `<path class="ov-pt hit" data-i="${id}" d="M${r1(x)} ${r1(y - 7)}L${r1(x + 7)} ${r1(y)}L${r1(x)} ${r1(y + 7)}L${r1(x - 7)} ${r1(y)}Z"/>`;
      return;
    }
    if (ovHide && sel.length && !inG) return;
    if (f.monthly) L.mon += `<path class="ov-pt mon" data-i="${id}" d="M${r1(x)} ${r1(y - 7)}L${r1(x + 6.5)} ${r1(y + 4.5)}L${r1(x - 6.5)} ${r1(y + 4.5)}Z"/>`;
    else if (f.recommend) L.rec += `<circle class="ov-pt rec" data-i="${id}" cx="${r1(x)}" cy="${r1(y)}" r="5.5"/>`;
    else if (inG) L.grp += `<circle class="ov-pt grp" data-i="${id}" cx="${r1(x)}" cy="${r1(y)}" r="4.5" style="--c:${OV_GC[s]}"/>`;
    else L.other += `<circle class="ov-pt${sel.length ? ' dim' : ''}" data-i="${id}" cx="${r1(x)}" cy="${r1(y)}" r="3.2"/>`;
  });
  let gm = '';
  ovSlots.forEach((c, k) => {
    if (!c) return;
    const gp = pts.filter(f => f.classification === c);
    if (!gp.length) return;
    const x = sx(ovMedian(gp.map(f => f.vol1y).sort((a, b) => a - b))), y = sy(ovMedian(gp.map(f => f.pct1y).sort((a, b) => a - b)));
    gm += `<path class="ov-gm" style="--c:${OV_GC[k]}" d="M${r1(x - 8)} ${r1(y)}H${r1(x + 8)}M${r1(x)} ${r1(y - 8)}V${r1(y + 8)}"/>`;
  });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('height', H);
  svg.innerHTML = g + L.other + L.grp + gm + L.rec + L.mon + L.hit;
}

function ovTipHtml(f, touch) {
  const badge = f.monthly ? t('hlMon') : f.recommend ? t('hlRec') : '';
  const b = ovBounds || {};
  const edge = f.vol1y > b.XMAX || f.pct1y > b.YMAX || f.pct1y < b.YMIN;
  return `<b>${esc(f.mutual_fund)}</b>${badge ? ` <span class="m">· ${esc(badge)}</span>` : ''}
    ${f.classification ? `<div class="m">${esc(trCls(f.classification))}</div>` : ''}
    <div>${t('mapTipVol')} ${f.vol1y.toFixed(1)}% · ${t('mapTipRet')} <span class="${pctCls(f.pct1y)}">${pctTxt(f.pct1y)}</span></div>
    ${edge ? `<div class="m">(${t('mapEdge')})</div>` : ''}
    ${touch ? `<button type="button" class="fd-btn primary" data-open="${escAttr(f.id)}">${t('mapOpen')}</button>` : `<div class="m">${t('mapClick')}</div>`}`;
}
function ovShowTip(el, f, touch) {
  if (!f) return;
  const tip = document.getElementById('ov-tip'), plot = document.getElementById('ov-plot');
  tip.innerHTML = ovTipHtml(f, touch);
  tip.classList.toggle('touch', touch);
  tip.hidden = false;
  const pr = plot.getBoundingClientRect(), er = el.getBoundingClientRect();
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let x = er.left - pr.left + er.width / 2 + 12, y = er.top - pr.top - 8;
  if (x + tw > pr.width) x = er.left - pr.left - tw - 12;
  if (x < 0) x = Math.max(0, Math.min(pr.width - tw, er.left - pr.left - tw / 2));
  if (y + th > pr.height) y = pr.height - th - 4;
  if (y < 0) y = 4;
  tip.style.left = x + 'px';
  tip.style.top = y + 'px';
  ovTipId = f.id;
}
function ovHideTip() {
  const tip = document.getElementById('ov-tip');
  if (tip) tip.hidden = true;
  ovTipId = null;
}

(function () {
  const svg = document.getElementById('ov-svg'), plot = document.getElementById('ov-plot');
  if (!svg) return;
  svg.addEventListener('mouseover', e => {
    if (isMobileView()) return;
    const el = e.target.closest('[data-i]');
    if (el) ovShowTip(el, fundById(el.dataset.i), false);
  });
  svg.addEventListener('mouseout', e => { if (!isMobileView() && e.target.closest('[data-i]')) ovHideTip(); });
  // Desktop: click opens the fund. Phones: first tap shows the details, the button opens it.
  svg.addEventListener('click', e => {
    const el = e.target.closest('[data-i]');
    if (!el) { ovHideTip(); return; }
    const id = el.dataset.i;
    if (isMobileView() && ovTipId !== id) { ovShowTip(el, fundById(id), true); return; }
    ovHideTip();
    selectFund(id);
  });
  document.getElementById('ov-tip').addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (b) { ovHideTip(); selectFund(b.dataset.open); }
  });
  document.getElementById('ov-q').addEventListener('input', debounce(() => {
    ovQ = document.getElementById('ov-q').value.trim().toUpperCase();
    drawOvMap();
  }, 120));
  document.getElementById('ov-hide').addEventListener('change', e => { ovHide = e.target.checked; drawOvMap(); });
  // Period dropdown in the Top gainers / Top losers headers (both stay in sync)
  const glClose = () => document.querySelectorAll('.gl-dd').forEach(d => {
    d.querySelector('.gl-menu').hidden = true; d.querySelector('.gl-btn').setAttribute('aria-expanded', 'false');
  });
  document.querySelectorAll('.gl-dd').forEach(d => d.addEventListener('click', e => {
    e.stopPropagation();
    const pick = e.target.closest('.gl-menu [data-p]');
    if (pick) { setGlPer(pick.dataset.p); glClose(); return; }
    if (e.target.closest('.gl-btn')) {
      const menu = d.querySelector('.gl-menu'), open = menu.hidden;
      glClose();
      menu.hidden = !open; d.querySelector('.gl-btn').setAttribute('aria-expanded', String(open));
    }
  }));
  document.addEventListener('click', glClose);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') glClose(); });
  document.getElementById('ov-chips').addEventListener('click', e => { const b = e.target.closest('[data-rmgrp]'); if (b) ovRemoveGrp(b.dataset.rmgrp); });
  let lastW = 0;
  window.addEventListener('resize', debounce(() => {
    const w = plot.clientWidth;
    if (w && w !== lastW) { lastW = w; drawOvMap(); }
  }, 150));
})();
