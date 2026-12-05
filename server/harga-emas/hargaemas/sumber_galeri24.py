"""galeri24.co.id/harga-emas: HTML biasa (tanpa peramban).

Satu halaman memuat beberapa bagian <div id="...">: GALERI 24 (merek Galeri24), ANTAM, UBS, dst.
Bagian ANTAM dipakai sebagai cadangan Antam resmi dan selalu diberi label "di Galeri24".
"""
import re

from . import VERSI
from .model import Baris
from .teks import rupiah, berat_gram, tanggal_id

URL = "https://galeri24.co.id/harga-emas"
UA = f"SpeakerAI/{VERSI} (harga emas pribadi; mini PC rumah)"
BAGIAN = {"GALERI 24": "galeri24", "ANTAM": "antam", "UBS": "ubs"}
RE_TANGGAL = re.compile(r"Diperbarui\s+[A-Za-z]+,\s*([^<]+)<")
RE_SEL = re.compile(r'whitespace-nowrap w-fit">([^<]*)<')


class Ditolak(Exception):
    pass


def urai(html: str):
    hasil = []
    for id_bagian, merek in BAGIAN.items():
        awal = html.find(f'<div id="{id_bagian}">')
        if awal < 0:
            raise ValueError(f"bagian {id_bagian} tidak ditemukan (struktur situs berubah?)")
        akhir = html.find('<div id="', awal + 10)
        potong = html[awal: akhir if akhir > 0 else len(html)]
        mt = RE_TANGGAL.search(potong)
        tgl = tanggal_id(mt.group(1)) if mt else None
        if not tgl:
            raise ValueError(f"tanggal bagian {id_bagian} tidak ditemukan")
        sel = [s.strip() for s in RE_SEL.findall(potong)]
        for i in range(0, len(sel) - 2, 3):           # berat | harga jual | buyback
            g = berat_gram(sel[i])
            if not g:
                continue
            hasil.append(Baris("galeri24", merek, "Galeri24", round(g * 1000), rupiah(sel[i + 1]),
                               rupiah(sel[i + 2]), tgl.isoformat(), None, URL))
    return hasil


async def ambil(log=print):
    import httpx

    async with httpx.AsyncClient(timeout=httpx.Timeout(15.0, connect=5.0), follow_redirects=True,
                                 headers={"User-Agent": UA,
                                          "Accept-Language": "id-ID,id;q=0.9,en;q=0.8"}) as c:
        r = await c.get(URL)
    judul = (re.search(r"<title>\s*([^<]{0,40})", r.text, re.I) or [None, ""])[1].strip()
    if r.status_code != 200 or judul.startswith(("Just a moment", "Attention Required")):
        raise Ditolak(f"{URL} dijawab {r.status_code} {judul!r}")
    return urai(r.text)
