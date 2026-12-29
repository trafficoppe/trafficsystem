// tests/hubrelay.r14.test.mjs — รอบ 15.8: เทียบ HubRelay r13 (รุ่นที่ /exec ใช้อยู่) กับ r14 ก่อนให้เจ้าของเปลี่ยนเวอร์ชันบน Deployment เดิม
// โค้ด HubRelay.gs ตัวจริงทั้งสองรุ่น + โค้ดบริการ (Worker) ตัวจริง ต่อกันผ่าน HTTP ในเครื่อง · บริการ Google และข้อมูลเป็นของจำลอง
// พิสูจน์ตรรกะและสัญญาข้อมูล ไม่ได้พิสูจน์ Deployment บน Google (ต้องให้เจ้าของรัน testCctvR14 และตรวจหลังเปลี่ยนเวอร์ชัน)
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { start, relayGs, PRIVATE_IMG } from '../worker/tests/dev_server.mjs'; import { parseCsv } from '../worker/src/index.js';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), R13_REF = '9338c48^'; let n = 0, fails = 0;
const ok = (name, c, info) => { n++; if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' — ' + String(typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900))); };
const r14src = fs.readFileSync(path.join(ROOT, 'apps-script/HubRelay.gs'), 'utf8'), r13src = execFileSync('git', ['show', R13_REF + ':apps-script/HubRelay.gs'], { cwd: ROOT, encoding: 'utf8' });

// ---------- 1) ส่วนต่างของโค้ด ----------
{ const L = (s) => s.split('\n'), a = L(r13src), b = L(r14src), add = b.filter((x) => !a.includes(x)), del = a.filter((x) => !b.includes(x));
  ok('โค้ด r14 ต่างจาก r13 เฉพาะเลขรุ่นและรายการอนุญาตของตาราง cctv (ไม่มีฟังก์ชันอื่นเปลี่ยน)', del.length === 1 && /RELAY_VERSION = 'r13'/.test(del[0]) && add.length === 4 && /RELAY_VERSION = 'r14'/.test(add.join('\n')) && add.filter((x) => /cctv|CCTV|cols:/.test(x)).length === 3, { add, del }); }

