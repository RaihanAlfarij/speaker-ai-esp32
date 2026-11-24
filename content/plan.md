# Rencana Konten — "Bikin Speaker AI dari Nol"

Gaya: **dokumenter VO / build in public** — bangun dulu sampai satu fase kelar sambil didokumentasikan, narasi direkam belakangan. Kegagalan ikut jadi konten.
Bahasa: **gue/lu — simpel dan hangat**, kayak ngobrol sama teman.

> Format ini menggantikan daily vlog tampil-muka sejak 22 Nov 2026 — alasan & datanya di [`docs/decisions/0006-format-vo-dokumenter.md`](../docs/decisions/0006-format-vo-dokumenter.md).

## 1. Empat jalur

| Jalur | Kapan | Platform & format | Template |
|---|---|---|---|
| **A1. Episode build** ("EP NN") | Per fase — butuh footage dari blok A | IG Reels → Shorts → TikTok · 9:16, **30–60 dtk** | [`vlog/_template-episode.md`](vlog/_template-episode.md) |
| **A2. Episode diagram** ("EP NN") | Kapan saja — **tidak butuh footage** | sama · **15–25 dtk** | satu konsep, satu ilustrasi |
| **B. Carousel milestone** | Saat milestone tercapai | IG feed → Threads · 4:5, 1080×1350 | [`episodes/_template.md`](episodes/_template.md) |
| **C. Tutorial YouTube** | Setelah v1 jadi (fase 7) | YouTube · 16:9, panjang | dibuat nanti dari catatan devlog |
| **D. Selingan meme** | Pengisi jeda blok A | IG Reels → TikTok · 9:16, **10–20 dtk** | lihat bagian 2c |

- **"EP NN" = nomor per video, berjalan terus lintas fase.** Vlog #1–#5 (format lama) dihitung sebagai EP 01–05; episode berikutnya **EP 06**.
- Pembagian episode tiap fase ditentukan **di muka** lewat capture brief: [`fase/_template-capture-brief.md`](fase/_template-capture-brief.md).
- **1 fase = 8–12 postingan**: 6–8 episode build + 5–6 episode diagram + 3–4 selingan meme.
- **Hanya jalur A1 yang bergantung jadwal build.** A2 dan D bisa dibuat kapan saja — itu yang menjaga akun tetap hidup selama blok A.
- Tutorial (C) direkam dari **rakitan kedua** yang mulus, bukan dari rakitan pertama.

## 2. Format episode (jalur A)

**Dokumenter VO, tanpa muka.** Footage direkam saat mengerjakan proyek, tanpa beban
perform. Naskah ditulis **setelah fase selesai** — saat akhir ceritanya sudah diketahui —
lalu VO direkam terpisah di ruang terkontrol.

| Bagian | Durasi | Isi |
|---|---|---|
| Hook | 0–3 dtk | **Momen, bukan kalimat.** Hasil, kegagalan, atau perbandingan before/after. Harus bisa dipahami tanpa nonton episode sebelumnya |
| Konteks | 3–8 dtk | Satu kalimat: posisi sekarang dan apa yang mau dicapai |
| Proses | 8–45 dtk | 3–5 beat. Tiap beat = satu langkah + kenapa + hasilnya |
| Payoff | 45–55 dtk | Bukti berhasil (atau jujur kalau belum) |
| Kait | 55–60 dtk | Pertanyaan/janji ke episode berikut |

### Target teknis — wajib, bukan saran

| Parameter | Target | Kenapa |
|---|---|---|
| Durasi | **15–60 dtk** — ikuti isi, jangan dipaksa | Rentang referensi nyata 11–77 dtk. Realisasi Vlog #1–#5: 64–97 dtk, terlalu panjang |
| Rata-rata shot | **Secepat narasi melepas informasi.** Episode build ≤ 2 dtk; episode diagram tidak berlaku | ELONIC 4,5 dtk/shot tetap kuat karena narasinya; ZOEY 1,4 dtk karena tanpa narasi |
| Layar terpakai | **100 %** | Vlog #1–#3 membuang 65 % layar jadi kotak hitam |
| Ekspor | 1080×1920, 30 fps | Vlog #2 pernah keluar 478×850 |
| Loudness | −14 LUFS, peak −1 dBTP, **LRA ≤ 7 LU** | Vlog #5 −16,6 LUFS; LRA #4–#5 sampai 12,5. Semua referensi bernarasi: −12,7…−14,2 LUFS, LRA 3,2–5,2 |
| **Uji keterbacaan** | Orang yang tidak tahu apa itu ESP32 harus paham payoff-nya **dalam 1 detik** | Dua outlier @sebsdesktop (25,8 rb & 28,1 rb) lolos uji ini; reels teknis dalam mentok 2–4 rb |

