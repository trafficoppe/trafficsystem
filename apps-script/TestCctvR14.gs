/**
 * TestCctvR14.gs — ตรวจ HubRelay r14 ด้วยข้อมูลจริง “ก่อน” เปลี่ยนเวอร์ชันบน Deployment เดิม (รอบ 15.8)
 * เจ้าของโปรเจกต์ HubRelay รันเองใน Apps Script: เลือกฟังก์ชัน testCctvR14 แล้วกด Run
 *  - อ่านอย่างเดียว ใช้สิทธิ์เดิมของโปรเจกต์ ไม่เขียนชีท ไม่แตะ Script Properties ไม่ลงทะเบียนหรือยืนยันตัวกลาง และไม่มีผลกับ /exec ที่เว็บใช้อยู่
 *  - Execution log แสดงเฉพาะยอดรวม ไม่มีเลขอ้างอิง ชื่อ หรือค่าลับ
 *  - ตรวจเสร็จลบไฟล์นี้ออกจากโปรเจกต์ได้เลย (HubRelay.gs ไม่ต้องใช้)
 */
function testCctvR14() {
  if (RELAY_VERSION !== 'r14') throw new Error('โค้ดในโปรเจกต์ยังเป็นรุ่น ' + RELAY_VERSION + ' — วาง HubRelay.gs รุ่น r14 ทั้งไฟล์ก่อน');
  var bad = [], read = function (name, source) { var r = relayTable_(source); if (!r.ok) { bad.push(name + ': ' + r.code); Logger.log('ไม่ผ่าน ' + name + ' — ' + r.code); return null; } return r.rows; };
  var c = read('คำขอ CCTV', 'cctv');
  if (c) {
    var h = c[0], iRef = h.indexOf('refCode'), iAt = h.indexOf('timestamp'), seen = {}, n = 0, dup = 0, noRef = 0, noDate = 0, by = {}, last = 0;
    c.slice(1).forEach(function (r) {
      if (!r[iRef]) { noRef++; return; } if (seen[r[iRef]]) { dup++; return; } seen[r[iRef]] = true; n++;
      var t = Date.parse(r[iAt]); if (isNaN(t)) { noDate++; return; } var m = Utilities.formatDate(new Date(t), 'Asia/Bangkok', 'yyyy-MM'); m = m.slice(0, 7); by[m] = (by[m] || 0) + 1; if (t > last) last = t;
    });
    Logger.log('คำขอ CCTV ไม่ซ้ำ ' + n + ' · เลขซ้ำ ' + dup + ' แถว · ไม่มีเลข ' + noRef + ' แถว · อ่านวันที่ไม่ได้ ' + noDate);
    Logger.log('แยกเดือน (เวลาไทย): ' + Object.keys(by).sort().map(function (k) { return k + ' = ' + by[k]; }).join(', '));
    if (last) Logger.log('คำขอล่าสุด (เวลาไทย): ' + Utilities.formatDate(new Date(last), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm'));
    if (h.length !== 8) bad.push('คอลัมน์ CCTV ได้ ' + h.length + ' จาก 8');
  }
  [['ทะเบียนรถนักศึกษา', 'studentMoto'], ['แบบสำรวจเรือนไทย', 'ruenthai']].forEach(function (x) { var r = read(x[0], x[1]); if (r) Logger.log(x[0] + ': อ่านได้ ' + (r.length - 1) + ' แถว'); });
  Logger.log(bad.length ? 'ผลรวม: ไม่ผ่าน — ' + bad.join(' · ') + ' (ยังไม่ต้องเปลี่ยนเวอร์ชัน)' : 'ผลรวม: ผ่าน — เปลี่ยนเวอร์ชันบน Deployment เดิมได้');
  if (bad.length) throw new Error('ไม่ผ่าน: ' + bad.join(' · '));
  return 'PASS';
}
