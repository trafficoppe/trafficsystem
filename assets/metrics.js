/* assets/metrics.js — กติกาตัวชี้วัดชุดเดียวของหน้าหลัก หน้ารายละเอียด รายงาน และผู้ช่วย AI (รอบ 15.4)
 * ใช้สองที่จากไฟล์เดียว: หน้าเว็บ (index.html โหลดก่อน hub.js) และบริการ (server/lib/facts.js → worker) ข้อสรุปจึงตรงกัน
 * ไฟล์นี้คำนวณอย่างเดียว: ไม่อ่านแหล่งข้อมูล ไม่มีตัวเลขจริง ไม่แก้ค่าที่บันทึก
 *
 * หลักการเทียบช่วงก่อน
 *   1) เทียบเฉพาะวันที่จบแล้ว และใช้จำนวนวันเท่ากันทั้งสองช่วงเสมอ (base) เช่น 1–28 ก.พ. กับ 1–28 ม.ค. · 1–28 มี.ค. กับ 1–28 ก.พ.
 *      มีเฉพาะยอดรายเดือน = เทียบเต็มเดือน บอกจำนวนวันของสองช่วง และไม่แสดงเปอร์เซ็นต์ถ้าจำนวนวันไม่เท่ากัน (baseFull)
 *   2) เรื่องที่นับเป็นรายการ: จำนวนจริงเป็นหลัก เปอร์เซ็นต์อยู่ในวงเล็บ · ฐานเป็น 0 หรือเพิ่มเกินเท่าตัว = แสดงจำนวนจริงอย่างเดียว (cmpCount)
 *   3) รถเข้า/ผู้ไม่สวมหมวก: บอกว่าเพิ่มหรือลดได้เฉพาะเมื่อขอบเขตของสองช่วงตรงกันจริง (cmpGate)
 *        · ค่า 0 แม้ช่องเดียวในช่วงใดช่วงหนึ่ง (รวมประตูที่เป็น 0 ทั้งสองช่วง) = รอยืนยันความหมาย
 *        · วันที่มีมากกว่าหนึ่งแถวและค่าไม่ตรงกัน = ยังไม่รู้ว่าแถวใดถูก (แถวซ้ำที่ค่าเท่ากันไม่กระทบ)
 *        · ประตูที่มีค่าเพียงช่วงเดียว หรือมีช่องว่างบางวัน = ขอบเขตประตูไม่ตรงกัน
 *        · วันที่ไม่มีข้อมูลแม้วันเดียว (ขาดช่วงเดียว ขาดทั้งสองช่วง หรือขาดจำนวนเท่ากันแต่คนละวัน) = ขอบเขตวันไม่ครบ
 *        · เสาร์–อาทิตย์ไม่เท่ากันจนทิศทางเปลี่ยน = ขอบเขตวันเทียบกันไม่ได้
 *      เข้าข้อใดข้อหนึ่ง = “ยังไม่สรุปแนวโน้ม” แสดงยอดที่บันทึกและจำนวนวันที่มีข้อมูลของสองช่วง ไม่มีคำว่าเพิ่ม/ลด ลูกศร หรือเปอร์เซ็นต์
 *      ถ้าวันครบทั้งสองช่วง ประตูที่มีค่าครบทุกวันเทียบแยกให้ โดยบอกประตูที่ใช้ทุกครั้ง (sub)
 *      ขอบเขตตรงกันแล้วใช้ทุกวัน ไม่เลือกเฉพาะจันทร์–ศุกร์ · เสาร์–อาทิตย์ไม่เท่ากันแต่ทิศทางเดิม และเปอร์เซ็นต์คลาดเกิน 5 จุด = แสดงผลต่างเป็นจำนวนพร้อมข้อจำกัด ไม่มีเปอร์เซ็นต์
 *   4) ค่าเฉลี่ย ผลต่าง และเปอร์เซ็นต์คิดจากค่าเต็มก่อนเสมอ ปัดเฉพาะตอนแสดง (places) — “เท่ากับช่วงก่อน” ใช้เมื่อเท่ากันจริงเท่านั้น เช่น 701 กับ 700 คันใน 7 วัน = เพิ่มขึ้น 0.1 คัน/วัน
 *   ค่าของวัน (gateVal): ช่องของเรื่องนั้นว่างทั้งวัน = ไม่มีข้อมูล · บันทึก 0 = 0 · มีค่าบางประตู = ผลรวมของช่องที่มีค่า พร้อมบอกประตูที่ไม่มีค่า (partDays)
 *   ไม่มีการตัดประตูหรือวันออกจากยอดสะสม · ค่า 0 และช่องว่างคงตามต้นทาง · ไม่แยกประเภทกล้อง */
