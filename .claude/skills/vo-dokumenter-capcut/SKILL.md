---
name: vo-dokumenter-capcut
description: Bikin episode video VO dokumenter vertikal (9:16, 30–45 dtk) proyek Speaker AI ESP32 dengan gaya persis EP #6, dengan menulis langsung file draft CapCut 9.8/9.9 (free) tanpa membuka CapCut. Pakai saat user minta edit/bikin timeline episode baru (EP #7 dst.), menyusun shot list dari footage + VO, memasang teks judul/caption/SFX/musik/grading gaya EP6, atau QC hasil export (gambar, warna, loudness, SFX, teks).
---

# VO dokumenter → draft CapCut (gaya EP #6)

Skill ini mereproduksi EP #6 ("Jason") secara persis: struktur babak, ritme potong, sistem
teks, caption, grading, mix audio, dan SFX. Gaya disimpan sebagai **style pack** (salinan
material CapCut asli dari EP6), jadi font/warna/animasi/efek identik, bukan perkiraan.

> **Status 4 Des 2026 — terbukti di EP 07 ([ADR 0009](../../../docs/decisions/0009-konten-progress-ep.md)):** CapCut **free** bisa
> ekspor tanpa jendela Pro kalau builder dipanggil dengan **`--style assets/style-free.json`**. Default builder masih
> `style-ep6.json` (berisi aset Pro: Poppins, Shake Blur, Slide Left, template caption → ekspor **diblokir**).
> Caption = `texts` peran `caption_free`, VO dibersihkan ffmpeg, label `EP NN · FASE N`, durasi 30–45 dtk.
> CapCut di laptop sudah ter-update sendiri ke **9.9.0** (3 Des) — draft masih JSON polos, builder tetap jalan.
> `build_draft.py` tidak perlu diubah.

Baca dulu:
- [reference/resep-ep6.md](reference/resep-ep6.md) — resep kreatif + angka terukur + target QC. **Wajib** sebelum menyusun plan.
- [reference/format-plan.md](reference/format-plan.md) — format plan JSON yang dibaca builder.
- [reference/format-capcut.md](reference/format-capcut.md) — catatan skema draft CapCut 9.8 (kalau perlu mengubah skrip).
- Konteks format: `docs/decisions/0006-format-vo-dokumenter.md`.

## Aturan keras (dari user)

1. **Jangan tulis apa pun ke project CapCut sebelum user konfirmasi.** Ajukan pertanyaan
   berdasarkan footage yang benar-benar sudah kamu lihat (contact sheet), bukan tebakan.
2. **Tanpa computer use, jangan pernah membuka CapCut.** Semua lewat file. Kalau ada yang tidak
   bisa ditulis dari luar, bilang jujur dan tanya dulu.
3. CapCut harus **tertutup** saat menulis (`build_draft.py --write` mengecek) dan folder project
   **di-backup** dulu (otomatis ke `<media_root>/_backup-draft/`, folder ini di-gitignore).
4. Jangan proses ulang file VO final. Jangan menambah musik yang tidak diminta.
5. Teks harus teks native CapCut (bisa diedit), bukan teks yang di-render ke video.

## Standar terkunci (keputusan Raihan setelah EP #6 — jangan diubah tanpa ditanya)

1. **Tanpa watermark** `@raihan.alfarij`.
2. Label **`EP NN · FASE N` hanya ±3 dtk di awal** (menggantikan stempel `HARI KE-N` sejak 3 Des), bertumpuk dengan judul (peran `label_white` +
   `title_yellow` + `sub_white`), tidak sepanjang video.
3. Klip **landscape** (rekam layar) = **overlay di atas B-roll portrait**, diperbesar ke area
   penting (EP6: skala 2,5). Bukan crop jadi klip utama, bukan inset berbingkai.
