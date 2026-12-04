# Catatan Proyek — Hardware, Firmware & Server

**Proyek:** Speaker AI ESP32 (publik: "Asisten Pintar"), nama asisten **Dexter** (wake word masih "Hi, Jason")
**Pemilik:** Raihan — Hardware Engineer
**Status per:** 4 Des 2026
**Lokasi:** `docs/catatan/teknis.md` di repo = sumber utama. Salinan identik diupload ke Project claude.ai — kalau salah satu diubah, samakan yang lain.
**Menggantikan:** catatan serah-terima sesi firmware & hardware (diarsipkan di `docs/arsip/sessions/`) dan dokumen "Fase 2 Server" di Project akun lama. `docs/PRD.md` tetap berlaku sebagai spesifikasi; status & progres ada di sini.

---

## 0. Cara kerja dengan Raihan (baca dulu)

- Raihan hardware engineer: paham wiring, multimeter, Arduino IDE, serial monitor, level shifting, RS232/RS485, Modbus, RTOS. **Istilah web/devops (Docker, container, reverse proxy, DNS, domain, SSH) jelaskan singkat saat pertama muncul.** Analogi ke dunia embedded membantu.
- **Satu langkah dalam satu waktu.** Tunggu dia lapor hasil sebelum kasih langkah berikutnya. Kalau dia minta peta lengkap, kasih peta, tapi eksekusi tetap satu-satu.
- Bahasa santai gue/lu.
- **Perintah terminal: satu baris, satu Enter.** Jangan gabung pakai `;` atau `&&` — sudah dua kali rusak waktu disalin/diketik ulang.
- Raihan lebih suka **UI daripada terminal** kalau ada pilihannya. Kalau memang harus terminal, bilang alasannya.
- **Sebelum mengubah config firmware yang membuat speaker lepas dari server resmi, ingatkan dulu cara baliknya.**
- Sebelum menghapus/menimpa/mengganti nama file yang sudah ada: tunjukkan perubahannya dan tunggu konfirmasi. Di akhir tugas, sebutkan file yang dibuat/diubah.
- Catat hasil sesi ke `docs/devlog.md` di repo.

---

## 1. Ringkasan proyek

Speaker pintar **kompak & portable** berbasis **ESP32-S3-N16R8** yang bisa diajak ngobrol seperti chatbot AI (Indonesia & Inggris, bahasa lain ikut), putar musik, dan kontrol perangkat IoT. Hardware dirakit sendiri; firmware pakai base open-source **xiaozhi-esp32 (MIT)** lalu dimodifikasi; "otak" AI jalan di **server sendiri** (xiaozhi-esp32-server) supaya bisa ditambah plugin.

Acuan pengalaman: **Google Nest Mini gen 2** milik Raihan (dipakai >5 tahun).

**Tujuan:** (1) dipakai sendiri tiap hari → (2) seri konten build-in-public → (3) nanti opsional: open-source, jual modul kit, jual unit siap pakai.
**Prinsip:** biaya bulanan seminimal mungkin (target < Rp50rb/bulan), tiap fase menghasilkan sesuatu yang bisa didemokan.

### Fitur yang diminta

| ID | Fitur | Prioritas | Catatan |
|---|---|---|---|
| F1 | Ngobrol dengan AI, "berpikir" sebelum jawab | P1 | ID & EN |
| F2 | Putar musik | P2 | YouTube via server (jalur tidak resmi), Spotify (Connect, butuh Premium) |
| F2a | Akun Google/YouTube/Spotify | P2–P3 | "Google" = Gemini API + API Google via OAuth di server; Google Assistant tidak bisa ditanam |
| F3 | Kontrol IoT | P2 | Modul sendiri via **MQTT**; Home Assistant via **MCP** (opsional) |
| F4 | WiFi multi-SSID | P1 | ≥3 SSID, auto-pindah |
| F5 | Kompak & portable | P2 | Baterai 1S, casing 3D print |
| F6 | OLED interaktif | P1 | Status, teks/emoji, ekspresi |
| F7 | Ke speaker Bluetooth lain | **Ditunda** | ESP32-S3 cuma BLE, tidak ada BT Classic/A2DP. Opsi nanti: ESP32 klasik sebagai co-processor A2DP, atau ESP32-S31 |
| F8 | Suara jernih + bass/treble | P2 | EQ paling murah dikerjakan di server |

