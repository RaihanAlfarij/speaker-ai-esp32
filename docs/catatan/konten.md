# Catatan Proyek — Konten

**Seri:** "Asisten Pintar" (internal: Speaker AI ESP32) di Instagram **@raihan.alfarij**
**Pemilik:** Raihan
**Status per:** 2 Des 2026
**Lokasi:** `docs/catatan/konten.md` di repo = sumber utama. Salinan identik diupload ke Project claude.ai — kalau salah satu diubah, samakan yang lain.
**Menggantikan:** catatan serah-terima sesi konten (diarsipkan di `docs/arsip/sessions/`), rencana konten lama (`content/arsip/`), serta dokumen Project akun lama: Proposal Pivot Konten, Analisis 5 Akun Referensi, Audit Produksi Vlog 1-5, Brief Claude Code EP 6. Konsep terbaru (1 Des) ada di bagian 3.

---

## 0. Cara kerja dengan Raihan

- Bahasa gue/lu, simpel, hangat. Raihan lagi belajar jadi humoris → gaya kasual & penuh candaan.
- **Satu langkah dalam satu waktu**, jangan borongan.
- **Tantang idenya**, jangan cuma diiyain. Dia suka jawaban berbasis data.
- Kendala nyata yang harus selalu dijawab rencana apa pun:
  - **Editing = hambatan terbesar.** Satu video pendek 3–5 jam; paling lama milih backsound & SFX (bisa 30 menit untuk 1 SFX).
  - Lagi **mager** ngonten → rencana yang nambah kerjaan bakal ditinggal.
  - Sering **kelewat merekam** momen penting saat ngerjain.
  - Skill editing masih pemula; sejak EP 06 ngedit pakai **Claude Code yang menulis file draft CapCut langsung**, mau diteruskan.
- Sebelum menghapus/menimpa file: tunjukkan perubahannya, tunggu konfirmasi.

---

## 1. Identitas seri

- **Branding publik = "Asisten Pintar".** "Speaker AI" hanya istilah internal. Caption, teks layar, sampul pakai "Asisten Pintar".
- **Nama asisten: Dexter** (diputuskan 1 Des 2026, menggantikan "Jason"). **Wake word masih "Hi, Jason"** → bahan humor gratis, contoh: *"Namanya Dexter. Tapi dia masih nyaut kalau dipanggil Jason. Belum move on dari nama lamanya."* Kalau nanti wake word berhasil diganti jadi "Dexter", itu satu post pengisi dengan payoff langsung kebaca.
- Momen paling logis mengumumkan nama: **episode server** — "otaknya sekarang punya gue, jadi gue yang nentuin nama dan kepribadiannya."
- Selalu sebut atribusi firmware open-source **xiaozhi (MIT)**.
- Bio IG: "Fullstack Embedded Engineer — Build from Scratch to Delivered on field, Sharing insight based on Real Experience".
- Platform: IG Reels (repost ke YouTube Shorts & TikTok), IG feed (repost ke Threads).
- Tujuan: konsisten posting & naikin kualitas; sekarang juga naikin engagement dan cari niche yang cocok dengan background-nya. Video-video awal yang kasar sengaja dibiarkan sebagai bukti mulai dari nol.

---

## 2. Status tayang & data

| Post | Tanggal | Format | Views |
|---|---|---|---|
| EP 01 | 18 Nov | Vlog muka (format lama) | 874 |
| EP 02 | 19 Nov | Vlog muka | 829 |
| EP 03 | 20 Nov | Vlog muka | 572 |
| EP 04 | 21 Nov | Vlog muka | 1.456 |
| EP 05 | 22 Nov | Vlog muka | 1.417 (hari-1) |
| **EP 06** | **24 Nov** | VO dokumenter, diedit Claude Code via draft CapCut | **1.478** |
| Aesthetic | 27 Nov | Hampir tanpa edit | **1.748** (penonton Indonesia + India) |

