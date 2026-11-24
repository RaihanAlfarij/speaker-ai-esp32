"""QC hasil export: gambar, warna, loudness, SFX vs VO, cakupan caption, dan contact sheet.

Pakai:  python -I qc_export.py "<project CapCut>" "<path export.mp4>" [--out DIR]
Hasil: ringkasan di stdout + <out>/sheet_shots.jpg dan <out>/sheet_text.jpg untuk dilihat.
Target: lihat reference/resep-ep6.md bagian "Target QC".
"""
import json, os, re, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import DRAFT_ROOT, FFMPEG, load, index

args = [a for a in sys.argv[1:] if not a.startswith("--")]
PROJECT, VIDEO = args[0], args[1]
OUT = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else os.path.join(os.path.dirname(VIDEO), "_qc")
os.makedirs(OUT, exist_ok=True)
PDIR = PROJECT if os.path.isdir(PROJECT) else f"{DRAFT_ROOT}/{PROJECT}"
d = load(PDIR + "/draft_content.json")
idx = index(d)
W, H = 1080, 1920


def grab(t):
    o = subprocess.run([FFMPEG, "-v", "error", "-ss", f"{t:.3f}", "-i", VIDEO, "-frames:v", "1",
                        "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return np.frombuffer(o, np.uint8).reshape(H, W, 3)


def rng(sg):
    a = sg["target_timerange"]["start"] / 1e6
    return a, a + sg["target_timerange"]["duration"] / 1e6


vtracks = [t for t in d["tracks"] if t["type"] == "video"]
main = vtracks[0]["segments"]
over = [s for t in vtracks[1:] for s in t["segments"]]

# ---------- 1. gambar & warna per shot ----------
print("== GAMBAR & WARNA (area tengah, tanpa zona teks) ==")
print(f"{'#':>2} {'mulai':>6} {'dur':>4} {'luma':>5} {'sat':>5} {'R-B':>6} {'tajam':>6}  file")
rows, thumbs = [], []
for i, sg in enumerate(main):
    a, b = rng(sg); t = (a + b) / 2
    name = idx[sg["material_id"]][1].get("material_name", "")
    for o in over:
        oa, ob = rng(o)
        if oa <= t < ob:
            name += " [+overlay " + idx[o["material_id"]][1].get("material_name", "") + "]"
    im = grab(t)
    c = im[480:1250, 100:980].astype(np.float32) / 255
    R, G, B = c[..., 0], c[..., 1], c[..., 2]
    Y = 0.2126 * R + 0.7152 * G + 0.0722 * B
    mx, mn = c.max(2), c.min(2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0).mean()
    g = Y * 255
    lap = (g[1:-1, 1:-1] * 4 - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:]).var()
    graded = any(idx.get(r, ("", {}))[1].get("type") == "saturation" for r in sg["extra_material_refs"])
    rows.append((a, b - a, Y.mean(), sat, R.mean() - B.mean(), lap, name, graded))
    thumbs.append(Image.fromarray(im).resize((216, 384)))
real = [r for r in rows if r[7]]
mw = np.median([r[4] for r in real]) if real else 0
for i, (a, du, y, s, rb, lap, n, gr) in enumerate(rows):
    flag = []
    if gr and abs(rb - mw) > 0.15: flag.append("WARNA beda")
    if gr and lap < 30: flag.append("LEMBUT/blur?")
    if y < 0.12 and gr: flag.append("gelap")
    print(f"{i+1:2d} {a:6.2f} {du:4.1f} {y:5.2f} {s:5.2f} {rb:+6.3f} {lap:6.0f}  {n}  {' '.join(flag)}")
print(f"median R-B klip footage = {mw:+.3f} (makin positif = makin hangat)")
durs = [r[1] for r in rows]
print(f"shot: {len(rows)}, rata-rata {np.mean(durs):.2f} dtk, terpanjang {max(durs):.2f} dtk")
cols = 9
sh = Image.new("RGB", (cols * 220, ((len(thumbs) + cols - 1) // cols) * 388), "white")
for i, t in enumerate(thumbs):
    sh.paste(t, ((i % cols) * 220, (i // cols) * 388))
sh.save(os.path.join(OUT, "sheet_shots.jpg"), quality=85)

# ---------- 2. loudness ----------
print("\n== AUDIO ==")
r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", VIDEO, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); LRA = float(re.findall(r"LRA:\s+(-?[\d.]+) LU", r)[-1])
TP = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
ok = lambda c: "OK" if c else "PERLU DIBENAHI"
print(f"Integrated {I} LUFS (target -14 ±1) {ok(abs(I + 14) <= 1)} | True peak {TP} dBTP (≤ -1) {ok(TP <= -1)} | LRA {LRA} LU (≤ 7) {ok(LRA <= 7)}")

wav = os.path.join(OUT, "_audio16k.wav")
subprocess.run([FFMPEG, "-v", "error", "-y", "-i", VIDEO, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav], check=True)
w = wave.open(wav); sr = w.getframerate()
E = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0
w.close()
HOP = 0.05
k = int(sr * HOP); n = len(E) // k
EE = 20 * np.log10(np.sqrt((E[:n * k].reshape(n, k) ** 2).mean(1)) + 1e-9)

# rekonstruksi VO saja dari file sumber (tanpa olahan CapCut) untuk tahu kapan VO bicara
atracks = [t for t in d["tracks"] if t["type"] == "audio"]
vo_segs = [s for t in atracks for s in t["segments"] if idx[s["material_id"]][1].get("type") == "extract_music"]
VE = np.full(n, -120.0)
cache = {}
for sg in vo_segs:
    p = idx[sg["material_id"]][1]["path"]
    if p not in cache:
        tmp = os.path.join(OUT, f"_vo{len(cache)}.wav")
        subprocess.run([FFMPEG, "-v", "error", "-y", "-i", p, "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", tmp], check=True)
        ww = wave.open(tmp); cache[p] = np.frombuffer(ww.readframes(ww.getnframes()), np.int16) / 32768.0; ww.close()
    a, b = rng(sg); s0 = sg["source_timerange"]["start"] / 1e6
    for i in range(int(a / HOP), min(n, int(b / HOP))):
        j = int((s0 + i * HOP - a) * sr)
        x = cache[p][j:j + k]
        if len(x):
            VE[i] = 20 * np.log10(np.sqrt((x ** 2).mean()) * sg["volume"] + 1e-9)
speech = VE > -35
quiet = VE < -55
vo_lvl = np.median(EE[speech]) if speech.any() else float("nan")
bed = np.median(EE[quiet]) if quiet.any() else float("nan")
print(f"VO saat bicara (di export) {vo_lvl:.1f} dB RMS | musik+SFX saat VO diam {bed:.1f} dB -> selisih {vo_lvl - bed:.1f} dB (saran 10–15)")
print("Konsistensi VO per potongan (median dB saat bicara):",
      " ".join(f"{rng(s)[0]:.1f}s:{np.median(EE[int(rng(s)[0]/HOP):int(rng(s)[1]/HOP)][speech[int(rng(s)[0]/HOP):int(rng(s)[1]/HOP)]]):.1f}"
               for s in vo_segs if speech[int(rng(s)[0]/HOP):int(rng(s)[1]/HOP)].any()))
print("SFX (puncak di export dibanding puncak VO sekitar [p90]; saran ≤ +3 dB):")
for t in atracks:
    for sg in t["segments"]:
        m = idx[sg["material_id"]][1]
        if m.get("type") == "extract_music" or sg["target_timerange"]["duration"] > 20e6:
            continue
        a, b = rng(sg); i0, i1 = int(a / HOP), min(n - 1, int(b / HOP) + 1)
        pk = EE[i0:i1].max()
        near = VE[max(0, i0 - 20):i1 + 20]; near = near[near > -35]
        win = EE[max(0, i0 - 40):i1 + 40][VE[max(0, i0 - 40):i1 + 40] > -35]
        ref = np.percentile(win, 90) if len(win) else np.percentile(EE[speech], 90)
        diff = pk - ref
        print(f"  {a:6.2f} vol {sg['volume']:.2f} {diff:+5.1f} dB {'TERLALU KERAS' if diff > 3 else ''}  {m['name'][:45]}")
pk = np.abs(E); top = int(np.argmax(pk))
print(f"Sampel terkeras: {20*np.log10(pk[top]+1e-9):.2f} dBFS di {top/sr:.2f} dtk")

# ---------- 3. cakupan teks ----------
print("\n== TEKS ==")
cov = np.zeros(n, bool)
text_times = []
for t in d["tracks"]:
    if t["type"] != "text" or t.get("attribute") == 2:
        continue
    for sg in t["segments"]:
        a, b = rng(sg); cov[int(a / HOP):int(b / HOP) + 1] = True
        text_times.append((a + b) / 2)
unc, i = speech & ~cov, 0
holes = []
while i < n:
    if unc[i]:
        j = i
        while j < n and unc[j]: j += 1
        if j - i >= 3: holes.append(f"{i*HOP:.2f}-{j*HOP:.2f}")
        i = j
    else:
        i += 1
print("VO bicara tanpa teks/caption (≥0,15 dtk):", holes or "tidak ada")
cap = [s for t in d["tracks"] if t["type"] == "text" for s in t["segments"] if idx[s["material_id"]][0] == "text_templates"]
if cap:
    print(f"caption: {len(cap)} potong, posisi y = {sorted({round(s['clip']['transform']['y'], 2) for s in cap})} (zona aman: y ≥ -0.6)")
pick = sorted(set(round(x, 1) for x in text_times))
step = max(1, len(pick) // 16)
ims = []
for tt in pick[::step][:16]:
    im = Image.fromarray(grab(tt)).resize((324, 576)); ImageDraw.Draw(im).text((6, 6), f"{tt}s", fill="red"); ims.append(im)
sh = Image.new("RGB", (8 * 328, ((len(ims) + 7) // 8) * 580), "white")
for i, im in enumerate(ims):
    sh.paste(im, ((i % 8) * 328, (i // 8) * 580))
sh.save(os.path.join(OUT, "sheet_text.jpg"), quality=88)
for f in os.listdir(OUT):
    if f.startswith("_") and f.endswith(".wav"):
        os.remove(os.path.join(OUT, f))
print("\ncontact sheet:", os.path.join(OUT, "sheet_shots.jpg"), "|", os.path.join(OUT, "sheet_text.jpg"))
