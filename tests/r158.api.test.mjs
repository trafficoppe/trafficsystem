// tests/r158.api.test.mjs — รอบ 15.8: สิทธิ์ผู้ดูแลข้อมูล / ผู้ใช้ทั่วไป / ผู้ที่ไม่ได้ Login ตรวจจากคำตอบของบริการ (โค้ดบริการตัวจริง · แหล่งข้อมูล AI และรหัสเป็นของจำลอง)
// ใช้: node worker/tests/dev_server.mjs 8792 แล้ว node tests/r158.api.test.mjs http://localhost:8792
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { splitNotes } from '../worker/src/index.js'; import { rangesOfQuestion, buildFacts, askedLines, actionsFor } from '../server/lib/facts.js';
const BASE = process.argv[2] || 'http://localhost:8792', ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); let n = 0, fails = 0;
const ok = (name, c, info) => { n++; if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + name + (c || info === undefined ? '' : ' — ' + String(typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 900))); };
const T = (p, b) => fetch(BASE + '/__test/' + p, b === undefined ? {} : { method: 'POST', body: b });
async function user(code) { let ck = ''; const call = async (p, o = {}) => { const r = await fetch(BASE + p, { ...o, headers: { ...(ck ? { cookie: ck } : {}), ...(o.body ? { 'content-type': 'application/json' } : {}), ...(o.headers || {}) }, redirect: 'manual' }); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {} return { s: r.status, j, t, h: r.headers }; };
  let me = null; if (code) { const r = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) }); ck = (r.headers.get('set-cookie') || '').split(';')[0]; me = (await r.json()).user; } return { call, me, out: () => call('/api/logout', { method: 'POST' }) }; }
const keysIn = (o, out = new Set()) => { if (Array.isArray(o)) o.forEach((x) => keysIn(x, out)); else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => { out.add(k); keysIn(v, out); }); return out; };
const BAD = ['diag', 'conflicts', 'openN', 'dupRefs', 'badRef', 'noYear', 'rowsTotal', 'duplicateRef', 'noRef', 'noDate', 'duplicateRefs', 'rowsWithoutRef', 'rowsNoCount', 'rowsCountMismatch', 'rowsCarMismatch', 'unk', 'definition', 'notes', 'srcRows', 'conf', 'missingTrips', 'badTrips', 'duplicateDates', 'kmConflicts', 'unassigned', 'added', 'tab'];
const TECH = /รอยืนยัน|รอเจ้าของ|รอตรวจ|อ่านไม่สำเร็จ|อ่านต้นทางไม่|ตัวกลาง|HubRelay|หัวคอลัมน์|ยังไม่สรุปแนวโน้ม|วันที่ซ้ำ|ไฟล์สรุป|TESTREF|http-5/;
await T('lkg/clear'); await T('cctv/reset');
const anon = await user(), gen = await user('0123'), hl = await user('8899'), adm = await user('4567');

