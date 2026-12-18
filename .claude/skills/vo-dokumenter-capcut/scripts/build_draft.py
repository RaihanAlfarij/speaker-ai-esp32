"""Bangun timeline CapCut dari plan JSON + style pack, langsung ke file draft.

Pakai:
  python -I build_draft.py "<project CapCut>" --plan plan.json            # dry run -> ./out
  python -I build_draft.py "<project CapCut>" --plan plan.json --write    # tulis ke CapCut
Opsi: --style assets/style-ep6.json   --replace (izinkan menimpa draft yang sudah berisi)
      "<project>" boleh berupa path folder project (untuk uji).

Syarat tulis: CapCut tertutup. Folder project otomatis di-backup ke <media_root>/_backup-draft/.
"""
import copy, json, os, shutil, sys, time, uuid
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import (DRAFT_ROOT, load, dump_json, uid, us, probe, clone_bundle, capcut_running)

HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
opt = lambda k, dflt=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else dflt
PROJECT = args[0]
PDIR = PROJECT if os.path.isdir(PROJECT) else f"{DRAFT_ROOT}/{PROJECT}"
PLAN = load(opt("--plan"))
PACK = load(opt("--style", os.path.join(HERE, "..", "assets", "style-ep6.json")))
WRITE, REPLACE = "--write" in sys.argv, "--replace" in sys.argv
OUT = opt("--out", os.path.join(HERE, "out"))
args = [a for a in args if a not in (opt("--plan"), opt("--style"), opt("--out"))]
MEDIA = PLAN["media_root"].replace("\\", "/").rstrip("/")

draft = load(PDIR + "/draft_content.json")
if draft["tracks"] and not REPLACE:
    sys.exit("draft sudah berisi track. Pakai --replace kalau memang mau ditimpa (backup otomatis).")
M = draft["materials"]
for k, v in list(M.items()):
    if isinstance(v, list):
        M[k] = []

# pustaka animasi teks (nama -> entri) dari semua peran di style pack
ANIM_LIB = {}
for b in [*PACK["text"].values()]:
    for m in b["materials"].get("material_animations", []):
        for a in m["animations"]:
            ANIM_LIB.setdefault(f"{a['type']}:{a['name']}", a)

info_cache = {}
def info(path):
    if path not in info_cache:
        info_cache[path] = probe(path)
    return info_cache[path]

def fpath(f):
    return f if (":" in f or f.startswith("/")) else f"{MEDIA}/{f}"

def main_mat(seg, new, cat):
    return next(m for m in new[cat] if m["id"] == seg["material_id"])

def kf(prop, pts, src=0.0, speed=1.0):
    # plan: detik dari awal klip; CapCut: detik di FILE SUMBER (terbukti 16 Des 2026, EP 10/11)
    return {"id": uid(), "material_id": "", "property_type": prop,
            "keyframe_list": [{"id": uid(), "curveType": "Line", "graphID": "",
                               "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
                               "time_offset": int(round((src + p[0] * speed) * 1e6)), "values": [float(v) for v in p[1:]],
                               "string_value": ""} for p in pts]}

def set_time(seg, t, end, src=None, speed=1.0):
    seg["target_timerange"] = {"start": us(t), "duration": us(end) - us(t)}
    if src is not None:
        seg["source_timerange"] = {"start": int(round(src * 1e6)),
                                   "duration": int(round((us(end) - us(t)) * speed))}

def fade_ref(fi, fo):
    tpl = next(iter(PACK["music"].values()))["materials"]["audio_fades"][0]
    f = copy.deepcopy(tpl); f.update(id=uid(), fade_in_duration=us(fi), fade_out_duration=us(fo))
    M.setdefault("audio_fades", []).append(f)
    return f["id"]

report, problems = [], []

