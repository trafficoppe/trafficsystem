// server/lib/facts.js — สร้าง “ข้อเท็จจริง” สำหรับผู้ช่วย AI จากสถิติรวมเท่านั้น (data/stats.json, data/extra.json + ตัวเลขสดรวมจากบริการ)
// ตัวเลขทุกตัว รวมทั้งผลต่าง ร้อยละการเปลี่ยนแปลง และผลรวมรายปี คำนวณที่นี่แบบตายตัว (โมเดลไม่ต้องบวก/ลบ/เฉลี่ยเอง) แต่ละบรรทัดระบุช่วงเวลาและวันที่ของข้อมูล
// ไม่มีข้อมูลรายบุคคล: ไม่ใช้ตำแหน่งรายจุด รายชื่อ เวร รายการ Lost & Found รายชิ้น บันทึกวิทยุ หรือข้อความสรุปรายเหตุการณ์
// กติกาการเทียบช่วงก่อน ค่าเฉลี่ย และข้อความสรุป ใช้ assets/metrics.js ชุดเดียวกับหน้าหลักและหน้ารายละเอียด (กติกาปัจจุบันรอบ 15.4)
import '../../assets/metrics.js';
const MX = globalThis.HUB_METRICS;
const TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const THF = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const n = (x) => Number(x || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const mTh = (m) => TH[+m.slice(5, 7) - 1] + ' ' + (+m.slice(0, 4) + 543);
const dTh = (d) => +d.slice(8, 10) + ' ' + TH[+d.slice(5, 7) - 1] + ' ' + (+d.slice(0, 4) + 543) + (d.length > 10 ? ' ' + d.slice(11, 16) + ' น.' : '');
const sum = (rows, f) => rows.reduce((a, r) => a + (f(r) || 0), 0);
const isMonth = (s) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(s || '')), isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
const prevMonth = (m) => { const y = +m.slice(0, 4), k = +m.slice(5, 7); return k === 1 ? (y - 1) + '-12' : y + '-' + String(k - 1).padStart(2, '0'); };
const addDay = (d, k) => new Date(Date.parse(d + 'T00:00:00Z') + k * 864e5).toISOString().slice(0, 10);
// หัวข้อ → คำที่บ่งบอกในคำถาม (ใช้เลือกส่งเฉพาะข้อมูลที่เกี่ยวข้อง และอ้างที่มาเฉพาะเรื่องนั้น)
const TOPICS = {
  incidents: /อุบัติ|เหตุ|บาดเจ็บ|ผู้ป่วย|ป่วย|ชน|ล้ม|รถพยาบาล|incident|accident/i,
  lostfound: /ของหาย|หาย|เก็บได้|เก็บของ|รับคืน|คืนของ|lost|found|ของ/i,
  gate: /รถเข้า|ประตู|หมวก|นิรภัย|จักรยานยนต์|มอเตอร์ไซค์|รถยนต์|helmet|gate/i,
  cctv: /cctv|วงจรปิด|กล้องวงจร|ขอดู(?:ภาพ)?กล้อง|ภาพจากกล้อง/i,
  anywheel: /anywheel|จักรยาน(?!ยนต์)|ปั่น/i,
  tram: /รถราง|tram/i,
  guard: /รปภ|พึงพอใจ|ประเมิน|ความปลอดภัยเอกชน/i,
  vehicle: /ทะเบียน|ลงทะเบียน|สติ๊กเกอร์|สติกเกอร์|นักศึกษา/i,
  ops: /ลานจอด|ดับเพลิง|ถังดับ|ยานพาหนะของงาน/i,
  ruenthai: /เรือนไทย|ruenthai/i
};
const CORE = ['incidents', 'lostfound', 'gate'];
export function topicsOf(text) {
  const t = String(text || ''); let out = Object.keys(TOPICS).filter((k) => TOPICS[k].test(t));
  // คำถามเรื่องลงทะเบียนรถ ไม่ใช่เรื่องรถเข้าประตู · คำถามเรื่องลานเรือนไทย ไม่ใช่ทะเบียนลานจอด/อุปกรณ์ของงาน
  if (out.includes('vehicle') && !/เข้า|ประตู|หมวก|นิรภัย/.test(t)) out = out.filter((k) => k !== 'gate');
  if (out.includes('ruenthai') && !/ดับเพลิง|ยานพาหนะของงาน|กี่ลาน|ลานจอดทั้งหมด/.test(t)) out = out.filter((k) => k !== 'ops');
  if (out.includes('ruenthai') && !/ลงทะเบียน|สติ๊กเกอร์|สติกเกอร์|นักศึกษา/.test(t)) out = out.filter((k) => k !== 'vehicle');
  return out;
}

// เมนูภายในที่ผู้ช่วยแนะนำได้ (ลิงก์ในเว็บนี้เท่านั้น — หน้าเว็บแปลง #รหัส เป็นลิงก์)
export const NAV_HINTS = [
  ['รายงานเหตุการณ์และอุบัติเหตุ (รายการ รายละเอียด ภาพ)', 'traffic'], ['แผนที่จุดเกิดอุบัติเหตุ', 'accident-map'], ['รถเข้าและผู้ไม่สวมหมวกนิรภัย', 'gate'],
  ['เหตุการณ์กิจกรรมพิเศษ', 'event-incident'], ['รายงาน รปภ.ปริญญา (GPS) ปีการศึกษา 2568', 'grad-2568-gps'], ['แจ้งของหาย / เก็บของได้', 'lostfound'],
  ['กล้องวงจรปิด (คำขอดูภาพ)', 'cctv'], ['รถรางและจักรยาน Anywheel', 'tram'], ['ตารางเวร', 'roster'], ['แบบฟอร์มต่างๆ', 'forms'],
  ['รายงานประจำวัน', 'report-daily'], ['รายงานประจำเดือน', 'report-monthly'], ['อุปกรณ์ดับเพลิง', 'safety'], ['ยานพาหนะทั้งหมด', 'vehicle-fleet']
];

// รวมตัวเลขสดจากบริการ (liveStats) เข้ากับไฟล์สรุป — ใช้ชุดเดียวกับหน้าเว็บ (assets/hub.js: liveRefresh + applyLive10) เพื่อให้ผู้ช่วยตอบตรงกับหน้าจอ
// ไม่ตั้ง “เวลาอ่าน” เป็นเวลาปัจจุบัน: แต่ละหัวข้อเก็บเวลาที่อ่านสำเร็จจริง (checkedAt) ของตัวเอง · หัวข้อที่อ่านสดไม่สำเร็จคงค่าไฟล์สรุปพร้อมวันที่ของไฟล์ และบันทึกสาเหตุ
export function applyLive(stats, extra, live) {
  const M = (stats && stats.modules) || {}, X = extra || {}, L = { topics: {}, errors: {} };
  if (!live) return L; const e = live.errors || {}; L.errors = Object.assign({}, e); L.stale = Object.assign({}, live.stale || {});      // รอบ 14: ส่วนที่ใช้ผลอ่านสำเร็จล่าสุด (ไม่สด)
  const RD = live.sourceReadAt || {}, PART = { incidents: 'incidents', lostfound: 'lostfoundYear', gate: 'gate' };     // รอบ 13: เวลาอ่านต้นทางจริงของแต่ละหัวข้อ (ไม่ใช่เวลาตอบคำขอ checkedAt)
  ['incidents', 'lostfound', 'gate'].forEach((k) => { if (live[k] && M[k]) { Object.assign(M[k], live[k]); L.topics[k] = RD[PART[k]] || live[k].readAt || ''; } });
  ['incidentsDaily', 'lostfoundDaily'].forEach((k) => { if (live[k]) X[k] = Object.assign(X[k] || {}, live[k]); });
  if (live.lostfoundStatus && X.lostfoundStatus) Object.assign(X.lostfoundStatus, live.lostfoundStatus);
  if (live.anywheel) { X.anywheel = Object.assign({}, X.anywheel || {}, live.anywheel, { snapshot: false }); if (RD.anywheel) L.topics.anywheel = RD.anywheel; }      // รอบ 14.3: Anywheel จากต้นทาง (สด หรือผลอ่านสำเร็จล่าสุด) แทนไฟล์สรุป
  if (live.cctv) { M.cctv = Object.assign({}, M.cctv || {}, live.cctv, { snapshot: false }); if (RD.cctv) L.topics.cctv = RD.cctv; }      // รอบ 14.5: CCTV จากต้นทาง (ผ่านตัวกลาง) — สด หรือผลอ่านสำเร็จล่าสุด
  const vr = M.vehicleRegistration;
  if (vr) { if (live.studentMoto) { vr.rows['นักศึกษา – รถจักรยานยนต์'] = live.studentMoto.registrations; vr.studentMoto = live.studentMoto; L.topics.vehicle = live.studentMoto.checkedAt; } else if (e.studentMoto) vr.studentMotoErr = e.studentMoto; }
  if (live.ruenthai) { const r = live.ruenthai, rs = X.ruenthaiSurvey || (X.ruenthaiSurvey = {}); rs.total = r.surveys; rs.daily = r.daily; rs.from = r.range.from; rs.to = r.range.to; rs.updated = r.lastEntry; rs.checkedAt = r.checkedAt; rs.live = r; L.topics.ruenthai = r.checkedAt; }
  else if (e.ruenthai && X.ruenthaiSurvey) X.ruenthaiSurvey.liveErr = e.ruenthai;
  return L;
}
const WHY = { 'relay-unknown-source': 'ตัวกลางอ่านไฟล์ของเจ้าของยังเป็นรุ่นเดิม (ต้องอัปเดตเป็น r14 จึงอ่านข้อมูลนี้ได้)', 'relay-not-configured': 'ยังไม่ได้ติดตั้งตัวกลางอ่านไฟล์ของเจ้าของ', 'relay-login-required': 'ตัวกลางยังไม่ได้ Deploy แบบเปิดให้บริการเรียกได้', 'relay-forbidden': 'ค่าลับของตัวกลางไม่ตรง', 'relay-timeout': 'ตัวกลางตอบช้าเกินกำหนด', 'relay-source-forbidden': 'บัญชีที่ติดตั้งตัวกลางเปิด Sheet นี้ไม่ได้',
  'source-unreachable': 'ติดต่อแหล่งข้อมูลไม่ได้', 'source-error': 'แหล่งข้อมูลตอบผิดรูปแบบ', 'source-schema': 'หัวคอลัมน์ต้นทางเปลี่ยน', 'source-empty': 'แท็บรายปีของต้นทางว่าง', 'source-not-configured': 'ยังไม่ได้ตั้งค่าแหล่งข้อมูล' };
const why = (c) => WHY[c] || ('อ่านไม่สำเร็จ (' + c + ')');
const topObj = (o, k, u) => Object.keys(o || {}).sort((a, b) => o[b] - o[a]).slice(0, k || 8).map((x) => x + ' ' + n(o[x]) + (u ? ' ' + u : '')).join(', ');