// ---------- 1) ไม่ได้ Login ----------
for (const p of ['/api/stats', '/api/stats?scope=inc', '/api/sources', '/api/sources?deep=1', '/api/notes', '/api/data?dataset=lostfound', '/api/roster', '/api/roster/log', '/api/me']) { const r = await anon.call(p); ok('ไม่ได้ Login: ' + p + ' → 401 ไม่มีข้อมูล', r.s === 401 && !r.j.rows && !r.j.incidents, r.t); }
{ const r = await anon.call('/api/chat', { method: 'POST', body: JSON.stringify({ action: 'chat', userMessage: 'อุบัติเหตุเดือนนี้' }) }); ok('ไม่ได้ Login: /api/chat → 401', r.s === 401, r.t); }
for (const f of ['stats', 'extra', 'systems']) { const r = await anon.call('/data/' + f + '.json'), raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/' + f + '.json'), 'utf8')), notes = splitNotes('data/' + f + '.json', raw);
  ok('ไฟล์ /data/' + f + '.json ที่เปิดได้ก่อน Login: ไม่มีหมายเหตุคุณภาพข้อมูล และตัวเลขอื่นตรงกับไฟล์เดิมทุกค่า', r.s === 200 && JSON.stringify(r.j) === JSON.stringify(raw) && Object.values(notes).some((x) => Object.keys(x || {}).length) && !r.h.get('etag'), Object.keys(notes)); }
{ const html = fs.readFileSync(path.join(ROOT, 'dist/preview.html'), 'utf8'), m = /window\.__HUB_DATA__ = (\{.*\});\n/.exec(html), d = JSON.parse(m[1].replace(/<\\\//g, '</')), same = ['stats', 'extra', 'systems'].every((f) => { const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/' + f + '.json'), 'utf8')); splitNotes('data/' + f + '.json', raw); return JSON.stringify(raw) === JSON.stringify(d[f]); });
  ok('ไฟล์ Preview ฝังข้อมูลชุดเดียวกับที่บริการส่งให้ผู้ใช้ทั่วไป และไม่ตั้งบทบาทผู้ดูแล', same && !/__HUB_PREVIEW_ROLE__\s*=[^=]/.test(html)); }

// ---------- 2) บทบาท ----------
ok('Login: ผู้ใช้ทั่วไป health=false · ผู้ดูแลข้อมูล role=user health=true · ผู้ดูแลระบบ health=true', gen.me.role === 'user' && gen.me.health === false && hl.me.role === 'user' && hl.me.health === true && adm.me.role === 'admin' && adm.me.health === true, [gen.me, hl.me, adm.me]);
{ const a = await gen.call('/api/me'), b = await hl.call('/api/me'); ok('/api/me ตอบสิทธิ์เดียวกับตอน Login และไม่ส่งรหัส', a.j.user.health === false && b.j.user.health === true && !/0123|8899|HEALTH/.test(a.t + b.t), a.t + b.t); }
for (const p of ['/api/sources', '/api/sources?deep=1', '/api/notes']) { const g = await gen.call(p), h = await hl.call(p), a = await adm.call(p); ok(p + ': ผู้ใช้ทั่วไป 403 (forbidden) · ผู้ดูแลข้อมูล/ผู้ดูแลระบบ 200', g.s === 403 && g.j.code === 'forbidden' && Object.keys(g.j).every((k) => ['ok', 'code', 'ref'].includes(k)) && h.s === 200 && a.s === 200, [g.t, h.s, a.s]); }
{ const w = { method: 'POST', body: JSON.stringify({ action: 'add', name: 'x' }) }, g = await gen.call('/api/roster', w), h = await hl.call('/api/roster', w), l = await hl.call('/api/roster/log'); ok('สิทธิ์สุขภาพข้อมูลไม่ให้สิทธิ์เขียน: แก้รายชื่อเวร/ดูประวัติการแก้ → 403', g.s === 403 && h.s === 403 && l.s === 403, [g.t, h.t, l.t]); }
for (const [nm, p, o] of [['ใส่ view=health ใน URL', '/api/stats?scope=all&view=health', {}], ['ส่งหัว x-health', '/api/stats', { headers: { 'x-health': 'true', 'x-role': 'admin' } }]]) { const r = await gen.call(p, o); ok('ปลอมสิทธิ์: ' + nm + ' → ยังได้มุมมองผู้ใช้ทั่วไป', r.s === 200 && r.j.view === 'general'); }

// ---------- 3) ยอดเท่ากันทุกบทบาท ----------
const strip = (o) => { if (Array.isArray(o)) return o.map(strip); if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).filter(([k]) => ![...BAD, 'quality', 'view', 'source', 'readMs', 'ms', 'sourceReadAt', 'years'].includes(k)).map(([k, v]) => [k, strip(v)])); return o; };
const G = (await gen.call('/api/stats')).j, H = (await hl.call('/api/stats')).j;
{ const k = keysIn(G), hit = BAD.filter((x) => k.has(x)); ok('ผู้ใช้ทั่วไป /api/stats: ไม่มีฟิลด์วินิจฉัย (แถวซ้ำ ค่าขัดกัน จำนวนแถวผิดปกติ diag หมายเหตุ)', G.view === 'general' && !hit.length, hit); ok('ผู้ดูแลข้อมูล /api/stats: ยังได้ฟิลด์วินิจฉัยครบ', H.view === 'health' && H.lostfound.quality && 'dupRefs' in H.lostfound.quality && H.cctv.quality && 'duplicateRefs' in H.studentMoto, Object.keys(H)); }
{ const a = strip(G), b = strip(H), diff = Object.keys(b).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])); ok('ยอดทุกหมวดของสองบทบาทเท่ากันทุกค่า (เหตุการณ์ L&F รถเข้า/หมวก CCTV Anywheel ทะเบียน เรือนไทย)', !diff.length && G.incidents && G.gate && G.cctv && G.anywheel && G.studentMoto && G.ruenthai, diff); }
{ const g = await gen.call('/api/data?dataset=lostfound'), h = await hl.call('/api/data?dataset=lostfound'); ok('รายการ L&F: จำนวนเท่ากัน · ผู้ใช้ทั่วไปไม่ได้จำนวนแถวซ้ำ/ค่าขัดกัน', g.j.rows.length === h.j.rows.length && !/"srcRows"|"conf"/.test(g.t), [g.j.rows.length, h.j.rows.length]); }

