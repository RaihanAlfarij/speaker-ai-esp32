"""Mastering loudness setelah export CapCut: satu gain untuk seluruh video + limiter puncak, ke -14 LUFS / true peak -1 dBTP.
Video di-copy tanpa re-encode (gambar tidak berubah); hanya audio yang diproses ulang (AAC 320k).
Tidak memakai loudnorm: kalau puncaknya mentok, loudnorm pindah sendiri ke mode dinamis dan menaikkan bagian yang sengaja
sepi (EP 13: +5 dB di momen colok). Keseimbangan keras-pelan dicek per 0,5 dtk terhadap ekspor.

Pakai:  python -I master_loudness.py "<export.mp4>" [--out "<hasil.mp4>"] [--I -14] [--TP -1.0]
Hasil default: "<nama> - master.mp4" di folder yang sama. File asli tidak disentuh.
"""
import os, re, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import FFMPEG

args = [a for a in sys.argv[1:] if not a.startswith("--")]
opt = lambda k, dflt=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else dflt
SRC = args[0]
I, TP = float(opt("--I", -14)), float(opt("--TP", -1.0))
OUT = opt("--out", os.path.splitext(SRC)[0] + " - master.mp4")
if os.path.abspath(OUT) == os.path.abspath(SRC):
    sys.exit("output tidak boleh sama dengan input")
BATAS_GESER = 2.0   # dB; di atas ini limiter mulai mengubah keseimbangan keras-pelan


def measure(path, af=""):
    r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", path, "-vn", "-af", af + "ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    g = lambda p: float(re.findall(p, r)[-1])
    return g(r"I:\s+(-?[\d.]+) LUFS"), g(r"Peak:\s+(-?[\d.]+) dBFS"), g(r"LRA:\s+(-?[\d.]+) LU")


def rantai(gain, puncak):
    """gain rata + limiter (di 192 kHz supaya puncak antar-sampel ikut tertangkap)."""
    return (f"aresample=192000,volume={gain:.2f}dB,alimiter=limit={10 ** (puncak / 20):.4f}:attack=2:release=60:"
            f"level=false:latency=true,aresample=48000")


def level(path, n=24000):
    """RMS (dB) tiap 0,5 dtk, dua kanal digabung sebagai daya."""
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", path, "-vn", "-ac", "2", "-ar", "48000", "-f", "f32le", "-"],
                         capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2)
    x = x[:len(x) // n * n].reshape(-1, n * 2)
    return 10 * np.log10((x ** 2).mean(axis=1) + 1e-12)


i0, tp0, lra0 = measure(SRC)
print(f"sebelum : {i0} LUFS | TP {tp0} dBTP | LRA {lra0} LU")

gain, puncak = I - i0, TP - 0.5      # AAC menambah overshoot kecil -> limiter 0,5 dB di bawah batas TP
for _ in range(4):
    for _ in range(4):               # limiter memakan sedikit loudness -> gain disetel sampai pas
        beda = I - measure(SRC, rantai(gain, puncak) + ",")[0]
        if abs(beda) <= 0.1: break
        gain += beda
    subprocess.run([FFMPEG, "-v", "error", "-y", "-i", SRC, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
                    "-af", rantai(gain, puncak), "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
                    "-movflags", "+faststart", OUT], check=True)
    i1, tp1, lra1 = measure(OUT)
    if tp1 <= TP: break
    puncak -= tp1 - TP + 0.1

a, b = level(SRC), level(OUT)
k = min(len(a), len(b)); a, b = a[:k], b[:k]
isi = a > -55                        # hening digital tidak dihitung
geser = np.where(isi, b - a - gain, 0.0)
w = int(np.abs(geser).argmax())
ok = abs(i1 - I) <= 1 and tp1 <= TP and abs(geser[w]) <= BATAS_GESER
print(f"sesudah : {i1} LUFS | TP {tp1} dBTP | LRA {lra1} LU | gain rata {gain:+.1f} dB -> {'LOLOS' if ok else 'BELUM LOLOS'}")
print(f"imbang  : geseran terbesar {geser[w]:+.1f} dB di {w * 0.5:.1f} dtk (batas {BATAS_GESER:g} dB)")
if abs(geser[w]) > BATAS_GESER:
    print("          limiter kerja terlalu keras: turunkan puncak di CapCut atau pakai --I yang lebih pelan")
if lra1 > 7:
    print("          LRA > 7: wajar kalau ada bagian yang sengaja sepi, cek pakai kuping")
print("hasil   :", OUT)
sys.exit(0 if ok else 1)
