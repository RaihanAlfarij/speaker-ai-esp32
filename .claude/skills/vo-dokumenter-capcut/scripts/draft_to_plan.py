"""Ubah draft CapCut yang sudah jadi menjadi plan JSON (format input build_draft.py).

Dipakai untuk: (1) mendokumentasikan episode final sebagai contoh, (2) menyalin struktur episode
lama sebagai titik awal episode baru, (3) uji bolak-balik builder.

Pakai:  python -I draft_to_plan.py "<nama project CapCut>" [--media-root DIR] [--out plan.json]
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import DRAFT_ROOT, load, index, text_of, sec, dump_json

HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
PROJECT = args[0]
opt = lambda k, dflt=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else dflt
OUT = opt("--out", os.path.join(HERE, "..", "assets", "plan.json"))
PACK = load(opt("--style", os.path.join(HERE, "..", "assets", "style-ep6.json")))

PDIR = PROJECT if os.path.isdir(PROJECT) else f"{DRAFT_ROOT}/{PROJECT}"
draft = load(PDIR + "/draft_content.json")
idx = index(draft)
paths = [m["path"] for m in draft["materials"]["videos"] if m.get("path")]
MEDIA_ROOT = opt("--media-root", os.path.dirname(paths[0]) if paths else "")


def rel(p):
    p = p.replace("\\", "/")
    root = MEDIA_ROOT.replace("\\", "/").rstrip("/") + "/"
    return p[len(root):] if p.startswith(root) else p


def sig(mat):
    """Tanda gaya teks untuk mencocokkan peran."""
    c = json.loads(mat["content"])["styles"][0]
    return (c.get("font", {}).get("path", "").split("/")[-2:][0], mat.get("background_style"),
            (mat.get("background_color") or "").lower(), round(float(mat.get("background_alpha") or 0), 2),
            bool(mat.get("has_shadow")), round(float(c.get("size", 0))))


ROLE_SIG = {}
for role, b in PACK["text"].items():
    m = next(x for x in b["materials"]["texts"])
    ROLE_SIG[role] = sig(m)


def role_of(mat):
    s = sig(mat)
    best = max(ROLE_SIG, key=lambda r: sum(a == b for a, b in zip(ROLE_SIG[r], s)))
    return best


def anims(seg):
    out = []
    for r in seg.get("extra_material_refs", []):
        k, m = idx.get(r, ("", {}))
        if k == "material_animations":
            out += [f"{a['type']}:{a['name']}" for a in m.get("animations", []) if a.get("name")]
    return out


def kfs(seg):
    # CapCut menyimpan waktu keyframe = detik di file sumber; plan = detik dari awal klip.
    # Nilai negatif = titik di luar klip (draft lama yang ditulis builder sebelum 16 Des 2026).
    src, speed = (seg.get("source_timerange") or {}).get("start", 0), float(seg.get("speed") or 1)
    return [{"prop": c["property_type"],
             "points": [[round((k["time_offset"] - src) / speed / 1e6, 4), *[round(v, 5) for v in k["values"]]]
                        for k in c["keyframe_list"]]} for c in seg.get("common_keyframes") or []]


def tr(seg):
    a = seg["target_timerange"]["start"]
    return sec(a), sec(a + seg["target_timerange"]["duration"])


plan = {"version": 1, "project": os.path.basename(PROJECT.rstrip("/\\")), "media_root": MEDIA_ROOT, "duration": sec(draft["duration"]),
        "video": [], "overlay": [], "texts": [], "captions": [], "vo": [], "sfx": [], "music": []}
text_tracks = 0
for t in draft["tracks"]:
    if t["type"] == "video":
        key = "overlay" if t.get("flag") == 2 else "video"
        for sg in t["segments"]:
            m = idx[sg["material_id"]][1]
            refs = [idx[r] for r in sg["extra_material_refs"] if r in idx]
            a, b = tr(sg)
            item = {"t": a, "end": b, "file": rel(m["path"]), "src": sec((sg.get("source_timerange") or {}).get("start", 0)),
                    "speed": sg.get("speed", 1.0), "vol": round(sg.get("volume", 0), 4),
                    "grade": any(k == "effects" and x.get("type") == "saturation" for k, x in refs)}
            cl = sg["clip"]
            if abs(cl["scale"]["x"] - 1) > 1e-4: item["scale"] = round(cl["scale"]["x"], 5)
            if cl["transform"]["x"]: item["x"] = round(cl["transform"]["x"], 5)
            if cl["transform"]["y"]: item["y"] = round(cl["transform"]["y"], 5)
            if sg.get("common_keyframes"): item["keyframes"] = kfs(sg)
            trn = [x["name"] for k, x in refs if k == "transitions"]
            if trn: item["transition"] = trn[0]
            plan[key].append(item)
    elif t["type"] == "text":
        if t.get("attribute") == 2:          # track tersembunyi -> abaikan
            continue
        text_tracks += 1
        for sg in t["segments"]:
            k, m = idx[sg["material_id"]]
            a, b = tr(sg)
            xy = sg["clip"]["transform"]
            if k == "text_templates":
                tm = idx[m["text_info_resources"][0]["text_material_id"]][1]
                plan["captions"].append({"t": a, "end": b, "text": text_of(tm), "y": round(xy["y"], 4),
                                         "words": tm.get("words")})
                continue
            c = json.loads(m["content"])
            item = {"role": role_of(m), "t": a, "end": b, "text": c["text"], "y": round(xy["y"], 4),
                    "track": f"text{text_tracks}"}
            if xy["x"]: item["x"] = round(xy["x"], 4)
            if len(c["styles"]) > 1:
                u16 = c["text"].encode("utf-16-le")
                base = c["styles"][0]
                item["runs"] = []
                for s in c["styles"]:
                    run = [u16[s["range"][0] * 2:s["range"][1] * 2].decode("utf-16-le"),
                           s["fill"]["content"]["solid"]["color"]]
                    extra = {k: v for k, v in s.items() if k not in ("range", "fill") and base.get(k) != v}
                    if extra:
                        run.append(extra)          # atribut gaya lain yang beda dari gaya dasar
                    item["runs"].append(run)
            item["anim"] = anims(sg)
            plan["texts"].append(item)
    elif t["type"] == "audio":
        for sg in t["segments"]:
            m = idx[sg["material_id"]][1]
            a, b = tr(sg)
            item = {"t": a, "end": b, "src": sec(sg["source_timerange"]["start"]), "vol": round(sg["volume"], 4)}
            fades = [idx[r][1] for r in sg["extra_material_refs"] if idx.get(r, ("",))[0] == "audio_fades"]
            if fades and (fades[0]["fade_in_duration"] or fades[0]["fade_out_duration"]):
                item["fade_in"] = sec(fades[0]["fade_in_duration"]); item["fade_out"] = sec(fades[0]["fade_out_duration"])
            if m.get("type") == "extract_music":
                item["file"] = rel(m["path"]); plan["vo"].append(item)
            else:
                item["name"] = m["name"]
                (plan["music"] if sg["target_timerange"]["duration"] > 20e6 else plan["sfx"]).append(item)

dump_json(plan, OUT)
# versi terbaca manusia
with open(OUT, "w", encoding="utf-8") as fh:
    json.dump(plan, fh, ensure_ascii=False, indent=1)
print(f"plan: {len(plan['video'])} shot, {len(plan['overlay'])} overlay, {len(plan['texts'])} teks, "
      f"{len(plan['captions'])} caption, {len(plan['vo'])} VO, {len(plan['sfx'])} SFX, {len(plan['music'])} musik -> {os.path.abspath(OUT)}")