// ---------- บริการ Google จำลอง ----------
const SEC = 'f'.repeat(64), GID = { 1304328494: 'studentMoto', 873571277: 'ruenthai', 15166142: 'cctv' }, IMG_IN = [...PRIVATE_IMG][0], IMG_OUT = 'OUTSIDEPHOTO00000000000001', ROOTF = '1zLhp_JAQRLyL5hCtZHaxZu-24djV4PeH';
const q = (v) => (/[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v));
function gs(code, tables) {
  const cache = new Map(), FILES = { [IMG_IN]: { mimeType: 'image/jpeg', parents: ['D28'], size: '600000' }, [IMG_OUT]: { mimeType: 'image/jpeg', parents: ['OTHER'], size: '1000' } }, DIR = { D28: ['D09'], D09: [ROOTF], [ROOTF]: [], OTHER: [] };
  const res = (c, body, ct) => ({ getResponseCode: () => c, getHeaders: () => ({ 'Content-Type': ct || 'application/json' }), getContentText: () => body, getBlob: () => ({ getContentType: () => ct, getBytes: () => [1, 2, 3] }) });
  const ctx = { PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k === 'RELAY_SECRET' ? SEC : null), setProperty: () => { throw new Error('ห้ามเขียน'); }, deleteProperty: () => { throw new Error('ห้ามลบ'); } }) }, ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ setMimeType: () => ({ text: t }) }) },
    Utilities: { DigestAlgorithm: { SHA_256: 1 }, computeDigest: (a, s) => [...crypto.createHash('sha256').update(s).digest()].map((x) => (x > 127 ? x - 256 : x)), base64Encode: (x) => Buffer.from(x).toString('base64'), parseCsv: (t) => parseCsv(t), sleep: () => {}, formatDate: (d, z, f) => { const t = +d > Date.now() - 6e4 && f.length > 7 ? 0 : +d; return new Date(t + 7 * 3600e3).toISOString().slice(0, f.length).replace('T', ' '); } },
    DriveApp: { getFileById: () => { throw new Error('nf'); }, getFolderById: () => { throw new Error('nf'); } }, ScriptApp: { getOAuthToken: () => 'OAUTH-MOCK', getService: () => ({ getUrl: () => 'https://script.google.com/macros/s/X/exec' }) },
    UrlFetchApp: { fetch: (u) => { let m = /export\?format=csv&gid=(\d+)/.exec(u); if (m) { const t = tables[GID[m[1]]]; return t ? res(200, t.map((r) => r.map(q).join(',')).join('\n'), 'text/csv') : res(404, ''); } m = /drive\/v3\/files\/([\w-]+)\?/.exec(u); if (m) { if (FILES[m[1]]) return res(200, JSON.stringify({ ...FILES[m[1]], thumbnailLink: 'https://lh3.googleusercontent.com/t=s220' })); if (DIR[m[1]]) return res(200, JSON.stringify({ parents: DIR[m[1]] })); return res(404, '{}'); } return /googleusercontent/.test(u) ? res(200, '', 'image/jpeg') : res(404, ''); } },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) || null, put: (k, v) => cache.set(k, v) }) }, Logger: { log: (x) => ctx.__log.push(String(x)) }, __log: [], JSON, Object, Array, String, Number, Error, Math, Date };
  vm.createContext(ctx); vm.runInContext(code, ctx); return { ctx, raw: (b) => ctx.doPost({ postData: { contents: typeof b === 'string' ? b : JSON.stringify(b) } }).text };
}
// ตาราง CCTV สมมติ: เลขซ้ำ · แถวไม่มีเลข · เวลา UTC ที่ข้ามวัน/ข้ามเดือน/ข้ามปีเมื่อเป็นเวลาไทย · ข้อมูลบุคคลสมมติที่ต้องไม่หลุด
const CH = ['refCode', 'timestamp', 'fname', 'idCard', 'phone', 'requesterType', 'officerNote', 'status', 'พบภาพ/ไม่พบภาพ', 'footageFound', 'closedDate', 'vehiclePlate', 'venue'], C = (ref, at, ty, st, f1, f2) => [ref, at, 'ชื่อบุคคลสมมติ', '1100000000001', '0800000000', ty, 'บันทึกภายใน, มีจุลภาค', st, f1, f2, '', 'กข 1234', ''];
const CCTV = [CH, C('C-1', '2025-12-31T18:30:00.000Z', 'นักศึกษา', 'ปิดเคส', 'พบ', ''), C('C-2', '2026-04-30T16:59:59.000Z', 'บุคลากร', 'ปิดเคส', 'ไม่พบ', ''), C('C-3', '2026-04-30T17:00:00.000Z', 'บุคลากร', 'ปิดเคส', '', 'พบภาพ'), C('C-4', '2026-11-24T05:19:29.943Z', 'นักศึกษา', 'ปิดเคส', '', ''), C('C-4', '2026-11-24T05:19:31.000Z', 'นักศึกษา', 'ปิดเคส', '', ''), C('', '2026-11-25T01:00:00.000Z', 'นักศึกษา', 'รอ', '', ''), C('C-5', '2026-12-15T02:06:00.000Z', 'บุคคลทั่วไป', 'รอดำเนินการ', '', '')];
const TABLES = { studentMoto: relayGs.tables.studentMoto, ruenthai: relayGs.tables.ruenthai, cctv: CCTV }, A = gs(r13src, TABLES), B = gs(r14src, TABLES);

