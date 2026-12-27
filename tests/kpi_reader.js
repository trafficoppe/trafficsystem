// tests/kpi_reader.js — ตัวอ่านการ์ดตัวเลขหลักที่ชุดทดสอบใช้ร่วมกัน (รันในหน้าเว็บผ่าน evaluate)
// รอบ 15.4 การ์ดแบ่งเป็นส่วนที่เห็นเสมอ (.xk) กับส่วนที่กดขยาย (.xk-more) · หน้ารายละเอียดแสดงครบในการ์ดเดียว (.xk.full)
// อ่านทั้งสองส่วนแล้วเรียงตามลำดับความหมายเดิม: ชื่อ ยอด ช่วงของยอด ค่าเฉลี่ย ส่วนประกอบ คำเตือน ผลการเทียบ เหตุผล/เลขที่ใช้เทียบ สถานะ วันล่าสุดของข้อมูล
// เงื่อนไขของข้อทดสอบเดิมจึงคงเดิม · สิ่งที่ต้องเห็นโดยไม่กดขยายตรวจแยกที่ tests/dash_ux.browser.test.mjs
exports.readKpi = function (a) {
  const sel = a[0], k = a[1], c = document.querySelector(sel + '.xk[data-k="' + k + '"]'); if (!c) return ''; const b = c.querySelector('.xk-tg'), shut = !!b && b.getAttribute('aria-expanded') === 'false'; if (shut) b.click();
  const m = c.classList.contains('full') ? c : document.getElementById('xkm-' + k) || c, t = (r, q) => [...r.querySelectorAll(q)].map((e) => e.innerText).join(' '), d = t(m, '.xk-d'), src = [...m.querySelectorAll('.xm-f .xk-f .ph1')].map((e) => e.innerText);
  const out = [t(c, 'h3'), t(c, '.xk-n, .xk-na'), t(c, '.xk-rg > span:not(.xs):not(.xk-at)'), t(m, '.xk-avg'), t(m, '.xk-s'), t(c, '.xk-cov'), t(c, '.xk-ref'), t(c, '.xk-t > .xk-dt'), d || t(c, '.xk-vs'), t(c, '.xk-rg .xs'), t(c, '.xk-at'), src.length > 2 ? src[2] : ''].join(' ').replace(/\s+/g, ' ').trim();
  if (shut) b.click(); return out;
};
