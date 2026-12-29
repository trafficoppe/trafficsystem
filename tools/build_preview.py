#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""รวมทุกไฟล์เป็น dist/preview.html ไฟล์เดียว (ฝัง CSS/JS/ข้อมูลสถิติรวม) สำหรับเปิดดูตัวอย่างโดยไม่ต้องมีเซิร์ฟเวอร์"""
import base64, json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "assets/hub.css").read_text(encoding="utf-8")
js = (root / "assets/hub.js").read_text(encoding="utf-8")
mx = (root / "assets/metrics.js").read_text(encoding="utf-8")      # รอบ 15.2: กติกาตัวชี้วัด โหลดก่อน hub.js
cfg = (root / "config.js").read_text(encoding="utf-8")
data = {"stats": json.loads((root / "data/stats.json").read_text(encoding="utf-8")),
        "systems": json.loads((root / "data/systems.json").read_text(encoding="utf-8")),
        "extra": json.loads((root / "data/extra.json").read_text(encoding="utf-8"))}
# รอบ 15.8: ไฟล์ตัวอย่าง = มุมมองผู้ใช้ทั่วไป ตัดหมายเหตุคุณภาพข้อมูลชุดเดียวกับที่บริการตัด (splitNotes ใน worker/src/index.js — tests/r158.test.mjs เทียบให้ตรงกัน)
for k, m in data["stats"]["modules"].items():
    m.pop("notes", None)
    if k == "guardSatisfaction":
        for x in ("central", "unit"): (m.get(x) or {}).pop("notes", None)
for k, m in data["extra"].items():
    if k not in ("roster", "guardManpower") and isinstance(m, dict): m.pop("notes", None)
(data["extra"].get("gradGuardGps", {}).get("coords") or {}).pop("outsideDetail", None); data["extra"].pop("pending", None)
for c in data["systems"]["categories"]:
    for x in c["systems"]: x.pop("note", None)
blob = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
lcss = (root / "assets/vendor/leaflet.css").read_text(encoding="utf-8")
# ป้าย “รุ่นทดลอง (Preview)” ใส่เฉพาะไฟล์ตัวอย่าง — index.html ที่ขึ้นระบบจริงใช้ข้อความระบบงานภายใน
for real, demo in (('<span class="sb-foot-txt">ระบบงานภายใน · สำหรับเจ้าหน้าที่</span>', '<span class="sb-foot-txt">รุ่นทดลอง (Preview) · ไม่ใช่ระบบใช้งานจริง</span>'),
                   ('<footer class="foot">ระบบงานภายใน งานจราจรและความปลอดภัย มหาวิทยาลัยมหิดล · สำหรับเจ้าหน้าที่ที่ได้รับสิทธิ์ · ระบบต้นทางทุกระบบยังทำงานตามเดิม</footer>',
                    '<footer class="foot">หน้ารวมรุ่นทดลอง (Preview) — ยังไม่ได้เผยแพร่ใช้งานจริง · แสดงเฉพาะสถิติรวม ไม่มีข้อมูลรายบุคคล · ระบบต้นทางทุกระบบยังทำงานตามเดิม</footer>')):
    assert real in html, real
    html = html.replace(real, demo)
html = html.replace('<link rel="stylesheet" href="assets/hub.css">', "<style>\n" + css + "\n</style>\n<style>\n" + lcss + "\n</style>")
robot = "data:image/png;base64," + base64.b64encode((root / "assets/images/ai-assistant.png").read_bytes()).decode()   # รูปหุ่นยนต์ผู้ช่วย AI ฝังในไฟล์เดียว
html = html.replace('<script src="config.js"></script>', "<script>\n" + cfg + "\nwindow.__HUB_PREVIEW__ = true;\nwindow.__HUB_ROBOT__ = \"" + robot + "\";\nwindow.__HUB_DATA__ = " + blob + ";\n</script>")
# Leaflet (แผนที่ OpenStreetMap) ฝังไว้ในไฟล์เดียวกัน เพื่อให้ไฟล์ Preview เปิดได้โดยไม่ต้องมีโฟลเดอร์ assets
ljs = (root / "assets/vendor/leaflet.js").read_text(encoding="utf-8").replace("</script", "<\\/script")
html = html.replace('<script src="assets/metrics.js"></script>', "<script>\n" + mx + "\n</script>")
html = html.replace('<script src="assets/hub.js"></script>', "<script>\n" + ljs + "\n</script>\n<script>\n" + js + "\n</script>")
assert "assets/hub." not in html and 'src="assets/' not in html and "__HUB_DATA__" in html
(root / "dist").mkdir(exist_ok=True)
(root / "dist/preview.html").write_text(html, encoding="utf-8")
print("dist/preview.html", len(html.encode("utf-8")), "bytes")
