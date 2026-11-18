# Devlog

Catat progres di sini (terbaru di atas). Format bebas, tapi usahakan: apa yang dikerjakan, hasil, masalah, langkah berikutnya, dan bahan konten yang direkam.

---

## 2026-11-18 — Fase 1: breadboard + firmware siap pakai → bisa ngobrol ✅
**Hasil:** asisten (nama sementara **Sunday**, lalu **Jason**) bisa diajak ngobrol dalam Bahasa Indonesia lewat server resmi xiaozhi.me. Jeda selesai bicara → kalimat jawaban pertama ≈ 1–1,5 s (target PRD ≲ 3 s). Interupsi (`Abort speaking`) dan wake word jalan.

**Yang dikerjakan**
- Wiring breadboard sesuai `docs/hardware/pinout.md` (ring WS2812 belum dipasang).
- Flash `v2.6.0_bread-compact-wifi-128x64.zip` (merged bin @ 0x0) via esptool-js lewat port COM (CH343). Versi sama dengan source submodule (2.6.0).
- Provisioning WiFi via hotspot `Xiaozhi-XXXX`, aktivasi perangkat di console xiaozhi.me.
- Peran agent custom: nama Sunday, Bahasa Indonesia, jawaban singkat tanpa markdown/emoji (dibacakan TTS). Console resmi sudah punya bahasa & suara Indonesia.
- Daya sementara: 5V dari port USB-C modul **IP2312** (kabel disolder di pad IN+/IN−) → pin 5V devkit + VIN amp, GND bersama. USB devkit (port COM) tetap dipakai untuk log.

**Masalah & solusi**
| Gejala | Penyebab | Solusi |
|---|---|---|
| esptool-js "Failed to connect", di serial hanya teks aplikasi lama | Kawat nyasar RST(EN)↔3V3 menahan EN HIGH | Kawat dilepas; tahan BOOT selama Connect |
| OLED penuh "semut" | Firmware rilis pakai driver SSD1306 (horizontal addressing), modul kita SH1106 | Build sendiri dengan `OLED_SH1106_128X64` |
| Amp tidak bunyi | Pin 5V devkit 0 V (tidak dialiri dari USB) | Sempat VIN amp ke 3V3 (suara kecil, ~1,3 W maks) → final: suplai 5V terpisah dari IP2312. Suara lebih keras, stabil, kresek hilang |
| Tidak ada baris `>>` di log, server pamit karena tidak ada suara | INMP441 unit #1 | Ganti unit #2 → normal. Unit #1 perlu dicek |

**Catatan dari log & uji ngobrol**
- Wake word firmware rilis: **"Hi, ESP"** (`wn9_hiesp`).
- Sering muncul `MQTT: Received audio packet with wrong sequence` (paket UDP audio tidak berurutan); pantau kalau suara patah-patah.
- 1× `EspUdp: Send failed errno=12` (ENOMEM) saat wake word. Free SRAM minimum ≈ 40–45 KB saat sesi aktif.
- Kadang ucapan tertangkap dobel ("Oke selamat tinggal Oke selamat tinggal") → kemungkinan suara speaker masuk lagi ke mic (belum ada AEC).
- LLM: hitungan dasar benar, jujur saat tidak tahu, tapi tidak punya data real-time (harga emas, berita, film baru), mudah ikut premis yang salah, dan "tutup mic" tidak benar-benar menutup sesi ("selamat tinggal" berhasil).
- Musik (server resmi): tool `search_music`/`play_music` hanya katalog kecil lagu Mandarin; lagu trend tidak ada → butuh plugin sendiri (fase 4).

**Update (19 Nov, dini hari) — OLED beres ✅**
- Firmware dibuat lewat **firmware builder xiaozhi.me** (xiaozhi.me/console/firmware-builder): v2.6.0, chip ESP32-S3, board `bread-compact-wifi`, display **SH1106 128×64**, bahasa firmware **Indonesia**, wake word **"Hi, Jason"** (`wn9_hijason_tts2`). Flash via esptool-js @ 0x0.
- Hasil: OLED tampil bersih — status bar (WiFi, jam), wajah emoji berganti ekspresi, status "Mendengarkan…/Berbicara…", teks percakapan bergulir.
- Nama asisten diganti jadi **Jason** (sementara, menyamakan dengan wake word).
- Build firmware sendiri **tidak bisa dari workspace Claude**: `dl.espressif.com` & `components.espressif.com` diblokir. Cadangan: GitHub Actions di fork (push ke branch `ci/*` → artefak `merged-binary.bin`). Untuk fase 3: pasang ESP-IDF di laptop.
- Koreksi toolchain: source 2.6.0 butuh **ESP-IDF ≥ 6.0.1** (disarankan branch `release/v6.1`), bukan ≥ 5.4.
- Wake word custom tersedia lewat MultiNet (`CONFIG_USE_CUSTOM_WAKE_WORD`: frasa bebas + threshold, default 20 %) — lebih rawan salah picu daripada WakeNet; disimpan untuk nanti.
- **Konten:** momen OLED dari "semut" → wajah (bahan Ep 8).

**Berikutnya**
1. Perbaiki persona Jason sesuai keinginan; cek tab Ekstensi (MCP endpoint) untuk info real-time.
2. Pasang ESP-IDF v6.1 di laptop.
3. Cek INMP441 #1.
4. Fase 2: server sendiri.

**Konten:** milestone Ep 5–6 tercapai (bunyi pertama, ngobrol pertama dengan AI).

## 2026-11-17 (sore) — Keputusan konten & firmware fork
- xiaozhi-esp32 di-fork ke `RaihanAlfarij/xiaozhi-esp32`, dipasang sebagai submodule `firmware/xiaozhi-esp32` (branch kerja `speaker-ai`, remote `upstream` ke repo asli).
- Konten: **daily build vlog "Hari ke-N"** + carousel milestone; tutorial YouTube dibuat dari rakitan kedua setelah v1 jadi (keputusan 0005).
- Alat konten siap: 2 HP, 1 tripod, 1 holder meja.
- **Berikutnya:** rekam Hari 1 (knolling komponen & alat) dan Hari 2 (setup proyek dengan Claude), lalu mulai fase 1.

## 2026-11-17 — Fase 0: persiapan
- Komponen inti sudah ada: ESP32-S3-N16R8, INMP441 ×2, MAX98357A ×3, speaker 4 Ω 5–10 W ×2, OLED 1,3" SH1106, ring WS2812B 16, touch TTP223 ×2, IP2312 ×2, MT3608 ×2, BMS 1S ×3.
- Diputuskan: firmware base xiaozhi-esp32, server AI self-hosted, BT ditunda, lisensi MIT.
- Repo, PRD, pinout, BOM, desain daya dibuat.
- **Berikutnya:** fase 1 — rakit di breadboard sesuai `docs/hardware/pinout.md`, flash firmware siap pakai `bread-compact-wifi`, daftar di xiaozhi.me.
- **Konten:** rekam unboxing komponen (Ep 2).
