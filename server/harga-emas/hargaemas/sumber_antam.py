"""Antam resmi dari logammulia.com.

Sejak situs baru (26 Okt 2026) angka harga diisi JavaScript halaman, jadi dibaca lewat Chromium
tanpa layar (Playwright), sama seperti WebView di Artharium. Identitas jujur: User-Agent bawaan
Chromium headless + "SpeakerAI/<versi>". Tidak ada penyamaran; kalau situs menolak, berhenti.
Hanya domain logammulia.com yang dimuat; gambar, font, media, dan pihak ketiga diblokir.
"""
import asyncio
import re
from datetime import datetime
from zoneinfo import ZoneInfo

from . import VERSI
from .model import Baris
from .teks import rupiah, berat_gram, tanggal_id, jam_menit

WIB = ZoneInfo("Asia/Jakarta")
URL_HARGA = "https://logammulia.com/harga-emas"
URL_BUYBACK = "https://logammulia.com/simulasi"
DOMAIN = "logammulia.com"

RE_JUDUL_TABEL = re.compile(r"Emas Batangan\s+Daftar Harga")
RE_DIPERBARUI = re.compile(r"Terakhir diperbarui:([^\n]*)")
RE_BARIS = re.compile(r"([\d.,]+)\s*gr\s+Rp\s*([\d.,]+)")
RE_BUYBACK = re.compile(r"Buyback \(gr\)\s*Rp\s*([\d.,]+)")


class Ditolak(Exception):
    """Situs menjawab dengan penolakan (mis. Akamai 403 'Access Denied')."""


def potong_tabel(teks: str):
    """Ambil potongan teks tabel 'Emas Batangan' + baris 'Terakhir diperbarui'. '' bila belum siap."""
    m = RE_JUDUL_TABEL.search(teks or "")
    w = RE_DIPERBARUI.search(teks or "")
    if not m or not w:
        return ""
    akhir = teks.find("Perak Batangan", m.end())
    s = teks[m.start(): akhir if akhir > 0 else m.start() + 3000]
    if not re.search(r"\d\s*gr\s+Rp\s*[1-9]", s):
        return ""
    return w.group(0) + "\n" + s


def urai_tabel(potongan: str, buyback_per_gram, diambil_dari: str = URL_HARGA):
    """Teks dari potong_tabel() -> daftar Baris (kolom Harga Dasar, bukan +PPh)."""
    w = RE_DIPERBARUI.search(potongan)
    if not w:
        raise ValueError("baris 'Terakhir diperbarui' tidak ditemukan")
    tgl = tanggal_id(w.group(1))
    if not tgl:
        raise ValueError(f"tanggal Antam tidak terbaca: {w.group(1)[:60]!r}")
    jm = jam_menit(w.group(1).split("|", 1)[1] if "|" in w.group(1) else "")
    waktu = (datetime(tgl.year, tgl.month, tgl.day, jm[0], jm[1], tzinfo=WIB).isoformat()
             if jm else None)
    hasil, dilihat = [], set()
    for m in RE_BARIS.finditer(potongan):
        g = berat_gram(m.group(1))
        if not g:
            continue
        mg = round(g * 1000)
        if mg in dilihat:          # baris pertama per berat = tabel Emas Batangan
            continue
        dilihat.add(mg)
        bb = round(buyback_per_gram * g) if buyback_per_gram else None
        hasil.append(Baris("logammulia", "antam", "Batangan", mg, rupiah(m.group(2)), bb,
                           tgl.isoformat(), waktu, diambil_dari))
    return hasil


def urai_buyback(teks: str):
    m = RE_BUYBACK.search(teks or "")
    return rupiah(m.group(1)) if m else None


async def _baca_halaman(context, url, siap, batas_dtk=40, muat_ulang_dtk=25, log=print):
    """Buka url, cek fungsi siap(teks) tiap 1 dtk sampai mengembalikan teks tidak kosong
    dan sama dua kali berturut-turut (data sudah tenang). Muat ulang sekali bila lama."""
    page = await context.new_page()
    try:
        resp = await page.goto(url, wait_until="domcontentloaded", timeout=batas_dtk * 1000)
        try:
            judul = (await page.title()) or ""
        except Exception:
            judul = ""
        if (resp is not None and resp.status >= 400) or judul.lower().startswith("access denied"):
            raise Ditolak(f"{url} dijawab {resp.status if resp else '?'} {judul[:40]!r}")
        sebelumnya, dimuat_ulang = None, False
        for detik in range(batas_dtk):
            await asyncio.sleep(1)
            try:
                teks = await page.evaluate("document.body ? document.body.innerText : ''")
            except Exception:          # halaman sedang berpindah/muat ulang -> coba detik berikutnya
                teks = ""
            hasil = siap(teks)
            if hasil and hasil == sebelumnya:
                return hasil
            sebelumnya = hasil or None
            if detik + 1 == muat_ulang_dtk and not dimuat_ulang:
                dimuat_ulang = True
                log(f"[antam] {url} belum terbaca {detik + 1} dtk, muat ulang sekali")
                await page.reload(wait_until="domcontentloaded")
        raise TimeoutError(f"{url} tidak terbaca dalam {batas_dtk} dtk")
    finally:
        await page.close()


async def ambil(log=print):
    """Baca tabel harga + buyback Antam. Mengembalikan daftar Baris."""
    from playwright.async_api import async_playwright

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        try:
            # Identitas jujur: UA bawaan Chromium headless + nama layanan ini.
            ctx0 = await browser.new_context()
            pg = await ctx0.new_page()
            ua = await pg.evaluate("navigator.userAgent")
            await ctx0.close()
            context = await browser.new_context(
                user_agent=f"{ua} SpeakerAI/{VERSI} (harga emas pribadi)",
                locale="id-ID", timezone_id="Asia/Jakarta")

            async def saring(route):
                req = route.request
                host = req.url.split("/")[2].split(":")[0] if "://" in req.url else ""
                milik_situs = host == DOMAIN or host.endswith("." + DOMAIN)
                if not milik_situs or req.resource_type in ("image", "media", "font"):
                    await route.abort()
                else:
                    await route.continue_()

            await context.route("**/*", saring)
            potongan = await _baca_halaman(context, URL_HARGA, potong_tabel, log=log)
            try:
                bb_teks = await _baca_halaman(
                    context, URL_BUYBACK,
                    lambda t: (RE_BUYBACK.search(t or "") or [""])[0], log=log)
                buyback = urai_buyback(bb_teks)
            except Exception as e:      # buyback gagal tidak membatalkan harga jual
                log(f"[antam] buyback gagal: {e}")
                buyback = None
            await context.close()
        finally:
            await browser.close()
    return urai_tabel(potongan, buyback)
