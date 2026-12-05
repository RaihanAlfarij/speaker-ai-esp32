"""Database SQLite satu file: tabel harga (riwayat harian) + tabel percobaan (log tiap baca situs)."""
import sqlite3
from datetime import datetime
from zoneinfo import ZoneInfo

WIB = ZoneInfo("Asia/Jakarta")

SKEMA = """
CREATE TABLE IF NOT EXISTS harga (
    sumber TEXT NOT NULL, merek TEXT NOT NULL, seri TEXT NOT NULL, berat_mg INTEGER NOT NULL,
    harga_jual INTEGER, harga_buyback INTEGER,
    tanggal_sumber TEXT NOT NULL, waktu_sumber TEXT, sumber_url TEXT NOT NULL,
    diambil_pada TEXT NOT NULL,
    PRIMARY KEY (sumber, merek, seri, berat_mg, tanggal_sumber)
);
CREATE TABLE IF NOT EXISTS percobaan (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sumber TEXT NOT NULL, mulai TEXT NOT NULL, selesai TEXT, ok INTEGER, baris INTEGER, pesan TEXT
);
CREATE INDEX IF NOT EXISTS percobaan_sumber ON percobaan(sumber, mulai);
"""


def sekarang():
    return datetime.now(WIB).isoformat(timespec="seconds")


class Db:
    def __init__(self, path):
        self.c = sqlite3.connect(path, check_same_thread=False)
        self.c.row_factory = sqlite3.Row
        self.c.executescript(SKEMA)
        kolom = [r["name"] for r in self.c.execute("PRAGMA table_info(harga)")]
        if "pembaca" not in kolom:   # migrasi v0.1.0 -> v0.2.0
            self.c.execute("ALTER TABLE harga ADD COLUMN pembaca TEXT NOT NULL DEFAULT 'server'")
        self.c.commit()

    def simpan(self, baris, pembaca="server"):
        """Satu baris per varian per tanggal sumber; bacaan terbaru di hari yang sama menimpa.
        pembaca = siapa yang membaca situsnya: "server" atau nama pelapor (mis. "artharium/1.4")."""
        t = sekarang()
        self.c.executemany(
            """INSERT INTO harga(sumber,merek,seri,berat_mg,harga_jual,harga_buyback,tanggal_sumber,
                                 waktu_sumber,sumber_url,diambil_pada,pembaca)
               VALUES (:sumber,:merek,:seri,:berat_mg,:harga_jual,:harga_buyback,
                       :tanggal_sumber,:waktu_sumber,:sumber_url,:t,:pembaca)
               ON CONFLICT(sumber,merek,seri,berat_mg,tanggal_sumber) DO UPDATE SET
                   harga_jual=excluded.harga_jual, harga_buyback=excluded.harga_buyback,
                   waktu_sumber=excluded.waktu_sumber, diambil_pada=excluded.diambil_pada,
                   pembaca=excluded.pembaca""",
            [dict(b.dict(), t=t, pembaca=pembaca) for b in baris])
        self.c.commit()

    def mulai_percobaan(self, sumber):
        cur = self.c.execute("INSERT INTO percobaan(sumber, mulai) VALUES (?, ?)", (sumber, sekarang()))
        self.c.commit()
        return cur.lastrowid

    def selesai_percobaan(self, id_, ok, baris, pesan):
        self.c.execute("UPDATE percobaan SET selesai=?, ok=?, baris=?, pesan=? WHERE id=?",
                       (sekarang(), int(ok), baris, (pesan or "")[:300], id_))
        self.c.commit()

    def percobaan_terakhir(self, sumber):
        return self.c.execute("SELECT * FROM percobaan WHERE sumber=? ORDER BY id DESC LIMIT 1",
                              (sumber,)).fetchone()

    def ok_terakhir(self, sumber):
        return self.c.execute("SELECT * FROM percobaan WHERE sumber=? AND ok=1 ORDER BY id DESC LIMIT 1",
                              (sumber,)).fetchone()

    def terbaru(self, sumber, merek, berat_mg):
        return self.c.execute(
            """SELECT * FROM harga WHERE sumber=? AND merek=? AND berat_mg=?
               ORDER BY tanggal_sumber DESC, diambil_pada DESC LIMIT 1""",
            (sumber, merek, berat_mg)).fetchone()

    def sebelum(self, sumber, merek, berat_mg, tanggal):
        return self.c.execute(
            """SELECT * FROM harga WHERE sumber=? AND merek=? AND berat_mg=? AND tanggal_sumber<?
               ORDER BY tanggal_sumber DESC LIMIT 1""",
            (sumber, merek, berat_mg, tanggal)).fetchone()

    def tabel(self, sumber, merek):
        """Semua berat untuk tanggal terbaru satu sumber+merek."""
        r = self.c.execute("SELECT MAX(tanggal_sumber) t FROM harga WHERE sumber=? AND merek=?",
                           (sumber, merek)).fetchone()
        if not r or not r["t"]:
            return []
        return self.c.execute(
            "SELECT * FROM harga WHERE sumber=? AND merek=? AND tanggal_sumber=? ORDER BY berat_mg",
            (sumber, merek, r["t"])).fetchall()

    def log_percobaan(self, n=20):
        return self.c.execute("SELECT * FROM percobaan ORDER BY id DESC LIMIT ?", (n,)).fetchall()

    def buang_lama(self, hari=400):
        self.c.execute("DELETE FROM harga WHERE tanggal_sumber < date('now', ?)", (f"-{hari} days",))
        self.c.execute("DELETE FROM percobaan WHERE mulai < datetime('now', ?)", (f"-{hari} days",))
        self.c.commit()


def _ada_tanggal(self, sumber, merek, tanggal):
    return self.c.execute("SELECT 1 FROM harga WHERE sumber=? AND merek=? AND tanggal_sumber=? LIMIT 1",
                          (sumber, merek, tanggal)).fetchone() is not None


def _pernah_dicoba(self):
    return self.c.execute("SELECT 1 FROM percobaan LIMIT 1").fetchone() is not None


Db.ada_tanggal = _ada_tanggal
Db.pernah_dicoba = _pernah_dicoba


def _semua(self, sumber=None, merek=None, sejak=None):
    """Untuk /harga/semua. Tanpa sejak: hanya tanggal terbaru per sumber+merek+seri+berat.
    Dengan sejak (YYYY-MM-DD): semua baris sejak tanggal itu (riwayat)."""
    syarat, arg = [], []
    if sumber:
        syarat.append("sumber=?"); arg.append(sumber)
    if merek:
        syarat.append("merek=?"); arg.append(merek)
    if sejak:
        syarat.append("tanggal_sumber>=?"); arg.append(sejak)
        where = ("WHERE " + " AND ".join(syarat)) if syarat else ""
        return self.c.execute(f"SELECT * FROM harga {where} ORDER BY sumber, merek, seri, berat_mg, "
                              "tanggal_sumber", arg).fetchall()
    where = ("WHERE " + " AND ".join("h." + x for x in syarat)) if syarat else ""
    return self.c.execute(
        f"""SELECT h.* FROM harga h JOIN (
                SELECT sumber, merek, seri, berat_mg, MAX(tanggal_sumber) t FROM harga
                GROUP BY sumber, merek, seri, berat_mg) m
            ON h.sumber=m.sumber AND h.merek=m.merek AND h.seri=m.seri AND h.berat_mg=m.berat_mg
               AND h.tanggal_sumber=m.t
            {where} ORDER BY h.sumber, h.merek, h.seri, h.berat_mg""", arg).fetchall()


Db.semua = _semua