// รอบ 15.2: ตัวเทียบช่วงก่อนของแต่ละเรื่อง — คืนผลจากกติกาเดียวกับหน้าเว็บ (โมเดลห้ามคิดเอง) · R = { from, to, n }
const isAcc = (t) => /อุบัติเหตุ/.test(t), dayRows = (rows, a, b, f) => sum(rows, (r) => (r.date >= a && r.date <= b ? f(r) : 0));
export function comparers(stats, extra, liveInfo, today) {
  const M = (stats && stats.modules) || {}, X = extra || {}, T = (liveInfo && liveInfo.topics) || {}, inc = M.incidents, incD = X.incidentsDaily, lf = M.lostfound, lfd = X.lostfoundDaily, g = M.gate, c = M.cctv, day = (s) => String(s || '').slice(0, 10);
  const cnt = (R, o) => MX.countPeriod({ from: R.from, to: R.to, n: R.n, ...o }), old = (R, rd) => MX.tooOld(day(rd), R.to, today);      // รอบ 15.8: ผลอ่านเก่า/ไฟล์สรุปที่ยังไม่ถึงปลายช่วง = ไม่มีผลเทียบ (กติกาเดียวกับการ์ด)
  return {
    inc: (R, all) => (!inc || !inc.monthly || !incD || incD.complete !== true || old(R, T.incidents || incD.checkedAt) ? null : cnt(R, { readDay: day(T.incidents || incD.checkedAt), first: inc.monthly[0].month, count: (a, b) => dayRows(incD.rows, a, b, (r) => (all || isAcc(r.type) ? r.count : 0)) })),
    lost: (R) => (!lf || !lf.monthly || !lf.monthly.length || old(R, T.lostfound || lf.updated) ? null : MX.lostPeriod({ from: R.from, to: R.to, n: R.n, year: lf, readDay: day(T.lostfound || lf.updated), day: lfd, dayRead: day(lfd && lfd.checkedAt) })),
    cctv: (R) => (!c || !c.monthly || !c.monthly.length || old(R, T.cctv || c.readAt || c.checkedAt || c.updated) ? null : MX.cctvPeriod({ from: R.from, to: R.to, n: R.n, cctv: c, readDay: day(T.cctv || c.readAt || c.checkedAt || c.updated) })),
    gate: (R, kind, only) => (g && g.daily && g.daily.length ? MX.gatePeriod({ gate: g, kind, from: R.from, to: R.to, n: R.n, today, only }) : null)
  };
}
// รอบ 15.4: ยอดรถเข้า/หมวกของแถวรายวันชุดหนึ่ง — แต่ละเรื่องนับเฉพาะวันที่มีค่าของเรื่องนั้น · ช่องว่างทั้งวัน = “ไม่มีข้อมูล” ไม่ใช่ 0 (MX.gateVal ตัวเดียวกับการ์ด กราฟ และตาราง)
const qty = (S, u) => (S.days ? n(S.total) + ' ' + u : 'ไม่มีข้อมูล'), avgQ = (S, u) => (S.days ? MX.avgTxt(S.avg) + ' ' + u + '/วัน' : 'ไม่มีข้อมูล');
const carQ = (rows, sep) => qty(MX.gateSum(rows, 'cars'), 'คัน') + ' (รถยนต์ ' + qty(MX.gateSum(rows, 'c'), 'คัน') + sep + 'จักรยานยนต์ ' + qty(MX.gateSum(rows, 'm'), 'คัน') + ')';
// รอบ 15.3: ยอดของวันเดียวพร้อมตัวอ้างอิงแบบเดียวกับการ์ด “วันนี้” (เมื่อวาน · 7 วันก่อนหน้า) — ผลที่อ่านยังไม่ถึงวันนั้น = ยืนยันไม่ได้ ไม่ตอบ 0
// รอบ 15.4: ใช้กับวันหรือช่วงวันใดก็ได้ (a–b) เพื่อให้คำตอบตรงกับหน้าที่เปิดจากกราฟ/ลิงก์ของวันนั้น
const dayLine = (cnt, a, b, unit, today) => n(cnt(a, b)) + ' ' + unit + (a !== b ? '' : ' (' + (a === today ? 'เมื่อวาน ' : 'วันก่อนหน้า ') + n(cnt(addDay(a, -1), addDay(a, -1))) + ' · 7 วันก่อนหน้ารวม ' + n(cnt(addDay(a, -7), addDay(a, -1))) + ')');
export function dayLines(stats, extra, liveInfo, today, a, b, view) {
  const plain = !!view && view.health !== true;
  const M = (stats && stats.modules) || {}, X = extra || {}, T = (liveInfo && liveInfo.topics) || {}, inc = X.incidentsDaily, lf = M.lostfound, lfd = X.lostfoundDaily, g = M.gate, c = M.cctv, day = (s) => String(s || '').slice(0, 10), o = {}, now = a === b && a === today, what = now ? 'วันนี้' : 'ช่วงนี้';
  const no = (at) => (plain ? 'ยังไม่มีตัวเลขของ' + what + (at ? ' — ข้อมูลถึง ' + dTh(at) : '') : 'ยังยืนยันตัวเลขของ' + what + 'ไม่ได้' + (at ? ' — ผลที่มีอ่านเมื่อ ' + dTh(at) : '')), line = (cnt, unit) => dayLine(cnt, a, b, unit, today);
  if (inc && inc.rows) { const cnt = (all) => (x, y) => dayRows(inc.rows, x, y, (r) => (all || isAcc(r.type) ? r.count : 0)), rd = T.incidents || inc.checkedAt; o.incidents = inc.complete === true && day(rd) >= b ? 'อุบัติเหตุ ' + line(cnt(false), 'ครั้ง') + ' · เหตุการณ์ทุกประเภท ' + line(cnt(true), 'เหตุการณ์') : no(rd); }
  if (lf && lf.daily) { const rd = T.lostfound || lf.updated; o.lostfound = day(rd) >= b ? 'แจ้งของหาย ' + line((x, y) => dayRows(lf.daily, x, y, (r) => r.lost), 'รายการ') + ' · เก็บของได้ ' + n(dayRows(lf.daily, a, b, (r) => r.found)) + ' รายการ' : no(rd); }
  else if (lfd && lfd.rows) o.lostfound = lfd.complete === true && day(lfd.checkedAt) >= b ? 'แจ้งของหาย ' + line((x, y) => dayRows(lfd.rows, x, y, (r) => r.lost), 'รายการ') + ' · เก็บของได้ ' + n(dayRows(lfd.rows, a, b, (r) => r.found)) + ' รายการ' : no(lfd.checkedAt);
  if (g && g.daily && g.daily.length) {
    const D = MX.inDays(g.daily, a, b), L = g.daily[g.daily.length - 1], one = (R) => 'รถเข้า ' + carQ(R, ' ') + ' ผู้ไม่สวมหมวก ' + qty(MX.gateSum(R, 'helmet'), 'ราย');
    const sc = MX.scopeTxt(D, g.gates, MX.inDays(g.daily, a.slice(0, 7) + '-01', lastDay(b.slice(0, 7)))), dup = MX.pending(g, a, b).dup.map((x) => x.date);      // ประตูที่ใช้งานดูจากเดือนเดียวกัน
    o.gate = D.length ? one(D) + (a === b ? '' : ' จาก ' + n(D.length) + (plain ? ' วันที่มีข้อมูล' : ' วันที่มีแถวข้อมูล')) + (sc && !plain ? ' · ' + sc : '') + (dup.length && !plain ? ' · วันที่มีมากกว่า 1 แถว ใช้แถวหลังสุด: ' + MX.dayList(dup, 3) : '')
      : (now ? 'ยังไม่มีข้อมูลของวันนี้' : 'ไม่มีข้อมูลของ' + (a === b ? 'วันนั้น' : 'ช่วงนั้น') + (plain ? '' : ' (ไม่มีแถวในต้นทาง ไม่ใช่ 0)')) + ' — วันล่าสุดที่มีข้อมูลคือ ' + dTh(L.date) + ': ' + one([L]);
  }
  if (c && c.monthly) { const rd = T.cctv || c.readAt || c.checkedAt || c.updated; o.cctv = !c.daily ? 'ไม่มียอดรายวัน ผลที่มีเป็นยอดรายเดือน' : day(rd) >= b ? line((x, y) => dayRows(c.daily, x, y, (r) => r.count), 'คำขอ') : no(rd); }
  return o;
}
export const todayLines = (stats, extra, liveInfo, today, view) => dayLines(stats, extra, liveInfo, today, today, today, view);
// รอบ 15.8: ตัวเลขของ “ช่วงที่ถาม” ในคำถาม (เดือนเดียว ทั้งปี หลายเดือน หรือช่วงวัน) — บวกในโค้ดจากยอดรายวันชุดเดียวกับหน้าเว็บ โมเดลไม่ต้องบวกเอง
//   ผลที่มียังไม่ถึงปลายช่วง = นับถึงวันที่อ่านและบอกวันที่ · ยังไม่ถึงต้นช่วง = ไม่มีตัวเลข (ไม่ใช่ 0)
export function askedLines(stats, extra, liveInfo, today, R) {
  const M = (stats && stats.modules) || {}, X = extra || {}, T = (liveInfo && liveInfo.topics) || {}, inc = X.incidentsDaily, lf = M.lostfound, g = M.gate, c = M.cctv, aw = X.anywheel, day = (s) => String(s || '').slice(0, 10), o = {}, a = R.from, to = R.to > today ? today : R.to;
  const upTo = (rd, f) => { const d = day(rd), b = d && d < to ? d : to; return !d || b < a ? 'ยังไม่มีตัวเลขของช่วงนี้' + (d ? ' (ข้อมูลถึง ' + dTh(d) + ')' : '') : f(b) + (b < to ? ' (ข้อมูลถึง ' + dTh(b) + ')' : ''); };
  if (inc && inc.rows) o.incidents = upTo(T.incidents || inc.checkedAt, (b) => { const D = inc.rows.filter((r) => r.date >= a && r.date <= b), by = {}; D.forEach((r) => { by[r.type] = (by[r.type] || 0) + r.count; }); return 'อุบัติเหตุ ' + n(sum(D, (r) => (isAcc(r.type) ? r.count : 0))) + ' ครั้ง · เหตุการณ์ทุกประเภท ' + n(sum(D, (r) => r.count)) + ' เหตุการณ์' + (Object.keys(by).length ? ' (' + Object.keys(by).map((k) => k + ' ' + n(by[k])).join(', ') + ')' : '') + ' · ผู้บาดเจ็บ/ผู้ป่วย ' + n(sum(D, (r) => r.injured)) + ' คน'; });
  if (lf && lf.daily) o.lostfound = upTo(T.lostfound || lf.updated, (b) => { const v = (k) => n(dayRows(lf.daily, a, b, (r) => r[k])); return 'แจ้งของหาย ' + v('lost') + ' รายการ · เก็บของได้ ' + v('found') + ' รายการ · แบบฟอร์มรับของคืน ' + v('returnForms') + ' ฉบับ'; });
  if (g && g.daily && g.daily.length) { const D = MX.inDays(g.daily, a, to), cr = MX.gateSum(D, 'cars'), h = MX.gateSum(D, 'helmet'); o.gate = D.length ? 'รถเข้า ' + carQ(D, ' ') + ' เฉลี่ย ' + avgQ(cr, 'คัน') + ' · ผู้ไม่สวมหมวก ' + qty(h, 'ราย') + ' เฉลี่ย ' + avgQ(h, 'ราย') + ' · จาก ' + n(cr.days) + ' วันที่มีข้อมูล' : 'ไม่มีข้อมูลของช่วงนี้ — ข้อมูลล่าสุด ' + dTh(g.daily[g.daily.length - 1].date); }
  if (c && c.monthly) { const whole = a.slice(8) === '01' && (R.to === lastDay(R.to.slice(0, 7)) || R.to >= today); o.cctv = upTo(T.cctv || c.readAt || c.checkedAt || c.updated, (b) => (c.daily ? n(dayRows(c.daily, a, b, (r) => r.count)) + ' คำขอ' : whole ? n(sum(c.monthly.filter((r) => r.month >= a.slice(0, 7) && r.month <= b.slice(0, 7)), (r) => r.count)) + ' คำขอ' : 'มีเฉพาะยอดรายเดือน')); }
  if (aw && aw.monthly && a.slice(8) === '01' && (R.to === lastDay(R.to.slice(0, 7)) || R.to >= today)) { const rr = aw.monthly.filter((r) => r.month >= a.slice(0, 7) && r.month <= to.slice(0, 7)); o.anywheel = rr.length ? n(sum(rr, (r) => r.trips)) + ' ครั้ง, ระยะทาง ' + n(Math.round(sum(rr, (r) => r.km))) + ' กม. (มีข้อมูล ' + mTh(rr[0].month) + (rr.length > 1 ? ' – ' + mTh(rr[rr.length - 1].month) : '') + ')' : 'ยังไม่มีข้อมูลของช่วงนี้ — ข้อมูลล่าสุด ' + mTh(aw.monthly[aw.monthly.length - 1].month); }
  return o;
}
const GATE_SRC = 'จำนวนตามที่เจ้าหน้าที่บันทึกผ่านแบบฟอร์ม (เฉพาะรถเข้า ไม่มีข้อมูลรถออก) ไม่ใช่ผลจากกล้องโดยตรง · ผู้ไม่สวมหมวกนับเป็นราย รถนับเป็นคัน จึงไม่มีร้อยละการไม่สวมหมวก';
// ประโยคการเทียบ: ผู้ใช้ทั่วไปไม่เห็นผลย่อย “เฉพาะบางประตู” และใช้คำว่า “หมายเหตุ” แทน “ข้อจำกัด”
const sentence = (name, c, unit, plain) => (plain ? MX.cmpSentence(name, { ...c, sub: null }, unit).replace(' · ข้อจำกัด: ', ' · หมายเหตุ: ') : MX.cmpSentence(name, c, unit));
const gateTxt = (rows, gates, plain) => (MX.gateBy(rows, gates) || []).map((x) => 'ประตู ' + x.gate + ': รถเข้ารวม ' + carQ(MX.gateOnly(rows, gates, x.gate), ' ') + ' ไม่สวมหมวก ' + qty(x.h, 'ราย') + ((z) => (z.length && !plain ? ' (บันทึกเป็น 0: ' + z.join(', ') + ')' : ''))([['รถยนต์', x.c], ['จักรยานยนต์', x.m]].filter((q) => q[1].zero).map((q) => q[0] + ' ' + q[1].zero + ' ใน ' + q[1].days + ' วัน'))).join(' · ');

