# Catatan Proyek — Hardware, Firmware & Server

**Proyek:** Speaker AI ESP32 (publik: "Asisten Pintar"), nama asisten **Dexter** (wake word masih "Hi, Jason")
**Pemilik:** Raihan — Hardware Engineer
**Status per:** 6 Des 2026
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
[Speaker ESP32-S3]  ⇄ WiFi ⇄  [Mini PC = server sendiri]            →  [Layanan luar]
 mic, wake word,              xiaozhi-esp32-server (Docker)            Groq (Whisper STT)
 amp + speaker, OLED,         STT → LLM → TTS, plugin                  Gemini Flash-Lite (LLM)
 LED ring, touch              harga-emas (Docker, SQLite) ◄── HP       Edge TTS id-ID
                              ├ Galeri24: dibaca server                Galeri24 (harga emas)
                              └ Logam Mulia: dilaporkan HP Artharium   Musik / MQTT / HA (nanti)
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

**Stack (terpasang 4–5 Des):** Whisper `whisper-large-v3-turbo` via **Groq** (`GroqASR`) + **Gemini `gemini-3.5-flash-lite` lewat endpoint kompatibel OpenAI** (`GeminiLLM` di-override `type: openai`) + **Edge TTS** `id-ID-ArdiNeural` (edge-tts ≥ 7.3.1 lewat `server/Dockerfile`). Plugin harga emas: layanan `harga-emas` + `get_gold_price`. Alasan & detail di catatan langkah 5–8.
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
| LAN | `enp2s0`, **`192.168.18.79` tetap** (DHCP reservation di router sejak 5 Des), gateway `192.168.18.1` |
| Router | **Huawei EG8041V5** (ONT dari ISP), admin `http://192.168.18.1` (password di stiker router, tidak dicatat). DHCP pool .2–.254, lease 1 jam. Reservation: LAN → DHCP Static IP Configuration (`ai-server` → `.79`); daftar perangkat: Status → User Device Information |
| Hotspot | SSID `ai-server`, **2.4 GHz** ch 11, **WPA3-Personal**, mini PC = **`10.42.0.1`**, autoconnect + milik sistem (nyala tanpa login, terbukti setelah reboot) |
| SSH | `ssh ai-server@10.42.0.1` dari PowerShell laptop (cadangan: `ssh ai-server@192.168.18.79` via LAN) |
| Suspend | dimatikan total: `systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target` |
| Docker | Docker Engine via `get.docker.com`, user di grup `docker`, `hello-world` lolos |
| Container (5 Des) | `xiaozhi-esp32-server` (8000 WebSocket, 8003 OTA) + `harga-emas` (8090), folder `~/xiaozhi-server/`, `restart: always` |
| Dari HP di WiFi rumah | `http://192.168.18.79:8090` bisa (tidak ada AP isolation); dari data seluler tidak (Tahap 2) |

Laptop & mini PC sama-sama pakai kabel LAN (DHCP) untuk internet; SSH lewat hotspot mini PC.

### Progres langkah server (peta 11 langkah, diperbarui 3 Des)

