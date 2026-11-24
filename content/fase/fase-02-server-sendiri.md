# Capture Brief — Fase 2: Otak sendiri (server + firmware build sendiri)

- **Fase roadmap:** 2 — server sendiri (Docker) + Whisper + LLM + TTS Indonesia; build firmware sendiri (SH1106)
- **Tanda fase selesai:** Jason fasih Bahasa Indonesia, jalan di server milik sendiri
- **Perkiraan blok A:** 7–10 hari
- **Jumlah episode:** 6 episode build (EP 07 – EP 12) + 6 episode diagram
- **Episode bermuka:** EP 12 (rekap + biaya)
- **Milestone carousel yang ikut tercapai:** Ep 7 ("Bisa Bahasa Indonesia")

---

## Masalah khas fase ini: ini fase layar, bukan fase tangan

Fase 1 visualnya gampang — ada kabel, breadboard, solder, OLED nyala. Fase 2 isinya
terminal, Docker, dan file config. Kalau direkam apa adanya, hasilnya 6 episode orang
ngetik. Itu mati di Reels.

**Aturan pengikat fase ini:**

> **Setiap perubahan di server wajib didemokan di speaker fisik dalam episode yang sama.**
> Layar menjelaskan *kenapa*; speaker membuktikan *jadi apa*. Tanpa shot kedua, episodenya
> tidak layak tayang.

Konsekuensi praktis: tiap kali mau ganti config, **rekam dulu speaker-nya dalam kondisi
lama** (10 dtk). Setelah diganti, rekam lagi kondisi barunya dengan kalimat uji yang
**persis sama**. Pasangan before/after itu bahan hook paling kuat di fase ini, dan tidak
bisa dibuat ulang setelah config-nya terlanjur diganti.

### Alat rekam fase 2

| Sumber | Setting | Dipakai untuk |
|---|---|---|
| **Rekam layar laptop** (OBS / Win+Alt+R) | 1080p30, zoom UI **125–150 %** | Terminal, Docker, config, log — sumber utama |
| **HP 1 (dipegang)** | 1080p30, portrait | Close-up speaker, OLED, reaksi fisik |
| **HP 2 (tripod)** | Time-lapse | Sesi ngoding panjang → 20 dtk B-roll |
| **Voice memo** | — | 20 dtk tiap langkah selesai |

Jangan rekam monitor pakai kamera HP. Teks tidak akan terbaca di 9:16.

---

## Pembagian episode

### EP 07 — "Kenapa gue pindah dari server orang lain"
- **Hook:** minta lagu Indonesia ke Jason → yang keluar lagu Mandarin / tidak ketemu. Rekam reaksi speaker apa adanya.
- **Pertanyaan:** kenapa server resmi xiaozhi.me tidak cukup?
- **Payoff:** tiga batasan nyata — katalog musik cuma Mandarin, tidak boleh untuk komersial, tidak bisa tambah plugin sendiri.
- **Kait:** "jadi otaknya mau gue pindahin ke rumah."

**Shot wajib**
- [ ] Minta 2–3 lagu Indonesia ke Jason, rekam hasilnya (HP 1, portrait, close-up speaker + OLED)
- [ ] Rekam layar: log server menunjukkan `search_music` tidak menemukan lagu
- [ ] Rekam layar: halaman console xiaozhi.me (sensor dulu bagian akun/token)
- [ ] Close-up speaker diam/bingung — bahan potongan lucu

> ⚠️ Shot ini **harus diambil sebelum pindah server**. Setelah pindah, kondisi lamanya hilang.

---

### EP 08 — "Mindahin otaknya ke PC rumah"
- **Hook:** OLED berubah dari nama server resmi ke IP lokal — bukti dia sekarang nyambung ke rumah sendiri.
- **Pertanyaan:** apa isi "otak" sebuah speaker AI?
- **Payoff:** xiaozhi-esp32-server jalan di Docker, speaker nyambung — tapi suaranya masih default.
- **Kait:** "dia nyambung, tapi belum ngerti bahasa kita."

**Shot wajib**
- [ ] Rekam layar: `docker compose up`, container naik satu per satu
- [ ] Rekam layar: 3 kotak arsitektur (STT → LLM → TTS) — pakai ulang diagram "CARA KERJANYA" dari Vlog #5, ganti isinya
- [ ] HP 1: OLED menampilkan koneksi ke IP lokal
- [ ] HP 1: ngobrol pertama lewat server sendiri
- [ ] Time-lapse PC rumah menyala + sesi setup

---

### EP 09 — "Ngajarin dia ngerti Bahasa Indonesia"
- **Hook:** before/after dengan **kalimat uji yang sama persis**. Versi lama salah tangkap, versi baru benar.
- **Pertanyaan:** kenapa STT bawaan tidak bisa Bahasa Indonesia?
- **Payoff:** SenseVoice tidak mendukung ID → ganti Whisper large-v3-turbo via Groq.
- **Kait:** "ngerti sih, tapi suaranya masih kaku."

