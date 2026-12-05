"""Otak layanan: kapan membaca situs, memilih harga utama/cadangan, dan menyusun jawaban."""
import asyncio
import hmac
import os
import re
import time
from datetime import datetime, date, timedelta

from . import sumber_antam, sumber_galeri24
from .db import WIB
from .model import Baris, wajar
from .teks import terbilang, gram_ucapan, jam_ucapan, rp, tanggal_layar, NAMA_BULAN

SUMBER = {"logammulia": sumber_antam.ambil, "galeri24": sumber_galeri24.ambil}
MEREK_UTAMA = {"logammulia": "antam", "galeri24": "antam"}   # merek penanda "sudah dapat hari ini"
MIN_BARIS = {"logammulia": 5, "galeri24": 5}
JEDA = timedelta(minutes=10)          # jarak minimal antar-baca per situs (aturan Artharium)
JEDA_PAKSA = timedelta(seconds=60)    # tombol "ambil sekarang" tetap tidak boleh lebih rapat dari ini
JEDA_DITOLAK = timedelta(hours=12)    # situs menolak (mis. Akamai 403): jangan diulang otomatis, hormati penolakannya
NAMA = {"antam": "Antam", "galeri24": "Galeri24", "ubs": "UBS"}
NAMA_SUMBER = {"logammulia": "situs Logam Mulia", "galeri24": "Galeri24"}

# Situs yang dibaca server sendiri secara terjadwal. Logam Mulia TIDAK, karena situsnya menolak
# server (Akamai 403, uji 5 Des 2026); harga resminya masuk lewat laporan HP (POST /lapor).
SUMBER_TERJADWAL = [x.strip() for x in os.environ.get("SUMBER_TERJADWAL", "galeri24").split(",")
                    if x.strip() in SUMBER]
SUMBER_LAPOR = {"logammulia": {"antam"}}       # sumber yang boleh dilaporkan + merek yang sah
VERSI_API = 1
BATAS_CEK_SILANG = 20.0     # laporan 1 g yang beda > 20% dari Antam di Galeri24 ditolak (curiga salah baca)


def kini():
    return datetime.now(WIB)


