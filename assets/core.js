// GBS Fund Dashboard v4.11 — assets/core.js
// Shared core: helpers, highlight lists (recommend / monthly pick), thematic map, shared state,
// toast, searchable select, data loading (load()), tabs (switchTab), theme, keyboard, Ctrl+K search.
// Load order (index.html): i18n.js → core.js → overview.js → nav-report.js → holiday.js → main.js. All files share globals (classic scripts).

function debounce(fn, wait) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

function normCode(s) {
  return s.replace(/\s*-\s*/g, '-').replace(/\xad/g, '-').trim().toUpperCase();
}
// Recommend / Monthly Pick lists are loaded live from Fund_data/recommend.txt and Fund_data/monthly_pick.txt
// (one fund code per line, '#' for comments) so they can be edited without touching this file.
// A line may also carry the date the fund was first recommended, after | or a comma or a tab:
//   KT-FINANCE-A | 2026-11-15      or      KT-FINANCE-A | 15/11/2026   (Thai year 2569 also works)
let RECOMMEND_CODES = new Set();
let MONTHLY_CODES = new Set();
let RECOMMEND_SINCE = new Map();   // normalised code -> 'YYYY-MM-DD'
function parseSinceDate(s) {
  if (!s) return null;
  s = s.trim();
  let m, y, mo, d;
  if ((m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/))) [, y, mo, d] = m;
  else if ((m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/))) [, d, mo, y] = m;
  else return null;
  y = +y; mo = +mo; d = +d;
  if (y > 2400) y -= 543; // Buddhist-era year
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
// Returns Map(code -> date or null)
async function loadCodeMap(file) {
  const out = new Map();
  try {
    const res = await fetch(file + '?t=' + Date.now());
    if (!res.ok) throw new Error();
    const text = await res.text();
    text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).forEach(l => {
      const [code, date] = l.split(/\s*[|,\t]\s*/);
      const key = normCode(code || '');
      if (!key) return;
      const iso = parseSinceDate(date);
      if (date && !iso) console.warn(`${file}: can't read the date "${date}" for ${code}`);
      out.set(key, iso);
    });
  } catch {}
  return out;
}
async function loadCodeList(file) { return new Set((await loadCodeMap(file)).keys()); }
async function loadHighlightLists() {
  const [rec, mon] = await Promise.all([
    loadCodeMap('Fund_data/recommend.txt'),
    loadCodeList('Fund_data/monthly_pick.txt')
  ]);
  RECOMMEND_SINCE = rec;
  RECOMMEND_CODES = new Set(rec.keys());
  MONTHLY_CODES = mon;
}
// Earliest "recommended since" date across a fund's codes ("A / B / C")
function recSinceOf(code) {
  const dates = (code || '').split('/').map(t => RECOMMEND_SINCE.get(normCode(t))).filter(Boolean).sort();
  return dates[0] || null;
}
function fmtSinceShort(iso) { return dtf({ day: 'numeric', month: 'short', year: '2-digit' }).format(new Date(iso)); }
function checkHL(code, set) {
  if (!code) return false;
  return code.split('/').some(t => { const k = normCode(t); return k && set.has(k); });
}