Non-fungsional: respons suara ≲ 3 dtk setelah selesai bicara · baterai ≥ 8 jam campuran (1S2P) · **saklar mic fisik** · keamanan baterai (BMS, cutoff ~3,3 V, NTC di versi final) · atribusi xiaozhi dijaga.

Ide tambahan (28 Nov): **kamera** sebagai "mata" — ESP32-CAM terpisah dulu (2 ESP32), target akhir 1 PCB 1 badan, kamera via kabel supaya WiFi cukup dikonfigurasi sekali.

---

## 2. Arsitektur

```
[Speaker ESP32-S3]  ⇄ WiFi ⇄  [Server sendiri]        →  [Layanan luar]
 mic, wake word,              xiaozhi-esp32-server         Groq (Whisper STT)
 amp + speaker, OLED,         (Docker)                     Gemini Flash (LLM)
 LED ring, touch              STT → LLM → TTS, plugin      Edge TTS id-ID
                                                           Musik / MQTT / HA
                                                           Harga emas / berita
```

---

## 3. Hardware

### Komponen (semua sudah ada sejak 17 Nov 2026)
ESP32-S3-N16R8 devkit · INMP441 (mic I2S) · MAX98357A (amp I2S 3,2 W/4 Ω) · speaker 4 Ω 5–10 W · OLED 1,3" **SH1106** 128×64 I2C · ring WS2812B 16 LED · touch TTP223 ×2 · IP2312 (charger) · MT3608 (boost) · BMS 1S. Baterai 18650 & pasif: cek `docs/hardware/bom.md`. Driver dari speaker BT rusak mau dimanfaatkan; tetap beli speaker baru sebagai cadangan.

### Pinout (ikut board `bread-compact-wifi` xiaozhi)

| Fungsi | GPIO |
|---|---|
| Mic INMP441 WS / SCK / SD | 4 / 5 / 6 |
| Amp MAX98357 DIN / BCLK / LRC | 7 / 15 / 16 |
| OLED SDA / SCL | 41 / 42 |
| Touch 1 (talk) / Touch 2 (vol) | 47 / 40 |
| WS2812 data | 21 (modifikasi) |
| Lampu demo IoT | 18 |

### Daya (rencana)
1S2P 18650 → BMS 1S → IP2312 (RICHG 68k, charge ~2 A) → load sharing (Schottky + P-MOSFET) → MT3608 boost 5,0–5,1 V (**resistor tetap 75k/10k**, induktor Isat ≥ 3 A, kapasitor bulk) → amp + devkit. Detail: `docs/hardware/power.md`.

### Akustik (rencana)
Mono, 1 driver 4 Ω + passive radiator, box tertutup rapat; ukuran dari parameter T/S driver final (contoh DMA45-4 → ~150 mL, Qtc ≈ 0,707).

### Kondisi rakitan sekarang (breadboard)
- Mic: **INMP441 unit #2**. Unit #1 tidak menangkap suara — belum dicek.
- Daya sementara: 5V dari port USB-C modul IP2312 (kabel di pad IN+/IN−) ke pin 5V devkit + VIN amp, GND bersama. Port COM devkit tetap ke laptop untuk log.
- Pin 5V devkit tidak dialiri dari USB. Kalau ada pad IN-OUT, **jangan dijembatani** selama suplai 5V eksternal dipakai bersamaan dengan USB laptop.

