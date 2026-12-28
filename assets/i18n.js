// GBS Fund Dashboard v4.11 — assets/i18n.js
// Language: EN/TH texts (I18N), translate helpers t()/tr*(), applyI18n(), setLang(),
// plus the momentum action texts shown in the momentum popover.
// Load order (index.html): i18n.js → core.js → overview.js → nav-report.js → holiday.js → main.js. All files share globals (classic scripts).

// ── Language (EN default / TH) ────────────────────────────────
// Everything on screen is translated except fund codes and fund / master-fund names.
let LANG = (() => { try { return localStorage.getItem('navLang') === 'th' ? 'th' : 'en'; } catch { return 'en'; } })();

const I18N = {
  en: {
    title: 'GBS Fund Dashboard', internal: 'Internal use only',
    source: 'Source: LSEG Refinitiv Data Platform', version: 'Version 4.11 Beta', tagline: 'Markets · Fund performance · Momentum signals',
    invWarn: 'Warning: Investors should understand the product characteristics, return conditions and risks before making an investment decision. Past performance of a mutual fund is not a guarantee of future performance.',
    ovBr: 'Market strength', ovBr_e50: 'Above EMA50', ovBr_e200: 'Above EMA200', ovBr_macd: 'MACD up', ovBr_m1: 'Up over 1 month', ovBrGo: 'See details',
    mktTitle: 'Markets', mktAll: 'All', mktDateTip: 'Previous trading day · Source: LSEG',
    mktGrpEqW: 'US / Europe stocks', mktGrpEqA: 'Asia stocks', mktGrpCr: 'Crypto', mktGrpBd: 'Bond yields', mktGrpCm: 'Commodities', mktGrpFx: 'Currencies', mktGrpOt: 'Other',
    mktThbWeak: 'THB weaker', mktThbStrong: 'THB stronger', mktOil: 'WTI Oil', mktGold: 'Gold',
    createdBy: 'Created by GBS Fund Research', funds: 'funds',
    tabOverview: 'Overview', tabNav: 'NAV Report', tabHoliday: 'Fund Holiday Calendar',
    tabOverviewS: 'Overview', tabNavS: 'NAV', tabHolidayS: 'Holidays', tabDiy: 'DIY Portfolio', tabDiyS: 'DIY',
    xpSave: 'Save', xp_png: 'Save as image (PNG)', xp_pngD: 'High resolution (3×), good for LINE', xp_pdf: 'Save as PDF', xp_pdfD: 'A4 page, ready to print or email',
    xp_copy: 'Copy image', xp_copyD: 'Paste straight into a chat or email', xpWorking: 'Creating file…', xpSaved: 'File saved', xpCopied: 'Image copied',
    xpFail: 'Couldn’t create the file. Try again.', xpNoCopy: 'This browser can’t copy images. Use Save as image instead.', xpAsOf: 'Data as of {d}',
    pfAddBtn: 'Add to DIY portfolio', pfInBtn: 'In DIY portfolio · open', pfAdded: 'Added to DIY portfolio', pfLoadErr: 'Could not load the DIY portfolio. Please refresh the page.',
    glPeriod: 'Top gainers / losers period', mapTitle: 'Risk–return map', mapSub: '{n} funds · 1-year volatility vs 1-year return · dashed lines = median of all funds',
    phGrp: 'Compare groups (max 3)', maxGrp: 'You can pick up to 3 groups', mapFind: 'Find a fund on the map', mapHide: 'Hide funds outside groups',
    mapX: 'Volatility 1Y (%) → more risk', mapY: 'Return 1Y (%)',
    qGood: 'Higher return · lower risk', qHiHi: 'Higher return · higher risk', qLoLo: 'Lower risk · lower return', qBad: 'Higher risk · lower return',
    lgOther: 'Other funds', lgGrpMed: 'Group median', lgMed: 'Median of all funds', mapGrpChip: '{n} funds · median {v}', mapRemove: 'Remove',
    mapTipVol: 'Vol 1Y', mapTipRet: 'Return 1Y', mapEdge: 'beyond the chart edge', mapOpen: 'Open fund details', mapClick: 'Click to open',
    mapNoData: 'The map needs 1Y volatility, which comes from the v6 export macro.',
    mapNote: 'Each dot is one fund. Axes are trimmed to fit most funds; funds beyond the edge sit on the border. Not investment advice.',
    searchFund: 'Search fund…', searchDots: 'Search…', momentumColon: 'Momentum:', all: 'All',
    momStrong: 'Strong', momRising: 'Rising', momFading: 'Fading', momNeutral: 'Neutral', momRecovery: 'Recovery', momDowntrend: 'Downtrend',
    clear: 'Clear', filter: 'Filter',
    colRec: 'Recommended', colMon: 'Monthly Pick', colTop: 'Performance Top 1 Month',
    selectCompare: 'Select to compare',
    thFund: 'Fund Code', thType: 'Type', thStyle: 'Style', thCls: 'Classification', thNav: 'NAV / Price', thMom: 'Momentum',
    techOnly: 'Basic technical information only.', askAnalyst: 'Please contact an analyst for more details.',
    tapClose: 'tap outside to close', loading: 'Loading…',
    maintTitle: "Sorry, we're updating the data", maintSub: "We'll be back shortly",
    phTypes: 'All Types', phStyles: 'All Styles', phCls: 'All Classifications', phHL: 'All Highlights', phFH: 'All Fund Holiday',
    nSelected: '{n} selected',
    hlRec: 'Recommended', hlMon: 'Monthly Pick', recSince: 'since {d}', recSinceTip: 'Recommended since {d}',
    fhToday: 'Closed today ({d})', fhNext: 'Closed next business day ({d})',
    fhWeek: 'Closed this week ({d})', fhNextWeek: 'Closed next week ({d})',
    badgeToday: 'Closed today ({d})', badgeNext: 'Closed next business day ({d})',
    badgeWeek: 'Closed this week ({d})', badgeNextWeek: 'Closed next week ({d})',
    fhNote: 'Holiday data: {range}',
    noResults: 'No results.', countFunds: '{n} funds', noData: 'No Data',
    maxCompare: 'You can compare up to {n} funds', comparing: 'Comparing {n} funds',
    nSelectedCompare: '{n} selected (max {max})', compareBtn: 'Compare', showAll: 'Show All Funds',
    navPrice: 'Price', navUnit: 'NAV/Unit',
    typeMF: 'Mutual Fund', typeETF: 'ETF', styleActive: 'Active', stylePassive: 'Passive',
    momStrongFull: 'Strong Momentum', momRisingFull: 'Rising Momentum',
    momFadingFull: 'Momentum Fading', momNeutralFull: 'Neutral Momentum',
    momRecoveryFull: 'Early Recovery', momDowntrendFull: 'Downtrend', momNoDataFull: 'No Data',
    momNoDataNote: 'Not enough data to assess (new fund or incomplete data).',
    holSearchPh: 'Search fund code, e.g. LHLONGEVITY', today: 'Today',
    holRange: 'Data covers {from} – {to}', holNoData: 'No holiday data yet (upload Fund_data/Fundholiday_MMYYYY.xlsx)',
    holThisWeek: 'This week', holNextWeek: 'Next week', holLastWeek: 'Last week', holOtherWeek: 'Selected week', holPrev: 'Previous', holNext: 'Next',
    holClosedUnit: 'funds closed', holClosedN: '{n} funds closed', holNoneClosed: 'No funds closed', holSeeList: 'See list', holClose: 'Close',
    holNoDataDay: 'No data yet', holAskAmc: 'Check with the AMC before placing an order',
    holShut: 'Closed', holOpen: 'Not closed', holFundWeek: 'closed on {d}', holFundNone: 'no holidays in the week shown, based on the data we have', holFundNext: 'next: {d}',
    holNotFound: 'not in the holiday files, please check with the AMC', holNoMatch: 'No fund code matches "{q}"', holPick: 'Pick a fund to see its holidays',
    holAhead: 'This month and ahead', holPastMonths: 'Past months',
    holLgShade: 'Darker = more funds closed (the number is the fund count)', holLgFund: 'Days this fund is closed',
    holUpcomingTitle: 'Upcoming fund holidays', holDayFilter: 'Filter fund codes…',
    sumGain: 'Top gainers', sumLoss: 'Top losers', sumNone: 'None right now',
    jumpFund: 'Jump to fund', cmdkPh: 'Type a fund code or name', cmdkNone: 'No matching funds', cmdkMove: 'to move', cmdkOpen: 'to open',
    sortDefault: 'Default order', sortHigh: 'Return: high to low', sortLow: 'Return: low to high', sortCode: 'Fund code A–Z', sortMom: 'Momentum',
    c10Title: 'Recent cumulative % change from NAV', c10Range: '{a} – {b} · {n} working days', c10Hint: 'click to highlight the line',
    c10Note: '* Estimates calculated from NAV, with every fund starting at 0% on the same day. These are not % figures from LSEG.',
    c10Cut: 'Only the days that every fund has data for are shown, because their latest dates differ.', c10Skip: 'No daily NAV data: {x}',
    h10Title: 'NAV history, last 10 working days', h10Col: '10 days', h10Date: 'Date', h10Chg: '% Change', h10Total: 'Total over 10 days', h10High: 'High', h10Low: 'Low',
    h10Note: '* The daily % changes and the 10-day total are estimates calculated from NAV against the previous working day, not % figures from LSEG.',
    h10EtfLs: 'The latest day\'s % is based on the market price.',
    h10NoteLs: 'The latest working day is the exception: its % comes from LSEG.', h10None: 'No daily NAV data for this fund',
    h10Etf: 'ETF: this table shows the fund NAV, so it can differ from the market price above.',
    h10Unit: 'ETF: the NAV here uses a different unit or currency from the market price above, so rely on % Change.',
    fdPick: 'Select a fund to see its details', fdReturns: 'Returns', fdNoHol: 'No upcoming holidays in the data',
    fdOpenCal: 'Open in holiday calendar', fdAdd: 'Add to compare', fdRemove: 'Remove from compare', fdClose: 'Close', reset: 'Reset',
    rdTitle: 'Fund profile', rdVsCls: 'vs {n} funds in {c}', rdVsAll: 'vs {n} funds with full data (group too small)',
    rd_r1y: 'Return 1Y', rd_r3m: 'Return 3M', rd_trend: 'Trend', rd_stab: 'Stability (vol 1Y)', rd_mdd: 'Downside protection (MDD 3Y)', rd_sharpe: 'Sharpe 3Y',
    rs_r1y: '1Y', rs_r3m: '3M', rs_trend: 'Trend', rs_stab: 'Stability', rs_mdd: 'MDD 3Y', rs_sharpe: 'Sharpe 3Y',
    rdMddV: 'MDD {v}', rdNo3y: 'No 3Y data', mkTitle: 'Vs market (3Y)',
    perYr: '/ yr', alphaTitle: 'Alpha 3Y', alphaPos: 'Beat its benchmark', alphaNeg: 'Behind its benchmark', alphaVs: 'Benchmark: {b}',
    betaTitle: 'Beta 3Y', betaLow: 'Defensive', betaMid: 'Near market', betaHigh: 'Aggressive',
    rdMedian: 'Peer median (50)', rdVol: 'Vol {v}', rdEma: 'EMA200 {v}', rdNoData: 'No data',
    rdNote: 'Each score is a percentile from 0 to 100: 70 means better than 70% of peers. Only funds with full 1Y and 3Y data count as peers. Stability is high when 1Y volatility is low; downside protection is high when the worst 3Y fall (MDD) is small. Funds younger than 3 years have no 3Y data. Not investment advice.',
    rsiTitle: 'RSI 14', rsiLow: 'Oversold', rsiMid: 'Normal', rsiHigh: 'Overbought', rdScores: 'Scores (0–100)', rdFactor: 'Factor',
    // Peer Ranking tab (v4.7)
    tabPeer: 'Peer Ranking', tabPeerS: 'Ranking', prLoadErr: 'Could not load the Peer Ranking page. Please refresh the page.',
    prTitle: 'Peer ranking', prSub: 'Funds in the same group compared on return and risk · data as of {d}',
    prGroup: 'Fund group', prOptRank: 'Can be ranked', prOptSmall: 'Too few funds, numbers only',
    prCnt: '{n} funds ranked', prCntSmall: '{n} funds with full data', prCntSkip: '{n} left out (incomplete data)',
    prSort: 'Sort by', prScore: 'Total score', prOutOf: 'out of 100', prRank: 'Rank', prFund: 'Fund', prRankOf: 'Rank {r} of {n}',
    prD_r1y: 'Return 1Y', prD_stab: 'Volatility 1Y', prD_mdd: 'Max Drawdown 3Y', prD_sharpe: 'Sharpe 3Y',
    prH_r1y: 'higher is better', prH_stab: 'lower is better', prH_mdd: 'smaller is better', prH_sharpe: 'higher is better',
    prG_r1y: 'high return', prG_stab: 'low volatility', prG_mdd: 'small drawdown', prG_sharpe: 'good return for the risk',
    prB_r1y: 'low return', prB_stab: 'high volatility', prB_mdd: 'deep drawdown', prB_sharpe: 'poor return for the risk',
    prGood: 'Strong in', prBad: 'Watch', prEven: 'No single standout area',
    prMomNote: 'not scored', prMedian: 'Group median',
    prQ1: 'top 25%', prQ2: 'upper half', prQ3: 'lower half', prQ4: 'bottom 25%', prEach: 'up to 25 each',
    prSmall: 'Fewer than {n} funds in this group have full data, so it is not ranked. The numbers are shown for reference.',
    prNone: 'No fund in this group has all 4 numbers yet, so it cannot be compared.',
    prSkip: '{n} funds left out because their data is incomplete', prMiss: 'missing', prOpenNav: 'Open in NAV Report', prHowT: 'How the score works',
    prHow: 'Each area is a percentile from 0 to 100 inside the group: 100 is the best in the group, 0 is the lowest.|Total score = Return 1Y, Volatility 1Y, Max Drawdown 3Y and Sharpe 3Y, 25 points each.|Funds missing any of these numbers are left out completely and are not used for comparison.|Only groups with {n} or more complete funds are ranked. Gaps of 1–2 points are too small to matter.|Based on the master fund or ETF, so the Thai fund’s result can differ because of currency and fees.|Past statistics for internal use only. Not investment advice.',
    // Market Breadth tab (v4.7)
    tabBreadth: 'Market Breadth', tabBreadthS: 'Breadth', brLoadErr: 'Could not load the Market Breadth page. Please refresh the page.',
    brTitle: 'Market breadth', brSub: 'How many funds are in good shape right now · {n} funds after filters · data as of {d}',
    brAll: 'All types', brAllSty: 'All styles', brAllGrp: 'All fund groups', brHL: 'Recommended / Monthly Pick only',
    brScore: 'Market strength score', brScoreNote: 'Average of the 4 main gauges (0–100)',
    brZones: '0–20 very weak · 20–40 weak · 40–60 neutral · 60–80 strong · 80–100 very strong',
    brZ1: 'Very weak', brZ2: 'Weak', brZ3: 'Neutral', brZ4: 'Strong', brZ5: 'Very strong',
    brGaugesSub: 'Main gauges — click one to list the funds that pass',
    brG_e50: 'NAV above EMA 50', brG_e50D: 'short–medium trend', brG_e200: 'NAV above EMA 200', brG_e200D: 'long-term trend',
    brG_macd: 'MACD above its signal line', brG_macdD: 'momentum building', brG_m1: 'Positive 1-month return', brG_m1D: 'funds up over 1 month',
    brOf: '{h} of {n}',
    brAD: 'Funds up / down by period', brADSub: 'Click the green or red part to list the funds', brADNet: 'Right-hand number = (up − down) ÷ total',
    brRead: 'Reading:', brRdBounce: 'Over 1W, {s}% of funds are up, but only {l}% over 3M — a bounce inside a bigger downtrend. Watch whether it holds.',
    brRdPause: 'The bigger picture is still up (3M {l}%) but the short term is weakening (1W {s}%) — possibly a pause.',
    brRdSame: 'Short term (1W {s}%) and 3M ({l}%) point the same way.',
    brEma: 'Distance from EMA 200', brEmaSub: 'Left = far below the line (deep fall) · right = far above it (stretched)', brDeep: 'Deep fall', brStretch: 'Stretched',
    brRsi: 'RSI (14) distribution', brRsiSub: 'Left = oversold (below 30) · right = overbought (70 or more)',
    brGrp: 'Breadth by fund group', brGrpSub: '% of funds in each group that pass each test (groups with 3+ funds) · click a heading to sort · click a row to list its funds',
    brThGrp: 'Fund group', brThN: 'Funds', brThE50: '% above EMA50', brThE200: '% above EMA200', brThMacd: '% MACD up', brThM1: '% 1M up', brThRsi: 'Avg RSI', brThScore: 'Score',
    brNoGrp: 'No group has 3 or more funds with these filters.',
    brNote: 'Counts use the latest NAV, EMA, MACD and RSI in the data file. A fund missing a value is left out of that gauge only. Not investment advice.',
    brListSub: '{f} · {n} funds · sorted by 1M', brThFund: 'Fund', brThVs200: 'vs EMA200', brClose: 'Close', brEmpty: 'No funds',
    brUpIn: 'Up over {p}', brDnIn: 'Down over {p}', brEmaBin: 'EMA 200 distance {r}', brRsiBin: 'RSI {r}',
    brCopy: 'Copy codes', brCsv: 'Download CSV', brOpenNav: 'Open in NAV Report', brToDiy: 'Add to DIY portfolio',
    brCopied: 'Copied {n} fund codes', brCopyFail: 'Could not copy in this browser', brCsvDone: 'CSV downloaded',
    brDiyAdded: 'Added {n} fund(s) to the DIY portfolio', brDiyFull: 'Added {n} fund(s) — the DIY portfolio holds up to {max}', brDiyNone: 'The DIY portfolio is full ({max} funds)',
    brChip: 'Breadth list: {t} ({n})', brChipClear: 'Show all funds again',
  },
  th: {
    title: 'GBS Fund Dashboard', internal: 'ใช้ภายในเท่านั้น',
    source: 'แหล่งข้อมูล: LSEG Refinitiv Data Platform', version: 'เวอร์ชัน 4.11 Beta', tagline: 'ภาพรวมตลาด · ผลการดำเนินงานกองทุน · สัญญาณ Momentum',
    invWarn: 'คำเตือน: ผู้ลงทุนควรทำความเข้าใจลักษณะสินค้า เงื่อนไขผลตอบแทน และความเสี่ยงก่อนตัดสินใจลงทุน ผลการดำเนินงานในอดีตของกองทุนรวม มิได้เป็นสิ่งยืนยันถึงผลการดำเนินงานในอนาคต',
    ovBr: 'ความแข็งแรงตลาด', ovBr_e50: 'เหนือ EMA50', ovBr_e200: 'เหนือ EMA200', ovBr_macd: 'MACD ขึ้น', ovBr_m1: '1 เดือนเป็นบวก', ovBrGo: 'ดูรายละเอียด',
    mktTitle: 'ตลาด', mktAll: 'ทั้งหมด', mktDateTip: 'วันทำการก่อนหน้า · ที่มา LSEG',
    mktGrpEqW: 'หุ้นสหรัฐฯ / ยุโรป', mktGrpEqA: 'หุ้นเอเชีย', mktGrpCr: 'คริปโต', mktGrpBd: 'อัตราผลตอบแทนพันธบัตร', mktGrpCm: 'สินค้าโภคภัณฑ์', mktGrpFx: 'ค่าเงิน', mktGrpOt: 'อื่น ๆ',
    mktThbWeak: 'บาทอ่อน', mktThbStrong: 'บาทแข็ง', mktOil: 'น้ำมัน WTI', mktGold: 'ทองคำ',
    createdBy: 'จัดทำโดย GBS Fund Research', funds: 'กองทุน',
    tabOverview: 'ภาพรวม', tabNav: 'รายงาน NAV', tabHoliday: 'ปฏิทินวันหยุดกองทุน',
    tabOverviewS: 'ภาพรวม', tabNavS: 'NAV', tabHolidayS: 'วันหยุด', tabDiy: 'จัดพอร์ต DIY', tabDiyS: 'พอร์ต',
    xpSave: 'บันทึก', xp_png: 'บันทึกเป็นรูปภาพ (PNG)', xp_pngD: 'ความละเอียดสูง 3 เท่า เหมาะส่ง LINE', xp_pdf: 'บันทึกเป็น PDF', xp_pdfD: 'ขนาด A4 พร้อมพิมพ์หรือแนบอีเมล',
    xp_copy: 'คัดลอกรูปภาพ', xp_copyD: 'วางในแชทหรืออีเมลได้ทันที', xpWorking: 'กำลังสร้างไฟล์…', xpSaved: 'บันทึกไฟล์แล้ว', xpCopied: 'คัดลอกรูปแล้ว',
    xpFail: 'สร้างไฟล์ไม่สำเร็จ ลองอีกครั้ง', xpNoCopy: 'เบราว์เซอร์นี้คัดลอกรูปไม่ได้ ใช้บันทึกเป็นรูปภาพแทน', xpAsOf: 'ข้อมูล ณ {d}',
    pfAddBtn: 'เพิ่มเข้าพอร์ต DIY', pfInBtn: 'อยู่ในพอร์ต DIY · เปิดดู', pfAdded: 'เพิ่มเข้าพอร์ต DIY แล้ว', pfLoadErr: 'โหลดหน้าจัดพอร์ตไม่สำเร็จ กรุณารีเฟรชหน้า',
    glPeriod: 'ช่วงเวลาของผลตอบแทนสูงสุด / ต่ำสุด', mapTitle: 'แผนที่ความเสี่ยงกับผลตอบแทน', mapSub: '{n} กองทุน · ความผันผวน 1 ปี เทียบผลตอบแทน 1 ปี · เส้นประ = ค่ากลางของทุกกอง',
    phGrp: 'เลือกกลุ่มเพื่อเทียบ (สูงสุด 3)', maxGrp: 'เลือกได้สูงสุด 3 กลุ่ม', mapFind: 'ค้นหากองบนกราฟ', mapHide: 'ซ่อนกองนอกกลุ่ม',
    mapX: 'ความผันผวน 1Y (%) → เสี่ยงมากขึ้น', mapY: 'ผลตอบแทน 1Y (%)',
    qGood: 'ผลตอบแทนดี · เสี่ยงต่ำ', qHiHi: 'ผลตอบแทนดี · เสี่ยงสูง', qLoLo: 'เสี่ยงต่ำ · ผลตอบแทนต่ำ', qBad: 'เสี่ยงสูง · ผลตอบแทนต่ำ',
    lgOther: 'กองอื่น', lgGrpMed: 'ค่ากลางของกลุ่ม', lgMed: 'ค่ากลางทุกกอง', mapGrpChip: '{n} กอง · ค่ากลาง {v}', mapRemove: 'นำออก',
    mapTipVol: 'ผันผวน 1Y', mapTipRet: 'ผลตอบแทน 1Y', mapEdge: 'เกินขอบกราฟ', mapOpen: 'เปิดรายละเอียดกอง', mapClick: 'คลิกเพื่อเปิด',
    mapNoData: 'กราฟนี้ต้องใช้ความผันผวน 1Y จากมาโคร export v6',
    mapNote: 'จุดหนึ่งจุดคือกองทุนหนึ่งกอง แกนถูกตัดให้พอดีกับกองส่วนใหญ่ กองที่เกินจะอยู่ที่ขอบกราฟ ไม่ใช่คำแนะนำการลงทุน',
    searchFund: 'ค้นหากองทุน…', searchDots: 'ค้นหา…', momentumColon: 'โมเมนตัม:', all: 'ทั้งหมด',
    momStrong: 'แข็งแกร่ง', momRising: 'ขาขึ้น', momFading: 'อ่อนแรง', momNeutral: 'ทรงตัว', momRecovery: 'เริ่มฟื้น', momDowntrend: 'ขาลง',
    clear: 'ล้าง', filter: 'ตัวกรอง',
    colRec: 'กองทุนแนะนำ', colMon: 'กองทุนเด่นประจำเดือน', colTop: 'ผลตอบแทนสูงสุด 1 เดือน',
    selectCompare: 'เลือกเพื่อเปรียบเทียบ',
    thFund: 'รหัสกองทุน', thType: 'ประเภท', thStyle: 'สไตล์', thCls: 'กลุ่มกองทุน', thNav: 'NAV / ราคา', thMom: 'โมเมนตัม',
    techOnly: 'เป็นเพียงข้อมูล Technical เบื้องต้นเท่านั้น', askAnalyst: 'ท่านสามารถสอบถามนักวิเคราะห์หากต้องการข้อมูลเพิ่มเติม',
    tapClose: 'แตะด้านนอกเพื่อปิด', loading: 'กำลังโหลด…',
    maintTitle: 'ขออภัย กำลังอยู่ระหว่างการ Update ข้อมูล', maintSub: 'โดยเราจะกลับมาในเร็ว ๆ นี้',
    phTypes: 'ทุกประเภท', phStyles: 'ทุกสไตล์', phCls: 'ทุกกลุ่มกองทุน', phHL: 'ทุกไฮไลต์', phFH: 'วันหยุดกองทุนทั้งหมด',
    nSelected: 'เลือก {n} รายการ',
    hlRec: 'กองทุนแนะนำ', hlMon: 'กองทุนเด่นประจำเดือน', recSince: 'ตั้งแต่ {d}', recSinceTip: 'แนะนำตั้งแต่ {d}',
    fhToday: 'กองทุนที่หยุดในวันนี้ ({d})', fhNext: 'กองทุนที่หยุดในวันทำการถัดไป ({d})',
    fhWeek: 'กองทุนที่หยุดในสัปดาห์นี้ ({d})', fhNextWeek: 'กองทุนที่หยุดในสัปดาห์หน้า ({d})',
    badgeToday: 'กองทุนที่หยุดในวันนี้ ({d})', badgeNext: 'กองทุนนี้หยุดในวันทำการถัดไป ({d})',
    badgeWeek: 'กองทุนที่หยุดในสัปดาห์นี้ ({d})', badgeNextWeek: 'กองทุนที่หยุดในสัปดาห์หน้า ({d})',
    fhNote: 'ข้อมูลวันหยุด: {range}',
    noResults: 'ไม่พบข้อมูล', countFunds: '{n} กองทุน', noData: 'ไม่มีข้อมูล',
    maxCompare: 'เลือกเปรียบเทียบได้สูงสุด {n} กองทุน', comparing: 'กำลังเปรียบเทียบ {n} กองทุน',
    nSelectedCompare: 'เลือกแล้ว {n} กองทุน (สูงสุด {max})', compareBtn: 'เปรียบเทียบ', showAll: 'แสดงทุกกองทุน',
    navPrice: 'ราคา', navUnit: 'NAV/หน่วย',
    typeMF: 'กองทุนรวม', typeETF: 'ETF', styleActive: 'เชิงรุก', stylePassive: 'เชิงรับ',
    momStrongFull: 'โมเมนตัมแข็งแกร่ง', momRisingFull: 'โมเมนตัมขาขึ้น',
    momFadingFull: 'โมเมนตัมอ่อนแรง', momNeutralFull: 'โมเมนตัมทรงตัว',
    momRecoveryFull: 'เริ่มฟื้นตัว', momDowntrendFull: 'แนวโน้มขาลง', momNoDataFull: 'ไม่มีข้อมูล',
    momNoDataNote: 'ข้อมูลไม่พอประเมิน (กองใหม่หรือข้อมูลไม่ครบ)',
    holSearchPh: 'ค้นหารหัสกองทุน เช่น LHLONGEVITY', today: 'วันนี้',
    holRange: 'ข้อมูลครอบคลุม {from} – {to}', holNoData: 'ยังไม่มีข้อมูลวันหยุด (อัปโหลด Fund_data/Fundholiday_MMYYYY.xlsx)',
    holThisWeek: 'สัปดาห์นี้', holNextWeek: 'สัปดาห์หน้า', holLastWeek: 'สัปดาห์ที่แล้ว', holOtherWeek: 'สัปดาห์ที่เลือก', holPrev: 'ก่อนหน้า', holNext: 'ถัดไป',
    holClosedUnit: 'กองหยุด', holClosedN: 'หยุด {n} กอง', holNoneClosed: 'ไม่มีกองหยุด', holSeeList: 'ดูรายชื่อ', holClose: 'ปิด',
    holNoDataDay: 'ยังไม่มีข้อมูล', holAskAmc: 'โปรดเช็กกับ บลจ. ก่อนทำรายการ',
    holShut: 'หยุด', holOpen: 'ไม่หยุด', holFundWeek: 'หยุด {d}', holFundNone: 'ไม่มีวันหยุดในสัปดาห์ที่แสดง ตามข้อมูลที่มี', holFundNext: 'ครั้งถัดไป {d}',
    holNotFound: 'ไม่พบในไฟล์วันหยุด โปรดเช็กกับ บลจ.', holNoMatch: 'ไม่พบรหัส "{q}"', holPick: 'เลือกกองทุนเพื่อดูวันหยุด',
    holAhead: 'เดือนนี้และเดือนถัดไป', holPastMonths: 'เดือนที่ผ่านมา',
    holLgShade: 'ยิ่งเข้มยิ่งมีกองหยุดมาก (ตัวเลขคือจำนวนกอง)', holLgFund: 'วันที่กองนี้หยุด',
    holUpcomingTitle: 'วันหยุดกองทุนที่กำลังจะมาถึง', holDayFilter: 'กรองรหัสกองทุน…',
    sumGain: 'ผลตอบแทนสูงสุด', sumLoss: 'ผลตอบแทนต่ำสุด', sumNone: 'ยังไม่มีรายการ',
    jumpFund: 'ไปที่กองทุน', cmdkPh: 'พิมพ์รหัสหรือชื่อกองทุน', cmdkNone: 'ไม่พบกองทุน', cmdkMove: 'เลื่อน', cmdkOpen: 'เปิด',
    sortDefault: 'ลำดับเริ่มต้น', sortHigh: 'ผลตอบแทน: มากไปน้อย', sortLow: 'ผลตอบแทน: น้อยไปมาก', sortCode: 'รหัสกองทุน A–Z', sortMom: 'โมเมนตัม',
    c10Title: '% สะสมย้อนหลังจาก NAV', c10Range: '{a} – {b} · {n} วันทำการ', c10Hint: 'คลิกเพื่อเน้นเส้น',
    c10Note: '* เป็นค่าประมาณการที่คำนวณจากราคา NAV โดยให้ทุกกองเริ่มที่ 0% ในวันเดียวกัน ไม่ใช่ข้อมูล % จาก LSEG',
    c10Cut: 'แสดงเฉพาะช่วงที่ทุกกองมีข้อมูล เพราะวันที่ล่าสุดของแต่ละกองไม่เท่ากัน', c10Skip: 'ไม่มีข้อมูล NAV รายวัน: {x}',
    h10Title: 'NAV ย้อนหลัง 10 วันทำการ', h10Col: '10 วัน', h10Date: 'วันที่', h10Chg: '% Change', h10Total: 'รวม 10 วันทำการ', h10High: 'สูงสุด', h10Low: 'ต่ำสุด',
    h10Note: '* % Change รายวันและผลรวม 10 วันทำการ เป็นค่าประมาณการที่คำนวณจากราคา NAV เทียบวันทำการก่อนหน้า ไม่ใช่ข้อมูล % จาก LSEG',
    h10EtfLs: 'ส่วน % วันล่าสุดคิดจากราคาตลาด',
    h10NoteLs: '(ยกเว้นวันทำการล่าสุด ใช้ % จาก LSEG)', h10None: 'ไม่มีข้อมูล NAV รายวันของกองนี้',
    h10Etf: 'ETF: ตารางนี้คือ NAV ของกองทุน จึงอาจต่างจากราคาตลาดด้านบน',
    h10Unit: 'ETF: NAV ในตารางเป็นคนละหน่วยหรือสกุลเงินกับราคาตลาดด้านบน ให้ดู % Change เป็นหลัก',
    fdPick: 'เลือกกองทุนเพื่อดูรายละเอียด', fdReturns: 'ผลตอบแทน', fdNoHol: 'ไม่มีวันหยุดที่กำลังจะมาถึงในข้อมูล',
    fdOpenCal: 'ดูในปฏิทินวันหยุด', fdAdd: 'เพิ่มเพื่อเปรียบเทียบ', fdRemove: 'นำออกจากการเปรียบเทียบ', fdClose: 'ปิด', reset: 'รีเซ็ต',
    rdTitle: 'โปรไฟล์กองทุน', rdVsCls: 'เทียบกับ {n} กองทุนในกลุ่ม {c}', rdVsAll: 'เทียบกับ {n} กองทุนที่ข้อมูลครบ (กลุ่มนี้เล็กเกินไป)',
    rd_r1y: 'ผลตอบแทน 1Y', rd_r3m: 'ผลตอบแทน 3M', rd_trend: 'แนวโน้ม', rd_stab: 'ความนิ่ง (ผันผวน 1Y)', rd_mdd: 'ป้องกันขาลง (MDD 3Y)', rd_sharpe: 'Sharpe 3Y',
    rs_r1y: '1Y', rs_r3m: '3M', rs_trend: 'แนวโน้ม', rs_stab: 'ความนิ่ง', rs_mdd: 'MDD 3Y', rs_sharpe: 'Sharpe 3Y',
    rdMddV: 'MDD {v}', rdNo3y: 'ไม่มีข้อมูล 3 ปี', mkTitle: 'เทียบกับตลาด (3Y)',
    perYr: 'ต่อปี', alphaTitle: 'Alpha 3Y', alphaPos: 'ชนะดัชนีอ้างอิง', alphaNeg: 'แพ้ดัชนีอ้างอิง', alphaVs: 'ดัชนีอ้างอิง: {b}',
    betaTitle: 'Beta 3Y', betaLow: 'ตั้งรับ', betaMid: 'ใกล้เคียงตลาด', betaHigh: 'ขึ้นลงแรง',
    rdMedian: 'ค่ากลางของกลุ่ม (50)', rdVol: 'ผันผวน {v}', rdEma: 'EMA200 {v}', rdNoData: 'ไม่มีข้อมูล',
    rdNote: 'คะแนนแต่ละด้านเป็นเปอร์เซ็นไทล์ 0–100 เช่น 70 คือดีกว่า 70% ของกองทุนในกลุ่มเดียวกัน โดยเทียบเฉพาะกองทุนที่ข้อมูล 1Y และ 3Y ครบ ความนิ่งสูงแปลว่าผันผวน 1 ปีต่ำ ป้องกันขาลงสูงแปลว่าช่วงที่ลงหนักสุดใน 3 ปี (MDD) ลงน้อย กองที่อายุไม่ถึง 3 ปีจะไม่มีข้อมูล 3Y ไม่ใช่คำแนะนำการลงทุน',
    rsiTitle: 'RSI 14', rsiLow: 'ขายมากเกินไป', rsiMid: 'ปกติ', rsiHigh: 'ซื้อมากเกินไป', rdScores: 'คะแนน (0–100)', rdFactor: 'ด้าน',
    // Peer Ranking tab (v4.7)
    tabPeer: 'จัดอันดับกลุ่ม', tabPeerS: 'อันดับ', prLoadErr: 'โหลดหน้าจัดอันดับกลุ่มไม่สำเร็จ กรุณารีเฟรชหน้า',
    prTitle: 'จัดอันดับในกลุ่ม', prSub: 'เทียบกองทุนในกลุ่มเดียวกันจากผลตอบแทนและความเสี่ยง · ข้อมูล ณ {d}',
    prGroup: 'กลุ่มกองทุน', prOptRank: 'จัดอันดับได้', prOptSmall: 'กองทุนน้อยเกินไป ดูตัวเลขอย่างเดียว',
    prCnt: 'จัดอันดับ {n} กองทุน', prCntSmall: 'ข้อมูลครบ {n} กองทุน', prCntSkip: 'ไม่นำมาคำนวณ {n} กองทุน (ข้อมูลไม่ครบ)',
    prSort: 'เรียงตาม', prScore: 'คะแนนรวม', prOutOf: 'เต็ม 100', prRank: 'อันดับ', prFund: 'กองทุน', prRankOf: 'อันดับ {r} จาก {n}',
    prD_r1y: 'ผลตอบแทน 1Y', prD_stab: 'ความผันผวน 1Y', prD_mdd: 'Max Drawdown 3Y', prD_sharpe: 'Sharpe 3Y',
    prH_r1y: 'สูงได้คะแนนมาก', prH_stab: 'ต่ำได้คะแนนมาก', prH_mdd: 'ลงน้อยได้คะแนนมาก', prH_sharpe: 'สูงได้คะแนนมาก',
    prG_r1y: 'ผลตอบแทนสูง', prG_stab: 'ผันผวนต่ำ', prG_mdd: 'ขาดทุนสูงสุดน้อย', prG_sharpe: 'คุ้มความเสี่ยง',
    prB_r1y: 'ผลตอบแทนต่ำ', prB_stab: 'ผันผวนสูง', prB_mdd: 'เคยขาดทุนหนัก', prB_sharpe: 'ไม่คุ้มความเสี่ยง',
    prGood: 'เด่น', prBad: 'ควรระวัง', prEven: 'ไม่มีด้านที่เด่นเป็นพิเศษ',
    prMomNote: 'ไม่นับคะแนน', prMedian: 'ค่ากลางของกลุ่ม',
    prQ1: 'กลุ่มบน 25%', prQ2: 'ครึ่งบน', prQ3: 'ครึ่งล่าง', prQ4: 'กลุ่มล่าง 25%', prEach: 'ด้านละไม่เกิน 25',
    prSmall: 'กลุ่มนี้มีกองทุนที่ข้อมูลครบไม่ถึง {n} กอง จึงไม่จัดอันดับ แสดงเฉพาะตัวเลขให้ดูประกอบ',
    prNone: 'กลุ่มนี้ยังไม่มีกองทุนที่ข้อมูลครบทั้ง 4 ด้าน จึงยังเทียบกันไม่ได้',
    prSkip: 'ไม่นำมาคำนวณ {n} กองทุน เพราะข้อมูลไม่ครบ', prMiss: 'ไม่มี', prOpenNav: 'ดูในรายงาน NAV', prHowT: 'วิธีคิดคะแนน',
    prHow: 'แต่ละด้านคิดเป็นเปอร์เซ็นไทล์ 0–100 เทียบกับกองทุนในกลุ่มเดียวกัน 100 คือดีที่สุดในกลุ่ม 0 คือต่ำสุดในกลุ่ม|คะแนนรวม = ผลตอบแทน 1Y, ความผันผวน 1Y, Max Drawdown 3Y และ Sharpe 3Y ด้านละ 25 คะแนน|กองทุนที่ขาดข้อมูลด้านใดด้านหนึ่งจะไม่ถูกนำมาคำนวณ และไม่นับเป็นกองทุนเปรียบเทียบ|จัดอันดับเฉพาะกลุ่มที่มีกองทุนข้อมูลครบ {n} กองขึ้นไป คะแนนต่างกัน 1–2 คะแนนถือว่าใกล้เคียงกัน|ใช้ข้อมูลของกองทุนหลักหรือ ETF ที่ลงทุน ผลของกองทุนไทยอาจต่างไปตามค่าเงินและค่าธรรมเนียม|เป็นข้อมูลสถิติย้อนหลังเบื้องต้น ใช้ภายในเท่านั้น ไม่ใช่คำแนะนำการลงทุน',
    // Market Breadth tab (v4.7)
    tabBreadth: 'ความแข็งแรงตลาด', tabBreadthS: 'Breadth', brLoadErr: 'โหลดหน้าความแข็งแรงตลาดไม่สำเร็จ กรุณารีเฟรชหน้า',
    brTitle: 'ความแข็งแรงของตลาดกองทุน (Market breadth)', brSub: 'ตอนนี้กองทุนส่วนใหญ่แข็งแรงแค่ไหน · {n} กองทุนตามตัวกรอง · ข้อมูล ณ {d}',
    brAll: 'ทุกประเภท', brAllSty: 'ทุกสไตล์', brAllGrp: 'ทุกกลุ่มกองทุน', brHL: 'เฉพาะกองทุนแนะนำ / Monthly Pick',
    brScore: 'คะแนนความแข็งแรงตลาด', brScoreNote: 'ค่าเฉลี่ยของมาตรวัดหลัก 4 ตัว (0–100)',
    brZones: '0–20 อ่อนแอมาก · 20–40 อ่อนแอ · 40–60 กลาง ๆ · 60–80 แข็งแรง · 80–100 แข็งแรงมาก',
    brZ1: 'อ่อนแอมาก', brZ2: 'อ่อนแอ', brZ3: 'กลาง ๆ', brZ4: 'แข็งแรง', brZ5: 'แข็งแรงมาก',
    brGaugesSub: 'มาตรวัดหลัก — กดเพื่อดูรายชื่อกองทุนที่ผ่านเงื่อนไข',
    brG_e50: 'NAV อยู่เหนือเส้น EMA 50', brG_e50D: 'แนวโน้มระยะสั้น–กลาง', brG_e200: 'NAV อยู่เหนือเส้น EMA 200', brG_e200D: 'แนวโน้มระยะยาว',
    brG_macd: 'MACD อยู่เหนือเส้น Signal', brG_macdD: 'แรงส่งกำลังเพิ่ม', brG_m1: 'ผลตอบแทน 1 เดือนเป็นบวก', brG_m1D: 'กองทุนที่กำไรใน 1 เดือน',
    brOf: '{h} จาก {n}',
    brAD: 'กองทุนขึ้น / ลง ตามช่วงเวลา', brADSub: 'กดส่วนสีเขียวหรือแดงเพื่อดูรายชื่อ', brADNet: 'ตัวเลขขวา = (ขึ้น − ลง) ÷ ทั้งหมด',
    brRead: 'อ่าน:', brRdBounce: 'ช่วง 1 สัปดาห์ กองทุนขึ้น {s}% แต่ช่วง 3 เดือนขึ้นแค่ {l}% → ตลาดกำลังเด้งกลับในภาพใหญ่ที่ยังเป็นขาลง ต้องดูว่าจะไปต่อได้หรือไม่',
    brRdPause: 'ภาพใหญ่ยังขึ้น (3M {l}%) แต่ระยะสั้นเริ่มอ่อน (1W {s}%) → อาจเป็นช่วงพักตัว',
    brRdSame: 'ระยะสั้น (1W {s}%) และระยะ 3M ({l}%) ไปในทางเดียวกัน',
    brEma: 'ระยะห่างจากเส้น EMA 200', brEmaSub: 'ซ้าย = ต่ำกว่าเส้นมาก (ลงลึก) · ขวา = สูงกว่าเส้นมาก (ยืดตัว)', brDeep: 'ลงลึก', brStretch: 'ยืดตัว',
    brRsi: 'การกระจายของ RSI (14)', brRsiSub: 'ซ้าย = ขายมากเกินไป (ต่ำกว่า 30) · ขวา = ซื้อมากเกินไป (70 ขึ้นไป)',
    brGrp: 'ความแข็งแรงแยกตามกลุ่มกองทุน', brGrpSub: '% ของกองทุนในกลุ่มที่ผ่านแต่ละเงื่อนไข (กลุ่มที่มี 3 กองขึ้นไป) · กดหัวคอลัมน์เพื่อเรียง · กดแถวเพื่อดูรายชื่อ',
    brThGrp: 'กลุ่มกองทุน', brThN: 'จำนวน', brThE50: '% เหนือ EMA50', brThE200: '% เหนือ EMA200', brThMacd: '% MACD ขึ้น', brThM1: '% 1M บวก', brThRsi: 'RSI เฉลี่ย', brThScore: 'คะแนน',
    brNoGrp: 'ไม่มีกลุ่มที่มีกองทุน 3 กองขึ้นไปตามตัวกรองนี้',
    brNote: 'นับจากค่า NAV, EMA, MACD และ RSI ล่าสุดในไฟล์ข้อมูล กองทุนที่ไม่มีค่าใดจะไม่ถูกนับเฉพาะในมาตรวัดนั้น ไม่ใช่คำแนะนำการลงทุน',
    brListSub: '{f} · {n} กองทุน · เรียงตาม 1M', brThFund: 'กองทุน', brThVs200: 'เทียบ EMA200', brClose: 'ปิด', brEmpty: 'ไม่มีกองทุน',
    brUpIn: 'ขึ้นในช่วง {p}', brDnIn: 'ลงในช่วง {p}', brEmaBin: 'ห่างจาก EMA 200 {r}', brRsiBin: 'RSI {r}',
    brCopy: 'คัดลอกรหัสกองทุน', brCsv: 'ดาวน์โหลด CSV', brOpenNav: 'เปิดใน NAV Report', brToDiy: 'ส่งเข้าพอร์ต DIY',
    brCopied: 'คัดลอก {n} รหัสกองทุนแล้ว', brCopyFail: 'คัดลอกไม่ได้ในเบราว์เซอร์นี้', brCsvDone: 'ดาวน์โหลด CSV แล้ว',
    brDiyAdded: 'เพิ่ม {n} กองทุนเข้าพอร์ต DIY แล้ว', brDiyFull: 'เพิ่มได้ {n} กองทุน — พอร์ต DIY รับได้สูงสุด {max} กอง', brDiyNone: 'พอร์ต DIY เต็มแล้ว ({max} กอง)',
    brChip: 'รายชื่อจาก Breadth: {t} ({n})', brChipClear: 'แสดงทุกกองทุนอีกครั้ง',
  }
};