// ---------- 4) แหล่งล่ม: ไม่บอกสาเหตุ ไม่กลายเป็น 0 ส่วนอื่นยังแสดง ----------
await T('clock/200'); await T('gid/659712341/down'); { const g = (await gen.call('/api/stats?scope=rest')).j, h = (await hl.call('/api/stats?scope=rest')).j;
  ok('รถเข้าอ่านไม่ได้ (มีผลสำรอง): ผู้ใช้ทั่วไปได้ยอดชุดเดิมพร้อมเวลาอ่านครั้งที่ได้ผล · รหัสเป็น unavailable · ส่วนอื่นยังอ่านสด', g.errors.gate === 'unavailable' && g.stale.gate.at && Object.keys(g.stale.gate).join() === 'at' && JSON.stringify(g.gate.daily) === JSON.stringify(G.gate.daily) && g.lostfound && !g.errors.lostfoundYear, [g.errors, g.stale]);
  ok('กรณีเดียวกัน: ผู้ดูแลข้อมูลเห็นรหัสสาเหตุจริง', h.errors.gate && h.errors.gate !== 'unavailable', h.errors); }
await T('lkg/clear'); await T('clock/200'); { const g = (await gen.call('/api/stats?scope=rest')).j; ok('รถเข้าอ่านไม่ได้และไม่มีผลสำรอง/ผลสำรองหมดอายุ: ไม่มีข้อมูลรถเข้าในคำตอบ (ไม่ส่ง 0) · Lost & Found ยังได้ตามปกติ', !g.gate && g.errors.gate === 'unavailable' && g.lostfound && JSON.stringify(g.lostfound.daily) === JSON.stringify(G.lostfound.daily), Object.keys(g)); } await T('gid/659712341/up');
await T('cctv/off'); await T('clock/200'); { const g = await gen.call('/api/stats?scope=cctv'), h = await hl.call('/api/stats?scope=cctv'); ok('CCTV เมื่อตัวกลางเป็นรุ่นเดิม (ไม่มีตาราง cctv): ผู้ใช้ทั่วไปได้ unavailable · ผู้ดูแลได้ relay-unknown-source', g.j.errors.cctv === 'unavailable' && /^relay-/.test(h.j.errors.cctv), [g.j.errors, h.j.errors]); } await T('cctv/on');
await T('relay/off'); { const g = await gen.call('/api/data?dataset=ruenthai'), h = await hl.call('/api/data?dataset=ruenthai'); ok('รายการที่อ่านผ่านตัวกลางไม่ได้: ผู้ใช้ทั่วไปได้รหัสกลาง unavailable · ผู้ดูแลได้รหัสจริง', g.s >= 500 && g.j.code === 'unavailable' && !TECH.test(g.t) && /relay|source/.test(h.j.code), [g.t, h.t]); } await T('relay/on'); await T('clock/200');
{ const D = H.gate.daily.map((r) => r.date), blank = H.gate.daily.filter((r) => Object.entries(r).some(([k, v]) => v === null)); ok('วันที่ไม่มีแถว/ช่องว่างของรถเข้าไม่ถูกเติมเป็น 0 ในทั้งสองบทบาท', new Set(D).size === D.length && JSON.stringify(G.gate.daily) === JSON.stringify(H.gate.daily), blank.length); }

// ---------- 5) AI: ข้อความที่ส่งให้โมเดล ----------
const ask = async (u, q, ctx) => { const r = await u.call('/api/chat', { method: 'POST', body: JSON.stringify({ action: 'chat', userMessage: q, chatHistory: [], context: ctx || { period: 'month' } }) }); return { r, sent: await (await T('ai/last')).json() }; };
await T('gid/659712341/down'); await T('clock/200');
{ const g = await ask(gen, 'รถเข้าเดือนนี้เท่าไร แยกประตูด้วย'), h = await ask(hl, 'รถเข้าเดือนนี้เท่าไร แยกประตูด้วย'), sys = (x) => (x.sent.messages || []).filter((m) => m.role === 'system').map((m) => m.content).join('\n').split('ข้อเท็จจริง:')[1] || '';
  ok('AI ผู้ใช้ทั่วไป: ข้อเท็จจริงที่ส่งให้โมเดลไม่มีรายการรอตรวจ สาเหตุการอ่าน หรือสถานะตัวกลาง', sys(g).length > 100 && !TECH.test(sys(g)), (sys(g).match(new RegExp('.{0,60}(?:' + TECH.source + ').{0,40}')) || [''])[0]);
  ok('AI ผู้ใช้ทั่วไป: คำตอบไม่มีจำนวนแหล่งที่อ่านหรือรายชื่อไฟล์สรุป · ผู้ดูแลยังได้', g.r.j.reads === undefined && !(g.r.j.snapshot || []).length && Array.isArray(h.r.j.reads), [g.r.j.reads, g.r.j.snapshot, h.r.j.reads]);
  ok('AI ผู้ใช้ทั่วไป: ที่มาในคำตอบไม่มีสถานะสด/สำรอง และไม่มีข้อความเชิงเทคนิค', (g.r.j.evidence || []).every((e) => e.freshness === 'data' && !TECH.test(e.text || '')), g.r.j.evidence); }
