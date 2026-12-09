// tests/hubrelay.gs.test.mjs — ทดสอบตรรกะ apps-script/HubRelay.gs บนเครื่องด้วยบริการ Google จำลอง (MOCK ทั้งหมด)
// พิสูจน์เฉพาะตรรกะของสคริปต์ ไม่ได้พิสูจน์ว่า Deploy บน Google ทำงาน (ต้องตรวจจริงด้วย checkInstall + /api/sources)
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let n = 0, fails = 0; const ok = (name, c, info) => { n++; if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' — ' + info)); };

function load(over = {}) {
  const props = Object.assign({}, over.props || {}), calls = [], logs = [], metaCalls = [], cacheStore = new Map(); const ctl = { metaDown: {}, driveDown: false };
  const SHEET = { 'Registrations_Motorcycle': [['Timestamp', 'RefCode', 'วิทยาเขต', 'คณะ/สถาบัน/ส่วนงาน', 'ชื่อ-นามสกุล', 'ประเภทนักศึกษา', 'ระดับการศึกษา', 'ประเภทเครื่องยนต์', 'จำนวนรถ', 'รถ1_ทะเบียน', 'รถ2_ทะเบียน', 'รถ3_ทะเบียน', 'อีเมล'],
    ['6/7/2026', 'MR-1', 'ศาลายา', 'คณะ ก', 'ชื่อสมมติ', '', '', 'สันดาป', '1', 'กข1', '', '', 'x@example.test'], ['', '', '', '', '', '', '', '', '', '', '', '', '']],
    'RuenThai_Survey': [['Timestamp', 'Ref_Code', 'Token_Code', 'Group_Type', 'Group_Label', 'User_SubType', 'Faculty_Dept', 'Sub_Unit_Project', 'Full_Name', 'Car_Count', 'Car1_Type', 'Car1_Plate', 'Car2_Type', 'Car2_Plate', 'LPR_Status'],
    ['2026-11-02 7:01', 'RT-1', 'TOKEN', 'B', 'กลุ่ม 2', 'จอดประจำ', 'ส่วนงาน', '', 'ชื่อผู้ตอบ', '1', 'รถยนต์', 'ทบ1', '', '', '']],
    'CCTV_Requests': [['refCode', 'timestamp', 'fname', 'idCard', 'phone', 'requesterType', 'officerNote', 'status', 'พบภาพ/ไม่พบภาพ', 'footageFound', 'closedDate', 'vehiclePlate', 'venue'], ['CCTV-20261124-AAAA', '2026-11-24T05:19:29.943Z', 'ชื่อสมมติ', '1100000000000', '0800000000', 'นักศึกษา', 'บันทึกภายใน', 'ปิดเคส', 'พบ', '', '2026-11-24', 'กข 1234', 'common']] };
  const FOLDERS = { root: { id: '1zLhp_JAQRLyL5hCtZHaxZu-24djV4PeH', parents: [] }, d09: { id: 'D09', parents: ['root'] }, d28: { id: 'D28', parents: ['d09'] }, other: { id: 'OTHERFOLDER', parents: [] } };
  const folder = (k) => ({ getId: () => FOLDERS[k].id, getName: () => k, getParents: () => iter(FOLDERS[k].parents.map(folder)) });
  const iter = (a) => { let i = 0; return { hasNext: () => i < a.length, next: () => a[i++] }; };
  const FILES = { GPSPHOTO000000000000000001: { mime: 'image/jpeg', parent: 'd28', size: 600000 }, OUTSIDEPHOTO00000000000001: { mime: 'image/jpeg', parent: 'other', size: 1000 },
    GPSPDF0000000000000000000001: { mime: 'application/pdf', parent: 'd28', size: 1000 }, GPSHUGE000000000000000000001: { mime: 'image/jpeg', parent: 'd28', size: 9e6 } };
  const blob = (ct) => ({ getContentType: () => ct, getBytes: () => [1, 2, 3] });
  const ctx = {
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => { delete props[k]; } }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ setMimeType: () => ({ text: t }) }) },
    Utilities: { DigestAlgorithm: { SHA_256: 1 }, computeDigest: (a, s) => Array.from(Buffer.from(require_crypto().createHash('sha256').update(s).digest())).map((b) => (b > 127 ? b - 256 : b)), base64Encode: (b) => Buffer.from(b).toString('base64'), formatDate: () => '2026-11-16 22:00', parseCsv: (t) => t.split('\n').filter((l) => l.length).map((l) => l.split(',')) },
    // ไม่มี SpreadsheetApp ในของจำลอง: ยืนยันว่าสคริปต์ไม่ใช้บริการที่ต้องขอสิทธิ์แก้ไขสเปรดชีต
    DriveApp: { getFileById: (id) => { const f = FILES[id]; if (!f) throw new Error('nf'); return { getMimeType: () => f.mime, getSize: () => f.size, getParents: () => { if (ctl.driveDown) throw new Error('drive busy'); return iter([folder(f.parent)]); }, getBlob: () => blob(f.mime) }; }, getFolderById: (id) => ({ getName: () => 'SecurityGuardReports' }) },
    ScriptApp: { getOAuthToken: () => 'OAUTH-TOKEN-MOCK', getService: () => ({ getUrl: () => over.url === undefined ? 'https://script.google.com/a/macros/mahidol.ac.th/s/MOCKDEPLOYMENTID0000000001/exec' : over.url }) },
    UrlFetchApp: { fetch: (u, o) => { let m; calls.push(u); if (/googleapis\.com\/drive/.test(u)) { if (over.thumbFail) throw new Error('drive api down'); const fid = /files\/([\w-]+)\?/.exec(u)[1], F = FILES[fid], D = Object.keys(FOLDERS).find((k) => FOLDERS[k].id === fid); metaCalls.push(fid);
        if (ctl.metaDown[fid]) return { getResponseCode: () => ctl.metaDown[fid], getContentText: () => '{}' };      // รอบ 13: อ่านข้อมูลโฟลเดอร์ไม่ได้ชั่วคราว (5xx/429)
        if (F) return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ mimeType: F.mime, parents: [FOLDERS[F.parent].id], thumbnailLink: 'https://lh3.googleusercontent.com/thumb=s220', size: String(F.size) }) };
        if (D) return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ parents: FOLDERS[D].parents.map((k) => FOLDERS[k].id) }) };
        return { getResponseCode: () => 404, getContentText: () => '{}' }; }
      m = /docs\.google\.com\/spreadsheets\/d\/([\w-]+)\/export\?format=csv&gid=(\d+)/.exec(u);
      if (m) { const tab = { 1304328494: 'Registrations_Motorcycle', 873571277: 'RuenThai_Survey', 15166142: 'CCTV_Requests' }[m[2]]; calls.push('csv:' + m[2] + ':' + (o.headers && /^Bearer /.test(o.headers.Authorization))); if (over.csvDenied) return { getResponseCode: () => 200, getHeaders: () => ({ 'Content-Type': 'text/html' }), getContentText: () => '<html>' };
        return SHEET[tab] ? { getResponseCode: () => 200, getHeaders: () => ({ 'Content-Type': 'text/csv' }), getContentText: () => SHEET[tab].map((r) => r.join(',')).join('\n') } : { getResponseCode: () => 404, getHeaders: () => ({}), getContentText: () => '' }; }
      if (/googleusercontent/.test(u)) return { getResponseCode: () => 200, getHeaders: () => ({ 'Content-Type': 'image/jpeg' }), getBlob: () => blob('image/jpeg') };
      const p = u.replace(/^https:\/\/mu-traffic-hub\.pages\.dev/, ''), body = JSON.parse(o.payload); const h = over.hub || {};
      const res = h[p] ? h[p](body) : { ok: false, code: 'not-found' }; return { getResponseCode: () => (res.ok ? 200 : 403), getContentText: () => JSON.stringify(res) }; } },
    CacheService: { getScriptCache: () => ({ get: (k) => (cacheStore.has(k) ? cacheStore.get(k) : null), put: (k, v) => { cacheStore.set(k, v); } }) },
    Logger: { log: (m) => logs.push(String(m)) }, JSON, Object, Array, String, Number, Error, Math
  };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'apps-script/HubRelay.gs'), 'utf8').replace("'__ENROLL_TOKEN__'", "'" + (over.token || 'aa'.repeat(24)) + "'"), ctx);
  const post = (b) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) } }).text);
  return { ctx, props, calls, logs, post, metaCalls, ctl, cacheStore };
}
import crypto from 'node:crypto'; function require_crypto() { return crypto; }
const SEC = 'f'.repeat(64);

