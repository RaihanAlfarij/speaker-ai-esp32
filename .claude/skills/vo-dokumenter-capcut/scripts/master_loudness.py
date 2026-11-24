"""Mastering loudness setelah export CapCut: loudnorm dua tahap ke -14 LUFS / true peak -1 dBTP.
Video di-copy tanpa re-encode (gambar tidak berubah); hanya audio yang diproses ulang (AAC 320k).

Pakai:  python -I master_loudness.py "<export.mp4>" [--out "<hasil.mp4>"] [--I -14] [--TP -1.0]
Hasil default: "<nama> - master.mp4" di folder yang sama. File asli tidak disentuh.
"""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import FFMPEG

args = [a for a in sys.argv[1:] if not a.startswith("--")]
opt = lambda k, dflt=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else dflt
SRC = args[0]
I, TP, LRA = float(opt("--I", -14)), float(opt("--TP", -1.0)), 7
OUT = opt("--out", os.path.splitext(SRC)[0] + " - master.mp4")
if os.path.abspath(OUT) == os.path.abspath(SRC):
    sys.exit("output tidak boleh sama dengan input")
# AAC menambah overshoot kecil -> target loudnorm dibuat 0,5 dB lebih rendah dari batas TP
TP_TARGET = TP - 0.5


def measure(path):
    r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", path, "-vn", "-af", "ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    g = lambda p: float(re.findall(p, r)[-1])
    return g(r"I:\s+(-?[\d.]+) LUFS"), g(r"Peak:\s+(-?[\d.]+) dBFS"), g(r"LRA:\s+(-?[\d.]+) LU")


i0, tp0, lra0 = measure(SRC)
print(f"sebelum : {i0} LUFS | TP {tp0} dBTP | LRA {lra0} LU")

# tahap 1: analisis
r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", SRC, "-vn", "-af",
                    f"loudnorm=I={I}:TP={TP_TARGET}:LRA={LRA}:print_format=json", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
st = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
# tahap 2: terapkan dengan nilai terukur (mode linear bila memungkinkan)
af = (f"loudnorm=I={I}:TP={TP_TARGET}:LRA={LRA}:measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
      f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}:"
      f"linear=true:print_format=summary,aresample=48000")
subprocess.run([FFMPEG, "-v", "error", "-y", "-i", SRC, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
                "-af", af, "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", OUT],
               check=True)

i1, tp1, lra1 = measure(OUT)
ok = abs(i1 - I) <= 1 and tp1 <= TP and lra1 <= 7
print(f"sesudah : {i1} LUFS | TP {tp1} dBTP | LRA {lra1} LU -> {'LOLOS' if ok else 'BELUM LOLOS'}")
print("hasil   :", OUT)
sys.exit(0 if ok else 1)