### Keluhan Raihan (22 Nov; diperbarui 3 Des)
Wake word harus dekat mic · speaker terlalu kecil, belum bisa tuning, belum stereo · OLED masih bawaan xiaozhi · musik cuma dari katalog bawaan · smart home baru lampu yang ditanam di firmware.
"Sering salah tangkap" dihapus 3 Des: Raihan menilai Jason di server resmi sudah cukup akurat & cepat.

### Ekspektasi mic yang realistis
5 m ala Nest Mini **tidak tercapai** dengan 1× INMP441 (Nest pakai 2 mic + beamforming + AEC hardware). Dengan 1 INMP441 terpasang benar + AFE aktif: ±2–3 m di ruangan sepi, dan **tidak bisa disela** saat speaker bunyi.

---

## 4. Firmware

### Fondasi
- Base **xiaozhi-esp32**, board profile `bread-compact-wifi`, OLED SH1106 128×64. Versi source 2.6.0.
- Fork **`RaihanAlfarij/xiaozhi-esp32`** dipasang sebagai submodule `firmware/xiaozhi-esp32` (branch kerja `speaker-ai`, remote `upstream` → `78/xiaozhi-esp32`).
- **Fondasi (a) "bisa build firmware sendiri" SELESAI 1 Des 2026.** Firmware di speaker sekarang hasil build sendiri, perilaku identik dengan versi xiaozhi.me: OLED bersih, UI Bahasa Indonesia, wake word "Hi, Jason", bisa ngobrol. Jeda jawab ±1–1,5 dtk.

### Toolchain (laptop Windows Raihan)
- **ESP-IDF v6.1.1** di `C:\esp\v6.1.1\esp-idf`, tools di `C:\Espressif\tools`, venv `C:\Espressif\tools\python\v6.1.1\venv`. Dipasang lewat **EIM** (cara resmi sejak v6.0). Source butuh ≥ 6.0.1; IDF 5.x tidak didukung. Versi extension VS Code (v2.3.x) **bukan** versi ESP-IDF.
- Aktivasi tiap terminal PowerShell baru:
  `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force; . C:\Espressif\tools\Microsoft.v6.1.1.PowerShell_profile.ps1`
- Buka folder **`firmware/xiaozhi-esp32`** saat build (root repo tidak punya `CMakeLists.txt`).
- Path repo wajib tanpa spasi + `git config --global core.longpaths true`.
- Workspace Claude **tidak bisa** build (server Espressif diblokir). Build di laptop Raihan atau GitHub Actions di fork.

### Perintah build yang terbukti jalan (PowerShell)
```
python scripts/build.py --% bread-compact-wifi --language id-ID --wake-word wn9_hijason_tts2 --build-options-json {\"display_model\":\"OLED_SH1106_128X64\"}
```
`--%` (stop-parsing) + escape `\"` **wajib** — tanpa itu PowerShell memakan tanda kutip dan JSON rusak (penyebab gagal 22 Nov). Pakai `scripts/build.py` (jalur resmi), bukan menuconfig manual.

### Config terpasang (terverifikasi di `sdkconfig`)

| Opsi | Nilai |
|---|---|
| `CONFIG_LANGUAGE_ID_ID` | y |
| `CONFIG_OLED_SH1106_128X64` | y |
| `CONFIG_BOARD_TYPE_BREAD_COMPACT_WIFI` | y |
| `CONFIG_SR_WN_WN9_HIJASON_TTS2` | y |
| `CONFIG_USE_AFE_WAKE_WORD` | y |
| `CONFIG_SPIRAM` + `CONFIG_SPIRAM_MODE_OCT` | y |
| `CONFIG_ESPTOOLPY_FLASHSIZE` | 16MB |

App 2,46 MB dari partisi 0x3f0000 → sisa 39%.

Opsi yang **belum** diubah, untuk nanti:
- `WAKE_WORD_DETECTION_IN_LISTENING` (default n) — kalau y, percakapan bisa disela (barge-in).
- `SEND_WAKE_WORD_DATA` (default y) — kirim potongan audio wake word ke server.