// รอบ 15.4: หน้าเว็บเปิดอยู่ที่วันเดียวหรือช่วงที่ไม่เต็มเดือน (ลิงก์จากกราฟ/การ์ด) → ช่วงวันนั้น · รับเฉพาะรูปแบบวันที่ที่ถูกต้องและไม่เกินวันนี้ · “วันนี้” ใช้เส้นทางเดิม
function dayRange(ctx, today) {
  const a = ctx && ctx.dayFrom, b = ctx && ctx.dayTo; if (!isDay(a) || !isDay(b) || a > b || b > today || (a === b && a === today)) return null;
  return { from: a, to: b, label: MX.rangeTh(a, b) };
}
// view = { health } · ผู้ดูแลข้อมูลเห็นเหตุผลและรายการที่ต้องตรวจ · ผู้ใช้ทั่วไป (health ไม่ใช่ true) ได้เฉพาะยอด ช่วงเวลา และวันที่ของข้อมูล (รอบ 15.8)
export function buildFacts(stats, extra, ctx, nowMs, question, liveInfo, view) {
  const plain = !!view && view.health !== true;
  const M = (stats && stats.modules) || {}, X = extra || {}, L = [], src = {};
  const today = new Date((nowMs || Date.now()) + 7 * 3600000).toISOString().slice(0, 10), curM = today.slice(0, 7);   // วันนี้ตามเวลาไทย คิดฝั่งบริการ ไม่เชื่อค่าที่หน้าเว็บส่งมา
  const DR = dayRange(ctx, today), from = !DR && ctx && isMonth(ctx.from) ? ctx.from : null, to = !DR && ctx && isMonth(ctx.to) ? ctx.to : null;      // DR = ผู้ใช้เปิดหน้าของวัน/ช่วงวันที่ระบุ (ไม่ใช่ทั้งเดือน)
  const inR = (m) => from && to && m >= from && m <= to, rLabel = from && to ? (from === to ? mTh(from) : mTh(from) + ' – ' + mTh(to)) : '';
  // เลือกหัวข้อ: ไม่ส่ง question (การทดสอบ/เรียกแบบเดิม) = ทุกหัวข้อ · มีคำถามแต่ไม่พบหัวข้อ = หัวข้อหลัก 3 เรื่อง
  const picked = question == null ? Object.keys(TOPICS) : topicsOf(question), use = new Set(picked.length ? picked : CORE);
  const LI = liveInfo || { topics: {}, errors: {} }, asOfSeen = [];
  const add = (topic, period, text, asOf) => { if (asOf && asOfSeen.indexOf(asOf) < 0) asOfSeen.push(asOf); L.push('[' + topic + ' | ' + period + (asOf ? ' | ข้อมูล ณ ' + asOf : '') + '] ' + text); };
  const part = (m) => m === curM ? ' (เดือนปัจจุบัน ยังไม่ครบเดือน)' : '';
  // ช่วงของแต่ละเดือนเหมือนปุ่ม เดือนนี้/เดือนก่อน บนหน้าหลัก: เดือนปัจจุบันถึงวันนี้ (เทียบเฉพาะวันที่จบแล้วกับวันที่เดียวกันของเดือนก่อน) · เดือนที่จบแล้วเทียบเต็มเดือน
  const CMP = comparers(stats, extra, LI, today), RM = (m) => ({ from: m + '-01', to: m === curM ? today : lastDay(m), n: 1 }), say = (name, c, unit) => (!c || (c.state === 'none' && (plain || c.code === 'nodata' || c.code === 'notyet')) ? '' : ' · ' + sentence(name, c, unit, plain)), TL = todayLines(stats, extra, LI, today, view), DL = DR ? dayLines(stats, extra, LI, today, DR.from, DR.to, view) : {}, viewing = (topic, k, asOf) => { if (DL[k]) add(topic, 'ช่วงที่กำลังดู ' + DR.label, DL[k], asOf); },
    wantCmp = (m) => m >= prevMonth(curM) || inR(m) || [TH, THF].some((L) => String(question || '').includes(L[+m.slice(5, 7) - 1]));      // ใส่ผลเทียบเฉพาะเดือนนี้ เดือนก่อน ช่วงที่กำลังดู และเดือนที่ถามถึง (คุมความยาวข้อเท็จจริง)
  const span = from && to ? (+to.slice(0, 4) * 12 + +to.slice(5, 7)) - (+from.slice(0, 4) * 12 + +from.slice(5, 7)) + 1 : 0, RV = span > 1 ? { from: from + '-01', to: to >= curM ? today : lastDay(to), n: ctx.period === 'year' ? 12 : span } : null;      // ช่วงหลายเดือนที่ผู้ใช้กำลังดู (ปีนี้ = เทียบปีก่อน)
  L.push('วันนี้ (เวลาไทย) คือ ' + dTh(today) + ' · เดือนนี้ = ' + THF[+curM.slice(5, 7) - 1] + ' ' + (+curM.slice(0, 4) + 543) + ' · เดือนก่อน = ' + mTh(prevMonth(curM)) + ' · ปีนี้ = ปีปฏิทิน พ.ศ. ' + (+today.slice(0, 4) + 543)
    + (ctx && ctx.period === 'today' ? ' · ผู้ใช้กำลังดู “ข้อมูลวันนี้” บนหน้าเว็บ (ถ้าคำถามไม่ระบุช่วง ให้ตอบของวันนี้ และบอกว่าเป็นของวันนี้)' : rLabel || DR ? ' · ช่วงที่ผู้ใช้กำลังดูบนหน้าเว็บ: ' + (DR ? DR.label : rLabel) + ' (ถ้าคำถามไม่ระบุช่วง ให้ตอบของช่วงนี้ และบอกช่วงนี้ในคำตอบ)' : ''));
  L.push('ตัวเลขทุกตัวเป็นยอดตามข้อมูลที่บันทึก · ผลเทียบใช้เฉพาะวันที่จบแล้ว จำนวนวันเท่ากันทั้งสองช่วง (วันที่อยู่ในวงเล็บ) จึงเป็นคนละช่วงกับยอดของเดือน');
  if (plain) L.push('ถ้าผู้ใช้ถามผลเปรียบเทียบของช่วงที่ไม่มีประโยค “เพิ่มขึ้น/ลดลง” ในข้อเท็จจริง ให้บอกยอดที่บันทึกพร้อมช่วงวันที่ แล้วตอบว่า “ช่วงนี้ไม่มีผลเปรียบเทียบ” โดยไม่ต้องอธิบายสาเหตุ');
  L.push('ปีการศึกษาไม่ใช่ปีปฏิทิน: ระบบมีผลรวมรายเดือนและรายปีปฏิทินเท่านั้น ไม่มีผลรวมตามปีการศึกษาที่ยืนยันแล้ว (ยกเว้นหัวข้อที่ระบุว่า “ปีการศึกษา” ไว้ชัดเจน)');

  const errK = Object.keys(LI.errors || {}).filter((k) => ({ incidents: 1, lostfound: 1, lostfoundYear: 1, gate: 1, cctv: 1 })[k] && use.has(k === 'lostfoundYear' ? 'lostfound' : k));
  if (errK.length && !plain) L.push('หมายเหตุแหล่งข้อมูล: รอบนี้อ่านต้นทางไม่สำเร็จสำหรับ ' + errK.map((k) => ({ incidents: 'เหตุการณ์', lostfound: 'Lost & Found รายวัน', lostfoundYear: 'Lost & Found รายปี', gate: 'รถเข้า/หมวกนิรภัย', cctv: 'คำขอดูกล้อง CCTV' })[k] + ' (' + why(LI.errors[k]) + ')' + (LI.stale && LI.stale[k] ? ' — ใช้ผลที่อ่านสำเร็จล่าสุดเมื่อ ' + dTh(LI.stale[k].at) : ' — ใช้ไฟล์สรุป')).join(', ') + ' — ตัวเลขหัวข้อนั้นเป็นผลที่อ่านสำเร็จล่าสุดหรือไฟล์สรุปตามวันที่ที่ระบุ ไม่ใช่ผลอ่านของรอบนี้ ต้องบอกผู้ใช้ตามนั้น');
  const inc = M.incidents, incD = X.incidentsDaily;
  if (inc && inc.monthly && use.has('incidents')) {
    const incRead = LI.topics && LI.topics.incidents ? LI.topics.incidents : incD && incD.complete === true ? incD.checkedAt : '', asOf = dTh(incRead || inc.updated); src.incidents = 'รายงานเหตุการณ์ (ฐานข้อมูลงานจราจร)';
    const totals = (rows) => { const t = {}; rows.forEach((r) => Object.keys(r.byType).forEach((k) => { t[k] = (t[k] || 0) + r.byType[k]; })); return t; };
    const acc = (t) => sum(Object.keys(t).filter((k) => /อุบัติเหตุ/.test(k)), (k) => t[k]);
    const line = (rows) => { const t = totals(rows); return 'รวม ' + n(sum(Object.keys(t), (k) => t[k])) + ' เหตุการณ์ (เฉพาะประเภทอุบัติเหตุ ' + n(acc(t)) + ') — ' + Object.keys(t).map((k) => k + ' ' + n(t[k])).join(', '); };
    const injured = (test) => (incD ? sum(incD.rows.filter(test), (r) => r.injured) : null);
    inc.monthly.forEach((r) => { const inj = injured((x) => x.date.slice(0, 7) === r.month), R = RM(r.month);
      add('เหตุการณ์และอุบัติเหตุ', mTh(r.month) + part(r.month), line([r]) + (inj == null ? '' : ' · ผู้บาดเจ็บ/ผู้ป่วย ' + n(inj) + ' คน') + (wantCmp(r.month) ? say('อุบัติเหตุ', CMP.inc(R), 'ครั้ง') + say('เหตุการณ์ทุกประเภท', CMP.inc(R, true), 'เหตุการณ์') : ''), asOf); });
    const years = [...new Set(inc.monthly.map((r) => r.month.slice(0, 4)))];
    years.forEach((y) => { const rr = inc.monthly.filter((r) => r.month.slice(0, 4) === y); add('เหตุการณ์และอุบัติเหตุ', 'ปีปฏิทิน พ.ศ. ' + (+y + 543) + ' เท่าที่มีข้อมูล (' + mTh(rr[0].month) + ' – ' + mTh(rr[rr.length - 1].month) + ')', line(rr) + ' · ผู้บาดเจ็บ/ผู้ป่วย ' + n(injured((x) => x.date.slice(0, 4) === y)) + ' คน', asOf); });
    add('เหตุการณ์และอุบัติเหตุ', 'ทั้งหมดที่มีข้อมูล (' + mTh(inc.monthly[0].month) + ' – ' + mTh(inc.monthly[inc.monthly.length - 1].month) + ')', line(inc.monthly) + ' · ผู้บาดเจ็บ/ผู้ป่วย ' + n(inc.injuredTotal) + ' คน · ไม่มีข้อมูลก่อน ' + mTh(inc.monthly[0].month) + ' จึงเทียบกับปีก่อนไม่ได้', asOf);
    viewing('เหตุการณ์และอุบัติเหตุ', 'incidents', asOf);
    if (rLabel) { const rr = inc.monthly.filter((r) => inR(r.month)); if (rr.length) add('เหตุการณ์และอุบัติเหตุ', 'ช่วงที่กำลังดู ' + rLabel, line(rr) + ' · ผู้บาดเจ็บ/ผู้ป่วย ' + n(injured((x) => inR(x.date.slice(0, 7)))) + ' คน' + (RV ? say('อุบัติเหตุ', CMP.inc(RV), 'ครั้ง') : ''), asOf); }
    if (incD && incD.complete === true && incD.checkedAt.slice(0, 10) === today) {
      const d = incD.rows.filter((r) => r.date === today), byT = {}; d.forEach((r) => { byT[r.type] = (byT[r.type] || 0) + r.count; });
      add('เหตุการณ์และอุบัติเหตุ', 'วันนี้ ' + dTh(today), TL.incidents + (Object.keys(byT).length ? ' · แยกประเภท: ' + Object.keys(byT).map((k) => k + ' ' + n(byT[k])).join(', ') : '') + ' · ผู้บาดเจ็บ/ผู้ป่วย ' + n(sum(d, (r) => r.injured)) + ' คน (รายการอาจบันทึกย้อนหลัง)', dTh(incRead || incD.checkedAt));
    } else add('เหตุการณ์และอุบัติเหตุ', 'วันนี้ ' + dTh(today), (plain ? 'ยังไม่มีข้อมูลของวันนี้' : 'ยังไม่มีข้อมูลยืนยันของวันนี้') + ' — รายการล่าสุดในระบบคือวันที่ ' + (incD ? dTh(incD.lastEntry) : 'ไม่ทราบ'), asOf);
  }
  const lf = M.lostfound, lfs = X.lostfoundStatus;
  if (lf && lf.monthly && use.has('lostfound')) {
    src.lostfound = 'Lost & Found (Sheet แจ้งของหาย)'; const asOf = dTh(lf.updated), st = {}; ((lfs && lfs.monthly) || []).forEach((r) => { st[r.month] = r; });
    const lfLine = (rr) => 'แจ้งของหาย ' + n(sum(rr, (r) => r.byType['สิ่งของสูญหาย'])) + ' รายการ, เก็บของได้ ' + n(sum(rr, (r) => r.byType['พบสิ่งของ'])) + ' รายการ, แบบฟอร์มรับของคืน ' + n(sum(rr, (r) => r.byType['รับของคืน'])) + ' ฉบับ';
    lf.monthly.forEach((r) => add('Lost & Found', mTh(r.month) + part(r.month), lfLine([r]) + (st[r.month] ? ', สถานะ “รับของคืนแล้ว” ' + n(st[r.month].returned) + ' รายการ' : '') + (wantCmp(r.month) ? say('แจ้งของหาย', CMP.lost(RM(r.month)), 'รายการ') : ''), asOf));
    if (RV) { const rr = lf.monthly.filter((r) => inR(r.month)); if (rr.length) add('Lost & Found', 'ช่วงที่กำลังดู ' + rLabel, lfLine(rr) + say('แจ้งของหาย', CMP.lost(RV), 'รายการ'), asOf); }
    if (TL.lostfound) add('Lost & Found', 'วันนี้ ' + dTh(today), TL.lostfound, asOf); viewing('Lost & Found', 'lostfound', asOf);
    const lfy = [...new Set(lf.monthly.map((r) => r.month.slice(0, 4)))];      // รอบ 15.2: ข้ามปีแล้วมีมากกว่าหนึ่งปี → สรุปแยกปี และบอกที่มาของปีที่ยังไม่มีแท็บรายปี
    if (lfy.length > 1) lfy.forEach((y) => { const be = String(+y + 543), yy = (lf.years || []).filter((x) => x.year === be)[0]; add('Lost & Found', 'ปีปฏิทิน พ.ศ. ' + be + ' เท่าที่มีข้อมูล', lfLine(lf.monthly.filter((r) => r.month.slice(0, 4) === y)) + (plain ? (yy && yy.source !== 'tab' ? ' — นับจากแบบฟอร์มปัจจุบัน (LF_New)' : '') : yy && yy.source !== 'tab' ? ' — ปีนี้' + (yy.tab === 'empty' ? 'แท็บรายปียังว่าง' : yy.tab === 'year' ? 'แท็บรายปีมีแต่รายการของปีอื่น' : 'ยังไม่ได้เชื่อมแท็บรายปี') + ' จึงนับจาก LF_New ไม่รวมรายการจากแบบฟอร์มเดิม' : yy && yy.added ? ' — แท็บรายปียังไม่มี ' + n(yy.added) + ' รายการที่อยู่ใน LF_New นับรวมให้แล้ว ไม่นับซ้ำ' : ''), asOf); });
    add('Lost & Found', 'ทั้งหมดที่มีข้อมูล (' + mTh(lf.monthly[0].month) + ' – ' + mTh(lf.monthly[lf.monthly.length - 1].month) + ')', 'รวม ' + n(lf.total) + ' รายการ — แจ้งของหาย ' + n(lf.byType['สิ่งของสูญหาย']) + ', เก็บของได้ ' + n(lf.byType['พบสิ่งของ']) + ', แบบฟอร์มรับของคืน ' + n(lf.byType['รับของคืน']) + ' ฉบับ · สถานะ “รับของคืนแล้ว” ' + n(lf.returned) + ' รายการ (แบบฟอร์มรับของคืนกับสถานะรับคืนแล้วเป็นคนละตัวเลข)', asOf);
    const lq = lf.quality || {}, qT = [lq.dupRefs ? 'เลขอ้างอิงซ้ำ ' + n(lq.dupRefs) + ' เลข นับเลขละ 1 รายการแล้ว' : '', lq.openN ? 'เลขเดียวกันแต่ข้อมูลไม่ตรงกันและยังตัดสินไม่ได้ ' + n(lq.openN) + ' เลข รอเจ้าของข้อมูลยืนยัน' : '', lq.badRef ? 'เลขอ้างอิงใช้ไม่ได้ ' + n(lq.badRef) + ' แถว นับแยกแถว' : ''].filter(Boolean);      // รอบ 15.7: ยอดทุกบรรทัดด้านบนนับด้วยกติกานี้แล้ว
    if (qT.length && !plain) add('Lost & Found', 'คุณภาพข้อมูล', qT.join(' · '), asOf);
  }
  const g = M.gate;
  if (g && g.monthly && use.has('gate')) {
    src.gate = 'แบบบันทึกจำนวนรถเข้าและผู้ไม่สวมหมวกนิรภัย (เจ้าหน้าที่บันทึก)'; const last = g.daily[g.daily.length - 1], asOf = dTh(last.date), GT = 'รถเข้ามหาวิทยาลัยและหมวกนิรภัย';
    const gLine = (rows) => { const a = MX.gateSum(rows, 'cars'), h = MX.gateSum(rows, 'helmet'), same = a.days === h.days, sc = plain ? '' : MX.scopeTxt(rows, g.gates), dn = (S) => (same || !S.days ? '' : ' จาก ' + n(S.days) + ' วัน');
      return 'ยอดสะสม: รถเข้ารวม ' + qty(a, 'คัน') + ' (รถยนต์ ' + qty(MX.gateSum(rows, 'c'), 'คัน') + ', รถจักรยานยนต์ ' + qty(MX.gateSum(rows, 'm'), 'คัน') + '), ผู้ไม่สวมหมวกนิรภัย ' + qty(h, 'ราย') + ' · ค่าเฉลี่ยต่อวัน' + (same ? 'จาก ' + n(a.days) + ' วันที่มีข้อมูล' : 'ที่มีข้อมูล') + ': รถเข้า ' + avgQ(a, 'คัน') + dn(a) + ', ผู้ไม่สวมหมวก ' + avgQ(h, 'ราย') + dn(h) + (sc ? ' · ' + sc : ''); };
    const gCmp = (R) => say('รถเข้า', CMP.gate(R, 'cars'), 'คัน/วัน') + say('ผู้ไม่สวมหมวก', CMP.gate(R, 'helmet'), 'ราย/วัน'), inM = (m) => g.daily.filter((r) => r.date.slice(0, 7) === m);
    add(GT, 'ที่มาและขอบเขต', GATE_SRC + (g.gates ? ' · ประตูที่มีช่องบันทึก: ' + g.gates.join(', ') + ' (ประตูอื่นไม่มีข้อมูลในต้นทาง ไม่ใช่ 0)' : '') + (plain ? '' : ' · ค่า 0 คงตามที่บันทึก ยังไม่ยืนยันว่าไม่มีรถหรือไม่ได้นับ'), asOf);
    g.monthly.forEach((r) => { const rows = inM(r.month); if (rows.length) add(GT, mTh(r.month) + part(r.month), gLine(rows) + (wantCmp(r.month) ? gCmp(RM(r.month)) : ''), asOf); });
    if (RV) { const rows = g.daily.filter((r) => r.date >= RV.from && r.date <= RV.to); if (rows.length) add(GT, 'ช่วงที่กำลังดู ' + rLabel, gLine(rows) + gCmp(RV), asOf); }
    // รายประตู: เดือนนี้ เดือนก่อน และทุกเดือนเมื่อถามถึงประตู · รวมทุกประตูที่มีการบันทึก ไม่คัดออกตามประเภทกล้อง
    if (/ประตู|gate/i.test(question || '')) g.monthly.map((r) => r.month).slice(-6).forEach((m) => { const t = MX.hasGates(inM(m)) ? gateTxt(inM(m), g.gates, plain) : ''; if (t) add(GT, 'รายประตู ' + mTh(m) + part(m), t, asOf); });
    if (/ประตู|gate/i.test(question || '') && g.gates) {      // ถามถึงประตู → ผลเทียบรายประตูของเดือนล่าสุดที่มีข้อมูล (กติกาเดียวกับหน้ารายละเอียด)
      const m = last.date.slice(0, 7), per = [['cars', 'รถเข้า', 'คัน/วัน'], ['helmet', 'ผู้ไม่สวมหมวก', 'ราย/วัน']].flatMap(([k, nm, u]) => g.gates.map((x) => { const c = CMP.gate(RM(m), k, x); return c && c.code !== 'nodata' && c.code !== 'nogate' && (!plain || c.state !== 'none') ? sentence('ประตู ' + x + ' ' + nm, c, u, plain) : ''; })).filter(Boolean);
      if (per.length) add(GT, 'เทียบรายประตู ' + mTh(m) + part(m), per.join(' | '), asOf);
    }
    const miss = [], rdG = LI.topics && LI.topics.gate ? String(LI.topics.gate).slice(0, 10) : last.date; if (last.date >= curM + '-01' || rdG >= curM + '-02') for (let x = curM + '-01'; x < rdG && x < today; x = addDay(x, 1)) if (!g.daily.some((r) => r.date === x)) miss.push(x);
    if (miss.length && !plain) add(GT, 'วันที่ยังไม่มีข้อมูลในเดือนนี้', miss.map(dTh).join(', ') + ' — ไม่มีแถวในต้นทาง ไม่ใช่ 0', asOf);
    if (plain) add(GT, 'ข้อมูลล่าสุด', 'ข้อมูลถึง ' + dTh(last.date), asOf);
    // รอบ 15.3: รายการที่รอเจ้าของข้อมูลยืนยัน (ชุดเดียวกับหน้ารายละเอียด) ของเดือนนี้และเดือนก่อน — บอกสิ่งที่ระบบใช้อยู่ ไม่แก้ค่า
    const PD = MX.pending(g, prevMonth(curM) + '-01', today), WAIT = 'รายการที่รอเจ้าของข้อมูลยืนยัน (เดือนก่อนถึงวันนี้)', carsOf = (r) => qty(MX.gateSum([r], 'cars'), 'คัน'), gz = [...new Set(PD.zero.map((x) => x.gate))];
    if (PD.dup.length && !plain) add(GT, WAIT, 'วันที่ซ้ำ: ' + PD.dup.map((x) => dTh(x.date) + (x.rows.length ? ' มี ' + n(x.rows.length) + ' แถว (' + x.rows.map((r) => 'รถเข้า ' + carsOf(r) + (r.used ? ' ใช้แถวนี้' : '')).join(' / ') + ')' : ' มีมากกว่า 1 แถว') + (x.cars.length || x.helmet.length ? '' : ' ค่าเท่ากันทุกแถว')).join(', ') + ' — ใช้แถวหลังสุด ไม่บวกซ้ำ ช่วงที่รวมวันซึ่งแถวค่าไม่ตรงกันยังไม่สรุปแนวโน้ม', asOf);
    if (gz.length && !plain) add(GT, WAIT, 'ค่า 0 ที่ยังไม่ยืนยันว่าไม่มีรถหรือไม่ได้นับ: ' + gz.map((x) => 'ประตู ' + x + ' ' + PD.zero.filter((z) => z.gate === x).map((z) => z.kind + ' ' + n(z.days.length) + ' วัน').join(' ')).join(', ') + ' — นับเป็น 0 ตามที่บันทึก', asOf);
    const odd = PD.odd.slice(-6); if (odd.length && !plain) add(GT, 'ค่าที่รอตรวจสอบ (ยังไม่ทราบสาเหตุ ยอดรวมไม่ได้ตัดออก)', odd.map((o) => dTh(o.date) + (o.gate ? ' ประตู ' + o.gate : '') + ' บันทึกรถจักรยานยนต์ ' + (o.m == null ? 'ว่าง' : n(o.m) + ' คัน') + ' แต่ผู้ไม่สวมหมวก ' + n(o.h) + ' ราย').join(' · '), asOf);
    add(GT, 'วันนี้ ' + dTh(today), TL.gate, asOf); viewing(GT, 'gate', asOf);
  }
  const c = M.cctv;
  if (c && c.monthly && use.has('cctv')) { src.cctv = 'คำขอดูกล้อง CCTV';      // รอบ 14.5: เวลาอ้างอิง = เวลาอ่านต้นทาง (สด) หรือเวลาทำไฟล์สรุป — ไม่ใช่วันที่คำขอล่าสุด
    const cAt = dTh(LI.topics && LI.topics.cctv ? LI.topics.cctv : c.readAt || c.checkedAt || c.updated), kv = (o) => Object.keys(o || {}).filter((k) => o[k]).map((k) => k + ' ' + n(o[k])).join(', ');
    c.monthly.slice(-12).forEach((r) => add('คำขอดูกล้อง CCTV', mTh(r.month) + part(r.month), n(r.count) + ' คำขอ' + (r.byStatus ? ' (' + kv(r.byStatus) + ')' : '') + (wantCmp(r.month) ? say('คำขอ', CMP.cctv(RM(r.month)), 'คำขอ') : ''), cAt));
    if (TL.cctv) add('คำขอดูกล้อง CCTV', 'วันนี้ ' + dTh(today), TL.cctv, cAt); viewing('คำขอดูกล้อง CCTV', 'cctv', cAt);
    add('คำขอดูกล้อง CCTV', 'ทั้งหมดที่มีข้อมูล', n(c.total) + ' คำขอ' + (c.byStatus ? ' · สถานะ: ' + kv(c.byStatus) : '') + (c.footage ? ' · ผลตรวจภาพ: ' + kv(c.footage) : '') + (c.updated ? ' · คำขอล่าสุด ' + dTh(c.updated) : '')
      + ((c.byUnit && (c.byUnit.MLC || c.byUnit.LA || c.byUnit.PMH)) ? ' · มีคำขอของ MLC/LA/PMH' : ' · ทั้งหมดเป็นพื้นที่ส่วนกลาง (ยังไม่มีคำขอของ MLC, LA, PMH)'), cAt); }
  const aw = X.anywheel;
  if (aw && aw.monthly && use.has('anywheel')) {      // รอบ 14.3: ตัวเลขคิดด้วยโค้ด (รวมทศนิยมก่อนปัด) · แยกเวลาอ่านต้นทางออกจากวันที่ข้อมูลล่าสุด
    src.anywheel = 'จักรยาน Anywheel'; const awAt = dTh(LI.topics && LI.topics.anywheel ? LI.topics.anywheel : aw.readAt || aw.checkedAt || aw.updated), km = (v) => n(Math.round(v || 0));      // awAt = เวลาอ่านต้นทาง (สด) หรือเวลาทำไฟล์สรุป — ไม่ใช่วันที่ข้อมูลล่าสุด
    const awFocus = question != null && picked.length <= 3, awM = aw.monthly.slice(awFocus ? -12 : -3);      // ถามเรื่อง Anywheel โดยตรง → 12 เดือน · คำถามกว้าง → 3 เดือนล่าสุด (คุมความยาว)
    awM.forEach((r) => add('จักรยาน Anywheel', mTh(r.month), n(r.trips) + ' ครั้ง, ' + km(r.km) + ' กม.' + (r.days ? ', ' + r.days + (r.daysInMonth && r.days < r.daysInMonth ? '/' + r.daysInMonth : '') + ' วัน (เฉลี่ย ' + n(Math.round(r.trips / r.days)) + '/วันที่มีข้อมูล)' : '') + (r.minutes == null ? '' : ', ' + n(Math.round(r.minutes)) + ' นาที'), awAt));
    [...new Set((awFocus ? aw.monthly : awM).map((r) => r.month.slice(0, 4)))].forEach((y) => { const rr = aw.monthly.filter((r) => r.month.slice(0, 4) === y); add('จักรยาน Anywheel', 'ปีปฏิทิน พ.ศ. ' + (+y + 543) + ' (เฉพาะ ' + mTh(rr[0].month) + ' – ' + mTh(rr[rr.length - 1].month) + ')', 'รวม ' + n(sum(rr, (r) => r.trips)) + ' ครั้ง, ระยะทาง ' + km(sum(rr, (r) => r.km)) + ' กม.', awAt); });
    add('จักรยาน Anywheel', 'วันที่ข้อมูลล่าสุดในต้นทาง', aw.lastDate ? dTh(aw.lastDate) + ' · เดือนที่ไม่มีแถว = ยังไม่มีข้อมูล · เดือนที่ไม่ระบุนาที = ต้นทางไม่มีข้อมูลเวลาใช้งาน' : 'เดือน ' + mTh(aw.lastMonth || aw.monthly[aw.monthly.length - 1].month), awAt); }
  const tr = X.tram;
  if (tr && tr.monthly && use.has('tram')) { src.tram = 'รถรางบริการพิเศษ'; tr.monthly.forEach((r) => add('รถรางบริการพิเศษ', mTh(r.month), n(r.jobs) + ' งาน, ' + n(r.rounds) + ' รอบ, ' + n(r.km) + ' กม., รถที่ให้บริการ ' + n(r.trams) + ' คัน-ครั้ง, ' + n(r.minutes) + ' นาที — ไม่มีข้อมูลจำนวนผู้โดยสาร', dTh(tr.updated))); }
  const sat = M.guardSatisfaction;
  if (sat && sat.central && use.has('guard')) { src.guard = 'แบบประเมินความพึงพอใจ รปภ.'; sat.central.monthly.forEach((r) => add('ความพึงพอใจ รปภ.ส่วนกลาง', mTh(r.month), 'คะแนนรวม ' + n(r.overall) + ' จาก 5 · ผู้ตอบ ' + n(r.responses) + ' คน', dTh(sat.central.updated)));
    sat.unit.monthly.forEach((r) => add('ความพึงพอใจ รปภ.ส่วนงาน', mTh(r.month), 'คะแนนรวม ' + n(r.overall) + ' จาก 5 · ผู้ตอบ ' + n(r.respondents) + ' คน', dTh(sat.unit.updated))); }
  const vr = M.vehicleRegistration;
  if (vr && vr.rows && use.has('vehicle')) { src.vehicle = 'ทะเบียนยานพาหนะ'; const SM = 'นักศึกษา – รถจักรยานยนต์', sm = vr.studentMoto, ks = Object.keys(vr.rows), have = ks.filter((k) => vr.rows[k] != null);
    const snapKs = ks.filter((k) => k !== SM || !sm);
    add('ทะเบียนยานพาหนะ (ไฟล์สรุป ไม่ใช่ผลอ่านต้นทาง)', 'ยอดจากแถวสุดท้ายของ Sheet (1 แถว = 1 รายการ ยังไม่ตัดรายการซ้ำ/ยกเลิก)', snapKs.map((k) => k + ' ' + (vr.rows[k] == null ? 'ไม่มีข้อมูลยืนยัน' + (k === SM && vr.studentMotoErr ? ' — อ่านต้นทางไม่สำเร็จ: ' + why(vr.studentMotoErr) : '') : n(vr.rows[k]) + ' รายการ')).join(', '), dTh(vr.updated));
    if (sm) { add('ทะเบียนยานพาหนะ ' + SM + ' (อ่านจากต้นทาง)', dTh(sm.range.from) + ' – ' + dTh(sm.range.to), 'รายการลงทะเบียน ' + n(sm.registrations) + ' รายการ (1 RefCode = 1 รายการ · RefCode ซ้ำ ' + n(sm.duplicateRefs) + ' แถวนับครั้งเดียว · แถวไม่มี RefCode ' + n(sm.rowsWithoutRef) + ' แถวไม่นับ) · จำนวนรถตามที่กรอก ' + n(sm.vehiclesDeclared) + ' คัน (ไม่กรอก ' + n(sm.rowsNoCount) + ' รายการ) · ช่องทะเบียนรถที่กรอก ' + n(sm.platesFilled) + ' ช่อง (จำนวนรถไม่ตรงกับช่องทะเบียน ' + n(sm.rowsCountMismatch) + ' รายการ)', dTh(sm.checkedAt));
      add('ทะเบียนยานพาหนะ ' + SM + ' (อ่านจากต้นทาง)', 'แยกตามหมวด (หน่วย: รายการลงทะเบียน)', 'วิทยาเขต: ' + topObj(sm.byCampus, 8, 'รายการ') + ' · ประเภทเครื่องยนต์: ' + topObj(sm.byEngine, 8, 'รายการ') + ' · คณะ/ส่วนงาน (อันดับแรก): ' + topObj(sm.byFaculty, 6, 'รายการ'), dTh(sm.checkedAt)); }
    const tot = have.reduce((a, k) => a + vr.rows[k], 0);
    add('ทะเบียนยานพาหนะ', 'ยอดรวม (ตัวเลขเดียวกับหน้าเว็บ)', 'รวม ' + n(tot) + ' รายการ จาก ' + have.length + ' ประเภทที่มีข้อมูล (' + have.join(', ') + ')' + (have.length < ks.length ? ' — ไม่รวม ' + ks.filter((k) => vr.rows[k] == null).join(', ') + ' เพราะไม่มีข้อมูลยืนยัน' : '') + (sm ? ' · หมายเหตุ: ยอดรวมนี้อ่านจากต้นทางเฉพาะ ' + SM + ' (นับตาม RefCode) ส่วนประเภทอื่นเป็นยอดจากไฟล์สรุป ณ ' + dTh(vr.updated) + ' นับตามแถว จึงเป็นการรวมตัวเลขต่างเวลา/ต่างนิยาม ห้ามบอกว่ายอดรวมนี้เป็นข้อมูล ณ เวลาเดียวกัน' : ''), sm ? dTh(sm.checkedAt) + ' (อ่านต้นทาง) / ' + dTh(vr.updated) + ' (ไฟล์สรุป)' : dTh(vr.updated)); }
  const oc = X.opsCheck;
  if (oc && use.has('ops')) { src.ops = 'ข้อมูลงานจราจรออนไลน์'; add('ทะเบียนของงานจราจร', 'ยอดล่าสุด', 'ลานจอดรถ ' + n(oc.parkingLots) + ' ลาน, ยานพาหนะของงาน ' + n(oc.vehicles.total) + ' คัน, อุปกรณ์ดับเพลิง ' + n(oc.fireEquipment.total) + ' ชิ้น (ไม่รวม AED)', dTh(oc.checkedAt)); }
  const rt = X.ruenthaiSurvey;
  if (rt && rt.total != null && use.has('ruenthai')) { src.ruenthai = 'แบบสำรวจลานจอดรถเรือนไทย'; const R = rt.live;
    if (R) { add('ลานจอดรถเรือนไทย (อ่านจากต้นทาง)', dTh(R.range.from) + ' – ' + dTh(R.range.to), 'แบบสำรวจที่ส่ง ' + n(R.surveys) + ' ฉบับ (1 Ref_Code = 1 ฉบับ · Ref_Code ซ้ำ ' + n(R.duplicateRefs) + ' แถวนับครั้งเดียว) · จำนวนรถตามที่กรอก (Car_Count) รวม ' + n(R.carsDeclared) + ' คัน — เป็นคนละหน่วยกับจำนวนแบบสำรวจ · ช่องประเภทรถที่กรอก ' + n(R.carTypesFilled) + ' ช่อง, ช่องทะเบียนที่กรอก ' + n(R.platesFilled) + ' ช่อง (Car_Count ไม่ตรงกับช่องที่กรอก ' + n(R.rowsCarMismatch) + ' ฉบับ) · ไม่มีจำนวนผู้มีสิทธิ์ตอบ จึงคิดอัตราตอบกลับไม่ได้ และไม่ใช่ยอดอนุมัติ', dTh(R.checkedAt));
      add('ลานจอดรถเรือนไทย (อ่านจากต้นทาง)', 'แยกตามหมวด (หน่วย: แบบสำรวจ ยกเว้นประเภทรถเป็นช่องที่กรอก)', 'กลุ่ม: ' + topObj(R.byGroup, 8, 'ฉบับ') + ' · ประเภทผู้ใช้: ' + topObj(R.bySubType, 8, 'ฉบับ') + ' · ประเภทรถ (นับช่องประเภทรถที่กรอก): ' + topObj(R.byCarType, 8, 'ช่อง') + ' · สถานะกล้อง LPR (บันทึกต่อแบบสำรวจ จึงนับเป็นฉบับ ไม่ใช่คัน): ' + topObj(R.byLpr, 8, 'ฉบับ') + ' · คณะ/ส่วนงาน (อันดับแรก): ' + topObj(R.byFaculty, 6, 'ฉบับ'), dTh(R.checkedAt)); }
    else add('ลานจอดรถเรือนไทย (ไฟล์สรุป ไม่ใช่ผลอ่านต้นทาง' + (rt.liveErr ? ' — อ่านต้นทางไม่สำเร็จ: ' + why(rt.liveErr) : '') + ')', dTh(rt.from) + ' – ' + dTh(rt.to), 'แบบสำรวจที่ส่งเข้ามา ' + n(rt.total) + ' ฉบับ — ไม่ใช่จำนวนรถและไม่ใช่ยอดอนุมัติ · ไฟล์สรุปไม่มีจำนวนรถหรือการแยกกลุ่ม', dTh(rt.checkedAt)); }
  // รอบ 14·P2: หัวข้อที่มีเฉพาะไฟล์สรุปรายเดือน — ถ้าไม่มีเดือนปัจจุบัน บอกชัดว่ายังไม่มี (กันโมเดลเดา/ใช้เดือนอื่นแทน)
  [['cctv', c && c.monthly, 'คำขอดูกล้อง CCTV', c && (LI.topics && LI.topics.cctv || c.readAt || c.checkedAt || c.updated), c && c.readAt && !c.snapshot], ['anywheel', aw && aw.monthly, 'จักรยาน Anywheel', aw && (LI.topics && LI.topics.anywheel || aw.readAt || aw.checkedAt), aw && !aw.snapshot], ['tram', tr && tr.monthly, 'รถรางบริการพิเศษ', tr && tr.updated]].forEach((x) => {
    if (!use.has(x[0]) || !x[1] || !x[1].length || x[1].some((r) => r.month === curM)) return;
    add(x[2], 'เดือนนี้ ' + mTh(curM), 'ยังไม่มีข้อมูลของเดือนนี้' + (x[4] ? 'ในต้นทาง' : 'ในไฟล์สรุป') + ' — เดือนล่าสุดที่มีคือ ' + mTh(x[1][x[1].length - 1].month), dTh(x[3])); });
  // รอบ 15.8: ช่วงที่คำถามระบุเอง — ยอดของช่วงนั้นคำนวณไว้ให้ครบ (เดือนเดียวมีบรรทัดของเดือนอยู่แล้ว ไม่ใส่ซ้ำ)
  const asked = question == null ? [] : rangesOfQuestion(question, nowMs).filter((r) => r.from <= today && !(r.from.slice(0, 7) === r.to.slice(0, 7) && r.from.slice(8) === '01' && (r.to === lastDay(r.to.slice(0, 7)) || r.to === today)) && !(r.from === today && r.to === today)).slice(0, 3), AN = { incidents: 'เหตุการณ์และอุบัติเหตุ', lostfound: 'Lost & Found', gate: 'รถเข้ามหาวิทยาลัยและหมวกนิรภัย', cctv: 'คำขอดูกล้อง CCTV', anywheel: 'จักรยาน Anywheel' };
  asked.forEach((r) => { const o = askedLines(stats, extra, LI, today, r); Object.keys(AN).forEach((k) => { if (o[k] && use.has(k)) add(AN[k], 'ช่วงที่ถาม ' + r.label, o[k], ''); }); });
  if (asked.length) L.push('ถ้าข้อเท็จจริงมีบรรทัด “ช่วงที่ถาม” ให้ใช้ตัวเลขจากบรรทัดนั้นตอบช่วงดังกล่าว และเขียนช่วงวันที่ตามที่ระบุ');
  const others = Object.keys(TOPICS).filter((k) => !use.has(k));
  if (others.length) L.push('หัวข้ออื่นที่ระบบมีข้อมูล (ไม่ได้แนบมาในรอบนี้ — ถ้าผู้ใช้ถามถึง ให้บอกว่าถามเรื่องนั้นโดยตรงได้): ' + others.map((k) => ({ incidents: 'เหตุการณ์/อุบัติเหตุ', lostfound: 'Lost & Found', gate: 'รถเข้าและหมวกนิรภัย', cctv: 'คำขอดูกล้อง CCTV', anywheel: 'จักรยาน Anywheel', tram: 'รถราง', guard: 'ความพึงพอใจ รปภ.', vehicle: 'ทะเบียนยานพาหนะ', ops: 'ลานจอด/ยานพาหนะของงาน/อุปกรณ์ดับเพลิง', ruenthai: 'ลานจอดเรือนไทย' })[k]).join(', '));
  L.push('เมนูในเว็บนี้ที่แนะนำได้ (เขียนเป็น #รหัส เช่น #traffic หน้าเว็บจะทำเป็นลิงก์ให้): ' + NAV_HINTS.map((h) => h[0] + ' #' + h[1]).join(' · '));
  const trend = use.has('gate') && g && g.daily && g.monthly ? gateTrends(CMP, RM, g, RV) : null;      // แนวโน้มรถเข้า/หมวกที่หน้าหลักสรุปได้จริง ใช้ตรวจคำตอบของโมเดล
  return { text: L.join('\n'), trend, gateNote: trend ? gateNote(CMP, RM, g, question || '', { plain, prev: prevMonth(curM), m: span === 1 ? from : '', R: RV, label: rLabel, day: ctx && ctx.period === 'today', today: TL.gate, todayTh: dTh(today), view: DL.gate, viewTh: DR && DR.label }) : '', sources: Object.keys(src).map((k) => src[k]), topics: Object.keys(src), live: Object.keys(src).filter((k) => LI.topics && LI.topics[k]), snapshot: Object.keys(src).filter((k) => !(LI.topics && LI.topics[k])).map((k) => src[k]).concat(src.vehicle && LI.topics && LI.topics.vehicle ? ['ทะเบียนยานพาหนะ (บุคลากร และนักศึกษา–รถยนต์)'] : []), asOf: asOfSeen.length ? asOfSeen.slice(0, 4).join(' · ') : dTh(String((X.generatedAt || (stats && stats.generatedAt) || '')).slice(0, 16).replace('T', ' ')) };
}