- Follower 405 per 22 Nov; konversi follower ±0,28% → yang mau dinaikkan.
- **Temuan penting:** post aesthetic yang hampir tanpa edit **mengalahkan** EP 06 yang makan berjam-jam. Baru satu data, tapi cukup untuk menjadikan jalur pengisi jalur utama penjaga konsistensi.
- Penonton India hampir pasti tidak follow akun berbahasa gue/lu → yang dipantau di Insights adalah **jumlah follow per post**, bukan views.
- Belum ada post sejak 27 Nov (per 2 Des).

---

## 3. Konsep terbaru (1 Des 2026) — konten hanya di milestone besar

> Status: rencana sudah disusun di sesi 1 Des; **satu hal masih menunggu persetujuan Raihan** (kit audio, lihat 3.6), dan catatan serah-terima konten belum ditulis ulang. Rencana lama (3–6 episode per fase, siklus blok A/B/C, penomoran EP NN lintas fase, stempel HARI N) **ditinggalkan**.

Langkah teknis yang hasilnya tidak kelihatan (contoh: berhasil build firmware sendiri) **tidak dijadikan episode**.

### 3.1 Tujuh milestone (~9 post)

| Milestone | Isi | Payoff yang kebaca 1 detik |
|---|---|---|
| **1/7 Otak sendiri** | Server sendiri + pengumuman nama Dexter | Before/after salah tangkap → nangkap benar |
| **2/7 Pamer fitur** | Dipecah: OLED custom, smart home, musik — masing-masing tayang begitu jadi, tidak saling tunggu | Wajah OLED / lampu nyala / lagu muter |
| **3/7 Lepas dari jumper** | Pindah ke protoboard (dibutuhkan hardware: memastikan semua komponen jalan sebelum cetak PCB) | Breadboard kusut → satu papan rapi |
| **4/7 Papan sendiri** | Desain PCB + paket datang | Unboxing papan yang digambar sendiri (bukan layar software desain) |
| **5/7 Nyala pertama** | Solder PCB jadi | Papan kecil nyala, dia ngomong |
| **6/7 Punya badan** | Rakit casing | Dari papan telanjang jadi barang |
| **7/7 Jadi** | Penyempurnaan + hasil akhir | Dipakai sehari-hari |

Urutan tayang ikut urutan selesai. Episode milestone 3/4/5 harus punya payoff berbeda supaya tidak terlihat sama ("orang nyolder papan").

### 3.2 Penomoran
- Penanda layar: **`ASISTEN PINTAR · N/7`** + bar progres. Nomor ikut progres bangunan, bukan jumlah post.
- Stempel `HARI N` dibuang. EP 01–06 dibiarkan apa adanya sebagai babak pembuka.

### 3.3 Ritme
- **Satu-satunya target: minimal 1 post per minggu, jalur apa pun.**
- Episode milestone tidak punya tanggal; tayang saat kelar, perkiraan tiap 2–4 minggu (milestone hardware bisa total 3–5 bulan).

### 3.4 Jalur pengisi (resmi, justru penjaga konsistensi)
- Total kerja **≤ 30 menit** dari pilih klip sampai upload.
- **Tanpa VO, tanpa teks** (maksimal satu baris) — aman untuk penonton non-Indonesia.
- Audio dari **audio trending bawaan IG**; edit langsung di aplikasi IG, tidak lewat Claude Code.
- **Dexter harus kelihatan** di frame.
- Bahan dari aturan rekam minimum.
- Ide lama "episode diagram" & carousel **tidak** masuk jalur pengisi (butuh kerja desain).

### 3.5 Aturan rekam minimum (jalan terus, ada episode atau tidak)
Tiap sesi kerja yang hasilnya **berubah secara visual**:
1. 3 shot pendek: **sebelum, tangan, sesudah** (10–20 dtk per klip).
2. **1 klip aesthetic** pakai tripod & cahaya bagus → bahan jalur pengisi.