### Flash & log
- **Utama:** `idf.py -p COM5 flash monitor` — tulis per-partisi, **NVS tidak tertimpa** (kredensial WiFi aman).
- Cadangan: esptool-js (espressif.github.io/esptool-js), `merged-binary.bin` @ **0x0**, port CH343. Gagal Connect → tahan BOOT. Ini menimpa seluruh flash.
- Log: `idf.py monitor` (keluar `Ctrl+]`) atau Serial Monitor 115200. `>>` = ucapan dikenali (STT), `<<` = jawaban.
- Kontrol: wake word **"Hi, Jason"** · Touch 1 = push-to-talk · Touch 2 tap = Vol+, **tahan = volume maksimal**.

### ⚠️ JALAN PULANG
Backup firmware versi xiaozhi.me: **`D:\esp-backup\xiaozhime-v2.6.0-hijason.bin`** (9.437.184 byte, ditarik dengan `read-flash 0 0x900000`). Pulihkan: `write-flash 0x0 <file>`.

### Koreksi atas catatan lama (1 Des 2026)
- `wn9_hijason_tts2` **ada** di source — ikut komponen ESP-SR (muncul setelah `set-target`/`reconfigure`), bukan eksklusif builder xiaozhi.me. Terbukti di `scripts/build.py --list-wake-words`. Wake word **tidak hilang** saat build sendiri.
- OLED tidak perlu menuconfig: `display_model` opsi board resmi (`OLED_SSD1306_128X32` / `OLED_SSD1306_128X64` / `OLED_SH1106_128X64`). Masalah OLED "semut" dulu murni satu baris config.

---

## 5. Server — Fase 2 (sedang jalan)

### Kenapa server sendiri (dikoreksi 3 Des — [ADR 0010](../decisions/0010-tujuan-server-sendiri.md))
**Kemandirian & full custom**, bukan salah tangkap — Jason di server resmi sudah cukup akurat & cepat (jeda ±1–1,5 dtk). Yang tidak bisa di server resmi (uji 18 Nov, `devlog.md`): info terkini (harga emas, berita, film baru), musik di luar katalog kecil lagu Mandarin, nama & kepribadian sendiri, plugin sendiri (smart home, EQ). Server resmi juga bukan untuk komersial.

**Target:** server sendiri **minimal setara** server resmi (akurasi `>>` & jeda jawab) **+ tahu harga emas hari ini** (patokan: harga emas Antam 1 gram, dicocokkan dengan situs resmi Logam Mulia hari itu). Berita menyusul.

**Stack:** Whisper `whisper-large-v3-turbo` via **Groq** (STT) + **Gemini Flash** (LLM) + **Edge TTS** `id-ID-ArdiNeural`/`id-ID-GadisNeural` (TTS). Semua didukung repo `xinnan-tech/xiaozhi-esp32-server` sebagai provider `GroqASR` (`type: openai`), `GeminiLLM` (`type: gemini`), `EdgeTTS` (`type: edge`).
Kebutuhan mode server-only dengan semua lewat API: **2 core, 2 GB RAM**, tanpa database.

### Keputusan lokasi (1–2 Des)
- **Mini PC di rumah**, dua tahap:
  - **Tahap 1 (sekarang):** server cuma di jaringan lokal. Fokus: server sendiri setara server resmi + tahu harga emas hari ini.
  - **Tahap 2 (nanti):** akses dari luar rumah — VPS, atau mini PC + **Cloudflare Tunnel + domain**. Wajib nyalakan autentikasi (`server.auth.enabled`) — pengembang menyebut proyek belum lolos evaluasi keamanan jaringan. ESP32 tidak bisa ikut ZeroTier/Tailscale; banyak ISP rumahan pakai CGNAT jadi port forwarding sering mentok.