// รอบ 15.2: กันคำตอบที่ขัดกับหน้าหลัก — คำตอบบอกว่ารถเข้า/ผู้ไม่สวมหมวกเพิ่มหรือลดได้ เฉพาะผลที่กติกาเดียวกันสรุปได้ และต้องตรงขอบเขตประตูกับทิศทาง
function gateTrends(CMP, RM, g, RV) {
  const out = [], put = (kind, gates, c) => { if (c && c.state !== 'none' && c.diff) out.push({ kind, gates, dir: Math.sign(c.diff) }); };
  for (const kind of ['cars', 'helmet']) { for (const R of g.monthly.map((r) => RM(r.month)).concat(RV || [])) { const c = CMP.gate(R, kind); put(kind, null, c); if (c && c.sub) put(kind, c.sub.gates, c.sub.cmp); }
    for (const x of g.gates || []) put(kind, [x], CMP.gate(RM(g.daily[g.daily.length - 1].date.slice(0, 7)), kind, x)); }
  return out;
}
function gateNote(CMP, RM, g, q, V) {      // คำตอบสำรองจากโค้ด: ยอดสะสม ค่าเฉลี่ย และผลเทียบของช่วงที่ถาม
  // ช่วง: เดือนที่ระบุชื่อ → “เดือนก่อน” ที่ไม่ได้ใช้เป็นตัวเทียบ → “เดือนนี้” → ช่วงที่กำลังดู → เดือนล่าสุดที่มีข้อมูล
  const has = g.monthly.map((r) => r.month), s = q.replace(/\s+/g, ''), nm = has.filter((x) => [TH, THF].some((L) => s.includes(L[+x.slice(5, 7) - 1]))).pop(), pv = /(?<!เทียบ|กับ|กว่า|จาก)เดือน(?:ก่อน|ที่แล้ว|ที่ผ่านมา)/.test(s) ? V.prev : '', cur = /เดือนนี้/.test(s);
  const noCmp = '\n• ช่วงนี้ไม่มีผลเปรียบเทียบ'; if (V.today && !nm && !pv && !cur && (V.day || /วันนี้/.test(s))) return '• วันนี้ ' + V.todayTh + ': ' + V.today + (V.plain ? noCmp : '\n• ยอดของวันเดียวยังไม่ใช้สรุปแนวโน้ม') + '\nดูรายประตูได้ที่ #gate';
  if (V.view && !nm && !pv && !cur) return '• ' + V.viewTh + ': ' + V.view + (V.plain ? noCmp : '\n• ยอดของช่วงที่เปิดดูนี้ยังไม่ใช้สรุปแนวโน้ม') + '\nดูรายประตูได้ที่ #gate';
  const pick = [nm, pv, cur ? '' : V.m].filter((x) => x && has.includes(x))[0], many = !pick && !cur && V.R, m = pick || g.daily[g.daily.length - 1].date.slice(0, 7), R = many || RM(m), nmR = many ? V.label : mTh(m);
  const rows = g.daily.filter((r) => r.date >= R.from && r.date <= R.to), only = /หมวก/.test(q) === /รถเข้า|รถยนต์|จักรยานยนต์|จยย/.test(q) ? '' : /หมวก/.test(q) ? 'helmet' : 'cars', out = [];
  const names = [...new Set(gatesIn(q.replace(/ประตู\s*ที่\s*/g, 'ประตู ')))], by = MX.hasGates(rows), asked = by ? names.filter((x) => g.gates.includes(x)) : [];      // ถามถึงประตูใด ตอบของประตูนั้น
  for (const [k, nm, u] of [['cars', 'รถเข้า', 'คัน'], ['helmet', 'ผู้ไม่สวมหมวก', 'ราย']]) { if (only && only !== k) continue;
    const line = (who, L, c) => { const S = MX.gateSum(L, k); out.push('• ' + nm + who + ' ' + nmR + (S.days ? ' รวม ' + (who && k === 'cars' ? carQ(L, ' ') : n(S.total) + ' ' + u) + ' เฉลี่ย ' + avgQ(S, u) + ' จาก ' + n(S.days) + ' วันที่มีข้อมูล' : V.plain ? ' ไม่มีข้อมูลที่บันทึก' : ' ไม่มีข้อมูลที่บันทึก (ช่องว่างในต้นทาง ไม่ใช่ 0)') + (V.plain ? (c && c.state !== 'none' ? ' — ' + sentence('', c, u + '/วัน', true).trim() : ' — ช่วงนี้ไม่มีผลเปรียบเทียบ') : c && c.code !== 'nodata' ? ' — ' + MX.cmpSentence('', c, u + '/วัน').trim() : '')); };
    if (!by || !names.length) line('', rows, CMP.gate(R, k)); else asked.forEach((x) => line(' ประตู ' + x, MX.gateOnly(rows, g.gates, x), CMP.gate(R, k, x))); }
  if (names.length && !by) out.push('• ผลที่มีตอนนี้ไม่แยกรายประตู');
  if (by) names.filter((x) => !g.gates.includes(x)).forEach((x) => out.push('• ประตู ' + x + ' ไม่มีช่องบันทึกในต้นทาง จึงไม่มีข้อมูล (ไม่ใช่ 0)'));
  return out.join('\n') + '\nดูรายประตูได้ที่ #gate';
}
const THAN = '\\s*(?:ใน|ของ)?\\s*(?:เดือน|ช่วง|ปี|' + TH.map((m) => m.replace(/\./g, '\\.')).join('|') + '|' + THF.join('|') + ')', UP_RX = new RegExp('เพิ่มขึ้น|สูงขึ้น|มากขึ้น|(?:มาก|สูง)กว่า' + THAN), DOWN_RX = new RegExp('ลดลง|ต่ำลง|น้อยลง|(?:น้อย|ต่ำ)กว่า' + THAN), HEDGE_RX = /ไม่มีผลเปรียบเทียบ|ยังไม่สรุป|ยังสรุป[^\n]{0,24}ไม่ได้|สรุปไม่ได้|เทียบ[^\n]{0,16}ไม่ได้|ยังไม่พอให้สรุป/;
const gatesIn = (s) => [...s.matchAll(/ประตู\s*((?:\d+(?:\s*(?:,|และ|กับ|\/)\s*(?:ประตู\s*)?(?=\d))?)+)/g)].flatMap((m) => m[1].match(/\d+/g));
export function trendOk(reply, facts, shownTopics) {      // แยกทีละประโยค (“ธ.ค. 2569” ไม่ใช่จุดจบประโยค ชื่อประตูจึงอยู่กับทิศทางของมัน)
  if (!facts || !facts.trend || !shownTopics.includes('gate')) return true;
  return String(reply).split(/[\n•|]|(?<=[!?]|(?<!\.[ก-ฮ])\.)\s|\s·\s/).every((s) => { const up = UP_RX.test(s), down = DOWN_RX.test(s); if (!(up || down) || HEDGE_RX.test(s) || !/รถเข้า|รถยนต์|จักรยานยนต์|จยย|คัน|หมวก|ประตู/.test(s)) return true;
    const kind = /หมวก|ราย/.test(s) ? 'helmet' : 'cars', G = [...new Set(gatesIn(s))].sort(), dir = up && down ? 0 : up ? 1 : -1, has = (list) => facts.trend.some((t) => t.kind === kind && t.dir === dir && String(t.gates || '') === String(list || ''));
    return has(G) || (G.length > 1 && G.every((x) => has([x]))); });
}
// ทิศทางต้องตรงกับข้อเท็จจริง: “เพิ่มขึ้น N” ใช้ได้เมื่อข้อเท็จจริงเขียนว่าเพิ่มขึ้น N (จำนวนหรือร้อยละ) ไม่ใช่ลดลง N
export function directionOk(reply, factsText) {
  const pairs = (t) => { const o = { 'เพิ่มขึ้น': new Set(), 'ลดลง': new Set() }; for (const m of String(t).matchAll(/(เพิ่มขึ้น|ลดลง)([^\n·|]{0,40})/g)) for (const x of m[2].match(/\d[\d,]*(?:\.\d+)?/g) || []) o[m[1]].add(x.replace(/,/g, '')); return o; }, R = pairs(reply), F = pairs(factsText);
  return [['เพิ่มขึ้น', 'ลดลง'], ['ลดลง', 'เพิ่มขึ้น']].every(([a, b]) => [...R[a]].every((x) => F[a].has(x) || !F[b].has(x)));
}

