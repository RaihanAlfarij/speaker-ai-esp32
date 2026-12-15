# Brief: Artharium melapor harga Logam Mulia ke server rumah (Speaker AI)

Disusun 5 Des 2026 dari sesi Speaker AI (diperbarui malamnya: IP mini PC dikunci lewat DHCP reservation, tombol tes koneksi, token disamarkan). Pasangan dari `Brief plugin harga emas Speaker AI.md` (arah sebaliknya).
Kode server: repo `speaker-ai-esp32`, folder `server/harga-emas/` (layanan `harga-emas` v0.2.0).

## Latar
- Server Speaker AI = mini PC Ubuntu di rumah (Docker). Layanan `harga-emas` menyimpan harga di SQLite, membaca
  Galeri24 sendiri (06–10 WIB tiap 10 mnt sampai dapat harga hari ini, lalu cek berkala siang), dan menjawab speaker.
- **Uji 5 Des 2026: logammulia.com menolak server** (Akamai, `403 Access Denied`), baik `curl` maupun Chromium
  headless dengan User-Agent jujur. Sesuai aturan sumber Artharium (tidak menembus blokir), server **tidak** membaca
  Logam Mulia. Antam tidak menyediakan API untuk developer (dicek Raihan).
- WebView Artharium di HP diterima situs → **HP jadi satu-satunya pembaca Logam Mulia, server jadi pusat data.**
- Database tetap di mini PC (keputusan Raihan 5 Des). Tidak ada database cloud baru.

## Alur
1. Artharium membaca Logam Mulia seperti sekarang: PemantauHarga (06–10 WIB tiap 10 mnt) atau saat aplikasi
   dibuka / layar ditarik.
2. Setelah `antam()` berhasil (≥ 5 baris wajar), kirim `POST /lapor` ke server **bila server terjangkau**.
3. Tidak terjangkau (HP di luar rumah) atau gagal jaringan → tandai "belum terlapor" untuk tanggal itu, kirim ulang
   baris tanggal terbaru pada pembacaan berikutnya atau saat aplikasi dibuka.
4. **Fase 2 (setelah fase 1 jalan):** saat di rumah, Artharium mengambil Galeri24/UBS dari `GET /harga/semua`
   alih-alih membaca situs sendiri; di luar rumah tetap membaca sendiri seperti sekarang.

## Alamat server
- **Tahap 1 (sekarang): hanya jaringan rumah.** `http://<IP LAN mini PC>:8090`. IP **`192.168.18.79`, tetap**
  (DHCP reservation di router sejak 5 Des; kalau router di-reset pabrik, IP dicek lewat SSH hotspot `10.42.0.1` →
  `hostname -I`). HP harus tersambung ke WiFi dari router yang
  sama dengan kabel LAN mini PC.
- Simpan alamat di **pengaturan aplikasi** (bisa diubah), jangan ditulis tetap di kode. Sediakan tombol "Tes koneksi"
  (`GET /status`).
- HTTP polos (tanpa TLS) di jaringan rumah. Android 9+ memblokir cleartext secara bawaan → perlu
  `network_security_config` yang mengizinkan cleartext **hanya** untuk alamat server ini (`192.168.18.79`, IP sudah
  dikunci di router).
- Tahap 2 (nanti): Cloudflare Tunnel + domain + HTTPS. Artharium cukup ganti alamat di pengaturan.

## `POST /lapor` (versi 1)
Header: `Authorization: Bearer <LAPOR_TOKEN>`, `Content-Type: application/json`. Batas waktu klien ± 5 dtk.

```json
{
  "versi": 1,
  "sumber": "logammulia",
  "pelapor": "artharium/1.4.0",
  "baris": [
    {"merek": "antam", "seri": "Batangan", "berat_mg": 1000,
     "harga_jual": 2540000, "harga_buyback": 2390000,
     "tanggal_sumber": "2026-12-05", "waktu_sumber": "2026-12-05T07:18:00+07:00",
     "sumber_url": "https://logammulia.com/harga-emas"}
  ]
}
```
Pemetaan dari `HargaTersimpan`: `harga_jual` = kolom **Harga Dasar** (bukan +PPh), `harga_buyback` = buyback/gram ×
berat, `tanggal_sumber`/`waktu_sumber` dari "Terakhir diperbarui". Kirim semua berat tabel Emas Batangan (0,5–1000 g).
Baris riwayat grafik (6 bulan) **belum** diterima (lihat aturan tanggal).