// ---------- 2) คำขอเดียวกันกับสองรุ่น ----------
const reqs = [];      // เก็บคำขอจริงที่บริการส่ง แล้วเล่นซ้ำกับทั้งสองรุ่น
const srv = await start(0), BASE = 'http://localhost:' + (srv.address ? srv.address().port : srv.port);
const login = async (code) => { const r = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) }), ck = (r.headers.get('set-cookie') || '').split(';')[0]; return async (p) => { const x = await fetch(BASE + p, { headers: { cookie: ck } }); return { s: x.status, ct: x.headers.get('content-type'), b: Buffer.from(await x.arrayBuffer()) }; }; }, J = (r) => JSON.parse(r.b.toString('utf8'));
const use = async (G) => { relayGs.fn = (body) => { reqs.push(body); return Response.json(JSON.parse(G.raw(body))); }; await fetch(BASE + '/__test/clock/700'); };
await use(A); const h = await login('8899'), g = await login('0123'); await fetch(BASE + '/__test/lkg/clear');
const a = { st: J(await h('/api/stats')), gen: J(await g('/api/stats')), deep: J(await h('/api/sources?deep=1')), rt: J(await h('/api/data?dataset=ruenthai')), gps: J(await h('/api/data?dataset=gps')), img: await h('/api/img?id=' + IMG_IN + '&w=400') };
await use(B); await fetch(BASE + '/__test/lkg/clear');
const b = { st: J(await h('/api/stats')), gen: J(await g('/api/stats')), deep: J(await h('/api/sources?deep=1')), rt: J(await h('/api/data?dataset=ruenthai')), gps: J(await h('/api/data?dataset=gps')), img: await h('/api/img?id=' + IMG_IN + '&w=400') };
ok('r13 (สภาพ Production ปัจจุบัน): CCTV ตอบ relay-unknown-source · แหล่งอื่นผ่านตัวกลางอ่านได้', a.st.errors.cctv === 'relay-unknown-source' && a.st.studentMoto && a.st.ruenthai && !a.st.errors.studentMoto && !a.st.errors.ruenthai, a.st.errors);
ok('r14: CCTV อ่านสดได้ ไม่มีรหัสข้อผิดพลาดของตัวกลาง', !b.st.errors.cctv && b.st.cctv && b.st.sourceReadAt.cctv, b.st.errors);
const cut = (o) => { const r = { ...o }; ['checkedAt', 'readAt'].forEach((k) => delete r[k]); return JSON.stringify(r); };
ok('ทะเบียนรถนักศึกษา: ผลผ่าน r14 เท่ากับ r13 ทุกค่า', cut(a.st.studentMoto) === cut(b.st.studentMoto) && b.st.studentMoto.registrations === 3, [cut(a.st.studentMoto), cut(b.st.studentMoto)]);
ok('แบบสำรวจเรือนไทย: สถิติและรายการผ่าน r14 เท่ากับ r13 ทุกค่า', cut(a.st.ruenthai) === cut(b.st.ruenthai) && JSON.stringify(a.rt.rows) === JSON.stringify(b.rt.rows) && b.rt.rows.length === 3);
ok('ภาพในโฟลเดอร์ที่อนุญาต: r13 และ r14 ให้ภาพเดียวกัน · นอกโฟลเดอร์ปฏิเสธเหมือนกัน', a.img.s === 200 && b.img.s === 200 && a.img.ct === b.img.ct && a.img.b.equals(b.img.b) && [IMG_OUT, 'NOSUCHFILE0000000000000001'].every((id) => { const x = { action: 'img', id, w: 400, secret: SEC }; return A.raw(x) === B.raw(x) && JSON.parse(B.raw(x)).ok === false; }), [a.img.s, b.img.s, a.img.b.toString().slice(0, 100)]);
{ const others = [...new Set(reqs)].filter((x) => !/"cctv"|"ping"/.test(x)), bad = others.filter((x) => A.raw(x) !== B.raw(x)); ok('เล่นซ้ำคำขอจริงของบริการ ' + others.length + ' แบบ (ไม่ใช่ CCTV/ping) → คำตอบ r13 กับ r14 ตรงกันทุกตัวอักษร', others.length >= 3 && /studentMoto/.test(others.join()) && /ruenthai/.test(others.join()) && /"img"/.test(others.join()) && !bad.length, others.map((x) => x.replace(SEC, '…')).concat(bad.length)); }
ok('ค่าลับผิด/ไม่มี และตารางนอกรายการ: สองรุ่นปฏิเสธเหมือนกัน', [{ action: 'ping' }, { action: 'table', source: 'cctv', secret: 'e'.repeat(64) }, { action: 'table', source: 'staff', secret: SEC }, 'ไม่ใช่ JSON'].every((x) => A.raw(x) === B.raw(x) && JSON.parse(B.raw(x)).ok === false));
ok('ตรวจลึกในหน้า สุขภาพข้อมูล: r13 → CCTV unknown-source · r14 → ทุกตาราง ok และรุ่น r14', /unknown-source/.test(JSON.stringify(a.deep)) && /"r14"/.test(JSON.stringify(b.deep)) && !/unknown-source/.test(JSON.stringify(b.deep)), JSON.stringify(b.deep).slice(-500));

