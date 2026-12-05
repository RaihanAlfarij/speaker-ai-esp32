"""Server HTTP kecil (aiohttp) + penjadwal. Jalankan: python -m hargaemas.app"""
import asyncio
import html
import os
from datetime import datetime
from urllib.parse import quote

from aiohttp import web

from . import VERSI
from .db import Db, WIB
from .layanan import Layanan, SUMBER, NAMA_SUMBER, SUMBER_TERJADWAL
from .teks import rp


def log(pesan):
    print(f"{datetime.now(WIB):%Y-%m-%d %H:%M:%S} {pesan}", flush=True)


def baris_dict(r):
    return dict(r) if r is not None else None


async def h_harga(req):
    lay = req.app["layanan"]
    return web.json_response(lay.jawab(req.query.get("merek", "antam"), req.query.get("gram", 1)))


async def h_lapor(req):
    """POST /lapor dari HP (Artharium). Header: Authorization: Bearer <LAPOR_TOKEN>."""
    auth = req.headers.get("Authorization", "")
    token = auth[7:] if auth.lower().startswith("bearer ") else req.headers.get("X-Token", "")
    try:
        data = await req.json()
    except Exception:
        return web.json_response({"ok": False, "pesan": "isi bukan JSON"}, status=400)
    kode, isi = req.app["layanan"].terima_laporan(data, token)
    if kode != 200:
        log(f"[lapor] {kode} dari {req.remote}: {isi.get('pesan')}")
    return web.json_response(isi, status=kode)


async def h_semua(req):
    q = req.query
    try:
        isi = req.app["layanan"].semua(q.get("sumber"), q.get("merek"), q.get("sejak"))
    except ValueError:
        return web.json_response({"ok": False, "pesan": "sejak harus YYYY-MM-DD"}, status=400)
    return web.json_response(isi)


async def h_status(req):
    lay, db = req.app["layanan"], req.app["db"]
    return web.json_response({
        "versi": VERSI,
        "sekarang": datetime.now(WIB).isoformat(timespec="seconds"),
        "sumber": {s: {"percobaan_terakhir": baris_dict(db.percobaan_terakhir(s)),
                       "ok_terakhir": baris_dict(db.ok_terakhir(s)),
                       "punya_harga_hari_ini": lay.punya_hari_ini(s)} for s in SUMBER},
        "cek_silang": lay.cek_silang(),
        "lapor_aktif": bool(lay.token),
    })


async def h_ambil(req):
    lay = req.app["layanan"]
    pilihan = req.query.get("sumber", "semua")
    paksa = req.query.get("paksa") == "1"
    daftar = list(SUMBER) if pilihan == "semua" else [pilihan] if pilihan in SUMBER else []
    hasil = [await lay.ambil(s, paksa=paksa) for s in daftar]
    if req.query.get("kembali") == "1":
        ringkas = " | ".join(f"{NAMA_SUMBER[h['sumber']]}: {'OK' if h['ok'] else 'GAGAL'} - {h['pesan']}"
                             for h in hasil) or "sumber tidak dikenal"
        raise web.HTTPFound("/?pesan=" + quote(ringkas))
    return web.json_response(hasil)


def _tabel(db, sumber, merek, judul):
    rows = db.tabel(sumber, merek)
    if not rows:
        return f"<h3>{judul}</h3><p class=kosong>Belum ada data.</p>"
    r0 = rows[0]
    waktu = r0["waktu_sumber"][11:16] + " WIB" if r0["waktu_sumber"] else ""
    isi = "".join(f"<tr><td>{r['berat_mg'] / 1000:g} gr</td><td>{rp(r['harga_jual'])}</td>"
                  f"<td>{rp(r['harga_buyback'])}</td></tr>" for r in rows)
    pembaca = "server" if r0["pembaca"] == "server" else f"HP ({r0['pembaca']})"
    return (f"<h3>{judul}</h3><p class=ket>Tanggal situs {r0['tanggal_sumber']} {waktu} · "
            f"dibaca {pembaca} {r0['diambil_pada'][11:16]} WIB</p>"
            f"<table><tr><th>Berat</th><th>Harga jual / dasar</th><th>Buyback</th></tr>{isi}</table>")


