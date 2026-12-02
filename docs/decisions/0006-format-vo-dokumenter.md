# 0006 — Format konten: VO dokumenter, diproduksi per fase

- **Tanggal:** 2026-11-22 (direvisi 22 Nov setelah analisis 5 akun referensi)
- **Status:** Diterima — bagian produksi per fase (3–6 episode, blok A/B/C, `EP NN · HARI N`) digantikan oleh [0008](0008-konten-milestone.md) (1 Des 2026)
- **Menggantikan sebagian:** [0005](0005-format-konten.md) (jalur A saja; jalur B & C tetap)

## Konteks

Vlog #1–#5 sudah tayang (17–22 Nov). Hasil pengukuran 5 video + 4 snapshot Insights
(lihat project doc *Audit Produksi Vlog #1–#5*):

| | Vlog #1–#3 | Vlog #4–#5 |
|---|---|---|
| Rata-rata views | 758 | 1.437 |
| Layar terpakai | 33–35 % | 59–67 % |
| Rata-rata shot | 5,0–9,2 dtk | 3,3–3,7 dtk |

Dua masalah terpisah muncul:

**1. Masalah teknis produksi.** Shot ngomong direkam landscape lalu ditempel di kanvas
9:16 → 65 % layar jadi kotak hitam di Vlog #1–#3. Noise floor −37 dB (dengung AC) di
Vlog #2–#3. Loudness range 11–12,5 LU di Vlog #4–#5 (seharusnya ≤ 7). Durasi 64–97 dtk,
padahal target sendiri 25–45 dtk.

**2. Masalah alur kerja — ini yang menentukan.** Mengejar 1 posting/hari sambil
mengerjakan proyek tidak jalan. Yang dilakukan 17–22 Nov: proyek **dihentikan 5 hari**
supaya stok vlog tidak basi. Kalau proyek diteruskan, antrean edit jadi tertinggal fase
dari kenyataan, dan video yang sudah ketinggalan terasa malas diedit. Jadi bukan beban
edit per video yang jadi masalah, tapi **desync antara fase yang diedit dan fase yang
sedang dikerjakan**.

Format "tampil muka, ngomong spontan, posting apa adanya" juga menuntut performa di depan
kamera setiap kali ada progres — menambah gesekan di saat yang paling sibuk.

## Keputusan

### 1. Jalur A jadi VO dokumenter

Footage direkam tanpa beban performa; narasi ditulis dan direkam **setelah** fase selesai,
saat hasil akhirnya sudah diketahui. Default tanpa muka.

### 2. Produksi dibagi tiga blok per fase

| Blok | Lama | Isi | Yang **tidak** dilakukan |
|---|---|---|---|
| **A — Build** | 5–10 hari | Kerjakan fase sampai kelar. Rekam sesuai *capture brief* fase itu. Voice memo 20 dtk tiap langkah selesai. | Tidak ada editing sama sekali |
| **B — Produksi** | 1–2 hari | Edit **semua** episode fase itu sekaligus. **Satu sesi VO** untuk seluruh naskah. | Tidak ada pekerjaan proyek |
| **C — Tayang** | 3–6 hari | Posting 1 episode/hari dari stok. Blok A fase berikutnya **sudah jalan**. | Tidak ada editing |

Satu fase menghasilkan **8–12 postingan**, direncanakan di muka lewat *capture brief*.

### 2b. Tiga jenis konten — hanya satu yang bergantung jadwal build

| Jenis | Butuh footage baru? | Durasi | Per siklus |
|---|---|---|---|
| **A1 Episode build** | ✅ ya | 30–60 dtk | 6–8 |
| **A2 Episode diagram** — 1 konsep, 1 ilustrasi | ❌ tidak | 15–25 dtk | 5–6 |
| **D Selingan meme** — wajib tumbuh dari proyek ini | ❌ tidak | 10–20 dtk | 3–4 |

A2 dan D menjadi stok pengisi jeda blok A, sehingga akun tidak diam 5–10 hari.
Meme tidak mendapat nomor EP dan tidak membawa bar progres. Rasio ±1 meme tiap 3 postingan build.
Dasar: separuh konten @sebsdesktop berbentuk episode diagram dengan views setara episode build.

### 3. Capture brief per fase

Sebelum fase dimulai, tulis `content/fase/fase-NN-*.md`: pembagian episode, daftar shot
wajib per episode, dan momen yang harus ditangkap. Inilah yang membuat dokumentasi
terarah, bukan rekaman acak.

### 4. Episode bermuka tetap ada, tapi opsional

Maksimal **1 per fase**, biasanya penutup/rekap. Syarat: direkam **portrait penuh frame**
(bukan landscape yang di-letterbox), dengan B-roll menimpa sepanjang narasi.

### 5. Penanda seri

Stempel pojok kiri atas menggantikan `● REC VLOG #N`:

```
EP 06 · HARI 14
▰▰░░░░░ FASE 2/7
```

- `EP` lanjut dari Vlog #1–#5 → episode berikutnya **EP 06**.
- `HARI` dihitung sejak 17 Nov 2026 (Hari 1). Boleh melompat — justru jujur.
- Bar 7 segmen = 7 fase di roadmap. Menunjukkan seri ini punya garis akhir.

### 5b. Identitas visual & karakter
Cutting mat hijau + wajah OLED + satu warna aksen tetap, dipakai di semua jalur.
Asisten diperlakukan sebagai **karakter**, selalu disebut "dia"; wajah OLED muncul minimal
sekali di tiap postingan.

### 6. Target teknis wajib

| Parameter | Target |
|---|---|
| Durasi | 15–60 dtk — ikuti isi |
| Rata-rata shot | Secepat narasi melepas informasi; episode build ≤ 2 dtk |
| Uji keterbacaan | Orang awam paham payoff dalam 1 detik |
| Layar terpakai | 100 % — nol kotak hitam |
| Ekspor | 1080×1920, 30 fps |
| Loudness | −14 LUFS, true peak −1 dBTP, LRA ≤ 7 LU |
| Rekam footage | 1080p **30** fps (bukan 60) |

## Konsekuensi

### Positif
- Proyek tidak perlu berhenti lagi demi konten.
- Editing terkumpul di 1–2 hari, bukan tiap hari.
- Satu sesi VO per fase = loudness konsisten lintas episode secara otomatis.
- **Hook jadi lebih kuat:** naskah ditulis saat akhir cerita sudah diketahui. Hook Vlog #3
  (*"udah gw rakit dan flash tapi.."*) lemah justru karena ditulis sebelum tahu ujungnya.
- Tidak ada gugup, boleh ulang; dengung AC hilang karena VO direkam terkontrol.

### Negatif / yang diterima
- **"Posting apa adanya, minim usaha" dari 0005 gugur.** Usaha per episode naik; jumlah
  episode turun. Diterima: reach sudah sehat (1.400 views dengan 405 follower), yang kurang
  konversi follower (0,28 %).
- Saat blok C jalan, episode yang tayang memang tertinggal dari fase yang sedang dikerjakan.
  Diterima karena yang tayang adalah **babak utuh yang sudah selesai**, bukan potongan
  setengah jadi — dan tidak ada pekerjaan edit yang menumpuk saat itu.
- Latihan ngomong depan kamera berkurang. Diredam lewat keputusan 4.

### Yang tidak berubah
- Jalur B (carousel milestone, 12 topik) dan jalur C (tutorial YouTube dari rakitan kedua).
- Alasan inti 0005 — jangan merekam tutorial sambil membangun pertama kali — **makin kuat**:
  di format ini footage direkam tanpa beban performa sama sekali.
- Atribusi xiaozhi-esp32 (MIT) dan checklist privasi sebelum posting.
