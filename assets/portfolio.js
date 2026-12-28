/* ============================================================
   DIY Portfolio (Lite) — loaded on demand when the "DIY" tab opens,
   so the main page loads exactly as before.
   Uses only nav_data.json fields that already exist:
     returns  pctmtd / pct1w / pct1m / pct3m / pct1y   (exact, weighted)
     risk     vol1y (estimate), mdd3y (worst case)      (approximate)
   Relies on globals from index.html: allFunds, LANG, I18N, t(), esc(), escAttr(),
   trCls(), trMom(), momKey(), fundHolidays(), fmtHolidayDate(), showToast(), FUND_HOLIDAYS.
   ============================================================ */
(function () {
  'use strict';

  // ── i18n (merged into the page dictionary) ──
  Object.assign(I18N.en, {
    pfTitle: 'DIY Portfolio', pfLite: 'Lite',
    pfAmount: 'Investment amount (THB)',
    pfCcyNote: "Returns are based on the master fund's units, in the currency of the country where it is registered (e.g. USD). Exchange-rate effects versus THB are not included.",
    pfPicks: 'Selected by GBS Fund Research', pfPicksSub: 'Select funds to add to your portfolio · 1-year return',
    pfPicksCnt: '{n} selected', pfAddAll: 'Add all', pfShowAll: 'Show all', pfShowLess: 'Show less',
    pfFunds: 'Funds in portfolio', pfSum: 'Total {n}%', pfSumBad: 'Total {n}% (should be 100%)',
    pfColFund: 'Fund', pfColW: 'Weight', pfColAmt: 'Amount',
    pfLocked: 'Locked at this weight · click to unlock', pfUnlocked: 'Shares the rest equally · click to lock',
    pfLockHint: 'Funds you edit are locked; the unlocked funds share the rest equally so the total stays 100%.',
    pfSearch: 'Search and add a fund (code or name)', pfEqual: 'Split equally', pfLink: 'Copy portfolio link', pfClear: 'Clear',
    pfLinkCopied: 'Portfolio link copied', pfLinkOpened: 'Opened portfolio from link', pfAdded: 'Added to DIY portfolio', pfFull: 'Maximum {n} funds',
    pfEmptyH: 'Build your own portfolio', pfEmptyP: 'Search for funds above, or use "Add to DIY portfolio" in any fund’s detail panel.',
    pfPeriod: 'Period',
    pfRet: 'Portfolio return {p}', pfGain: 'Gain {v} THB', pfLoss: 'Loss {v} THB',
    pfVol: '1Y volatility (est.)', pfVolMax: 'At most {v}%',
    pfMdd: 'Max drawdown (worst case)', pfMddAmt: '≈ {v} THB',
    pfSharpe: '1Y Sharpe (est.)', pfSharpeSub: '(1Y return − 2%) ÷ volatility',
    pfIncomplete: 'Incomplete data', pfMissing: 'No data: {c}',
    pfRetChart: 'Return {p}', pfPortfolio: 'Portfolio',
    pfMap: 'Risk vs return (1Y)', pfMapStar: 'Star = portfolio', pfMapX: '1Y volatility (%)', pfMapY: '1Y return (%)',
    pfAlloc: 'Allocation by fund classification', pfEq: 'Equity {n}%', pfBd: 'Fixed income {n}%', pfMf: 'Mutual fund {n}%', pfEtf: 'ETF {n}%',
    pfMom: 'Portfolio momentum', pfWatch: 'Watch: {c}', pfMomOk: 'No fund in the portfolio is in Fading or Downtrend.',
    pfHol: 'Upcoming fund holidays', pfHolAll: 'All funds in the portfolio', pfHolNone: 'No upcoming holidays on file for these funds.',
    pfMethod: 'Portfolio return = each fund’s return × its weight (bought at the start of the period and held). Volatility is an estimate: the first figure assumes correlations by asset class (equity–equity 0.7, same classification 0.85, equity–fixed income 0.1, fixed income–fixed income 0.6); "at most" is the case where all funds move together. Max drawdown is the worst case where every fund hits its 3-year max drawdown at the same time.',
    pfExcl: 'Excluded from {m}: {c} (no data).'
  });
  Object.assign(I18N.th, {
    pfTitle: 'จัดพอร์ต DIY', pfLite: 'Lite',
    pfAmount: 'เงินลงทุน (บาท)',
    pfCcyNote: 'ผลตอบแทนอ้างอิงหน่วยลงทุนของกองทุนหลัก ซึ่งเป็นสกุลเงินตามประเทศที่จดทะเบียน (เช่น USD) ยังไม่รวมผลของอัตราแลกเปลี่ยนเทียบเงินบาท',
    pfPicks: 'กองทุนคัดสรรโดย GBS Fund Research', pfPicksSub: 'เลือกกองทุนเพื่อเพิ่มเข้าพอร์ต · ผลตอบแทนย้อนหลัง 1 ปี',
    pfPicksCnt: 'เลือกแล้ว {n} กอง', pfAddAll: 'เพิ่มทั้งหมด', pfShowAll: 'ดูทั้งหมด', pfShowLess: 'ย่อ',
    pfFunds: 'กองทุนในพอร์ต', pfSum: 'รวม {n}%', pfSumBad: 'รวม {n}% (ควรเป็น 100%)',
    pfColFund: 'กองทุน', pfColW: 'สัดส่วน', pfColAmt: 'จำนวนเงิน',
    pfLocked: 'ล็อคสัดส่วนนี้ไว้ · คลิกเพื่อปลดล็อค', pfUnlocked: 'แบ่งส่วนที่เหลือเท่ากัน · คลิกเพื่อล็อค',
    pfLockHint: 'กองที่แก้สัดส่วนแล้วจะถูกล็อคไว้ กองที่ยังไม่ล็อคจะแบ่งส่วนที่เหลือเท่ากัน รวมเป็น 100% เสมอ',
    pfSearch: 'ค้นหาและเพิ่มกองทุน (รหัสหรือชื่อ)', pfEqual: 'แบ่งเท่ากัน', pfLink: 'คัดลอกลิงก์พอร์ต', pfClear: 'ล้าง',
    pfLinkCopied: 'คัดลอกลิงก์พอร์ตแล้ว', pfLinkOpened: 'เปิดพอร์ตจากลิงก์แล้ว', pfAdded: 'เพิ่มเข้าพอร์ต DIY แล้ว', pfFull: 'เพิ่มได้สูงสุด {n} กอง',
    pfEmptyH: 'เริ่มจัดพอร์ตของคุณ', pfEmptyP: 'ค้นหากองทุนด้านบน หรือกด "เพิ่มเข้าพอร์ต DIY" ในหน้ารายละเอียดกองทุน',
    pfPeriod: 'ช่วงเวลา',
    pfRet: 'ผลตอบแทนพอร์ต {p}', pfGain: 'กำไร {v} บาท', pfLoss: 'ขาดทุน {v} บาท',
    pfVol: 'ความผันผวน 1Y (ประมาณ)', pfVolMax: 'ไม่เกิน {v}%',
    pfMdd: 'Max Drawdown (กรณีแย่สุด)', pfMddAmt: '≈ {v} บาท',
    pfSharpe: 'Sharpe 1Y (ประมาณ)', pfSharpeSub: '(ผลตอบแทน 1Y − 2%) ÷ ความผันผวน',
    pfIncomplete: 'ข้อมูลไม่ครบ', pfMissing: 'ไม่มีข้อมูล: {c}',
    pfRetChart: 'ผลตอบแทน {p}', pfPortfolio: 'พอร์ต',
    pfMap: 'ความเสี่ยงเทียบผลตอบแทน 1Y', pfMapStar: 'ดาว = พอร์ต', pfMapX: 'ความผันผวน 1Y (%)', pfMapY: 'ผลตอบแทน 1Y (%)',
    pfAlloc: 'สัดส่วนตามประเภทกองทุน', pfEq: 'หุ้น {n}%', pfBd: 'ตราสารหนี้ {n}%', pfMf: 'Mutual Fund {n}%', pfEtf: 'ETF {n}%',
    pfMom: 'Momentum ของพอร์ต', pfWatch: 'ควรติดตาม: {c}', pfMomOk: 'ไม่มีกองในพอร์ตที่อยู่ในสถานะ Fading หรือ Downtrend',
    pfHol: 'วันหยุดกองทุนที่จะถึง', pfHolAll: 'ทุกกองในพอร์ต', pfHolNone: 'ยังไม่มีวันหยุดที่จะถึงของกองในพอร์ต',
    pfMethod: 'ผลตอบแทนพอร์ต = ผลตอบแทนแต่ละกองคูณสัดส่วน (ซื้อต้นช่วงแล้วถือไว้) ความผันผวนเป็นค่าประมาณ: ค่าแรกสมมติความสัมพันธ์ตามประเภทสินทรัพย์ (หุ้น–หุ้น 0.7, ประเภทเดียวกัน 0.85, หุ้น–ตราสารหนี้ 0.1, ตราสารหนี้–ตราสารหนี้ 0.6) ค่า "ไม่เกิน" คือกรณีทุกกองขึ้นลงพร้อมกัน Max Drawdown คือกรณีแย่สุดเมื่อทุกกองลงหนักสุดในรอบ 3 ปีพร้อมกัน',
    pfExcl: 'ไม่นำมาคิด{m}: {c} (ไม่มีข้อมูล)'
  });

  // ── CSS (injected once) ──
  const CSS = `
.pf-page { padding: 14px 20px 0; max-width: 1280px; }
.pf-pk-h { display: flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 600; }
.pf-pk-h .ico { color: var(--accent); }
.pf-pk-h .pf-r { margin-left: auto; font-size: 12px; font-weight: 500; color: var(--accent-fg); }
.pf-pk-sub { font-size: 11.5px; color: var(--muted); margin: 2px 0 10px 24px; }
.pf-pk-g { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--muted); margin: 4px 0 7px; }
.pf-pk-g b { font-weight: 600; display: inline-flex; align-items: center; gap: 4px; }
.pf-pk-g b.mon { color: var(--warn); } .pf-pk-g b.rec { color: var(--accent-fg); }
.pf-pk-g button { margin-left: auto; border: 0; background: none; color: var(--accent-fg); font-size: 12px; cursor: pointer; padding: 2px 4px; border-radius: 4px; }
.pf-pk-g button:hover { background: var(--hover); }
.pf-pks { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
.pf-pk { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--border-strong); border-radius: 999px; padding: 4px 11px 4px 9px; font-size: 12px; background: var(--surface); color: var(--text); cursor: pointer; line-height: 1.35; }
.pf-pk:hover { border-color: var(--accent); }
.pf-pk i { width: 7px; height: 7px; border-radius: 50%; flex: none; }
.pf-pk .pf-pk-p { font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; }
.pf-pk .pf-etf { margin-left: 0; }
.pf-pk.on { background: var(--accent); border-color: var(--accent); color: var(--on-accent); font-weight: 500; }
.pf-pk.on .pf-pk-p { color: var(--on-accent); opacity: .9; }
.pf-pk.on .pf-etf { background: rgba(255,255,255,.22); color: var(--on-accent); }
.pf-pk.on .ico { width: 13px; height: 13px; }
.pf-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
.pf-head h2 { font-size: 17px; font-weight: 600; }
.pf-xp { margin-left: auto; }
.pf-tag { font-size: 10.5px; padding: 1px 7px; border-radius: 999px; background: var(--surface-2); color: var(--text-2); border: 1px solid var(--border); white-space: nowrap; }
.pf-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 14px 16px; min-width: 0; }
.pf-h { display: flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 600; margin-bottom: 10px; }
.pf-h .ico { color: var(--accent); }
.pf-h .pf-r { margin-left: auto; font-size: 11.5px; font-weight: 500; color: var(--muted); }
.pf-top { display: flex; align-items: flex-end; gap: 14px; flex-wrap: wrap; margin-bottom: 12px; }
.pf-lbl { display: block; font-size: 11px; color: var(--muted); margin-bottom: 4px; }
.pf-amt { width: 170px; height: 36px; padding: 0 10px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--surface); font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
.pf-note { display: flex; gap: 6px; font-size: 11.5px; line-height: 1.5; color: var(--muted); }
.pf-note .ico { width: 14px; height: 14px; margin-top: 1px; }
.pf-ccy { flex: 1; min-width: 240px; padding-bottom: 4px; }
.pf-ok { color: var(--pos); } .pf-bad { color: var(--neg); }
.pf-row { display: grid; grid-template-columns: 10px minmax(0, 1fr) minmax(90px, 150px) 88px 110px 26px; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 12.5px; }
.pf-row.pf-rh { color: var(--muted); font-size: 11px; padding: 0 0 4px; }
.pf-dot { width: 10px; height: 10px; border-radius: 50%; }
.pf-fc { min-width: 0; }
.pf-fc b { display: block; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
.pf-fc b:hover { color: var(--accent); }
.pf-fc > span { display: block; font-size: 11px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pf-etf { font-size: 10px; font-weight: 600; padding: 0 5px; border-radius: 4px; background: var(--accent-bg); color: var(--accent-fg); margin-left: 4px; vertical-align: 1px; }
.pf-row input[type=range] { width: 100%; accent-color: var(--accent); }
.pf-w { width: 64px; height: 28px; border: 1px solid var(--border-strong); border-radius: 6px; background: var(--surface); text-align: right; padding: 0 6px; font-variant-numeric: tabular-nums; }
.pf-num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.pf-wc { display: inline-flex; align-items: center; gap: 2px; justify-self: end; }
.pf-lk { width: 22px; height: 22px; border: 0; border-radius: 5px; background: transparent; color: var(--muted); opacity: .45; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0; }
.pf-lk .ico { width: 13px; height: 13px; }
.pf-lk:hover { background: var(--hover); opacity: 1; }
.pf-lk.on { color: var(--accent); opacity: 1; }
.pf-hint { font-size: 11.5px; color: var(--muted); margin-top: 8px; }
.pf-x { width: 26px; height: 26px; border: 0; border-radius: 6px; background: transparent; color: var(--muted); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
.pf-x:hover { background: var(--hover); color: var(--neg); }
.pf-tools { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; align-items: center; }
.pf-search { position: relative; flex: 1; min-width: 220px; }
.pf-search .ico { position: absolute; left: 10px; top: 9px; color: var(--muted); }
.pf-search input { width: 100%; height: 34px; padding: 0 10px 0 32px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--surface); font-size: 13px; }
.pf-dd { position: absolute; left: 0; right: 0; top: calc(100% + 4px); z-index: 60; background: var(--surface); border: 1px solid var(--border-strong); border-radius: 10px; box-shadow: var(--shadow-pop); max-height: 320px; overflow-y: auto; padding: 4px; }
.pf-dd button { display: block; width: 100%; text-align: left; border: 0; background: transparent; border-radius: 6px; padding: 7px 10px; cursor: pointer; }
.pf-dd button:hover, .pf-dd button.on { background: var(--hover); }
.pf-dd b { font-size: 12.5px; font-weight: 600; } .pf-dd span { display: block; font-size: 11px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pf-dd .pf-none { padding: 10px; font-size: 12px; color: var(--muted); }
.pf-btn { height: 34px; padding: 0 12px; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--surface); color: var(--text-2); font-size: 12.5px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.pf-btn:hover { background: var(--hover); color: var(--text); }
.pf-empty { text-align: center; padding: 22px 10px 8px; }
.pf-empty b { display: block; font-size: 14px; margin-bottom: 4px; } .pf-empty span { font-size: 12.5px; color: var(--muted); }
.pf-per { display: flex; align-items: center; gap: 8px; margin: 14px 0 8px; font-size: 12px; color: var(--text-2); }
.pf-mets { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.pf-met { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 12px 14px; min-width: 0; }
.pf-met .l { font-size: 11.5px; color: var(--muted); }
.pf-met .v { font-size: 22px; font-weight: 600; font-variant-numeric: tabular-nums; margin: 2px 0; }
.pf-met .s { font-size: 11.5px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; }
.pf-met .v.na { font-size: 15px; color: var(--muted); padding: 5px 0; }
.pf-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 12px; }
.pf-bars { display: flex; flex-direction: column; gap: 6px; }
.pf-bar { display: grid; grid-template-columns: minmax(70px, 130px) minmax(0, 1fr) 64px; align-items: center; gap: 8px; font-size: 12px; }
.pf-bar .n { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-2); }
.pf-bar.port .n { font-weight: 600; color: var(--text); }
.pf-trk { position: relative; height: 14px; background: var(--surface-2); border-radius: 3px; }
.pf-trk::after { content: ''; position: absolute; top: -2px; bottom: -2px; left: var(--z); width: 1px; background: var(--border-strong); }
.pf-fill { position: absolute; top: 2px; bottom: 2px; border-radius: 2px; }
.pf-fill.pos { background: rgba(var(--pos-rgb), .75); } .pf-fill.neg { background: rgba(var(--neg-rgb), .75); }
.pf-bar.port .pf-fill { background: var(--text); top: 0; bottom: 0; }
.pf-svg { width: 100%; display: block; overflow: visible; }
.pf-svg text { font-family: inherit; font-size: 10.5px; fill: var(--muted); }
.pf-svg .g { stroke: var(--border); stroke-width: 1; } .pf-svg .z { stroke: var(--border-strong); stroke-width: 1; }
.pf-donut { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.pf-donut svg { width: 140px; height: 140px; flex: none; }
.pf-leg { flex: 1; min-width: 160px; display: flex; flex-direction: column; gap: 5px; font-size: 12px; }
.pf-leg div { display: flex; align-items: center; gap: 7px; } .pf-leg i { width: 9px; height: 9px; border-radius: 50%; flex: none; }
.pf-leg span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--text-2); }
.pf-pills { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
.pf-stack { display: flex; height: 12px; border-radius: 6px; overflow: hidden; background: var(--surface-2); margin-bottom: 8px; }
.pf-mleg { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 12px; }
.pf-mleg span { display: inline-flex; align-items: center; gap: 5px; } .pf-mleg i { width: 8px; height: 8px; border-radius: 50%; }
.pf-mleg em { font-style: normal; color: var(--muted); }
.pf-warnl { font-size: 12px; margin-top: 8px; }
.pf-hol { font-size: 12px; line-height: 1.5; display: flex; flex-direction: column; gap: 4px; }
.pf-hol div { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 8px; }
.pf-hol em { font-style: normal; color: var(--muted); font-variant-numeric: tabular-nums; }
.pf-method { margin-top: 12px; display: flex; flex-direction: column; gap: 6px; }
@media (max-width: 1000px) { .pf-mets { grid-template-columns: repeat(2, minmax(0, 1fr)); } .pf-grid { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 720px) {
  .pf-page { padding: 12px 12px 0; }
  .pf-card { padding: 12px; }
  .pf-row { grid-template-columns: 10px minmax(0, 1fr) 88px 26px; row-gap: 6px; }
  .pf-row.pf-rh { display: none; }
  .pf-row .pf-fc { grid-column: 2 / 4; }
  .pf-row .pf-x { grid-column: 4; grid-row: 1; }
  .pf-row input[type=range] { grid-column: 2 / 3; grid-row: 2; }
  .pf-row .pf-wc { grid-column: 3; grid-row: 2; }
  .pf-row .pf-num { grid-column: 2 / 4; grid-row: 3; text-align: left; color: var(--text-2); font-size: 11.5px; }
  .pf-met .v { font-size: 19px; }
}`;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  // ── state (saved in this browser) ──
  const KEY = 'navPf', MAX = 20;
  const PERS = [['pctmtd', 'MTD'], ['pct1w', '1W'], ['pct1m', '1M'], ['pct3m', '3M'], ['pct1y', '1Y']];
  const COLORS = ['var(--s1)', 'var(--s4)', 'var(--s2)', 'var(--s3)', 'var(--s5)', '#6b7a99', '#b7791f', '#2f855a', '#c05621', '#805ad5'];
  const MOM_VAR = { Strong: '--mom-strong', Rising: '--mom-rising', Recovery: '--mom-recovery', Neutral: '--mom-neutral', Fading: '--mom-fading', Downtrend: '--mom-downtrend', NoData: '--border-strong' };
  // items: [{id, w, lk}] — lk > 0 means the user set this weight by hand (locked);
  // the number is the edit order, so the oldest lock is the first to give way.
  let S = { items: [], amt: 1000000, per: 'pct1y' };
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && Array.isArray(j.items)) S = { ...S, ...j }; } catch {}
  let SEQ = S.items.reduce((m, x) => Math.max(m, x.lk || 0), 0);
  if (S.auto === false && !SEQ) S.items.forEach(x => { x.lk = ++SEQ; });   // state saved by v4.4: hand-set weights count as locked
  delete S.auto;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  // Shared link: #diy?p=ID:W,ID:W&a=AMOUNT  (read once by index.html into window.PF_SHARE)
  if (window.PF_SHARE) {
    const q = new URLSearchParams(window.PF_SHARE);
    const items = (q.get('p') || '').split(',').map(s => s.split(':')).filter(a => a[0])
      .map(([id, w]) => ({ id: decodeURIComponent(id), w: Math.max(0, Math.min(100, Math.round(+w) || 0)), lk: ++SEQ })).slice(0, MAX);
    if (items.length) {
      S.items = items;
      const a = +q.get('a'); if (a > 0) S.amt = Math.round(a);
      save();
      setTimeout(() => showToast(t('pfLinkOpened')), 300);
    }
    window.PF_SHARE = '';
  }

  // ── helpers ──
  const ICO = (p, extra = '') => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${extra}>${p}</svg>`;
  const I_BAG = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>';
  const I_INFO = '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>';
  const I_X = '<path d="M6 6l12 12M18 6L6 18"/>';
  const I_LOCK = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
  const I_UNLOCK = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>';
  const baht = v => (v < 0 ? '−' : '') + Math.round(Math.abs(v)).toLocaleString('en-US');
  const pc = (v, d = 2) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(d)}%`;
  const num = v => typeof v === 'number' && isFinite(v);
  const isBond = f => /fixed income|bond|money market/i.test(f.classification || '');
  const short = f => (f.mutual_fund || '').split(' / ')[0];
  function rho(a, b) {
    if (a === b) return 1;
    const ba = isBond(a), bb = isBond(b);
    if (ba !== bb) return 0.1;
    if (ba) return 0.6;
    return a.classification === b.classification ? 0.85 : 0.7;
  }
  function rows() {   // [{f, w, color}] for funds that still exist in the data
    return S.items.map((it, i) => ({ f: fundById(it.id), w: it.w, color: COLORS[i % COLORS.length], it })).filter(r => r.f);
  }

  // ── public: add from the fund detail panel ──
  function add(id) {
    if (!fundById(id) || S.items.some(x => x.id === id)) return false;
    if (S.items.length >= MAX) { showToast(t('pfFull', { n: MAX })); return false; }
    S.items.push({ id, w: 0, lk: 0 });
    rebalance(null);   // the new fund shares what the locked funds leave
    save();
    return true;
  }
  // Whole-number equal split of `total` over `arr` (leftover 1s go to the first funds).
  function spread(arr, total) {
    const n = arr.length; if (!n) return;
    const base = Math.floor(total / n); let rest = total - base * n;
    arr.forEach(x => { x.w = base + (rest-- > 0 ? 1 : 0); });
  }
  // Keep the total at 100%: locked funds keep their weight and unlocked funds share the rest
  // equally. `ed` is the fund just edited. If the edit cannot fit, the oldest locks are released
  // one by one until it does.
  function rebalance(ed) {
    const its = S.items.filter(x => fundById(x.id));
    if (!its.length) return;
    if (ed && its.length === 1) { ed.w = 100; return; }
    const others = its.filter(x => x !== ed);
    for (;;) {
      const locked = others.filter(x => x.lk), free = others.filter(x => !x.lk);
      const rem = 100 - (ed ? ed.w : 0) - locked.reduce((a, x) => a + x.w, 0);
      if (free.length && rem >= 0) { spread(free, rem); return; }
      if (!free.length && rem === 0) return;
      if (!locked.length) return;
      locked.reduce((o, x) => (x.lk < o.lk ? x : o)).lk = 0;
    }
  }
  function splitEqual() { S.items.forEach(x => { x.lk = 0; }); rebalance(null); }

  // ── math ──
  function calc(R) {
    const tot = R.reduce((a, r) => a + r.w, 0);
    const live = R.filter(r => r.w > 0);
    const W = r => (tot ? r.w / tot : 0);
    const out = { tot, ret: {}, miss: {} };
    PERS.forEach(([k]) => {
      const m = live.filter(r => !num(r.f[k]));
      out.miss[k] = m.map(r => short(r.f));
      out.ret[k] = m.length || !live.length ? null : live.reduce((a, r) => a + W(r) * r.f[k], 0);
    });
    // volatility: funds without vol1y are left out and the rest re-weighted
    const vr = live.filter(r => num(r.f.vol1y)), vt = vr.reduce((a, r) => a + r.w, 0);
    out.volMiss = live.filter(r => !num(r.f.vol1y)).map(r => short(r.f));
    if (vt) {
      out.volMax = vr.reduce((a, r) => a + r.w / vt * r.f.vol1y, 0);
      let v = 0; vr.forEach(a => vr.forEach(b => { v += (a.w / vt) * (b.w / vt) * a.f.vol1y * b.f.vol1y * rho(a.f, b.f); }));
      out.vol = Math.sqrt(v);
    }
    const mr = live.filter(r => num(r.f.mdd3y)), mt = mr.reduce((a, r) => a + r.w, 0);
    out.mddMiss = live.filter(r => !num(r.f.mdd3y)).map(r => short(r.f));
    if (mt) out.mdd = mr.reduce((a, r) => a + r.w / mt * r.f.mdd3y, 0);
    if (out.ret.pct1y != null && out.vol) out.sharpe = (out.ret.pct1y - 2) / out.vol;
    return out;
  }

  // ── render ──
  let ddIdx = 0, ddRes = [];
  // GBS Research selection: Monthly Pick + Recommended funds as one-click chips
  let pkAll = false;
  const PK_FIRST = 8;   // Recommended chips shown before "Show all"
  function picks() {
    const mon = allFunds.filter(f => f.monthly), rec = allFunds.filter(f => f.recommend);
    if (!mon.length && !rec.length) return '';
    const held = new Set(S.items.map(x => x.id));
    const chip = f => {
      const on = held.has(f.id), mk = momKey(f.momentum) || 'NoData';
      return `<button type="button" class="pf-pk${on ? ' on' : ''}" data-pk="${escAttr(f.id)}" aria-pressed="${on}" title="${escAttr(f.mutual_fund + ' — ' + (f.fund_name || ''))}">`
        + (on ? ICO('<path d="M5 12l5 5L20 7"/>') : `<i style="background:var(${MOM_VAR[mk] || MOM_VAR.NoData})"></i>`)
        + `${esc(short(f))}${f.category === 'ETF' ? '<span class="pf-etf">ETF</span>' : ''}`
        + `<span class="pf-pk-p">${num(f.pct1y) ? pc(f.pct1y, 1) : '—'}</span></button>`;
    };
    const n = new Set([...mon, ...rec].filter(f => held.has(f.id)).map(f => f.id)).size;
    const recShown = pkAll ? rec : rec.slice(0, PK_FIRST);
    const grp = (cls, icon, label, list, btn) => list.length ? `
        <div class="pf-pk-g"><b class="${cls}">${ICO(icon)}${esc(label)}</b><span>(${list.length})</span>${btn}</div>
        <div class="pf-pks">${(cls === 'rec' ? recShown : list).map(chip).join('')}</div>` : '';
    return `<div class="pf-card pf-picks">
        <div class="pf-pk-h">${ICO('<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>')}${esc(t('pfPicks'))}<span class="pf-r">${n ? esc(t('pfPicksCnt', { n })) : ''}</span></div>
        <div class="pf-pk-sub">${esc(t('pfPicksSub'))}</div>
        ${grp('mon', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>', t('hlMon'), mon,
              mon.some(f => !held.has(f.id)) ? `<button type="button" data-pk-all>${esc(t('pfAddAll'))}</button>` : '')}
        ${grp('rec', '<path d="M12 3l2.7 5.5 6 .9-4.4 4.2 1 6-5.3-2.8-5.3 2.8 1-6L3.3 9.4l6-.9z"/>', t('hlRec'), rec,
              rec.length > PK_FIRST ? `<button type="button" data-pk-more>${esc(t(pkAll ? 'pfShowLess' : 'pfShowAll'))}</button>` : '')}
      </div>`;
  }

  function render() {
    const box = document.getElementById('tab-diy');
    if (!box) return;
    if (!allFunds.length) { box.innerHTML = `<div class="pf-page"><div class="pf-card pf-empty"><span>${esc(t('loading'))}</span></div></div>`; return; }
    const R = rows();
    const c = calc(R);
    const sumOk = c.tot === 100;
    const perLbl = PERS.find(p => p[0] === S.per)[1];

    const rowHtml = R.map((r, i) => `
      <div class="pf-row" data-i="${S.items.indexOf(r.it)}">
        <span class="pf-dot" style="background:${r.color}"></span>
        <div class="pf-fc"><b data-open="${escAttr(r.f.id)}" title="${escAttr(r.f.mutual_fund)}">${esc(r.f.mutual_fund)}${r.f.category === 'ETF' ? '<span class="pf-etf">ETF</span>' : ''}</b>
          <span title="${escAttr(r.f.fund_name)}">${esc(r.f.fund_name || '')} · ${esc(trCls(r.f.classification))}</span></div>
        <input type="range" min="0" max="100" step="1" value="${r.w}" data-w aria-label="${escAttr(t('pfColW') + ' ' + r.f.mutual_fund)}">
        <span class="pf-wc"><button type="button" class="pf-lk${r.it.lk ? ' on' : ''}" data-lk title="${escAttr(t(r.it.lk ? 'pfLocked' : 'pfUnlocked'))}" aria-pressed="${r.it.lk ? 'true' : 'false'}">${ICO(r.it.lk ? I_LOCK : I_UNLOCK)}</button><input class="pf-w" type="number" min="0" max="100" step="1" value="${r.w}" data-wn aria-label="${escAttr(t('pfColW'))} %"></span>
        <span class="pf-num" data-amt>${baht(S.amt * r.w / 100)}</span>
        <button type="button" class="pf-x" data-rm aria-label="Remove">${ICO(I_X)}</button>
      </div>`).join('');

    box.innerHTML = `<div class="pf-page">
      <div class="pf-head"><h2>${esc(t('pfTitle'))}</h2><span class="pf-tag">${t('pfLite')}</span>${DATA_UPDATED ? `<span class="pf-note">${esc(document.getElementById('upd-date').textContent)}</span>` : ''}${R.length && typeof xpMenu === 'function' ? `<span class="pf-xp">${xpMenu()}</span>` : ''}</div>
      ${picks()}
      <div class="pf-card">
        <div class="pf-top">
          <div><label class="pf-lbl" for="pf-amt">${esc(t('pfAmount'))}</label><input id="pf-amt" class="pf-amt" inputmode="numeric" value="${S.amt.toLocaleString('en-US')}"></div>
          <div class="pf-note pf-ccy">${ICO(I_INFO)}<span>${esc(t('pfCcyNote'))}</span></div>
        </div>
        <div class="pf-h">${ICO(I_BAG)}${esc(t('pfFunds'))} <span class="pf-r" id="pf-sum">${R.length ? `<span class="${sumOk ? 'pf-ok' : 'pf-bad'}">${esc(t(sumOk ? 'pfSum' : 'pfSumBad', { n: c.tot }))}</span>` : ''}</span></div>
        ${R.length ? `<div class="pf-row pf-rh"><span></span><span>${esc(t('pfColFund'))}</span><span>${esc(t('pfColW'))}</span><span></span><span class="pf-num">${esc(t('pfColAmt'))}</span><span></span></div>${rowHtml}<div class="pf-hint">${esc(t('pfLockHint'))}</div>`
                   : `<div class="pf-empty"><b>${esc(t('pfEmptyH'))}</b><span>${esc(t('pfEmptyP'))}</span></div>`}
        <div class="pf-tools">
          <div class="pf-search">${ICO('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>')}<input id="pf-q" autocomplete="off" placeholder="${escAttr(t('pfSearch'))}"><div class="pf-dd" id="pf-dd" hidden></div></div>
          ${R.length ? `<button type="button" class="pf-btn" id="pf-eq">${esc(t('pfEqual'))}</button>
          <button type="button" class="pf-btn" id="pf-link">${ICO('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>')}${esc(t('pfLink'))}</button>
          <button type="button" class="pf-btn" id="pf-clear">${esc(t('pfClear'))}</button>` : ''}
        </div>
      </div>
      ${R.length ? results(R, c, perLbl) : ''}
    </div>`;
    wire(box);
  }

  function results(R, c, perLbl) {
    const r = c.ret[S.per];
    const metRet = r == null
      ? `<div class="v na">${esc(t('pfIncomplete'))}</div><div class="s" title="${escAttr(c.miss[S.per].join(', '))}">${esc(t('pfMissing', { c: c.miss[S.per].join(', ') }))}</div>`
      : `<div class="v ${r >= 0 ? 'pos-t' : 'neg-t'}">${pc(r)}</div><div class="s">${esc(t(r >= 0 ? 'pfGain' : 'pfLoss', { v: baht(Math.abs(S.amt * r / 100)) }))}</div>`;
    const metVol = c.vol != null ? `<div class="v">${c.vol.toFixed(1)}%</div><div class="s">${esc(t('pfVolMax', { v: c.volMax.toFixed(1) }))}</div>` : `<div class="v na">—</div>`;
    const metMdd = c.mdd != null ? `<div class="v neg-t">${pc(c.mdd, 1)}</div><div class="s">${esc(t('pfMddAmt', { v: baht(S.amt * c.mdd / 100) }))}</div>` : `<div class="v na">—</div>`;
    const metSh = c.sharpe != null ? `<div class="v">${c.sharpe.toFixed(2)}</div><div class="s">${esc(t('pfSharpeSub'))}</div>` : `<div class="v na">—</div>`;

    const excl = [];
    if (c.volMiss.length) excl.push(t('pfExcl', { m: LANG === 'th' ? 'ความผันผวน' : 'volatility', c: c.volMiss.join(', ') }));
    if (c.mddMiss.length) excl.push(t('pfExcl', { m: LANG === 'th' ? ' Max Drawdown' : 'max drawdown', c: c.mddMiss.join(', ') }));

    return `
      <div class="pf-per"><span>${esc(t('pfPeriod'))}</span><div class="per-seg" id="pf-per">${PERS.map(([k, l]) => `<button type="button" data-p="${k}" class="${k === S.per ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="pf-mets">
        <div class="pf-met"><div class="l">${esc(t('pfRet', { p: perLbl }))}</div>${metRet}</div>
        <div class="pf-met"><div class="l">${esc(t('pfVol'))}</div>${metVol}</div>
        <div class="pf-met"><div class="l">${esc(t('pfMdd'))}</div>${metMdd}</div>
        <div class="pf-met"><div class="l">${esc(t('pfSharpe'))}</div>${metSh}</div>
      </div>
      <div class="pf-grid">
        <div class="pf-card"><div class="pf-h">${ICO('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>')}${esc(t('pfRetChart', { p: perLbl }))}</div>${bars(R, c)}</div>
        <div class="pf-card"><div class="pf-h">${ICO('<circle cx="7" cy="15" r="2"/><circle cx="12" cy="9" r="2"/><circle cx="18" cy="13" r="2"/><path d="M3 3v18h18"/>')}${esc(t('pfMap'))}<span class="pf-r">${esc(t('pfMapStar'))}</span></div>${scatter(R, c)}</div>
        <div class="pf-card"><div class="pf-h">${ICO('<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4"/>')}${esc(t('pfAlloc'))}</div>${donut(R, c)}</div>
        <div class="pf-card"><div class="pf-h">${ICO('<path d="M3 12h4l3-8 4 16 3-8h4"/>')}${esc(t('pfMom'))}</div>${momMix(R, c)}
          <div class="pf-h" style="margin-top:16px">${ICO('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>')}${esc(t('pfHol'))}</div>${hols(R)}</div>
      </div>
      <div class="pf-method">
        <div class="pf-note">${ICO(I_INFO)}<span>${esc(t('pfMethod'))}</span></div>
        ${excl.map(x => `<div class="pf-note">${ICO(I_INFO)}<span>${esc(x)}</span></div>`).join('')}
      </div>`;
  }

  function bars(R, c) {
    const live = R.filter(r => r.w > 0);
    const list = [{ n: t('pfPortfolio'), v: c.ret[S.per], port: true }, ...live.map(r => ({ n: short(r.f), v: r.f[S.per], full: r.f.mutual_fund }))];
    const vals = list.map(x => x.v).filter(num);
    const lo = Math.min(0, ...vals), hi = Math.max(0, ...vals), span = (hi - lo) || 1;
    const z = (-lo / span) * 100;
    return `<div class="pf-bars">${list.map(x => {
      const v = x.v;
      const fill = num(v) && Math.abs(v) >= 0.005
        ? `<div class="pf-fill ${v > 0 ? 'pos' : 'neg'}" style="${v > 0 ? `left:${z}%` : `right:${100 - z}%`};width:${(Math.abs(v) / span * 100).toFixed(2)}%"></div>` : '';
      return `<div class="pf-bar${x.port ? ' port' : ''}"><span class="n" title="${escAttr(x.full || x.n)}">${esc(x.n)}</span><div class="pf-trk" style="--z:${z}%">${fill}</div><span class="pf-num ${num(v) ? pctCls(v) : ''}">${num(v) ? pc(v) : '—'}</span></div>`;
    }).join('')}</div>`;
  }

  function scatter(R, c) {
    const pts = R.filter(r => r.w > 0 && num(r.f.vol1y) && num(r.f.pct1y)).map(r => ({ x: r.f.vol1y, y: r.f.pct1y, color: r.color, n: r.f.mutual_fund }));
    const port = c.vol != null && c.ret.pct1y != null ? { x: c.vol, y: c.ret.pct1y } : null;
    const all = port ? [...pts, port] : pts;
    if (!all.length) return `<div class="pf-note">—</div>`;
    const W = 420, H = 230, L = 40, B = 34, T = 10, Rr = 12;
    const xMax = Math.max(...all.map(p => p.x)) * 1.12 || 10;
    let yMin = Math.min(0, ...all.map(p => p.y)), yMax = Math.max(0, ...all.map(p => p.y));
    const pad = (yMax - yMin) * 0.12 || 5; yMin -= pad; yMax += pad;
    const X = v => L + v / xMax * (W - L - Rr), Y = v => T + (yMax - v) / (yMax - yMin) * (H - T - B);
    const step = (span) => { const raw = span / 5, p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 5, 10].map(m => m * p).find(s => s >= raw); };
    const xs = step(xMax), ys = step(yMax - yMin);
    let g = '';
    for (let v = 0; v <= xMax; v += xs) g += `<line class="g" x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - B}"/><text x="${X(v)}" y="${H - B + 14}" text-anchor="middle">${+v.toFixed(1)}</text>`;
    for (let v = Math.ceil(yMin / ys) * ys; v <= yMax; v += ys) g += `<line class="${Math.abs(v) < 1e-9 ? 'z' : 'g'}" x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 3.5}" text-anchor="end">${+v.toFixed(1)}</text>`;
    g += `<text x="${(L + W - Rr) / 2}" y="${H - 4}" text-anchor="middle">${esc(t('pfMapX'))}</text>`;
    g += `<text transform="translate(11 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle">${esc(t('pfMapY'))}</text>`;
    const dots = pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="5.5" fill="${p.color}" stroke="var(--surface)" stroke-width="1.5"><title>${esc(p.n)} · ${p.x.toFixed(1)}% / ${pc(p.y)}</title></circle>`).join('');
    let star = '';
    if (port) {
      const cx = X(port.x), cy = Y(port.y), pr = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 4.2 : 10; pr.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`); }
      star = `<polygon points="${pr.join(' ')}" fill="var(--text)" stroke="var(--surface)" stroke-width="1.5"><title>${esc(t('pfPortfolio'))} · ${port.x.toFixed(1)}% / ${pc(port.y)}</title></polygon>`;
    }
    return `<svg class="pf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escAttr(t('pfMap'))}">${g}${dots}${star}</svg>`;
  }

  function donut(R, c) {
    const live = R.filter(r => r.w > 0), tot = c.tot || 1;
    const groups = {};
    live.forEach(r => { const k = r.f.classification || '—'; (groups[k] = groups[k] || { w: 0, color: r.color }).w += r.w; });
    const ent = Object.entries(groups).sort((a, b) => b[1].w - a[1].w);
    const C = 2 * Math.PI * 42; let off = 0;
    const segs = ent.map(([k, g]) => { const len = g.w / tot * C; const s = `<circle cx="60" cy="60" r="42" fill="none" stroke="${g.color}" stroke-width="16" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"><title>${esc(trCls(k))} ${Math.round(g.w / tot * 100)}%</title></circle>`; off += len; return s; }).join('');
    const eq = live.filter(r => !isBond(r.f)).reduce((a, r) => a + r.w, 0) / tot * 100;
    const etf = live.filter(r => r.f.category === 'ETF').reduce((a, r) => a + r.w, 0) / tot * 100;
    const rd = v => Math.round(v);
    return `<div class="pf-donut"><svg viewBox="0 0 120 120" style="transform:rotate(-90deg)"><circle cx="60" cy="60" r="42" fill="none" stroke="var(--surface-2)" stroke-width="16"/>${segs}</svg>
      <div class="pf-leg">${ent.map(([k, g]) => `<div><i style="background:${g.color}"></i><span title="${escAttr(trCls(k))}">${esc(trCls(k))}</span><b class="pf-num">${rd(g.w / tot * 100)}%</b></div>`).join('')}</div></div>
      <div class="pf-pills"><span class="pf-tag">${esc(t('pfEq', { n: rd(eq) }))}</span><span class="pf-tag">${esc(t('pfBd', { n: rd(100 - eq) }))}</span><span class="pf-tag">${esc(t('pfMf', { n: rd(100 - etf) }))}</span><span class="pf-tag">${esc(t('pfEtf', { n: rd(etf) }))}</span></div>`;
  }

  function momMix(R, c) {
    const live = R.filter(r => r.w > 0), tot = c.tot || 1, mm = {};
    live.forEach(r => { const k = momKey(r.f.momentum) || 'NoData'; mm[k] = (mm[k] || 0) + r.w; });
    const order = ['Strong', 'Rising', 'Recovery', 'Neutral', 'Fading', 'Downtrend', 'NoData'].filter(k => mm[k]);
    const name = k => k === 'NoData' ? t('momNoDataFull') : t('mom' + k + 'Full');
    const watch = live.filter(r => ['Fading', 'Downtrend'].includes(momKey(r.f.momentum))).map(r => short(r.f));
    return `<div class="pf-stack">${order.map(k => `<div style="width:${mm[k] / tot * 100}%;background:var(${MOM_VAR[k]})" title="${escAttr(name(k))} ${Math.round(mm[k] / tot * 100)}%"></div>`).join('')}</div>
      <div class="pf-mleg">${order.map(k => `<span><i style="background:var(${MOM_VAR[k]})"></i>${esc(name(k))} <em>${Math.round(mm[k] / tot * 100)}%</em></span>`).join('')}</div>
      <div class="pf-warnl ${watch.length ? '' : 'pf-ok'}" style="${watch.length ? 'color:var(--warn)' : ''}">${esc(watch.length ? t('pfWatch', { c: watch.join(', ') }) : t('pfMomOk'))}</div>`;
  }

  function hols(R) {
    const live = R.filter(r => r.w > 0), by = {};
    live.forEach(r => fundHolidays(r.f.mutual_fund).forEach(d => { (by[d] = by[d] || new Set()).add(short(r.f)); }));
    const dates = Object.keys(by).sort().slice(0, 6);
    if (!dates.length) return `<div class="pf-note">${esc(t('pfHolNone'))}</div>`;
    return `<div class="pf-hol">${dates.map(d => `<div><em>${esc(fmtHolidayDate(d))}</em><span>${by[d].size === live.length && live.length > 1 ? esc(t('pfHolAll')) : esc([...by[d]].join(', '))}</span></div>`).join('')}</div>`;
  }

  // ── events ──
  function wire(box) {
    const refresh = () => { save(); render(); };
    const amt = box.querySelector('#pf-amt');
    if (amt) {
      amt.addEventListener('change', () => { const v = Math.round(+amt.value.replace(/[^0-9.]/g, '')); S.amt = v > 0 ? v : 0; refresh(); });
      amt.addEventListener('keydown', e => { if (e.key === 'Enter') amt.blur(); });
    }
    // Light update of every row while dragging/typing; the full re-render happens on release.
    const paint = () => {
      box.querySelectorAll('.pf-row[data-i]').forEach(row => {
        const it = S.items[+row.dataset.i], nb = row.querySelector('[data-wn]');
        row.querySelector('[data-w]').value = it.w;
        if (document.activeElement !== nb || +nb.value !== it.w) nb.value = it.w;
        row.querySelector('[data-amt]').textContent = baht(S.amt * it.w / 100);
        const lb = row.querySelector('[data-lk]');
        lb.classList.toggle('on', !!it.lk); lb.innerHTML = ICO(it.lk ? I_LOCK : I_UNLOCK);
      });
      const tot = S.items.reduce((a, x) => a + (fundById(x.id) ? x.w : 0), 0);
      const ok = tot === 100;
      box.querySelector('#pf-sum').innerHTML = `<span class="${ok ? 'pf-ok' : 'pf-bad'}">${esc(t(ok ? 'pfSum' : 'pfSumBad', { n: tot }))}</span>`;
    };
    box.querySelectorAll('.pf-row[data-i]').forEach(row => {
      const i = +row.dataset.i, rng = row.querySelector('[data-w]'), nb = row.querySelector('[data-wn]');
      const live = v => {   // editing a fund locks it; the unlocked funds share the rest equally
        const it = S.items[i];
        it.w = Math.max(0, Math.min(100, Math.round(v) || 0));
        it.lk = ++SEQ;
        rebalance(it);
        paint();
      };
      rng.addEventListener('input', () => live(+rng.value));
      rng.addEventListener('change', refresh);
      nb.addEventListener('input', () => { if (nb.value !== '') live(+nb.value); });
      nb.addEventListener('change', refresh);
      nb.addEventListener('keydown', e => { if (e.key === 'Enter') nb.blur(); });
      row.querySelector('[data-lk]').addEventListener('click', () => {
        const it = S.items[i];
        if (it.lk) { it.lk = 0; rebalance(null); } else it.lk = ++SEQ;   // unlock: rejoin the equal share; lock: keep the current weight
        refresh();
      });
      row.querySelector('[data-rm]').addEventListener('click', () => { S.items.splice(i, 1); rebalance(null); refresh(); });
      row.querySelector('[data-open]').addEventListener('click', e => { selectFund(e.currentTarget.dataset.open); });
    });
    box.querySelectorAll('#pf-per [data-p]').forEach(b => b.addEventListener('click', () => { S.per = b.dataset.p; refresh(); }));
    const eq = box.querySelector('#pf-eq'); if (eq) eq.addEventListener('click', () => { splitEqual(); refresh(); });
    const clr = box.querySelector('#pf-clear'); if (clr) clr.addEventListener('click', () => { S.items = []; refresh(); });
    const lk = box.querySelector('#pf-link'); if (lk) lk.addEventListener('click', copyLink);
    const pk = box.querySelector('.pf-picks');
    if (pk) pk.addEventListener('click', e => {
      const c = e.target.closest('[data-pk]');
      if (c) {
        const id = c.dataset.pk, i = S.items.findIndex(x => x.id === id);
        if (i >= 0) { S.items.splice(i, 1); rebalance(null); } else if (!add(id)) return;
        refresh(); return;
      }
      if (e.target.closest('[data-pk-all]')) { allFunds.filter(f => f.monthly).forEach(f => { if (!S.items.some(x => x.id === f.id)) add(f.id); }); refresh(); return; }
      if (e.target.closest('[data-pk-more]')) { pkAll = !pkAll; render(); }
    });

    const q = box.querySelector('#pf-q'), dd = box.querySelector('#pf-dd');
    const draw = () => {
      if (!q.value.trim()) { dd.hidden = true; return; }
      dd.hidden = false;
      dd.innerHTML = ddRes.length ? ddRes.map((f, i) => `<button type="button" data-add="${escAttr(f.id)}" class="${i === ddIdx ? 'on' : ''}"><b>${esc(f.mutual_fund)}</b>${f.category === 'ETF' ? '<span class="pf-etf" style="display:inline">ETF</span>' : ''}<span>${esc(f.fund_name || '')} · ${esc(trCls(f.classification))}</span></button>`).join('')
                              : `<div class="pf-none">—</div>`;
    };
    q.addEventListener('input', () => {
      const s = q.value.trim().toUpperCase();
      const inPf = new Set(S.items.map(x => x.id));
      ddRes = !s ? [] : allFunds.filter(f => !inPf.has(f.id) && ((f.mutual_fund || '').toUpperCase().includes(s) || (f.fund_name || '').toUpperCase().includes(s) || (f.classification || '').toUpperCase().includes(s)))
        .sort((a, b) => (b.mutual_fund.toUpperCase().startsWith(s)) - (a.mutual_fund.toUpperCase().startsWith(s))).slice(0, 10);
      ddIdx = 0; draw();
    });
    q.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); ddIdx = Math.min(ddRes.length - 1, ddIdx + 1); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); ddIdx = Math.max(0, ddIdx - 1); draw(); }
      else if (e.key === 'Enter' && ddRes[ddIdx]) { e.preventDefault(); pick(ddRes[ddIdx].id); }
      else if (e.key === 'Escape') { q.value = ''; dd.hidden = true; }
    });
    dd.addEventListener('mousedown', e => { const b = e.target.closest('[data-add]'); if (b) { e.preventDefault(); pick(b.dataset.add); } });
    q.addEventListener('blur', () => setTimeout(() => { dd.hidden = true; }, 120));
    const pick = id => { add(id); render(); const nq = document.getElementById('pf-q'); if (nq) nq.focus(); };
  }

  function copyLink() {
    const p = S.items.map(x => `${encodeURIComponent(x.id)}:${x.w}`).join(',');
    const url = `${location.origin}${location.pathname}#diy?p=${p}&a=${S.amt}`;
    const done = () => showToast(t('pfLinkCopied'));
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => window.prompt(t('pfLink'), url));
    else window.prompt(t('pfLink'), url);
  }

  window.PF = { render, add, has: id => S.items.some(x => x.id === id), count: () => S.items.length, max: MAX };
})();
