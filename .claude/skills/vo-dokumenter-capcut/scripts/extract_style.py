"""Ekstrak "style pack" dari draft referensi (default: EP 6 final) ke assets/style-ep6.json.

Style pack = salinan segmen + material CapCut asli untuk tiap peran (teks judul, caption,
klip ber-grading, VO, musik, SFX, transisi). Builder menyalin bundle ini lalu hanya mengganti
isi/waktu, jadi font, warna, animasi, efek, dan grading persis sama dengan referensi.

Pakai:  python -I extract_style.py ["<nama project CapCut>"] [--out path]
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import DRAFT_ROOT, load, index, bundle_of, text_of, dump_json

HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
PROJECT = args[0] if args else "EP 6 + Claude Edit"
OUT = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else os.path.join(HERE, "..", "assets", "style-ep6.json")

# peran teks -> potongan teks penanda di draft referensi EP 6
TEXT_ROLES = {
    "label_white": "HARI KE-6",          # pil putih kecil, Montserrat Bold 12, teks hitam
    "sub_white": "DARI NOL",             # pil putih, muncul di bawah judul
    "title_yellow": "BIKIN ASISTEN",     # pil kuning #FFDC00, Poppins Bold 16, bayangan
    "name_label": "NAMANYA",             # label kecil di atas nama
    "name_big": "JASON",                 # nama karakter, pil kuning, Poppins 34
    "quote": "dan itu bukan",            # kalimat kutipan, pil amber transparan, 1 kata disorot hitam
    "alert_label": "OTAKNYA MASIH",      # pil kuning kecil di atas panel peringatan
    "alert_panel": "NUMPANG DI",         # panel gelap #0B0F14, baris 2 merah
    "cta": "FOLLOW",                     # pil kuning CTA
    "cta_sub": "biar tau",               # pil putih di bawah CTA
}

d = load(f"{DRAFT_ROOT}/{PROJECT}/draft_content.json")
idx = index(d)
pack = {"source_project": PROJECT, "text": {}, "caption": None, "video": {}, "audio": {}, "sfx": {},
        "transitions": {}, "music": {}}

for t in d["tracks"]:
    for sg in t["segments"]:
        kind, mat = idx[sg["material_id"]]
        refs = [idx[r] for r in sg.get("extra_material_refs", []) if r in idx]
        if t["type"] == "text":
            if kind == "texts":
                txt = text_of(mat)
                for role, key in TEXT_ROLES.items():
                    if role not in pack["text"] and key in txt:
                        pack["text"][role] = bundle_of(d, sg, idx)
            elif kind == "text_templates" and pack["caption"] is None:
                pack["caption"] = bundle_of(d, sg, idx)
        elif t["type"] == "video":
            graded = any(k == "effects" and m.get("type") == "saturation" for k, m in refs)
            for k, m in refs:
                if k == "transitions" and m["name"] not in pack["transitions"]:
                    pack["transitions"][m["name"]] = m
            if t.get("flag") == 2 and not graded and "overlay_plain" not in pack["video"]:
                pack["video"]["overlay_plain"] = bundle_of(d, sg, idx)
            role = "graded" if graded else "plain"
            if role not in pack["video"] and t.get("flag") == 0 and not sg.get("common_keyframes") \
                    and not any(k == "transitions" for k, _ in refs):
                pack["video"][role] = bundle_of(d, sg, idx)
        elif t["type"] == "audio":
            name = mat.get("name", "")
            b = bundle_of(d, sg, idx)
            # efek suara AI (vocal_beautify) menunjuk file olahan di folder project lama -> buang
            b["materials"].pop("vocal_beautifys", None)
            b["segment"]["extra_material_refs"] = [r for r in b["segment"]["extra_material_refs"]
                                                  if idx.get(r, ("",))[0] != "vocal_beautifys"]
            if mat.get("type") == "extract_music" and "vo" not in pack["audio"]:
                pack["audio"]["vo"] = b
            elif mat.get("type") in ("music", "sound"):  # "sound" = SFX library CapCut baru (mis. slap EP 09)
                lib = "music" if sg["target_timerange"]["duration"] > 20e6 else "sfx"
                if name not in pack[lib]:
                    pack[lib][name] = b

for b in [*pack["video"].values()]:
    b["segment"]["common_keyframes"] = []

missing = [r for r in TEXT_ROLES if r not in pack["text"]]
print("peran teks:", sorted(pack["text"]), "| hilang:", missing)
print("caption template:", bool(pack["caption"]), "| video:", sorted(pack["video"]))
print("audio:", sorted(pack["audio"]), "| musik:", list(pack["music"]), "| sfx:", len(pack["sfx"]))
print("transisi:", list(pack["transitions"]))
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
dump_json(pack, OUT)
print("ditulis:", os.path.abspath(OUT), f"({os.path.getsize(OUT)//1024} KB)")