### Urutan kerja: konsep dulu, naskah belakangan

Tiga tahap, dan kesalahan paling umum adalah memadatkannya jadi dua.

| Tahap | Kapan | Isi |
|---|---|---|
| **1. Konsep** | **Paling awal** — sebelum blok A, di capture brief | **Satu kalimat**: episode ini membuktikan apa, payoff-nya apa. Bukan naskah |
| **2. Struktur** | Setelah blok A, dari footage yang **benar-benar ada** | Rakit kasar: urutan beat, klip mana di detik berapa |
| **3. Naskah VO** | Terakhir, dibaca dari rakitan kasar | Kalimatnya menempel pada gambar yang sudah ada |

**Konsep ≠ naskah.** "Episode ini membuktikan dia akhirnya ngerti Bahasa Indonesia" itu
konsep — ditentukan di awal. *"Oke jadi hari ini gue ganti STT-nya…"* itu naskah —
ditulis paling akhir.

Kenapa urutannya begitu:
- **Naskah duluan → narasi tanpa gambar.** Ini kegagalan format lama: naskah Vlog #1 selesai sebelum ada footage, hasilnya 64 detik wajah bicara karena memang tidak ada gambar lain.
- **Footage duluan tanpa konsep → montase tanpa maksud**, dan VO-nya jatuh jadi daftar keterangan: "terus gue…, terus gue…".

**Uji cepat:** kalau VO lu menyebut sesuatu yang gambarnya tidak ada, naskahnya ditulis
terlalu cepat. Potong kalimatnya, atau ambil shot-nya.

### 2a. Episode diagram (jalur A2)

Satu konsep, satu ilustrasi, 15–25 detik, **tanpa footage sama sekali**. Separuh konten
@sebsdesktop berbentuk ini dan views-nya setara episode build (2,0–7,7 rb).

- Judulnya seperti heading buku, bukan jurnal harian: *"Dua jenis RAM"*, *"Kenapa STT bawaan nggak bisa Bahasa Indonesia"* — bukan *"hari ini gue ngapain"*.
- Satu slide boleh beranimasi bertahap (kotak menyala satu per satu), seperti diagram "CARA KERJANYA" di Vlog #5 — tapi jadi **video utuh**, bukan sisipan.
- Bisa dibuat kapan saja dari ilmu yang sudah ada → stok pengisi jeda blok A.
- Gaya tetap: satu warna aksen, latar polos, teks besar.

### 2b. Identitas visual — kunci dan jangan diubah

Setiap frame @sebsdesktop langsung dikenali punya dia. Punya lu:
**cutting mat hijau + wajah OLED + satu warna aksen tetap.** Pakai di semua jalur, termasuk meme.

**Perlakukan asisten sebagai karakter, bukan perangkat.** Selalu sebut "dia", bukan "alatnya".
Wajah OLED muncul minimal sekali di tiap postingan. Monty membuktikan personifikasi itu
mesin ceritanya, bukan hiasan.

### 2c. Selingan (jalur D) — dua rasa

Sama-sama: **tidak dapat nomor EP, tidak dapat bar progres, tidak butuh footage baru.**
Keduanya stok pengisi jeda blok A.

| Rasa | Isi | Durasi |
|---|---|---|
| **D-meme** | Lucu, tumbuh dari kejadian nyata di proyek | 10–20 dtk |
| **D-mood** | Musik + lirik motivasi di atas footage proses | 20–30 dtk |

---

#### D-mood — format lirik motivasi

**Aturan inti: lirik harus nempel ke gambarnya.**

Format ini hidup atau mati di satu hal — apakah satu baris lirik mendarat tepat di gambar
yang bikin baris itu *berarti*. Bukan teks yang kebetulan lewat di atas video.

| | |
|---|---|
| ❌ Mati | "keep going" di atas breadboard yang cuma digeser pelan — tidak berarti apa-apa |
| ✅ Hidup | "keep going" di atas layar error, build gagal, atau jam 02.47 di pojok layar |

