"""Tes tanpa jaringan: python3 -m unittest tes.tes_dasar  (dari folder harga-emas)"""
import asyncio
import os
import tempfile
import unittest
from datetime import datetime, timedelta

from hargaemas import layanan as L
from hargaemas.db import Db, WIB
from hargaemas.model import Baris
from hargaemas.sumber_antam import potong_tabel, urai_tabel, urai_buyback
from hargaemas.sumber_galeri24 import urai as urai_g24
from hargaemas.teks import terbilang, berat_gram, tanggal_id, rp

# Tiruan innerText logammulia.com/harga-emas (dari tampilan 5 Des 2026).
TEKS_LM = """Beranda\tProduk\tHarga Emas
Harga Emas Terbaru
Terakhir diperbarui: Sabtu, 05 Desember 2026 | 07:18 WIB
Emas & Perak
Emas Batangan
Daftar Harga
Berat\tHarga Dasar\tHarga (+Pajak PPh 0.25%)
0.5 gr
Rp 1,320,000
Rp 1,323,300
1 gr
Rp 2,540,000
Rp 2,546,350
2 gr\tRp 5,030,000\tRp 5,042,575
3 gr\tRp 7,527,000\tRp 7,545,818
5 gr\tRp 12,485,000\tRp 12,516,213
1,000 gr\tRp 2,480,600,000\tRp 2,486,801,500
Perak Batangan
Daftar Harga
250 gr\tRp 9,000,000\tRp 9,022,500
"""
TEKS_SIMULASI = "Simulasi\nJual/Buyback (gr)\tRp 2,390,000\nTerakhir diperbarui: Sabtu, 05 Desember 2026 | 07:18 WIB"


def sel(*isi):
    return "".join(f'<td class="px-2 whitespace-nowrap w-fit">{x}</td>' for x in isi)


HTML_G24 = ('<html><title>Harga Emas</title><body>'
            '<div id="GALERI 24"><p>Diperbarui Sabtu, 5 Desember 2026</p>'
            + sel("0.5", "Rp1.262.000", "Rp1.131.000") + sel("1", "Rp2.407.000", "Rp2.267.000")
            + sel("2", "Rp4.755.000", "Rp4.526.000") + '</div>'
            '<div id="ANTAM"><p>Diperbarui Sabtu, 5 Desember 2026</p>'
            + sel("0.5", "Rp1.330.000", "Rp1.180.000") + sel("1", "Rp2.560.000", "Rp2.380.000")
            + sel("2", "Rp5.070.000", "Rp4.760.000") + '</div>'
            '<div id="UBS"><p>Diperbarui Sabtu, 5 Desember 2026</p>'
            + sel("1", "Rp2.450.000", "Rp2.300.000") + '</div></body></html>')


class TesTeks(unittest.TestCase):
    def test_terbilang(self):
        self.assertEqual(terbilang(2540000), "dua juta lima ratus empat puluh ribu")
        self.assertEqual(terbilang(1320000), "satu juta tiga ratus dua puluh ribu")
        self.assertEqual(terbilang(1000), "seribu")
        self.assertEqual(terbilang(111), "seratus sebelas")
        self.assertEqual(terbilang(2480600000), "dua miliar empat ratus delapan puluh juta enam ratus ribu")
        self.assertEqual(terbilang(18), "delapan belas")

    def test_berat(self):
        self.assertEqual(berat_gram("0.5"), 0.5)
        self.assertEqual(berat_gram("0,5"), 0.5)
        self.assertEqual(berat_gram("1,000"), 1000)
        self.assertEqual(berat_gram("1000"), 1000)
        self.assertEqual(berat_gram("25"), 25)

    def test_tanggal(self):
        self.assertEqual(str(tanggal_id("Sabtu, 05 Desember 2026 | 07:18 WIB")), "2026-12-05")
        self.assertEqual(rp(2540000), "Rp2.540.000")