4. Subtitle **dua warna**: putih + kata kunci kuning, sepertiga bawah, **tanpa emoji**
   (gaya template `逐词高亮-黄`). Auto caption & template itu **Pro** di CapCut free (tes 3 Des) → caption
   dibuat Claude Code sebagai teks native peran `caption_free`, teksnya **sesuai ucapan di VO** (bukan naskah).
   **Setiap potongan caption wajib punya kata kunci kuning** (`[1, 0.863, 0]`), termasuk yang pendek dan suara
   asli/jawaban Dexter (keputusan Raihan 16 Des, EP 11 — dia mewarnai sendiri yang terlewat). Pilih kata yang membawa
   isi: benda, nama, angka, hasil (`ASISTEN RAKITAN`, `WAKE WORD`, `OLIVIA RODRIGO`, `HP`), bukan kata sambung.
   **Satu kata saja** per potongan (Raihan: `MODE PERTAMA,` → `PERTAMA`; tanda baca tetap putih), kecuali nama orang/judul
   yang memang satu kesatuan → kuning penuh (`OLIVIA RODRIGO`, `STOP THE WEDDING`). Kalimat panjang boleh dipecah dua baris (`\n`) sebelum kata kuningnya.
5. Durasi target **30–45 dtk** untuk EP progress (EP 6 = ±60 dtk).
6. Kanvas **1080×1920, 30 fps**.
7. **CapCut free, jangan update lagi** (sekarang 9.9.0; draft versi baru bisa terenkripsi — matikan auto-update).
   Hindari aset Pro di timeline (ekspor **diblokir**). Musik & SFX dari `content/kit-audio/` atau library EP 6 (gratis).

Acuan lengkap + checklist ada di `content/Footage/EP #6/BRIEF-Claude-Code-EP6.md` (bagian 2–3).

## Alur kerja

Skrip ada di `scripts/`, jalankan dengan `python -I`. ffmpeg/ffprobe pakai bawaan CapCut
(`%LOCALAPPDATA%/CapCut/Apps/9.8.0.4213/`, tanpa filter drawtext).

1. **Kumpulkan bahan.** Baca brief episode + `VO … - peta segmen final.txt`. Probe semua file
   (durasi, rotasi: footage HP rotation=-90 → tampil 1080x1920). Buat contact sheet per klip
   (`ffmpeg -vf "fps=1/1,scale=216:-1,tile=6x4"`) dan **lihat** gambarnya.
1b. **Dengar VO lewat transkripsi lokal** (faster-whisper, offline): venv `C:\Users\User\.venvs\whisper`,
   model `small`, contoh skrip `content/Footage/EP #7/_backup-draft/transcribe_whisper.py`. Konversi dulu ke
   WAV 16 kHz mono dengan ffmpeg CapCut dan kirim sebagai array (`av` 19 bentrok dengan faster-whisper 1.2.1).
   Pakai untuk: (a) cek urutan & potongan kalimat di peta segmen, (b) **teks caption ikut ucapan** — di EP 07
   dua kalimat diucapkan beda dari naskah, (c) waktu caption dari waktu per kata. Batas: bisikan/suara pelan
   (−8 dB) bisa tidak tertangkap dan potongan pendek bisa berhalusinasi ("terima kasih") → cek titik potong
   lewat energi pita 300–3400 Hz (hening ≤ −54 dB = aman).
2. **Petakan narasi ke babak** sesuai resep (hook → flashback → reveal karakter → demo →
   komponen → proses → cara kerja → masalah → status/cliffhanger → next → CTA). Tentukan shot
   per kalimat VO: rata-rata ≤ 2 dtk, potong di jeda kata.
3. **Tanya user** (AskUserQuestion) hal yang tidak bisa diputuskan dari footage: klip mana untuk
   momen kunci, teks judul/hook, apakah ada klip yang belum ada. Tunggu jawaban.
4. **Tulis plan JSON** (`content/Footage/EP #N/_backup-draft/plan-epN.json`). Mulai dari
   `assets/plan-ep6.json` sebagai contoh struktur; ganti file, waktu, teks. **Caption** = `captions: []` +
   tiap potongan sebagai `texts` peran `caption_free` (Montserrat putih + outline hitam, kata kunci kuning lewat
   `runs`, tanpa animasi, y −0.5), maks ±25 karakter per potongan. Contoh lengkap:
   `content/Footage/EP #7/_backup-draft/make_plan_ep7-v2-caption-whisper.py`.