**Cara kerjanya dibalik:** pilih dulu **5–8 baris lirik** yang mau ditampilkan, baru cari
shot yang bikin tiap baris mendarat. Jangan rakit footage dulu lalu tempel lirik di atasnya.

**Aturan lain**
- **Maksimal 1 dari 3 postingan**, dan **jangan dua kali berturut-turut.** Selang-seling dengan episode diagram supaya informasinya tetap jalan.
- Lirik **diketik manual**, bukan auto-caption — auto-caption salah transkrip dan tidak nempel di ketukan.
- Musik **dari pustaka platform** supaya audionya aman.
- ⚠️ Semua kata di layar pada format ini adalah kata orang lain. Tiga video beruntun berarti **suara lu hilang seminggu**, persis setelah lu baru membangunnya. Itu alasan rasionya dijaga.
- Target audio tetap: **−14 LUFS, true peak −1 dBTP.**

**Kalau subjeknya kerja layar (ESP-IDF, VS Code, terminal):**
Rekam **ruangannya, bukan layarnya.** Layar itu sumber cahaya, bukan subjek.
- Makro layar dari samping, fokus dangkal → teks jadi tekstur, bukan bacaan
- Tangan di keyboard, cahaya layar jatuh ke tangan
- Jam dini hari, gelas kopi, kabel berantakan, kipas laptop
- Terminal yang bergulir cepat = tekstur bagus
- Ruangan gelap + glow layar = estetiknya praktis gratis

Rekaman layar mentah (screen capture penuh) **tidak cocok** untuk format ini — datar dan
teksnya tidak kebaca di ukuran Reels. Simpan itu untuk episode build dan diagram.

---

#### D-meme

Pengisi jeda blok A sekaligus variasi. **Syarat mutlak: meme yang tumbuh dari proyek ini**,
bukan meme coding generik — meme generik menarik penonton yang tidak peduli speaker lu.

| Aturan | |
|---|---|
| Nomor | **Tidak dapat nomor EP, tidak dapat bar progres.** Ini bukan episode |
| Durasi | 10–20 dtk |
| Batas usaha | Sekali take, maksimal 20 menit edit. Lebih dari itu berarti lu sedang bikin episode — batalkan |
| Wajib | Perangkatnya muncul. Wajah OLED itu merek lu |
| Rasio | ±1 meme tiap 3 postingan build |

Ini juga tempat paling aman untuk **tampil muka** — 10 detik, tanpa naskah, personality
justru intinya. Risikonya nol.

Bank meme dari kejadian nyata (semua tercatat di `docs/devlog.md`): minta lagu Indonesia →
dapat lagu Mandarin · speaker mendengar suaranya sendiri lalu mengulang · "tutup mic" tapi
dia tetap lanjut · ditanya harga emas → mengarang dengan pede · OLED penuh "semut" ·
POV jam 2 pagi ngobrol sama speaker buatan sendiri · gue vs ESP-IDF (3 jebakan) ·
manggil "Hi Jason" tapi dia tidak kenal namanya sendiri lagi.

⚠️ Meme adalah konten paling gampang dan paling seru dibuat, jadi paling gampang jadi
pelarian dari mengerjakan proyek. Kalau dalam seminggu ada 4 meme dan 0 progres, itu tandanya.

### Episode bermuka — maksimal 1 per fase, opsional
Biasanya episode penutup/rekap, saat personality memang jadi nilainya.
Syarat: direkam **portrait penuh frame** (jangan landscape lalu di-letterbox), dan
B-roll menimpa sepanjang narasi.

### Merekam VO
- Ruang kecil berkain — dalam lemari baju, atau duduk di kasur dengan selimut di belakang.
- **AC mati.** Dengung AC terukur −37 dB di Vlog #2–#3; ini penyebabnya.
- HP 15–20 cm dari mulut, **sedikit menyamping** supaya huruf P/B tidak nyeplak.
- Rekam **per kalimat**, jeda 2 detik. Salah → ulang kalimat itu saja.
- **Satu sesi VO untuk seluruh episode satu fase** → loudness otomatis konsisten.
- Naskah dibaca, tapi ditulis dengan bahasa lisan. Baca keras 1× dulu; yang kaku, tulis ulang.