const THEMATIC_MAP_RAW = {
  'A-ASEMI':'AI Value Chain','ASP-CSEMI':'AI Value Chain','A-GRID':'AI Value Chain','A-HUMANOID':'AI Value Chain',
  'A-JEDI':'Space','A-RING':'Commodities','A-SLVP':'Commodities',
  'ASP-AIEQ':'Technology & Innovation','ASP-DIGIBLOC':'Technology & Innovation',
  'ASP-GOLD':'Commodities','ASP-IHEALTH':'Healthcare & Biotech','ASP-OIL':'Commodities',
  'ASP-POWER':'AI Value Chain','DAOL-AGRI':'Commodities','DAOL-AQUA':'Commodities',
  'DAOL-CHINABIO':'Healthcare & Biotech','DAOL-COPPER':'Commodities',
  'DAOL-CYBER':'Technology & Innovation','DAOL-CYBERSECURE':'Technology & Innovation',
  'DAOL-AIINFRA':'AI Value Chain','DAOL-DAPP':'Technology & Innovation','DAOL-ENERGY':'Commodities',
  'DAOL-EVOSEMI':'AI Value Chain','DAOL-GALAXY':'Space','DAOL-GAS':'Commodities',
  'DAOL-GIHEALTH':'Healthcare & Biotech','DAOL-GOLD':'Commodities',
  'DAOL-GOLDXJ':'Commodities','DAOL-GSECURE':'Technology & Innovation',
  'DAOL-GTECH':'Technology & Innovation','DAOL-HYDROGEN':'Clean Energy',
  'DAOL-NUCLEAR':'AI Value Chain','DAOL-QUANTUM':'AI Value Chain',
  'DAOL-RARE':'Commodities','DAOL-SILVER':'Commodities','DAOL-SUPERAI':'AI Value Chain',
  'DAOL-VOLT':'AI Value Chain','ES-AUTOMATION':'AI Value Chain',
  'ES-FINTECH':'Technology & Innovation','ES-GENOME':'Healthcare & Biotech',
  'ES-GGREEN':'Clean Energy','ES-GINNO-A':'Technology & Innovation',
  'ES-GOLD':'Commodities','ES-GOLDS':'Commodities','ES-GRID':'AI Value Chain',
  'ES-GTECH':'Technology & Innovation','ES-HEALTHCARE':'Healthcare & Biotech',
  'ES-INTERNET':'Technology & Innovation','ES-OIL':'Commodities',
  'FP HCARE-A':'Healthcare & Biotech','FP HCARE-D':'Healthcare & Biotech',
  'FP SENERGY-A':'Clean Energy','I-OIL':'Commodities','IGOLD-G':'Commodities',
  'K-ATECH':'Technology & Innovation','K-GHEALTH':'Healthcare & Biotech',
  'K-GHEALTH(UH)':'Healthcare & Biotech','K-GOLD-A(A)':'Commodities',
  'K-GOLD-A(D)':'Commodities','K-GTECH':'Technology & Innovation',
  'K-OIL':'Commodities','KF-ATECH':'AI Value Chain','KF-GOLD':'Commodities',
  'KF-HGOLD':'Commodities','KF-OIL':'Commodities','KFCLIMA-A':'Clean Energy',
  'KFCYBER-A':'Technology & Innovation','KFGTECH-A':'Technology & Innovation',
  'KFHEALTH-A':'Healthcare & Biotech','KFHHCARE-A':'Healthcare & Biotech',
  'KFHTECH-A':'Technology & Innovation','KFINNO-A':'Technology & Innovation',
  'KKP GHC':'Healthcare & Biotech','KKP SEMICON-H':'AI Value Chain','KTBAI':'AI Value Chain','KT-BAI':'AI Value Chain',
  'KKP TECH-H':'Technology & Innovation','KT-AGRIANDFOOD':'Commodities',
  'KT-BLOCKCHAIN-A':'Technology & Innovation','KT-ENERGY':'Commodities',
  'KT-EUROTECH-A':'Technology & Innovation','KT-GOLD':'Commodities',
  'KT-GOLDUH-A':'Commodities','KT-GREEN-A':'Clean Energy',
  'KT-HEALTHCARE-A':'Healthcare & Biotech','KT-MINING':'Commodities',
  'KT-OIL':'Commodities','KT-PRECIOUS':'Commodities',
  'KT-TECHNOLOGY-A':'Technology & Innovation','KT-WTAI-A':'Technology & Innovation',
  'LHAI-A':'AI Value Chain','LHAI-D':'AI Value Chain','LHCOPPER':'Commodities',
  'LHCYBER-A':'Technology & Innovation','LHCYBER-D':'Technology & Innovation',
  'LHDIGITAL-A':'Technology & Innovation','LHDIGITAL-D':'Technology & Innovation',
  'LHDRAM':'AI Value Chain','LHGAS':'Commodities',
  'LHGBLOCK-A':'Technology & Innovation','LHGBLOCK-D':'Technology & Innovation',
  'LHGOLD-A':'Commodities','LHGOLD-D':'Commodities',
  'LHGREEN-A':'Clean Energy','LHGREEN-D':'Clean Energy',
  'LHHEALTH-A':'Healthcare & Biotech','LHHUMANOID':'AI Value Chain',
  'LHINNO-A':'Technology & Innovation','LHINNO-D':'Technology & Innovation',
  'LHLONGEVITY':'Healthcare & Biotech','LHNUKZ-A':'AI Value Chain',
  'LHNUKZ-D':'AI Value Chain','LHQTUM-A':'AI Value Chain','LHQTUM-D':'AI Value Chain',
  'LHROBOTE-A':'Technology & Innovation','LHROBOTE-D':'Technology & Innovation',
  'LHSEMICON-A':'AI Value Chain','LHSEMICON-D':'AI Value Chain',
  'LHSOLAR':'AI Value Chain','LHSPACE-A':'Space','LHSPACE-D':'Space',
  'M-MEM':'Technology & Innovation','M-META':'Technology & Innovation',
  'MATECH-A':'AI Value Chain','MEGA10AI-A':'Technology & Innovation',
  'MEGA10AICHINA-A':'AI Value Chain','MEGA10CHINATECH-A':'AI Value Chain',
  'MEGA10CYBER-A':'Technology & Innovation','MEGA10HEALTH-A':'Healthcare & Biotech',
  'MFTECH':'Technology & Innovation','MGTECH':'Technology & Innovation',
  'MHEALTHG':'Healthcare & Biotech','MRENEW-A':'Clean Energy',
  'MSILVER':'Commodities','ONE-MEDTECH':'Healthcare & Biotech',
  'ONE-METAVERSE':'Technology & Innovation','ONE-RAREEARTH':'Commodities',
  'PRINCIPAL GCLEAN-A':'AI Value Chain','PRINCIPAL GCLOUD-A':'Technology & Innovation',
  'PRINCIPAL IGOLD-A':'Commodities','SCBAUTO(A)':'AI Value Chain',
  'SCBBLOC(A)':'Technology & Innovation','SCBCLEANA':'Clean Energy',
  'SCBDIGI':'Technology & Innovation','SCBFINTECH(A)':'Technology & Innovation',
  'SCBGENOME(A)':'Healthcare & Biotech','SCBGHC':'Healthcare & Biotech',
  'SCBGOLD':'Commodities','SCBGOLDH':'Commodities',
  'SCBIHEALTH(A)':'Healthcare & Biotech','SCBINNO(A)':'Technology & Innovation',
  'SCBNEXT(A)':'Technology & Innovation','SCBOIL':'Commodities',
  'SCBRARE':'Commodities','SCBROBOA':'Technology & Innovation',
  'SCBSEMI(A)':'AI Value Chain','TLGOLDPLUS':'Commodities',
  'TLSEMICON-H':'AI Value Chain','TLSEMICON-UH':'AI Value Chain',
  'TLTECH-H':'Technology & Innovation','TLTECH-UH':'Technology & Innovation',
  'UBOT':'AI Value Chain','UCHI':'Healthcare & Biotech',
  'UGSE':'Technology & Innovation','UOBSG-H':'Commodities',
  'UOBSG-D':'Commodities','UOBSG-N':'Commodities',
  'UOBSHC':'Healthcare & Biotech','UUSTECH':'Technology & Innovation',
  'X-DATACENEQ':'AI Value Chain','X-JPTOPTECH':'Technology & Innovation',
  'X-NUCTECH':'AI Value Chain','X-QUANTUM':'AI Value Chain',
  'X-SPACE':'Space','X-VOLT':'AI Value Chain'
};
const THEMATIC_COLORS = {
  'AI Value Chain':       'thm-ai',
  'Clean Energy':         'thm-clean',
  'Commodities':          'thm-comm',
  'Healthcare & Biotech': 'thm-health',
  'Space':                'thm-space',
  'Technology & Innovation': 'thm-tech'
};
// Pre-build normalized lookup (upper, spaces around hyphens removed)
const THEMATIC_NORM = {};
for (const [k, v] of Object.entries(THEMATIC_MAP_RAW)) {
  THEMATIC_NORM[k.replace(/\s*-\s*/g, '-').replace(/\xad/g, '-').trim().toUpperCase()] = v;
}
function getThematic(code) {
  if (!code) return null;
  const tokens = code.split('/');
  for (const token of tokens) {
    const key = token.replace(/\s*-\s*/g, '-').replace(/\xad/g, '-').trim().toUpperCase();
    if (key && THEMATIC_NORM[key]) return THEMATIC_NORM[key];
  }
  return null;
}
function fmtThm(thm) {
  if (!thm) return '';
  return `<span class="thm-badge ${THEMATIC_COLORS[thm]||''}">${esc(thm)}</span>`;
}