5. **User membuat project kosong** di CapCut (mis. `EP 7 + Claude Edit`, 9:16) lalu menutup CapCut.
6. **Dry run → tunjukkan → tulis:**
   ```
   python -I scripts/build_draft.py "EP #8 + Claude edit" --plan <plan.json> --style assets/style-free.json          # cek, hasil di scripts/out/
   python -I scripts/build_draft.py "EP #8 + Claude edit" --plan <plan.json> --style assets/style-free.json --write  # setelah user setuju
   ```
   **`--style assets/style-free.json` wajib** (default `style-ep6.json` berisi aset Pro). Builder memvalidasi:
   rujukan material, track video tanpa celah, file ada, sumber tidak lewat durasi. Setelah dry run, cek tidak ada
   Poppins/Shake Blur/Slide Left/`逐词高亮` di `scripts/out/draft_content.json`; hapus folder `scripts/out/` setelah selesai
   (jangan ikut di-commit).
7. **User finishing di CapCut free**: tonton, betulkan 3–5 potongan, SFX tambahan dari kit, export ke
   `content/Hasil/EP #N/` (maks 45 menit). VO sudah dibersihkan Claude Code sebelum masuk draft
   (highpass 80 Hz, `afftdn nr=18` — atau `nr=12` kalau ada bagian pelan/bisikan seperti EP 07 — satu gain
   untuk semua kalimat ke ±−14,5 LUFS). **Sejak EP 10: VO = satu file per kalimat dengan sisa**, bukan satu file
   gabungan (lihat *Pelajaran EP 10*). Auto caption & Enhance voice **tidak dipakai** (Pro).
7b. **Revisi setelah Raihan mengedit:** jangan bangun ulang dari plan. Selalu `draft_to_plan.py` dulu dan
   bandingkan dengan keadaan terakhir yang kamu tulis (Raihan sering mengedit lagi di antara dua revisi),
   catat apa yang dia ubah, lalu tambal segmen yang diminta saja → `cek` (dry) → tulis (backup otomatis) →
   `draft_to_plan` lagi dan bandingkan dengan perubahan yang diharapkan. Contoh skrip tambal (EP 10,
   `content/Footage/EP #10/_backup-draft/`): `revisi_ep10.py` (ganti file suara + animasi + SFX),
   `potong_ep10.py` (buang satu bagian + majukan semua sesudahnya, musik ikut dipendekkan),
   `hook_ep10.py` (ganti isi teks dengan gaya tetap + tambah teks salinan peran lain + SFX).
7c. **Cek SFX:** `C:/Users/User/.venvs/whisper/Scripts/python.exe -I scripts/cek_sfx.py "<project>"` — puncak tiap
   SFX vs potongan / teks / suara asli. Tanda di SFX animasi (event di dalam klip animasi) dan swing pembuka
   (ikut teks hook) biasanya bukan masalah; yang penting transisi yang puncaknya meleset dari potongan.
   Kalau jendela "You're using the following Pro features" muncul saat ekspor: berhenti, catat daftarnya.
   EP 07: finishing ±30 mnt (caption kecil, fade out audio, transisi Left, latar gelap panel merah).
8. **QC export:** `python -I scripts/qc_export.py "EP 7 + Claude Edit" "<export.mp4>"` lalu lihat
   `sheet_shots.jpg` + `sheet_text.jpg`. Laporkan per kategori (gambar, warna, VO, musik, SFX,
   teks) dengan angka, bandingkan ke target di resep. Usulkan perbaikan, jangan langsung ubah.
   - **Loudness wajib dicek.** Enhance voice CapCut menurunkan VO ~4 dB dan CapCut tidak punya
     limiter master, jadi menaikkan gain di CapCut biasanya berhenti di ~−16 LUFS (true peak
     ≤ −1 dulu). Sisanya: `python -I scripts/master_loudness.py "<export.mp4>"` → `<nama> - master.mp4`
     (−14 LUFS / ≤ −1 dBTP, video di-copy tanpa re-encode). File master inilah yang diposting.
   - Untuk menghitung gain sebelum menulis ke draft: simulasikan mix dari isi timeline (decode tiap
     segmen audio × volume, VO yang pakai Enhance voice dikali ≈ −3,7 dB), kalibrasi ke export lama.
   - Volume CapCut = amplitudo linear (0,5623 = −5 dB). Grading: `temperature` 0..1 dipetakan ke
     Kelvin secara kubik (6500 − 1970t + 876t² − 2630t³), jadi 0,5→0,9 jauh lebih kuat dari 2×.