### Stempel di layar (ditambahkan saat EDIT)
Pojok kiri atas, monospace, putih, bayangan tipis, kecil:

```
EP 06 · HARI 14
▰▰░░░░░ FASE 2/7
```

- `HARI` dihitung sejak **17 Nov 2026 = Hari 1**. Boleh melompat — justru jujur.
- Bar 7 segmen = 7 fase roadmap; menunjukkan seri ini punya garis akhir.
- Zona aman: hindari 20 % bawah (caption & tombol) dan sisi kanan; turun sedikit dari tepi atas.
- Buat sekali dengan rapi → **duplikat proyeknya** untuk episode berikutnya.
- Auto-caption di bawah, gaya subtitle film (putih polos + bayangan).

### Konten cadangan (kalau stok episode habis)
- **Masalah hari ini** — jelaskan error, minta saran penonton
- **Kenalan komponen** — 1 modul, 15 detik
- **Ngobrol random dengan AI-nya**


## 3. Siklus produksi per fase

Satu fase roadmap = satu babak cerita = **8–12 postingan**. Produksinya dipecah tiga blok
yang tidak boleh tumpang tindih.

| Blok | Lama | Yang dikerjakan | Yang **tidak** dikerjakan |
|---|---|---|---|
| **A — Build** | 5–10 hari | Kerjakan fase sampai kelar. Rekam sesuai capture brief. Voice memo tiap langkah. **Tayangkan stok episode diagram & meme.** | Tidak ada editing episode build |
| **B — Produksi** | 1–2 hari | Edit **semua** episode fase itu sekaligus. **Satu sesi VO** untuk seluruh naskah. | Tidak ada pekerjaan proyek |
| **C — Tayang** | 3–6 hari | Posting 1 episode/hari dari stok. Blok A fase berikutnya **sudah jalan**. | Tidak ada editing |

### Kenapa dibagi begini
Masalah 17–22 Nov bukan beban edit per video, tapi **desync**: mengejar 1 posting/hari
memaksa proyek berhenti 5 hari. Kalau proyek diteruskan, antrean edit jadi tertinggal
fase dari kenyataan dan terasa malas dikerjakan.

Dengan pembagian ini, saat blok C berjalan memang ada jarak antara yang tayang dan yang
dikerjakan — tapi **tidak ada pekerjaan edit yang menumpuk**, dan yang tayang adalah babak
utuh yang sudah selesai, bukan potongan setengah jadi.

Bonus yang tidak kelihatan: naskah ditulis saat **akhir ceritanya sudah diketahui**, jadi
hook-nya bisa menjanjikan payoff dengan jujur. Hook Vlog #3 (*"udah gw rakit dan flash
tapi.."*) lemah justru karena ditulis sebelum tahu ujungnya.

### Jeda blok A tidak boleh bikin akun diam
Blok A makan 5–10 hari. Isi dengan **episode diagram (A2)** dan **selingan meme (D)** —
dua-duanya tidak butuh footage baru, jadi bisa dibuat kapan saja dan ditumpuk jadi stok.

| Jenis | Butuh footage baru? | Per siklus fase |
|---|---|---|
| Episode build (A1) | ✅ ya | 6–8 |
| Episode diagram (A2) | ❌ tidak | 5–6 |
| Selingan meme (D) | ❌ tidak | 3–4 |

Total 15–18 postingan per siklus ±2,5 minggu — **kembali ke hampir 1/hari**, tanpa desync,
karena dua dari tiga jenis tidak menunggu proyeknya jalan.

### Capture brief — ditulis sebelum blok A
Tanpa ini, dokumentasi jadi rekaman acak yang tidak merakit jadi episode.
Template: [`fase/_template-capture-brief.md`](fase/_template-capture-brief.md).
Fase berjalan: [`fase/fase-02-server-sendiri.md`](fase/fase-02-server-sendiri.md).
Rekap fase 1: [`fase/ep-06-rekap-fase-1.md`](fase/ep-06-rekap-fase-1.md).

### Peta fase → episode