let allFunds = [], filtered = [], listenersOk = false;
let selCls = new Set(), selMom = new Set(), selHL = new Set(), selFH = new Set(), selType = new Set(), selStyle = new Set();
let sortCol = null, sortDir = 1, prioritySorted = false;
// A fund list sent from the Market Breadth tab ("Open in NAV Report"): NAV Report shows only these ids
let navList = null, navListTitle = '', navListN = 0;

let toastTimer = null;

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.style.opacity = '0'; }, 2500);
}

function escAttr(s) {
  return esc(s).replace(/"/g, '&quot;');
}

// ── Helpers ──────────────────────────────────────────────────
// Excel-style 3-color scale (red - white - green), saturating at ±PCT_SCALE_MAX%
const PCT_SCALE_MAX = 5;
// Coloured text plus a light tint that deepens with size (still reads as a heat map),
// built from theme tokens so it works in light and dark mode.
function pctColor(v) {
  if (Math.abs(v) < 0.005) return { bg: 'transparent', fg: 'var(--muted)' };
  const t = Math.min(1, Math.abs(v) / PCT_SCALE_MAX);
  const a = (0.05 + 0.2 * t).toFixed(3);
  return v > 0
    ? { bg: `rgba(var(--pos-rgb),${a})`, fg: 'var(--pos)' }
    : { bg: `rgba(var(--neg-rgb),${a})`, fg: 'var(--neg)' };
}
function fmtPct(v, forCard) {
  if (v==null) return forCard ? `<span class="card-pct-val na">—</span>` : `<span class="na">—</span>`;
  const c = pctColor(v), sign = v>0?'+':'';
  const txt = `${sign}${v.toFixed(2)}%`;
  const style = `background:${c.bg};color:${c.fg}`;
  return forCard ? `<span class="card-pct-val" style="${style}">${txt}</span>` : `<span class="pct" style="${style}">${txt}</span>`;
}
function fmtNav(v, lbl) {
  if (v==null) return '<span class="na">—</span>';
  return `<span class="nav-val">${v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:4})}</span><br><span class="nav-lbl">${esc(trNavLbl(lbl))}</span>`;
}
function fmtDate(v) {
  if (!v) return '<span class="na">—</span>';
  try {
    const d = new Date(v);
    if (isNaN(d)) return v;
    return dtf({ day: '2-digit', month: 'short', year: 'numeric' }).format(d);
  } catch { return v; }
}
function esc(s) {
  if (!s) return '';
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function momCls(m) {
  if (!m) return '';
  const u = m.toUpperCase();
  if (u.includes('STRONG')) return 'mom-strong';
  if (u.includes('RISING')) return 'mom-rising';
  if (u.includes('FADING')) return 'mom-fading';
  if (u.includes('NEUTRAL')) return 'mom-neutral';
  if (u.includes('RECOVER')) return 'mom-recovery';
  if (u.includes('DOWNTREND')) return 'mom-downtrend';
  if (u.includes('NO DATA')) return 'mom-nodata';
  return 'mom-neutral';
}
function momKey(m) {
  if (!m) return '';
  const u = m.toUpperCase();
  if (u.includes('STRONG')) return 'Strong';
  if (u.includes('RISING')) return 'Rising';
  if (u.includes('FADING')) return 'Fading';
  if (u.includes('NEUTRAL')) return 'Neutral';
  if (u.includes('RECOVER')) return 'Recovery';
  if (u.includes('DOWNTREND')) return 'Downtrend';
  if (u.includes('NO DATA')) return 'NoData';
  return '';
}
function fmtMom(m) {
  if (!m) return '<span class="na">—</span>';
  const key = momKey(m);
  if (key === 'NoData') return `<span class="na" title="${escAttr(t('momNoDataNote'))}">—</span>`;
  return `<span class="mom-badge ${momCls(m)}" data-mom="${key}">${esc(trMom(m))}</span>`;
}
function fmtType(cat) {
  if (!cat) return '<span class="na">—</span>';
  const cls = cat === 'ETF' ? 'type-etf' : 'type-mf';
  return `<span class="type-tag ${cls}">${esc(trType(cat))}</span>`;
}
function fmtStyle(style) {
  if (!style) return `<span class="style-tag style-unknown">${t('noData')}</span>`;
  const cls = style === 'Active' ? 'style-active' : 'style-passive';
  return `<span class="style-tag ${cls}">${esc(trStyle(style))}</span>`;
}

// ── Searchable Select ─────────────────────────────────────────
let ssHandles = {};

function initSS(funds) {
  const classes = [...new Set(funds.map(f => f.classification).filter(Boolean))].sort();
  const types = [...new Set(funds.map(f => f.category).filter(Boolean))].sort();
  const styles = [...new Set(funds.map(f => f.style).filter(Boolean))].sort();

  function onClsChange(clsSet) { selCls = clsSet; render(); }
  function onHLChange(hlSet) { selHL = hlSet; render(); }
  function onFHChange(fhSet) { selFH = fhSet; render(); }
  function onTypeChange(typeSet) { selType = typeSet; render(); }
  function onStyleChange(styleSet) { selStyle = styleSet; render(); }

  // Option values are stable keys; labels are looked up in the current language
  const hlOptions = ['rec', 'mon'];
  const hlLabel = k => t(k === 'rec' ? 'hlRec' : 'hlMon');
  const fhOptions = ['today', 'next', 'week', 'nextweek'];
  const fhLabel = k => ({
    today:    () => t('fhToday', { d: fmtHolidayDate(HOLIDAY_TODAY_STR) }),
    next:     () => t('fhNext', { d: fmtHolidayDate(HOLIDAY_NEXT_STR) }),
    week:     () => t('fhWeek', { d: fmtDateRange(HOLIDAY_WEEK_START_STR, HOLIDAY_WEEK_END_STR) }),
    nextweek: () => t('fhNextWeek', { d: fmtDateRange(HOLIDAY_NEXTWEEK_START_STR, HOLIDAY_NEXTWEEK_END_STR) })
  })[k]();

  function makeSS(inputId, ddId, searchId, listId, opts, onSel, phKey, labelOf = v => v, maxSel = 0) {
    let cur = new Set();
    const input  = document.getElementById(inputId);
    const dd     = document.getElementById(ddId);
    const search = document.getElementById(searchId);
    const list   = document.getElementById(listId);

    function updateLabel() {
      input.placeholder = t(phKey);
      if (cur.size === 0) { input.value = ''; }
      else if (cur.size === 1) { input.value = labelOf([...cur][0]); }
      else { input.value = t('nSelected', { n: cur.size }); }
    }

    function renderOpts(filter) {
      list.innerHTML = '';
      // "All" row (clears selection)
      const allEl = document.createElement('div');
      allEl.className = 'ss-option' + (cur.size === 0 ? ' selected' : '');
      allEl.innerHTML = `<span class="ss-check">${cur.size === 0 ? '✓' : ''}</span>${t('all')}`;
      allEl.onclick = (e) => { e.stopPropagation(); cur.clear(); updateLabel(); renderOpts(search.value); onSel(cur); };
      list.appendChild(allEl);

      const f = (filter || '').toLowerCase();
      opts.filter(o => !f || labelOf(o).toLowerCase().includes(f) || String(o).toLowerCase().includes(f)).forEach(o => {
        const on = cur.has(o);
        const el = document.createElement('div');
        el.className = 'ss-option' + (on ? ' selected' : '');
        el.innerHTML = `<span class="ss-check">${on ? '✓' : ''}</span>${esc(labelOf(o))}`;
        el.onclick = (e) => {
          e.stopPropagation();
          if (!cur.has(o) && maxSel && cur.size >= maxSel) { showToast(t('maxGrp')); return; }
          if (cur.has(o)) cur.delete(o); else cur.add(o);
          updateLabel(); renderOpts(search.value); onSel(cur);
        };
        list.appendChild(el);
      });
    }

    function openDD() {
      const rect = input.getBoundingClientRect();
      dd.style.top = (rect.bottom + 4) + 'px';
      dd.style.left = rect.left + 'px';
      dd.style.width = rect.width + 'px';
      dd.classList.add('open'); input.classList.add('open');
      search.value = ''; renderOpts(''); search.focus();
    }
    input.addEventListener('click', e => {
      e.stopPropagation();
      const wasOpen = dd.classList.contains('open');
      document.querySelectorAll('.ss-dropdown').forEach(d => d.classList.remove('open'));
      document.querySelectorAll('.ss-input').forEach(i => i.classList.remove('open'));
      if (!wasOpen) openDD();
    });
    search.addEventListener('input', () => renderOpts(search.value));
    search.addEventListener('click', e => e.stopPropagation());
    renderOpts('');
    updateLabel();
    return {
      relabel: () => { updateLabel(); renderOpts(search.value); },
      rebuild: (newOpts) => {
        opts = newOpts;
        cur = new Set([...cur].filter(v => newOpts.includes(v)));
        updateLabel(); renderOpts('');
      },
      reset: () => { cur.clear(); updateLabel(); renderOpts(''); },
      setVal: (vals) => { cur = new Set(vals); updateLabel(); renderOpts(search.value); },
      getVal: () => cur
    };
  }

  ssHandles.type   = makeSS('ss-type-input',   'ss-type-dd',   'ss-type-search',   'ss-type-list',   types,     onTypeChange,  'phTypes',  trType);
  ssHandles.style  = makeSS('ss-style-input',  'ss-style-dd',  'ss-style-search',  'ss-style-list',  styles,    onStyleChange, 'phStyles', trStyle);
  ssHandles.cls    = makeSS('ss-cls-input',    'ss-cls-dd',    'ss-cls-search',    'ss-cls-list',    classes,   onClsChange,   'phCls',    trCls);
  ssHandles.hl     = makeSS('ss-hl-input',     'ss-hl-dd',     'ss-hl-search',     'ss-hl-list',     hlOptions, onHLChange,    'phHL',     hlLabel);
  ssHandles.fh     = makeSS('ss-fh-input',     'ss-fh-dd',     'ss-fh-search',     'ss-fh-list',     fhOptions, onFHChange,    'phFH',     fhLabel);
  ssHandles.mtype  = makeSS('ss-mtype-input',  'ss-mtype-dd',  'ss-mtype-search',  'ss-mtype-list',  types,     onTypeChange,  'phTypes',  trType);
  ssHandles.mstyle = makeSS('ss-mstyle-input', 'ss-mstyle-dd', 'ss-mstyle-search', 'ss-mstyle-list', styles,    onStyleChange, 'phStyles', trStyle);
  ssHandles.mcls   = makeSS('ss-mcls-input',   'ss-mcls-dd',   'ss-mcls-search',   'ss-mcls-list',   classes,   onClsChange,   'phCls',    trCls);
  ssHandles.mhl    = makeSS('ss-mhl-input',    'ss-mhl-dd',    'ss-mhl-search',    'ss-mhl-list',    hlOptions, onHLChange,    'phHL',     hlLabel);
  ssHandles.mfh    = makeSS('ss-mfh-input',    'ss-mfh-dd',    'ss-mfh-search',    'ss-mfh-list',    fhOptions, onFHChange,    'phFH',     fhLabel);
  // Overview map group picker (kept out of ssHandles so NAV filter resets don't clear it)
  ovGrpSS = makeSS('ss-grp-input', 'ss-grp-dd', 'ss-grp-search', 'ss-grp-list', classes, onGrpChange, 'phGrp', trCls, 3);

  if (!listenersOk) {
    document.getElementById('search').addEventListener('input', debounce(render, 120));
    function handleDocTap(e) {
      document.querySelectorAll('.ss-dropdown').forEach(d => d.classList.remove('open'));
      document.querySelectorAll('.ss-input').forEach(i => i.classList.remove('open'));
      // Only table badges (not filter buttons) open the tip
      const badge = e.target.closest('.mom-badge[data-mom]');
      if (badge) { showMomTip(badge, badge.dataset.mom); return; }
      if (e.target.closest('#mom-tip')) return;
      hideMomTip();
    }
    document.addEventListener('click', handleDocTap);
    document.addEventListener('touchend', (e) => {
      const badge = e.target.closest('.mom-badge[data-mom]');
      if (badge) {
        e.preventDefault();
        showMomTip(badge, badge.dataset.mom);
        return;
      }
      if (e.target.closest('#mom-tip')) return;
      hideMomTip();
    }, { passive: false });
    document.addEventListener('change', (e) => {
      if (e.target.classList.contains('row-chk') || e.target.classList.contains('card-chk')) {
        toggleCompare(e.target.dataset.id, e.target.checked);
      }
    });
    listenersOk = true;
  }
}

// ── Load data ─────────────────────────────────────────────────
let DATA_UPDATED = '';
let DATA_GEN = '';   // data.generated_at (ISO), used in saved file names
// Data "updated" date in the header — Gregorian year in both languages
function setHeaderDate() {
  const el = document.getElementById('upd-date');
  if (!DATA_UPDATED) return;
  const d = new Date(DATA_UPDATED);
  el.textContent = isNaN(d) ? DATA_UPDATED : dtf({ day: '2-digit', month: 'short', year: 'numeric' }).format(d);
}
// Coverage note shown at the top of the Fund Holiday filter dropdowns
function updateFhNotes() {
  const dates = Object.keys(HOL_BY_DATE).sort();
  const text = dates.length ? t('fhNote', { range: `${fmtHolidayDate(dates[0])} – ${fmtHolidayDate(dates[dates.length - 1])}` }) : '';
  document.querySelectorAll('.fh-note').forEach(n => { n.textContent = text; n.hidden = !text; });
}

// Daily NAVs of one fund, oldest first: up to 10 working days + the day before them (for the first % change).
// The export macro (v9) lines nav_hist up with nav_dates and stops at the fund's own latest date.
let HAS_HIST = false;
function navHist(dates, vals) {
  if (!Array.isArray(dates) || !Array.isArray(vals)) return [];
  return dates.map((d, i) => ({ d, v: vals[i] })).filter(x => typeof x.v === 'number' && x.v > 0).slice(-11);
}

async function load() {
  loadXlsx().catch(() => {});   // start the Excel reader download alongside the data
  try {
    let data;
    try {
      const res = await fetch('nav_data.json?t=' + Date.now());
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
    } catch {
      if (window.NAV_DATA) { data = window.NAV_DATA; }
      else throw new Error('No data source');
    }

    await loadFundHolidays();
    await loadHighlightLists();

    // Keep every fund code written in plain English characters (so S&P500 and CHALLENGE#1 count too);
    // skip Thai footer text and Excel errors such as #N/A or #REF!
    allFunds = (data.funds || []).filter(f =>
      f.mutual_fund && /^(?!#)[\x20-\x7E]+$/.test(f.mutual_fund.trim())
    ).map(f => ({
      ...f,
      thematic:   getThematic(f.mutual_fund),
      recommend:  checkHL(f.mutual_fund, RECOMMEND_CODES),
      recSince:   recSinceOf(f.mutual_fund),
      monthly:    checkHL(f.mutual_fund, MONTHLY_CODES),
      holiday:    getHolidayCaution(f.mutual_fund),
      hist:       navHist(data.nav_dates, f.nav_hist)
    }));
    HAS_HIST = allFunds.some(f => f.hist.length > 1);   // false with data files from before macro v9: the 10-day parts stay hidden
    document.body.classList.toggle('has-h10', HAS_HIST);

    document.getElementById('total-funds').textContent = allFunds.length;
    DATA_UPDATED = data.updated || '';
    DATA_GEN = data.generated_at || '';
    MKT = data.market || null;
    renderMarket();
    setHeaderDate();
    updateFhNotes();

    initSS(allFunds);
    render();
    renderFeatureCards();
    initHolidayData();
    if (currentTab === 'holiday') renderHolidayCal();
    if (currentTab === 'diy' && window.PF) window.PF.render();
    if (currentTab === 'breadth' && window.BR) window.BR.render();
    if (currentTab === 'peer' && window.PR) window.PR.render();

  } catch (e) {
    document.getElementById('maintenance-overlay').style.display = 'flex';
  }
}

// ── Tabs ──────────────────────────────────────────────────────
let currentTab = 'nav';
// DIY Portfolio lives in assets/portfolio.js and is fetched only the first time its tab
// (or "Add to DIY portfolio") is used, so the main page loads as fast as before.
let pfLoading = null;
function loadPortfolio() {
  if (window.PF) return Promise.resolve(window.PF);
  if (!pfLoading) pfLoading = new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = 'assets/portfolio.js?v=4.11';
    sc.onload = () => { if (window.PF) res(window.PF); else { pfLoading = null; sc.remove(); rej(new Error('portfolio.js loaded but did not start')); } };
    sc.onerror = () => { pfLoading = null; sc.remove(); rej(new Error('assets/portfolio.js not found (upload it to the assets folder)')); };
    document.head.appendChild(sc);
  });
  return pfLoading;
}
// Market Breadth lives in assets/breadth.js, fetched the first time its tab opens.
let brLoading = null;
function loadBreadth() {
  if (window.BR) return Promise.resolve(window.BR);
  if (!brLoading) brLoading = new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = 'assets/breadth.js?v=4.11';
    sc.onload = () => { if (window.BR) res(window.BR); else { brLoading = null; sc.remove(); rej(new Error('breadth.js loaded but did not start')); } };
    sc.onerror = () => { brLoading = null; sc.remove(); rej(new Error('assets/breadth.js not found (upload it to the assets folder)')); };
    document.head.appendChild(sc);
  });
  return brLoading;
}
// Peer Ranking lives in assets/peers.js, fetched the first time its tab opens.
let prLoading = null;
function loadPeers() {
  if (window.PR) return Promise.resolve(window.PR);
  if (!prLoading) prLoading = new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = 'assets/peers.js?v=4.11';
    sc.onload = () => { if (window.PR) res(window.PR); else { prLoading = null; sc.remove(); rej(new Error('peers.js loaded but did not start')); } };
    sc.onerror = () => { prLoading = null; sc.remove(); rej(new Error('assets/peers.js not found (upload it to the assets folder)')); };
    document.head.appendChild(sc);
  });
  return prLoading;
}
function pfHas(id) {
  if (window.PF) return window.PF.has(id);
  try { return ((JSON.parse(localStorage.getItem('navPf') || '{}') || {}).items || []).some(x => x.id === id); } catch { return false; }
}

