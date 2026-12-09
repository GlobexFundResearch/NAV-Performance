// GBS Fund Dashboard v4.6 — assets/export.js
// Save the fund detail panel or the compare view as a high-resolution PNG, an A4 PDF, or a
// copied image. Loaded only the first time "Save" is used (loadExport() in nav-report.js), and it
// fetches its two libraries (html-to-image, jsPDF) only then, so the main page stays as fast as before.
// Output: white page with a GBS header (logo, data date) and a footer (investor warning, source,
// "Internal use only"), in the language currently shown on the site.
(() => {
  const LIB_IMG = 'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js';
  const LIB_PDF = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js';
  const SCALE = 3;                 // pixel ratio: 3× the on-screen size
  const W_DETAIL = 600, W_COMPARE = 880;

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
.xp-sheet .cmp-wrap { overflow: visible; }
.xp-sheet .cmp-name { max-width: none; }
.xp-sheet tr[data-pick] { cursor: default; }
`;
  document.head.appendChild(st);

  // Copy of what the panel shows now, laid out on a white sheet off-screen.
  function build() {
    const fd = document.getElementById('fd');
    const cmp = compareMode;
    const sheet = document.createElement('div');
    sheet.className = 'xp-light xp-sheet';
    sheet.style.width = (cmp ? W_COMPARE : W_DETAIL) + 'px';
    const mark = document.querySelector('.brand-mark');
    const date = (document.getElementById('upd-date') || {}).textContent || '';
    sheet.innerHTML = `
      <div class="xp-head"><span class="xp-mark">${mark ? mark.innerHTML : ''}</span>
        <span class="xp-title">GBS Fund Dashboard</span><span class="xp-tag">${esc(t('internal'))}</span>
        <span class="xp-date">${date ? esc(t('xpAsOf', { d: date })) : ''}</span></div>
      <div class="xp-body"></div>
      <div class="xp-foot">${esc(t('invWarn'))}<br><b>${esc(t('source'))}</b> · ${esc(t('createdBy'))} · ${esc(t('internal'))}</div>`;
    const body = sheet.querySelector('.xp-body');
    fd.childNodes.forEach(n => body.appendChild(n.cloneNode(true)));
    document.body.appendChild(sheet);
    // wide tables (compare with many columns) scroll on screen; in the file, widen the page instead
    sheet.querySelectorAll('table').forEach(tb => {
      const over = tb.scrollWidth - tb.parentElement.clientWidth;
      if (over > 0) sheet.style.width = (parseFloat(sheet.style.width) + over + 8) + 'px';
    });

    const day = (DATA_GEN || new Date().toISOString()).slice(0, 10);
    const safe = s => String(s || '').replace(/[^A-Za-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
    let name;
    if (cmp) name = `GBS_Compare_${selectedIds.size}-funds_${day}`;
    else { const f = fundById(curId); name = `GBS_${safe(f ? f.mutual_fund.split(' / ')[0] : 'Fund')}_${day}`; }
    // safe page-break points (css px from the sheet top): between the sheet's sections
    const top = sheet.getBoundingClientRect().top;
    const breaks = [...sheet.querySelectorAll('.xp-body > *, .xp-foot')].map(el => el.getBoundingClientRect().top - top);
    return { sheet, name, breaks };
  }

  let fontCSS = null;   // embedded web fonts, worked out once per page visit
  async function render() {
    await lib(LIB_IMG);
    const job = build();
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

  async function png() {
    const { canvas, name } = await render();
    const url = URL.createObjectURL(await toBlob(canvas));
    download(url, name + '.png');
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function copy() {
    const { canvas } = await render();
    return toBlob(canvas);
  }

  // A4 with 10 mm margins; wide views go landscape. Long content continues on the next page,
  // breaking between sections rather than through a line of text.
  async function pdf() {
    const [{ canvas, name, breaks }] = await Promise.all([render(), lib(LIB_PDF)]);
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
  window.XP = { make: kind => (kind === 'pdf' ? pdf() : kind === 'copy' ? copy() : png()) };
})();