| # | Langkah | Status |
|---|---|---|
| 1 | Flashdisk installer Ubuntu (Rufus) | ✅ |
| 2 | Install Ubuntu (mini PC #1 gagal → mini PC #2) | ✅ |
| 3 | Siapkan server: `apt update` + `openssh-server`, `apt upgrade` (354 update, dijalankan di terminal mini PC langsung), hotspot autoconnect + band `bg`, mask suspend, `connection.permissions ""`, tes reboot | ✅ |
| 4 | Docker: `apt install curl` → `get-docker.sh` → `usermod -aG docker` → login ulang → `hello-world` | ✅ |
| 5 | Ambil API key Groq (`console.groq.com`) + Google AI Studio (`aistudio.google.com`) | ✅ 4 Des |
| 6 | Jalankan xiaozhi-esp32-server: `~/xiaozhi-server`, `docker-compose.yml`, `data/.config.yaml` (GroqASR + GeminiLLM + EdgeTTS id-ID + persona), `docker compose up -d`, `docker logs -f` | ✅ 4–5 Des (v0.9.7) |
| 7 | Tes server tanpa speaker: buka alamat OTA di browser + halaman tes repo pakai mic laptop | ✅ 5 Des (payoff EP 08 terekam) |
| 8 | **Plugin info terkini** (baru 3 Des): harga emas Antam 1 gram hari ini dulu (patokan), lalu berita. Tes lewat halaman tes; angka harus sama dengan situs resmi Logam Mulia hari itu. Kode plugin di `server/plugins/` | ⏳ **di sini.** Sisi server selesai & plugin terbukti lewat halaman tes 5 Des (`harga-emas` v0.2.0 + `get_gold_price`). Harga resmi **terbukti 6 Des lewat Gemini Live + Google Search** (catatan 8b); laporan HP Artharium ([ADR 0011](../decisions/0011-sumber-harga-emas-hp-lapor.md)) **ditunda** |
| 9 | Arahkan speaker ke server sendiri: **ingatkan jalan pulang dulu**, ganti alamat OTA firmware, build, `idf.py -p COM5 flash monitor`. Speaker disambung ke hotspot `ai-server`. **Rekaman "before" (konten) diambil sebelum langkah ini** | ⬜ |
| 10 | Uji & tuning: bandingkan dengan rekaman before — akurasi `>>` & jeda jawab **tidak lebih buruk** dari server resmi; tanya harga emas lewat speaker; persona (tutup sesi saat "tutup mic", jangan ikut premis salah) | ⬜ |
| 11 | Catat `docs/devlog.md` + perbarui catatan | ⬜ |

### Catatan teknis langkah 5–9 (diperbarui 5 Des)

**Langkah 5 — API key (4 Des)**
- Key Groq + Google AI Studio hanya di `~/xiaozhi-server/data/.config.yaml` di mini PC. Key Google ada di project AI Studio **`speaker-ai-server`** (dikoreksi Raihan 5 Des; sebelumnya tercatat salah sebagai `brankas-mini-lm`); kuota free tier dihitung **per project** (kalau Artharium nanti memakai Gemini di project yang sama, kuotanya berbagi). Tier gratis Gemini: isi percakapan boleh dipakai Google untuk meningkatkan produk.
- Rate limit free tier (`aistudio.google.com/rate-limit`, dibaca 5 Des): `gemini-3.8-flash` (Flash terbaru) 5 RPM / **20 RPD**; 3.6 Flash, 3 Flash, Gemini 4 Hydrogen juga 20 RPD; **`gemini-3.5-flash-lite` 15 RPM / 500 RPD ← dipakai**; Gemma 4 14,4 rb RPD tapi cuma 16 rb TPM; `gemini-2.0-flash` (default repo) **0/0 = mati**; model Pro tidak gratis. Groq Whisper gratis 20 RPM / 2.000 RPD.

**Langkah 6 — server jalan (4–5 Des)**
- xiaozhi-esp32-server **v0.9.7**, mode server-only. Image dikunci `ghcr.io/xinnan-tech/xiaozhi-esp32-server:server_0.9.7` (3,46 GB; aslinya lewat mirror `ghcr.nju.edu.cn` dan tag `server_latest`).
- File di repo → `~/xiaozhi-server/` di mini PC (lewat `scp`): `server/docker-compose.yml`, `server/Dockerfile`, `server/.dockerignore`, `server/plugins/`, `server/harga-emas/`. Config contoh tanpa key `server/config/config.example.yaml` → di mini PC `data/.config.yaml` (key diisi lewat `nano`; perubahan berikutnya lewat `sed` yang tidak menyentuh key; cek key tanpa menampilkannya: `grep api_key … | awk '{print length($2)}'`).
- `.config.yaml` digabung **per kunci** ke `config.yaml` bawaan image (list diganti utuh). Model SenseVoice lokal **tidak diperlukan** (ASR lewat Groq) → mount `model.pt` dibuang.
- Override penting: `server.timezone_offset: +7`; `server.websocket: ws://10.42.0.1:8000/xiaozhi/v1/`; **`TTS.EdgeTTS.language: Bahasa Indonesia`** (bahasa jawaban LLM diambil dari kunci ini, bawaan "中文"); `voice: id-ID-ArdiNeural`; persona tanpa nama (nama Dexter baru EP 10; ditanya nama → "masih rahasia"); `Intent.function_call.functions: [play_music, get_gold_price]` (bawaan weather & news bersumber China, web_search butuh key metaso → dibuang); `system_error_response` Bahasa Indonesia (bawaan "主人，小智现在有点忙…").
- **LLM lewat endpoint kompatibel OpenAI**: `GeminiLLM` di-override `type: openai` + `base_url: https://generativelanguage.googleapis.com/v1beta/openai/`. `type: gemini` bawaan (SDK `google-generativeai` 0.8.5) error *"Unknown field for Schema: minimum"* begitu ada tool berbatas angka (MCP volume 0–100 dari halaman tes; speaker asli juga mengirimnya).
- **Edge TTS 403**: Microsoft mewajibkan token Sec-MS-GEC v2 sejak Okt 2026, image memaku `edge_tts==7.2.8` → `server/Dockerfile` (base 0.9.7 + edge-tts ≥ 7.3.1, terpasang **7.4.2**). Selalu jalankan `docker compose up -d --build`.
- Kendala nyata saat pull: DNS `server misbehaving` (kabel LAN mini PC belum dicolok) dan `connection timed out` lewat IPv6 (lolos di percobaan ulang).
- Log server berbahasa Mandarin; alamat `172.18.0.2` di log = alamat internal Docker (alamat asli `10.42.0.1`). Jam log = UTC (`TZ=UTC` dibiarkan supaya `timezone_offset` tidak dobel). Log diam = server menunggu koneksi.
- Masih bawaan Mandarin: sapaan saat konek (`请您说出指令吧`, `在的呢，请随时吩咐我` — gagal diucapkan suara id-ID → diam) dan **balasan wake word dari cache** (`播放唤醒词回复: 我在这里哦！`, dipicu wake word bawaan halaman tes "嘿，你好呀"; audionya diputar dari cache). Bereskan (`wakeup_words`, `enable_wakeup_words_response_cache`, teks sapaan) sebelum langkah 9. Peringatan `data/.mcp_server_settings.json` tidak ada = aman (MCP server tidak dipakai).

**Langkah 7 — tes lewat laptop (5 Des)**
- OTA `http://10.42.0.1:8003/xiaozhi/ota/` → *"OTA接口运行正常，向设备发送的websocket地址是：ws://10.42.0.1:8000/xiaozhi/v1/"* ✓.
- Halaman tes lama sudah diganti modul **`main/digital-human`** (dari ZIP repo, ditaruh di `D:\xiaozhi-test\digital-human`), disajikan `python -m http.server 8006` → `http://127.0.0.1:8006/index.html` (mic hanya diizinkan di localhost). Kolom OTA di ⚙ → tombol 拨号. Halaman otomatis menyalakan kamera + mic mode auto; avatar bawaan anime perempuan; UI Mandarin (diterjemahkan Chrome: 拨号 = "putar", 设置 = "mendirikan").
- Rantai lengkap jalan: *"Halo, kamu bisa denger aku nggak?"* → *"Bisa banget, aku denger kok. Ada yang bisa kubantu, Raihan?"*; pertanyaan emas → *"…aku belum punya akses ke data harga emas hari ini…"* (sebelum plugin).
- **Jeda jawab ±8–12 dtk** (server resmi ±0,65 dtk) + jeda antarkalimat 4–6 dtk → PR utama langkah 10. Petunjuk dari tes 8e: LLM memutuskan memanggil tool dalam **±1 dtk**, tapi suara pertama baru keluar **±10 dtk** sesudahnya → hambatan utama kemungkinan **Edge TTS**, bukan Gemini (dicek di langkah 10: ukur TTS sendiri, bandingkan suara lain/TTS lain).
- STT: "Halo, kamu…" sempat didengar **"Halo, komentar."** dan dipecah VAD jadi dua ucapan.

**Langkah 8 — harga emas (5 Des; sisi server selesai)** → [ADR 0011](../decisions/0011-sumber-harga-emas-hp-lapor.md)
- `logammulia.com` menolak server (**Akamai 403 Access Denied**: alamat lama maupun `/harga-emas`, `curl` maupun Chromium headless ber-UA jujur). Antam tidak punya API developer. Tidak ditembus. → **HP (Artharium) melapor, server jadi pusat data**, database di mini PC.
- Galeri24 terbaca server (0,5 dtk) dan jadi cadangan berlabel. 5 Des: Antam 1 g di Galeri24 **Rp2.579.000** vs harga dasar Logam Mulia **Rp2.540.000** (07.18 WIB) → tidak bisa jadi patokan.
- Layanan **`harga-emas` v0.2.0** (`server/harga-emas/`, README di sana): Python + Playwright/Chromium, SQLite `~/xiaozhi-server/harga-emas-data/harga.db`, port **8090**. `GET /` halaman · `/harga?merek=&gram=` · `/harga/semua` · `/status` · `/ambil` · **`POST /lapor`** (token `LAPOR_TOKEN` di `~/xiaozhi-server/harga-emas.env`, chmod 600, tidak pernah ke repo/chat). Jadwal Galeri24: 06–10 WIB tiap 10 mnt sampai dapat harga hari ini, 10–18 berkala. Situs yang menolak tidak dicoba ulang otomatis 12 jam. 17 tes tanpa jaringan (`python3 -m unittest tes.tes_dasar`).
- Plugin **`server/plugins/get_gold_price.py`** (di-mount ke `plugins_func/functions/`): memanggil `http://harga-emas:8090/harga`, mengirim kalimat siap ucap lewat `Action.RESPONSE` (tanpa LLM kedua; angka tidak bisa dikarang; dibaca "dua juta lima ratus…").
- Perbaikan atas Artharium: berat "1,000 gr" terbaca 1000 g (bukan 1 g); baris tabel dicocokkan dengan spasi apa pun (tab/baris baru).
- **Tes 8e ✅ (5 Des 17.16 WIB, halaman tes, laptop di-mute):** "Harga emas Antam satu gram hari ini berapa?" → Gemini memanggil `get_gold_price {'gram': 1, 'merek': 'antam'}` dalam ±1 dtk → jawaban cadangan: *"Harga resmi Antam hari ini belum masuk, jadi ini harga Antam di Galeri24. Emas Antam satu gram hari ini dua juta lima ratus tujuh puluh sembilan ribu rupiah. Buyback-nya…"*. Tool call Gemini 3.x lewat endpoint OpenAI aman (jalur `Action.RESPONSE`, tanpa LLM kedua).
- Menunggu: Artharium `POST /lapor` (brief `docs/sessions/Brief Artharium - lapor harga ke server Speaker AI.md`).

**Langkah 8b — uji Gemini Live (6 Des; arah baru)**
- Pemicu: komentar penonton EP 08 — Silent Project (Gemini + `google_search` "1 baris"; Gemini Live langsung di ESP32) dan itsobliv.ian (SearXNG lokal). Raihan ingin **kemandirian server**, jadi laporan HP Artharium **ditunda**.
- Riset 6 Des: `gemini-2.5-flash` dimatikan 1 Des (dialihkan ke 3.8 Flash / 3.5 Flash-Lite). Halaman rate limit project `speaker-ai-server`: **Search grounding** Gemini 3 ke atas = 0, Gemini 2 / 2.5 / Default = **1.500/hari**; Map grounding semua 0; **Live API** (3.8 Live, 4 Live, 3 Flash Live, 2.5 Flash Native Audio Dialog) RPM & RPD **tanpa batas**, TPM 65K (2.5: 1M); 2.5 Flash Lite teks cuma 20 RPD. Search di 3.x/4 Live berbayar: 5.000/bulan gratis setelah billing, lalu $14/1.000.
- Tes terpisah `server/tes-live/` (Docker sekali pakai `python:3.12-slim-bookworm`, key dibaca dari `data/.config.yaml` read-only, tidak dicetak): `cek_live.py`, `tes_live.py`, `tes_suara.py`.
- **google-genai 3.x bawaannya API v1 → Live (WebSocket) HTTP 404.** Wajib `http_options={"api_version": "v1beta"}` (v1alpha juga jalan). Setelah itu 2.5 native audio dan 3.8 Live sama-sama tersambung.
- Hasil `gemini-2.5-flash-native-audio-preview-12-2025` + `google_search` (pertanyaan dikirim sebagai teks): "Halo…" → suara pertama **1,9 dtk**, tidak mencari; "Harga emas Antam satu gram hari ini berapa?" → suara pertama **2,6 dtk**, Google "harga emas Antam 1 gram hari ini", jawab ***Rp2.540.000* dari logammulia.com** = situs Logam Mulia (diperbarui Minggu 6 Des 07.22 WIB). Rantai lama ±8–12 dtk. Catatan: perubahan harga 6 Des Rp0, jadi belum bukti Google membaca update pagi; uji ulang di hari harga berubah. Model ini dijadwalkan berhenti 31 Mar 2027.
- Suara: bawaan model ternyata cewek; dites Charon, Orus, Puck, Achird → **Achird** (cowok, ramah) dipilih Raihan.
- Berikutnya: sambungkan Live ke speaker **tanpa mengubah firmware** = relay berprotokol xiaozhi di mini PC (cek *Xiaozhi Universal Relay* Node.js atau tulis sendiri); plugin emas & SearXNG jadi function Live. Langkah 9 (speaker pindah server) baru setelah itu — ingat jalan pulang.

**Langkah 9 (belum)**
- Jalan pulang: `D:\esp-backup\xiaozhime-v2.6.0-hijason.bin` → `write-flash 0x0 <file>`.
- **WPA3:** kalau speaker gagal konek ke hotspot, turunkan hotspot ke WPA2.

**Lain-lain**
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
- `docker-compose.yml` ≈ `sdkconfig` + partition table untuk container. Port mapping `8000:8000` ≈ GPIO matrix. Volume `./data` ≈ partisi NVS (image diganti, config tetap). Tag image `server_0.9.7` ≈ mengunci ESP-IDF v6.1.1. Dockerfile turunan ≈ patch di atas release. Layanan `harga-emas` terpisah ≈ co-processor.
- `docker logs -f` = serial monitor container; Ctrl+C hanya menutup monitor. `-d` = jalan di belakang; `restart: always` = nyala sendiri setelah reboot.
- **DNS** ≈ tabel mapping tag Modbus → alamat register. `server misbehaving` = DNS yang ditanya membalas error → cek dulu `ping -c 3 1.1.1.1` (internet) lalu `resolvectl query <nama>` (DNS). Kasus 5 Des: kabel LAN lupa dicolok.
- **IPv6** rumahan sering tidak stabil: download besar putus `connection timed out` ke alamat bertitik dua.
- Library sistem hilang di image "slim" (`libatomic.so.1`) ≈ komponen belum ditambahkan ke `CMakeLists` (gagal saat link).
- **403** = host & port menjawab, tapi akses ditolak (≈ register write-protected). Penjaga bot (Akamai/Cloudflare) memang menolak program otomatis — jangan ditembus.
- Situs yang angkanya diisi JavaScript: baca HTML langsung = dapat "cangkang" (≈ baca ADC sebelum konversi selesai).
- Android 9+ memblokir HTTP polos (cleartext) secara bawaan.
- Model AI lewat API = **model mentah**: tahu sampai batas data latihnya. Info hari ini butuh Google Search (grounding) atau plugin sendiri.
- google-genai 3.x bawaannya API **v1**; Live (WebSocket) cuma dilayani di v1beta / v1alpha → **HTTP 404** kalau versi tidak diset.
- **DHCP reservation** ≈ mengunci slave ID Modbus ke nomor seri perangkat: router selalu memberi IP yang sama ke MAC tertentu. Pilih IP yang sedang dipakai → tidak ada yang putus.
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
- LLM sementara **`gemini-3.5-flash-lite` lewat endpoint kompatibel OpenAI** (5 Des; final di langkah 10).
- **IP mini PC dikunci `192.168.18.79`** lewat DHCP reservation di router (sempat mau dilewati, akhirnya dipasang) — 5 Des 2026.
- **Harga emas: HP melapor, server rumah jadi pusat data, database di mini PC**; Galeri24 cadangan berlabel; situs yang menolak tidak ditembus — 5 Des 2026, [ADR 0011](../decisions/0011-sumber-harga-emas-hp-lapor.md).
- **Arah otak baru (uji coba): Gemini Live** — satu model yang langsung dengar & ngomong + Google Search, menggantikan rantai Groq → Gemini → Edge TTS; suara **Achird**; laporan HP Artharium ditunda (Raihan ingin kemandirian server) — 6 Des 2026. Final setelah tersambung ke speaker.

## 8. Belum diputuskan

- 1 mic vs 2 mic / ES7210
- 1S2P vs 1S4P; driver final (speaker 4 Ω yang ada vs Dayton DMA45-4 + passive radiator)
- LLM final: `gemini-3.5-flash-lite` (500 RPD) vs `gemini-3.8-flash` (20 RPD); mode "thinking". Jeda 8–12 dtk kemungkinan di TTS (tes 8e) — TTS tetap Edge atau ganti
- Persona Dexter (prompt)
- Wake word custom "Dexter" (kerjaan teknis tersendiri)
- Tahap 2 server: VPS vs Cloudflare Tunnel
- Sumber berita untuk plugin (harga emas sudah: ADR 0011)
- **Google Search grounding** (Gemini mencari sendiri untuk pertanyaan acak: berita, skor, film) — **ditunda, plugin dulu karena gratis** (Raihan, 5 Des). Dicek 5 Des: tidak bisa lewat endpoint kompatibel OpenAI yang dipakai sekarang (perlu jalur Gemini asli = tulis provider sendiri); free tier Gemini 3 kemungkinan 0, tier berbayar 5.000 prompt/bulan gratis lalu $14/1.000 pencarian. Harga emas tetap lewat plugin (sumber pasti, angka tidak diubah model, ada riwayat). **Update 6 Des:** lewat Gemini Live 2.5 native audio, search gratis 1.500/hari terbukti jalan (8b).
- Model Live final: 2.5 native audio (search gratis, berhenti 31 Mar 2027) vs 3.8 / 4 Live (search berbayar setelah billing) · relay: Xiaozhi Universal Relay vs tulis sendiri · SearXNG lokal sebagai cadangan search
- "Colek" HP tiap pagi lewat FCM (Artharium sudah pakai FCM via Supabase) — opsional

## 9. Menunggu / to-do kecil

- Cek INMP441 unit #1.
- Persona: perketat prompt (dikerjakan di langkah 10). Info terkini (harga emas, berita) pindah ke langkah 8 server.
- Kalau ada modul tidak jalan: sketch tes Arduino per modul (I2C scan/OLED, sinus 1 kHz MAX98357, level meter INMP441, animasi WS2812).
- Mini PC #1: pasta thermal + Memtest86+.
- ~~Artharium: `POST /lapor` + baca `/harga/semua`~~ — **ditunda 6 Des** (arah Gemini Live; brief tetap di `docs/sessions/`).
- **Relay Gemini Live ↔ protokol xiaozhi** di mini PC (langkah berikut setelah 8b).
- Sapaan & wake word bawaan server masih Mandarin (lihat langkah 6) — bereskan sebelum langkah 9.
- `12 updates` di mini PC: jalankan `apt upgrade` di terminal mini PC langsung, bukan lewat SSH hotspot.

## 10. Risiko

| Risiko | Mitigasi |
|---|---|
| YouTube tanpa API resmi, integrasi komunitas sering rusak | Plugin terpisah; alternatif Spotify/radio/file lokal |
| Free tier API berubah | LLM bisa diganti (format OpenAI) |
| Edge TTS endpoint tidak resmi (Okt 2026 token diganti → 403) | `server/Dockerfile` memasang edge-tts terbaru, rebuild; ganti TTS berbayar kalau komersial |
| Free tier Gemini ketat (20 RPD Flash, 500 RPD Flash-Lite) | Flash-Lite; LLM bisa diganti (format OpenAI) |
| Situs harga emas menolak bot / ganti struktur | Tidak ditembus; HP sebagai pembaca resmi; cadangan Galeri24; pengurai dites ulang |
| IP LAN mini PC berubah (router di-reset pabrik / ganti router) | DHCP reservation (5 Des). Kalau hilang: pasang lagi, atau cek IP lewat SSH hotspot `10.42.0.1` → `hostname -I` lalu ganti alamat di pengaturan Artharium. Sebelum rekam payoff EP 09, buka `http://192.168.18.79:8090` dari HP dulu |
| Tanpa AEC hardware | Terima di MVP; upgrade codec/mic array nanti |
| Model Live 2.5 native audio berhenti 31 Mar 2027 / free tier berubah (2.5 Flash sudah dimatikan 1 Des) | Pindah ke 3.8 / 4 Live (search berbayar) atau SearXNG lokal; script tes di `server/tes-live/` |
| Server resmi xiaozhi.me bukan untuk komersial | Fase 2 server sendiri |
| Jual perangkat nirkabel di Indonesia | Sertifikasi Komdigi sebelum produksi |

---

## 11. Lingkungan & lokasi

- Laptop Windows (Git Bash/MINGW64 + PowerShell). Repo **`D:\VScode\Speaker-AI-Esp32`** (pindah 22 Nov dari path berspasi), GitHub **`RaihanAlfarij/speaker-ai-esp32`** (branch main, MIT).
- Port speaker: **COM5** (CH343).
- Server: mini PC `~/xiaozhi-server/` (salinan dari repo `server/`, ditambah `data/.config.yaml`, `harga-emas.env`, `harga-emas-data/` yang tidak ada di repo). Halaman tes: `D:\xiaozhi-test\digital-human`.
- Backup firmware: `D:\esp-backup\`.
- Peta repo: `CLAUDE.md` (pintu masuk) · `docs/catatan/` (status terkini: `teknis.md`, `konten.md`) · `docs/PRD.md` (spesifikasi) · `docs/hardware/` (pinout, power, bom) · `docs/build-firmware.md` · `docs/devlog.md` (log harian, terbaru di atas) · `docs/decisions/` (ADR 0001–0011) · `docs/sessions/` (brief lintas proyek: plugin harga emas ⇄ Artharium) · `firmware/xiaozhi-esp32` (submodule) · `server/` (compose, Dockerfile, config contoh tanpa key, plugin `get_gold_price`, layanan `harga-emas`, tes Gemini Live `tes-live/`) · `docs/arsip/` (dokumen lama, jangan dipakai sebagai acuan).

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
| 4–5 Des | **Server sendiri jalan**: API key, xiaozhi-esp32-server v0.9.7 di Docker (fix Edge TTS 403 + LLM via endpoint OpenAI), tes laptop berhasil (payoff EP 08). Langkah 8: Logam Mulia menolak server (Akamai 403) → layanan `harga-emas` + plugin, harga resmi lewat laporan HP Artharium (ADR 0011). Malamnya: DHCP reservation mini PC di router |
| 6 Des | EP 08 tayang (IG + TikTok). Saran penonton → tes **Gemini Live**: suara pertama 1,9–2,6 dtk (dulu ±10), Google Search gratis jalan, Rp2.540.000 = situs Logam Mulia; suara Achird; laporan HP Artharium ditunda |