// ---- คำขอจาก Worker ----
let G = load({ props: { RELAY_SECRET: SEC } });
ok('ไม่มีค่าลับ → forbidden', G.post({ action: 'ping' }).code === 'forbidden');
ok('ค่าลับผิด → forbidden (ไม่มีข้อมูล)', G.post({ action: 'table', source: 'ruenthai', secret: 'e'.repeat(64) }).code === 'forbidden');
ok('ยังไม่มีค่าลับในสคริปต์ → ทุกคำขอ forbidden', load().post({ action: 'ping', secret: '' }).code === 'forbidden');
let r = G.post({ action: 'ping', secret: SEC }); ok('ping ตอบรุ่นโค้ด r14', r.ok && r.v === 'r14');
r = G.post({ action: 'table', source: 'cctv', secret: SEC, cols: ['refCode', 'timestamp', 'fname', 'idCard', 'phone', 'officerNote', 'vehiclePlate', 'requesterType', 'status', 'พบภาพ/ไม่พบภาพ', 'venue'], present: ['phone'] });
ok('[r14] CCTV: ส่งเฉพาะคอลัมน์สถิติในรายการอนุญาต — ขอชื่อ/บัตร/โทร/บันทึก/ทะเบียนมาก็ไม่ส่ง (อ่านอย่างเดียวผ่าน CSV export ด้วยสิทธิ์ drive.readonly)',
  r.ok && JSON.stringify(r.rows[0]) === JSON.stringify(['refCode', 'timestamp', 'requesterType', 'status', 'พบภาพ/ไม่พบภาพ', 'venue']) && r.rows[1][0] === 'CCTV-20261124-AAAA' && !/ชื่อสมมติ|1100000000000|0800000000|บันทึกภายใน|กข 1234/.test(JSON.stringify(r)) && G.calls.some((c) => c === 'csv:15166142:true'), JSON.stringify(r).slice(0, 300));
