// GBS Fund Dashboard v4.11 — assets/export.js
// Save the fund detail panel, the compare view, the DIY portfolio, Market Breadth or Peer Ranking page as a high-resolution PNG, an A4 PDF, or a
// copied image. Loaded only the first time "Save" is used (loadExport() in nav-report.js), and it
// fetches its two libraries (html-to-image, jsPDF) only then, so the main page stays as fast as before.
// Output: white page with a GBS header (logo, data date) and a footer (investor warning, source,
// "Internal use only"), in the language currently shown on the site.
(() => {
  const LIB_IMG = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js';
  const LIB_PDF = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js';
  const SCALE = 3;                 // pixel ratio: 3× the on-screen size
  const W_DETAIL = 600, W_COMPARE = 880, W_DIY = 960, W_BREADTH = 1040, W_PEER = 1160;

  const libs = {};
  const lib = src => libs[src] || (libs[src] = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = res;
    s.onerror = () => { delete libs[src]; s.remove(); rej(new Error('library failed to load')); };
    document.head.appendChild(s);
  }));

  const st = document.createElement('style');
  st.textContent = `
.xp-sheet { position: fixed; left: -10000px; top: 0; z-index: -1; background: #fff; color: var(--text);
  font-family: 'Prompt', 'Segoe UI', system-ui, sans-serif; font-size: 14px; line-height: 1.45; padding: 26px 28px 20px; }
.xp-head { display: flex; align-items: center; gap: 10px; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 1px solid var(--border); }
.xp-mark { width: 26px; height: 26px; border-radius: 7px; background: var(--accent); color: #fff; display: grid; place-items: center; flex: none; }
.xp-mark .ico { width: 16px; height: 16px; }
.xp-title { font-size: 15px; font-weight: 600; }
.xp-tag { font-size: 11px; font-weight: 500; color: var(--warn); background: var(--warn-bg); border-radius: 4px; padding: 1px 6px; }
.xp-date { margin-left: auto; font-size: 12px; color: var(--muted); white-space: nowrap; }
.xp-foot { margin-top: 18px; padding-top: 10px; border-top: 1px solid var(--border); font-size: 10.5px; line-height: 1.55; color: var(--muted); }
.xp-foot b { font-weight: 500; color: var(--text-2); }
.xp-sheet .fd-close, .xp-sheet .fd-actions, .xp-sheet .fd-warn, .xp-sheet .xp-dd { display: none !important; }
.xp-sheet .h10-tip, .xp-sheet .h10-vl, .xp-sheet .h10-on { display: none !important; }
.xp-sheet .h10-t tr.hi { background: none; }
.xp-sheet .c10-l { display: flex; } .xp-sheet .c10-l .full { display: block; } .xp-sheet .c10-l .shrt { display: none; } .xp-sheet .c10-l b { margin-left: 0; }
.xp-sheet .cmp-wrap { overflow: visible; }
.xp-sheet .cmp-name { max-width: none; }
.xp-sheet tr[data-pick] { cursor: default; }
/* DIY page: a clean report — no chips, search, sliders or remove buttons; inputs read as plain text */
.xp-sheet .pf-page { padding: 0; max-width: none; }
.xp-sheet .pf-picks, .xp-sheet .pf-tools, .xp-sheet .pf-hint, .xp-sheet .pf-x, .xp-sheet .pf-lk,
.xp-sheet .pf-row input[type=range], .xp-sheet .pf-rh > span:nth-child(4), .xp-sheet .pf-rh > span:nth-child(6) { display: none !important; }
.xp-sheet .pf-row { grid-template-columns: 10px minmax(0, 1fr) 70px 130px !important; row-gap: 0 !important; }
.xp-sheet .pf-row > * { grid-column: auto !important; grid-row: auto !important; }
.xp-sheet .pf-row .pf-num { text-align: right !important; color: var(--text) !important; font-size: 12.5px !important; }
.xp-sheet .pf-row.pf-rh { display: grid !important; }
.xp-sheet .pf-wc { justify-self: end; }
.xp-sheet .pf-wc { gap: 1px !important; }
.xp-sheet .pf-wc .pf-w { width: 2.1em; text-align: right; }
.xp-sheet .pf-wc::after { content: '%'; font-size: 12.5px; }
.xp-sheet input { border: 0 !important; background: transparent !important; box-shadow: none !important; padding: 0 !important; color: var(--text) !important; -moz-appearance: textfield; }
.xp-sheet input::-webkit-inner-spin-button { display: none; }
.xp-sheet .pf-mets { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
.xp-sheet .pf-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
/* Market Breadth page: filters become one line of text, the group table shows every row */
.xp-sheet .br-page { padding: 0; max-width: none; }
.xp-sheet .br-fbar, .xp-sheet .br-dr, .xp-sheet .br-dbg { display: none !important; }
.xp-sheet .br-fsum { display: block !important; }
.xp-sheet .br-tbw { max-height: none !important; overflow: visible !important; }
.xp-sheet .br-top { grid-template-columns: 280px minmax(0, 1fr) !important; }
.xp-sheet .br-g4 { grid-template-columns: repeat(4, minmax(0, 1fr)) !important; }
.xp-sheet .br-row { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
.xp-sheet .br-tb th:first-child, .xp-sheet .br-tb td:first-child { position: static; }
/* Peer Ranking page: always the desktop layout, group name as text, no opened row */
.xp-sheet .pr-page { padding: 0; max-width: none; }
.xp-sheet .pr-bar, .xp-sheet .pr-cards, .xp-sheet .pr-tb tr.ex { display: none !important; }
.xp-sheet .pr-fsum { display: block !important; }
.xp-sheet .pr-top { display: grid !important; }
.xp-sheet .pr-box { display: block !important; }
.xp-sheet .pr-scroll { overflow: visible; }
.xp-sheet .pr-tb { min-width: 0; }
.xp-sheet .pr-tb .c-rk { width: 56px; } .xp-sheet .pr-tb .c-sc { width: 146px; } .xp-sheet .pr-tb .c-dm { width: 122px; } .xp-sheet .pr-tb .c-mo { width: 148px; }
.xp-sheet .pr-skip > div { grid-template-columns: minmax(0, 1fr) auto !important; }
.xp-sheet .pr-info summary { list-style: none; }
`;
  document.head.appendChild(st);

  // Copy of what the panel shows now, laid out on a white sheet off-screen.
  // src: 'fd' = fund detail or compare view, 'diy' = DIY portfolio page, 'breadth' = Market Breadth page, 'peer' = Peer Ranking page
  function build(src) {
    const br = src === 'breadth';
    const diy = src === 'diy';
    const pr = src === 'peer';
    const page = diy || br || pr;
    const from = pr ? document.querySelector('#tab-peer .pr-page') : br ? document.querySelector('#tab-breadth .br-page') : diy ? document.querySelector('#tab-diy .pf-page') : document.getElementById('fd');
    const cmp = !page && compareMode;
    if (!page) { h10Mark(null); c10Mark(null); }   // charts back to their last day before copying
    const sheet = document.createElement('div');
    sheet.className = 'xp-light xp-sheet';
    sheet.style.width = (pr ? W_PEER : br ? W_BREADTH : diy ? W_DIY : cmp ? W_COMPARE : W_DETAIL) + 'px';
    const mark = document.querySelector('.brand-mark');
    const date = (document.getElementById('upd-date') || {}).textContent || '';
    sheet.innerHTML = `
      <div class="xp-head"><span class="xp-mark">${mark ? mark.innerHTML : ''}</span>
        <span class="xp-title">GBS Fund Dashboard</span><span class="xp-tag">${esc(t('internal'))}</span>
        <span class="xp-date">${date ? esc(t('xpAsOf', { d: date })) : ''}</span></div>
      <div class="xp-body"></div>
      <div class="xp-foot">${esc(t('invWarn'))}<br><b>${esc(t('source'))}</b> · ${esc(t('createdBy'))} · ${esc(t('internal'))}</div>`;
    const body = sheet.querySelector('.xp-body');
    if (page) {
      const copy = from.cloneNode(true);
      copy.querySelectorAll('input').forEach((el, i) => { el.setAttribute('value', from.querySelectorAll('input')[i].value); });
      copy.querySelectorAll('details').forEach(d => { d.open = true; });
      body.appendChild(copy);
    } else from.childNodes.forEach(n => body.appendChild(n.cloneNode(true)));
    document.body.appendChild(sheet);
    // wide tables (compare with many columns) scroll on screen; in the file, widen the page instead
    sheet.querySelectorAll('table').forEach(tb => {
      const over = tb.scrollWidth - tb.parentElement.clientWidth;
      if (over > 0) sheet.style.width = (parseFloat(sheet.style.width) + over + 8) + 'px';
    });

    const day = (DATA_GEN || new Date().toISOString()).slice(0, 10);
    const safe = s => String(s || '').replace(/[^A-Za-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
    let name;
    if (pr) name = `GBS_Peer-Ranking_${safe(document.getElementById('pr-grp').value)}_${day}`;
    else if (br) name = `GBS_Market-Breadth_${day}`;
    else if (diy) name = `GBS_DIY-Portfolio_${day}`;
    else if (cmp) name = `GBS_Compare_${selectedIds.size}-funds_${day}`;
    else { const f = fundById(curId); name = `GBS_${safe(f ? f.mutual_fund.split(' / ')[0] : 'Fund')}_${day}`; }
    // safe page-break points (css px from the sheet top): between the sheet's sections
    const top = sheet.getBoundingClientRect().top;
    const sel = pr ? '.pr-page > *, .pr-tb tbody tr.f, .pr-skip > div, .xp-foot' : br ? '.br-page > *, .br-row > *, .br-tb tbody tr:nth-child(10n), .xp-foot' : diy ? '.pf-page > *, .pf-grid > .pf-card, .pf-method > *, .xp-foot' : '.xp-body > *, .xp-foot';
    const breaks = [...sheet.querySelectorAll(sel)].map(el => el.getBoundingClientRect().top - top);
    return { sheet, name, breaks };
  }

  let fontCSS = null;   // embedded web fonts, worked out once per page visit
  async function render(src) {
    await lib(LIB_IMG);
    const job = build(src);
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      if (fontCSS == null) fontCSS = await htmlToImage.getFontEmbedCSS(job.sheet).catch(() => '');
      const canvas = await htmlToImage.toCanvas(job.sheet, {
        pixelRatio: SCALE, backgroundColor: '#ffffff', fontEmbedCSS: fontCSS,
        style: { position: 'static', left: '0', top: '0', zIndex: 'auto' },
      });
      return { ...job, canvas };
    } finally { job.sheet.remove(); }
  }

  function download(href, name) {
    const a = document.createElement('a');
    a.href = href; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }
  const toBlob = c => new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('toBlob'))), 'image/png'));

  async function png(src) {
    const { canvas, name } = await render(src);
    const url = URL.createObjectURL(await toBlob(canvas));
    download(url, name + '.png');
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function copy(src) {
    const { canvas } = await render(src);
    return toBlob(canvas);
  }

  // A4 with 10 mm margins; wide views go landscape. Long content continues on the next page,
  // breaking between sections rather than through a line of text.
  async function pdf(src) {
    const [{ canvas, name, breaks }] = await Promise.all([render(src), lib(LIB_PDF)]);
    const { jsPDF } = window.jspdf;
    const W = canvas.width, H = canvas.height;
    const land = W > H * 1.05;
    const doc = new jsPDF({ orientation: land ? 'l' : 'p', unit: 'mm', format: 'a4', compress: true });
    const pw = doc.internal.pageSize.getWidth(), ph = doc.internal.pageSize.getHeight(), m = 10;
    const mmPerPx = (pw - 2 * m) / W;
    const pageH = Math.floor((ph - 2 * m) / mmPerPx);
    const cuts = breaks.map(y => Math.round(y * SCALE)).filter(y => y > 0 && y < H);
    for (let y = 0, first = true; y < H; first = false) {
      let end = Math.min(H, y + pageH);
      if (end < H) { const b = cuts.filter(c => c > y + pageH * 0.4 && c <= end).pop(); if (b) end = b; }
      const h = end - y, part = document.createElement('canvas');
      part.width = W; part.height = h;
      const g = part.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, h);
      g.drawImage(canvas, 0, y, W, h, 0, 0, W, h);
      if (!first) doc.addPage();
      doc.addImage(part.toDataURL('image/png'), 'PNG', m, m, W * mmPerPx, h * mmPerPx, undefined, 'FAST');
      y = end;
    }
    doc.save(name + '.pdf');
  }

  // kind: 'png' | 'pdf' → saves the file; 'copy' → resolves to a PNG Blob for the clipboard
  // src: 'fd' (fund detail / compare, default), 'diy', 'breadth' or 'peer'
  window.XP = { make: (kind, src = 'fd') => (kind === 'pdf' ? pdf(src) : kind === 'copy' ? copy(src) : png(src)) };
})();