// Classification names come from the Excel data in English; Thai labels for display only
// (filtering still uses the original English value). Unknown values fall back to English.
const CLS_TH = {
  'AI': 'ปัญญาประดิษฐ์ (AI)',
  'Agribusiness': 'ธุรกิจการเกษตร',
  'Asia, Asia ex Japan Equity (Active Fund)': 'หุ้นเอเชีย / เอเชียไม่รวมญี่ปุ่น (เชิงรุก)',
  'Asia, Emerging, China, Other Fixed Income (Active Fund)': 'ตราสารหนี้เอเชีย ตลาดเกิดใหม่ จีน และอื่น ๆ (เชิงรุก)',
  'BRIC, BIC, LATAM (Active Fund)': 'หุ้น BRIC, BIC, ละตินอเมริกา (เชิงรุก)',
  'Blockchain and Digital Assets': 'บล็อกเชนและสินทรัพย์ดิจิทัล',
  'China Equity (Active Fund)': 'หุ้นจีน (เชิงรุก)',
  'China Technology': 'เทคโนโลยีจีน',
  'Clean Energy': 'พลังงานสะอาด',
  'Cryptocurrency ***(UI)***': 'คริปโทเคอร์เรนซี ***(UI)***',
  'Cybersecurity': 'ความปลอดภัยไซเบอร์',
  'Defense': 'กลาโหม',
  'EV': 'ยานยนต์ไฟฟ้า (EV)',
  'Electrification and Smart Grid': 'ระบบไฟฟ้าและสมาร์ทกริด',
  'Emerging Markets Equity (Active Fund)': 'หุ้นตลาดเกิดใหม่ (เชิงรุก)',
  'Emerging Markets Equity (Passive Fund)': 'หุ้นตลาดเกิดใหม่ (เชิงรับ)',
  'Energy': 'พลังงาน',
  'Entertainment': 'ความบันเทิง',
  'European Equity (Active Fund)': 'หุ้นยุโรป (เชิงรุก)',
  'Financials': 'การเงิน',
  'Foreign Property, REITs, Infrastructure (Active Fund)': 'อสังหาฯ REITs และโครงสร้างพื้นฐานต่างประเทศ (เชิงรุก)',
  'Global Equity (Active Fund)': 'หุ้นโลก (เชิงรุก)',
  'Global Fixed Income (Active Fund)': 'ตราสารหนี้โลก (เชิงรุก)',
  'Gold': 'ทองคำ',
  'Gold Miners, Silver Miners and Copper Miners': 'เหมืองทองคำ เงิน และทองแดง',
  'Healthcare and Biotech': 'สุขภาพและเทคโนโลยีชีวภาพ',
  'Hong Kong Equity': 'หุ้นฮ่องกง',
  'India Equity (Active Fund)': 'หุ้นอินเดีย (เชิงรุก)',
  'India Equity (Passive Fund)': 'หุ้นอินเดีย (เชิงรับ)',
  'Japan Equity (Active Fund)': 'หุ้นญี่ปุ่น (เชิงรุก)',
  'Japan Technology': 'เทคโนโลยีญี่ปุ่น',
  'Korea Equity (Active Fund)': 'หุ้นเกาหลี (เชิงรุก)',
  'Korea Equity (Passive Fund)': 'หุ้นเกาหลี (เชิงรับ)',
  'Lifestyle': 'ไลฟ์สไตล์',
  'Nuclear and Uranium': 'นิวเคลียร์และยูเรเนียม',
  'Oil': 'น้ำมัน',
  'Online Retail': 'ค้าปลีกออนไลน์',
  'Quantum': 'ควอนตัม',
  'Rare Earth': 'แร่หายาก',
  'Resources': 'ทรัพยากร',
  'Robotics': 'หุ่นยนต์',
  'Semiconductor and Memory': 'เซมิคอนดักเตอร์และหน่วยความจำ',
  'Space': 'อวกาศ',
  'Taiwan Equity (Passive Fund)': 'หุ้นไต้หวัน (เชิงรับ)',
  'Technology Equity (Active Fund)': 'หุ้นเทคโนโลยี (เชิงรุก)',
  'U.S. Equity (Active Fund)': 'หุ้นสหรัฐฯ (เชิงรุก)',
  'U.S. Fixed Income (Active Fund)': 'ตราสารหนี้สหรัฐฯ (เชิงรุก)',
  'Vietnam Equity (Active Fund)': 'หุ้นเวียดนาม (เชิงรุก)'
};