r = G.post({ action: 'table', source: 'staff', secret: SEC }); ok('ตารางนอกรายการ → unknown-source', r.code === 'unknown-source');
r = G.post({ action: 'table', source: 'studentMoto', secret: SEC, cols: ['RefCode', 'ชื่อ-นามสกุล', 'อีเมล', 'จำนวนรถ'], present: ['รถ1_ทะเบียน', 'อีเมล'] });
ok('ขอคอลัมน์นอกรายการ (ชื่อ/อีเมล) → ถูกตัดออก · ทะเบียนส่งเป็น 1/ว่าง · ข้ามแถวว่าง', r.ok && JSON.stringify(r.rows[0]) === JSON.stringify(['RefCode', 'จำนวนรถ', 'รถ1_ทะเบียน']) && JSON.stringify(r.rows[1]) === JSON.stringify(['MR-1', '1', '1']) && r.rows.length === 2 && !/ชื่อสมมติ|example\.test|กข1/.test(JSON.stringify(r)), JSON.stringify(r));
r = G.post({ action: 'table', source: 'ruenthai', secret: SEC }); ok('เรือนไทย: ไม่ส่ง Token/ชื่อ/ทะเบียน', r.ok && !/TOKEN|ชื่อผู้ตอบ|ทบ1/.test(JSON.stringify(r)) && r.rows[1].length === r.rows[0].length);
r = G.post({ action: 'img', id: 'GPSPHOTO000000000000000001', w: 800, secret: SEC }); ok('ภาพใต้โฟลเดอร์ GPS (โฟลเดอร์ย่อย 2 ชั้น) → ได้ภาพ ไม่มี OAuth token ในผลลัพธ์', r.ok && r.mime === 'image/jpeg' && !!r.b64 && !/OAUTH/.test(JSON.stringify(r)));
ok('ภาพนอกโฟลเดอร์ที่อนุญาต → not-allowed', G.post({ action: 'img', id: 'OUTSIDEPHOTO00000000000001', w: 400, secret: SEC }).code === 'not-allowed');
ok('ไฟล์ที่ไม่ใช่ภาพ → not-allowed', G.post({ action: 'img', id: 'GPSPDF0000000000000000000001', w: 400, secret: SEC }).code === 'not-allowed');
ok('ไม่มีไฟล์ → not-found', G.post({ action: 'img', id: 'NOSUCHFILE00000000000000001', w: 400, secret: SEC }).code === 'not-found');
G = load({ props: { RELAY_SECRET: SEC }, thumbFail: true });
r = G.post({ action: 'img', id: 'GPSPHOTO000000000000000001', w: 1600, secret: SEC }); ok('Drive API/รูปย่อล้มเหลว → ทางสำรอง (ไฟล์ต้นฉบับ) ทำงานจริง', r.ok && r.mime === 'image/jpeg');
ok('ทางสำรองจำกัดขนาด (> 4 MB → too-large)', G.post({ action: 'img', id: 'GPSHUGE000000000000000000001', w: 400, secret: SEC }).code === 'too-large');

