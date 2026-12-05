# harga-emas — layanan harga emas pribadi Speaker AI

Container kecil di mini PC yang membaca harga emas batangan, menyimpannya di SQLite, dan
menyediakannya lewat HTTP untuk plugin `get_gold_price` (xiaozhi-esp32-server).

| Sumber | Cara baca | Peran |
|---|---|---|
| `logammulia.com/harga-emas` + `/simulasi` | **Dilaporkan HP** (Artharium, `POST /lapor`). Situs menolak server (Akamai 403, uji 5 Des 2026); pembaca Chromium di server tetap ada untuk tes manual | **Utama** Antam (kolom Harga Dasar + buyback/gram) |
| `galeri24.co.id/harga-emas` | HTML biasa | **Cadangan** Antam ("harga Antam di Galeri24") + merek Galeri24 & UBS |

Aturan sumber (warisan Artharium): identitas jujur (`SpeakerAI/<versi>`), tidak menembus blokir,
jeda minimal 10 menit per situs (tombol manual 60 dtk). Kalau situs menolak, berhenti dan pakai cadangan.

Situs yang menolak (mis. Akamai 403) tidak dicoba ulang otomatis selama 12 jam; tombol manual tetap bisa.

Jadwal: 06–10 WIB tiap 10 mnt sampai dapat harga hari ini; 10–18 WIB tiap 30 mnt bila belum dapat,
tiap 2 jam bila sudah (perubahan siang); malam diam. Penjadwal baru aktif setelah pembacaan pertama.

Alamat: dari laptop lewat hotspot `http://10.42.0.1:8090/`, dari HP di WiFi rumah `http://<IP LAN mini PC>:8090/`.
- `GET /` halaman · `GET /harga?merek=antam&gram=1` jawaban siap ucap (plugin) · `GET /status`
- `GET /harga/semua[?sumber=&merek=&sejak=YYYY-MM-DD]` data lengkap untuk Artharium (versi_api 1)
- `POST /lapor` laporan harga Logam Mulia dari HP, header `Authorization: Bearer <LAPOR_TOKEN>`
- `GET /ambil?sumber=logammulia|galeri24&paksa=1` baca manual

Token: `~/xiaozhi-server/harga-emas.env` di mini PC (`LAPOR_TOKEN=...`), tidak pernah masuk repo/chat.
Format laporan & kontrak data: `docs/sessions/Brief Artharium - lapor harga ke server Speaker AI.md`.

Tes tanpa jaringan: `python3 -m unittest -v tes.tes_dasar` (dari folder ini).
Rujukan cara kerja: `docs/sessions/` (brief + `HargaEmas.kt`, `BacaWebView.kt` dari Artharium).