Sesi yang perubahannya tidak kelihatan tidak perlu direkam. **Berhenti bikin episode ≠ berhenti rekam.**

### 3.6 Alur editing (target: waktu Raihan ±1,5 jam, turun dari 3–5 jam — belum terbukti, ukur di episode pertama)

| Tahap | Siapa | Waktu Raihan |
|---|---|---|
| Dump klip ke `content/Footage/<milestone>/` + tulis 3–5 poin "apa yang terjadi" | Raihan | 10 mnt |
| Inventaris klip (lihat frame), susun beat, draft naskah VO | Claude Code | — |
| Baca & setujui naskah | Raihan | 10 mnt |
| Rekam VO sekali duduk | Raihan | 20 mnt |
| Bersihkan VO, bangun timeline + kit audio + teks + penanda `N/7` | Claude Code | — |
| Finishing di CapCut: tonton, betulkan 3–5 potongan, ekspor | Raihan | **maks 45 mnt** |

Aturan pendukung: rekam **1080p 30 fps** (footage EP 06 kebanyakan 60 fps); durasi default **30–45 dtk**; finishing dibatasi 45 menit, lewat dari itu ekspor apa adanya.

**Kit audio Dexter — ⏳ MENUNGGU PERSETUJUAN RAIHAN.** Pilih sekali (sesi 60–90 menit), pakai selamanya:

| Peran | Jumlah | Kapan |
|---|---|---|
| Backsound utama | 1 | Semua episode milestone |
| Backsound cadangan | 1 | Episode yang butuh suasana beda |
| Whoosh | 1 | Penanda `N/7` muncul / ganti bagian |
| Pop / klik | 1 | Teks muncul |
| Error / glitch | 1 | Momen gagal |
| Riser | 1 | Tepat sebelum payoff |
| Ding sukses | 1 | Payoff, maks sekali per video |
| Suara khas Dexter | 1 | Pembuka tiap episode — direkam dari speaker Dexter sendiri |

File lokal dengan nama tetap di `content/kit-audio/`, dari pustaka bebas royalti (Pixabay Music, YouTube Audio Library), **bukan library CapCut** — karena Claude Code hanya bisa memasang audio ke draft kalau filenya ada di disk. Aturan mati: tidak boleh menambah SFX baru (satu masuk, satu keluar). Konsekuensi kalau Raihan tetap mau library CapCut: milih musik tetap jadi kerjaannya.

**Skill Claude Code sudah ada:** `.claude/skills/vo-dokumenter-capcut/` (commit 371a4bf) — mereproduksi gaya EP 6 persis (struktur, ritme, teks, grading, mix, SFX) lewat style pack dari draft EP 6, plus skrip `build_draft.py`, `master_loudness.py`, `qc_export.py`. **Belum** disesuaikan dengan konsep 1 Des: penanda `ASISTEN PINTAR · N/7`, nama Dexter, kit audio lokal. Setelah disesuaikan, perintah per episode cukup satu kalimat.

---

## 4. Milestone 1/7 "Otak sendiri" — status & bahan

**⚠️ Paling mendesak: rekaman "before".** Speaker **masih di server resmi xiaozhi.me** (per 2 Des). Rekam sekarang, sebelum speaker dipindah ke server sendiri (langkah 8 di catatan teknis):
- Kalimat uji baku: *"Jason, jelasin kenapa langit warnanya biru."* + 2–3 kalimat yang biasanya salah ditangkap.
- Rekam layar log STT (baris `>>`) sekalian.
- Setelah pindah server, rekaman ini **tidak bisa diambil ulang** dengan jujur.
- Status rekaman before: **belum terkonfirmasi** — tanyakan ke Raihan.

Yang dijual di episode ini **bukan Docker-nya**, tapi before/after salah tangkap + pengumuman nama.