# ---------- video ----------
def video_seg(it, overlay=False):
    role = "graded" if it.get("grade", True) else "plain"
    seg, new = clone_bundle(PACK["video"][role], draft)
    p = fpath(it["file"]); inf = info(p)
    photo = p.lower().endswith((".jpg", ".jpeg", ".png"))
    mat = main_mat(seg, new, "videos")
    mat.update(path=p, material_name=os.path.basename(p), width=inf["w"], height=inf["h"],
               type="photo" if photo else "video", has_audio=bool(inf["audio"]) and not photo,
               duration=10_800_000_000 if photo else int(round(inf["dur"] * 1e6)), local_material_id="")
    speed = float(it.get("speed", 1.0))
    set_time(seg, it["t"], it["end"], 0 if photo else it.get("src", 0), speed)
    if not photo and seg["source_timerange"]["start"] + seg["source_timerange"]["duration"] > mat["duration"] + 40_000:
        problems.append(f"{it['file']} @{it.get('src')}: lewat durasi file")
    seg["speed"] = speed
    for m in new.get("speeds", []):
        m["speed"] = speed
    vol = float(it.get("vol", 0.0))
    seg["volume"] = vol; seg["last_nonzero_volume"] = vol if vol > 0 else 1.0
    sc = float(it.get("scale", 1.0))
    seg["clip"]["scale"] = {"x": sc, "y": sc}
    seg["clip"]["transform"] = {"x": float(it.get("x", 0.0)), "y": float(it.get("y", 0.0))}
    seg["common_keyframes"] = [kf(k["prop"], k["points"], 0.0 if photo else float(it.get("src", 0)), speed) for k in it.get("keyframes", [])]
    seg["keyframe_refs"] = []
    if overlay:
        seg["render_index"] = PACK["video"]["overlay_plain"]["segment"].get("render_index", 2)
        seg["track_render_index"] = 1
    if it.get("transition"):
        t = copy.deepcopy(PACK["transitions"][it["transition"]]); t["id"] = uid()
        M.setdefault("transitions", []).append(t); seg["extra_material_refs"].append(t["id"])
    report.append(f"{'OV' if overlay else 'V '} {it['t']:6.2f}-{it['end']:6.2f} {it['file']} @{it.get('src', 0)}")
    return seg

def track(ttype, segs, flag=0):
    return {"id": uid(), "type": ttype, "flag": flag, "attribute": 0, "name": "", "is_default_name": True,
            "segments": segs}

tracks = [track("video", [video_seg(i) for i in PLAN["video"]])]
if PLAN.get("overlay"):
    ov_tracks = {}                        # "track" opsional per overlay (mis. "ov1"/"ov2") kalau dua overlay tampil bersamaan (EP 12)
    for i in PLAN["overlay"]:
        ov_tracks.setdefault(i.get("track", "ov1"), []).append(video_seg(i, True))
    tracks += [track("video", v, flag=2) for _, v in sorted(ov_tracks.items())]

# ---------- teks ----------
def u16len(s):
    return len(s.encode("utf-16-le")) // 2

def text_seg(it):
    seg, new = clone_bundle(PACK["text"][it["role"]], draft)
    mat = main_mat(seg, new, "texts")
    c = json.loads(mat["content"])
    base = c["styles"][0]
    runs = it.get("runs") or [[it["text"], None]]
    styles, pos = [], 0
    for run in runs:
        txt, col = run[0], run[1]
        s = copy.deepcopy(base); n = u16len(txt)
        if len(run) > 2:
            s.update(copy.deepcopy(run[2]))
        s["range"] = [pos, pos + n]; pos += n
        if col is not None:
            s["fill"]["content"]["solid"]["color"] = col
        if it.get("size"):
            s["size"] = float(it["size"])
        styles.append(s)
    text = "".join(r[0] for r in runs)
    mat["content"] = json.dumps({"styles": styles, "text": text}, ensure_ascii=False)
    if it.get("size"):
        mat["font_size"] = float(it["size"])
    if it.get("anim"):
        for am in new.get("material_animations", []):
            am["animations"] = [copy.deepcopy(ANIM_LIB[a]) for a in it["anim"] if a in ANIM_LIB]
            missing = [a for a in it["anim"] if a not in ANIM_LIB]
            if missing:
                problems.append(f"animasi tidak ada di style pack: {missing}")
    set_time(seg, it["t"], it["end"])
    seg["clip"]["transform"] = {"x": float(it.get("x", 0.0)), "y": float(it["y"])}
    report.append(f"T  {it['t']:6.2f}-{it['end']:6.2f} [{it['role']}] {text!r}")
    return seg

def caption_seg(it):
    seg, new = clone_bundle(PACK["caption"], draft)
    tm = new["text_templates"][0]
    tx = next(m for m in new["texts"] if m["id"] == tm["text_info_resources"][0]["text_material_id"])
    c = json.loads(tx["content"])
    s = c["styles"][0]; s["range"] = [0, u16len(it["text"])]
    tx["content"] = json.dumps({"styles": [s], "text": it["text"]}, ensure_ascii=False)
    if it.get("words"):
        tx["words"] = it["words"]
    set_time(seg, it["t"], it["end"])
    dur = seg["target_timerange"]["duration"]
    tm["text_info_resources"][0]["attach_info"]["duration"] = dur - 1
    for am in new.get("material_animations", []):
        for a in am["animations"]:
            if a["type"] == "caption":
                a["duration"] = dur - 1
    seg["clip"]["transform"] = {"x": 0.0, "y": float(it.get("y", -0.56))}
    return seg