// ตัวเลขในคำตอบต้องมาจากข้อเท็จจริง คำถาม/บทสนทนาก่อนหน้า หรือเป็นส่วนของวันที่/เวลา/ปี — นอกนั้นถือว่าโมเดลคิดเลขเอง/เดา แล้วไม่ส่งคำตอบนั้นออกไป
// ผ่อนจากรุ่นก่อน: วันที่ (“5 พ.ย.”, “วันที่ 5”), เวลา (“14:30 น.”), ปี พ.ศ./ค.ศ. ช่วงปีปัจจุบัน และร้อยละที่ปัดเป็นจำนวนเต็มจากค่าที่คำนวณไว้แล้ว
const MONTH_RX = '(?:' + TH.map((m) => m.replace(/\./g, '\\.')).join('|') + '|' + THF.join('|') + ')';
export function numbersOk(reply, factsText, question) {
  const norm = (s) => (String(s).match(/\d[\d,]*(?:\.\d+)?/g) || []).map((x) => x.replace(/,/g, '').replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''));
  const allowed = new Set(norm(factsText).concat(norm(question)));
  const near = norm(factsText).filter((x) => x.indexOf('.') > 0).map((x) => String(Math.round(+x)));             // ร้อยละ/ค่าเฉลี่ยที่ปัดเป็นจำนวนเต็ม
  near.forEach((x) => allowed.add(x));
  let body = String(reply).replace(/^\s*\d{1,2}[.)]\s/gm, '')                                                     // เลขลำดับหัวข้อ
    .replace(new RegExp('(?:วันที่\\s*)?\\b\\d{1,2}\\s*(?:-|–|ถึง)?\\s*(?:\\d{1,2}\\s*)?' + MONTH_RX, 'g'), ' ')       // วันที่ + ชื่อเดือน
    .replace(/วันที่\s*\d{1,2}\b/g, ' ').replace(/\b\d{1,2}[:.]\d{2}\s*น\./g, ' ').replace(/\b\d{1,2}[:.]\d{2}(?::\d{2})?\b/g, ' ')
    .replace(/\b(?:256\d|257\d|201[7-9]|202\d|203[0-2])\b/g, ' ')                                                                 // ปี พ.ศ./ค.ศ.
    .replace(/#[a-z0-9-]+/g, ' ');                                                                                 // ลิงก์เมนูภายใน
  return norm(body).every((x) => allowed.has(x));
}

