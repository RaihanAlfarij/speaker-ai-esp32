# 0010 — Tujuan server sendiri: kemandirian & info terkini

- **Tanggal:** 2026-12-03
- **Status:** Diterima
- **Mengoreksi:** alasan di bagian Konteks [0002](0002-server-self-hosted.md) dan [0007](0007-server-mini-pc-rumah.md) ("ASR server resmi lemah untuk Bahasa Indonesia → salah tangkap") serta tujuan Tahap 1 di 0007. Keputusan lain di 0002 & 0007 (self-hosted, mini PC rumah, stack Groq Whisper + Gemini Flash + Edge TTS) tetap.

## Konteks

- Raihan (3 Des): Jason di server resmi xiaozhi.me sudah cukup akurat menangkap ucapan dan menjawab cukup cepat & tepat. "Sering salah tangkap" bukan alasannya bikin server sendiri.
- Yang tidak bisa di server resmi (uji 18 Nov, `docs/devlog.md`): tidak punya data real-time (harga emas, berita, film baru); musik hanya katalog kecil lagu Mandarin; "tutup mic" tidak menutup sesi; nama & kepribadian tidak bisa diatur sendiri.

## Keputusan

1. Alasan server sendiri: **kemandirian & full custom** — info terkini, musik, persona Dexter, plugin sendiri (smart home, EQ), bisa untuk komersial.
2. Target Tahap 1: server sendiri **minimal setara** server resmi (akurasi `>>` & jeda jawab ±1–1,5 dtk) **dan tahu harga emas hari ini**.
3. Patokan info terkini: **harga emas Antam 1 gram**, dicocokkan dengan situs resmi Logam Mulia pada hari yang sama. Berita menyusul.
4. Peta server jadi **11 langkah**: langkah 8 baru "plugin info terkini" sebelum speaker diarahkan ke server sendiri (langkah 9).

## Konsekuensi

- Info terkini tidak otomatis ada begitu pindah server: Gemini sendiri tidak tahu harga hari ini → perlu plugin (sumber data belum diputuskan). Plugin berita bawaan repo kemungkinan bersumber media China — dicek di langkah 6.
- Rekaman "before" di server resmi sekaligus jadi patokan teknis untuk uji di langkah 10.