Aturan server:
- `versi` = 1, `sumber` = `logammulia`, `merek` = `antam`.
- `tanggal_sumber` tidak di masa depan dan tidak lebih tua dari 7 hari.
- ≥ 5 baris wajar: harga per gram 500 rb–20 jt, buyback ≤ harga jual (sama dengan `wajar()` Artharium).
- Cek silang: harga 1 g dibandingkan Antam di Galeri24 (dibaca server). Beda > 20% → ditolak (curiga salah baca).
- Tanggal yang sama boleh dikirim ulang (mis. Antam mengubah harga siang); server menimpa dengan bacaan terbaru.

Jawaban:

| Kode | Arti | Tindakan Artharium |
|---|---|---|
| 200 | `{"ok":true,"disimpan":N,"tanggal_sumber":"…","diabaikan":[…]}` | Tandai terlapor untuk tanggal itu |
| 400 | Format salah | Catat, jangan ulang data yang sama |
| 401 | Token salah | Tampilkan di pengaturan "token ditolak" |
| 422 | Data tidak wajar / cek silang gagal | Catat, jangan ulang data yang sama |
| 503 | Token belum diset di server | Coba lagi nanti |
| (gagal jaringan) | HP di luar rumah / server mati | Coba lagi pada pembacaan berikutnya |

## `GET /harga/semua` (versi 1, tanpa token)
Parameter opsional: `sumber` (`logammulia`/`galeri24`), `merek` (`antam`/`galeri24`/`ubs`), `sejak=YYYY-MM-DD`
(riwayat; tanpa ini hanya tanggal terbaru per varian).

```json
{"versi_api": 1, "sekarang": "2026-12-05T17:20:00+07:00",
 "status": {"logammulia": {"ok_terakhir": "…", "pesan_terakhir": "…", "punya_harga_hari_ini": true},
            "galeri24":   {"ok_terakhir": "…", "pesan_terakhir": "…", "punya_harga_hari_ini": true}},
 "harga": [{"sumber": "galeri24", "merek": "antam", "seri": "Galeri24", "berat_mg": 1000,
            "harga_jual": 2579000, "harga_buyback": 2243000, "tanggal_sumber": "2026-12-05",
            "waktu_sumber": null, "sumber_url": "https://galeri24.co.id/harga-emas",
            "diambil_pada": "2026-12-05T16:16:15+07:00", "pembaca": "server"}]}
```
Pemetaan ke aplikasi: `sumber=galeri24` + `seri=Galeri24` untuk merek `antam`/`ubs` = **cadangan** (label
"Harga … di Galeri24", sama dengan `susunTabel()`); merek `galeri24` = merek Galeri24 sendiri. `pembaca` = siapa yang
membaca situsnya (`server` atau nama pelapor HP).

## Token
- Dibuat di mini PC: `~/xiaozhi-server/harga-emas.env` berisi `LAPOR_TOKEN=<48 hex>`.
- Raihan memasukkan token ke Artharium lewat **layar pengaturan** (simpan terenkripsi, mis. EncryptedSharedPreferences
  / DataStore terenkripsi). **Tidak** di kode, tidak di repo (Artharium akan open source), tidak di chat.
- Kolom token **disamarkan** di layar (layar Artharium bisa ikut direkam untuk konten IG).
- Bocor → ganti isi `harga-emas.env`, `docker compose up -d harga-emas`, masukkan token baru di HP.

## Opsional nanti: "colek" lewat FCM
Artharium sudah punya FCM (Supabase `kirim-notif` + service account di Supabase). Server rumah bisa meminta Supabase
mengirim *data message* `baca_harga_antam` ± 08.35 WIB → Artharium bangun walau Android sedang hemat baterai → baca →
lapor. Service account FCM tetap di Supabase; jangan dipindah ke mini PC tanpa alasan kuat.

## Uji terima
1. HP di WiFi rumah membuka `http://<IP>:8090/` → halaman "Harga Emas" tampil.
2. Laporan dari Artharium → log server `[logammulia] OK laporan artharium/…: N baris`; tabel
   "Antam · situs Logam Mulia (utama, dilaporkan HP)" di halaman 8090 = angka di layar Logam Mulia hari itu.
3. Token salah → 401. Harga 1 g asal-asalan (mis. Rp1.000.000) → 422.
4. Speaker / halaman tes: "Harga emas Antam satu gram hari ini berapa?" → "…harga dasar dari situs Logam Mulia
   per pukul …".

## Pertanyaan terbuka untuk sesi Artharium
1. Di HP Raihan (S21 FE / POCO F7), apakah PemantauHarga benar-benar jalan di latar 06–10 WIB atau sering ditunda
   penghemat baterai?
2. Bentuk layar pengaturan alamat server + token, dan indikator "terlapor / belum terlapor".
