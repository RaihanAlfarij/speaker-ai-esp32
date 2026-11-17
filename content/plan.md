# Rencana Konten — "Bikin Speaker AI dari Nol"

Gaya: **tech vlog / build in public** — posting apa adanya setiap ada progres, konsisten, minim usaha. Kegagalan ikut jadi konten.
Bahasa: **gue/lu — simpel dan hangat**, kayak ngobrol sama teman.

## 1. Tiga jalur

| Jalur | Kapan | Platform & format | Template |
|---|---|---|---|
| **A. Build vlog** ("Vlog #N") | Tiap ada progres (1 sesi kerja bisa jadi beberapa vlog) | IG Reels → YouTube Shorts → TikTok · 9:16, 1080×1920, 25–45 dtk | [`vlog/_template-vlog.md`](vlog/_template-vlog.md) |
| **B. Carousel milestone** | Saat milestone tercapai | IG feed → Threads · 4:5, 1080×1350 | [`episodes/_template.md`](episodes/_template.md) |
| **C. Tutorial YouTube** | Setelah v1 jadi (fase 7) | YouTube · 16:9, panjang | dibuat nanti dari catatan devlog |

- **"Vlog #N" = nomor per video**, bukan per hari/sesi. Satu sesi kerja (mis. semalam dari rakit sampai bisa ngobrol) bisa menghasilkan Vlog #1–#5 sekaligus.
- Tutorial (C) direkam dari **rakitan kedua** yang mulus, bukan dari rakitan pertama.

## 2. Format vlog (jalur A)

Terinspirasi vlog riset Deon di film *Chappie*: **tampil muka + suara sendiri**, ngomong langsung ke kamera (HP 2, setinggi mata), seperti catatan riset.

| Bagian | Durasi | Angle | Isi |
|---|---|---|---|
| Hook | 0–2 dtk | HP 2 / close-up | **Hasil atau pertanyaannya dulu** ("Akhirnya muncul juga!" / "Nyala nggak?"). Tiap vlog harus bisa dipahami tanpa nonton vlog sebelumnya |
| Buka | 2–7 dtk | Wajah | "Oke, balik lagi guys…" — posisi sekarang |
| Isi | ±7–25 dtk | B-roll: HP 1 atas, close-up, rekam layar (suara tetap jalan) | Apa yang dikerjakan |
| Kendala / jujur | ±5–10 dtk | Wajah + footage momen error | Kendala yang **beneran** terjadi + solusinya |
| Penutup | 3–5 dtk | Wajah, tangan meraih HP | **Pertanyaan terbuka** ke vlog berikutnya ("berfungsi nggak ya dia?") |

Aturan:
- **Kendala = yang beneran terjadi.** Naskah boleh disiapkan, tapi bagian kendala diisi setelah kejadian. Kalau mulus, bilang mulus.
- **Rekam momen error saat terjadi** (ambil HP 2 + reaksi spontan 3 dtk) — lebih kuat daripada cerita sesudahnya.
- Naskah gaya lisan per bagian; lama-lama cukup versi poin.
- Jangan pakai potongan film (hak cipta) — cukup sebut inspirasinya di caption.

### Stempel di layar (ditambahkan saat EDIT, bukan saat rekam)
Rekam pakai **kamera bawaan HP** (kualitas terbaik). Stempel dibuat di CapCut:
- **Pojok kiri atas:** `● REC  VLOG #01` (titik merah, boleh berkedip) dan di bawahnya `17.11.2026 · 21:40`.
- Font **monospace**, putih, bayangan tipis, kecil; animasi masuk *typewriter* ±0,5 dtk; tampil sepanjang video.
- Jam = **jam rekam asli** — lihat nama file (banyak HP Android menamai `VID_YYYYMMDD_HHMMSS`) atau info video di galeri. Kalau lewat tengah malam, tanggal ikut berganti — justru menunjukkan kerja semalam suntuk.
- Zona aman: hindari 20 % bawah (caption & tombol) dan sisi kanan (tombol like/komentar); stempel sedikit turun dari tepi atas (tab "Following/For You" di TikTok).
- Buat proyek Vlog #1 sekali dengan rapi → **duplikat proyeknya** untuk vlog berikutnya, ganti klip & angka saja.
- Auto-caption di bawah, gaya subtitle film (putih polos + bayangan).

