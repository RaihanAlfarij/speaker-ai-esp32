# 0009 — Konten: 1 progress 1 EP (EP berlanjut, penanda fase)

- **Tanggal:** 2026-12-03
- **Status:** Diterima. Dilengkapi [0014](0014-konten-storytelling-pov.md) (23 Des 2026)
- **Menggantikan:** [0008](0008-konten-milestone.md) (konten hanya di 7 milestone, penanda `ASISTEN PINTAR · N/7`, ritme minimal 1 post/minggu). Gaya VO dokumenter tanpa muka dari [0006](0006-format-vo-dokumenter.md) tetap dipakai.

## Konteks

- Raihan ingin konten jadi alat **konsistensi**: tiap progress punya konten, termasuk progress server yang sedang jalan, tetap memperhatikan kualitas visual & isi, dan terasa "gue banget".
- 0008 membuang langkah teknis yang tidak kelihatan dari daftar episode; akibatnya Fase 2 (server) nyaris tanpa konten. Belum ada post sejak 27 Nov.
- Format sebelum 1 Des ditinggal karena editing 3–5 jam per video. Risiko itu masih ada; bedanya sekarang Claude Code mengerjakan sebagian besar editing dan daftar shot dibuat **sebelum** rekam.
- Payoff milestone 1/7 di 0008 ("before/after salah tangkap") gugur: server resmi sudah cukup akurat (lihat [0010](0010-tujuan-server-sendiri.md)).
- Raihan berhenti langganan CapCut Pro.

## Keputusan

1. **Tiap progress yang selesai = 1 EP**, nomor lanjut EP 07, 08, …. Progress tanpa payoff yang kelihatan/kedengeran digabung ke EP berikutnya.
2. Penanda layar **`EP NN · FASE N`** ±3 dtk di awal (fase ikut roadmap `docs/PRD.md`). `N/7`, bar progres, dan `HARI N` tidak dipakai.
3. Ritme: **sesempatnya, idealnya 1 post/hari**. Pengaman: 3 hari tanpa post → konten aesthetic.
4. EP progress **30–45 dtk**, finishing maks 45 menit. Waktu total EP 07 diukur; lewat 2 jam → format dievaluasi.
5. Alur: Raihan memberi ide umum → Claude membuat detail + **daftar shot ≤ 5 sebelum rekam** → Raihan rekam → Claude Code menyusun naskah VO → Raihan menyesuaikan & **merekam VO sendiri** → Claude Code membersihkan VO (ffmpeg), memotong klip, memasang B-roll, teks, caption → finishing Raihan di **CapCut free**.
6. Jalur pengisi aesthetic tetap (≤ 30 menit, tanpa VO, audio trending, edit di IG/Edits).
7. Kit audio dicari Raihan sendiri, file lokal di `content/kit-audio/`.
8. **Tanpa watermark** `@raihan.alfarij`.
9. Ciri khas: sudut pandang hardware engineer di dunia server & AI (satu perbandingan ke embedded per EP), kegagalan nyata ditayangkan, **humor diselipin ala-ala biar hangat** (bukan lawakan penuh), Dexter sebagai karakter, cutting mat hijau.
10. Fase 2 = EP 07–10 (masuk Fase 2 + mini PC → server jalan → harga emas → Dexter pindah otak). Patokan info terkini = harga emas Antam 1 gram.

## Konsekuensi

- Jumlah EP naik → beban editing kembali jadi risiko utama; pengamannya poin 4.
- CapCut free: Auto caption & Enhance voice kemungkinan Pro (memicu watermark) → caption dibuat Claude Code, VO dibersihkan ffmpeg. CapCut tidak di-update dari v9.8 (draft versi baru bisa terenkripsi). Perlu tes ekspor EP 6 di CapCut free.
- Rekaman "before" berubah: Jason ditanya harga emas & berita hari ini (bukan salah tangkap). Bisa diambil ulang lewat backup firmware.
- Skill `vo-dokumenter-capcut` disesuaikan (label, caption, VO, durasi); skrip builder menunggu hasil tes CapCut free.