class Layanan:
    def __init__(self, db, log=print, token=None):
        self.db, self.log = db, log
        self.token = token if token is not None else os.environ.get("LAPOR_TOKEN", "")
        self.kunci = {s: asyncio.Lock() for s in SUMBER}
        self.tugas = {}

    # ------------------------------------------------------------ membaca situs
    def jarak_terakhir(self, sumber):
        r = self.db.percobaan_terakhir(sumber)
        return None if not r else kini() - datetime.fromisoformat(r["mulai"])

    def boleh_ambil(self, sumber, paksa=False):
        jarak = self.jarak_terakhir(sumber)
        batas = JEDA_PAKSA if paksa else JEDA
        if not paksa:
            r = self.db.percobaan_terakhir(sumber)
            if r and r["ok"] == 0 and (r["pesan"] or "").startswith("Ditolak"):
                batas = JEDA_DITOLAK
        if jarak is not None and jarak < batas:
            return False, (f"percobaan terakhir {int(jarak.total_seconds())} dtk lalu, "
                           f"jeda minimal {int(batas.total_seconds())} dtk")
        return True, ""

    async def ambil(self, sumber, paksa=False):
        async with self.kunci[sumber]:
            boleh, alasan = self.boleh_ambil(sumber, paksa)
            if not boleh:
                return {"sumber": sumber, "ok": False, "dilewati": True, "pesan": alasan}
            id_ = self.db.mulai_percobaan(sumber)
            t0 = time.monotonic()
            self.log(f"[{sumber}] mulai baca situs")
            try:
                baris = await SUMBER[sumber](log=self.log)
                baik = [b for b in baris if wajar(b)]
                if len(baik) < MIN_BARIS[sumber]:
                    raise ValueError(f"hanya {len(baik)} baris wajar dari {len(baris)}")
                self.db.simpan(baik)
                tgl = ", ".join(sorted({b.tanggal_sumber for b in baik}))
                pesan = f"{len(baik)} baris, tanggal situs {tgl}, {time.monotonic() - t0:.1f} dtk"
                self.db.selesai_percobaan(id_, True, len(baik), pesan)
                self.log(f"[{sumber}] OK {pesan}")
                self.cek_silang()
                return {"sumber": sumber, "ok": True, "pesan": pesan}
            except Exception as e:
                pesan = f"{type(e).__name__}: {e}"
                self.db.selesai_percobaan(id_, False, 0, pesan)
                self.log(f"[{sumber}] GAGAL {pesan}")
                return {"sumber": sumber, "ok": False, "pesan": pesan}

    def ambil_latar(self, sumber):
        """Baca di latar belakang bila jeda sudah lewat; tidak pernah membuat penanya menunggu."""
        t = self.tugas.get(sumber)
        if t and not t.done():
            return
        if self.boleh_ambil(sumber)[0]:
            self.tugas[sumber] = asyncio.create_task(self.ambil(sumber))

    def punya_hari_ini(self, sumber):
        return self.db.ada_tanggal(sumber, MEREK_UTAMA[sumber], kini().date().isoformat())

    async def penjadwal(self):
        """06-10 WIB: tiap 10 mnt sampai dapat harga hari ini. 10-18 WIB: belum dapat -> tiap 30 mnt,
        sudah dapat -> cek perubahan tiap 2 jam. Malam: diam. Baru aktif setelah pembacaan pertama
        (supaya pembacaan pertama bisa dipicu & direkam manual)."""
        while True:
            await asyncio.sleep(60)
            try:
                if not self.db.pernah_dicoba():
                    continue
                jam = kini().hour
                for s in SUMBER_TERJADWAL:
                    jarak = self.jarak_terakhir(s) or timedelta(days=1)
                    sudah = self.punya_hari_ini(s)
                    if 6 <= jam < 10 and not sudah:
                        perlu = jarak >= JEDA
                    elif 10 <= jam < 18:
                        perlu = jarak >= (timedelta(hours=2) if sudah else timedelta(minutes=30))
                    else:
                        perlu = False
                    if perlu:
                        self.ambil_latar(s)
            except Exception as e:
                self.log(f"[penjadwal] {type(e).__name__}: {e}")

    def cek_silang(self):
        """Antam resmi vs Antam di Galeri24 (1 g, tanggal sama). Dicatat bila selisih > 10%."""
        a = self.db.terbaru("logammulia", "antam", 1000)
        g = self.db.terbaru("galeri24", "antam", 1000)
        if not (a and g and a["tanggal_sumber"] == g["tanggal_sumber"] and a["harga_jual"] and g["harga_jual"]):
            return None
        persen = round((g["harga_jual"] - a["harga_jual"]) / a["harga_jual"] * 100, 2)
        if abs(persen) > 10:
            self.log(f"[cek silang] PERHATIKAN: Antam di Galeri24 beda {persen}% dari Logam Mulia")
        return {"tanggal": a["tanggal_sumber"], "logammulia": a["harga_jual"], "galeri24": g["harga_jual"],
                "selisih_persen": persen}

    # ------------------------------------------------------------ menyusun jawaban
    def jawab(self, merek="antam", gram=1.0, picu=True):
        merek = (merek or "antam").lower().replace(" ", "")
        if merek not in NAMA:
            merek = "antam"
        try:
            gram = float(str(gram).replace(",", ".")) if gram not in (None, "") else 1.0
        except ValueError:
            gram = 1.0
        mg = round(gram * 1000)
        hari_ini = kini().date()

        # Pastikan data segar diusahakan di latar belakang (jawaban tetap dari database sekarang).
        # picu=False untuk halaman beranda: melihat tidak memicu baca situs.
        if picu:
            for s in SUMBER_TERJADWAL:
                if not self.punya_hari_ini(s):
                    self.ambil_latar(s)

        cadangan = False
        if merek == "antam":
            pilih = self.db.terbaru("logammulia", "antam", mg)
            cad = self.db.terbaru("galeri24", "antam", mg)
            if cad and (not pilih or cad["tanggal_sumber"] > pilih["tanggal_sumber"]):
                pilih, cadangan = cad, True
        else:
            pilih = self.db.terbaru("galeri24", merek, mg)

        nama = f"Emas {NAMA[merek]}"
        if not pilih:
            ada_lain = self.db.tabel("logammulia" if merek == "antam" else "galeri24", merek)
            if ada_lain:
                daftar = ", ".join(f"{r['berat_mg'] / 1000:g}" for r in ada_lain)
                ucap = f"Pecahan {gram_ucapan(gram)} nggak ada di daftar {NAMA[merek]}. Yang ada: {daftar} gram."
            else:
                ucap = ("Maaf, aku belum punya data harga emas. Aku lagi coba ambil dari situsnya, "
                        "tanya lagi beberapa menit lagi ya.")
            return {"ada": False, "merek": merek, "gram": gram, "teks_ucapan": ucap, "teks_layar": ucap}

        tgl = date.fromisoformat(pilih["tanggal_sumber"])
        if tgl == hari_ini:
            rel = "hari ini"
        elif tgl == hari_ini - timedelta(days=1):
            rel = "kemarin"
        else:
            rel = f"tanggal {terbilang(tgl.day)} {NAMA_BULAN[tgl.month]}"
        jm = None
        if pilih["waktu_sumber"]:
            w = datetime.fromisoformat(pilih["waktu_sumber"]).astimezone(WIB)
            jm = (w.hour, w.minute)

        bagian = []
        if cadangan:
            bagian.append("Harga resmi Antam hari ini belum masuk, jadi ini harga Antam di Galeri24.")
        if tgl < hari_ini:
            bagian.append(f"Harga {NAMA[merek]} hari ini belum keluar.")
            kalimat = f"Terakhir, {rel}, {gram_ucapan(gram)} {terbilang(pilih['harga_jual'])} rupiah"
        else:
            kalimat = f"{nama} {gram_ucapan(gram)} hari ini {terbilang(pilih['harga_jual'])} rupiah"
        if pilih["sumber"] == "logammulia":
            kalimat += ", harga dasar dari situs Logam Mulia"
            if jm and tgl == hari_ini:
                kalimat += f" per {jam_ucapan(*jm)}"
        elif not cadangan:
            kalimat += ", menurut Galeri24"
        bagian.append(kalimat + ".")
        if pilih["harga_buyback"]:
            bagian.append(f"Buyback-nya {terbilang(pilih['harga_buyback'])} rupiah.")

        perubahan = None
        sbl = self.db.sebelum(pilih["sumber"], merek, mg, pilih["tanggal_sumber"])
        if sbl and sbl["harga_jual"] and pilih["harga_jual"]:
            perubahan = pilih["harga_jual"] - sbl["harga_jual"]
            acuan = ("kemarin" if date.fromisoformat(sbl["tanggal_sumber"]) == tgl - timedelta(days=1)
                     else "harga sebelumnya")
            if perubahan > 0:
                bagian.append(f"Naik {terbilang(perubahan)} rupiah dari {acuan}.")
            elif perubahan < 0:
                bagian.append(f"Turun {terbilang(-perubahan)} rupiah dari {acuan}.")
            else:
                bagian.append(f"Sama dengan {acuan}.")

        layar = (f"{NAMA[merek]} {gram:g} gr · {rp(pilih['harga_jual'])}"
                 + (" (harga dasar)" if pilih["sumber"] == "logammulia" else "")
                 + (f" · buyback {rp(pilih['harga_buyback'])}" if pilih["harga_buyback"] else "")
                 + f" · {NAMA_SUMBER[pilih['sumber']]}" + (" (cadangan)" if cadangan else "")
                 + f" · {tanggal_layar(tgl)}" + (f" {jm[0]:02d}.{jm[1]:02d} WIB" if jm else "")
                 + (f" · {'+' if perubahan > 0 else ''}{rp(perubahan) if perubahan >= 0 else '-' + rp(-perubahan)}"
                    if perubahan is not None else ""))
        return {"ada": True, "merek": merek, "gram": gram, "sumber": pilih["sumber"],
                "sumber_url": pilih["sumber_url"], "cadangan": cadangan,
                "harga_jual": pilih["harga_jual"], "harga_buyback": pilih["harga_buyback"],
                "tanggal_sumber": pilih["tanggal_sumber"], "waktu_sumber": pilih["waktu_sumber"],
                "segar": tgl == hari_ini, "perubahan": perubahan, "diambil_pada": pilih["diambil_pada"],
                "cek_silang": self.cek_silang() if merek == "antam" else None,
                "teks_ucapan": " ".join(bagian), "teks_layar": layar}

    # ------------------------------------------------------------ laporan dari HP (Artharium)
    def terima_laporan(self, data, token_kirim):
        """POST /lapor. Mengembalikan (kode HTTP, isi JSON). Lihat brief untuk format."""
        if not self.token:
            return 503, {"ok": False, "pesan": "LAPOR_TOKEN belum diset di server"}
        if not hmac.compare_digest((token_kirim or "").encode(), self.token.encode()):
            return 401, {"ok": False, "pesan": "token salah"}
        if not isinstance(data, dict) or data.get("versi") != VERSI_API:
            return 400, {"ok": False, "pesan": f"format harus JSON dengan versi={VERSI_API}"}
        sumber = data.get("sumber")
        if sumber not in SUMBER_LAPOR:
            return 400, {"ok": False, "pesan": f"sumber {sumber!r} tidak diterima lewat laporan"}
        pelapor = re.sub(r"[^\w./ -]", "", str(data.get("pelapor") or "hp"))[:60] or "hp"
        hari_ini = kini().date()
        baris, alasan = [], []
        for i, r in enumerate(data.get("baris") or []):
            try:
                tgl = date.fromisoformat(str(r["tanggal_sumber"]))
                if tgl > hari_ini or tgl < hari_ini - timedelta(days=7):
                    raise ValueError(f"tanggal {tgl} di luar 7 hari terakhir")
                merek = str(r.get("merek", "antam"))
                if merek not in SUMBER_LAPOR[sumber]:
                    raise ValueError(f"merek {merek!r}")
                waktu = r.get("waktu_sumber")
                if waktu:
                    datetime.fromisoformat(str(waktu))
                jual, bb = r.get("harga_jual"), r.get("harga_buyback")
                baris.append(Baris(sumber, merek, str(r.get("seri") or "Batangan")[:30], int(r["berat_mg"]),
                                   int(jual) if jual is not None else None,
                                   int(bb) if bb is not None else None,
                                   tgl.isoformat(), str(waktu) if waktu else None,
                                   str(r.get("sumber_url") or "https://logammulia.com/harga-emas")[:200]))
            except (KeyError, TypeError, ValueError) as e:
                alasan.append(f"baris {i}: {e}")
        baik = [b for b in baris if wajar(b)]
        if len(baik) < 5:
            return 422, {"ok": False, "pesan": f"hanya {len(baik)} baris wajar dari {len(baris)}",
                         "alasan": alasan[:10]}
        a1 = next((b for b in baik if b.berat_mg == 1000), None)
        g1 = self.db.terbaru("galeri24", "antam", 1000)
        if a1 and a1.harga_jual and g1 and g1["harga_jual"]:
            persen = abs(a1.harga_jual - g1["harga_jual"]) / g1["harga_jual"] * 100
            if persen > BATAS_CEK_SILANG:
                self.log(f"[lapor] DITOLAK {pelapor}: 1 g {a1.harga_jual} beda {persen:.1f}% dari Galeri24")
                return 422, {"ok": False, "pesan": f"1 g beda {persen:.1f}% dari Antam di Galeri24, dicurigai salah"}
        id_ = self.db.mulai_percobaan(sumber)
        self.db.simpan(baik, pembaca=pelapor)
        tgl = ", ".join(sorted({b.tanggal_sumber for b in baik}))
        pesan = f"laporan {pelapor}: {len(baik)} baris, tanggal situs {tgl}"
        self.db.selesai_percobaan(id_, True, len(baik), pesan)
        self.log(f"[{sumber}] OK {pesan}")
        self.cek_silang()
        return 200, {"ok": True, "disimpan": len(baik), "tanggal_sumber": tgl, "diabaikan": alasan[:10]}

    # ------------------------------------------------------------ data lengkap (untuk Artharium)
    def semua(self, sumber=None, merek=None, sejak=None):
        if sejak:
            date.fromisoformat(sejak)          # ValueError -> 400 di app
        status = {}
        for s in SUMBER:
            ok = self.db.ok_terakhir(s)
            status[s] = {"ok_terakhir": ok["selesai"] if ok else None,
                         "pesan_terakhir": (self.db.percobaan_terakhir(s) or {"pesan": None})["pesan"],
                         "punya_harga_hari_ini": self.punya_hari_ini(s)}
        return {"versi_api": VERSI_API, "sekarang": kini().isoformat(timespec="seconds"),
                "status": status, "harga": [dict(r) for r in self.db.semua(sumber, merek, sejak)]}