**Bahan cerita yang sudah ada dari sesi setup server (2 Des, Hari 16):**
- Mini PC #1 tumbang: install Ubuntu sukses → mati tiba-tiba, tidak POST, kernel panic dua kali dengan pesan berbeda → bongkar, cek RAM/CMOS/kapasitor → pindah ke mini PC cadangan. Kegagalan nyata, cocok untuk build-in-public.
- Foto (dari HP/screenshot): About Windows mini PC #1, layar kernel panic (2 versi), label adaptor, System Details Ubuntu mini PC #2, Network + hotspot aktif, `netsh` band 2.4 GHz, output `Hello from Docker!`.
- Momen kecil: pertama masuk lewat SSH, "Hello from Docker!", salah ketik perintah (`install` ketinggalan, `;` hilang) — relatable.
- Bisa jadi bahan post pengisi juga (mis. klip mini PC + kernel panic + audio trending).

---

## 5. Standar teknis (masih berlaku dari audit 22 Nov)

Hasil ukur ffmpeg terhadap EP 01–05 vs akun referensi:
- **Nol kotak hitam / letterbox** — satu-satunya aturan tanpa pengecualian (EP 01–03 membuang 65% layar → views setengahnya).
- Ekspor **1080×1920, 30 fps**. Cek resolusi (EP 02 pernah keluar 478×850).
- Audio **−14 LUFS, true peak −1 dBTP, loudness range ≤ 7 LU**.
- Ritme potong "secepat narasi melepas informasi" — ±≤ 2 dtk/shot untuk episode footage.
- Sampul **full-bleed**, objek/hasil jadi fokus, teks 2 baris tebal kontras tinggi (format EP 04/05 terbukti).
- Watermark `@raihan.alfarij` posisi tetap; teks hook di sepertiga atas, hindari 20% bawah.
- Uji keterbacaan: **bisa nggak orang yang nggak tahu ESP32 paham payoff-nya dalam 1 detik?**
- AC **mati** saat rekam suara (noise floor EP 02–03 −37 dB karena dengung AC).

**Spek rekam VO:** ruang kecil berkain, AC mati, HP 15–20 cm dari mulut sedikit menyamping, rekam per kalimat jeda 2 dtk, naskah ditulis dengan bahasa lisan gue/lu.

**Alat:** HP 1 dipegang (close-up, portrait 1080p30), HP 2 tripod (jaring pengaman / time-lapse / klip aesthetic), laptop rekam layar (OBS / Win+Alt+R, zoom 125–150%), edit CapCut (Windows, v9.8.0).

**Privasi sebelum posting:** jangan tampilkan password WiFi, API key, isi `.config.yaml`, email pribadi.

---

## 6. Pelajaran dari akun referensi

- **@sebsdesktop** (proyek "Monty", AI desk buddy ESP32 — paling mirip): perangkat diperlakukan sebagai **karakter** ("dia") → terapkan ke Dexter; dua outlier 25–28 rb views justru **tidak teknis** (foto produk jadi, penghitung follower fisik) — payoff kebaca dalam 1 detik; identitas visual seragam (Raihan punya **cutting mat hijau** sebagai tanda tangan visual); "Day N of building" konsisten.
- **@TINAHELLOWORLD:** 77 dtk tetap kuat karena 41 cut; caption satu kata per shot.
- **@YASTRA.BUILDS:** hook kutipan keraguan diri, angle tampak atas meja.
- **@ELONIC.ENGINEERING:** narasi parodi dokumenter alam bikin kerja biasa jadi lucu (cocok dengan gaya humor).
- **@ubaymughni** (referensi awal): 50 dtk, 1,5 dtk/shot, hook "Day N".

---

## 7. Cara edit EP 06 lewat draft CapCut (sudah terbukti)

- Claude Code menulis `draft_content.json` (JSON biasa, tidak dienkripsi) di
  `C:\Users\User\AppData\Local\CapCut\User Data\Projects\com.lveditor.draft\<nama project>`. **Tanpa computer use, tanpa membuka CapCut.** CapCut harus tertutup; folder draft di-backup dulu.