// ================= รอบ 14 · P2: ผู้ช่วย AI เลือกข้อมูลก่อนเรียกโมเดล · หลักฐาน/ความสด · ปุ่มดูต่อ · สรุปช่วงที่กำลังดู =================
// หัวข้อ → ส่วนของสถิติสดที่ต้องอ่าน (ส่วนอื่นใช้ไฟล์สรุปที่แนบกับเว็บ ไม่ต้องอ่านต้นทาง) · ผู้ใช้/โมเดลเลือก SQL/URL/Sheet เองไม่ได้
export const TOPIC_PARTS = { cctv: ['cctv'], incidents: ['incidents'], lostfound: ['lostfound', 'lostfoundYear'], gate: ['gate'], vehicle: ['studentMoto'], ruenthai: ['ruenthai'], anywheel: ['anywheel'] };
export function partsFor(topics) { const s = new Set(); topics.forEach((t) => (TOPIC_PARTS[t] || []).forEach((p) => s.add(p))); return [...s]; }
export function topicsForChat(q, recentUser) { const t = topicsOf(String(q || '') + ' ' + String(recentUser || '')); return t.length ? t : CORE.slice(); }
// คำทักทาย/ขอบคุณ/ถามเมนู ที่ไม่มีหัวข้อและไม่มีตัวเลข → ตอบจากโค้ด ไม่อ่านแหล่ง ไม่เรียกโมเดล
const GREET_RX = /^(?:สวัสดี|หวัดดี|ดีครับ|ดีค่ะ|ดีจ้า|ดีคับ|hello|hi\b|hey\b|ขอบคุณ|ขอบใจ|thank|thx|โอเค|ok\b|ได้เลย|เยี่ยม)/i;
const HELP_RX = /(?:ทำอะไรได้|ช่วยอะไรได้|ถามอะไรได้|มีอะไรให้ถาม|มีเมนูอะไร|ใช้งานยังไง|ใช้ยังไง|วิธีใช้|เริ่มยังไง|help)/i;
export function cannedKind(q) {
  const t = String(q || '').trim(); if (!t || t.length > 80 || /\d/.test(t) || topicsOf(t).length) return '';
  return HELP_RX.test(t) ? 'help' : GREET_RX.test(t) ? (/ขอบ|thank|thx/i.test(t) ? 'thanks' : 'greet') : '';
}
export function cannedReply(kind) {
  const what = 'ถามสถิติได้ เช่น เหตุการณ์/อุบัติเหตุ, Lost & Found, รถเข้าและผู้ไม่สวมหมวกนิรภัย, ทะเบียนยานพาหนะ, ลานจอดเรือนไทย, คำขอดูกล้อง, รถรางและ Anywheel — ระบุเดือนได้ เช่น “อุบัติเหตุเดือนตุลาคมเทียบกันยายน” หรือกด “สรุปช่วงที่กำลังดู”';
  if (kind === 'thanks') return 'ยินดีครับ ถ้าต้องการดูต่อ ถามหัวข้อใหม่หรือกดปุ่มด้านล่างได้เลย';
  if (kind === 'help') return 'ผมช่วยสรุปตัวเลขจากระบบงานจราจรและความปลอดภัย และพาไปหน้ารายละเอียดได้ครับ · ' + what;
  return 'สวัสดีครับ ' + what;
}
// ปุ่ม “ดูต่อ” (หน้าเว็บสร้างลิงก์เองจากรายการนี้ — รับเฉพาะรหัสหน้าในรายการ และช่วงวันที่ YYYY-MM-DD เท่านั้น)
export const ACTION_ROUTES = { incidents: [['traffic', 'ดูรายการเหตุการณ์'], ['accident-map', 'แผนที่จุดเกิดเหตุ']], lostfound: [['lostfound', 'ดู Lost & Found']], gate: [['gate', 'ดูรถเข้าและหมวกนิรภัย']], cctv: [['cctv', 'ดูคำขอกล้องวงจรปิด']],
  anywheel: [['tram', 'ดูรถรางและ Anywheel']], tram: [['tram', 'ดูรถรางและ Anywheel']], guard: [['report-guard', 'ดูผลประเมิน รปภ.']], vehicle: [['vehicle', 'ดูทะเบียนยานพาหนะ']], ops: [['safety', 'ดูอุปกรณ์ดับเพลิง'], ['vehicle-fleet', 'ดูยานพาหนะของงาน']], ruenthai: [['parking', 'ดูข้อมูลการจอดรถ']] };
