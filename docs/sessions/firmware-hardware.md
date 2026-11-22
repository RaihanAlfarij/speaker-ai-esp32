# Catatan serah-terima — sesi Firmware & Hardware

Tempel/rujuk file ini di awal sesi firmware & hardware.

## Siapa & konteks
- Raihan, Hardware Engineer (terbiasa wiring, multimeter, Arduino IDE, serial monitor, level shifting, RS232/RS485). Istilah web/devops (Docker, reverse proxy, DNS) perlu dijelaskan singkat.
- Dokumen utama: `docs/PRD.md`. Pinout: `docs/hardware/pinout.md`. Daya: `docs/hardware/power.md`. BOM: `docs/hardware/bom.md`. Progres: `docs/devlog.md`. **Build firmware: `docs/build-firmware.md`.**

## Keputusan yang sudah diambil
- Firmware base xiaozhi-esp32, board profile `bread-compact-wifi`, OLED SH1106 128x64.
- Firmware: fork `RaihanAlfarij/xiaozhi-esp32` sudah dipasang sebagai submodule `firmware/xiaozhi-esp32` (branch kerja `speaker-ai`, remote `upstream` ke `78/xiaozhi-esp32`). Versi source = 2.6.0.
- Konten: setiap sesi kerja direkam minim usaha untuk daily vlog (HP 1 tampak atas tetap, HP 2 close-up untuk momen kunci). Tepuk tangan di momen penting.
- Server: xiaozhi-esp32-server self-hosted (fase 2), Whisper (Groq) + Gemini Flash + Edge TTS id-ID.
- Daya: 1S2P + BMS 1S + IP2312 (RICHG 68k) + load sharing + MT3608 (resistor tetap 75k/10k).
- BT ke speaker lain ditunda.
- Nama asisten sementara: **Jason** (menyamakan dengan wake word "Hi, Jason"; sebelumnya Sunday). Belum final.
- Firmware siap pakai dibuat lewat **firmware builder xiaozhi.me** (bukan rilis GitHub), karena hanya di sana ada opsi SH1106 + bahasa Indonesia.

## Posisi sekarang
**Fase 1 selesai (18-19 Nov 2026).** Jason bisa diajak ngobrol dalam Bahasa Indonesia lewat server resmi xiaozhi.me. Jeda jawaban kira-kira 1-1,5 s. OLED tampil normal (status, wajah, teks). Detail di `docs/devlog.md`.

Firmware terpasang: hasil firmware builder xiaozhi.me — v2.6.0, board `bread-compact-wifi`, display SH1106 128x64, bahasa Indonesia, wake word "Hi, Jason" (`wn9_hijason_tts2`).

**Toolchain siap (22 Nov 2026).** ESP-IDF v6.1.1 terpasang di laptop lewat EIM; `hello_world` target `esp32s3` sudah build sukses. Extension VS Code juga sudah jalan setelah `idfSelectedId` di `eim_idf.json` diperbaiki.

Kondisi rakitan saat ini:
- Mic: INMP441 **unit #2** (unit #1 tidak menangkap suara, perlu dicek).
- Daya sementara: 5V dari port USB-C modul IP2312 (kabel di pad IN+/IN-) ke pin 5V devkit + VIN amp, GND bersama. Port COM devkit tetap tercolok ke laptop untuk log.
- Pin 5V devkit tidak dialiri dari USB. Kalau ada pad IN-OUT, **jangan dijembatani** selama suplai 5V eksternal dipakai bersamaan dengan USB laptop.

Keluhan Raihan terhadap unit sekarang (22 Nov): suara sering salah tangkap; wake word harus dekat mic; speaker terlalu kecil, belum bisa tuning, belum stereo; OLED masih bawaan xiaozhi; musik hanya dari katalog bawaan; smart home baru lampu yang ditanam di firmware.

Yang sudah terbukti jalan:
- Flash: esptool-js (espressif.github.io/esptool-js), file `merged-binary.bin` @ **0x0**, port COM (CH343). Kalau gagal Connect: tahan BOOT selama Connect.
- Log: Arduino IDE Serial Monitor, COM, 115200. `>>` = ucapan yang dikenali (STT), `<<` = jawaban.
- Wake word: **"Hi, Jason"** (rilis GitHub memakai "Hi, ESP"). Touch 1 = push-to-talk. Touch 2 tap = Vol+, **tahan = volume maksimal**.
- Firmware rilis GitHub hanya punya varian SSD1306, jadi OLED SH1106 tampil "semut". Pakai firmware builder xiaozhi.me atau build sendiri dengan `OLED_SH1106_128X64` (driver sudah ada di source, tanpa ubah kode).

## Build firmware sendiri
Langkah lengkap ada di **`docs/build-firmware.md`**. Ringkasnya:

- ESP-IDF **v6.1.1** terpasang di `C:\esp\v6.1.1\esp-idf`, tools di `C:\Espressif\tools` (source butuh >= 6.0.1; IDF 5.x tidak didukung). Cara resmi sejak v6.0 adalah **EIM (ESP-IDF Installation Manager)**, bukan "IDF Windows Installer" lama. **Versi extension VS Code (v2.3.x) bukan versi ESP-IDF** — jangan cari "v6.1" di marketplace.
- Aktivasi lewat terminal (jalan juga di terminal bawaan VS Code):
  `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force; . C:\Espressif\tools\Microsoft.v6.1.1.PowerShell_profile.ps1`