(function (root) {
  'use strict';
  var TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  var NF = {}; function nf(a, b) { var k = a + '_' + b; return NF[k] || (NF[k] = new Intl.NumberFormat('en-US', { minimumFractionDigits: a, maximumFractionDigits: b })); }      /* ใช้ตัวจัดรูปเลขเดิมซ้ำ หน้าหลักจัดรูปเลขหลายร้อยครั้งต่อการวาด */
  function fmt(v, d) { return nf(0, d || 0).format(Number(v || 0)); }
  /* ---- ทศนิยมตอนแสดง (รอบ 15.4) ---- */
  function dec(v, d) { return nf(d, d).format(Number(v || 0)); }
  function rnd(x, d) { return Math.round(Math.abs(x) * Math.pow(10, d)) * (x < 0 ? -1 : 1); }
  /* จำนวนทศนิยมของค่าเฉลี่ยสองช่วงและผลต่าง: น้อยที่สุดที่ผลต่างไม่ถูกปัดเป็น 0 และเลขที่แสดงลบกันได้ตรง · ผลต่างตั้งแต่ 10 ขึ้นไปไม่เกิน 1 ตำแหน่ง น้อยกว่านั้นไม่เกิน 2 */
  function places(a, b) { var x = a - b, top = Math.abs(x) >= 10 ? 1 : 2; if (!x) return 0; for (var d = 0; d < top; d++) if (rnd(x, d) && rnd(a, d) - rnd(b, d) === rnd(x, d)) return d; return top; }
  /* ค่าเฉลี่ยหนึ่งค่า: ตั้งแต่ 10 ขึ้นไปเป็นจำนวนเต็ม · น้อยกว่านั้นมีทศนิยม 1 ตำแหน่ง เพื่อไม่ให้ค่าที่มากกว่า 0 กลายเป็น 0 */
  function avgTxt(v) { return v == null ? 'ไม่มีข้อมูล' : v > 0 && v < 0.05 ? 'น้อยกว่า 0.1' : v < 10 && v % 1 ? dec(v, 1) : fmt(v); }
  /* ---- วันที่ (ข้อความ YYYY-MM-DD ตามเวลาไทย) ---- */
  function monthEnd(ym) { return new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate(); }
  function shiftYM(ym, n) { var i = +ym.slice(0, 4) * 12 + (+ym.slice(5, 7) - 1) + n; return Math.floor(i / 12) + '-' + p2(i % 12 + 1); }
  function addDays(d, n) { return new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function dayDiff(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1; }      /* จำนวนวันรวมหัวท้าย */
  function shiftDay(d, n) { var ym = shiftYM(d.slice(0, 7), n), e = monthEnd(ym), k = +d.slice(8, 10); return ym + '-' + p2(k === monthEnd(d.slice(0, 7)) ? e : Math.min(k, e)); }      /* วันสุดท้ายของเดือน → วันสุดท้ายของเดือนปลายทาง */
  function isWeekend(d) { var w = new Date(d + 'T00:00:00Z').getUTCDay(); return w === 0 || w === 6; }
  function mTh(m) { return TH[+m.slice(5, 7) - 1] + ' ' + (+m.slice(0, 4) + 543); }
  function dTh(d) { return +d.slice(8, 10) + ' ' + mTh(d); }
  function rangeTh(a, b, noYear) {      /* “1–23 ธ.ค. 2569” · noYear = “1–23 ธ.ค.” (ใช้เมื่อทั้งช่วงอยู่ในปีเดียวกับวันนี้) */
    var y = function (d) { return noYear ? '' : ' ' + (+d.slice(0, 4) + 543); }, m = function (d) { return TH[+d.slice(5, 7) - 1]; };
    if (a === b) return +a.slice(8) + ' ' + m(a) + y(a); if (a.slice(0, 7) === b.slice(0, 7)) return +a.slice(8) + '–' + +b.slice(8) + ' ' + m(b) + y(b);
    return +a.slice(8) + ' ' + m(a) + (a.slice(0, 4) === b.slice(0, 4) ? '' : y(a)) + ' – ' + +b.slice(8) + ' ' + m(b) + y(b);
  }
  function dayList(list, max) {      /* 2026-11-13,14,15 + 2026-12-15 → “13–15 พ.ย. · 15 ธ.ค.” */
    var by = {}, out = []; list.forEach(function (d) { (by[d.slice(0, 7)] = by[d.slice(0, 7)] || []).push(+d.slice(8, 10)); });
    Object.keys(by).sort().forEach(function (m) { var r = [], s = null, p = null; by[m].concat([null]).forEach(function (n) { if (p != null && n === p + 1) { p = n; return; } if (s != null) r.push(s === p ? String(s) : s + '–' + p); s = p = n; }); out.push(r.join(', ') + ' ' + TH[+m.slice(5) - 1]); });
    return max && out.length > max ? out.slice(0, max).join(' · ') + ' และอีก ' + (out.length - max) + ' เดือน' : out.join(' · ');
  }
  function isEOM(d) { return +d.slice(8, 10) === monthEnd(d.slice(0, 7)); }
  function wholeMonths(a, b) { return a.slice(8, 10) === '01' && isEOM(b); }
  /* ช่วงที่ใช้เทียบแบบรายวัน: เริ่มวันแรกของช่วงนี้กับวันเดียวกันของ n เดือนก่อน แล้วนับไปจำนวนวันเท่ากัน
   *   จบที่วันที่จบแล้วล่าสุด (วันที่อ่านยังไม่จบ) · ช่วงก่อนสั้นกว่า = ลดช่วงนี้ลงให้เท่ากัน ไม่ล้ำเข้ามาในช่วงนี้ → { a, b, pa, pb } หรือ null */
  function base(from, to, n, readDay) {
    var cut = addDays(readDay, -1); if (to < cut) cut = to; if (!n || cut < from) return null;
    var pa = shiftDay(from, -n), L = Math.min(dayDiff(from, cut), dayDiff(pa, addDays(from, -1)));
    return { a: from, b: addDays(from, L - 1), pa: pa, pb: addDays(pa, L - 1) };
  }
  /* เทียบเต็มเดือน: ใช้เฉพาะเมื่อมีแต่ยอดรายเดือน และทุกเดือนในช่วงจบแล้ว · จำนวนวันของสองช่วงอาจไม่เท่ากัน ผู้เรียกต้องบอกจำนวนวัน */
  function baseFull(from, to, n, readDay) { return n && wholeMonths(from, to) && to < readDay ? { a: from, b: to, pa: shiftDay(from, -n), pb: shiftDay(to, -n) } : null; }

  /* ---- การเปลี่ยนแปลง ----  pct = ((ปัจจุบัน − ก่อน) ÷ ก่อน) × 100 · null เมื่อฐานเป็น 0 หรือเพิ่มเกินเท่าตัว (จำนวนจริงบอกได้ชัดกว่า) */
  function sign(x) { return x > 0 ? 1 : x < 0 ? -1 : 0; }
  function pctOf(cur, prev) { var p = prev > 0 ? (cur - prev) / prev * 100 : null; return p == null || p > 100 ? null : p; }
  function cmpCount(o) {      /* { cur, prev, days, prevDays, full } */
    var r = { state: 'ok', cur: o.cur, prev: o.prev, diff: o.cur - o.prev, pct: pctOf(o.cur, o.prev), days: o.days, prevDays: o.prevDays, full: !!o.full, code: '', why: '' };
    if (o.days && o.prevDays && o.days !== o.prevDays) {      /* จำนวนวันไม่เท่ากัน = ไม่มีเปอร์เซ็นต์ · คิดต่อวันแล้วไปคนละทาง = ไม่บอกทิศทาง */
      var flip = r.diff && sign(o.cur / o.days - o.prev / o.prevDays) !== sign(r.diff);
      r.code = 'days'; r.pct = null; r.why = (r.full ? 'เทียบเต็มเดือน ' : '') + 'จำนวนวันไม่เท่ากัน (' + o.days + ' กับ ' + o.prevDays + ' วัน)' + (flip ? ' ผลจึงเปลี่ยนทิศได้' : ''); r.state = flip ? 'none' : 'limited'; if (flip) r.diff = null;
    }
    return r;
  }

  function none(code, why) { return { state: 'none', code: code, why: why, cur: null, prev: null, diff: null, pct: null, days: 0, prevDays: 0, gates: [], reasons: [], clean: false }; }
  /* เทียบเรื่องที่นับเป็นรายการของช่วงที่เลือก: { from, to, n (เดือนที่เลื่อนไปหาช่วงก่อน), readDay, first (เดือนแรกที่มีข้อมูล), firstFull (เดือนแรกข้อมูลครบเดือน), count(a, b) = ยอดรายวัน, month(a, b) = ยอดรายเดือน ใช้เมื่อไม่มียอดรายวัน } */
  function countPeriod(o) {
    var B = base(o.from, o.to, o.n, o.readDay); if (!B) return none('notyet', o.readDay < o.from ? 'ตัวเลขที่มียังไม่ครอบคลุมช่วงนี้' : 'ยังไม่มีวันที่จบแล้วในช่วงนี้');
    if (!o.first || B.pa.slice(0, 7) < o.first) return none('nodata', o.first ? (o.what || 'ข้อมูล') + 'เริ่ม ' + mTh(o.first) : 'ไม่มีข้อมูลของช่วงก่อน');
    if (B.pa.slice(0, 7) === o.first && !o.firstFull) return none('nodata', 'ช่วงก่อนเป็นเดือนแรกที่มีข้อมูล (' + mTh(o.first) + ') อาจไม่ครบเดือน');
    var c = o.count ? o.count(B.a, B.b) : null, p = c == null ? null : o.count(B.pa, B.pb), full = false;
    if (c == null || p == null) { var F = o.month ? baseFull(o.from, o.to, o.n, o.readDay) : null; if (F) { B = F; full = true; c = o.month(F.a, F.b); p = o.month(F.pa, F.pb); } if (!F || c == null || p == null) return none('nodata', 'มีเฉพาะยอดรายเดือน'); }
    var r = cmpCount({ cur: c, prev: p, days: dayDiff(B.a, B.b), prevDays: dayDiff(B.pa, B.pb), full: full }); r.base = B; return r;
  }

  function sumDays(rows, f) { return function (a, b) { return inDays(rows, a, b).reduce(function (s, r) { return s + (f(r) || 0); }, 0); }; }
  function sumMonths(rows, f) { return function (a, b) { return rows.reduce(function (s, r) { return r.month >= a.slice(0, 7) && r.month <= b.slice(0, 7) ? s + (f(r) || 0) : s; }, 0); }; }
  /* แจ้งของหาย: ทั้งสองช่วงต้องมาจากแหล่งเดียวกัน — ผลรายปีมียอดรายวัน = ใช้รายวันนั้น · ไม่มี (ไฟล์สรุป) = เดือนที่จบแล้วเทียบเต็มเดือนจากผลรายปี เดือนที่ยังไม่จบใช้ LF_New รายวันทั้งสองช่วง
   *   { from, to, n, year: ผลรายปี, readDay, day: LF_New รายวัน { rows, from, complete }, dayRead } */
  function lostPeriod(o) {
    var y = o.year, M = y.monthly || [], f1 = M.length ? M[0].month : '', d = o.day, lost = function (r) { return r.lost; }, P = { from: o.from, to: o.to, n: o.n, readDay: o.readDay, first: f1, firstFull: /-01$/.test(f1), count: y.daily ? sumDays(y.daily, lost) : null, month: sumMonths(M, function (r) { return r.byType['สิ่งของสูญหาย']; }) };
    if (y.daily || (wholeMonths(o.from, o.to) && o.to < o.readDay)) return countPeriod(P);
    if (!d || d.complete !== true || !d.from) return none('nodata', 'อ่านยอดรายวันไม่ครบ');
    P.readDay = o.dayRead; P.first = d.from.slice(0, 7); P.firstFull = false; P.count = sumDays(d.rows, lost); P.month = null; P.what = 'ยอดรายวัน'; return countPeriod(P);
  }
  function cctvPeriod(o) {      /* { from, to, n, cctv: { monthly, daily? }, readDay } · ไม่มียอดรายวัน = เทียบได้เฉพาะเต็มเดือน */
    var c = o.cctv, n = function (r) { return r.count; }; return countPeriod({ from: o.from, to: o.to, n: o.n, readDay: o.readDay, first: (c.monthly || []).length ? c.monthly[0].month : '', count: c.daily ? sumDays(c.daily, n) : null, month: sumMonths(c.monthly || [], n) });
  }

  /* ---- รถเข้า / ผู้ไม่สวมหมวก ----  แถวรายวัน { date, cars, motorcycles, noHelmet, c, m, h } · c/m/h เรียงตาม gates · null = ช่องว่างในต้นทาง (ไม่ใช่ 0)
   * รอบ 15.4: การ์ด กราฟ ตาราง รายงาน และข้อมูลประกอบคำตอบ AI อ่านค่าของวันผ่าน gateVal ที่เดียว · kind = 'cars' (รถยนต์ + จยย.) · 'helmet' · หรือทีละช่อง 'c' 'm' 'h' */
  var PART = { cars: ['c', 'm'], helmet: ['h'], c: ['c'], m: ['m'], h: ['h'] }, SUM = { c: 'cars', m: 'motorcycles', h: 'noHelmet' }, PART_TH = { c: 'รถยนต์', m: 'จยย.', h: 'หมวก' };
  function has(v) { return v != null; }
  function partVal(p, r) { return r[SUM[p]] == null || (r[p] && !r[p].some(has)) ? null : r[SUM[p]]; }      /* ไฟล์สรุปไม่มีค่ารายประตู = ใช้ยอดรวมของวันตามไฟล์ */
  function gateVal(kind, r) { return PART[kind].reduce(function (t, p) { var v = partVal(p, r); return v == null ? t : (t || 0) + v; }, null); }
  function withVal(rows, kind) { return rows.filter(function (r) { return gateVal(kind, r) != null; }); }      /* วันที่มีค่าของเรื่องนี้อย่างน้อยหนึ่งช่อง */
  /* ยอดและค่าเฉลี่ยต่อวันที่มีค่าของเรื่องนั้น · avg เป็นค่าเต็มยังไม่ปัด · ไม่มีวันใดมีค่า = null (ไม่ใช่ 0) */
  function gateSum(rows, kind) { var R = withVal(rows, kind), t = R.reduce(function (a, r) { return a + gateVal(kind, r); }, 0); return { days: R.length, total: R.length ? t : null, avg: R.length ? t / R.length : null }; }
  /* รายเดือนจากแถวรายวัน: แต่ละเรื่องนับเฉพาะวันที่มีค่าของเรื่องนั้น → [{ month, days, c, m, h, cars, helmet }] */
  function gateMonths(rows) {
    var by = {}; rows.forEach(function (r) { var k = r.date.slice(0, 7); (by[k] = by[k] || []).push(r); });
    return Object.keys(by).sort().map(function (k) { var o = { month: k, days: by[k].length }; Object.keys(PART).forEach(function (p) { o[p] = gateSum(by[k], p); }); return o; });
  }
  function hasGates(rows) { return rows.length > 0 && rows.every(function (r) { return r.c && r.m && r.h; }); }
  function cell(rows, p, i) {      /* หนึ่งประตู × หนึ่งประเภท: วันที่มีค่า วันที่เป็น 0 ช่องว่าง และผลรวม */
    var n = 0, z = 0, t = 0; rows.forEach(function (r) { var v = r[p][i]; if (v == null) return; n++; t += v; if (v === 0) z++; });
    return { days: n, zero: z, blank: rows.length - n, total: t };
  }
  function gateBy(rows, gates) { return hasGates(rows) ? gates.map(function (g, i) { return { gate: g, c: cell(rows, 'c', i), m: cell(rows, 'm', i), h: cell(rows, 'h', i) }; }) : null; }
  function gateOnly(rows, gates, list) {      /* ดูเฉพาะบางประตู (ชื่อเดียวหรือหลายชื่อ): ยอดของแถวคิดจากประตูเหล่านั้น */
    var ix = [].concat(list).map(function (g) { return gates.indexOf(g); }), pick = function (a) { return ix.map(function (i) { return a[i]; }); }, sum = function (a) { return pick(a).reduce(function (s, v) { return s + (v || 0); }, 0); };
    return rows.map(function (r) { return { date: r.date, cars: sum(r.c), motorcycles: sum(r.m), noHelmet: sum(r.h), c: pick(r.c), m: pick(r.m), h: pick(r.h) }; });
  }
  /* วันที่มีค่าเพียงบางประตู: เทียบกับประตูที่มีค่าอย่างน้อยหนึ่งวันใน ref (ไม่ระบุ = rows เอง · ประตูที่ว่างตลอดช่วงไม่ถือว่าขาด) → { 'YYYY-MM-DD': 'ไม่มีค่าที่ประตู 4' }
   *   วันที่ว่างทุกช่องของเรื่องนั้นไม่อยู่ในนี้ เพราะเป็นวันที่ไม่มีข้อมูล · ประตู 2 เปิดเฉพาะงาน (เจ้าของระบบยืนยัน) จึงไม่นับเป็นช่องที่ขาด */
  var EVENT_GATE = { '2': 1 };
  function partDays(rows, gates, kind, ref) {
    var o = {}, P = PART[kind], R = withVal(rows, kind), F = ref ? withVal(ref, kind) : R; if (!gates || !hasGates(R) || !hasGates(F)) return o;
    var use = P.map(function (p) { return gates.map(function (g, i) { return !EVENT_GATE[g] && F.some(function (r) { return has(r[p][i]); }); }); });
    R.forEach(function (r) {
      var L = P.map(function (p, k) { return gates.filter(function (g, i) { return use[k][i] && !has(r[p][i]); }); }); if (!L.some(function (x) { return x.length; })) return;
      o[r.date] = 'ไม่มีค่า' + (L.every(function (x) { return x.join() === L[0].join(); }) ? 'ที่' + gatesTxt(L[0]) : L.map(function (x, k) { return x.length ? PART_TH[P[k]] + 'ที่' + gatesTxt(x) : ''; }).filter(Boolean).join(' และ'));
    });
    return o;
  }
  /* ขอบเขตของยอดที่แสดง: วันที่ช่องของเรื่องนั้นว่างทั้งวัน และวันที่มีค่าเพียงบางประตู → { none: { c, m, h: [วันที่] }, part: { cars, helmet: { วันที่: ข้อความ } } } */
  function scopeOf(rows, gates, ref) {
    var o = { none: {}, part: {} }; ['c', 'm', 'h'].forEach(function (p) { o.none[p] = rows.filter(function (r) { return partVal(p, r) == null; }).map(function (r) { return r.date; }); });
    ['cars', 'helmet'].forEach(function (k) { o.part[k] = partDays(rows, gates, k, ref); }); return o;
  }
  function scopeTxt(rows, gates, ref) {      /* “ช่องหมวกว่างทั้งวัน 5 ธ.ค. (ไม่มีข้อมูล ไม่ใช่ 0) · หมวกมีค่าบางประตู 1 วัน (7 ธ.ค. ไม่มีค่าที่ประตู 4)” · ครบทุกช่อง = ข้อความว่าง */
    var S = scopeOf(rows, gates, ref), day = function (d) { return +d.slice(8) + ' ' + TH[+d.slice(5, 7) - 1]; };
    return ['c', 'm', 'h'].map(function (p) { var L = S.none[p]; return L.length ? 'ช่อง' + PART_TH[p] + 'ว่างทั้งวัน ' + dayList(L, 3) + ' (ไม่มีข้อมูล ไม่ใช่ 0)' : ''; })
      .concat([['cars', 'รถเข้า'], ['helmet', 'หมวก']].map(function (k) { var P = S.part[k[0]], D = Object.keys(P); return D.length ? k[1] + 'มีค่าบางประตู ' + fmt(D.length) + ' วัน (' + D.slice(-3).map(function (d) { return day(d) + ' ' + P[d]; }).join(', ') + ')' : ''; })).filter(Boolean).join(' · ');
  }
  /* วันที่มีมากกว่าหนึ่งแถว → ประตูที่ค่าของเรื่องนี้ไม่ตรงกันระหว่างแถว · [] = ค่าเท่ากันทุกแถว ไม่กระทบ
   *   ผลรุ่นเดิมที่มีเพียงวันที่ หรือมีเพียงยอดรวมของแถวซึ่งไม่เท่ากัน = บอกไม่ได้ว่าต่างที่ประตูใด จึงถือว่ากระทบทุกประตู */
  function dupGates(x, kind, gates) {
    if (x.hold) { var h = x.hold[kind] || []; return h.indexOf('?') >= 0 ? (gates.length ? gates.slice() : ['?']) : gates.filter(function (g) { return h.indexOf(g) >= 0; }); }      /* รอบ 15.8: ผลของผู้ใช้ทั่วไป บริการบอกเฉพาะประตูที่ใช้เทียบไม่ได้ (ไม่ส่งค่าของแต่ละแถว) */
    var R = x.rows || [], P = PART[kind], A = R[0], all = gates.length ? gates.slice() : ['?']; if (R.length < 2) return all;
    if (!gates.length || !R.every(function (r) { return P.every(function (p) { return r[p]; }); })) return R.some(function (r) { return P.some(function (p) { return r[SUM[p]] !== A[SUM[p]]; }); }) ? all : [];
    return gates.filter(function (g, i) { return R.some(function (r) { return P.some(function (p) { return r[p][i] !== A[p][i]; }); }); });
  }
  function dupList(G) { var q = G.quality || {}; return q.hold ? q.hold.map(function (x) { return { date: x.date, rows: [], hold: x }; }) : q.duplicates || (q.duplicateDates || []).map(function (d) { return { date: d, rows: [] }; }); }
  function chg(a, b) { return b > 0 ? (a - b) / b * 100 : a > 0 ? Infinity : 0; }
  var TOL = 5;      /* จุดร้อยละ: เปอร์เซ็นต์ที่แสดงคลาดได้ไม่เกินนี้เมื่อปรับสัดส่วนเสาร์–อาทิตย์ของสองช่วงให้เท่ากัน */
  function steady(x, y) { return x === y || (Math.abs(x - y) < Math.min(Math.abs(x), Math.abs(y)) && Math.abs(x - y) <= TOL); }      /* ต่างกันน้อยกว่าการเปลี่ยนแปลงเอง และไม่เกิน TOL · ปรับแล้วได้เท่าเดิม = ไม่มีผล */
  function missDays(rows, a, b) { var by = {}, o = []; rows.forEach(function (r) { by[r.date] = 1; }); for (var d = a; d <= b; d = addDays(d, 1)) if (!by[d]) o.push(d); return o; }      /* วันที่ไม่มีแถว */
  /* ค่า 0 / ช่องว่าง / ขอบเขตของแต่ละประตูในสองช่วง → { zero: [{ gate, how }], scope, blank, full } · how: both = ไม่มียอดเลยทั้งสองช่วง, one = มียอดเพียงช่วงเดียว, some = เป็น 0 บางวันหรือบางช่อง */
  function gateScope(A, P, gates, kind) {
    var o = { zero: [], scope: [], blank: [], full: [] }, parts = kind === 'helmet' ? ['h'] : ['c', 'm'];
    gates.forEach(function (g, i) {
      var L = parts.map(function (q) { return [cell(A, q, i), cell(P, q, i)]; }), any = function (f) { return L.some(function (x) { return f(x[0], x[1]); }); }, t = [0, 1].map(function (k) { return L.reduce(function (n, x) { return n + x[k].total; }, 0); });
      if (!any(function (x, y) { return x.days || y.days; })) return;      /* ไม่มีค่าที่บันทึกทั้งสองช่วง (เช่น ประตูที่เปิดเฉพาะงาน) = ไม่อยู่ในยอดทั้งคู่ */
      if (any(function (x, y) { return x.zero || y.zero; })) o.zero.push({ gate: g, how: !t[0] && !t[1] ? 'both' : !t[0] || !t[1] ? 'one' : 'some' });
      else if (any(function (x, y) { return !x.days !== !y.days; })) o.scope.push(g); else if (any(function (x, y) { return x.days && (x.blank || y.blank); })) o.blank.push(g); else o.full.push(g);
    });
    return o;
  }
  function gatesTxt(L) { return 'ประตู ' + L.join(', '); }
  function zeroTxt(z) {      /* “ประตู 1, 4 เป็น 0 ทุกวันทั้งสองช่วง · ประตู 5 เป็น 0 บางวันหรือบางช่อง” */
    return [['both', ' เป็น 0 ทุกวันทั้งสองช่วง'], ['one', ' มียอดเพียงช่วงเดียว อีกช่วงบันทึกเป็น 0'], ['some', ' เป็น 0 บางวันหรือบางช่อง']].map(function (h) { var L = z.filter(function (x) { return x.how === h[0]; }).map(function (x) { return x.gate; }); return L.length ? gatesTxt(L) + h[1] : ''; }).filter(Boolean).join(' · ');
  }
  function cmpGate(o) {      /* { cur: แถวช่วงนี้, prev: แถวช่วงก่อน, gates, kind, base: { a, b, pa, pb }, dup: [{ date, gates }] = วันที่ซ้ำที่ค่าไม่ตรงกัน } */
    var K = o.kind, B = o.base, A = withVal(o.cur, K), P = withVal(o.prev, K), a = gateSum(A, K), p = gateSum(P, K), rg = dayDiff(B.a, B.b), pr = dayDiff(B.pa, B.pb);
    var r = { state: 'none', cur: a.avg, prev: p.avg, total: a.days ? a.total : null, prevTotal: p.days ? p.total : null, diff: null, pct: null, days: a.days, prevDays: p.days, range: rg, prevRange: pr, gates: [], reasons: [], zero: [], code: '', why: '', clean: false, base: B };
    var stop = function (code, why) { r.code = code; r.why = why; return r; };
    if (!A.length || !P.length) return stop('nodata', !A.length ? 'ยังไม่มีข้อมูลในช่วงนี้' : 'ไม่มีข้อมูลของช่วงก่อน');
    if (!o.gates || !hasGates(A) || !hasGates(P)) return stop('nogate', 'ไม่มีค่ารายประตูให้ตรวจ');
    var S = gateScope(A, P, o.gates, K), why = r.reasons, zg = S.zero.map(function (x) { return x.gate; }); r.zero = S.zero;
    if (zg.length) why.push({ code: 'zero', gates: zg, text: 'ค่า 0 ที่' + gatesTxt(zg) + ' รอยืนยัน' });
    var U = (o.dup || []).filter(function (x) { return ((x.date >= B.a && x.date <= B.b) || (x.date >= B.pa && x.date <= B.pb)) && x.gates.some(function (g) { return o.gates.indexOf(g) >= 0; }); }), ug = o.gates.filter(function (g) { return U.some(function (x) { return x.gates.indexOf(g) >= 0; }); });
    if (U.length) why.push({ code: 'dup', gates: ug, days: U.map(function (x) { return x.date; }), text: 'แถวซ้ำที่ค่าไม่ตรงกัน ' + dayList(U.map(function (x) { return x.date; })) + ' รอยืนยัน' });
    if (S.scope.length) why.push({ code: 'scope', gates: S.scope, text: gatesTxt(S.scope) + ' มีข้อมูลเพียงช่วงเดียว' });
    if (S.blank.length) why.push({ code: 'blank', gates: S.blank, text: 'ช่องว่างบางวันที่' + gatesTxt(S.blank) });
    r.miss = missDays(A, B.a, B.b); r.prevMiss = missDays(P, B.pa, B.pb); var mA = r.miss.length, mP = r.prevMiss.length;
    if (mA || mP) { var at = function (L, x) { return L.map(function (d) { return dayDiff(x, d); }).join(); };
      why.push({ code: 'cover', gates: [], text: mA && mP ? (mA !== mP ? 'ช่วงนี้ขาด ' + mA + ' วัน ช่วงก่อนขาด ' + mP + ' วัน' : at(r.miss, B.a) === at(r.prevMiss, B.pa) ? 'ทั้งสองช่วงขาดวันเดียวกัน ' + mA + ' วัน' : 'ขาด ' + mA + ' วันเท่ากันแต่คนละวัน') : mA ? 'ช่วงนี้ขาด ' + mA + ' วัน' : 'ช่วงก่อนขาด ' + mP + ' วัน' }); }
    if (why.length) {
      stop(why[0].code, why.map(function (x) { return x.text; }).join(' และ')); r.gates = why[0].gates;
      var F = S.full.filter(function (g) { return ug.indexOf(g) < 0; });      /* ประตูที่ข้อมูลครบและไม่อยู่ในแถวซ้ำที่ขัดกัน */
      if (!mA && !mP && F.length) r.sub = { gates: F, cmp: cmpGate({ cur: gateOnly(A, o.gates, F), prev: gateOnly(P, o.gates, F), gates: F, kind: K, base: B }) };
      return r;
    }
    var raw = chg(a.total, p.total), lim = function (code, text) { r.state = 'limited'; r.pct = null; return stop(code, text); };
    r.state = 'ok'; r.diff = a.avg - p.avg; r.pct = pctOf(a.avg, p.avg); r.dp = places(a.avg, p.avg); r.clean = true;      /* ครบทุกวันทุกประตูทั้งสองช่วง → ใช้สีบอกดีขึ้น/แย่ลงได้ */
    var W = function (L, w) { return L.filter(function (x) { return isWeekend(x.date) === w; }); }, aw = W(A, true).length, pw = W(P, true).length, w0 = W(P, false), w1 = W(P, true), av = function (L) { return gateSum(L, K).total / L.length; };
    if (aw !== pw) {      /* จำนวนวันเท่ากันแต่เสาร์–อาทิตย์ไม่เท่ากัน: ลองปรับช่วงก่อนให้มีเสาร์–อาทิตย์เท่าช่วงนี้ แล้วดูว่าผลเปลี่ยนทิศหรือไม่ */
      var ok = (aw === 0 || w1.length > 0) && (aw === a.days || w0.length > 0), std = ok ? chg(a.total, (a.days - aw) * (w0.length ? av(w0) : 0) + aw * (w1.length ? av(w1) : 0)) : null, wt = 'เสาร์–อาทิตย์ไม่เท่ากัน (' + aw + ' กับ ' + pw + ' วัน)';
      if (std == null || sign(raw) !== sign(std)) { r.state = 'none'; r.diff = r.pct = null; r.clean = false; why.push({ code: 'weekend', gates: [], text: wt + (std == null ? '' : ' ผลจึงเปลี่ยนทิศได้') }); return stop('weekend', why[0].text); }
      if (!steady(raw, std)) return lim('weekend', wt + ' มีผลต่อผลต่างนี้');
    }
    if (a.days < 7) return lim('fewdays', 'มีข้อมูล ' + a.days + ' วัน ยังไม่ครบหนึ่งสัปดาห์');
    return r;
  }

  /* เทียบรถเข้า/หมวกของช่วงที่เลือก: ใช้ถึงวันสุดท้ายที่มีข้อมูล (วันนี้ยังไม่จบ ไม่ใช้) · only = ดูเฉพาะประตูเดียว */
  function inDays(rows, a, b) { return rows.filter(function (r) { return r.date >= a && r.date <= b; }); }
  function gatePeriod(o) {      /* { gate: { daily, gates }, kind, from, to, n, today, only } */
    var D = o.gate && o.gate.daily || []; if (!D.length) return none('nodata', 'ไม่มีข้อมูล'); var next = addDays(D[D.length - 1].date, 1), B = base(o.from, o.to, o.n, next < o.today ? next : o.today);
    if (!B) return none('nodata', 'ยังไม่มีข้อมูลในช่วงนี้'); if (B.pa < D[0].date) return none('nodata', 'ข้อมูลเริ่ม ' + dTh(D[0].date));
    var A = inDays(D, B.a, B.b), P = inDays(D, B.pa, B.pb), G = o.gate.gates, one = o.only && hasGates(A) && hasGates(P);
    return cmpGate({ cur: one ? gateOnly(A, G, o.only) : A, prev: one ? gateOnly(P, G, o.only) : P, gates: one ? [o.only] : G, kind: o.kind, base: B, dup: G ? dupList(o.gate).map(function (x) { return { date: x.date, gates: dupGates(x, o.kind, G) }; }) : [] });
  }

  /* ---- ข้อความเดียวกันทุกที่ ---- */
  function pctTxt(p) { return fmt(Math.abs(p), 1) + '%'; }
  function trendTxt(c, unit) {      /* “ลดลง 3 ครั้ง (33.3%)” · “เท่ากับช่วงก่อน” · “ยังไม่สรุปแนวโน้ม” */
    if (c.state === 'none') return c.code === 'nodata' || c.code === 'notyet' ? 'ยังเทียบช่วงก่อนไม่ได้' : 'ยังไม่สรุปแนวโน้ม'; if (!c.diff) return 'เท่ากับช่วงก่อน';
    var d = c.dp || 0; return (c.diff > 0 ? 'เพิ่มขึ้น' : 'ลดลง') + (rnd(c.diff, d) ? ' ' + dec(Math.abs(c.diff), d) : 'น้อยกว่า ' + dec(Math.pow(10, -d), d)) + ' ' + unit + (c.pct != null && Math.abs(c.pct) >= 0.05 ? ' (' + pctTxt(c.pct) + ')' : '');
  }
  /* บรรทัดใต้ผลการเทียบ: ยังไม่สรุป = เหตุผล (“เนื่องจากค่า 0 ที่ประตู 1 รอยืนยัน”) · สรุปได้แต่มีข้อจำกัด = ตัวข้อจำกัด ซึ่งไม่ใช่สาเหตุของการเพิ่ม/ลด */
  function whyTxt(c) { return !c.why ? '' : c.state !== 'none' || c.code === 'nodata' || c.code === 'notyet' ? c.why : 'เนื่องจาก' + c.why; }
  /* เหตุผลแบบสั้นบนการ์ด — บอกชนิดของปัญหาครบทุกข้อ ส่วนประตู วันที่ และจำนวนอยู่ใน whyTxt */
  var SHORT = { scope: 'บางประตูมีข้อมูลช่วงเดียว', blank: 'บางประตูมีช่องว่าง', cover: 'วันที่มีข้อมูลไม่ครบ', weekend: 'เสาร์–อาทิตย์ไม่เท่ากัน', fewdays: 'มีข้อมูลไม่ถึง 7 วัน', days: 'จำนวนวันไม่เท่ากัน', nogate: 'ไม่มีค่ารายประตูให้ตรวจ' };
  function whyShort(c) {
    if (!c.why) return ''; if (c.code === 'nodata' || c.code === 'notyet') return c.why; var L = (c.reasons || []).map(function (x) { return x.code; }), o = [], z = L.indexOf('zero') >= 0, d = L.indexOf('dup') >= 0; if (!L.length) L = [c.code];
    if (z || d) o.push((z && d ? 'ค่า 0 และแถวซ้ำ' : z ? 'ค่า 0 ' : 'แถวซ้ำที่ค่าไม่ตรงกัน') + 'รอยืนยัน'); L.forEach(function (k) { if (SHORT[k]) o.push(SHORT[k]); }); return o.join(' · ') || c.why;
  }
  /* ความหมายของการเปลี่ยนแปลง: เฉพาะอุบัติเหตุและผู้ไม่สวมหมวก (ข้อมูลครบเท่ากัน) ใช้สีดีขึ้น/แย่ลง · รถเข้า ของหาย CCTV เป็นกลางเสมอ */
  function toneOf(key, c) { return c.state !== 'ok' || !c.diff || !(key === 'acc' || (key === 'helmet' && c.clean)) ? 'flat' : c.diff > 0 ? 'bad' : 'good'; }
  /* ค่าที่ต้องตรวจสอบ: ผู้ไม่สวมหมวกเท่ากับหรือมากกว่ารถจักรยานยนต์ที่บันทึกในประตูเดียวกัน (ไม่มีค่ารายประตู = ดูทั้งวัน) → [{ date, gate|null, m, h }] · ใช้แจ้งให้ตรวจ ไม่ตัดยอดออก */
  function helmetOdd(rows, gates) {
    var o = []; rows.forEach(function (r) { if (r.h && r.m && gates) gates.forEach(function (g, i) { if (r.h[i] > 0 && r.h[i] >= (r.m[i] || 0)) o.push({ date: r.date, gate: g, m: r.m[i], h: r.h[i] }); }); else if (r.noHelmet > 0 && r.noHelmet >= r.motorcycles) o.push({ date: r.date, gate: null, m: r.motorcycles, h: r.noHelmet }); }); return o;
  }

  /* รายการที่ต้องให้เจ้าของข้อมูลยืนยันในช่วง a–b (ใช้ที่หน้าหลัก หน้ารายละเอียด และ AI) — แสดงให้ตรวจ ไม่ตัดหรือแก้ค่า
   *   dup: วันที่มีมากกว่าหนึ่งแถว [{ date, rows: [{ rec, cars, motorcycles, noHelmet, c, m, h, used }], cars: ประตูที่ยอดรถไม่ตรงกัน, helmet: ประตูที่ยอดหมวกไม่ตรงกัน }]
   *   zero / blank: [{ gate, kind, days: [วันที่] }] · none: ช่องของเรื่องนั้นว่างทุกประตูทั้งวัน [{ kind, days }] · odd: helmetOdd */
  function pending(G, a, b) {
    var gs = G.gates || [], rows = inDays(G.daily || [], a, b), o = { dup: inDays(dupList(G), a, b).map(function (x) { return { date: x.date, rows: x.rows || [], cars: dupGates(x, 'cars', gs), helmet: dupGates(x, 'helmet', gs) }; }), zero: [], blank: [], none: [], odd: helmetOdd(rows, G.gates) };
    if (hasGates(rows)) ['c', 'm', 'h'].forEach(function (p) {
      var kind = { c: 'รถยนต์', m: 'รถจักรยานยนต์', h: 'ผู้ไม่สวมหมวก' }[p], N = rows.filter(function (r) { return partVal(p, r) == null; }).map(function (r) { return r.date; }), R = withVal(rows, p); if (N.length) o.none.push({ kind: kind, days: N });
      gs.forEach(function (g, i) { var z = [], e = []; R.forEach(function (r) { if (r[p][i] === 0) z.push(r.date); else if (!has(r[p][i])) e.push(r.date); });
        if (z.length) o.zero.push({ gate: g, kind: kind, days: z }); if (e.length && e.length < R.length && !EVENT_GATE[g]) o.blank.push({ gate: g, kind: kind, days: e }); }); });      /* ว่างทุกวัน = ประตูที่ไม่มีการบันทึกในช่วงนี้ (เช่น เปิดเฉพาะงาน) ไม่ใช่ช่องที่ขาด */
    return o;
  }

  /* ค่าเฉลี่ยของช่วงหนึ่งตามจำนวนทศนิยมที่ใช้กับผลต่างของคู่นั้น (ยังไม่สรุป = เลขเดี่ยว) */
  function cmpAvg(c, v) { return c.state === 'none' || c.dp == null ? avgTxt(v) : dec(v, c.dp); }
  /* ตัวเลขของสองช่วงที่นำมาเทียบ → { sum, avg, rows: [{ a, b, v, t: เลขที่แสดง, u, note }] } หรือ null
   *   สรุปได้: เลขที่ใช้เทียบจริง (รถเข้า/หมวก = ค่าเฉลี่ยต่อวัน) · ยังไม่สรุป (sum): ยอดที่บันทึกพร้อมจำนวนวันที่มีข้อมูล ไม่ใช่ผลเทียบ */
  function sides(c, unit) {
    var B = c.base, gate = c.range != null, sum = c.state === 'none'; if (!B || c.code === 'nodata' || c.cur == null || c.prev == null) return null;
    var u = sum ? unit.replace('/วัน', '') : unit, note = function (d, rg) { return gate ? (d === rg ? 'ครบ ' + d + ' วัน' : 'มีข้อมูล ' + d + ' จาก ' + rg + ' วัน') : c.full || c.days !== c.prevDays ? d + ' วัน' : ''; };
    var row = function (x, y, avg, total, days, rg) { var v = gate && sum ? total : avg; return { a: x, b: y, v: v, t: gate && !sum ? dec(v, c.dp || 0) : fmt(v), u: u, note: note(days, rg) }; };
    return { sum: sum, avg: gate && !sum, rows: [row(B.a, B.b, c.cur, c.total, c.days, c.range), row(B.pa, B.pb, c.prev, c.prevTotal, c.prevDays, c.prevRange)] };
  }
  /* ประโยคเต็มสำหรับผู้ช่วย AI: ผลการเทียบ + ตัวเลขสองช่วงพร้อมวันที่ + เหตุผล/ข้อจำกัด — คำนวณแล้วทั้งหมด */
  function subName(sub) { return 'เฉพาะ' + gatesTxt(sub.gates); }
  function cmpSentence(name, c, unit) {      /* “อุบัติเหตุ ลดลง 2 ครั้ง (28.6%) · เทียบ 5 ครั้ง (1–23 ธ.ค. 2569) กับ 7 ครั้ง (1–23 พ.ย. 2569)” */
    var S = sides(c, unit), w = whyTxt(c), out = c.state === 'none', t = function (x) { return x.t + ' ' + x.u + ' (' + rangeTh(x.a, x.b) + (x.note ? ', ' + x.note : '') + ')'; };
    return name + ' ' + trendTxt(c, unit) + (w && out ? (/^เนื่องจาก/.test(w) ? ' ' : ' เนื่องจาก') + w : '')
      + (!S ? '' : S.sum ? ' · ยอดที่บันทึก ' + t(S.rows[0]) + ' และ ' + t(S.rows[1]) : ' · เทียบ' + (S.avg ? 'ค่าเฉลี่ย ' : ' ') + t(S.rows[0]) + ' กับ ' + t(S.rows[1]))
      + (w && !out ? ' · ข้อจำกัด: ' + w : '') + (c.sub ? ' · ' + cmpSentence(subName(c.sub), c.sub.cmp, unit) : '');
  }

  /* รอบ 15.8: หน้าใช้งานทั่วไป — เทียบได้ = ประโยคผลการเทียบ · เทียบไม่ได้ = ไม่มีข้อความ (เหตุผลอยู่ที่ ตั้งค่า › สุขภาพข้อมูล) */
  /* ผลที่มีอ่านไว้ก่อนเมื่อวาน (ผลสำรองหรือไฟล์สรุป) และยังไม่ถึงปลายช่วงที่เลือก = ไม่ใช้เทียบกับช่วงก่อน */
  function tooOld(readDay, to, today) { return !readDay || (readDay < addDays(today, -1) && readDay <= to); }
  function hasCmp(c) { return !!c && c.state !== 'none'; }
  /* วันที่มีแถวซ้ำซึ่งค่าไม่ตรงกัน → [{ date, cars: [ประตู], helmet: [ประตู] }] เท่าที่จำเป็นต่อการตัดสินว่าเทียบได้หรือไม่ */
  function holdOf(G) { var gs = G.gates || []; return dupList(G).map(function (x) { return { date: x.date, cars: dupGates(x, 'cars', gs), helmet: dupGates(x, 'helmet', gs) }; }).filter(function (x) { return x.cars.length || x.helmet.length; }); }

  root.HUB_METRICS = { version: '15.8', hasCmp: hasCmp, holdOf: holdOf, tooOld: tooOld, TH: TH, mTh: mTh, dTh: dTh, rangeTh: rangeTh, countPeriod: countPeriod, lostPeriod: lostPeriod, cctvPeriod: cctvPeriod, gatePeriod: gatePeriod, inDays: inDays, cmpSentence: cmpSentence, fmt: fmt, dec: dec, avgTxt: avgTxt, whyShort: whyShort, dayList: dayList, monthEnd: monthEnd, shiftYM: shiftYM, addDays: addDays, dayDiff: dayDiff, shiftDay: shiftDay, isWeekend: isWeekend, base: base, baseFull: baseFull, wholeMonths: wholeMonths, pctOf: pctOf, cmpCount: cmpCount,
    gateVal: gateVal, withVal: withVal, gateSum: gateSum, gateMonths: gateMonths, partDays: partDays, scopeOf: scopeOf, scopeTxt: scopeTxt, dupGates: dupGates, cmpAvg: cmpAvg, hasGates: hasGates, gateBy: gateBy, gateOnly: gateOnly, cmpGate: cmpGate, missDays: missDays, zeroTxt: zeroTxt, pending: pending, sides: sides, trendTxt: trendTxt, pctTxt: pctTxt, toneOf: toneOf, whyTxt: whyTxt, helmetOdd: helmetOdd, subName: subName };
})(typeof globalThis === 'undefined' ? window : globalThis);