// ---- setup / checkInstall ----
const okCheck = { ok: true, state: 'active', promoted: true, check: { ping: 'ok', version: 'r11', tables: { studentMoto: 'ok:1', ruenthai: 'ok:1' }, image: 'ok', ok: true } };
let enrolls = 0;
G = load({ hub: { '/api/relay/enroll': () => { enrolls++; return { ok: true, secret: SEC }; }, '/api/relay/confirm': () => okCheck } });
ok('setup ครั้งแรก: ลงทะเบียน → เก็บค่าลับ → ให้ระบบตรวจ /exec จริง', G.ctx.setup() === 'ok' && G.props.RELAY_SECRET === SEC && enrolls === 1 && G.logs.some((l) => /ติดตั้งสำเร็จ/.test(l)));
ok('setup ซ้ำหลังติดตั้ง: ไม่ใช้ token ซ้ำ ตรวจอย่างเดียว', G.ctx.setup() === 'ok' && enrolls === 1 && G.logs.some((l) => /ไม่ใช้ token ซ้ำ/.test(l)));
G = load({ hub: { '/api/relay/enroll': () => ({ ok: false, code: 'enroll-used' }) } });
let err = ''; try { G.ctx.setup(); } catch (e) { err = e.message; }
ok('token ถูกใช้แล้ว (ลงทะเบียนค้าง) → บอกวิธีกู้คืนด้วย ENROLL_TOKEN ไม่บังคับสร้างโปรเจกต์ใหม่', /enroll-used/.test(err) && /ENROLL_TOKEN/.test(err) && !G.props.RELAY_SECRET);
G = load({ props: { ENROLL_TOKEN: 'bb'.repeat(24) }, hub: { '/api/relay/enroll': (b) => (b.token === 'bb'.repeat(24) ? { ok: true, secret: SEC } : { ok: false, code: 'enroll-bad-token' }), '/api/relay/confirm': () => okCheck } });
ok('กู้คืน: token ใหม่ใน Script Properties ใช้แทนค่าในโค้ด แล้วลบทิ้งหลังใช้', G.ctx.setup() === 'ok' && !G.props.ENROLL_TOKEN && G.props.RELAY_SECRET === SEC);
G = load({ props: { RELAY_SECRET: SEC }, hub: { '/api/relay/confirm': () => ({ ok: false, code: 'check-failed', check: { ping: 'relay-login-required', tables: {} } }) } });
err = ''; try { G.ctx.checkInstall(); } catch (e) { err = e.message; } ok('ระบบเรียก /exec แล้วเจอหน้า Login → บอกให้ Deploy แบบ Anyone', /Anyone/.test(err));
G = load({ props: { RELAY_SECRET: SEC }, hub: { '/api/relay/confirm': () => ({ ok: false, code: 'check-failed', check: { ping: 'outdated', version: 'r10', tables: {} } }) } });
err = ''; try { G.ctx.checkInstall(); } catch (e) { err = e.message; } ok('Deploy เป็นโค้ดรุ่นเก่า → บอกให้ New version', /New version/.test(err));
G = load({ url: 'https://script.google.com/macros/s/X/dev' }); err = ''; try { G.ctx.setup(); } catch (e) { err = e.message; } ok('ยังไม่ได้ Deploy เป็น Web app → แจ้งให้ Deploy ก่อน', /Deploy/.test(err));
G = load({ url: 'https://script.google.com/macros/s/X/dev', props: { RELAY_EXEC_URL: 'https://script.google.com/a/macros/mahidol.ac.th/s/MOCKDEPLOYMENTID0000000009/exec' }, hub: { '/api/relay/enroll': (b) => { G.enrolledUrl = b.url; return { ok: true, secret: SEC }; }, '/api/relay/confirm': () => okCheck } });
ok('getUrl() เป็น /dev แต่ใส่ RELAY_EXEC_URL ไว้ → ใช้ URL /exec ที่ใส่', G.ctx.setup() === 'ok' && /0009\/exec$/.test(G.enrolledUrl));
G = load({ props: { RELAY_SECRET: SEC } }); G.post({ action: 'table', source: 'ruenthai', secret: SEC });
ok('อ่านตารางเป็น CSV ด้วย OAuth ของบัญชีเจ้าของ (Bearer ภายในสคริปต์ ไม่ส่งออก) ตาม gid ที่กำหนด', G.calls.includes('csv:873571277:true'));
G = load({ props: { RELAY_SECRET: SEC }, csvDenied: true });
ok('บัญชีนี้ไม่มีสิทธิ์อ่าน Sheet (ได้หน้า HTML) → source-forbidden ไม่ส่งข้อมูล', G.post({ action: 'table', source: 'studentMoto', secret: SEC }).code === 'source-forbidden');
G = load({ props: { RELAY_SECRET: SEC } }); G.post({ action: 'img', id: 'GPSPHOTO000000000000000001', w: 400, secret: SEC }); const mc1 = G.metaCalls.length; r = G.post({ action: 'img', id: 'GPSPHOTO000000000000000001', w: 1600, secret: SEC });
ok('[r12] ภาพแรก: ข้อมูลไฟล์ 1 ครั้ง + ไล่โฟลเดอร์ถึงรากที่อนุญาต · ภาพถัดไปในโฟลเดอร์เดียวกัน: ข้อมูลไฟล์ครั้งเดียว (ผลตรวจโฟลเดอร์จำไว้)', mc1 === 3 && G.metaCalls.length === mc1 + 1 && r.ok, mc1 + ' → ' + G.metaCalls.length);
ok('[r12] ผลตรวจโฟลเดอร์ที่จำไว้ไม่เปิดสิทธิ์ให้ไฟล์นอกโฟลเดอร์: ยัง not-allowed', G.post({ action: 'img', id: 'OUTSIDEPHOTO00000000000001', w: 400, secret: SEC }).code === 'not-allowed' && G.post({ action: 'img', id: 'OUTSIDEPHOTO00000000000001', w: 400, secret: SEC }).code === 'not-allowed');
// ---------- รอบ 13 (F): ข้อผิดพลาดชั่วคราวตอนตรวจโฟลเดอร์ ≠ “อยู่นอกโฟลเดอร์” ----------
{ const P = 'GPSPHOTO000000000000000001', img = (G, id) => G.post({ action: 'img', id: id || P, w: 400, secret: SEC }), zeros = (G) => [...G.cacheStore.entries()].filter(([k, v]) => v === '0').map(([k]) => k);
  let G2 = load({ props: { RELAY_SECRET: SEC } }); G2.ctl.metaDown.D09 = 503; G2.ctl.driveDown = true; const a = img(G2);
  ok('[r13·F] อ่านข้อมูลโฟลเดอร์ชั้นบนไม่ได้ (503) และทางสำรองตรวจไม่ได้ → retry (ไม่ส่งภาพ ไม่ตอบว่านอกโฟลเดอร์) และไม่จำผล “0”', a.ok === false && a.code === 'retry' && !a.b64 && zeros(G2).length === 0, JSON.stringify(a) + ' ' + zeros(G2).join(','));
  G2.ctl.metaDown = {}; G2.ctl.driveDown = false; const b = img(G2);
  ok('[r13·F] ต้นทางกลับมาปกติ → คำขอถัดไปได้ภาพทันที (ไม่ติดผลปฏิเสธค้าง 1 ชั่วโมง)', b.ok === true && !!b.b64, JSON.stringify(b).slice(0, 120));
  G2 = load({ props: { RELAY_SECRET: SEC } }); G2.ctl.metaDown.D09 = 429; const c = img(G2);
  ok('[r13·F] Drive API ตอบ 429 ระหว่างไล่โฟลเดอร์ แต่ DriveApp ตรวจได้ → ตรวจซ้ำแล้วส่งภาพ (ตรวจโฟลเดอร์จริง ไม่ข้ามการตรวจ)', c.ok === true && zeros(G2).length === 0, JSON.stringify(c).slice(0, 120));
  G2.ctl.metaDown.D09 = 429; const o1 = img(G2, 'OUTSIDEPHOTO00000000000001');
  ok('[r13·F] ไฟล์นอกโฟลเดอร์จริง (อ่านครบทุกชั้น) → not-allowed และจำผลได้ · ระหว่างนั้นทางสำรองก็ยังไม่ส่งภาพนอกโฟลเดอร์', o1.code === 'not-allowed' && zeros(G2).some((k) => /OTHERFOLDER$/.test(k)), JSON.stringify(o1) + ' ' + zeros(G2).join(','));
  G2.ctl.metaDown = {}; const m0 = G2.metaCalls.length; const o2 = img(G2, 'OUTSIDEPHOTO00000000000001');
  ok('[r13·F] ครั้งถัดไปใช้ผล “นอกโฟลเดอร์” ที่พิสูจน์แล้วจากแคช (อ่านข้อมูลไฟล์ครั้งเดียว)', o2.code === 'not-allowed' && G2.metaCalls.length === m0 + 1, (G2.metaCalls.length - m0) + '');
  G2.ctx.RELAY_IMAGE_ROOTS = G2.ctx.RELAY_IMAGE_ROOTS.concat(['OTHERFOLDER']); const o3 = img(G2, 'OUTSIDEPHOTO00000000000001');
  ok('[r13·F] เปลี่ยนรายการรากที่อนุญาต → ผลที่จำไว้ของรากเดิมไม่ถูกใช้', o3.ok === true, JSON.stringify(o3).slice(0, 100));
  G2.ctx.RELAY_IMAGE_ROOTS = G2.ctx.RELAY_IMAGE_ROOTS.slice(0, 1); img(G2); const m1 = G2.metaCalls.length; G2.ctx.RELAY_VERSION = 'r99'; img(G2);
  ok('[r13·F] Deploy รุ่นใหม่ (RELAY_VERSION เปลี่ยน) → ไม่ใช้ผลตรวจโฟลเดอร์ที่จำจากรุ่นก่อน (ไล่โฟลเดอร์ใหม่)', G2.metaCalls.length > m1 + 1, (G2.metaCalls.length - m1) + '');
  const src = fs.readFileSync(path.join(ROOT, 'apps-script/HubRelay.gs'), 'utf8');
  ok('[r14] ping ตอบรุ่น r14 ตรงกับบริการ (บริการรับทั้ง r13 เดิมและ r14)', /var RELAY_VERSION = 'r14'/.test(src) && /RELAY_VERSION = 'r14', RELAY_OK = \['r13', 'r14'\]/.test(fs.readFileSync(path.join(ROOT, 'worker/src/index.js'), 'utf8')));
}
console.log('รวม ' + n + ' ข้อ · ไม่ผ่าน ' + fails + ' (ตรรกะสคริปต์กับบริการ Google จำลอง)'); process.exit(fails ? 1 : 0);
