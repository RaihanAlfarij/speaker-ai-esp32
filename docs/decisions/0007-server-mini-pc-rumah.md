# 0007 — Server AI di mini PC rumah (Ubuntu + Docker), dua tahap

- **Tanggal:** 2026-12-01 s/d 2026-12-02
- **Status:** Diterima — alasan ("salah tangkap") dan tujuan Tahap 1 dikoreksi oleh [0010](0010-tujuan-server-sendiri.md) (3 Des 2026)
- **Melengkapi:** [0002](0002-server-self-hosted.md) (0002 memutuskan *self-hosted*; ADR ini memutuskan *di mana* dan *bagaimana*)

## Konteks

ASR bawaan server resmi xiaozhi.me (SenseVoice) lemah untuk Bahasa Indonesia — akar keluhan "sering salah tangkap". Rencana stack: Whisper `whisper-large-v3-turbo` via Groq (STT) + Gemini Flash (LLM) + Edge TTS `id-ID` (TTS). Karena STT/LLM/TTS semuanya API, server hanya mengorkestrasi: mode server-only butuh 2 core, 2 GB RAM, tanpa database.

Pilihan lokasi: PC rumah, STB/Raspberry Pi, VPS.

- **PC desktop**: ±50–100 W nyala 24 jam ≈ biaya VPS; Windows update/sleep mematikan server.
- **STB / Raspberry Pi 4B**: hemat listrik, tapi ARM — image Docker resmi tidak menyebut dukungan ARM; image arm64 komunitas akan memegang API key. Raihan juga tidak mau ribet dengan Pi.
- **VPS**: IP publik langsung, tanpa listrik, tapi biaya bulanan.
- Speaker direncanakan portable → suatu saat perlu dijangkau dari luar rumah. ESP32 tidak bisa ikut ZeroTier/Tailscale; banyak ISP rumahan memakai CGNAT sehingga port forwarding sering tidak mungkin.

## Keputusan

1. Server di **mini PC Intel (x86) di rumah**. Listrik ±6–15 W.
2. **Dua tahap:**
   - **Tahap 1:** server hanya di jaringan lokal. Tujuan tunggal: membuktikan Whisper memperbaiki "salah tangkap".
   - **Tahap 2 (nanti):** akses dari luar rumah lewat VPS, atau mini PC + Cloudflare Tunnel + domain. **Wajib** mengaktifkan autentikasi server (`server.auth.enabled`).
3. OS **Ubuntu Desktop 26.04 LTS** (Windows dihapus). Docker Desktop di Windows butuh Win10 22H2 dan Win10 sudah lewat masa dukungan; di Linux Docker Engine jalan native dan menyala tanpa ada yang login. Desktop dipertahankan atas permintaan Raihan; kerja utama lewat SSH.
4. Mode **server-only** (tanpa panel admin web & database) — RAM mini PC 4 GB.
5. Akses: **SSH lewat hotspot WiFi mini PC** (`10.42.0.1`, alamat tetap). Hotspot 2.4 GHz (ESP32-S3 hanya 2.4 GHz), nyala otomatis saat boot. Internet mini PC lewat kabel LAN.

## Konsekuensi

- Biaya bulanan tahap 1 hanya listrik mini PC + API (Groq & Gemini tier gratis/murah).
- Selama tahap 1, speaker hanya bisa dipakai di rumah (terhubung ke hotspot `ai-server`).
- Mini PC #1 (i5-5350U, fanless) tidak stabil (kernel panic) → diganti mini PC #2 (i5-6360U, 4 GB). Kalau mini PC #2 rusak, laptop build bisa jadi server sementara; pindah mesin cukup salin folder config karena semua jalan di Docker.
- Tier gratis Gemini: Google dapat memakai isi percakapan untuk meningkatkan produknya — pertimbangkan tier berbayar kalau privasi penting.