### Konten cadangan (hari tanpa progres)
- **Masalah hari ini** — jelaskan error, minta saran penonton
- **Kenalan komponen** — 1 modul, 15 detik
- **Ngobrol random dengan AI-nya** — setelah speaker bisa bicara

## 3. Rencana vlog

| Vlog | Isi | Fase | Status |
|---|---|---|---|
| #1 | Pembuka: "gue mau bikin speaker AI dari nol" — murni wajah, komponen belum ditunjukkan — [`vlog-01-mulai.md`](vlog/vlog-01-mulai.md) | 0 | 📝 rencana siap |
| #2 | Tunjukkan semua komponen (knolling) + mulai wiring — [`vlog-02-komponen-wiring.md`](vlog/vlog-02-komponen-wiring.md) | 1 | 📝 rencana siap |
| #3 | Wiring selesai + kendala + flash firmware → "nyala nggak?" — [`vlog-03-flash.md`](vlog/vlog-03-flash.md) | 1 | 📝 rencana siap |
| #4 | OLED akhirnya nyala + atribusi xiaozhi → "bisa diajak ngobrol nggak?" — [`vlog-04-oled.md`](vlog/vlog-04-oled.md) | 1 | 📝 rencana siap |
| #5 | Ngobrol pertama dengan AI-nya (bayaran seri — rekam dari 2 kamera) | 1 | ⬜ |
| #6+ | Ikuti progres berikutnya | 2+ | ⬜ |

Vlog #1–#4 (mungkin #5) direkam dalam **satu sesi malam 17 Nov**. Urutan rekam: Vlog #1 dulu (meja masih polos) → knolling → wiring → flash → OLED.

### Strategi posting
- **1 vlog per hari, jam yang sama** (mulai 19.00–21.00 WIB; sesuaikan dengan Insights setelah 1–2 minggu).
- Rekam banyak sekaligus → **jaga stok 3–5 vlog** supaya tetap posting di hari tanpa progres.
- Boleh dicoba di hari pertama: Vlog #1 lalu #2 beberapa jam kemudian (Vlog #1 isinya cuma janji).
- Stempel pakai tanggal & jam rekam asli walaupun diposting belakangan.
- Pakai fitur **playlist/seri** di TikTok & YouTube; sematkan (pin) Vlog #1 di profil.

### Checklist sesi rekam semalam
- HP 1 rekam **per tahap** (wiring, flash, debug…), bukan satu file berjam-jam — hemat memori & HP tidak kepanasan.
- Kedua HP sambil dicas, mode pesawat + Jangan Ganggu, memori kosong ≥ 10 GB.
- Tepuk tangan tiap mulai rekam (penanda sinkron).
- Checklist kamera, cahaya & suara lengkap: [`vlog/vlog-01-mulai.md`](vlog/vlog-01-mulai.md).

## 4. Milestone carousel (jalur B)

| Ep | Topik | Fase | Hook Reels pendamping | Isi carousel | Status |
|---|---|---|---|---|---|
| 1 | Kenapa bikin ini | 0 | "Google Nest Mini, tapi rakit sendiri?" | Target fitur + arsitektur | ⬜ |
| 2 | Belanja komponen | 0 | Unboxing semua komponen | Daftar komponen + harga | ⬜ |
| 3 | Bongkar speaker BT rusak | 5 | "Speaker rusak ini jangan dibuang" | Cara uji driver & passive radiator | ⬜ |
| 4 | Desain power | 5 | Spot weld baterai | IP2312, BMS, MT3608 + tips aman | ⬜ |
| 5 | Mic + amp pertama | 1 | Bunyi pertama dari breadboard | Wiring I2S | ⬜ |
| 6 | Flash firmware | 1 | Ngobrol pertama dengan AI | Alur suara → server → jawaban | ⬜ |
| 7 | Bisa Bahasa Indonesia | 2 | "Akhirnya ngerti bahasa kita" | Whisper, LLM, TTS + biaya | ⬜ |
| 8 | OLED + touch + saklar mic | 3 | Wajah & ekspresi di OLED | UI + kenapa saklar mic fisik | ⬜ |
| 9 | Desain box + 3D print | 5 | Timelapse cetak casing | Hitungan box & passive radiator | ⬜ |
| 10 | Kontrol IoT | 4 | "Nyalakan lampu" pakai suara | MCP/MQTT ke modul | ⬜ |
| 11 | Putar musik | 4 | Minta lagu ke speaker | Cara kerja streaming | ⬜ |
| 12 | Reveal final | 6 | Adu suara vs Nest Mini | Rekap, total biaya, pelajaran | ⬜ |