8b. **Sampul:** 1080×1920 dari frame mentah (bukan export, supaya caption tidak ikut), grading
   disamakan, teks hook besar gaya `title_yellow`/`label_white` di zona aman tengah (y 240–1680,
   aman untuk crop grid 3:4 Instagram). Simpan di `content/Hasil/EP #N/sampul-*.jpg`; Raihan
   memasangnya lewat Cover di CapCut atau saat upload. Contoh EP6 (3 varian hook: deskriptif,
   konflik/cliffhanger, karakter) + generatornya: `content/Footage/EP #6/_backup-draft/sampul-src/cover.py`
   (pakai model warna `colorfit.py`/`colorfit.npy` yang meniru grading CapCut). Hook terkuat EP6:
   konflik dari babak status, mis. "DIA UDAH BISA JAWAB, TAPI OTAKNYA **NUMPANG**".
   Generator EP 07 (3 varian, label `EP NN · FASE N`): `content/Hasil/EP #7 + Claude edit/_qc/cover_ep7.py`.
   Pilihan Raihan EP 07: **benda baru yang bikin penasaran** (mini PC, "OTAKNYA HARUS PUNYA SENDIRI"),
   bukan konflik. Label sampul & caption IG = `EP NN · FASE N` (bukan "Hari ke-N"); caption IG bahasa awam.
9. **Arsipkan:** setelah final, `draft_to_plan.py "<project>" --out <_backup-draft>/plan-epN-final.json`.
   Kalau user menambah SFX/teks/animasi baru di CapCut yang ingin dipakai lagi, jalankan
   `extract_style.py "<project>"` untuk memperbarui `assets/style-ep6.json` (cek dulu peran teks
   masih ketemu; daftar peran ada di `TEXT_ROLES`).

## Pelajaran EP 10 (12–14 Des 2026) — pakai di plan berikutnya

**Suara (keluhan Raihan: "VO kepotong di akhir kata, kaku, nggak bisa di-extend")**
- Jangan gabung VO jadi satu file berisi potongan rapat (+0,15 dtk + fade 0,04) yang disambung **hening digital**:
  suasana ruangan hilang mendadak = kerasa dipenggal, dan klip tidak bisa ditarik (isinya hening/kalimat lain).
- Buat **satu file per kalimat** (dan per potongan suara asli) yang dipotong di tengah suasana ruangan dengan **sisa**
  maks 1,0 dtk depan / 1,2 dtk belakang tanpa ikut kata kalimat lain (batas dari energi pita 250–8000 Hz, ambang −58 dB).
  Filter di seluruh file mentah dulu (profil derau konsisten), **satu gain** untuk semua kalimat, limiter puncak.
  Di timeline pakai awal kata −0,08 dtk dan ekor +0,25 dtk. Contoh: `content/Footage/EP #10/_backup-draft/suara_ep10_v2.py`.
- Potongan suara dibagi ke **dua track audio bergantian** supaya tiap klip bisa ditarik tanpa nabrak tetangga
  (EP 10: jarak tetangga se-track ≥ 0,87 dtk). Ekor yang saling tumpuk di dua track = suasana ruangan, aman.
- Kalimat yang direkam nyambung tanpa jeda (EP 10: VO 7→8) memang tidak punya sisa — bilang ke Raihan.

