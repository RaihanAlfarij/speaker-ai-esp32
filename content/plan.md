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

Terinspirasi vlog riset Deon di film *Chappie*: **tampil muka + suara sendiri**, ngomong langsung ke kamera (HP 1 wajah, setinggi mata), seperti catatan riset. Tujuannya **dokumentasi + berbagi pengalaman**: tiap vlog menjelaskan *apa* yang dikerjakan, *kenapa*, dan satu tips/pelajaran.

| Bagian | Durasi | Angle | Isi |
|---|---|---|---|
| Hook | 0–2 dtk | HP 1 close-up / wajah | **Hasil atau pertanyaannya dulu** ("Akhirnya muncul juga!" / "Nyala nggak?"). Tiap vlog harus bisa dipahami tanpa nonton vlog sebelumnya |
| Buka | 2–7 dtk | Wajah | "Oke, balik lagi guys…" — posisi sekarang |
| Isi | ±7–25 dtk | B-roll: close-up HP 1, HP 2 samping, rekam layar (suara tetap jalan) | Apa yang dikerjakan + **kenapa** |
| Kendala / jujur | ±5–10 dtk | Wajah + footage momen error | Kendala yang **beneran** terjadi + solusinya |
| Penutup | 3–5 dtk | Wajah, tangan meraih HP | **Pertanyaan terbuka** ke vlog berikutnya ("berfungsi nggak ya dia?") |

Aturan:
- **Kendala = yang beneran terjadi.** Naskah boleh disiapkan, tapi bagian kendala diisi setelah kejadian. Kalau mulus, bilang mulus.
- **Momen error terekam otomatis** oleh HP 2 samping (nonstop) — catat jamnya. Kalau sempat, ambil HP 1 untuk close-up + reaksi spontan 3 dtk.
- Bagian kendala di naskah ditulis **dua versi** (A: ada kendala, B: mulus) — pakai yang sesuai kejadian.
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
- HP 2 samping rekam **nonstop 1080p** (4K bisa puluhan GB per jam), sambil dicas; memori kosong ≥ 30 GB.
- HP 1 wajah merekam **setiap satu tahap selesai** — selagi masih fresh.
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

**HP 1 — wajah / vlog (holder, kamera depan, vertikal 9:16)**
- Di depan, setinggi mata, ±50–70 cm. Merekam **setiap satu tahap selesai** (Vlog #N).
- Juga dipakai **dipegang** untuk shot tampak atas (knolling) dan close-up (komponen, OLED menyala, reaksi).
- **Sumber suara utama** — paling dekat ke mulut.

**HP 2 — samping (tripod, kanan agak belakang, rekam nonstop)**
- Frame: tangan + breadboard + sebagian layar laptop ("ngintip" layar). Horizontal, **1080p 30 fps**.
- Rekam terus sepanjang sesi → bahan B-roll, timelapse, dan **momen error yang tidak sempat direkam HP 1**. Catat jam kejadian penting.
- Suaranya (dengung AC, langkah kaki) **tidak dipakai** untuk bagian ngomong — di edit dikecilkan/dimatikan atau diganti musik pelan.
- ⚠️ Layar laptop ikut terekam: saat mengetik password WiFi/akun, tutup layar atau catat jamnya untuk di-blur.

**Laptop — rekam layar** (untuk teks yang perlu terbaca jelas: flashing, kode)
- Snipping Tool (Win + Shift + R), Xbox Game Bar (Win + Alt + R, hanya satu aplikasi), atau OBS. Zoom 125–150 %.

**Suara**
- AC dimatikan sebentar **hanya saat ngomong ke HP 1**; pintu ditutup.
- Ada langkah kaki / suara orang saat ngomong → diam, ulangi kalimatnya (dipotong saat edit).
- Dengung yang konstan bisa dikurangi dengan fitur pengurang noise di menu audio CapCut; suara sesaat (langkah kaki) lebih sulit — lebih baik diulang.
- Opsional nanti: mic clip-on untuk HP 1.

**Trik gambar**
- Cahaya dari depan-samping wajah; malam: lampu meja dipantulkan ke dinding.
- Kunci fokus & exposure (tekan lama di layar, AE/AF lock); anti-flicker 50 Hz.
- Mode pesawat + Jangan Ganggu, HP sambil dicas, cek sisa memori.
- Alas meja polos (cutting mat / karton gelap).
- **Tepuk tangan** di awal (sinkron 2 kamera) dan di momen penting (penanda saat edit).

### Cara ngomong lancar tanpa hafalan kata per kata
1. **Hafal kartu kata kunci, bukan naskahnya.** Tiap file vlog punya 5 baris kata kunci = urutan cerita. Ngomong pakai kalimat sendiri; naskah cuma contoh.
2. **Hafal persis 2 kalimat saja:** kalimat pembuka (hook) dan kalimat penutup. Yang di tengah boleh bebas.
3. **Rekam per blok**, bukan satu video utuh. Satu blok = satu baris kata kunci (5–10 dtk). Salah? Diam 2 dtk, ulangi kalimat itu saja. Sambungan ditutup B-roll / jump cut.
4. **Baca keras-keras 2–3×** sebelum rekam, lalu coba sekali tanpa melihat. Take pertama = pemanasan.
5. **Contekan dekat lensa:** kartu kata kunci di kertas kecil yang ditempel tepat di bawah/samping HP 1, atau di layar laptop di belakang HP — mata tetap dekat lensa. Aplikasi teleprompter juga bisa, tapi membaca kalimat utuh biasanya bikin terdengar kaku; pakai untuk kata kunci saja.
6. **Ngomong sedikit lebih pelan & lebih semangat** dari biasa; beri jeda antar-blok (memudahkan potong).
7. Kamu baru selesai mengerjakan tahapnya — **ceritakan saja apa yang barusan terjadi**, seperti cerita ke teman. Itu yang paling natural.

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