function switchTab(tab) {
  if (!['overview', 'breadth', 'nav', 'peer', 'diy', 'holiday'].includes(tab)) tab = 'overview';
  currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => {
    const on = b.dataset.tab === tab;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on);
  });
  document.getElementById('tab-overview').hidden = tab !== 'overview';
  document.getElementById('tab-nav').hidden = tab !== 'nav';
  document.getElementById('tab-holiday').hidden = tab !== 'holiday';
  document.getElementById('tab-diy').hidden = tab !== 'diy';
  const brEl = document.getElementById('tab-breadth');   // guard: an old cached index.html has no Breadth tab
  if (brEl) brEl.hidden = tab !== 'breadth';
  const prEl = document.getElementById('tab-peer');      // same guard for Peer Ranking
  if (prEl) prEl.hidden = tab !== 'peer';
  if (tab !== 'breadth' && window.BR) window.BR.close();
  document.body.classList.toggle('on-diy-tab', tab === 'diy');
  document.body.classList.toggle('on-holiday-tab', tab === 'holiday');
  document.body.classList.toggle('on-overview-tab', tab === 'overview');
  if (tab !== 'nav') closeDetail();
  history.replaceState(null, '', tab === 'overview' ? location.pathname + location.search : '#' + tab);
  if (tab === 'holiday') {
    renderHolidayCal();
  } else if (tab === 'diy') {
    loadPortfolio().then(pf => { if (currentTab === 'diy') pf.render(); })
      .catch(err => {
        console.error('DIY portfolio:', err);
        document.getElementById('tab-diy').innerHTML = `<div class="ov-empty">${esc(t('pfLoadErr'))}<br><small style="opacity:.7">${esc(String(err && err.message || err))}</small></div>`;
      });
  } else if (tab === 'breadth') {
    loadBreadth().then(br => { if (currentTab === 'breadth') br.render(); })
      .catch(err => {
        console.error('Market Breadth:', err);
        document.getElementById('tab-breadth').innerHTML = `<div class="ov-empty">${esc(t('brLoadErr'))}<br><small style="opacity:.7">${esc(String(err && err.message || err))}</small></div>`;
      });
  } else if (tab === 'peer') {
    loadPeers().then(pr => { if (currentTab === 'peer') pr.render(); })
      .catch(err => {
        console.error('Peer Ranking:', err);
        if (prEl) prEl.innerHTML = `<div class="ov-empty">${esc(t('prLoadErr'))}<br><small style="opacity:.7">${esc(String(err && err.message || err))}</small></div>`;
      });
  } else if (tab === 'overview') {
    if (allFunds.length) renderFeatureCards();
  } else {
    updateStickyOffset();
    if (allFunds.length) render();
  }
  window.scrollTo(0, 0);
}