| Fase | Isi | Episode | Status |
|---|---|---|---|
| 1 | Rakit breadboard + flash firmware siap pakai | EP 01–05 (format vlog lama) | ✅ tayang |
| 1 | **Rekap fase 1** — episode pertama format baru, kandidat pin profil | **EP 06** | 🟡 brief siap |
| 2 | Server sendiri + Whisper + LLM + TTS Indonesia; build firmware sendiri | EP 07–12 + 6 episode diagram | 🟡 brief siap |
| 3 | Ring LED, touch, UI OLED, multi-SSID | EP 13+ | ⬜ |
| 4 | Plugin musik + IoT | ⬜ | ⬜ |
| 5 | Daya portable + box akustik + casing | ⬜ | ⬜ |
| 6 | Finishing + rilis open-source | ⬜ | ⬜ |
| 7 | Rakitan kedua → tutorial YouTube (jalur C) | — | ⬜ |

### Strategi posting
- **1 postingan/hari**, jam yang sama (19.00–21.00 WIB; sesuaikan dengan Insights). Selama blok C dari stok episode build; selama blok A dari stok diagram & meme.
- Pakai fitur playlist/seri di TikTok & YouTube.
- Tiap episode ditutup ajakan eksplisit: *"besok dia gue ajarin X — follow biar nggak ketinggalan."*
  Konversi follower saat ini 0,28 % (4.200 views → +9 follower); ini yang mau dinaikkan.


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

## 5. Setup kamera & rekam

Peran kedua HP **berubah** dari format lama: HP 1 bukan lagi kamera wajah dan bukan lagi
sumber suara utama (suara sekarang dari VO terpisah).

**HP 1 — dipegang, kamera close-up (portrait, 1080p 30 fps)**
- Detail: komponen, OLED, tangan, reaksi fisik perangkat.
- Pola tiap langkah: **Sebelum** (5 dtk statis) → **Tangan/aksi** (10–15 dtk) → **Hasil** (5–10 dtk).
- Klip 10–20 detik. Mulai rekam **tepat sebelum** tangan masuk frame.

**HP 2 — tripod, jaring pengaman**
- **Time-lapse** untuk sesi panjang (88 menit → 30 dtk, ±50 MB), atau nonstop **1080p 30 fps**.
- Asuransi saja, bukan bahan utama.

**Laptop — rekam layar** (OBS / Win+Alt+R), zoom UI **125–150 %**.
Jangan merekam monitor pakai kamera HP; teks tidak terbaca di 9:16.

### ⚠️ Jangan ulangi ini
- **30 fps, bukan 60.** Sesi 18 Nov terekam 1080p**60** → 88 menit, 13,5 GB, 318.000 frame
  untuk dicari momen 1–3 detiknya.
- **Jangan rekam nonstop sebagai bahan utama.** Di sesi 21 Nov sudah otomatis pakai klip
  12–20 detik, tujuh klip, semuanya kepakai. Itu polanya — jadikan aturan.

### Voice memo — kebiasaan paling penting
Tiap selesai satu langkah, rekam memo 20 detik di HP:

> *"21.40. OLED nyala tapi semut semua. Kayaknya firmware rilis pakai SSD1306, modul gue SH1106."*

Satu kebiasaan, tiga hasil: **penanda waktu** untuk mencari di footage, **isi `docs/devlog.md`**,
dan **kerangka naskah VO** yang nadanya masih segar.

### Momen error boleh di-stage ulang
Gejala yang reproducible (OLED "semut", `esptool failed to connect`, build error) boleh
dipicu ulang lalu direkam close-up 10 detik. Ini dokumentasi jujur, bukan rekayasa —
dokumenter profesional selalu begini. Yang tidak boleh: mengarang kejadian yang tidak pernah ada.

### Suara & cahaya
- AC mati saat merekam VO; pintu ditutup.
- Cahaya dari depan-samping; malam: lampu meja dipantulkan ke dinding.
- Kunci fokus & exposure (AE/AF lock); anti-flicker 50 Hz.
- Mode pesawat + Jangan Ganggu, HP sambil dicas, cek sisa memori.
- Alas meja polos (cutting mat / karton gelap).
- Ketuk meja 2× di momen penting — spike-nya kelihatan di gelombang audio CapCut.


## 6. Checklist stok footage (B-roll)
- [ ] Close-up tiap komponen
- [ ] Tangan memasang jumper / solder
- [ ] OLED menyala pertama kali
- [ ] Animasi ring LED
- [ ] Serial monitor bergulir
- [ ] Timelapse solder / wiring
- [ ] Angka di multimeter
- [ ] Speaker bergetar / bunyi
- [ ] Rekam layar: flash firmware, terminal, log bergulir
- [ ] Pasangan **before/after** dengan kalimat uji yang sama (wajib tiap kali ganti config)
- [ ] Time-lapse satu sesi kerja penuh
- [ ] Tangan di keyboard, cahaya layar di wajah — tanpa memperlihatkan wajah penuh