**Shot wajib**
- [ ] **Sebelum ganti:** ucapkan kalimat uji baku ke Jason, rekam hasil salahnya
- [ ] Rekam layar: log STT menampilkan hasil transkrip yang ngaco
- [ ] Rekam layar: bagian config tempat STT diganti
- [ ] **Sesudah ganti:** kalimat uji **yang sama**, hasil benar
- [ ] Rekam layar: dashboard pemakaian Groq (bukti murah/gratis)

> **Kalimat uji baku fase ini — pakai yang sama di semua before/after:**
> *"Jason, jelasin kenapa langit warnanya biru."*

---

### EP 10 — "Ganti suaranya biar nggak kayak robot"
- **Hook:** adu suara langsung — TTS lama vs `id-ID-ArdiNeural`, kalimat sama, potong bolak-balik.
- **Pertanyaan:** kenapa suara TTS terdengar aneh untuk telinga Indonesia?
- **Payoff:** Edge TTS suara Indonesia, gratis.
- **Kait:** "sekarang firmware-nya yang mau gue bikin sendiri."

**Shot wajib**
- [ ] Rekam audio bersih kalimat uji dengan suara lama (rekam dari speaker, HP 1 dekat)
- [ ] Rekam layar: daftar pilihan suara id-ID (Ardi vs Gadis)
- [ ] Rekam audio kedua suara baru, kalimat uji yang sama
- [ ] HP 1: close-up OLED saat status "Berbicara…" dengan suara baru

> Audio adu-suara direkam **dari speaker fisik**, bukan dari file di laptop. Yang
> menarik justru bunyi di ruangan nyata.

---

### EP 11 — "Build firmware sendiri — dan 3 jebakan sebelum sempat nge-build"

> Diperbarui 22 Nov sesuai temuan nyata di `docs/devlog.md` dan `docs/build-firmware.md`.
> Materinya ternyata lebih kaya dari perkiraan — kalau kepanjangan, pecah jadi EP 11a
> (tiga jebakan) dan EP 11b (build + flash + bukti jalan).

- **Hook:** layar error, teks besar: *"gue belum nulis satu baris kode pun, udah stuck 3 kali."*
- **Pertanyaan:** kenapa tidak pakai firmware builder xiaozhi.me terus saja?
- **Payoff:** firmware hasil build sendiri jalan — syarat wajib sebelum bisa modifikasi apa pun di fase 3.
- **Kait:** "sekarang dia bener-bener punya gue — fase depan gue ganti wajah OLED-nya."

**Tiga jebakan nyata (sudah kejadian, tinggal direkam ulang)**
1. **Path berspasi.** ESP-IDF tidak menerima `D:\Data raihan\Speaker AI Esp32` → repo dipindah ke `D:\VScode\Speaker-AI-Esp32`. Relatable buat siapa pun yang naruh proyek di folder "Documents/My Projects".
2. **Extension ≠ toolchain.** Cari "ESP-IDF v6.1" di marketplace VS Code tidak ketemu — versi IDF dipilih di **EIM** setelah extension terpasang.
3. **Wake word "Hi Jason" tidak ada di source.** `wn9_hijason_tts2` milik firmware builder xiaozhi.me. Build sendiri harus turun ke model bawaan (`hiesp`) atau MultiNet custom.

**Shot wajib**
- [ ] Rekam layar: error path berspasi + proses pindah folder
- [ ] Rekam layar: marketplace VS Code (tidak ada v6.1) lalu EIM (ada) — potong bolak-balik
- [ ] Rekam layar: instalasi ESP-IDF v6.1.1 (percepat 10–20×)
- [ ] Rekam layar: `idf.py reconfigure` → daftar wake word asli; sorot tidak adanya `hijason`
- [ ] Rekam layar: `scripts/build.py` jalan, build sukses + ukuran `merged-binary.bin`
- [ ] Rekam layar: flash via esptool
- [ ] HP 1: speaker hidup dengan firmware hasil build sendiri
- [ ] **HP 1: panggil pakai wake word baru** — momen "namanya berubah", bahan emosional terbaik di episode ini
- [ ] Cadangan kalau build lokal gagal: rekam layar GitHub Actions di fork + unduh artefak

---

### EP 12 — "Sebulan berapa sih?" *(episode bermuka — opsional)*
- **Hook:** angka biaya duluan, sebelum penjelasan apa pun.
- **Pertanyaan:** mahal nggak punya speaker AI sendiri?
- **Payoff:** Groq ±gratis, Gemini Flash ±Rp20–40 rb, Edge TTS gratis, sisanya listrik — di bawah target PRD Rp50 rb.
- **Kait:** fase 3 — ring LED, touch, wajah OLED versi sendiri.