const lastDay = (m) => { const y = +m.slice(0, 4), k = +m.slice(5, 7); return m + '-' + String(new Date(Date.UTC(y, k, 0)).getUTCDate()).padStart(2, '0'); };
// เดือนที่คำถามระบุ (เดือนนี้/เดือนก่อน/ชื่อเดือน [+ปี]) — ใช้ทำปุ่มกรองช่วง ไม่ใช้คำนวณตัวเลข
export function monthOfQuestion(q, nowMs) {
  const t = String(q || ''), today = new Date((nowMs || Date.now()) + 7 * 3600000).toISOString().slice(0, 10), curM = today.slice(0, 7);
  if (/เดือนนี้/.test(t)) return curM; if (/เดือน(?:ก่อน|ที่แล้ว)/.test(t)) return prevMonth(curM);
  for (let i = 0; i < 12; i++) { const rx = new RegExp('(?:' + THF[i] + '|' + TH[i].replace(/\./g, '\\.') + ')\\s*(\\d{4})?'); const m = rx.exec(t);
    if (m) { let y = m[1] ? +m[1] : +curM.slice(0, 4); if (y > 2400) y -= 543; const mm = y + '-' + String(i + 1).padStart(2, '0'); return mm > curM && !m[1] ? (y - 1) + '-' + String(i + 1).padStart(2, '0') : mm; } }
  return '';
}
// รอบ 15.3: ทุกหน้าที่รองรับช่วงได้ลิงก์พร้อมช่วงเดียวกับคำตอบ · กำลังดู “วันนี้” = ลิงก์ของวันนี้ ไม่ใช่ทั้งเดือน · ปีนี้ = เทียบปีก่อนเหมือนหน้าหลัก
const RANGE_ROUTES = ['traffic', 'gate', 'lostfound', 'cctv'];
// รอบ 15.8: ช่วงทั้งหมดที่คำถามระบุ เรียงตามที่เขียน → [{ from, to, label }] · ใช้ทำปุ่ม “ดูต่อ” และบรรทัด “ช่วงที่ถาม”
//   วันนี้ เมื่อวาน · 22 ธ.ค. · 1–20 ธ.ค. · 28 พ.ย. ถึง 5 ธ.ค. · ธ.ค. · ม.ค.–ธ.ค. 2569 · ปีนี้ ปีก่อน ทั้งปี 2569 · 7 วันล่าสุด · 3 เดือนล่าสุด
//   ช่วงที่ตามหลัง “เทียบ/กว่า” เป็นตัวอ้างอิงของการเทียบ ไม่ใช่ช่วงที่ขอดู · เดือนที่ไม่ระบุปีและยังมาไม่ถึง = ปีก่อน
export function rangesOfQuestion(q, nowMs) {
  const today = new Date((nowMs || Date.now()) + 7 * 3600000).toISOString().slice(0, 10), curM = today.slice(0, 7), curY = +today.slice(0, 4), out = [];
  const MN = '(?:' + THF.concat(TH.map((m) => m.replace(/\./g, '\\.').replace(/\\\.$/, '\\.?'))).join('|') + ')', Y = '(?:\\s*(?:พ\\.ศ\\.\\s*)?((?:25|20)\\d{2}(?!\\d)|[67]\\d(?!\\d|\\s*(?:ราย|ครั้ง|คัน|เหตุ|คำขอ|ฉบับ|คน|วัน|ชิ้น))))?', TO = '\\s*(?:-|–|—|ถึง|จนถึง)\\s*(?:เดือน|วันที่)?\\s*', D = '(?<!\\d)(\\d{1,2})';
  const mi = (t) => { const x = t.replace(/\.$/, ''); return THF.findIndex((m, i) => m === t || TH[i].replace(/\.$/, '') === x); }, yr = (v) => (v ? (+v < 100 ? +v + 1957 : +v > 2400 ? +v - 543 : +v) : 0), p2 = (x) => String(x).padStart(2, '0');
  const ym = (t, y) => { const k = mi(t) + 1; let yy = yr(y) || curY; const m = yy + '-' + p2(k); return !y && m > curM ? (yy - 1) + '-' + p2(k) : m; }, dOk = (m, d) => +d >= 1 && +d <= +lastDay(m).slice(8);
  let t = String(q || '').replace(/[\u200b\u00a0]/g, ' ').replace(/ํา/g, 'ำ');
  const put = (at, from, to, ref) => { if (from && to && from <= to) out.push({ at, from, to, ref }); }, cut = (rx, f) => { t = t.replace(rx, (...a) => { const s0 = a[0], at = a[a.length - 2], pre = t0.slice(Math.max(0, at - 14), at), ref = /(?:เทียบ(?:กับ)?|กว่า|เปรียบเทียบกับ)\s*(?:เดือน|ปี|ช่วง|วันที่)?\s*$/.test(pre); f(a, at, ref); return ' '.repeat(s0.length); }); };
  const t0 = t, MC = '(' + MN.slice(3);
  cut(new RegExp(D + '\\s*' + MC + Y + TO + D + '\\s*' + MC + Y, 'g'), (a, at, r) => { const m2 = ym(a[5], a[6]), m1 = ym(a[2], a[3] || a[6]); let x = m1; if (!a[3] && x > m2) x = (+x.slice(0, 4) - 1) + x.slice(4); if (dOk(x, a[1]) && dOk(m2, a[4])) put(at, x + '-' + p2(a[1]), m2 + '-' + p2(a[4]), r); });
  cut(new RegExp(D + TO + D + '\\s*' + MC + Y, 'g'), (a, at, r) => { const m = ym(a[3], a[4]); if (dOk(m, a[1]) && dOk(m, a[2])) put(at, m + '-' + p2(a[1]), m + '-' + p2(a[2]), r); });
  cut(new RegExp(D + '\\s*' + MC + Y, 'g'), (a, at, r) => { const m = ym(a[2], a[3]); if (dOk(m, a[1])) put(at, m + '-' + p2(a[1]), m + '-' + p2(a[1]), r); });
  cut(new RegExp(MC + Y + TO + MC + Y, 'g'), (a, at, r) => { const m2 = ym(a[3], a[4]), y1 = a[2] || a[4]; let m1 = ym(a[1], y1); if (!a[2] && !a[4]) m1 = m2.slice(0, 4) + '-' + p2(mi(a[1]) + 1); if (!a[2] && m1 > m2) m1 = (+m1.slice(0, 4) - 1) + m1.slice(4); put(at, m1 + '-01', lastDay(m2), r); });
  cut(new RegExp(MC + Y, 'g'), (a, at, r) => { const m = ym(a[1], a[2]); put(at, m + '-01', lastDay(m), r); });
  cut(/(\d{1,3})\s*วัน(?:ล่าสุด|ที่ผ่านมา|ย้อนหลัง|หลังสุด)/g, (a, at, r) => { const k = Math.min(366, +a[1]); if (k) put(at, addDay(today, 1 - k), today, r); });
  cut(/(\d{1,2})\s*เดือน(?:ล่าสุด|ที่ผ่านมา|ย้อนหลัง|หลังสุด)/g, (a, at, r) => { let m = curM; for (let i = 1; i < Math.min(36, +a[1]); i++) m = prevMonth(m); if (+a[1]) put(at, m + '-01', lastDay(curM), r); });
  cut(/เมื่อวาน(?:นี้)?/g, (a, at, r) => { const d = addDay(today, -1); put(at, d, d, r); }); cut(/วันนี้/g, (a, at, r) => put(at, today, today, r));
  cut(/เดือนนี้/g, (a, at, r) => put(at, curM + '-01', lastDay(curM), r)); cut(/เดือน(?:ก่อน|ที่แล้ว|ที่ผ่านมา)/g, (a, at, r) => { const m = prevMonth(curM); put(at, m + '-01', lastDay(m), r); });
  cut(/ปีนี้/g, (a, at, r) => put(at, curY + '-01-01', curY + '-12-31', r)); cut(/ปี(?:ก่อน|ที่แล้ว|ที่ผ่านมา)/g, (a, at, r) => put(at, (curY - 1) + '-01-01', (curY - 1) + '-12-31', r));
  cut(/(ปีการศึกษา)?(?:ปี|พ\.ศ\.)\s*(?:ปฏิทิน)?\s*(?:พ\.ศ\.)?\s*((?:25|20)\d{2})(?!\d)/g, (a, at, r) => { const y = yr(a[2]); if (!a[1] && !/ปีการศึกษา/.test(t0.slice(Math.max(0, at - 2), at + 14))) put(at, y + '-01-01', y + '-12-31', r); });
  out.sort((x, y) => x.at - y.at); const main = out.filter((r) => !r.ref), L = main.length ? main : out, seen = {};
  return L.filter((r) => { const k = r.from + r.to; if (seen[k]) return false; seen[k] = 1; return true; }).map((r) => {      // ปลายช่วงที่ยังมาไม่ถึง = ถึงวันนี้
    const to = r.to > today && r.from <= today ? today : r.to, w = r.from.slice(8) === '01' && r.to === lastDay(r.to.slice(0, 7)), a = r.from.slice(0, 7), b = r.to.slice(0, 7), one = r.from === r.to;
    return { from: r.from, to, whole: w, year: w && a === b.slice(0, 4) + '-01' && b.slice(5) === '12', label: one ? (r.from === today ? 'วันนี้' : MX.rangeTh(r.from, r.from)) : w ? (a === b ? mTh(a) : mTh(a) + ' – ' + mTh(b)) : MX.rangeTh(r.from, to) }; });
}
// ปุ่ม “ดูต่อ”: ช่วงและข้อความบนปุ่มมาจากช่วงเดียวกันเสมอ — ช่วงที่คำถามระบุก่อน (ไม่เกิน 2 ช่วง) ไม่ระบุ = ช่วงที่กำลังดู · คำถามต่อเนื่อง (“แล้ว…ล่ะ”) ที่ไม่ระบุช่วง = ช่วงของคำถามก่อนหน้า
export function actionsFor(topics, q, ctx, nowMs, prevQ) {
  const today = new Date((nowMs || Date.now()) + 7 * 3600000).toISOString().slice(0, 10), out = [], seen = {}, follow = /^\s*แล้ว|ล่ะ|บ้าง\s*$/.test(String(q || '')); let A = rangesOfQuestion(q, nowMs).filter((r) => r.from <= today); if (!A.length && follow && prevQ) A = rangesOfQuestion(prevQ, nowMs).filter((r) => r.from <= today);
  if (!A.length) { const V = dayRange(ctx, today), day = ctx && ctx.period === 'today', from = day ? today : V ? V.from : ctx && isMonth(ctx.from) ? ctx.from + '-01' : '', to = day ? today : V ? V.to : ctx && isMonth(ctx.to) ? lastDay(ctx.to) : '';
    A = from && to ? [{ from, to: to > today && from <= today ? today : to, year: !day && !!ctx && ctx.period === 'year', label: day ? 'วันนี้' : V ? V.label : from.slice(0, 7) === to.slice(0, 7) ? mTh(from.slice(0, 7)) : mTh(from.slice(0, 7)) + ' – ' + mTh(to.slice(0, 7)) }] : [null]; }
  topics.forEach((k) => (ACTION_ROUTES[k] || []).forEach((a) => (RANGE_ROUTES.includes(a[0]) ? A.slice(0, 2) : [null]).forEach((r) => { const id = a[0] + (r ? r.from + r.to : ''); if (seen[id]) return; seen[id] = 1; const o = { route: a[0], label: a[1] };
    if (r) { o.from = r.from; o.to = r.to; if (r.year && r.from.slice(0, 4) === today.slice(0, 4)) o.cmp = 'year'; o.label += ' ' + r.label; } out.push(o); })));
  return out.slice(0, 4);
}
// หลักฐาน/ความสดรายหัวข้อ — คำเดียวกับป้ายสถานะบนหน้าเว็บ: live = อ่านต้นทางสำเร็จ (ระบบอ่านข้อมูลเมื่อ … · ข้อมูลล่าสุดถึง …) · stale = ผลที่อ่านสำเร็จล่าสุด (รอบล่าสุดอ่านไม่สำเร็จ) · snapshot = ไฟล์สรุป (ข้อมูลถึง …)
const EV_NAME = { incidents: 'รายงานเหตุการณ์', lostfound: 'Lost & Found', gate: 'รถเข้าและหมวกนิรภัย', cctv: 'คำขอดูกล้อง CCTV', anywheel: 'จักรยาน Anywheel', tram: 'รถรางบริการพิเศษ', guard: 'ความพึงพอใจ รปภ.', vehicle: 'ทะเบียนยานพาหนะ', ops: 'ทะเบียนของงานจราจร', ruenthai: 'ลานจอดเรือนไทย' };
const EV_PART = { cctv: 'cctv', incidents: 'incidents', lostfound: 'lostfoundYear', gate: 'gate', vehicle: 'studentMoto', ruenthai: 'ruenthai', anywheel: 'anywheel' };
export function evidenceFor(topics, stats, extra, liveInfo, view) {
  const M = (stats && stats.modules) || {}, X = extra || {}, LI = liveInfo || { topics: {}, errors: {} }, d = (s) => (s ? dTh(String(s).slice(0, 16).replace('T', ' ')) : '');
  const snapAt = { incidents: M.incidents && M.incidents.updated, lostfound: M.lostfound && M.lostfound.updated, gate: M.gate && M.gate.updated, cctv: M.cctv && (M.cctv.checkedAt || M.cctv.updated), anywheel: X.anywheel && X.anywheel.updated, tram: X.tram && X.tram.updated,
    guard: M.guardSatisfaction && M.guardSatisfaction.central && M.guardSatisfaction.central.updated, vehicle: M.vehicleRegistration && M.vehicleRegistration.updated, ops: X.opsCheck && X.opsCheck.checkedAt, ruenthai: X.ruenthaiSurvey && (X.ruenthaiSurvey.updated || X.ruenthaiSurvey.checkedAt) };
  const lfD = (M.lostfound && M.lostfound.daily) || [], upTo = { incidents: X.incidentsDaily && X.incidentsDaily.lastEntry, lostfound: lfD.length ? lfD[lfD.length - 1].date : X.lostfoundDaily && X.lostfoundDaily.lastEntry, gate: M.gate && M.gate.range && M.gate.range.to, cctv: M.cctv && M.cctv.updated, anywheel: X.anywheel && X.anywheel.lastDate };      // รอบ 15.2: เวลาที่ระบบอ่าน ≠ วันที่ล่าสุดของข้อมูล
  if (view && view.health !== true) return topics.map((t) => { const p = EV_PART[t], st = p && LI.stale && LI.stale[p], rd = st ? st.at : LI.topics && LI.topics[t], u = upTo[t] ? dTh(String(upTo[t]).slice(0, 10)) : '';      // รอบ 15.8: ผู้ใช้ทั่วไปเห็นเฉพาะเวลาและวันที่ของข้อมูล
    return { topic: t, name: EV_NAME[t], freshness: 'data', at: d(rd || snapAt[t]), text: rd ? 'อ่านเมื่อ ' + d(rd) + (u ? ' · รายการล่าสุด ' + u : '') : snapAt[t] ? 'ข้อมูลถึง ' + d(snapAt[t]) : '' }; });
  return topics.map((t) => { const p = EV_PART[t], st = p && LI.stale && LI.stale[p];
    if (st) return { topic: t, name: EV_NAME[t], freshness: 'stale', at: d(st.at), text: 'ผลที่อ่านสำเร็จล่าสุดเมื่อ ' + d(st.at) + ' · รอบล่าสุดอ่านไม่สำเร็จ' };
    if (LI.topics && LI.topics[t]) return { topic: t, name: EV_NAME[t], freshness: 'live', at: d(LI.topics[t]), text: 'ระบบอ่านข้อมูลเมื่อ ' + d(LI.topics[t]) + (upTo[t] ? ' · ข้อมูลล่าสุดถึง ' + dTh(String(upTo[t]).slice(0, 10)) : '') + (t === 'vehicle' ? ' (เฉพาะนักศึกษา–รถจักรยานยนต์ ประเภทอื่นเป็นไฟล์สรุป)' : '') };
    return { topic: t, name: EV_NAME[t], freshness: 'snapshot', at: d(snapAt[t]), text: 'ไฟล์สรุป' + (snapAt[t] ? ' (ข้อมูลถึง ' + d(snapAt[t]) + ')' : '') + (p && LI.errors && (LI.errors[p] || (t === 'lostfound' && LI.errors.lostfound)) ? ' — รอบนี้อ่านต้นทางไม่สำเร็จ' : '') }; });
}
// ตัวเลขที่ผู้ใช้ “อ้าง” ในคำถาม (เลข + หน่วยนับ) ไม่ถือเป็นหลักฐาน — คำตอบใช้เลขนั้นได้เฉพาะเมื่อกำลังแก้ว่าไม่ถูกต้อง
const CLAIM_RX = /(\d[\d,]*(?:\.\d+)?)\s*(?:เหตุการณ์|เหตุ|ราย|รายการ|คัน|ครั้ง|คน|ฉบับ|ชิ้น|คำขอ|%|เปอร์เซ็นต์)/g;
export function claimNumbers(q) { const o = []; let m; CLAIM_RX.lastIndex = 0; while ((m = CLAIM_RX.exec(String(q || '')))) o.push(m[1].replace(/,/g, '')); return o; }
export function numbersOkP14(reply, factsText, question) {
  const claims = claimNumbers(question); let qn = String(question || '');
  if (claims.length && !/ไม่ใช่|ไม่ถูก|ไม่ตรง|คลาดเคลื่อน|แก้ไข/.test(String(reply))) claims.forEach((c) => { qn = qn.replace(new RegExp('\\b' + c.replace('.', '\\.') + '\\b', 'g'), ' '); });
  return numbersOk(reply, factsText, qn);
}
// ปุ่ม “สรุปช่วงที่กำลังดู”: 3–5 ประเด็น คำนวณด้วยโค้ดทั้งหมด (ไม่เรียกโมเดล → ไม่ใช้โควตา และตรวจย้อนได้ทุกตัวเลข)
export function summarize(stats, extra, ctx, nowMs, liveInfo, view) {
  const plain = !!view && view.health !== true;
  const M = (stats && stats.modules) || {}, X = extra || {}, today = new Date((nowMs || Date.now()) + 7 * 3600000).toISOString().slice(0, 10), curM = today.slice(0, 7);
  const from = ctx && isMonth(ctx.from) ? ctx.from : curM, to = ctx && isMonth(ctx.to) ? ctx.to : from, inR = (m) => m >= from && m <= to;
  const label = from === to ? mTh(from) : mTh(from) + ' – ' + mTh(to), span = (+to.slice(0, 4) * 12 + +to.slice(5, 7)) - (+from.slice(0, 4) * 12 + +from.slice(5, 7)) + 1;
  const partial = to >= curM ? ' (เดือนปัจจุบันยังไม่ครบเดือน)' : '', R = { from: from + '-01', to: to >= curM ? today : lastDay(to), n: ctx && ctx.period === 'year' ? 12 : span }, CMP = comparers(stats, extra, liveInfo, today), cmp = (name, c, unit) => (c && (!plain || c.state !== 'none') ? ' · ' + sentence(name, c, unit, plain) : '');      // รอบ 15.2: กติกาเทียบชุดเดียวกับหน้าหลัก
  const V = dayRange(ctx, today); if (V || (ctx && ctx.period === 'today')) {      // รอบ 15.3: กำลังดู “วันนี้” → สรุปเฉพาะวันนี้ (เดิมสรุปทั้งเดือน) · รอบ 15.4: วันหรือช่วงวันอื่นที่เปิดอยู่ก็เช่นกัน
    const TL = V ? dayLines(stats, extra, liveInfo, today, V.from, V.to, view) : todayLines(stats, extra, liveInfo, today, view), lb = V ? V.label : 'วันนี้ ' + dTh(today), P = [['incidents', 'เหตุการณ์'], ['lostfound', 'Lost & Found'], ['gate', 'รถเข้า/หมวกนิรภัย']].filter((x) => TL[x[0]]).map((x) => ({ topic: x[0], text: x[1] + ' ' + lb + ': ' + TL[x[0]] }));
    return { label: lb, points: P, evidence: evidenceFor(P.map((x) => x.topic), stats, extra, liveInfo, view) };
  }
  const pts = [], tot = (r) => Object.keys(r.byType || {}).reduce((a, k) => a + r.byType[k], 0);
  const inc = M.incidents;
  if (inc && inc.monthly) { const rr = inc.monthly.filter((r) => inR(r.month)), byT = {};
    rr.forEach((r) => Object.keys(r.byType).forEach((k) => { byT[k] = (byT[k] || 0) + r.byType[k]; }));
    const all = sum(rr, tot), acc = Object.keys(byT).filter((k) => /อุบัติเหตุ/.test(k)).reduce((a, k) => a + byT[k], 0), top = Object.keys(byT).sort((a, b) => byT[b] - byT[a] || (a < b ? -1 : 1)).slice(0, 3);
    if (rr.length) { pts.push({ topic: 'incidents', text: 'เหตุการณ์ ' + label + partial + ': รวม ' + n(all) + ' เหตุการณ์ (อุบัติเหตุ ' + n(acc) + ')' + cmp('อุบัติเหตุ', CMP.inc(R), 'ครั้ง') });
      if (top.length) pts.push({ topic: 'incidents', text: 'ประเภทที่พบมากสุด: ' + top.map((k, i) => (i + 1) + '. ' + k + ' (' + n(byT[k]) + ')').join(' · ') }); }
    else pts.push({ topic: 'incidents', text: 'เหตุการณ์ ' + label + ': ยังไม่มีข้อมูลในช่วงนี้' }); }
  const lf = M.lostfound;
  if (lf && lf.monthly) { const rr = lf.monthly.filter((r) => inR(r.month)), g = (k) => sum(rr, (r) => r.byType[k]);
    if (rr.length) pts.push({ topic: 'lostfound', text: 'Lost & Found ' + label + ': แจ้งของหาย ' + n(g('สิ่งของสูญหาย')) + ' · เก็บของได้ ' + n(g('พบสิ่งของ')) + ' · แบบฟอร์มรับของคืน ' + n(g('รับของคืน')) + ' ฉบับ' + cmp('แจ้งของหาย', CMP.lost(R), 'รายการ') }); }
  const gt = M.gate;
  if (gt && gt.daily) { const rows = gt.daily.filter((r) => r.date >= R.from && r.date <= R.to);
    if (rows.length) { const a = MX.gateSum(rows, 'cars'), h = MX.gateSum(rows, 'helmet');
      const sc = plain ? '' : MX.scopeTxt(rows, gt.gates); pts.push({ topic: 'gate', text: 'รถเข้า ' + label + ': ' + carQ(rows, ' · ') + (a.days ? ' เฉลี่ย ' + avgQ(a, 'คัน') : '') + ' · ไม่สวมหมวก ' + qty(h, 'ราย') + (h.days ? ' เฉลี่ย ' + avgQ(h, 'ราย') : '') + ' · จาก ' + n(a.days) + ' วันที่มีข้อมูล' + (h.days !== a.days ? ' (หมวก ' + n(h.days) + ' วัน)' : '') + (sc ? ' · ' + sc : '') + cmp('รถเข้า', CMP.gate(R, 'cars'), 'คัน/วัน') + cmp('ผู้ไม่สวมหมวก', CMP.gate(R, 'helmet'), 'ราย/วัน') }); } }
  const aw = X.anywheel;      // รอบ 14.3
  if (aw && aw.monthly && aw.monthly.length) { const rr = aw.monthly.filter((r) => inR(r.month)), last = aw.monthly[aw.monthly.length - 1];
    pts.push({ topic: 'anywheel', text: rr.length ? 'Anywheel ' + label + (rr.length < span ? ' (มีข้อมูลเฉพาะ ' + rr.map((r) => mTh(r.month)).join(', ') + ')' : '') + ': ใช้งาน ' + n(sum(rr, (r) => r.trips)) + ' ครั้ง · ระยะทาง ' + n(Math.round(sum(rr, (r) => r.km))) + ' กม.' : 'Anywheel ' + label + ': ยังไม่มีข้อมูลในต้นทาง — ข้อมูลล่าสุดคือ ' + mTh(last.month) + ' (' + n(last.trips) + ' ครั้ง)' }); }
  const ev = evidenceFor([...new Set(pts.map((p) => p.topic))], stats, extra, liveInfo, view);
  return { label, points: pts.slice(0, 5), evidence: ev };
}