**SFX — samakan PUNCAK, bukan awal klip**
- Puncak SFX di style pack (detik dari awal file; diukur 14 Des): swish 0,07 · swing kecil (980475) 0,07 ·
  sword 0,18 · fishing rod 0,19 · water 0,18 · **zoom whoosh 0,38 · gust 0,38 · deep woosh 0,51** · pop 0,02 ·
  pop-up 0,02 · notif 0,05 · ding 0,12 · buzz 0,19 · buzzer 0,35 · slap 0,09.
  → SFX transisi mulai `potongan − puncak` (deep woosh ±0,5 dtk sebelum potongan — Raihan sendiri memajukannya begitu).
- Jangan taruh puncak whoosh di tengah suara asli Dexter/Jason (pelan, gampang ketutup).
- Dua transisi < 0,45 dtk berdekatan = numpuk; buang salah satu.
- **Ukur level, bukan cuma waktu:** puncak SFX (× volume) dibanding suara di saat yang sama. Suara asli Dexter/Jason
  ±5 dB lebih pelan dari VO → zoom whoosh vol 0,49 di atasnya sama keras / lebih keras dari katanya; pakai ±0,25.
  SFX yang volumenya sengaja dinaikkan Raihan (swish 2,0, ding 1,36) jangan diubah, cukup dilaporkan.

**Analisis menyeluruh sebelum mengubah (permintaan Raihan 14 Des: "analisis dulu, baru ubah yang kurang pas")**
- Waktu kata whisper bisa meleset sampai 0,8 dtk di suara speaker (TTS Dexter) → patokan awal/akhir kata = **energi
  pita 250–4000 Hz di file**, whisper hanya untuk tahu kata apa.
- Cek tiap klip suara: suku kata pertama kepotong? (EP 10: klip B01 mulai 0,25 dtk setelah "So-ri"); klip berakhir di
  tengah kata? (EP 10: potongan "Dex-" bocor padahal caption `NAMA GUE..` sengaja menahan nama sampai reveal).
  Caption yang sengaja menggantung = audionya juga harus berhenti di jeda sebelum kata itu.
- Caption: mulai 0–0,15 dtk sebelum kata pertamanya; ganti caption di jeda yang sebenarnya (EP 10: `MENURUT…` telat 0,37 dtk).

**Gambar & alur**
- Raihan suka **variasi angle**: kalimat VO berurutan jangan pakai angle yang sama (atas → kanan → gerak → kiri).
  Dia mengganti footage VO 10–13 sendiri untuk ini.
- **Gambar harus literal dengan kata VO:** VO "malah scroll" (scroll sosmed) tidak cocok dengan animasi notif numpuk →
  diganti animasi buka HP → feed video pendek di-scroll (`scroll_hp.py`; emoji warna lewat `seguiemj.ttf`
  + `embedded_color=True`, emoji di font teks biasa jadi kotak). Klip "kamera gerak dari laptop ke speaker" paling pas
  di kalimat "otaknya pindah ke speaker"; boot layar lama → muka baru paling pas di "mukanya gue gambar sendiri".
- Raihan **menghapus freeze-frame + teks `NAMA GUE…?`** di hook (alur jalan terus lebih enak) → jangan pakai freeze
  di hook kecuali diminta. Dia juga melepas beberapa zoom keyframe dan menurunkan posisi teks payoff.
- Kalau kepanjangan, yang pertama dibuang = **rekap episode sebelumnya** (EP 10: mini PC tumbang, 403, saran
  netizen, laptop — 8,3 dtk); hook, pembanding "dulu", reveal, bukti, karakter, CTA jangan.
- Musik harus berakhir pas di akhir track video (Raihan memangkasnya sendiri setelah freeze dihapus).

**Teks hook**
- Teks hook jangan mengulang caption di frame yang sama (EP 10: `NOLAK DIPANGGIL JASON` + caption `GUE BUKAN JASON.`).
- Jangan bergantung pada nama internal seri ("Jason") — 62–68% penonton datang dari Tab Reels (belum follow).
- Versi pilihan Raihan EP 10: `ASISTEN RAKITAN GUE` / `PUNYA NAMA BARU` + punchline kecil `GUE AJA DIINGETIN.`
  (salinan peran `alert_label`) yang muncul **tepat saat suaranya** ngoreksi + pop. Bahasa omongan ("aja") >
  bahasa tulisan ("bahkan"). Jangan lebay ("ngambek/marah") kalau di footage nadanya sopan.