// ── Light / dark theme (follows the system until the user picks one) ──
function toggleTheme() {
  const root = document.documentElement;
  const isDark = root.dataset.theme
    ? root.dataset.theme === 'dark'
    : window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = isDark ? 'light' : 'dark';
  try { localStorage.setItem('navTheme', root.dataset.theme); } catch {}
}

// ── Keyboard: "/" jumps to search, Esc leaves it ──
document.addEventListener('keydown', e => {
  const el = document.activeElement;
  const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
  if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    const target = document.getElementById(currentTab === 'holiday' ? 'hol-search' : 'search');
    target.focus(); target.select();
  } else if (e.key === 'Escape' && typing && (el.id === 'search' || el.id === 'hol-search')) {
    el.blur();
  }
});

function pctTxt(v) {
  if (v == null) return '—';
  return `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)}%`;
}
function pctCls(v) {
  if (v == null || Math.abs(v) < 0.005) return 'zero-t';
  return v > 0 ? 'pos-t' : 'neg-t';
}
function navTxt(v) {
  return v != null ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '—';
}
function fundById(id) { return allFunds.find(f => f.id === id); }

// ── Ctrl+K quick search ──
let cmdkIdx = 0, cmdkRes = [];
function openCmdk() {
  if (!allFunds.length) return;
  document.getElementById('cmdk').hidden = false;
  const inp = document.getElementById('cmdk-input');
  inp.value = '';
  cmdkSearch();
  setTimeout(() => inp.focus(), 0);
}
function closeCmdk() { document.getElementById('cmdk').hidden = true; }
function cmdkSearch() {
  const q = document.getElementById('cmdk-input').value.toLowerCase().trim();
  let res;
  if (!q) {
    res = allFunds.filter(f => f.recommend || f.monthly).slice(0, 8);
  } else {
    res = allFunds.map(f => {
      const c = (f.mutual_fund || '').toLowerCase(), n = (f.fund_name || '').toLowerCase();
      const s = c.startsWith(q) ? 3 : c.includes(q) ? 2 : n.includes(q) ? 1 : 0;
      return { f, s };
    }).filter(x => x.s).sort((a, b) => b.s - a.s || a.f.mutual_fund.localeCompare(b.f.mutual_fund)).slice(0, 8).map(x => x.f);
  }
  cmdkRes = res; cmdkIdx = 0;
  drawCmdk();
}
function drawCmdk() {
  const box = document.getElementById('cmdk-list');
  if (!cmdkRes.length) { box.innerHTML = `<div class="cmdk-empty">${t('cmdkNone')}</div>`; return; }
  box.innerHTML = cmdkRes.map((f, i) => `<div class="cmdk-item${i === cmdkIdx ? ' on' : ''}" data-i="${i}">
      <div style="min-width:0"><div class="cmdk-code">${esc(f.mutual_fund)}</div><div class="cmdk-name">${esc(f.fund_name)}</div></div>
      <div class="cmdk-ret ${pctCls(f.pct1m)}">${pctTxt(f.pct1m)} <span class="fl-nav">1M</span></div>
    </div>`).join('');
}
function cmdkPick(i) {
  const f = cmdkRes[i];
  if (!f) return;
  closeCmdk();
  selectFund(f.id);
}
