---
name: vo-dokumenter-capcut
description: Bikin episode video VO dokumenter vertikal (9:16, 30–45 dtk) proyek Speaker AI ESP32 dengan gaya persis EP #6, dengan menulis langsung file draft CapCut 9.8 tanpa membuka CapCut. Pakai saat user minta edit/bikin timeline episode baru (EP #7 dst.), menyusun shot list dari footage + VO, memasang teks judul/caption/SFX/musik/grading gaya EP6, atau QC hasil export (gambar, warna, loudness, SFX, teks).
---

# VO dokumenter → draft CapCut (gaya EP #6)

Skill ini mereproduksi EP #6 ("Jason") secara persis: struktur babak, ritme potong, sistem
teks, caption, grading, mix audio, dan SFX. Gaya disimpan sebagai **style pack** (salinan
material CapCut asli dari EP6), jadi font/warna/animasi/efek identik, bukan perkiraan.

> **Status 3 Des 2026 ([ADR 0009](../../../docs/decisions/0009-konten-progress-ep.md)):** teks skill ini disesuaikan — label `EP NN · FASE N`,
> CapCut **free** v9.8 (tanpa Auto caption & Enhance voice), caption dari Claude Code, VO dibersihkan ffmpeg,
> durasi 30–45 dtk. **Skrip `build_draft.py` belum diubah** — menunggu tes ekspor EP 6 di CapCut free untuk
> tahu elemen style pack mana yang Pro.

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
   (gaya template `逐词高亮-黄`). Sejak 3 Des (CapCut free) Auto caption kemungkinan Pro → caption dibuat
   Claude Code sebagai teks native dari naskah VO + peta segmen, meniru gaya itu dari style pack.
5. Durasi target **30–45 dtk** untuk EP progress (EP 6 = ±60 dtk).
6. Kanvas **1080×1920, 30 fps**.
7. **CapCut free, tetap v9.8** — jangan update (draft versi baru bisa terenkripsi). Hindari aset Pro di
   timeline (memicu watermark saat ekspor). Musik & SFX dari `content/kit-audio/`.

Acuan lengkap + checklist ada di `content/Footage/EP #6/BRIEF-Claude-Code-EP6.md` (bagian 2–3).

## Alur kerja

Skrip ada di `scripts/`, jalankan dengan `python -I`. ffmpeg/ffprobe pakai bawaan CapCut
(`%LOCALAPPDATA%/CapCut/Apps/9.8.0.4213/`, tanpa filter drawtext).

1. **Kumpulkan bahan.** Baca brief episode + `VO … - peta segmen final.txt`. Probe semua file
   (durasi, rotasi: footage HP rotation=-90 → tampil 1080x1920). Buat contact sheet per klip
   (`ffmpeg -vf "fps=1/1,scale=216:-1,tile=6x4"`) dan **lihat** gambarnya.
2. **Petakan narasi ke babak** sesuai resep (hook → flashback → reveal karakter → demo →
   komponen → proses → cara kerja → masalah → status/cliffhanger → next → CTA). Tentukan shot
   per kalimat VO: rata-rata ≤ 2 dtk, potong di jeda kata.
3. **Tanya user** (AskUserQuestion) hal yang tidak bisa diputuskan dari footage: klip mana untuk
   momen kunci, teks judul/hook, apakah ada klip yang belum ada. Tunggu jawaban.
4. **Tulis plan JSON** (`content/Footage/EP #N/_backup-draft/plan-epN.json`). Mulai dari
   `assets/plan-ep6.json` sebagai contoh struktur; ganti file, waktu, teks. Caption biasanya
   dikosongkan (lihat langkah 7).
5. **User membuat project kosong** di CapCut (mis. `EP 7 + Claude Edit`, 9:16) lalu menutup CapCut.
6. **Dry run → tunjukkan → tulis:**
   ```
   python -I scripts/build_draft.py "EP 7 + Claude Edit" --plan <plan.json>          # cek, hasil di scripts/out/
   python -I scripts/build_draft.py "EP 7 + Claude Edit" --plan <plan.json> --write  # setelah user setuju
   ```
   Builder memvalidasi: rujukan material, track video tanpa celah, file ada, sumber tidak lewat durasi.
7. **User finishing di CapCut free**: tonton, betulkan 3–5 potongan, SFX tambahan dari kit, export ke
   `content/Hasil/EP #N/` (maks 45 menit). VO sudah dibersihkan Claude Code sebelum masuk draft
   (highpass 80 Hz, `afftdn nr=18`, jeda diseragamkan, `loudnorm I=-14 TP=-1.0 LRA=7`).
   Sebelum 3 Des langkah ini memakai Auto caption (template **逐词高亮-黄**, y −0.56) + Enhance voice —
   keduanya kemungkinan Pro di CapCut free.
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
9. **Arsipkan:** setelah final, `draft_to_plan.py "<project>" --out <_backup-draft>/plan-epN-final.json`.
   Kalau user menambah SFX/teks/animasi baru di CapCut yang ingin dipakai lagi, jalankan
   `extract_style.py "<project>"` untuk memperbarui `assets/style-ep6.json` (cek dulu peran teks
   masih ketemu; daftar peran ada di `TEXT_ROLES`).

## Batasan yang perlu dikatakan ke user

- SFX dan musik hanya bisa dipakai kalau sudah pernah dipakai di project referensi (file-nya ada
  di cache CapCut). SFX baru: user pakai sekali di CapCut, lalu ekstrak ulang style pack.
- Caption per kata paling akurat dari Auto caption CapCut. Builder bisa membawa caption hanya
  kalau `words` (timing per kata) sudah ada, misalnya hasil `draft_to_plan` dari draft lain.
  Di CapCut free (tanpa Auto caption), timing per kata/frasa harus dibuat sendiri dari VO — builder
  belum punya fitur ini.
- Efek Enhance voice (vocal_beautify) tidak disalin karena menunjuk file olahan di folder project lama.
- Ukuran/posisi teks dari peran EP6 sudah teruji; teks baru yang jauh lebih panjang perlu dicek
  user di CapCut (maks 2 baris).

## Uji yang sudah dilakukan (24 Nov 2026)

`plan-ep6.json` → `build_draft.py` ke salinan project kosong → `draft_to_plan.py` lagi: 35 shot,
5 overlay, 10 teks, 29 caption (+ timing per kata), 8 VO, 24 SFX, 1 musik identik; isi teks dan
style identik. Membuka hasil builder ini di CapCut belum diuji di project baru; rev1/rev2 EP6
yang ditulis dengan teknik sama sudah terbukti bisa dibuka.