- Pi 4B ada tapi ARM (image resmi tidak menyebut ARM) dan Raihan malas ribet → tidak dipakai.
- Windows di mini PC dihapus → **Ubuntu Desktop 26.04 LTS** (Docker Desktop butuh Win10 22H2 dan Win10 sudah lewat masa dukungan; di Linux Docker native & nyala tanpa login). Desktop dipertahankan atas permintaan Raihan; kerja utama lewat SSH.
- Mode **server-only**, tanpa panel admin web (RAM 4 GB).

### Mini PC #1 — GAGAL, diparkir
i5-5350U, RAM 8 GB, SSD 128 GB, **fanless (casing = heatsink)**, adaptor CWT 12V 3.33A 40W. Setelah install Ubuntu: mati tiba-tiba, kadang tidak POST (LED power saja), kernel panic dengan pesan **berubah-ubah** ("Attempted to kill the idle task", "Fatal exception in interrupt") → ciri hardware tidak stabil.
Sudah dicek: RAM dibersihkan (alkohol 99%), CMOS > 3 V, kapasitor dekat jack DC baik. **Belum:** pasta/pad thermal CPU ke casing, Memtest86+ (≥1 pass, casing terpasang). Sempat dinyalakan dengan casing terbuka = tanpa pendingin.
**Penyebab (Raihan, 4 Des): RAM** — yang bikin kernel panic adalah RAM-nya. Dipakai di caption IG EP 07 ("biang keroknya RAM-nya rusak").

### Mini PC #2 — SERVER AKTIF

| Item | Nilai |
|---|---|
| CPU | Intel Core i5-6360U (2C/4T, x86_64) |
| RAM / Disk | 4 GB / 128 GB |
| OS | Ubuntu 26.04.1 LTS 64-bit, kernel 7.0, GNOME 50 |
| Hostname / user | `ai-server` / `ai-server` |
| LAN | `enp2s0`, DHCP, saat ini `192.168.18.79`, gateway `192.168.18.1` |
| Hotspot | SSID `ai-server`, **2.4 GHz** ch 11, **WPA3-Personal**, mini PC = **`10.42.0.1`**, autoconnect + milik sistem (nyala tanpa login, terbukti setelah reboot) |
| SSH | `ssh ai-server@10.42.0.1` dari PowerShell laptop (cadangan: `ssh ai-server@192.168.18.79` via LAN) |
| Suspend | dimatikan total: `systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target` |
| Docker | Docker Engine via `get.docker.com`, user di grup `docker`, `hello-world` lolos |

Laptop & mini PC sama-sama pakai kabel LAN (DHCP) untuk internet; SSH lewat hotspot mini PC.

### Progres langkah server (peta 11 langkah, diperbarui 3 Des)