class TesSumber(unittest.TestCase):
    def test_antam(self):
        pot = potong_tabel(TEKS_LM)
        self.assertTrue(pot)
        bb = urai_buyback(TEKS_SIMULASI)
        self.assertEqual(bb, 2390000)
        rows = urai_tabel(pot, bb)
        d = {r.berat_mg: r for r in rows}
        self.assertEqual(d[1000].harga_jual, 2540000)          # Harga Dasar, bukan +PPh
        self.assertEqual(d[500].harga_jual, 1320000)
        self.assertEqual(d[1000000].harga_jual, 2480600000)     # 1,000 gr = 1000 g
        self.assertEqual(d[1000].harga_buyback, 2390000)
        self.assertNotIn(250000, d)                              # baris perak tidak ikut
        self.assertEqual(d[1000].tanggal_sumber, "2026-12-05")
        self.assertTrue(d[1000].waktu_sumber.startswith("2026-12-05T07:18"))

    def test_antam_belum_siap(self):
        self.assertEqual(potong_tabel("Harga Emas Terbaru\nTerakhir diperbarui: Sabtu, 05 Desember 2026 | 15:40 WIB"), "")

    def test_galeri24(self):
        rows = urai_g24(HTML_G24)
        antam = {r.berat_mg: r for r in rows if r.merek == "antam"}
        self.assertEqual(antam[1000].harga_jual, 2560000)
        self.assertEqual(antam[1000].harga_buyback, 2380000)
        self.assertEqual({r.merek for r in rows}, {"antam", "galeri24", "ubs"})


