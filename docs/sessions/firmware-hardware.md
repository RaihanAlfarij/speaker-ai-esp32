# Catatan serah-terima — sesi Firmware & Hardware

Tempel/rujuk file ini di awal sesi firmware & hardware.

## Siapa & konteks
- Raihan, Hardware Engineer (terbiasa wiring, multimeter, Arduino IDE, serial monitor, level shifting, RS232/RS485). Istilah web/devops (Docker, reverse proxy, DNS) perlu dijelaskan singkat.
- Dokumen utama: `docs/PRD.md`. Pinout: `docs/hardware/pinout.md`. Daya: `docs/hardware/power.md`. BOM: `docs/hardware/bom.md`. Progres: `docs/devlog.md`.

## Keputusan yang sudah diambil
- Firmware base xiaozhi-esp32, board profile `bread-compact-wifi`, OLED SH1106 128×64.
- Firmware: fork `RaihanAlfarij/xiaozhi-esp32` sudah dipasang sebagai submodule `firmware/xiaozhi-esp32` (branch kerja `speaker-ai`, remote `upstream` → `78/xiaozhi-esp32`). Versi source = 2.6.0.
- Konten: setiap sesi kerja direkam minim usaha untuk daily vlog (HP 1 tampak atas tetap, HP 2 close-up untuk momen kunci). Tepuk tangan di momen penting.
- Server: xiaozhi-esp32-server self-hosted (fase 2), Whisper (Groq) + Gemini Flash + Edge TTS id-ID.
- Daya: 1S2P + BMS 1S + IP2312 (RICHG 68k) + load sharing + MT3608 (resistor tetap 75k/10k).
- BT ke speaker lain ditunda.
- Nama asisten sementara: **Sunday**. Rencana wake word custom "Hey Sunday" (fase 3, lewat xiaozhi-assets-generator).

## Posisi sekarang
**Fase 1 selesai (18 Nov 2026).** Sunday bisa diajak ngobrol dalam Bahasa Indonesia lewat server resmi xiaozhi.me, firmware rilis `v2.6.0_bread-compact-wifi-128x64`. Jeda jawaban ≈ 1–1,5 s. Detail di `docs/devlog.md`.

Kondisi rakitan saat ini:
- Mic: INMP441 **unit #2** (unit #1 tidak menangkap suara, perlu dicek).
- Daya sementara: 5V dari port USB-C modul IP2312 (kabel di pad IN+/IN−) → pin 5V devkit + VIN amp, GND bersama. Port COM devkit tetap tercolok ke laptop untuk log.
- Pin 5V devkit tidak dialiri dari USB. Kalau ada pad IN-OUT, **jangan dijembatani** selama suplai 5V eksternal dipakai bersamaan dengan USB laptop.
- OLED SH1106 tampil "semut" dengan firmware rilis (driver SSD1306) → perlu build sendiri.

Yang sudah terbukti jalan:
- Flash: esptool-js (espressif.github.io/esptool-js), file `merged-binary.bin` @ **0x0**, port COM (CH343). Kalau gagal Connect: tahan BOOT selama Connect.
- Log: Arduino IDE Serial Monitor, COM, 115200. `>>` = ucapan yang dikenali (STT), `<<` = jawaban.
- Wake word firmware rilis: **"Hi, ESP"**. Touch 1 = push-to-talk. Touch 2 tap = Vol+, **tahan = volume maksimal**.

## Langkah berikutnya
1. **Fix OLED:** build firmware sendiri dari submodule (branch `speaker-ai`), board `bread-compact-wifi` + `OLED_SH1106_128X64`, flash, cek orientasi (`DISPLAY_MIRROR_X/Y`).
2. **Persona Sunday:** perketat prompt (tutup sesi saat "tutup mic", jangan ikut premis yang salah) sesuai keinginan Raihan; cek tab Ekstensi console (MCP endpoint) untuk info real-time (harga emas, berita).
3. **Fase 2:** server sendiri (Docker) + Whisper + LLM + TTS Indonesia.
4. **Fase 4:** musik yang sedang trend (YouTube/Spotify) — server resmi hanya punya katalog kecil lagu Mandarin.
5. Kalau ada modul tidak jalan → sketch tes Arduino per modul (I2C scan/OLED, sinus 1 kHz MAX98357, level meter INMP441, animasi WS2812).

## Lingkungan
- Laptop Windows (Git Bash / MINGW64). Repo di `D:\Data raihan\Speaker AI Esp32`, GitHub `RaihanAlfarij/speaker-ai-esp32`.

## Belum diputuskan
- Server di PC rumah / STB / VPS
- 1S2P vs 1S4P, driver final
- Persona & nama final asisten
