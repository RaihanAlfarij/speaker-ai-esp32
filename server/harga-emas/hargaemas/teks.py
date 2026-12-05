"""Alat teks murni (tanpa jaringan): angka rupiah, tanggal Indonesia, terbilang untuk suara."""
import re
from datetime import date

BULAN = {"januari": 1, "februari": 2, "maret": 3, "april": 4, "mei": 5, "juni": 6, "juli": 7,
         "agustus": 8, "september": 9, "oktober": 10, "november": 11, "desember": 12}
NAMA_BULAN = ["", "Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus",
              "September", "Oktober", "November", "Desember"]
NAMA_HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]


def rupiah(s: str):
    """'Rp 2,540,000' / 'Rp2.540.000' -> 2540000 (ambil digit saja). None bila kosong/0."""
    d = re.sub(r"\D", "", s or "")
    return int(d) if d and int(d) > 0 else None


def berat_gram(s: str):
    """'0.5' / '0,5' / '1,000' / '1.000' / '1000' -> gram (float).

    Koma/titik diikuti tepat 3 digit dianggap pemisah ribuan (1,000 gr = 1000 g),
    selain itu dianggap desimal (0,5 = 0.5). Perbaikan atas versi Artharium yang
    mengubah '1,000' menjadi 1.0.
    """
    s = (s or "").strip()
    if re.fullmatch(r"\d{1,3}([.,]\d{3})+", s):
        s = re.sub(r"[.,]", "", s)
    else:
        s = s.replace(",", ".")
    try:
        g = float(s)
    except ValueError:
        return None
    return g if g > 0 else None


def tanggal_id(teks: str):
    """'Sabtu, 05 Desember 2026 | 07:18 WIB' -> date(2026, 12, 5)."""
    m = re.search(r"(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})", teks or "")
    if not m:
        return None
    b = BULAN.get(m.group(2).lower())
    if not b:
        return None
    try:
        return date(int(m.group(3)), b, int(m.group(1)))
    except ValueError:
        return None


def jam_menit(teks: str):
    """Ambil jam:menit pertama, mis. '07:18' / '07.18' -> (7, 18)."""
    m = re.search(r"(\d{1,2})[:.](\d{2})", teks or "")
    return (int(m.group(1)), int(m.group(2))) if m else None


_SATU = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan",
         "sepuluh", "sebelas"]


def terbilang(n: int) -> str:
    """2540000 -> 'dua juta lima ratus empat puluh ribu'. Untuk dibacakan TTS."""
    n = int(n)
    if n == 0:
        return "nol"
    if n < 0:
        return "minus " + terbilang(-n)

    def t(x):
        if x == 0:
            return ""
        if x < 12:
            return _SATU[x]
        if x < 20:
            return t(x - 10) + " belas"
        if x < 100:
            return (t(x // 10) + " puluh " + t(x % 10)).strip()
        if x < 200:
            return ("seratus " + t(x - 100)).strip()
        if x < 1000:
            return (t(x // 100) + " ratus " + t(x % 100)).strip()
        if x < 2000:
            return ("seribu " + t(x - 1000)).strip()
        if x < 1_000_000:
            return (t(x // 1000) + " ribu " + t(x % 1000)).strip()
        if x < 1_000_000_000:
            return (t(x // 1_000_000) + " juta " + t(x % 1_000_000)).strip()
        if x < 1_000_000_000_000:
            return (t(x // 1_000_000_000) + " miliar " + t(x % 1_000_000_000)).strip()
        return (t(x // 1_000_000_000_000) + " triliun " + t(x % 1_000_000_000_000)).strip()

    return " ".join(t(n).split())


def gram_ucapan(g: float) -> str:
    if abs(g - 0.5) < 1e-9:
        return "setengah gram"
    if abs(g - round(g)) < 1e-9:
        return terbilang(int(round(g))) + " gram"
    return str(g).replace(".", " koma ") + " gram"


def jam_ucapan(h: int, m: int) -> str:
    if m == 0:
        return f"pukul {terbilang(h)} tepat"
    return f"pukul {terbilang(h)} lewat {terbilang(m)}"


def rp(n) -> str:
    """2540000 -> 'Rp2.540.000'."""
    return "Rp" + f"{int(n):,}".replace(",", ".") if n is not None else "-"


def tanggal_layar(d: date) -> str:
    return f"{NAMA_HARI[d.weekday()]}, {d.day} {NAMA_BULAN[d.month]} {d.year}"