## Pelajaran EP 11 (16 Des 2026)

- **Keyframe = waktu file sumber** (lihat `reference/format-capcut.md`). Semua zoom tulisan builder sebelum 16 Des diam di
  nilai akhir; sejak EP 12 zoom beneran bergerak, jadi pakai seperlunya dan bilang ke Raihan.
- **Lagu yang jadi isi cerita tidak ditumpuk VO:** lagunya sendirian ±2–3 dtk, lalu turun ±0,4 dtk ke ±13 dB di bawah VO
  dan tetap kedengeran tipis. Musik latar berhenti selama lagu itu main.
- **Pemisah vokal CapCut (`vocal_separations`, `choice` 2) dulu ikut tersalin dari style pack EP 6** ke semua klip `vo`
  (EP 7–11). Di VO hampir tidak terasa, di klip lagu instrumennya hilang (bass −20 dB) dan klipnya diunggah CapCut untuk
  diproses. Builder sekarang selalu mematikannya. **QC ekspor: bandingkan spektrum klip lagu dengan file aslinya**, bukan
  cuma levelnya. Penyelamatan tanpa ekspor ulang: `content/Footage/EP #11/_backup-draft/pulihkan_musik_ep11.py`.
- Ukur level dengan kanal asli atau `pan=mono|c0=0.5*c0+0.5*c1`; `-ac 1` di jalur float terbaca 3 dB lebih keras.
- **Suara = file utuh per rekaman** (`Suara utuh - *.wav`, detik di file = detik di rekaman, level sudah rata), bukan
  potongan pendek: Raihan mau bisa narik klip ke bagian mana pun. Contoh: `content/Footage/EP #11/_backup-draft/suara_utuh_ep11.py`.
- **Cek perintah suara vs jawabannya** di transkrip sebelum dipasangkan (EP 11: perintah pertama dijawab "musik sudah dihentikan").
- Footage landscape bisa digeser (pan) di kanvas 9:16: tegakkan dulu jadi 1920×1080, skala ±3,7, keyframe posisi X.

## Pelajaran EP 12 (17–18 Des 2026)

- **A/B dua speaker: samakan per pita, bukan cuma loudness total.** Speaker baru yang loudness-nya sama ternyata ±2 dB lebih
  pelan di atas 400 Hz → di speaker HP kerasa "lebih kecil" (keluhan Raihan). Ukur dengan `highpass=f=400` sebelum dan
  sesudah ekspor; geser volume klip saja (tanpa EQ) supaya tetap jujur. Lagu yang nyambung lama → baru: 2 + 2 dtk.
- **Zoom pelan jangan pakai klip yang OLED-nya mati/jam** (kelihatan freeze). Shot tanpa suara asli boleh dipercepat 2×.
- **Highlight di objek (lingkaran/panah kuning)** = PNG transparan buatan skrip (`buat_highlight.py`) sebagai overlay
  dengan keyframe skala/posisi + pop/ting di puncaknya, zoom whoosh tipis (vol ±0,3). Dua overlay bersamaan = dua track
  (`"track": "ov1"/"ov2"`, lihat `format-plan.md`). Rekam layar landscape di-crop dulu dengan ffmpeg (buang tab & IP).
- **Transisi:** `Stretch Slide` (dari EP 10, gratis) ada di `style-free.json`; pakai hanya di pergantian bahasan VO atau
  potongan yang kaku (EP 12: 5 kali, 0,333 dtk), bukan di semua potongan.