// ---------- 3) ยอด CCTV เทียบตัวนับอิสระ (ไม่ใช้โค้ดของบริการ) ----------
{ const seen = new Map(); CCTV.slice(1).forEach((r) => { if (r[0] && !seen.has(r[0])) seen.set(r[0], new Date(Date.parse(r[1]) + 7 * 3600e3).toISOString()); }); const by = {}, day = {}; seen.forEach((t) => { by[t.slice(0, 7)] = (by[t.slice(0, 7)] || 0) + 1; day[t.slice(0, 10)] = (day[t.slice(0, 10)] || 0) + 1; });
  const m = Object.fromEntries(b.st.cctv.monthly.filter((x) => x.count).map((x) => [x.month, x.count])), d = Object.fromEntries(b.st.cctv.daily.filter((x) => x.count).map((x) => [x.date, x.count]));
  ok('CCTV: เลขอ้างอิงไม่ซ้ำ 5 คำขอ (เลขซ้ำนับครั้งเดียว แถวไม่มีเลขไม่นับ) ตรงกับตัวนับอิสระ', b.st.cctv.total === seen.size && seen.size === 5, [b.st.cctv.total, seen.size]);
  ok('CCTV: แยกเดือน/วันตามเวลาไทย (31 ธ.ค. 18:30Z → 1 ม.ค. · 30 เม.ย. 16:59:59Z → เม.ย. · 17:00Z → พ.ค.)', JSON.stringify(Object.entries(m).sort()) === JSON.stringify(Object.entries(by).sort()) && JSON.stringify(Object.entries(d).sort()) === JSON.stringify(Object.entries(day).sort()) && by['2026-01'] === 1 && by['2026-04'] === 1 && by['2026-05'] === 1, [m, by]);
  ok('CCTV: ผู้ใช้ทั่วไปและผู้ดูแลได้ยอดเดียวกัน · คำขอล่าสุดเป็นเวลาไทย', b.gen.cctv.total === 5 && JSON.stringify(b.gen.cctv.monthly) === JSON.stringify(b.st.cctv.monthly) && /2026-12-15 09:06/.test(JSON.stringify(b.st.cctv)), b.st.cctv.updated);
  const raw = [...new Set(reqs)].filter((x) => /"cctv"/.test(x)).map((x) => B.raw(x)).join(); ok('CCTV: ข้อมูลที่ออกจากตัวกลางมีเฉพาะ 8 คอลัมน์สถิติ ไม่มีชื่อ เลขบัตร โทรศัพท์ บันทึก หรือทะเบียน', raw.length > 100 && !/ชื่อบุคคลสมมติ|1100000000001|0800000000|บันทึกภายใน|กข 1234/.test(raw + JSON.stringify(b.st))); }

// ---------- 4) ย้อนกลับ r14 → r13 ----------
await use(A); { const s = J(await h('/api/stats')); ok('ย้อนเป็น r13: CCTV คงผลที่อ่านสำเร็จล่าสุดพร้อมเวลาเดิม (ไม่เกิน 7 วัน) · นักศึกษา/เรือนไทยอ่านสดตามปกติ', s.errors.cctv === 'relay-unknown-source' && s.cctv && s.cctv.total === 5 && s.stale.cctv.at && s.studentMoto && !s.errors.ruenthai, [s.errors, s.stale]); }

// ---------- 5) ฟังก์ชันตรวจสำหรับเจ้าของ (รันใน Apps Script ก่อนเปลี่ยนเวอร์ชัน) ----------
{ const T = fs.readFileSync(path.join(ROOT, 'apps-script/TestCctvR14.gs'), 'utf8'), X = gs(r14src + '\n' + T, TABLES), out = X.ctx.testCctvR14(), log = X.ctx.__log.join('\n'); ok('testCctvR14: อ่านอย่างเดียว บันทึกเฉพาะยอดรวม ไม่มีเลขอ้างอิงหรือข้อมูลบุคคลใน log', out === 'PASS' && /คำขอ CCTV ไม่ซ้ำ 5/.test(log) && /ทะเบียนรถนักศึกษา/.test(log) && !/C-\d|ชื่อบุคคล|MR-1|RT-1|ffff/.test(log) && !/setProperty|relayPost_|setup\(|checkInstall/.test(T), log);
  const Y = gs(r13src + '\n' + T, TABLES); let e = ''; try { Y.ctx.testCctvR14(); } catch (x) { e = x.message; } ok('testCctvR14 กับโค้ด r13 → แจ้งว่ายังไม่ได้วางโค้ด r14', /r14/.test(e), e); }
console.log('\nรวม ' + n + ' ข้อ · ไม่ผ่าน ' + fails + ' (โค้ดตัวกลางและบริการตัวจริงในเครื่อง · Google และข้อมูลจำลอง)'); process.exit(fails ? 1 : 0);