class TesJawab(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.db = Db(os.path.join(self.tmp, "t.db"))
        self.lay = L.Layanan(self.db, log=lambda *_: None)
        self.lay.ambil_latar = lambda s: None          # tanpa jaringan
        self.hari = datetime.now(WIB).date()

    def simpan(self, sumber, merek, seri, gram, jual, bb, tgl, waktu=None):
        self.db.simpan([Baris(sumber, merek, seri, round(gram * 1000), jual, bb, tgl.isoformat(), waktu, "x")])

    def test_utama_hari_ini(self):
        kemarin = self.hari - timedelta(days=1)
        self.simpan("logammulia", "antam", "Batangan", 1, 2520000, 2370000, kemarin)
        self.simpan("logammulia", "antam", "Batangan", 1, 2540000, 2390000, self.hari,
                    f"{self.hari.isoformat()}T07:18:00+07:00")
        j = self.lay.jawab("antam", 1)
        print("\n  ucapan:", j["teks_ucapan"], "\n  layar :", j["teks_layar"])
        self.assertFalse(j["cadangan"])
        self.assertEqual(j["harga_jual"], 2540000)
        self.assertIn("dua juta lima ratus empat puluh ribu rupiah", j["teks_ucapan"])
        self.assertIn("pukul tujuh lewat delapan belas", j["teks_ucapan"])
        self.assertIn("Naik dua puluh ribu rupiah dari kemarin", j["teks_ucapan"])

    def test_cadangan(self):
        self.simpan("logammulia", "antam", "Batangan", 1, 2520000, None, self.hari - timedelta(days=1))
        self.simpan("galeri24", "antam", "Galeri24", 1, 2560000, 2380000, self.hari)
        j = self.lay.jawab("antam", 1)
        print("\n  ucapan:", j["teks_ucapan"])
        self.assertTrue(j["cadangan"])
        self.assertIn("Galeri24", j["teks_ucapan"])

    def test_belum_keluar(self):
        self.simpan("logammulia", "antam", "Batangan", 1, 2520000, 2370000, self.hari - timedelta(days=1),
                    f"{(self.hari - timedelta(days=1)).isoformat()}T07:20:00+07:00")
        j = self.lay.jawab("antam", 1)
        print("\n  ucapan:", j["teks_ucapan"])
        self.assertIn("belum keluar", j["teks_ucapan"])

    def test_kosong(self):
        j = self.lay.jawab("antam", 1)
        self.assertFalse(j["ada"])

    def test_jeda(self):
        id_ = self.db.mulai_percobaan("logammulia")
        self.db.selesai_percobaan(id_, False, 0, "tes")
        self.assertFalse(self.lay.boleh_ambil("logammulia")[0])
        self.assertFalse(self.lay.boleh_ambil("logammulia", paksa=True)[0])

    def test_ditolak_mundur(self):
        id_ = self.db.mulai_percobaan("logammulia")
        self.db.selesai_percobaan(id_, False, 0, "Ditolak: 403 'Access Denied'")
        self.db.c.execute("UPDATE percobaan SET mulai=? WHERE id=?",
                          ((datetime.now(WIB) - timedelta(hours=1)).isoformat(timespec="seconds"), id_))
        self.assertFalse(self.lay.boleh_ambil("logammulia")[0])          # otomatis: tunggu 12 jam
        self.assertTrue(self.lay.boleh_ambil("logammulia", paksa=True)[0])  # tombol manual tetap boleh


if __name__ == "__main__":
    unittest.main()


def laporan_contoh(hari, n=6, jual1=2540000):
    berat = [500, 1000, 2000, 3000, 5000, 10000, 25000][:n]
    return {"versi": 1, "sumber": "logammulia", "pelapor": "artharium/1.4",
            "baris": [{"merek": "antam", "seri": "Batangan", "berat_mg": b,
                       "harga_jual": round(jual1 * b / 1000) + 20000, "harga_buyback": round(2390000 * b / 1000),
                       "tanggal_sumber": hari.isoformat(), "waktu_sumber": f"{hari.isoformat()}T07:18:00+07:00",
                       "sumber_url": "https://logammulia.com/harga-emas"} for b in berat]}


class TesLapor(unittest.TestCase):
    def setUp(self):
        self.db = Db(os.path.join(tempfile.mkdtemp(), "t.db"))
        self.lay = L.Layanan(self.db, log=lambda *_: None, token="rahasia-tes")
        self.lay.ambil_latar = lambda s: None
        self.hari = datetime.now(WIB).date()

    def test_token(self):
        self.assertEqual(self.lay.terima_laporan(laporan_contoh(self.hari), "salah")[0], 401)
        self.assertEqual(L.Layanan(self.db, log=lambda *_: None, token="").terima_laporan({}, "x")[0], 503)

    def test_terima_dan_jawab(self):
        kode, isi = self.lay.terima_laporan(laporan_contoh(self.hari), "rahasia-tes")
        self.assertEqual(kode, 200, isi)
        j = self.lay.jawab("antam", 1)
        self.assertFalse(j["cadangan"])
        self.assertEqual(j["sumber"], "logammulia")
        r = self.db.terbaru("logammulia", "antam", 1000)
        self.assertEqual(r["pembaca"], "artharium/1.4")
        semua = self.lay.semua()
        self.assertEqual(semua["versi_api"], 1)
        self.assertTrue(any(h["berat_mg"] == 1000 for h in semua["harga"]))

    def test_tolak_aneh(self):
        lap = laporan_contoh(self.hari)
        lap["baris"][0]["tanggal_sumber"] = (self.hari + timedelta(days=1)).isoformat()   # masa depan
        lap["sumber"] = "galeri24"
        self.assertEqual(self.lay.terima_laporan(lap, "rahasia-tes")[0], 400)
        self.assertEqual(self.lay.terima_laporan(laporan_contoh(self.hari, n=3), "rahasia-tes")[0], 422)

    def test_cek_silang(self):
        self.db.simpan([Baris("galeri24", "antam", "Galeri24", 1000, 2579000, 2243000, self.hari.isoformat(), None, "x")])
        kode, isi = self.lay.terima_laporan(laporan_contoh(self.hari, jual1=1500000), "rahasia-tes")
        self.assertEqual(kode, 422, isi)                       # 1,52 jt vs 2,58 jt: dicurigai salah baca
        self.assertEqual(self.lay.terima_laporan(laporan_contoh(self.hari), "rahasia-tes")[0], 200)


class TesMigrasi(unittest.TestCase):
    def test_kolom_pembaca(self):
        import sqlite3
        p = os.path.join(tempfile.mkdtemp(), "lama.db")
        c = sqlite3.connect(p)
        c.executescript("""CREATE TABLE harga (sumber TEXT NOT NULL, merek TEXT NOT NULL, seri TEXT NOT NULL,
            berat_mg INTEGER NOT NULL, harga_jual INTEGER, harga_buyback INTEGER, tanggal_sumber TEXT NOT NULL,
            waktu_sumber TEXT, sumber_url TEXT NOT NULL, diambil_pada TEXT NOT NULL,
            PRIMARY KEY (sumber, merek, seri, berat_mg, tanggal_sumber));
            INSERT INTO harga VALUES ('galeri24','antam','Galeri24',1000,2579000,2243000,'2026-12-05',NULL,'x','t');""")
        c.commit(); c.close()
        db = Db(p)
        self.assertEqual(db.terbaru("galeri24", "antam", 1000)["pembaca"], "server")