## 7. File & penyimpanan
- Nama file: `YYYYMMDD_angle_keterangan.mp4` (contoh `20261117_close_oled-nyala.mp4`). Angle: `close`, `layar`, `wide`, `timelapse`, `muka`.
- Voice memo: `YYYYMMDD_HHMM_memo.m4a` — simpan sampai entri devlog-nya ditulis.
- VO final per episode: `epNN_vo.wav`.
- Footage mentah **di luar git** (folder/drive terpisah). `content/**/raw/` sudah di-ignore sebagai cadangan.
- Hasil final kecil (thumbnail, slide PNG) boleh masuk git.

## 8. Checklist sebelum posting
- [ ] Tidak ada password WiFi, API key, `.config.yaml`, token, email pribadi di layar
- [ ] Atribusi: "firmware berbasis xiaozhi-esp32 (open-source, MIT)" bila relevan
- [ ] Caption + auto-caption dicek ejaannya
- [ ] Musik dari pustaka platform (aman hak cipta)
- [ ] Stempel `EP NN · HARI N` + bar progres fase
- [ ] **Nol kotak hitam** — tidak ada satu frame pun yang tidak penuh
- [ ] Durasi 40–60 dtk; rata-rata shot ≤ 2 dtk
- [ ] Ekspor 1080×1920 30 fps (cek resolusinya — Vlog #2 pernah keluar 478×850)
- [ ] Loudness −14 LUFS, true peak −1 dBTP, LRA ≤ 7 LU
- [ ] Ajakan follow eksplisit di detik terakhir
- [ ] Catat di `docs/devlog.md`: EP NN, link post

## 9. Edit

CapCut. Satu proyek template dibuat rapi sekali → duplikat untuk tiap episode.

**Urutan kerja blok B (per fase, sekali jalan):**
1. Potong klip panjang **di galeri HP** dulu — jangan impor file mentah ke CapCut.
2. Rakit kasar semua episode fase itu dari capture brief (belum ada narasi).
3. Tulis naskah tiap episode **dari rakitan kasarnya**, bukan sebaliknya.
4. **Rekam VO semua episode dalam satu sesi.**
5. Tempel VO, rapatkan potongan sampai ≤ 2 dtk/shot, auto-caption, stempel, musik.
6. Ekspor 1080×1920 30 fps; cek loudness −14 LUFS / LRA ≤ 7 LU.

Target tiap sesi kerja: beberapa episode + 3–5 foto untuk carousel.


## Sudah diputuskan
- Jalur A jadi **dokumenter VO per fase**, default tanpa muka (22 Nov 2026, ADR 0006)
- Produksi dibagi blok **Build → Produksi → Tayang**; 1 fase = 3–6 episode (22 Nov 2026)
- Penomoran **EP NN** berjalan lintas fase; Vlog #1–#5 = EP 01–05, berikutnya EP 06 (22 Nov 2026)
- Stempel `EP NN · HARI N` + bar progres 7 fase, menggantikan `● REC VLOG #N` (22 Nov 2026)
- Episode bermuka maksimal 1 per fase, opsional, wajib portrait penuh frame (22 Nov 2026)
- Vlog #1–#5 yang sudah tayang dibiarkan apa adanya (22 Nov 2026)
- Nama asisten **Jason** dikunci sementara, mengikuti wake word; kalau diganti nanti, dibuatkan episode khusus (22 Nov 2026)
- Bahasa gue/lu, simpel & hangat (17 Nov 2026)
- Konten "setup proyek bareng Claude" dibuang dulu (17 Nov 2026)

### Arsip format lama
Naskah Vlog #1–#4 format tampil-muka ada di [`vlog/`](vlog/) dengan penanda arsip di
bagian atas tiap file. Jangan dihapus — itu catatan EP 01–05 yang sudah tayang.


## Belum diputuskan
- Nama asisten permanen (Jason masih sementara — ikut wake word `wn9_hijason_tts2`)
- Musik latar: pakai atau tidak. Vlog #1–#5 tidak pakai sama sekali; jeda sunyi di #5 sampai 55 %