text_tracks = {}
for it in PLAN.get("texts", []):
    text_tracks.setdefault(it.get("track", "text1"), []).append(text_seg(it))
ttracks = [track("text", sorted(v, key=lambda s: s["target_timerange"]["start"])) for _, v in sorted(text_tracks.items())]
cap_track = [track("text", [caption_seg(i) for i in PLAN["captions"]], flag=1)] if PLAN.get("captions") else []

# ---------- audio ----------
def audio_seg(it, bundle, path=None):
    seg, new = clone_bundle(bundle, draft)
    mat = main_mat(seg, new, "audios")
    if path:
        mat.update(path=path, name=os.path.basename(path), duration=int(round(info(path)["dur"] * 1e6)),
                   music_id=str(uuid.uuid4()), wave_points=[], local_material_id="")
    # style pack membawa "Isolate voice" dari EP 6: di klip lagu instrumennya hilang (EP 11) -> selalu dimatikan
    for v in new.get("vocal_separations", []):
        v.update(choice=0, removed_sounds=[], time_range=None, production_path="", final_algorithm="", enter_from="")
    set_time(seg, it["t"], it["end"], it.get("src", 0))
    if seg["source_timerange"]["start"] + seg["source_timerange"]["duration"] > mat["duration"] + 40_000:
        problems.append(f"audio {mat['name']} @{it.get('src')}: lewat durasi file")
    seg["volume"] = float(it.get("vol", 1.0)); seg["last_nonzero_volume"] = seg["volume"] or 1.0
    seg["extra_material_refs"] = [r for r in seg["extra_material_refs"]
                                  if r not in {f["id"] for f in new.get("audio_fades", [])}]
    if it.get("fade_in") or it.get("fade_out"):
        seg["extra_material_refs"].append(fade_ref(it.get("fade_in", 0), it.get("fade_out", 0)))
    return seg

# "track" opsional per item VO (mis. "vo1"/"vo2" bergantian supaya klip bisa ditarik); tanpa itu semua di satu track
vo_tracks = {}
for i in PLAN["vo"]:
    vo_tracks.setdefault(i.get("track", "vo1"), []).append(audio_seg(i, PACK["audio"]["vo"], fpath(i["file"])))
def lib(kind, name):
    if name not in PACK[kind]:
        problems.append(f"{kind} '{name}' tidak ada di style pack. Tersedia: {sorted(PACK[kind])}")
        return None
    return PACK[kind][name]
sfx = [audio_seg(i, lib("sfx", i["name"])) for i in PLAN.get("sfx", []) if lib("sfx", i["name"])]
mus = [audio_seg(i, lib("music", i["name"])) for i in PLAN.get("music", []) if lib("music", i["name"])]

# urutan track mengikuti EP 6: video, overlay, teks label, audio, teks utama, caption
tracks += ttracks[:2] + [track("audio", v) for _, v in sorted(vo_tracks.items())] + ([track("audio", sfx)] if sfx else []) \
    + ([track("audio", mus)] if mus else []) + ttracks[2:] + cap_track
for n, t in enumerate(tracks):
    for s in t["segments"]:
        s["track_render_index"] = n

end = max(s["target_timerange"]["start"] + s["target_timerange"]["duration"] for t in tracks for s in t["segments"])
draft["tracks"] = tracks
draft["duration"] = end
draft["canvas_config"] = {"ratio": "9:16", "width": 1080, "height": 1920, "background": None}
draft["fps"] = 30.0

# ---------- validasi ----------
allids = {x["id"] for v in M.values() if isinstance(v, list) for x in v if isinstance(x, dict) and "id" in x}
for t in tracks:
    for s in t["segments"]:
        if s["material_id"] not in allids: problems.append(f"material hilang di track {t['type']}")
        for r in s["extra_material_refs"]:
            if r not in allids: problems.append(f"extra ref hilang di track {t['type']}")
vs = tracks[0]["segments"]
if vs[0]["target_timerange"]["start"] != 0: problems.append("shot pertama tidak mulai di 0")
for a, b in zip(vs, vs[1:]):
    ae = a["target_timerange"]["start"] + a["target_timerange"]["duration"]
    if abs(ae - b["target_timerange"]["start"]) > 40_000:
        problems.append(f"celah/tumpuk di track video sekitar {ae/1e6:.2f}s")