function t(key, p = {}) {
  const s = I18N[LANG][key] ?? I18N.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (p[k] ?? ''));
}
function trCls(c)   { return (LANG === 'th' && CLS_TH[c]) || c || ''; }
function trType(c)  { return c === 'ETF' ? t('typeETF') : c === 'Mutual Fund' ? t('typeMF') : (c || ''); }
function trStyle(s) { return s === 'Active' ? t('styleActive') : s === 'Passive' ? t('stylePassive') : (s || ''); }
function trNavLbl(l){ return l === 'Price' ? t('navPrice') : l === 'NAV/Unit' ? t('navUnit') : (l || ''); }
function trMom(m) {
  const k = momKey(m);
  return k ? t('mom' + k + 'Full') : (m || '');
}
// Dates always use the Gregorian year (no Buddhist Era), in the current language
function dtf(opts) {
  return new Intl.DateTimeFormat(LANG === 'th' ? 'th-TH' : 'en-GB', { calendar: 'gregory', numberingSystem: 'latn', ...opts });
}

function applyI18n() {
  document.documentElement.lang = LANG;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('.lang-toggle button').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
}

function setLang(lang) {
  if (lang === LANG) return;
  LANG = lang;
  try { localStorage.setItem('navLang', lang); } catch {}
  applyI18n();
  hideMomTip();
  Object.values(ssHandles).forEach(h => h && h.relabel && h.relabel());
  if (allFunds.length) {
    setHeaderDate();
    updateFhNotes();
    render();
    renderFeatureCards();
    initHolidayData();
    renderMarket();
  }
  if (currentTab === 'holiday') renderHolidayCal();
  if (currentTab === 'diy' && window.PF) window.PF.render();
  if (currentTab === 'breadth' && window.BR) window.BR.render();
  if (currentTab === 'peer' && window.PR) window.PR.render();
  updateCompareBar();
  updateStickyOffset();
}