await T('gid/659712341/up'); await T('clock/200');

// ---------- 6) ช่วงที่ถาม: ตัวเลขและลิงก์ ----------
const now = Date.parse('2026-12-29T05:00:00Z'), rng = (q) => rangesOfQuestion(q, now).map((r) => r.from + '..' + r.to);
for (const [q, want] of [['อุบัติเหตุเดือนพฤศจิกายน 2569 กี่ครั้ง', '2026-11-01..2026-11-30'], ['ทั้งปี 2569 (ปีปัจจุบัน = ถึงวันนี้)', '2026-01-01..2026-12-29'], ['ทั้งปี 2568', '2025-01-01..2025-12-31'], ['1 ต.ค. - 15 พ.ย. 2569', '2026-10-01..2026-11-15'], ['5-20 ธันวาคม 2569', '2026-12-05..2026-12-20']]) ok('อ่านช่วงจากคำถาม: ' + q, rng(q)[0] === want, rng(q));
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stats.json'), 'utf8')), X = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/extra.json'), 'utf8')), nowF = Date.parse('2026-11-15T11:50:00Z');
const cnt = (rows, a, b, f) => rows.filter((r) => r.date >= a && r.date <= b).reduce((s, r) => s + f(r), 0), acc = (r) => (/^อุบัติเหตุ/.test(r.type) ? r.count : 0), N = (x) => x.toLocaleString('en-US');
for (const [q, a, b] of [['อุบัติเหตุเดือนตุลาคม 2569 กี่ครั้ง', '2026-10-01', '2026-10-31'], ['อุบัติเหตุทั้งปี 2569 กี่ครั้ง', '2026-01-01', '2026-12-31'], ['อุบัติเหตุ 5 ต.ค. - 10 พ.ย. 2569 กี่ครั้ง', '2026-10-05', '2026-11-10']]) {
  const want = cnt(X.incidentsDaily.rows, a, b, acc), lines = buildFacts(S, X, { period: 'month' }, nowF, q, null, { health: false }).text.split('\n').filter((l) => /เหตุการณ์และอุบัติเหตุ|ช่วงที่ถาม/.test(l)), act = actionsFor(['incidents'], q, { period: 'month' }, nowF), al = askedLines(S, X, null, '2026-11-15', { from: a, to: b }).incidents;
  ok('ตัวเลขในข้อเท็จจริงของ “' + q + '” = นับอิสระจากรายวัน (' + want + ') · ลิงก์เปิดช่วงเดียวกัน', al.startsWith('อุบัติเหตุ ' + N(want) + ' ครั้ง') && act.some((x) => x.route === 'traffic' && x.from === a && (x.to === b || (b > '2026-11-15' && (x.to === '2026-11-15' || x.to === b)))), [al, act, lines.slice(0, 3)]); }
{ const g = await ask(gen, 'Lost & Found ทั้งปี 2569 และเฉพาะเดือนพฤศจิกายน 2569'), A = (g.r.j.actions || []).filter((x) => x.route === 'lostfound'); ok('ถามสองช่วงในข้อเดียว → มีลิงก์แยกทั้งปีและเดือนเดียว ชื่อปุ่มตรงกับช่วงของลิงก์', A.length === 2 && A.some((x) => x.from === '2026-01-01') && A.some((x) => x.from === '2026-11-01' && x.to === '2026-11-30' && /พ\.ย\.|พฤศจิกายน/.test(x.label)), g.r.j.actions); }

// ---------- 7) สลับบัญชี / Logout ----------
await gen.out(); { const r = await gen.call('/api/stats'); ok('Logout แล้วคุกกี้เดิมใช้ไม่ได้ (401)', r.s === 401); } await hl.out(); { const a = await hl.call('/api/sources'), b = await hl.call('/api/notes'); ok('ผู้ดูแลข้อมูล Logout แล้ว → สุขภาพข้อมูล 401', a.s === 401 && b.s === 401); }
{ const r = await adm.call('/api/stats'); ok('คำตอบที่ต่างตามสิทธิ์ห้ามเก็บในแคชร่วม (no-store)', /no-store/.test(r.h.get('cache-control')), r.h.get('cache-control')); } await adm.out();
console.log('\nรวม ' + n + ' ข้อ · ไม่ผ่าน ' + fails + ' (ในเครื่อง ข้อมูลและรหัสสมมติ)'); process.exit(fails ? 1 : 0);
