"""Helper bersama untuk baca/tulis draft CapCut 9.8 (Windows, JSON plaintext)."""
import copy, json, os, subprocess, sys, uuid

for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8")
    except Exception:
        pass

CAPCUT_APP = os.environ.get("CAPCUT_APP", r"C:/Users/User/AppData/Local/CapCut/Apps/9.8.0.4213")
DRAFT_ROOT = os.environ.get("CAPCUT_DRAFTS", r"C:/Users/User/AppData/Local/CapCut/User Data/Projects/com.lveditor.draft")
FFMPEG = CAPCUT_APP + "/ffmpeg.exe"
FFPROBE = CAPCUT_APP + "/ffprobe.exe"
FPS = 30


def us(t):
    """detik -> mikrodetik, dikunci ke grid frame 30 fps."""
    return int(round(round(t * FPS) * 1_000_000 / FPS))


def sec(u):
    return round(u / 1e6, 3)


def uid():
    return str(uuid.uuid4()).upper()


def load(p):
    with open(p, encoding="utf-8") as fh:
        return json.load(fh)


def dump_json(obj, p):
    blob = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    json.loads(blob)
    with open(p, "w", encoding="utf-8") as fh:
        fh.write(blob)


def index(draft):
    """id -> (kategori material, material)."""
    out = {}
    for k, v in draft["materials"].items():
        if isinstance(v, list):
            for m in v:
                if isinstance(m, dict) and "id" in m:
                    out[m["id"]] = (k, m)
    return out


def bundle_of(draft, seg, idx=None):
    """Kumpulkan segmen + semua material yang dirujuknya (termasuk rujukan bersarang
    seperti text_templates.text_info_resources) -> {"segment":..., "materials":{kat:[...]}}."""
    idx = idx or index(draft)
    seen, mats = set(), {}

    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == "id":
                    continue
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
        elif isinstance(o, str) and o in idx and o not in seen:
            seen.add(o)
            k, m = idx[o]
            mats.setdefault(k, []).append(copy.deepcopy(m))
            walk(m)

    walk(seg)
    return {"segment": copy.deepcopy(seg), "materials": mats}


def clone_bundle(b, draft):
    """Salin bundle ke draft dengan id baru (semua rujukan silang ikut diganti).
    Return (segment, {kat: [material baru]})."""
    ids = {b["segment"]["id"]}
    for v in b["materials"].values():
        for m in v:
            ids.add(m["id"])
    remap = {i: uid() for i in ids}

    def rw(o):
        if isinstance(o, dict):
            return {k: rw(v) for k, v in o.items()}
        if isinstance(o, list):
            return [rw(v) for v in o]
        if isinstance(o, str) and o in remap:
            return remap[o]
        return o

    seg = rw(b["segment"])
    new = {}
    for k, v in b["materials"].items():
        for m in v:
            m2 = rw(m)
            draft["materials"].setdefault(k, []).append(m2)
            new.setdefault(k, []).append(m2)
    return seg, new


def probe(path):
    r = subprocess.run([FFPROBE, "-v", "error", "-show_streams", "-show_format", "-of", "json", path],
                       capture_output=True, text=True, check=True)
    j = json.loads(r.stdout)
    v = next((s for s in j["streams"] if s["codec_type"] == "video"), None)
    a = any(s["codec_type"] == "audio" for s in j["streams"])
    w = h = rot = 0
    if v:
        for sd in v.get("side_data_list", []) or []:
            if "rotation" in sd:
                rot = int(sd["rotation"])
        rot = rot or int(v.get("tags", {}).get("rotate", 0) or 0)
        w, h = v["width"], v["height"]
        if abs(rot) in (90, 270):
            w, h = h, w
    dur = float(j["format"].get("duration") or 0)
    return dict(w=w, h=h, rot=rot, audio=a, dur=dur)


def text_of(mat):
    try:
        return json.loads(mat["content"])["text"]
    except Exception:
        return mat.get("content", "")


def capcut_running():
    out = subprocess.run(["tasklist"], capture_output=True, text=True).stdout.lower()
    return "capcut" in out