const ACT = {
  followBuy:   { en: ['Follow Buy', 'Buy at the current price level'], th: ['ซื้อตาม', 'ซื้อในระดับราคานี้ได้ทันที'] },
  accumulate:  { en: ['Accumulation', 'Accumulate gradually across price levels / split entries'], th: ['ทยอยสะสม', 'ทยอยสะสมตามระดับราคา / แบ่งไม้เข้า'] },
  buyDip:      { en: ['Buy on Dip', 'Buy when the price pulls back 5 - 10%'], th: ['ซื้อเมื่อราคาย่อตัว', 'ซื้อเมื่อราคาปรับตัวลดลงมา 5 - 10%'] },
  takeProfit:  { en: ['Take Profit', 'Sell to lock in profit'], th: ['ขายทำกำไร', 'ขายเพื่อทำกำไร'] },
  cutLoss:     { en: ['Cut Loss / Reduce Position', 'If held, consider selling to limit losses'], th: ['ตัดขาดทุน / ลดสัดส่วน', 'ถ้าถืออยู่ ให้พิจารณาขายเพื่อจำกัดการขาดทุน'] },
  startSmall:  { en: ['Start Small', 'Early recovery, not yet confirmed — open a small first position'], th: ['เริ่มซื้อไม้เล็ก', 'เริ่มฟื้นตัวแต่ยังไม่ยืนยัน — เริ่มซื้อด้วยเงินส่วนน้อยก่อน'] },
  addConfirm:  { en: ['Add on Confirmation', 'Add more once the price holds above its 50-day average (EMA50)'], th: ['ซื้อเพิ่มเมื่อยืนยัน', 'ซื้อเพิ่มเมื่อราคายืนเหนือเส้นค่าเฉลี่ย 50 วัน (EMA50) ได้'] },
  reduce:      { en: ['Reduce / Stop Adding', 'Trim the position and pause new buys'], th: ['ลดสัดส่วน / หยุดซื้อเพิ่ม', 'ลดน้ำหนักลงบางส่วน และพักการซื้อเพิ่ม'] },
  avoidNew:    { en: ['Avoid New Buys', 'In a downtrend — wait for a reversal signal before buying'], th: ['ยังไม่ควรซื้อใหม่', 'อยู่ในขาลง รอสัญญาณกลับตัวก่อนค่อยเข้าซื้อ'] },
  waitHold:    { en: ['Wait and See / Hold', 'Wait and see / keep holding for a better entry'], th: ['รอดูสถานการณ์ / ถือต่อ', 'รอดูสถานการณ์ / ถือต่อ รอจังหวะที่เหมาะสม'] }
};
const MOMENTUM_ACTIONS = {
  Rising:  { label: 'Rising Momentum',  bg: '#f59e0b', actions: ['followBuy', 'accumulate'] },
  Strong:  { label: 'Strong Momentum',  bg: '#00b050', actions: ['followBuy', 'buyDip'] },
  Recovery:  { label: 'Early Recovery',   bg: 'var(--mom-recovery)',  actions: ['startSmall', 'addConfirm'] },
  Neutral:   { label: 'Neutral Momentum', bg: '#9ca3af', actions: ['accumulate', 'waitHold'] },
  Fading:    { label: 'Momentum Fading',  bg: '#e74c3c', actions: ['takeProfit', 'reduce'] },
  Downtrend: { label: 'Downtrend',        bg: 'var(--mom-downtrend)', actions: ['avoidNew', 'cutLoss'] }
};
