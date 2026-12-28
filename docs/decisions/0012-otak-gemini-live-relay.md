# 0012 — Otak Dexter: relay Gemini Live

- **Tanggal:** 2026-12-06 (dicatat sebagai ADR 27 Des 2026)
- **Status:** Diterima
- **Menggantikan:** rantai STT → LLM → TTS (Groq Whisper → Gemini Flash-Lite → Edge TTS) di [0002](0002-server-self-hosted.md) dan [0007](0007-server-mini-pc-rumah.md). Server sendiri di mini PC rumah dan tujuannya ([0010](0010-tujuan-server-sendiri.md)) tetap.

## Konteks

- Rantai lama butuh ±8–12 dtk sampai suara pertama (tes 5 Des); server resmi ±1–1,5 dtk.
- Info terkini butuh plugin per sumber. `logammulia.com` menolak server (403), dan jalan keluarnya bergantung ke HP ([0011](0011-sumber-harga-emas-hp-lapor.md)).
- Penonton EP 08 menyarankan Gemini Live: satu model langsung dengar & ngomong, dengan Google Search. Tes 6 Des: suara pertama 1,9–2,6 dtk, dan harga emasnya sama dengan situs Logam Mulia.

## Keputusan

1. Speaker dilayani **relay Gemini Live** (`server/relay/`, port 3000): salinan Xiaozhi Universal Relay (MIT) + tambalan sendiri. Relay bicara protokol xiaozhi ke speaker, jadi firmware tidak perlu diubah.
2. Speaker diarahkan lewat kolom **Custom OTA URL**, tanpa build atau flash. Jalan pulang: kosongkan kolom itu (balik ke xiaozhi.me).
3. **Relay yang menentukan kapan user selesai ngomong**, bukan deteksi otomatis Gemini (jedanya acak 5–43 dtk).
4. Model `gemini-2.5-flash-native-audio-preview-12-2025`, thinking mati, Google Search nyala.
5. Server xiaozhi lama dan layanan `harga-emas` dibiarkan jalan berdampingan. Laporan harga dari HP ditunda.

## Konsekuensi

- Jeda dari akhir ucapan 2–5 dtk, 4–7 dtk kalau pakai Google.
- Bergantung ke satu penyedia: modelnya berhenti **31 Mar 2027**, dan kuota gratis bisa berubah. Di model Live yang lebih baru, Google Search berbayar setelah kuota gratis.
- Di tier gratis, isi percakapan boleh dipakai Google untuk meningkatkan produknya.
- Satu sambungan Gemini Live bertahan ±10 menit, jadi sesi yang diam ditutup setelah 60 dtk.
- Musik, lirik, ingatan, dan tuning suara dibangun di relay ini, bukan di server xiaozhi.