**Shot wajib**
- [ ] **Portrait penuh frame**, HP vertikal, wajah mengisi ±40 % tinggi frame
- [ ] B-roll menimpa sepanjang narasi — pakai sisa footage EP 07–10
- [ ] Rekam layar: dashboard biaya / token
- [ ] Shot penutup: speaker di meja, menyala, kalimat terakhir

> Rekam portrait. Jangan landscape lalu di-letterbox — itu akar masalah Vlog #1–#3.

---

## Episode diagram (jalur A2) — stok pengisi jeda blok A

Tidak butuh footage. Bisa dibuat kapan saja, bahkan sebelum blok A mulai. Satu konsep,
satu ilustrasi, 15–25 detik. Judulnya seperti heading buku, bukan jurnal harian.

| # | Judul | Satu konsep yang dijelaskan | Uji keterbacaan |
|---|---|---|---|
| D1 | **Jalur suara lu, dari mulut sampai jawaban** | mic → STT → LLM → TTS → speaker, dengan angka latensi tiap tahap | ✅ siapa pun paham |
| D2 | **Kenapa dia nggak ngerti Bahasa Indonesia** | SenseVoice vs Whisper — peta dukungan bahasa | ✅ |
| D3 | **Kenapa otaknya gue pindah ke rumah** | batas katalog musik, lisensi non-komersial, tidak bisa tambah plugin | ✅ |
| D4 | **Sebulan berapa buat punya AI sendiri?** | Groq + Gemini Flash + Edge TTS + listrik, dibanding langganan bulanan | ✅ paling kebaca |
| D5 | **Dua jenis RAM, dan kenapa suara butuh yang mahal** | SRAM vs PSRAM untuk olah audio | ⚠️ agak teknis |
| D6 | **Apa itu wake word — dan kenapa namanya bisa hilang** | WakeNet vs MultiNet; model `hijason` cuma ada di firmware builder | ✅ |

Urutan tayang yang disarankan selama blok A: **D4 → D1 → D3 → D6 → D2 → D5**
(paling kebaca duluan, paling teknis belakangan).

## Shot yang merangkap jadi meme (jalur D)

Beberapa shot wajib di atas sekaligus jadi bahan meme — satu rekaman, dua postingan:

| Shot | Dari | Jadi meme |
|---|---|---|
| Minta lagu Indonesia → keluar lagu Mandarin | EP 07 baseline | *"minta lagu Indonesia ke AI buatan sendiri"* |
| Panggil "Hi Jason" → tidak respons setelah build sendiri | EP 11 | *"dia lupa namanya sendiri"* |
| Speaker mendengar suaranya sendiri lalu mengulang | picu ulang, 10 dtk | *"belum ada AEC"* |
| Ditanya hal real-time → mengarang dengan pede | picu ulang, 10 dtk | *"pede banget padahal salah"* |

## Momen tak terduga yang harus ditangkap

| Kemungkinan kejadian | Bisa di-stage ulang? | Rencana |
|---|---|---|
| Docker gagal naik / bentrok port | ✅ ya | Hentikan container, picu ulang, rekam layar 10 dtk |
| Error build ESP-IDF | ✅ ya | `idf.py build` ulang di environment lama |
| Salah tangkap STT yang lucu | ⚠️ sulit diulang persis | Jaring pengaman: rekam layar jalan terus saat sesi uji |
| INMP441 #1 ternyata memang rusak | ✅ ya | Tukar unit di depan kamera — bahan bagus, simpan untuk fase 3 |
| Gema / speaker masuk ke mic (belum ada AEC) | ✅ ya | Naikkan volume, picu wake word — sudah tercatat di devlog |
| Server putus saat ngobrol | ⚠️ sulit | Jaring pengaman time-lapse |
| Wake word "Hi Jason" hilang di firmware build sendiri | ✅ ya | **Sudah dipastikan terjadi** (devlog 22 Nov). Rekam momen panggil nama lama → tidak respons, lalu nama baru → respons |

---

## Stok B-roll umum fase 2
- [ ] Log terminal bergulir (close-up, zoom 150 %)
- [ ] Daftar container Docker
- [ ] Tangan di keyboard, close-up, cahaya layar di wajah — tanpa memperlihatkan wajah penuh
- [ ] PC/laptop rumah sebagai "server" — wide shot, lampu indikator
- [ ] OLED berganti ekspresi
- [ ] Kabel USB dicabut-pasang (pemisah antar-bagian)
- [ ] Time-lapse satu sesi ngoding penuh

## Checklist tutup fase (sebelum masuk blok B)
- [ ] Semua shot wajib EP 07–11 tercentang
- [ ] Setiap before/after pakai kalimat uji baku yang sama
- [ ] Voice memo sudah jadi entri `docs/devlog.md`
- [ ] Klip panjang sudah dipotong di galeri HP
- [ ] Tidak ada footage berisi API key Groq / Gemini, `.config.yaml`, atau password WiFi
- [ ] Atribusi xiaozhi-esp32 (MIT) disiapkan untuk caption EP 08 & EP 11