for m in M.get("videos", []) + [a for a in M.get("audios", []) if a.get("type") == "extract_music"]:
    if not os.path.exists(m["path"]): problems.append(f"file tidak ada: {m['path']}")
durs = [s["target_timerange"]["duration"] / 1e6 for s in vs]
print(json.dumps({"shots": len(vs), "avg_shot": round(sum(durs) / len(durs), 2), "max_shot": round(max(durs), 2),
                  "timeline_s": round(end / 1e6, 2), "tracks": [(t["type"], len(t["segments"])) for t in tracks]}))
# aturan Raihan 16 Des 2026: tiap caption punya kata kunci kuning (peringatan saja, tidak menggagalkan)
for it in PLAN.get("texts", []):
    if it.get("role") == "caption_free" and not any(r[1] and r[1][0] > .9 and r[1][2] < .3 for r in it.get("runs") or []):
        print(f"PERINGATAN caption tanpa kata kuning: {it['t']:.2f} {it.get('text') or ''.join(r[0] for r in it.get('runs', []))!r}")
if problems:
    print("MASALAH:\n  " + "\n  ".join(problems)); sys.exit(1)

os.makedirs(OUT, exist_ok=True)
dump_json(draft, os.path.join(OUT, "draft_content.json"))
open(os.path.join(OUT, "laporan.txt"), "w", encoding="utf-8").write("\n".join(report))
if not WRITE:
    print("DRY RUN ok ->", os.path.abspath(OUT)); sys.exit(0)

# ---------- tulis ----------
if capcut_running():
    sys.exit("CapCut masih jalan — tutup dulu.")
bk = f"{MEDIA}/_backup-draft/{os.path.basename(PDIR)}_{time.strftime('%Y%m%d-%H%M%S')}"
shutil.copytree(PDIR, bk); print("backup:", bk)
targets = [PDIR + "/draft_content.json"]
tl = f"{PDIR}/Timelines/{draft['id']}"
if os.path.isdir(tl): targets.append(tl + "/draft_content.json")
for p in targets:
    dump_json(draft, p)
mp = tl + "/attachment/patch/mini_draft.json"
if os.path.exists(mp):
    mini = load(mp)
    md = mini["mini_draft_data"]["draft"]
    md["canvas_config"] = {"background": None, "height": 1920, "ratio": 3, "width": 1080}
    md["duration"] = end
    dump_json(mini, mp)

meta_p = PDIR + "/draft_meta_info.json"
meta = load(meta_p)
grp = next(g for g in meta["draft_materials"] if g["type"] == 0)
have = {v.get("file_Path") for v in grp["value"]}
tpl = {"metetype": "video", "file_Path": "", "extra_info": "", "duration": 0, "width": 0, "height": 0,
       "create_time": 0, "import_time": 0, "import_time_ms": 0, "id": "", "roughcut_time_range": {}}
tpl = copy.deepcopy(grp["value"][0]) if grp["value"] else tpl
now, new_ids = int(time.time()), []
for m in M.get("videos", []) + [a for a in M.get("audios", []) if a.get("type") == "extract_music"]:
    p = m["path"]
    if p in have: continue
    have.add(p)
    e = copy.deepcopy(tpl)
    e.update(id=str(uuid.uuid4()), file_Path=p, extra_info=os.path.basename(p),
             duration=0 if m.get("type") == "photo" else m["duration"],
             metetype={"photo": "photo", "extract_music": "music"}.get(m.get("type"), "video"),
             width=m.get("width", 0), height=m.get("height", 0), create_time=now, import_time=now,
             import_time_ms=int(time.time() * 1e6), roughcut_time_range={"duration": m["duration"], "start": 0})
    grp["value"].append(e); new_ids.append(e["id"])
meta["tm_duration"] = end
dump_json(meta, meta_p)
vs_p = PDIR + "/draft_virtual_store.json"
if os.path.exists(vs_p):
    vsj = load(vs_p)
    g1 = next((g for g in vsj["draft_virtual_store"] if g["type"] == 1), None)
    if g1 is not None:
        g1["value"] += [{"child_id": i, "parent_id": ""} for i in new_ids]
        dump_json(vsj, vs_p)
print("DITULIS ke", PDIR, "| media baru di pool:", len(new_ids))