async def h_beranda(req):
    lay, db = req.app["layanan"], req.app["db"]
    j = lay.jawab("antam", 1, picu=False)
    pesan = req.query.get("pesan")
    status = ""
    for s in SUMBER:
        p = db.percobaan_terakhir(s)
        if p:
            tanda = "ok" if p["ok"] else ("gagal" if p["ok"] == 0 else "jalan")
            status += (f"<tr><td>{NAMA_SUMBER[s]}</td><td class={tanda}>{tanda.upper()}</td>"
                       f"<td>{p['mulai'][11:19]}</td><td>{html.escape(p['pesan'] or '')}</td></tr>")
        else:
            status += f"<tr><td>{NAMA_SUMBER[s]}</td><td>-</td><td>-</td><td>belum pernah dibaca</td></tr>"
    halaman = f"""<!doctype html><html lang=id><head><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1"><title>Harga Emas · Speaker AI</title>
<style>
body{{font-family:system-ui,sans-serif;background:#0f1115;color:#e8e8e8;margin:0;padding:28px;max-width:980px}}
h1{{font-size:28px;margin:0 0 4px}} h3{{margin:28px 0 4px}} .ket,.kosong{{color:#9aa;margin:2px 0 8px}}
.kartu{{background:#1b1f27;border:1px solid #2c3340;border-radius:12px;padding:18px 20px;margin:18px 0}}
.besar{{font-size:24px;font-weight:700;color:#f4c542}} .ucap{{color:#cfd6e0;margin-top:8px;font-style:italic}}
table{{border-collapse:collapse;width:100%;font-size:17px}} td,th{{padding:7px 10px;border-bottom:1px solid #2c3340;text-align:left}}
th{{color:#9aa;font-weight:600}} .ok{{color:#5fd38d}} .gagal{{color:#ff6b6b}} .jalan{{color:#f4c542}}
a.tombol{{display:inline-block;background:#2d5bd7;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;margin:6px 8px 0 0}}
.pesan{{background:#2a2414;border:1px solid #5a4a1a;padding:10px 14px;border-radius:8px}}
</style></head><body>
<h1>Harga Emas</h1><p class=ket>Layanan harga emas pribadi Speaker AI · v{VERSI} · {datetime.now(WIB):%d-%m-%Y %H:%M} WIB</p>
{f'<p class=pesan>{html.escape(pesan)}</p>' if pesan else ''}
<div class=kartu><div class=besar>{html.escape(j['teks_layar'])}</div>
<div class=ucap>“{html.escape(j['teks_ucapan'])}”</div></div>
<a class=tombol href="/ambil?sumber=logammulia&paksa=1&kembali=1">Coba baca Logam Mulia dari server</a>
<a class=tombol href="/ambil?sumber=galeri24&paksa=1&kembali=1">Ambil dari Galeri24 sekarang</a>
<h3>Status sumber</h3><table><tr><th>Sumber</th><th>Hasil</th><th>Jam</th><th>Keterangan</th></tr>{status}</table>
{_tabel(db, "logammulia", "antam", "Antam · situs Logam Mulia (utama, dilaporkan HP)")}
{_tabel(db, "galeri24", "antam", "Antam · di Galeri24 (cadangan)")}
<p class=ket style="margin-top:24px">Jeda baca minimal 10 menit per situs (tombol: 60 detik). Data: /harga · /status</p>
</body></html>"""
    return web.Response(text=halaman, content_type="text/html")


def buat_app():
    db = Db(os.environ.get("DB_PATH", "/data/harga.db"))
    lay = Layanan(db, log=log)
    app = web.Application()
    app["db"], app["layanan"] = db, lay
    app.add_routes([web.get("/", h_beranda), web.get("/harga", h_harga), web.get("/harga/semua", h_semua),
                    web.get("/status", h_status), web.get("/ambil", h_ambil), web.post("/lapor", h_lapor)])

    async def mulai(app):
        db.buang_lama()
        app["penjadwal"] = asyncio.create_task(lay.penjadwal())
        log(f"harga-emas v{VERSI} siap di port {os.environ.get('PORT', '8090')} · "
            f"terjadwal: {', '.join(SUMBER_TERJADWAL) or '-'} · lapor HP: {'aktif' if lay.token else 'MATI (LAPOR_TOKEN kosong)'}")

    app.on_startup.append(mulai)
    return app


if __name__ == "__main__":
    web.run_app(buat_app(), host="0.0.0.0", port=int(os.environ.get("PORT", 8090)),
                print=None, access_log=None)
