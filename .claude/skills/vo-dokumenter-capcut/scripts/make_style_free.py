"""Turunkan style pack bebas aset Pro (CapCut free v9.8) dari style-ep6.json.

Hasil tes ekspor EP 6 di CapCut free (3 Des 2026): yang Pro = Enhance voice, Auto captions +
template 逐词高亮-黄, font Poppins, animasi Shake Blur, transisi Slide Left. Aset Pro di timeline
membuat ekspor DIBLOKIR (bukan sekadar watermark).

Pakai:  python -I make_style_free.py   ->  ../assets/style-free.json
Perubahan:
  - font Poppins -> Montserrat Bold (font peran label_white), di semua peran teks
  - animasi Shake Blur -> Showing Down (dari alert_label)
  - transisi Slide Left dibuang (pakai "Left")
  - template caption dibuang; peran baru `caption_free`: Montserrat Bold putih + outline hitam,
    tanpa latar, tanpa animasi (caption ditulis sebagai teks biasa; kata kunci kuning lewat `runs`)
  - latar `alert_panel` dinyalakan (4 Des 2026, setelan Raihan di EP 07): background_style 2, #000000,
    alpha 0,725, check_flag |= 16. Di style-ep6 latarnya ada (style 1, #0B0F14) tapi bit 16 check_flag mati
    -> tidak tampil, tulisan merah "SERVER ORANG" kurang kontras. Semua peran yang latarnya tampil = flag 23.
"""
import copy, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "assets", "style-ep6.json")
DST = os.path.join(HERE, "..", "assets", "style-free.json")
POPPINS, SHAKE, SLIDE_LEFT, TPL = "7482756842486009094", "7631584850964647169", "7317281163750412801", "7331663243842227461"

P = json.load(open(SRC, encoding="utf-8"))
ref_tx = P["text"]["label_white"]["materials"]["texts"][0]
ref_font = json.loads(ref_tx["content"])["styles"][0]["font"]
FONT_KEYS = [k for k in ref_tx if k.startswith("font") and k != "font_size"]
showing_down = next(a for m in P["text"]["alert_label"]["materials"]["material_animations"]
                    for a in m["animations"] if a["name"] == "Showing Down")

def to_montserrat(tx):
    c = json.loads(tx["content"])
    for s in c["styles"]:
        s["font"] = copy.deepcopy(ref_font)
    tx["content"] = json.dumps(c, ensure_ascii=False)
    for k in FONT_KEYS:
        tx[k] = copy.deepcopy(ref_tx[k])

changed = []
for role, b in P["text"].items():
    for tx in b["materials"].get("texts", []):
        if tx.get("font_resource_id") == POPPINS or POPPINS in tx.get("content", ""):
            to_montserrat(tx); changed.append(f"font {role}")
    for m in b["materials"].get("material_animations", []):
        for i, a in enumerate(m["animations"]):
            if a.get("resource_id") == SHAKE or a.get("name") == "Shake Blur":
                na = copy.deepcopy(showing_down); na["duration"] = a["duration"]
                m["animations"][i] = na; changed.append(f"anim {role}: Shake Blur -> Showing Down")

P["transitions"].pop("Slide Left", None)
P.pop("caption", None)

# peran caption_free dari label_white
cb = copy.deepcopy(P["text"]["label_white"])
tx = cb["materials"]["texts"][0]
c = json.loads(tx["content"]); s = c["styles"][0]
s["fill"]["content"]["solid"]["color"] = [1, 1, 1]
s["size"] = 10.0
s["strokes"] = [{"content": {"render_type": "solid", "solid": {"color": [0, 0, 0]}}, "width": 0.06, "mode": 0}]
c["text"] = "CAPTION"; s["range"] = [0, 7]
tx["content"] = json.dumps(c, ensure_ascii=False)
tx.update(font_size=10.0, background_alpha=0.0, background_style=0, border_width=0.06,
          border_color="#000000ff", border_alpha=1.0, has_shadow=True, shadow_alpha=0.6)
for m in cb["materials"].get("material_animations", []):
    m["animations"] = []
cb["segment"]["clip"]["transform"] = {"x": 0.0, "y": -0.5}
P["text"]["caption_free"] = cb

# latar gelap alert_panel (bit 16 check_flag = latar tampil)
for tx in P["text"]["alert_panel"]["materials"]["texts"]:
    tx.update(background_style=2, background_color="#000000", background_alpha=0.725,
              check_flag=tx.get("check_flag", 0) | 16)
    changed.append("latar alert_panel: style 2, #000000, alpha 0.725, check_flag %d" % tx["check_flag"])
P["source_project"] = P.get("source_project", "") + " -> style-free (bebas Pro, 3 Des 2026)"

blob = json.dumps(P, ensure_ascii=False)
for bad, name in [(POPPINS, "Poppins"), (SHAKE, "Shake Blur"), (SLIDE_LEFT, "Slide Left"), (TPL, "template caption")]:
    if bad in blob:
        sys.exit(f"masih ada {name} di pack")
open(DST, "w", encoding="utf-8").write(blob)
print("\n".join(changed)); print("ditulis:", os.path.abspath(DST))