| # | Langkah | Status |
|---|---|---|
| 1 | Flashdisk installer Ubuntu (Rufus) | ✅ |
| 2 | Install Ubuntu (mini PC #1 gagal → mini PC #2) | ✅ |
| 3 | Siapkan server: `apt update` + `openssh-server`, `apt upgrade` (354 update, dijalankan di terminal mini PC langsung), hotspot autoconnect + band `bg`, mask suspend, `connection.permissions ""`, tes reboot | ✅ |
| 4 | Docker: `apt install curl` → `get-docker.sh` → `usermod -aG docker` → login ulang → `hello-world` | ✅ |
| 5 | Ambil API key Groq (`console.groq.com`) + Google AI Studio (`aistudio.google.com`) | ⏸️ **di sini, dijeda** |
| 6 | Jalankan xiaozhi-esp32-server: `~/xiaozhi-server`, `docker-compose.yml`, `data/.config.yaml` (GroqASR + GeminiLLM + EdgeTTS id-ID + persona), `docker compose up -d`, `docker logs -f` | ⬜ |
| 7 | Tes server tanpa speaker: buka alamat OTA di browser + halaman tes repo pakai mic laptop | ⬜ |
| 8 | **Plugin info terkini** (baru 3 Des): harga emas Antam 1 gram hari ini dulu (patokan), lalu berita. Tes lewat halaman tes; angka harus sama dengan situs resmi Logam Mulia hari itu. Kode plugin di `server/plugins/` | ⬜ |
| 9 | Arahkan speaker ke server sendiri: **ingatkan jalan pulang dulu**, ganti alamat OTA firmware, build, `idf.py -p COM5 flash monitor`. Speaker disambung ke hotspot `ai-server`. **Rekaman "before" (konten) diambil sebelum langkah ini** | ⬜ |
| 10 | Uji & tuning: bandingkan dengan rekaman before — akurasi `>>` & jeda jawab **tidak lebih buruk** dari server resmi; tanya harga emas lewat speaker; persona (tutup sesi saat "tutup mic", jangan ikut premis salah) | ⬜ |
| 11 | Catat `docs/devlog.md` + perbarui catatan | ⬜ |

### Catatan teknis untuk langkah 5–9
- API key = password: **jangan di chat, jangan di repo**. Simpan hanya di `data/.config.yaml` di mini PC. Tier gratis Gemini: Google bisa memakai isi percakapan untuk meningkatkan produk.
- Override config ditaruh di `data/.config.yaml`; kunci yang tidak ada jatuh ke `config.yaml` bawaan.
- `server.timezone_offset` default `+8` → ganti **`+7`**.
- `GeminiLLM.model_name` default repo `gemini-2.0-flash` → pilih model Flash terbaru.
- `server.port` 8000 (WebSocket), `server.http_port` 8003 (OTA). `server.websocket` isi alamat yang bisa dijangkau speaker, rencana `ws://10.42.0.1:8000/xiaozhi/v1/`.
- Mode server-only + ASR via API seharusnya tidak butuh model SenseVoice lokal — cek saat langkah 6.
- Info terkini tidak otomatis ada: Gemini sendiri tidak tahu harga hari ini → perlu plugin (langkah 8). Plugin berita bawaan repo kemungkinan bersumber media China (belum dicek) — cek di langkah 6; harga emas & berita Indonesia kemungkinan perlu plugin sendiri.
- **WPA3:** kalau speaker gagal konek ke hotspot di langkah 9, turunkan hotspot ke WPA2.
- **Baseline "before" untuk langkah 10 (direkam 3 Des, server resmi):** 6 kalimat tetap + log `content/Footage/EP #7/log.xiaozhi.20261203191037.txt`; tabel lengkap di `content/episodes/ep-07.md`. Hasil: maksud tertangkap **6/6** (salah dengar kata di 4/6: "kantam", "KSP32", "masih", "Pak"), `>>`→`<<` median **±0,65 dtk**, server resmi menyapa "Hai Raihan" dan tahu proyek speakernya (ada memori pengguna) → persona/memori server sendiri perlu setara. **"Tutup mic" sekarang menutup sesi** (`listening -> idle`) — beda dari uji 18 Nov.
- Log monitor dengan timestamp: `idf.py -p COM5 monitor --timestamps`, simpan ke file **Ctrl+T lalu Ctrl+L** (file `log.xiaozhi.*.txt` muncul di folder firmware — pindahkan keluar submodule).
- Opsional: BIOS mini PC #2 "Restore on AC Power Loss → Power On"; laptop centang *Connect automatically* ke hotspot `ai-server`.

### Pelajaran yang muncul (untuk belajar)
- **Lampu power nyala tapi tidak POST** = gagal sebelum OS → hardware/BIOS, bukan Ubuntu.
- **Kernel panic ≈ HardFault di FreeRTOS.** Idle task crash → memori korup / daya / panas.
- **Pesan crash berubah-ubah** = ciri hardware tidak stabil; bug software crash di tempat yang sama.
- **`Connection refused` vs timeout:** refused = host ketemu tapi port tidak dibuka (seperti alamat I2C benar tapi NACK); timeout = IP salah/tidak ada yang jawab.
- `404 Not Found` saat `apt install` di Ubuntu fresh = daftar paket basi → `sudo apt update` dulu.
- Jangan `apt upgrade` lewat SSH yang lewat hotspot: NetworkManager bisa restart, SSH putus di tengah update.
- `curl` tidak bawaan Ubuntu Desktop 26.04.
- **Docker** = membungkus aplikasi + dependensinya jadi **image**; image yang jalan = **container**. Analogi: `merged-binary.bin` yang sudah berisi semua. Pindah server cukup salin folder config.
- Di mini PC fanless, casing = satu-satunya pendingin.

---

## 6. Urutan kustomisasi besar

Dua fondasi memblokir hampir semua keinginan: **(a)** build firmware sendiri — ✅ 1 Des · **(b)** server sendiri — ⏳ sedang jalan.

0. **Quick win hardware** (tanpa build): volume maksimal (tahan touch 2); pin GAIN MAX98357A (default 9 dB, ke GND 15 dB); speaker ke box tertutup (perubahan paling besar per rupiah); rapikan mic, pendekkan jumper I2S, decoupling 100 nF + 10 µF di VDD INMP441.
1. ESP-IDF v6.1.1 — ✅ 22 Nov
2. Build xiaozhi identik — ✅ 1 Des
3. **Server sendiri** + plugin info terkini (harga emas, lalu berita) — ⏳ (lihat bagian 5)
4. **OLED custom** (mata/ekspresi, LVGL) — risiko rendah, paling kelihatan di kamera, latihan menavigasi codebase.
5. **Keputusan arsitektur mic** — sebelum box & daya final: tetap 1× INMP441 (2–3 m, tidak bisa disela) vs 2 mic / ES7210 (target 5 m + jalur referensi AEC).
6. **Stereo + EQ + box akustik final.** Stereo = 2× MAX98357A di satu bus I2S (SD_MODE satu Left satu Right) + output 2 channel; hanya berguna untuk musik.
7. **Daya final** — paling belakang (arus baru ketahuan setelah amp & driver final).
8. **Plugin musik** (YouTube via server dulu, Spotify menyusul), lalu **plugin MQTT** smart home sendiri.

Lalu jalur fisik: **protoboard** (wajib, untuk memastikan semua komponen jalan sebelum cetak PCB) → desain & cetak PCB (vendor lokal 2 layer, ±1 minggu) → solder PCB → casing → finishing → rilis open-source v1.0 → rakitan kedua untuk tutorial YouTube.

---

## 7. Keputusan yang sudah diambil

- Firmware base xiaozhi-esp32 (bukan ESPHome/HA); hardware dari nol, firmware dari base open-source; lisensi MIT.
- Server AI self-hosted (xiaozhi-esp32-server) dengan Whisper Groq + Gemini Flash + Edge TTS id-ID.
- Server di **mini PC rumah**, Ubuntu Desktop 26.04 LTS, Docker, dua tahap (lokal dulu, akses luar nanti) — 1–2 Des 2026.
- Boost MT3608 dengan perbaikan modul (resistor tetap); daya 1S2P + BMS 1S + IP2312 + load sharing.
- Bluetooth ke speaker lain ditunda.
- **Tujuan server sendiri: kemandirian & info terkini**, bukan salah tangkap; target minimal setara server resmi + tahu harga emas hari ini (patokan Antam 1 gram) — 3 Des 2026, [ADR 0010](../decisions/0010-tujuan-server-sendiri.md).
- **Nama asisten: Dexter** (1 Des 2026). Wake word tetap "Hi, Jason" sampai ada wake word custom.
- Protoboard tetap jadi tahap sebelum PCB.

## 8. Belum diputuskan

- 1 mic vs 2 mic / ES7210
- 1S2P vs 1S4P; driver final (speaker 4 Ω yang ada vs Dayton DMA45-4 + passive radiator)
- LLM utama final & perlu mode "thinking"?
- Persona Dexter (prompt)
- Wake word custom "Dexter" (kerjaan teknis tersendiri)
- Tahap 2 server: VPS vs Cloudflare Tunnel
- Sumber data harga emas & berita untuk plugin (langkah 8)

## 9. Menunggu / to-do kecil

- Cek INMP441 unit #1.
- Persona: perketat prompt (dikerjakan di langkah 10). Info terkini (harga emas, berita) pindah ke langkah 8 server.
- Kalau ada modul tidak jalan: sketch tes Arduino per modul (I2C scan/OLED, sinus 1 kHz MAX98357, level meter INMP441, animasi WS2812).
- Mini PC #1: pasta thermal + Memtest86+.

## 10. Risiko

| Risiko | Mitigasi |
|---|---|
| YouTube tanpa API resmi, integrasi komunitas sering rusak | Plugin terpisah; alternatif Spotify/radio/file lokal |
| Free tier API berubah | LLM bisa diganti (format OpenAI) |
| Edge TTS endpoint tidak resmi | Ganti TTS berbayar kalau komersial |
| Tanpa AEC hardware | Terima di MVP; upgrade codec/mic array nanti |
| Server resmi xiaozhi.me bukan untuk komersial | Fase 2 server sendiri |
| Jual perangkat nirkabel di Indonesia | Sertifikasi Komdigi sebelum produksi |

---

## 11. Lingkungan & lokasi

- Laptop Windows (Git Bash/MINGW64 + PowerShell). Repo **`D:\VScode\Speaker-AI-Esp32`** (pindah 22 Nov dari path berspasi), GitHub **`RaihanAlfarij/speaker-ai-esp32`** (branch main, MIT).
- Port speaker: **COM5** (CH343).
- Backup firmware: `D:\esp-backup\`.
- Peta repo: `CLAUDE.md` (pintu masuk) · `docs/catatan/` (status terkini: `teknis.md`, `konten.md`) · `docs/PRD.md` (spesifikasi) · `docs/hardware/` (pinout, power, bom) · `docs/build-firmware.md` · `docs/devlog.md` (log harian, terbaru di atas) · `docs/decisions/` (ADR 0001–0010) · `firmware/xiaozhi-esp32` (submodule) · `server/` (config tanpa API key + plugin, masih kosong) · `docs/arsip/` (dokumen lama, jangan dipakai sebagai acuan).

---

## 12. Kronologi singkat

| Tanggal | Kejadian |
|---|---|
| 17 Nov | Komponen lengkap, PRD v0.2, repo dibuat |
| 18–19 Nov | **Fase 1 selesai**: rakit breadboard, flash firmware xiaozhi.me, ngobrol Bahasa Indonesia lewat server resmi. OLED "semut" → ternyata chip SH1106 |
| 22 Nov | Repo pindah ke `D:\VScode\...`; ESP-IDF v6.1.1 via EIM, `hello_world` sukses; percobaan build gagal karena quoting PowerShell |
| 28 Nov | Ide kamera (ESP32-CAM); rencana awal server di Pi |
| 1 Des | **Build firmware sendiri berhasil**, identik dengan versi xiaozhi.me; backup flash dibuat; nama **Dexter** diputuskan; server diputuskan di mini PC rumah |
| 2 Des | Mini PC #1 tumbang (kernel panic) → mini PC #2; Ubuntu 26.04 + SSH via hotspot + Docker selesai. Dijeda di langkah 5 (API key) |
| 3 Des | Briefing: tujuan server dikoreksi (kemandirian & info terkini, bukan salah tangkap); peta server jadi 11 langkah (+ plugin harga emas/berita); konten jadi 1 progress 1 EP (ADR 0009–0010). Malamnya: rekaman "before" + log baseline di server resmi |