Urutan tayang tidak harus sama dengan urutan pengerjaan.

## 5. Setup kamera (2 HP + 1 tripod + 1 holder)

**HP 1 — tripod, tampak atas (angle utama)**
- Tripod di belakang/samping meja, kepala ditekuk ke bawah (hampir tegak lurus; 60–75° juga oke).
- Rekam **horizontal 4K** → bisa di-crop 9:16 untuk Reels, versi lebar untuk YouTube.
- Posisi **tetap**; cukup tekan rekam tiap mulai sesi.

**HP 2 — holder meja, close-up (pendukung)**
- Rendah di samping, 30–45°, ke tangan/breadboard. **Vertikal 9:16**.
- Dipindah hanya untuk momen kunci (OLED menyala, LED ring, bunyi pertama, multimeter) atau untuk wajah/reaksi.

**Laptop — rekam layar**
- Win + Alt + R (Xbox Game Bar) atau OBS. Zoom browser/editor 125–150 %.

**Trik gambar**
- Cahaya jendela dari samping, bukan dari belakang; malam: lampu meja dipantulkan ke dinding.
- Kunci fokus & exposure (tekan lama di layar, AE/AF lock).
- Anti-flicker 50 Hz atau shutter 1/50–1/100.
- Mode pesawat + Jangan Ganggu, HP sambil dicas, cek sisa memori.
- Alas meja polos (cutting mat / karton gelap).
- **Tepuk tangan** di awal (sinkron 2 kamera) dan di momen penting (penanda saat edit).

## 6. Checklist stok footage (B-roll)
- [ ] Close-up tiap komponen
- [ ] Tangan memasang jumper / solder
- [ ] OLED menyala pertama kali
- [ ] Animasi ring LED
- [ ] Serial monitor bergulir
- [ ] Timelapse solder / wiring
- [ ] Angka di multimeter
- [ ] Speaker bergetar / bunyi
- [ ] Rekam layar: flash firmware, GitHub, ngobrol dengan Claude

## 7. File & penyimpanan
- Nama file: `YYYYMMDD_angle_keterangan.mp4` (contoh `20261117_atas_knolling.mp4`). Angle: `atas`, `close`, `layar`, `wajah`.
- Footage mentah **di luar git** (folder/drive terpisah). `content/**/raw/` sudah di-ignore sebagai cadangan.
- Hasil final kecil (thumbnail, slide PNG) boleh masuk git.

## 8. Checklist sebelum posting
- [ ] Tidak ada password WiFi, API key, `.config.yaml`, token, email pribadi di layar
- [ ] Atribusi: "firmware berbasis xiaozhi-esp32 (open-source, MIT)" bila relevan
- [ ] Caption + auto-caption dicek ejaannya
- [ ] Musik dari pustaka platform (aman hak cipta)
- [ ] Stempel `VLOG #N` + tanggal/jam rekam asli
- [ ] Catat di `docs/devlog.md`: vlog #N, link post

## 9. Edit
CapCut: potong cepat, auto-caption, teks singkat, musik bawaan. Target per sesi kerja: **beberapa vlog (per progres) + 3–5 foto** untuk carousel. Stempel & template: lihat bagian 2.

## Sudah diputuskan
- Tampil muka + suara sendiri, gaya vlog ala *Chappie* (17 Nov 2026)
- Bahasa gue/lu, simpel & hangat; penomoran "Vlog #N" per video; stempel `● REC  VLOG #N` + tanggal/jam ditambahkan saat edit (17 Nov 2026)
- Konten "setup proyek bareng Claude" dibuang dulu — bisa muncul lagi kalau sudah cocok (17 Nov 2026)

## Belum diputuskan
- Nama/persona asisten (bisa ditanyakan ke penonton)