- Jebakan: canvas default **landscape** → ubah ke 1080×1920.
- Jebakan besar: video HP tersimpan 1920×1080 **dengan metadata rotasi 90°** → tampil portrait. Cek `rotation` di `ffprobe -show_streams`, jangan percaya width/height mentah. Pasang apa adanya, jangan di-crop.
- Teks pakai elemen teks native CapCut (supaya masih bisa diedit sendiri).
- VO EP 06: highpass 80 Hz, `afftdn nr=18`, jeda diseragamkan, `loudnorm I=-14 TP=-1.0 LRA=7` → 60,1 dtk.
- Beat sheet = peta segmen VO dengan timestamp; satu segmen minimal satu shot.

---

## 8. Riwayat format (supaya tidak mengulang)

| Tanggal | Format | Kenapa berubah |
|---|---|---|
| 17 Nov | Daily build vlog, tampil muka ala Deon di *Chappie*, "Vlog #N", 1/hari | — |
| 22 Nov | **VO dokumenter** tanpa muka (ADR 0006), siklus blok Build→Produksi→Tayang, `EP NN · HARI N`, 3–6 episode/fase | Audit: kotak hitam, ritme lambat, noise AC; VO menyelesaikan masalah audio & gugup |
| 1 Des | **Milestone-only** (bagian 3) | Beban editing tidak realistis (±30 video × 3–5 jam); aesthetic tanpa edit malah lebih banyak views |

Premis lama yang **sudah mati**: "wake word Hi Jason akan hilang saat build sendiri → momen umumkan nama". Faktanya wake word tetap ada (terbukti 1 Des).

---

## 9. Lokasi file di repo

- Repo `D:\VScode\Speaker-AI-Esp32`, GitHub `RaihanAlfarij/speaker-ai-esp32`.
- `content/plan.md` — rencana konten ringkas versi 1 Des (rujukan utamanya dokumen ini).
- `.claude/skills/vo-dokumenter-capcut/` — skill edit lewat draft CapCut (gaya EP 6).
- `docs/decisions/0005`, `0006`, `0008` — riwayat keputusan format konten (0008 = milestone-only, yang berlaku).
- `content/arsip/` — **jangan dipakai sebagai acuan**: rencana v2 (VO per fase, blok A/B/C), capture brief fase 2 (EP 07–12), brief EP 06, template carousel/episode/capture brief, naskah Vlog #1–#4.
- Media (di-ignore git, tidak ikut ke GitHub): `content/Footage/` (22 GB: `EP #6`, `Referensi`, `Vlog #4` 16 GB rekaman mentah, `Vlog #5`), `content/Hasil/` (video final EP 01–06, sampul, screenshot insight), `content/_analisis-claude/` (sisa analisis audit, boleh dihapus).
- ⚠️ **Jangan pindahkan `content/Footage/EP #6`** — draft CapCut EP 6 menyimpan path absolut ke situ.
- `.gitignore` sudah menangkap media (`*.mp4`, `*.wav`, `*.zip`, `content/Footage/`, `content/Hasil/`, dll.) dan rahasia (`**/.config.yaml`, `.env`).

## 10. Yang masih terbuka

1. **Setujui kit audio** (file lokal bebas royalti dipasang Claude Code) atau tetap library CapCut.
2. Sesuaikan skill `vo-dokumenter-capcut` dengan konsep 1 Des (penanda `N/7`, Dexter, kit audio).
3. Bikin kit audio (kalau disetujui) di `content/kit-audio/`.
4. **Rekam baseline "before"** sebelum speaker pindah server (kalau belum).
5. Musik latar episode: dari kit (kalau disetujui).
6. Post berikutnya — sudah >1 minggu sejak 27 Nov; target minimal 1 post/minggu.