- **Bagian sepi yang disengaja** (suara Dexter hilang): backsound tipis (vol ±0,16) supaya tidak hening digital, tanpa SFX.
- **Buang bagian di draft yang sudah diedit Raihan:** backup dulu dengan nama jelas
  (`..._EDITAN-RAIHAN-sebelum-<apa>_<waktu>`) + skrip balik (`balik_ep12.py`, membackup keadaan sekarang dulu). Contoh
  potong + sambung musik latar + pindah transisi: `content/Footage/EP #12/_backup-draft/potong_ep12.py`. Raihan
  membalikkannya: momen gagal yang jujur jangan buru-buru dibuang kalau itu bukti untuk cliffhanger.
- Pratinjau HP < 30 MiB: re-encode `h264_mf -b:v 3500k`. Generator sampul EP 12 (3 varian, blur tepi halus):
  `content/Footage/EP #12/_backup-draft/sampul-src/cover_ep12.py` (disimpan di Footage karena folder Hasil pernah hilang).

## Batasan yang perlu dikatakan ke user

- SFX dan musik hanya bisa dipakai kalau sudah pernah dipakai di project referensi (file-nya ada
  di cache CapCut). SFX baru: user pakai sekali di CapCut, lalu ekstrak ulang style pack.
  **SFX tambahan Raihan (EP 09, 7 Des):** `Bashi (slap / strong)(868903)` — tamparan "slap nyamuk", vol 0,5623
  (−5 dB), dipakai sebagai **joke**: tepat di kata yang jadi punchline (EP 09: "…sama **ROBOT**." 12,5 dtk dan
  "…ke **SPEAKER**nya." 44,6 dtk). Sudah masuk `style-free.json` (15 SFX). Maksimal 1–2× per EP, jangan di
  bagian serius/bukti. Material bertipe `sound` (bukan `music`); `extract_style.py` sudah ikut membacanya.
- Caption di CapCut free = teks `caption_free` per frasa (bukan sorot per kata seperti Auto caption);
  waktunya dari whisper (langkah 1b), jadi biasanya cukup pas — geser kecil di CapCut kalau meleset.
- Efek Enhance voice (vocal_beautify) tidak disalin karena menunjuk file olahan di folder project lama.
- **Latar teks baru tampil kalau bit 16 `check_flag` nyala** (semua peran berlatar = 23). Di EP 07 latar
  `alert_panel` tidak tampil (flag 7) → "SERVER ORANG" kurang kontras, Raihan pasang manual. **Sudah diperbaiki
  4 Des** di `make_style_free.py`: `alert_panel` = `background_style` 2, #000000, alpha 0,725, flag 23 (dari EP 08
  semua panel merah/putih otomatis berlatar hitam transparan, termasuk di atas foto).
- Ukuran/posisi teks dari peran EP6 sudah teruji; teks baru yang jauh lebih panjang perlu dicek
  user di CapCut (maks 2 baris).

## Uji yang sudah dilakukan

**12–14 Des 2026 — EP 10:** plan v1 (24 shot, 61,4 dtk) ditulis, lalu 4 kali ditambal di draft yang sudah diedit
Raihan (suara per kalimat dengan sisa + 2 track, animasi baru, potong VO 6–9 → 51,5 dtk, teks hook baru). Tiap tambal
dicek `draft_to_plan` sebelum/sesudah: editan Raihan utuh. Diekspor 14 Des, master −12,2 LUFS / TP −1,8.

**4 Des 2026 — EP 07, CapCut free 9.9.0, end-to-end:** plan (20 shot, 1 overlay, 8 teks, 23 caption
`caption_free`, hook + 8 VO, 15 SFX, 1 musik) → dry run → `--write` → dibuka & difinishing Raihan ±30 mnt →
**ekspor tanpa jendela Pro** → QC (rata-rata shot 1,93 dtk, VO 12,6 dB di atas musik/SFX) → master −14,0 LUFS.

**24 Nov 2026:** `plan-ep6.json` → `build_draft.py` ke salinan project kosong → `draft_to_plan.py` lagi: 35 shot,
5 overlay, 10 teks, 29 caption (+ timing per kata), 8 VO, 24 SFX, 1 musik identik; isi teks dan
style identik. Membuka hasil builder ini di CapCut belum diuji di project baru; rev1/rev2 EP6
yang ditulis dengan teknik sama sudah terbukti bisa dibuka.