- Buka folder **`firmware/xiaozhi-esp32`** saat build, bukan root repo — root tidak punya `CMakeLists.txt`. Target chip di-set per proyek.
- Path repo wajib tanpa spasi + `git config --global core.longpaths true`.
- Pakai **`scripts/build.py`** (jalur build resmi, memilih implementasi & model wake word otomatis), bukan menuconfig manual. Flag berguna: `--list-boards [--json]`, `--list-languages`, `--list-wake-words`, `--language`, `--wake-word`, `--build-options-json`.
- Default source yang harus diubah: Default Language `EN_US` ke **`ID_ID`**; OLED Type `SSD1306_128X32` ke **`SH1106_128X64`**; Wake Word Implementation Type **Disabled** ke **`USE_AFE_WAKE_WORD`** (butuh S3 + PSRAM; varian ini punya noise suppression + AGC + "AEC if available"). Board Type sudah default `BREAD_COMPACT_WIFI` untuk S3.
- **`wn9_hijason_tts2` tidak ada di source** — itu model milik firmware builder xiaozhi.me. Cek ketersediaan dengan `idf.py reconfigure` lalu `scripts/build.py --list-wake-words`. Kalau tidak ada, build pertama pakai `hiesp`; "Hi, Jason" dikejar belakangan lewat MultiNet (`CONFIG_USE_CUSTOM_WAKE_WORD`, threshold default 20 %, lebih rawan salah picu).
- `WAKE_WORD_DETECTION_IN_LISTENING` (default `n`) = opsi barge-in, untuk nanti.
- Workspace Claude **tidak bisa** build: `dl.espressif.com` & `components.espressif.com` diblokir. Build di laptop Raihan, atau lewat GitHub Actions di fork (push ke branch `ci/*`; Actions di fork harus diaktifkan dulu), hasilnya artefak `merged-binary.bin`.
- Simpan `merged-binary.bin` xiaozhi.me yang sekarang jalan sebagai jalan pulang sebelum flash hasil build sendiri.

## Urutan kustomisasi (disepakati 22 Nov 2026)

Dua fondasi memblokir hampir semua keinginan Raihan: **(a)** bisa build firmware sendiri, **(b)** server sendiri. Mulai dari selain itu = muter-muter.

0. **Quick win hardware** (tanpa build): pastikan volume maksimal (tahan touch 2); cek pin GAIN MAX98357A (default modul 9 dB, ke GND 15 dB — cek dulu apakah sudah dipasangi resistor); masukkan speaker ke box tertutup (perubahan paling besar per rupiah); rapikan penempatan mic, pendekkan jumper I2S, tambah decoupling 100nF + 10uF di VDD INMP441.
1. **ESP-IDF v6.1.1** lewat EIM, verifikasi dengan `hello_world` target `esp32s3`. — **SELESAI 22 Nov 2026**
2. **Build xiaozhi versi identik** (`docs/build-firmware.md`) — belum dimodifikasi, sekadar bukti toolchain sehat.
3. **Fase 2: server sendiri** (Docker) + Whisper Groq + Edge TTS id-ID. Ini yang memperbaiki "salah tangkap" — ASR default server resmi (SenseVoice) lemah untuk Bahasa Indonesia. Sekaligus membuka jalan musik & smart home.
4. **OLED custom** (mata/ekspresi, LVGL) — hasil pertama dari build sendiri: risiko rendah, tidak menyentuh audio, paling kelihatan di kamera, sekaligus latihan menavigasi codebase.
5. **Keputusan arsitektur mic** — harus sebelum box & daya final karena mengubah pinout dan budget arus. Pilihan: tetap 1x INMP441 (realistis 2-3 m, tidak bisa menyela) **vs** 2 mic / ES7210 (target 5 m + jalur referensi AEC).
6. **Stereo + EQ + box akustik final.** Stereo = 2x MAX98357A di satu bus I2S (SD_MODE satu Left, satu Right) + firmware output 2 channel; hanya berguna untuk musik karena TTS mono. EQ bass/treble paling murah dikerjakan di server (filter sebelum audio dikirim), nol kerjaan firmware.
7. **Daya final** — paling belakang, karena arus baru ketahuan setelah amp & driver final.
8. **Plugin musik** (YouTube via server dulu, Spotify menyusul), lalu **plugin MQTT** untuk smart home sendiri.

**Ekspektasi mic yang realistis:** 5 meter ala Google Nest Mini **tidak** tercapai dengan 1x INMP441. Nest Mini pakai 2 mic + beamforming + AEC hardware. Dengan 1 INMP441 yang dipasang benar + AFE aktif, perkiraan wajar 2-3 m di ruangan sepi, dan tetap tidak bisa disela saat speaker berbunyi.

## Hal lain yang masih menunggu
- **Persona Jason:** perketat prompt (tutup sesi saat "tutup mic", jangan ikut premis yang salah); cek tab Ekstensi console (MCP endpoint) untuk info real-time (harga emas, berita).
- Cek INMP441 unit #1 yang tidak menangkap suara.
- Kalau ada modul tidak jalan, bikin sketch tes Arduino per modul (I2C scan/OLED, sinus 1 kHz MAX98357, level meter INMP441, animasi WS2812).

## Lingkungan
- Laptop Windows (Git Bash / MINGW64). Repo di `D:\VScode\Speaker-AI-Esp32`, GitHub `RaihanAlfarij/speaker-ai-esp32`.
- ESP-IDF v6.1.1: `C:\esp\v6.1.1\esp-idf`, tools `C:\Espressif\tools`, venv `C:\Espressif\tools\python\v6.1.1\venv`.

## Belum diputuskan
- Server di PC rumah / STB / VPS
- 1 mic vs 2 mic / ES7210 (lihat langkah 5)
- 1S2P vs 1S4P, driver final
- Persona & nama final asisten
