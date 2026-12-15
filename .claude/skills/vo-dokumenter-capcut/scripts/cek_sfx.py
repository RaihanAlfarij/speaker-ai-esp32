"""Audit waktu SFX di draft CapCut: PUNCAK tiap SFX (diukur dari filenya) dibandingkan dengan potongan gambar
terdekat, teks desain yang muncul, dan suara (VO / suara asli) yang sedang bunyi. Tidak menulis apa pun.

  python -I scripts/cek_sfx.py "EP 10 + Claude Edit"          (butuh numpy -> jalankan dengan venv whisper)

Aturan yang dicek (pelajaran EP 10, 14 Des 2026):
- SFX transisi (swish/swing/whoosh/gust): puncak harus jatuh di potongan gambar (±0,10 dtk). Puncak whoosh ada
  0,38-0,51 dtk SETELAH awal klip -> klipnya harus mulai lebih awal dari potongan (Raihan sendiri memajukan Deep woosh 0,5 dtk).
- SFX aksen (pop/ding/notif/slap/buzz): puncak di momen teks muncul / kata kunci (±0,10 dtk).
- Transisi yang puncaknya jatuh di tengah suara asli (Dexter/Jason, yang pelan) ditandai: bisa nutup kata.
- Dua SFX transisi < 0,45 dtk berdekatan ditandai: numpuk.
"""
import json, os, subprocess, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import DRAFT_ROOT, load, index, text_of

FF = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\Apps\9.9.0.4252\ffmpeg.exe")
TRANS = ("Swish", "Swing", "swing", "woosh", "Whoosh", "Gust", "high speed")


def peak(path, src, dur):
    r = subprocess.run([FF, "-v", "error", "-i", path, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], capture_output=True)
    x = np.frombuffer(r.stdout, np.float32); n = 80; k = len(x) // n
    if not k: return 0.0
    e = 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9)
    a, b = int(src * 100), max(int(src * 100) + 1, int((src + dur) * 100))
    return (int(np.argmax(e[a:b])) + a) / 100 - src


def main(project):
    draft = load(f"{DRAFT_ROOT}/{project}/draft_content.json"); idx = index(draft)
    sec = lambda u: u / 1e6
    cuts, texts, voice, sfx = [], [], [], []
    for ti, t in enumerate(draft["tracks"]):
        for s in t["segments"]:
            k, m = idx[s["material_id"]]
            a, d = sec(s["target_timerange"]["start"]), sec(s["target_timerange"]["duration"])
            src = sec((s.get("source_timerange") or {}).get("start", 0))
            name = m.get("name") or m.get("material_name") or ""
            if t["type"] == "video":
                cuts.append((a, ("OV " if ti else "") + name[:26]))
            elif t["type"] == "text":
                if s["clip"]["transform"].get("y") != -0.5: texts.append((a, text_of(m).replace("\n", " ")[:24]))
            elif t["type"] == "audio":
                if m.get("type") in ("extract_music", "video_original_sound"):
                    voice.append((a, a + d, name[:24]))
                elif m.get("type") in ("music", "sound") and d < 5 and os.path.exists(m.get("path", "")):
                    sfx.append(dict(t=a, peak=a + peak(m["path"], src, d), name=name, vol=s.get("volume", 1.0)))
    cuts.sort(); texts.sort(); sfx.sort(key=lambda x: x["t"])
    near = lambda L, x: min(L, key=lambda c: abs(c[0] - x)) if L else (x + 99, "")
    print(f"{'mulai':>6} {'puncak':>6}  jenis    SFX                             vol  | potong terdekat        | teks terdekat")
    prev_tr = None
    for s in sfx:
        tr = any(k in s["name"] for k in TRANS)
        c, tx = near(cuts, s["peak"]), near(texts, s["peak"])
        flag = []
        if tr and abs(c[0] - s["peak"]) > 0.10:
            flag.append(f"puncak {s['peak'] - c[0]:+.2f} dari potongan -> mulai di {s['t'] + c[0] - s['peak']:.2f}" if abs(c[0] - s["peak"]) < 0.8 else "transisi tanpa potongan")
        if not tr and abs(tx[0] - s["peak"]) > 0.10 and abs(c[0] - s["peak"]) > 0.10:
            flag.append("aksen tidak di teks/potongan")
        if tr:
            for va, vb, vn in voice:
                if va + 0.1 < s["peak"] < vb - 0.1 and vn.startswith(("Asli", "A0", "B0", "F0", "D0")):
                    flag.append(f"puncak di tengah suara asli '{vn}'")
            if prev_tr is not None and s["t"] - prev_tr < 0.45:
                flag.append("numpuk dengan transisi sebelumnya")
            prev_tr = s["t"]
        print(f"{s['t']:6.2f} {s['peak']:6.2f}  {'transisi' if tr else 'aksen   '} {s['name'][:30]:30s} {s['vol']:.2f} | "
              f"{c[0] - s['peak']:+.2f} {c[1][:18]:18s} | {tx[0] - s['peak']:+.2f} {tx[1][:20]:20s} {'<- ' + '; '.join(flag) if flag else ''}")
    print("\npotongan gambar tanpa SFX (±0,4 dtk) — tidak wajib, cek apakah sengaja:")
    for c in cuts:
        if not any(abs(s["peak"] - c[0]) < 0.4 for s in sfx):
            print(f"  {c[0]:6.2f} {c[1]}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else sys.exit("pakai: cek_sfx.py \"<nama project>\""))
