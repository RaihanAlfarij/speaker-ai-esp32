# Catatan Proyek — Hardware, Firmware & Server

**Proyek:** Speaker AI ESP32 (publik: "Asisten Pintar"), nama asisten **Dexter** (wake word **"Hi Dexter"** sejak 15 Des, di rilis publik sejak v0.2.0)
**Pemilik:** Raihan — Hardware Engineer
**Status per:** 27 Des 2026 (dicocokkan dengan isi repo & kode firmware; mini PC tidak dicek ulang); saklar daya, tombol POWER, dan baterai per 28 Des malam; relay r7 di mini PC per 28 Des tengah malam; firmware rilis v0.2.0 per 29 Des; modul AC di PCB bolong, dikontrol Dexter lewat suara, per 30 Des siang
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
| F3 | Kontrol IoT | P2 | Modul AC workshop: perangkat **MCP** lewat relay (28 Des). Rencana lama: modul sendiri via **MQTT**, Home Assistant via MCP (opsional) |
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
Sejak 6 Des malam speaker dilayani **relay Gemini Live** (`server/relay/`, port 3000): satu model langsung dengar & ngomong + Google Search, menggantikan rantai STT → LLM → TTS. Server xiaozhi lama tetap jalan di sampingnya (catatan 8c & langkah 9). Sejak 15 Des malam **musik Spotify**: Soloist (klien resmi, layanan user di mini PC) → speaker bayangan PipeWire `dexter_music` → relay (`parec` → penguat + limiter → Opus 24 kHz) → speaker, lewat tool `putar_lagu` / `kontrol_musik`. Sejak 16 Des OLED menampilkan **layar musik** selama lagu jalan (bagian 6, *Spotify*). Sejak 22 Des (relay r6) penyanyi/durasi lagu dilengkapi dari Spotify Web API dan lirik dari **LRCLIB** tampil di OLED (mode lirik, `RELAY_LIRIK=on`, bagian 6 *Bagian 7*). Modul IoT menyambung ke relay lewat jalur `/mcp`; sejak 28 Des (relay r7) perintah ke perangkat yang gagal dilaporkan gagal (bagian 6, *Modul IoT*).

---

## 3. Hardware

### Komponen (semua sudah ada sejak 17 Nov 2026)
ESP32-S3-N16R8 devkit · INMP441 (mic I2S) · MAX98357A (amp I2S 3,2 W/4 Ω) · speaker 4 Ω 5–10 W · OLED 1,3" **SH1106** 128×64 I2C · ring WS2812B 16 LED · touch TTP223 ×2 · IP2312 (charger) · MT3608 (boost) · BMS 1S. Baterai 18650 & pasif: cek `docs/hardware/bom.md`. **Yang terpasang sekarang (21 Des):** 2× MAX98357A, 2 driver & tombol dari speaker BT Tunebox yang rusak, modul UPS LX-2BUPS + baterai 18650, IP2312 cuma jadi colokan USB-C. Tidak dipakai: TTP223, MT3608, BMS; ring LED belum dipasang.

### Pinout (ikut board `bread-compact-wifi` xiaozhi)

Diagram wiring: `hardware/schematics/wiring.svg` (22 Des: PCB bolong + boks Tunebox, 2× MAX98357A, tombol Tunebox, modul UPS; tanpa ring LED). Tabel lengkap: `docs/hardware/pinout.md`.

| Fungsi | GPIO |
|---|---|
| Mic INMP441 WS / SCK / SD | 4 / 5 / 6 |
| Amp MAX98357 DIN / BCLK / LRC | 7 / 15 / 16 |
| OLED SDA / SCL | 41 / 42 |
| Tombol Tunebox V− / V+ — push button ke GND, **aktif LOW** | 47 / 40 (sejak 21 Des; 9–21 Des touch TTP223, aktif HIGH) |
| Tombol BOOT + Play/Pause Tunebox, paralel (mic: klik = mulai/akhiri obrolan) | 0 |
| WS2812 data | 21 (modifikasi) |
| Lampu demo IoT (R 470 Ω → LED → GND) | 18 |
| Tombol POW / tahan saklar daya (28 Des) | 39 / 8 |
| Baca baterai / charger, ADC1 (28 Des) | 9 / 10 |

### Daya (rencana lama, diganti 20 Des)
~~1S2P 18650 → BMS 1S → IP2312 (RICHG 68k, charge ~2 A) → load sharing (Schottky + P-MOSFET) → MT3608 boost 5,0–5,1 V (resistor tetap 75k/10k, induktor Isat ≥ 3 A, kapasitor bulk) → amp + devkit.~~ **Diganti 20 Des:** satu modul UPS 5 V (LX-2BUPS) yang sudah berisi charger, proteksi baterai, pengalih daya, dan step-up — lihat *Fase 3* di bawah. Rencana lama: `docs/hardware/power.md`.

### Akustik (rencana)
Mono, 1 driver 4 Ω + passive radiator, box tertutup rapat; ukuran dari parameter T/S driver final (contoh DMA45-4 → ~150 mL, Qtc ≈ 0,707).

### Kondisi rakitan breadboard (sampai 21 Des)
> Sejak 21 Des Dexter di **PCB bolong + boks Tunebox** — lihat *Fase 3* di bawah.
- Mic: **INMP441 unit #2**. Unit #1 tidak menangkap suara — belum dicek.
- Daya sementara: 5V dari port USB-C modul IP2312 (kabel di pad IN+/IN−) ke pin 5V devkit + VIN amp, GND bersama. Port COM devkit tetap ke laptop untuk log.
- Pin 5V devkit tidak dialiri dari USB. Kalau ada pad IN-OUT, **jangan dijembatani** selama suplai 5V eksternal dipakai bersamaan dengan USB laptop.
- **Speaker (16 Des malam):** 2 driver dari speaker Bluetooth IT Tunebox yang rusak (4 Ω 10 W) **diparalel ke 1 MAX98357A** = beban **2 Ω** (di bawah spek ampli 4–8 Ω), GAIN ke GND lewat 1 kΩ (praktis sama dengan langsung ke GND). Driver tanpa boks. Lebih kenceng dari speaker lama ("sementara gini dulu"). Tombol bawaan Tunebox mau dimanfaatkan.
- **17 Des malam:** elko 470 µF 50 V di input (VIN) ampli → lumayan bantu.
- **18 Des 00.32:** 2 driver Tunebox **sudah di dalam boks aslinya** (boks speaker Bluetooth IT Tunebox). Masih paralel ke 1 MAX98357A (2 Ω). Daya sekarang lewat **2 kabel USB-C** (info Raihan 18 Des); kalau cuma lewat IP2312, Dexter restart sendiri dan suaranya "gregek". Otak (ESP32 + OLED + ampli) masih di breadboard → EP 13.
- **Analisis suara EP 12 (18 Des, dari rekaman HP, indikatif — rincian `content/episodes/ep-12-analisis-suara.md`):**
  - Ganti speaker berhasil: di 160–250 Hz Dexter **18–24 dB lebih kuat** dari speaker lama.
  - Dibanding Google Nest Mini: **dengung 250–315 Hz +12…+13 dB** (suara "kotak", nutupin vokal), vokal (dibanding nada rendah) 5–7 dB lebih lemah, **bass di bawah 160 Hz 14–19 dB di bawah Nest** (100 Hz −19), presence −3,3, treble −8,8.
  - **Suara hilang total:** B01 66,1–73,0 (6,9 dtk, balik setelah jumper dipegang; 19 dtk setelah volume naik ±6–8 dB lewat touch) dan C01 94,6–96,0 (balik sendiri). B02 main 75 dtk di volume mirip tanpa putus → tersangka **kontak jumper + suplai**, penyebab belum dites.
  - **Macet sesaat 0,1–0,2 dtk** (B01, B02) juga ada di klip speaker lama EP 11 → bukan salah driver; dugaan paket audio relay telat lewat WiFi/buffer.
  - **Kresek:** tik 5–11 kHz datang-pergi (C01 ±410/menit di intro Honeybee, B01/B02 3–7) dan tidak ikut kenceng-pelannya lagu → lebih cocok kontak breadboard/jumper I2S daripada driver kelebihan beban. Desis: tidak ada.
  - **Tes yang disarankan (gratis, satu-satu, belum dikerjakan):** (1) cabut satu driver → bass tambah kuat = polaritas kedua driver terbalik (tukar kabel salah satu); sekalian tes beban 4 Ω (kalau suara hilang ikut berhenti → daya); (2) goyang jumper I2S/daya saat lagu main.
- **Keluhan 17 Des malam:** kadang suara hilang tiba-tiba / speaker mati di volume penuh, kresek tipis, kadang glitch "kayak radio". Dibanding Google Nest Mini milik Raihan masih kalah (Nest lebih mulus, ada kedalaman suara). Dugaan & cara cek (belum dites):
  - **Daya / beban 2 Ω.** Suara putus tapi muka OLED tetap = proteksi arus ampli. OLED balik ke layar boot = 5V drop → *brownout* ESP32 (serial monitor: `Brownout detector was triggered`; log relay: sambungan putus lalu `[OTA] POST`). Tes tanpa beli apa-apa: lepas satu driver (4 Ω) lalu volume penuh. Elko yang membantu = tanda suplai memang drop.
  - **Glitch kayak radio.** Muncul juga di volume pelan → digital/jaringan (paket audio relay telat lewat WiFi, jumper I2S panjang). Cuma saat keras → daya.
  - **Kresek tipis.** Kontak breadboard & jumper panjang (ide Raihan: solder ke PCB bolong) dan/atau suplai.
  - **Nest Mini.** Boks tertutup + DSP yang disetel untuk drivernya. Driver Dexter masih telanjang → PR badan (EP 13).
  - **Solusi proper:** satu driver satu ampli = 2× MAX98357A di bus I2S yang sama, dua-duanya mono (bawaan modul biasanya L+R/2). Output ampli *bridged* (BTL): minus speaker jangan ke GND dan jangan dibagi antar ampli. **Tentukan sebelum solder ke PCB bolong**, supaya beban 2 Ω tidak ikut disolder permanen. Sementara: volume musik −3 dB di tab Suara (= setengah daya).

### Fase 3 — PCB bolong + boks Tunebox (18–21 Des)
**Status 21 Des:** Dexter dipindah dari breadboard ke **PCB bolong** dan dirakit di **boks Tunebox** (Raihan). **Dikonfirmasi Raihan 22 Des:** 2× MAX98357A terpasang (1 driver 1 ampli) · mic di **lubang mic bawaan** Tunebox (searah driver), bukan lubang bekas jack · tombol Tunebox normal semua · jalan dari baterai tanpa charger aman, tidak drop · setelan tab Suara sudah dicoba (dibahas sesi 22 Des). Detail lain belum dicatat satu per satu → cek waktu bongkar untuk rekaman EP 14.

- **Boks Tunebox:** driver di dalam boks aslinya sejak 18 Des ("full cover"). Passive radiator di atas, menghadap depan. **Ruang PCB terpisah** di bawah ruang speaker. **OLED di ruang sendiri** di balik jendela bulat depan, semi permanen, disambung ke PCB lewat kabel konektor (Raihan, 23 Des). Ada lubang bekas jack audio dan lubang mic bawaan (kecil, sehadap driver).
- **Daya — modul UPS LX-2BUPS** ("UPS 升压电源 (3A)", Atomation, varian 5 V, datang ±20 Des): charger 1 sel, proteksi baterai, dioda Schottky SS56 sebagai pengalih daya, step-up 5 V (induktor 2R2). Terminal **5V+/5V− = input** (paralel USB-C); **UPS+/UPS− = output**. Ukur Raihan: tanpa baterai + USB → 5V+ 5,00 V, UPS+ 4,939 V; baterai terpasang → sama; USB dicabut → 5V+ 0 V, UPS+ tetap 4,939 V.
  - **Dexter disuplai dari UPS+/UPS−.** Dioda OR / P-MOSFET **tidak perlu** (SS56 di board sudah jadi OR; turun ±60 mV kemungkinan dari situ). Dioda tambahan = turun lagi ±0,3–0,5 V saat beban.
  - Tulisan di board: daya besar **wajib 2 baterai paralel**; adaptor input harus lebih kuat dari pemakaian (≥ 5 V 2 A, bukan port USB laptop); anget saat daya besar = normal.
  - **Baterai:** Raihan punya 4 sel 18650, 2 merek × 2. Pakai **satu pasang satu merek** (1S2P); jangan campur merek dalam satu paralel; samakan tegangan (selisih ≤ 0,1 V) sebelum dipasang; pilih pasangan yang paling sedikit ngedrop di volume penuh (18650 asli maks ±3.500 mAh, berat ±45–48 g). 1 sel bisa jalan tapi ngedrop di bass keras; 4 sel bisa (kembar, cas jadi lama) — putuskan setelah ukur pemakaian: jam ≈ (total mAh × 3,7 × 0,85) ÷ daya rata-rata (mW).
  - **IP2312 = colokan USB-C saja** di dinding boks: pad IN+/IN− → 5V+/5V− modul UPS (bukan pad BAT); kabel lama IP2312 → 5V devkit/VIN ampli **dilepas**; jangan colok dua USB-C sekaligus; kabel pendek ≥ 22 AWG; cek polaritas sebelum sambung.
  - **Saklar daya (28 Des, terpasang):** modulnya tanpa saklar, jadi jalur UPS+ → Dexter diputus P-MOSFET. Tombol POW menyalakan, firmware menahan lewat GPIO 8. Sementara **IRF4905** (gate lewat 1k); nanti AO3401A (gate 10k). Rangkaian lengkap: `docs/hardware/power.md`.
  - **Baca baterai (28 Des, terpasang):** BAT+ lewat 100k/100k ke GPIO 9, 5V+ (input charger) lewat 68k/100k ke GPIO 10. **Belum dikalibrasi:** tegangan popup vs multimeter belum dicatat (`BATTERY_KOREKSI` di `config.h`).
  - **Tes 22 Des (Raihan):** jalan dari baterai tanpa charger → aman, tidak drop. **Tes 23 Des (dari rekaman EP 14):** USB dicabut 2 kali, sekali pas musik jalan dan sekali tanpa musik → tetap nyala, tidak restart; musik lanjut ±100 dtk sampai rekaman selesai (volumenya tidak tercatat). **Belum dicatat:** angka UPS+ di volume penuh saat USB nyolok vs dicabut (target ≥ 4,5 V) · lama tahan baterai. Kalau UPS+ stabil tapi suara tetap putus → penyebabnya bukan daya.
- **Ampli — 2× MAX98357A**, 1 driver 1 ampli (wiring disepakati 21 Des; **terpasang**, dikonfirmasi Raihan 22 Des):
  - DIN/BCLK/LRC (GPIO 7/15/16) diparalel lewat **satu jalur berurutan** ESP32 → MAX #1 → MAX #2; modul sebelahan, < 10 cm dari ESP32; kalau terpaksa bercabang, cabang dekat modul; GND jalan di samping jalur I2S; opsional R 22–33 Ω seri di BCLK dekat ESP32 kalau ada glitch.
  - VIN & GND **kabel terpisah** dari titik 5 V ke tiap modul (bentuk bintang); elko 470 µF di titik cabang dekat ampli (satu per modul kalau ada).
  - GAIN dua modul sama — langsung GND (12 dB), lalu cabut-colok daya sekali. SD dibiarkan (mix L+R) di dua modul; jangan satu kiri satu kanan.
  - **OUT− bukan GND** (BTL): tiap driver cuma ke ampli-nya; kabel paralel lama dilepas. Polaritas dua driver sama (tes baterai AA: konus sama-sama maju).
  - Firmware tidak berubah. Kresek tipis / glitch kayak radio (banding Nest Mini, 17 Des) mungkin sebagian dari jumper panjang breadboard — dibandingkan setelah PCB bolong.
- **Tombol Tunebox** (aktif LOW, ditekan ke GND):

| Kabel | Tombol | GPIO | Fungsi |
|---|---|---|---|
| V− | PREV | 47 | volume turun (gantiin TTP223) |
| V+ | NEXT | 40 | volume naik (gantiin TTP223) |
| PP | Play/Pause | 0, paralel BOOT | mulai/akhiri obrolan, sela musik |
| POW | POWER | 39 + saklar P-MOSFET | tahan ±1 dtk = nyala, sentuh = popup baterai, tahan 2 dtk = mati (28 Des) |
| GND | — | GND | — |
| MIC | electret | — | tidak dipakai, ujung diisolasi |

  - Pull-up **10 kΩ ke 3,3 V dekat pin ESP32** (di board tombol tidak bisa: kabel Tunebox tidak punya jalur 3,3 V); GPIO 0 tidak perlu (sudah ada di devkit). Opsional 100 nF ke GND dekat pin.
  - **TTP223 dilepas** dari GPIO 47/40 (outputnya aktif mendorong HIGH → short kalau tombol ke GND ditekan).
  - GPIO 0 = pin strapping: PP ditahan saat nyala → mode download.
  - Firmware: **sudah ditulis & di-build 21 Des 16.06** (`config.h` + `compact_wifi_board.cc` di submodule), **di-commit & di-push ke fork 22 Des** (`31fc3e8`). Kelihatannya sudah di-flash 16.15 (`build/xiaozhi_flashed.bin` identik dengan `build/xiaozhi.bin`). **Uji 22 Des: tombol normal semua** (Raihan). `TOUCH_ACTIVE_HIGH` diganti `VOLUME_BUTTON_ACTIVE_HIGH false`, V+ = GPIO 40, V− = GPIO 47; GPIO 39 waktu itu belum dipakai. Menurut komentar di `config.h`, pull-up internal dinyalakan driver button.
  - Pin cadangan: GPIO 1, 2 (ADC1), 11–14, 17. Terpakai sejak 28 Des: 8 (tahan saklar), 9 (baterai), 10 (charger). Hindari 3/45/46 (strapping), 19/20 (USB), 35–37 (PSRAM N16R8), 43/44 (log), 48 (LED devkit). Baca tegangan cuma di GPIO 1–10 (ADC1); ADC2 dipakai bareng WiFi.
  - Continuity warna kabel → tombol: belum dicatat.
- **Mic — tetap INMP441 (21 Des):**
  - "Bisa disela pas musik kenceng" = urusan **AEC**, bukan model mic: mic apa pun yang satu boks dengan driver dengar lagu jauh lebih keras dari suara user. Espressif: hasil AEC juga ditentukan rangkaian (playback tanpa distorsi, mic bersih, referensi benar) → ampli 2 Ω tetap harus beres.
  - **Dipasang (Raihan 22 Des): di lubang mic bawaan Tunebox, searah driver** — rencana lubang jack di bawah batal. Pantau: wake word saat musik keras (mic sehadap driver).
  - *Rencana 21 Des (batal):* **lubang bekas jack audio** (di ruang PCB yang terpisah), bukan lubang mic bawaan (sehadap driver & passive radiator). INMP441 = port bawah → sisi modul yang berlubang ditempel ke dinding; lubang boks 1,5–2 mm cukup; **gasket** busa/karet mengelilingi lubang; lubang jack (±6 mm) ditutup sumbat berlubang 1,5–2 mm (karet / part 3D) atau kain. Modul di potongan PCB kecil atau berdiri di pinggir PCB (header siku), sambung lewat kabel pendek + **JST 5 pin** (VDD, GND, SCK, WS, SD; L/R ke GND di modul). Mic **tidak boleh** di ruang speaker.
  - Opsi lain (21 Des): **ReSpeaker Lite** (XU316, 2 mic ±7 cm, AEC/NS/AGC di chip, ±3 m, ±US$25, belum ada profil xiaozhi, playback harus lewat dia) · **ReSpeaker XVF3800** (4 mic, ±5 m, port xiaozhi resmi Seeed, 102 × 102 mm, ±US$50 — kemungkinan tidak muat) · **PCB cetak ES8311 + ES7210 + 2 mic analog** (referensi dari codec, AEC di ESP32-S3, `BoxAudioCodec`). AEC software dengan referensi dari data playback ESP32 secara teori mungkin — **belum dicek di kode xiaozhi**.
- **Glitch WiFi (21 Des):** suara Dexter **dan** musik hilang bareng, musik mandek lalu ngebut → jalur bersama (WiFi ke relay / proses audio ESP32), bukan ampli: data telat datang lalu diputar sekaligus. Dugaan Raihan: WiFi lemot, antena ESP32 ketutup boks, atau keteken kabel saat dikencangkan.
  - Antena PCB ESP32-S3-WROOM-1 butuh area bebas tembaga & jarak di dalam casing (footprint KiCad: keepout 15 mm). Di boks: jauhkan dari magnet driver, baterai, modul step-up, kabel.
  - Langkah: ~~rekam dulu (punchline EP 15)~~ (glitch tidak terekam, EP 15 pakai cerita lain) → tes buka vs tutup boks di tempat sama, lagu sama → kalau terbukti: putar/geser devkit supaya ujung antena menghadap dinding plastik.

### Keluhan Raihan (22 Nov; diperbarui 3 Des)
~~Wake word harus dekat mic~~ (Hi Dexter threshold 15 tembus ±2 m, 15 Des) · speaker terlalu kecil, belum bisa tuning, belum stereo · ~~OLED masih bawaan xiaozhi~~ (muka Dexter sejak 8 Des) · musik cuma dari katalog bawaan · smart home baru lampu yang ditanam di firmware.
"Sering salah tangkap" dihapus 3 Des: Raihan menilai Jason di server resmi sudah cukup akurat & cepat.

### Ekspektasi mic yang realistis
5 m ala Nest Mini **tidak tercapai** dengan 1× INMP441 (Nest pakai 2 mic + beamforming + AEC hardware). Dengan 1 INMP441 terpasang benar + AFE aktif: ±2–3 m di ruangan sepi, dan **tidak bisa disela** saat speaker bunyi.

---

## 4. Firmware

### Fondasi
- Base **xiaozhi-esp32**, board profile `bread-compact-wifi`, OLED SH1106 128×64. Versi source 2.6.0.
- Fork **`RaihanAlfarij/xiaozhi-esp32`** dipasang sebagai submodule `firmware/xiaozhi-esp32` (branch kerja `speaker-ai`, remote `upstream` → `78/xiaozhi-esp32`).
- **Fondasi (a) "bisa build firmware sendiri" SELESAI 1 Des 2026.** Firmware di speaker sekarang hasil build sendiri, perilaku identik dengan versi xiaozhi.me: OLED bersih, UI Bahasa Indonesia, wake word "Hi, Jason", bisa ngobrol. Jeda jawab ±1–1,5 dtk.
- **Build kedua 8 Des:** sama dengan 1 Des + `CONFIG_SEND_WAKE_WORD_DATA=n` (bunyi "ting" saat siap dengar), lewat `sdkconfig_append` di `main/boards/bread-compact-wifi/config.json` (fork, branch `speaker-ai`). `scripts/build.py` menanyakan varian → pilih **1 `bread-compact-wifi`** (sama dengan 1 Des; jenis OLED tetap diatur `display_model`). Flash `idf.py -p COM5 flash monitor` — NVS (WiFi + Custom OTA URL) aman.
- **Build ketiga 8 Des malam — muka OLED Dexter:** kelas `DexterDisplay` (turunan `OledDisplay`) + font jam `font_jam_dexter.c` di `main/boards/bread-compact-wifi/` (fork, branch `speaker-ai`), `compact_wifi_board.cc` diubah 2 baris (`#include "dexter_display.h"`, `new DexterDisplay(...)`). Kode xiaozhi asli tidak disentuh. App 2,54 MB (+6 KB), sisa partisi 38%. Rincian di catatan langkah 10b.
- **Build keempat 9 Des dini hari — popup volume & tombol:** `DexterDisplay` + popup volume tepi kanan, ikon `font_ikon_dexter.c`; `config.h`: `TOUCH_BUTTON_GPIO` → NC, `VOLUME_DOWN_BUTTON_GPIO` 39 → **47**, `TOUCH_ACTIVE_HIGH true`; `compact_wifi_board.cc`: tombol volume tekan/tahan. Flash ulang cukup `idf.py -p COM5 flash monitor` (build ulang file yang berubah otomatis; `build.py` tidak perlu diulang selama setelan sama). Rincian di catatan langkah 10c.
- **Build kelima 9 Des — layar teknis Dexter:** UI bawaan xiaozhi tidak pernah tampil lagi; boot, setel WiFi, aktivasi, update, peringatan & notifikasi pakai mata Dexter + satu baris teks santai. Cuma `dexter_display.h/.cc` yang berubah. **Uji 1 (9 Des siang): restart terus** → Raihan balik ke `xiaozhi-app-9des-volume.bin`. **Uji 2 (13.1x) berhasil** setelah perbaikan pointer font (catatan langkah 10c). App 2,55 MB, cadangan `D:\VScode\esp-backup\xiaozhi-app-9des-layar-teknis.bin`.
- **Build keenam 15 Des — wake word "Hi Dexter":** mode *Custom Wake Word* xiaozhi (mesin **MultiNet**, model Inggris `mn7_en`; kalimat cukup diketik dan dieja jadi bunyi otomatis → `hi DfKSTk`), bukan WakeNet. `CONFIG_USE_CUSTOM_WAKE_WORD=y`, `CONFIG_CUSTOM_WAKE_WORD="hi dexter"`, display `"Hi Dexter"`, threshold **15**, `CONFIG_SR_MN_EN_MULTINET7_QUANT=y`, model Cina None; bunyi "ting" tetap. Satu build cuma satu mesin wake word → "Hi Jason" & "Hi ESP" tidak nyaut lagi. App **3,17 MB** (sisa **23%**, +±600 KB mesin MultiNet); assets **2,89 MB** dari 8 MB, isinya model MultiNet saja (model Hi Jason **tidak** ikut). RAM internal minimum turun ke **±33 KB** saat model dimuat. Tes: threshold 20 → ≤1 m (skor 0,216–0,284); threshold 15 → **±2 m** (satu deteksi 0,155); saat idle di ruangan berisik **tidak** nyaut sendiri; "Hai Dex" ikut nyaut, "Dexter" doang / "Hi Lexa" tidak. Permanen lewat tambalan `scripts/build.py` → `--wake-word custom` (frasa dari `config.json` board) — fork `c3961e8`, repo utama `c8e2538`. Cadangan sebelum flash: `D:\VScode\esp-backup\full-15des-sebelum-hi-dexter.bin`.
- **Build ketujuh 16 Des dini hari — layar musik OLED** (fork `ac78a2f`, repo `89bb2c9`):
  - **Kode:** file baru `dexter_musik.h/.cc` (kelas `LayarMusik`, cuma LVGL + std) + font kedua `font_musik_dexter` di `font_ikon_dexter.c` (angka 5×7, `-`, `:`, ikon 9 px ⏮ ⏸ ▶ ⏭ digambar per piksel; font popup volume tidak diubah). Muka baru `kMusik` di `DexterDisplay`: subtitle `#MUSIK` dari relay ditangkap (tidak diteruskan ke UI bawaan) lalu dipasang di task LVGL. Info yang datang saat perangkat bukan `speaking` diabaikan; keluar dari `speaking` = layar musik selesai.
  - **Tata letak:** judul y 1 (font teks tema 14 px, bergulir kalau > 124 px); penyanyi y 18 (dipotong "…"); garis waktu 1 px di y 42, x 4–123, + bulatan 5×5; baris bawah y 51: posisi kiri · ⏮ ⏸/▶ ⏭ · durasi kanan (`-:--` kalau belum tahu). Posisi maju sendiri dari `lv_tick` di antara info relay (tiap 10 dtk + saat berubah).
  - **Tahan BOOT ±1,5 dtk saat musik** = ganti playlist ↔ mode senyum (muka senyum mantul), diingat sampai mati. Klik BOOT tetap mulai/akhiri obrolan: `SINGLE_CLICK` tidak terpicu setelah long press (dicek di `iot_button.c`). Tahan vol+ ditolak karena sudah dipakai untuk volume naik terus.
  - **Ukuran:** app **3.172.576 B** (+3,3 KB, sisa ±23%).
  - **Cek sebelum build:** 13 uji + pratinjau render LVGL 9.5 native (`content/_analisis-claude/layar-musik-15des/`), kompilasi `dexter_display.cc` + `dexter_musik.cc` 0 error/warning. File baru di folder board → **wajib lewat `scripts/build.py`** (reconfigure); `idf.py flash` saja tidak memungut file baru.
  - **Tes di speaker 6/6 lolos:** layar muncul ±1,5 dtk setelah lagu mulai, posisi/durasi cocok, tahan BOOT, popup volume di atasnya, Hi Dexter di atas musik keras, ganti lagu dari HP.
  - Cadangan sebelum flash: `D:\VScode\esp-backup\full-16des-hi-dexter-sebelum-layar-musik.bin`.
- **Build kedelapan 22 Des siang — mode lirik OLED** (fork `f7bfba4`, di atas tombol Tunebox `31fc3e8`):
  - **Kode:** `LayarLirik` + `UraiPesanLirik` di `dexter_musik.h/.cc` (tanpa file baru → cukup `idf.py -p COM5 flash monitor`). `dexter_display`: `Face::kLirik`, `ModeMusik` (tahan BOOT muter playlist → senyum → lirik, diingat sampai mati) menggantikan `musik_senyum_`; `#LIRIK` ditangkap dan tidak menutup layar musik; lagu tanpa lirik / lirik belum datang = layar playlist; lirik direset saat keluar dari `speaking`.
  - **Tata letak:** baris sekarang font teks 14 px (tinggi baris 16), maks 2 baris dibungkus + "...", ditengahkan di y 0–37 (1 baris y 11, 2 baris y 3); garis 1 px y 40, x 32–95; baris berikut y 45 (1 baris + "..."); baris terakhir: tanpa garis, ditengahkan di layar penuh. Maju satu baris: isi mulai 14 px lebih bawah lalu naik (ease-out 250 ms, 14 → 9 → 5 → 2 → 1 → 0 di 20 fps); mundur = langsung.
  - **Cek sebelum flash:** `dexter_musik.cc` dikompilasi bareng LVGL 9.5 native (`-Wall -Wextra -Werror` bersih); uji urai pesan, animasi, hitung baris, tick melingkar lulus; pratinjau render font asli di `content/_analisis-claude/lirik-22des/`. `dexter_display.cc` `-fsyntax-only` dengan header xiaozhi asli + ESP-IDF tiruan (0 error/warning, terbukti menangkap salah ketik).
  - **Tes di speaker:** boot normal; SRAM bebas ±146 KB (±152 KB sebelumnya, minimum tetap 33.468 B); urutan mode benar; lirik tampil setelah `RELAY_LIRIK=on`; timing pas di `LIRIK_OFFSET_MS=1000` (300 kecepetan, 1300 sedikit telat).
  - Cadangan sebelum flash: `D:\VScode\esp-backup\full-22des-sebelum-lirik.bin` (16 MB, build tombol 21 Des + WiFi & Custom OTA URL).
- **Build kesembilan & kesepuluh 28 Des malam — tombol POWER, baterai, ikon baterai** (fork `2d1903a`):
  - **File baru:** `dexter_daya.h/.cc` (tombol POWER, ADC, mati, tidur) dan `dexter_baterai.h/.cc` (hitungan persen, tanpa ESP-IDF). **Diubah:** `compact_wifi_board.cc`, `config.h`, `dexter_display.h/.cc`, `dexter_musik.h/.cc`, `font_ikon_dexter.c`.
  - **Daya:** GPIO 8 dibuat HIGH oleh konstruktor global, sebelum `app_main`. Tahan POW 2 dtk → "Dadah...", sambungan relay ditutup, layar gelap, GPIO 8 LOW. Kalau masih dapat listrik (USB laptop) → *deep sleep*, bangun lewat Play/Pause (GPIO 39 tidak bisa membangunkan ESP32-S3).
  - **Baterai:** dibaca tiap 1 dtk; persen dari kurva 18650 umum; peringatan di 20% dan 10%; mati sendiri di 3,3 V (rata-rata 30 dtk). Pembagi tegangan tidak terpasang → fitur baterai diam sendiri.
  - **Tampilan:** ikon kecil di muka diam (kanan atas), playlist (sebaris judul), lirik (sebaris garis pemisah, baris terakhir di kanan bawah). Hilang waktu ngobrol dan mode senyum. Popup persen + tegangan: sentuh POW, tahan BOOT waktu diam, charger dicolok/dicabut.
  - **Bug lama dibetulkan:** popup volume bisa muncul sendiri setelah ±25 hari nyala nonstop (tick 32-bit melingkar).
  - **Cek sebelum flash:** kompilasi per file dengan toolchain & flag asli (0 error/warning) · 26 skenario di simulator (kode papan, tombol, dan LVGL asli; rangkaian saklar tiruan) · 2.260 frame layar lama identik. App 3.195.072 B, sisa ±23%.
  - **Di speaker:** dilaporkan Raihan beres (28 Des ±22.00). **Belum dites:** peringatan 20%/10% dan mati otomatis di baterai yang benar-benar habis.
  - Cadangan sebelum flash: `D:\VScode\esp-backup\full-28des-sebelum-tombol-power.bin` (16 MB, build mode lirik 22 Des + WiFi & Custom OTA URL).
- **Build kesebelas 29 Des — nama papan sendiri** (fork `b34642f`, jadi rilis v0.2.0):
  - **Diubah:** cuma `config.json` board. `type` dan `builds[].name` dari `bread-compact-wifi` jadi **`raihan-dexter`** (varian OLED SSD1306: `raihan-dexter-128x64`). Nama ini yang dilaporkan ke server OTA. Folder source tetap `bread-compact-wifi`.
  - **Kenapa:** xiaozhi v2.6.1 keluar 25 Des, sementara Dexter melapor sebagai papan bawaan versi 2.6.0. `docs/custom-board.md` xiaozhi memperingatkan firmware custom bisa ketimpa lewat OTA. Yang berisiko pemakai rilis di server resmi, bukan Dexter yang di relay. Belum dibuktikan apakah nama lama memang bakal ditimpa.
  - **Cek:** `sdkconfig`, bootloader, tabel partisi, otadata, dan assets sama persis dengan build 28 Des. Yang beda cuma app (3.195.072 B, sisa 22,6%).
  - **Tes di server resmi (Custom OTA URL kosong):** log `SKU=raihan-dexter`, `Current version: 2.6.0`, `Current is the latest version`. Hi Dexter, ngobrol, tombol volume, dan baca baterai jalan. Di sana dia menyebut diri Jason, karena nama & persona datang dari akun xiaozhi.me.
  - Cadangan sebelum tes: `D:\VScode\esp-backup\full-29des-sebelum-tes-rilis.bin` (16 MB). Sesudah tes dipulihkan dari situ; dilaporkan Raihan normal ±15.00. Belum dipastikan build ini sudah di-flash lagi sesudahnya (cek `SKU=` di log serial); bedanya cuma nama papan.

### Toolchain (laptop Windows Raihan)
- **ESP-IDF v6.1.1** di `C:\esp\v6.1.1\esp-idf`, tools di `C:\Espressif\tools`, venv `C:\Espressif\tools\python\v6.1.1\venv`. Dipasang lewat **EIM** (cara resmi sejak v6.0). Source butuh ≥ 6.0.1; IDF 5.x tidak didukung. Versi extension VS Code (v2.3.x) **bukan** versi ESP-IDF.
- Aktivasi tiap terminal PowerShell baru (dua baris, masing-masing Enter; lalu `cd D:\VScode\Speaker-AI-Esp32\firmware\xiaozhi-esp32`):
  `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force`
  `. C:\Espressif\tools\Microsoft.v6.1.1.PowerShell_profile.ps1`
- Tanda terminal belum aktif: `python` yang terpanggil `...\Python314\python.exe` dan `scripts/build.py` tidak ketemu (9 Des — terminal masih di `C:\Users\User`).
- Buka folder **`firmware/xiaozhi-esp32`** saat build (root repo tidak punya `CMakeLists.txt`).
- Path repo wajib tanpa spasi + `git config --global core.longpaths true`.
- Workspace Claude **tidak bisa** build utuh (server Espressif diblokir). Build di laptop Raihan atau GitHub Actions di fork. 28 Des: ESP-IDF & toolchain bisa diambil dari GitHub, jadi kompilasi per file bisa dicek di sana sebelum masuk laptop.

### Perintah build yang terbukti jalan (PowerShell)
```
python scripts/build.py --% bread-compact-wifi --name raihan-dexter --language id-ID --wake-word custom --build-options-json {\"display_model\":\"OLED_SH1106_128X64\"}
```
Sejak 29 Des pakai `--name raihan-dexter`: `bread-compact-wifi` cuma nama folder, `raihan-dexter` nama papan yang dilaporkan ke server. `idf.py flash` sesudahnya tetap membawa nama itu.
Sejak 15 Des pakai `--wake-word custom` (Hi Dexter; frasa, threshold & model di `main/boards/bread-compact-wifi/config.json`). Balik ke Hi Jason: `--wake-word wn9_hijason_tts2`. `build.py` asli selalu menulis `CONFIG_USE_CUSTOM_WAKE_WORD=n`, dan opsi CLI menang atas `config.json` board — makanya perlu tambalan `[Raihan]` di `build.py`.
`--%` (stop-parsing) + escape `\"` **wajib** — tanpa itu PowerShell memakan tanda kutip dan JSON rusak (penyebab gagal 22 Nov). Pakai `scripts/build.py` (jalur resmi), bukan menuconfig manual.

### Config terpasang (terverifikasi di `sdkconfig`)

| Opsi | Nilai |
|---|---|
| `CONFIG_LANGUAGE_ID_ID` | y |
| `CONFIG_OLED_SH1106_128X64` | y |
| `CONFIG_BOARD_TYPE_BREAD_COMPACT_WIFI` | y |
| `BOARD_TYPE` / `BOARD_NAME` (dari `config.json` board, tidak ada di `sdkconfig`) | `raihan-dexter` (29 Des; sebelumnya `bread-compact-wifi`) |
| `CONFIG_USE_CUSTOM_WAKE_WORD` | y (15 Des; sebelumnya `CONFIG_USE_AFE_WAKE_WORD` + `CONFIG_SR_WN_WN9_HIJASON_TTS2`) |
| `CONFIG_CUSTOM_WAKE_WORD` / `_DISPLAY` / `_THRESHOLD` | `"hi dexter"` / `"Hi Dexter"` / 15 |
| `CONFIG_SR_MN_EN_MULTINET7_QUANT` | y (model Cina: None) |
| `CONFIG_SPIRAM` + `CONFIG_SPIRAM_MODE_OCT` | y |
| `CONFIG_ESPTOOLPY_FLASHSIZE` | 16MB |
| `CONFIG_SEND_WAKE_WORD_DATA` | **n** (8 Des, lewat `config.json` board) → bunyi "ting", rekaman wake word tidak dikirim |

App 3,17 MB dari partisi 0x3f0000 → sisa 23% (15 Des, Hi Dexter; build kelima 2,55 MB / 38%). 16 Des (layar musik): 3.172.576 B, sisa ±23%.

Opsi yang **belum** diubah, untuk nanti:
- `WAKE_WORD_DETECTION_IN_LISTENING` (default n) — kalau y, percakapan bisa disela (barge-in).
- ~~`SEND_WAKE_WORD_DATA`~~ — diubah ke n 8 Des (langkah 10).

### Flash & log
- **Utama:** `idf.py -p COM5 flash monitor` — tulis per-partisi, **NVS tidak tertimpa** (kredensial WiFi aman).
- Cadangan: esptool-js (espressif.github.io/esptool-js), `merged-binary.bin` @ **0x0**, port CH343. Gagal Connect → tahan BOOT. Ini menimpa seluruh flash.
- **Rilis publik [`v0.2.0`](https://github.com/RaihanAlfarij/speaker-ai-esp32/releases/tag/v0.2.0) (29 Des):** `dexter-v0.2.0-esp32s3-n16r8.bin` = build kesebelas (fork `b34642f`), 11.419.962 byte, SHA-256 `67437d38…8f36`. File lokal di `dist/v0.2.0/`, catatan rilis di `dist/RELEASE_NOTES_v0.2.0.md` (di-ignore git). Di-flash ke Dexter lewat esptool-js (75 dtk, md5 cocok) dan dites kayak pengguna baru di server resmi. Yang dari v0.1.0 harus ganti touch pad ke tombol dulu.
- **Rilis publik [`v0.1.0`](https://github.com/RaihanAlfarij/speaker-ai-esp32/releases/tag/v0.1.0) (15 Des):** `dexter-v0.1.0-esp32s3-n16r8.bin` = build kelima (fork `4b43b84`) digabung jadi satu image @ 0x0 (cara bikin: `firmware/README.md` → *Making a release image*; file lokal di `dist/`, di-ignore git). Dites di speaker Raihan: lancar. Flash dari 0x0 **menghapus NVS** → Wi-Fi + Custom OTA URL hilang, perangkat di dashboard relay harus di-delete lalu approve ulang (config perangkat ikut hilang → persona dari `server/relay/persona-dexter.md`, Voice Orus, centang Expose Tools). Kode aktivasi `123456` di OLED = kode tetap relay untuk perangkat belum disetujui. Versi di OLED tetap **2.6.0** (`PROJECT_VER` xiaozhi) — jangan diganti: firmware auto-upgrade kalau server OTA melapor versi lebih baru (`application.cc`), angka lebih kecil bisa memicu firmware resmi menimpa Dexter.
- Log: `idf.py monitor` (keluar `Ctrl+]`) atau Serial Monitor 115200. `>>` = ucapan dikenali (STT), `<<` = jawaban.
- Kontrol (sejak 21 Des): wake word **"Hi Dexter"** (sejak 15 Des; "Hai Dex" juga nyaut) · **BOOT** atau **Play/Pause** Tunebox klik = mulai/akhiri obrolan (saat masih menyambung = masuk setelan WiFi) · **V+** = volume +10, **V−** = volume −10, tahan = jalan terus · volume juga lewat suara ("turunin ke 50") · tahan BOOT / Play/Pause ±1,5 dtk saat musik = ganti tampilan (playlist → senyum → lirik). **POW** (sejak 28 Des): tahan ±1 dtk = nyala, sentuh = popup baterai, tahan 2 dtk = mati · tahan BOOT waktu Dexter diam = popup baterai. Jangan tahan Play/Pause saat menyalakan (mode download).

### ⚠️ JALAN PULANG
**Sejak 6 Des speaker diarahkan ke relay lewat kolom *Custom OTA URL*** (firmware tidak diubah). Jalan pulang utama: restart speaker → tekan **BOOT sekali** saat masih "menyambung" → sambung ke AP **`Xiaozhi-XXXX`** → buka **`http://192.168.4.1`** → tab *Advanced* → **kosongkan Custom OTA URL** → Save → restart (kembali ke xiaozhi.me; perangkat masih terdaftar di sana).
Cadangan terakhir — backup firmware versi xiaozhi.me: **`D:\VScode\esp-backup\xiaozhime-v2.6.0-hijason.bin`** (9.437.184 byte, ditarik dengan `read-flash 0 0x900000`). Pulihkan: `write-flash 0x0 <file>`.
Balik ke firmware sebelum muka Dexter (build kedua, bunyi "ting"; WiFi & Custom OTA URL aman karena cuma partisi app): `python -m esptool --chip esp32s3 -p COM5 write-flash 0x20000 D:\VScode\esp-backup\xiaozhi-app-8des-ting.bin`.
Balik ke muka Dexter sebelum popup volume (build ketiga; touch masih kebalik): sama, file **`D:\VScode\esp-backup\xiaozhi-app-8des-muka.bin`** (disalin dari `build/xiaozhi.bin` 9 Des, identik dengan `xiaozhi_flashed.bin`).
Balik ke popup volume sebelum layar teknis (build keempat, touch sudah benar): sama, file **`D:\VScode\esp-backup\xiaozhi-app-9des-volume.bin`**.
**Sejak 15 Des (Hi Dexter):** partisi `assets` ikut berubah (model MultiNet, tanpa model Hi Jason) → file balik yang cuma partisi app **tidak cukup** lagi. Balik ke kondisi sebelum Hi Dexter (build kelima + WiFi + Custom OTA URL): `python -m esptool --chip esp32s3 -p COM5 -b 921600 write-flash 0x0 D:\VScode\esp-backup\full-15des-sebelum-hi-dexter.bin` (16 MB, dibaca 15 Des siang; terbukti dipakai buat rekam shot before). Atau build ulang dengan `--wake-word wn9_hijason_tts2` lalu `idf.py -p COM5 flash`.
**Sejak 16 Des (layar musik):** balik ke Hi Dexter tanpa layar musik (build keenam + WiFi + Custom OTA URL): `python -m esptool --chip esp32s3 -p COM5 -b 921600 write-flash 0x0 D:\VScode\esp-backup\full-16des-hi-dexter-sebelum-layar-musik.bin` (16 MB, dibaca 16 Des ±00.3x).
**Sejak 22 Des (tombol Tunebox + mode lirik):** balik ke build tombol 21 Des tanpa mode lirik (+ WiFi & Custom OTA URL): `python -m esptool --chip esp32s3 -p COM5 -b 921600 write-flash 0x0 D:\VScode\esp-backup\full-22des-sebelum-lirik.bin` (16 MB, dibaca 22 Des ±14.1x). Relay ikut diubah ke `RELAY_LIRIK=log`: firmware tanpa mode lirik menutup layar musik kalau dapat `#LIRIK`.
**Sejak 28 Des (tombol POWER + baterai):** balik ke build mode lirik (+ WiFi & Custom OTA URL): `python -m esptool --chip esp32s3 -p COM5 -b 921600 write-flash 0x0 D:\VScode\esp-backup\full-28des-sebelum-tombol-power.bin`. ⚠️ Firmware lama **tidak menahan GPIO 8**: selama saklar daya terpasang, Dexter mati begitu POW dilepas. Sambungkan dulu UPS+ langsung ke 5V Dexter.
**Sejak 29 Des (nama papan `raihan-dexter`):** balik ke build 28 Des (+ WiFi & Custom OTA URL): `python -m esptool --chip esp32s3 -p COM5 -b 921600 write-flash 0x0 D:\VScode\esp-backup\full-29des-sebelum-tes-rilis.bin` (16 MB, dibaca 29 Des 14.31; sudah dipakai balik sekali). Bedanya cuma nama papan.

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
| Container | `xiaozhi-esp32-server` (8000 WebSocket, 8003 OTA) + `harga-emas` (8090) sejak 5 Des; **`xiaozhi-relay`** (3000: dashboard + OTA + WebSocket, relay Gemini Live) sejak 6 Des. Sejak 15 Des malam relay `network_mode: host` + soket `/run/user/1000/pulse`. Image sejak 28 Des **`e60ce48-r7-iot`**; image, folder, dan compose lama (r1–r6) disimpan, daftar di bagian 11. Folder `~/xiaozhi-server/`, `restart: always` |
| Soloist (musik) | layanan user `soloist.service` (`~/.config/systemd/user/`), key di `~/xiaozhi-server/soloist.env` (600), data `~/.local/share/soloist`, WebSocket `127.0.0.1:9090`, perangkat Spotify **Dexter**; speaker bayangan `dexter_music` (`~/.config/pipewire/pipewire.conf.d/dexter-music.conf`); `loginctl enable-linger ai-server`; **avahi-daemon dimatikan permanen** (bentrok UDP 5353) |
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
| 8 | **Plugin info terkini** (baru 3 Des): harga emas Antam 1 gram hari ini dulu (patokan), lalu berita. Tes lewat halaman tes; angka harus sama dengan situs resmi Logam Mulia hari itu. Kode plugin di `server/plugins/` | ⏳ Sisi server selesai & plugin terbukti lewat halaman tes 5 Des (`harga-emas` v0.2.0 + `get_gold_price`). Harga resmi **terbukti 6 Des lewat Gemini Live + Google Search** (catatan 8b); laporan HP Artharium ([ADR 0011](../decisions/0011-sumber-harga-emas-hp-lapor.md)) **ditunda**. Relay Gemini Live jalan & jeda jawab beres di halaman tes (catatan 8c); harga emas lewat speaker ✓ 6 Des |
| 9 | Arahkan speaker ke server sendiri: **ingatkan jalan pulang dulu**, ganti alamat OTA firmware, build, `idf.py -p COM5 flash monitor`. Speaker disambung ke hotspot `ai-server`. **Rekaman "before" (konten) diambil sebelum langkah ini**. Tujuan sejak 6 Des: **relay** `http://10.42.0.1:3000/xiaozhi/ota/` (perangkat di-approve di dashboard) | ✅ 6 Des malam ("tahap 3"): lewat kolom *Custom OTA URL* **tanpa build/flash**, speaker tetap di WiFi rumah → `http://192.168.18.79:3000/xiaozhi/ota/` → approve → uji kedua mulus (catatan langkah 9) |
| 10 | Uji & tuning: bandingkan dengan rekaman before — akurasi `>>` & jeda jawab **tidak lebih buruk** dari server resmi; tanya harga emas lewat speaker; persona (tutup sesi saat "tutup mic", jangan ikut premis salah) | ⏳ **di sini.** Harga emas & jam lewat speaker ✓ 6 Des. **8 Des sore:** suara Orus + persona Dexter gue/lu, tidur sendiri 60 dtk, tutup mic lewat ucapan, nyela pakai wake word tanpa putus, rekaman wake word tidak diteruskan, aturan bisu dipersempit, bunyi "ting" siap dengar (build firmware kedua) — catatan langkah 10. **8 Des malam:** muka OLED Dexter (build ketiga + relay kirim emosi muka) + kunci mikir — catatan langkah 10b. **9 Des dini hari:** ingatan Dexter, aturan percakapan di relay, mic pelan/jauh tertangkap (derau persentil 20), popup volume + touch jadi tombol volume (build keempat), volume & lampu lewat suara — catatan langkah 10c. Sisa: perbandingan 6 kalimat before, jeda jawab, jangan menjanjikan fitur yang belum ada |
| 11 | Catat `docs/devlog.md` + perbarui catatan | ⬜ |

### Catatan teknis langkah 5–9 (diperbarui 5 Des)

**Langkah 5 — API key (4 Des)**
- Key Groq + Google AI Studio hanya di `~/xiaozhi-server/data/.config.yaml` di mini PC. Key Google ada di project AI Studio **`speaker-ai-server`** (dikoreksi Raihan 5 Des; sebelumnya tercatat salah sebagai `brankas-mini-lm`); kuota free tier dihitung **per project** (kalau Artharium nanti memakai Gemini di project yang sama, kuotanya berbagi). Tier gratis Gemini: isi percakapan boleh dipakai Google untuk meningkatkan produk.
- Rate limit free tier (`aistudio.google.com/rate-limit`, 5 Des): Flash 3.x/4 **20 RPD**; **`gemini-3.5-flash-lite` 15 RPM / 500 RPD ← dipakai server lama**; `gemini-2.0-flash` mati; Pro tidak gratis. Groq Whisper 20 RPM / 2.000 RPD.

**Langkah 6 — server jalan (4–5 Des)**
- xiaozhi-esp32-server **v0.9.7**, mode server-only. Image dikunci `ghcr.io/xinnan-tech/xiaozhi-esp32-server:server_0.9.7` (3,46 GB; aslinya lewat mirror `ghcr.nju.edu.cn` dan tag `server_latest`).
- File di repo → `~/xiaozhi-server/` lewat `scp`. Config contoh tanpa key `server/config/config.example.yaml` → `data/.config.yaml` di mini PC (key lewat `nano`, ubahan lain lewat `sed`; cek key tanpa menampilkan: `grep api_key … | awk '{print length($2)}'`).
- `.config.yaml` digabung **per kunci** ke `config.yaml` bawaan image (list diganti utuh). Model SenseVoice lokal **tidak diperlukan** (ASR lewat Groq) → mount `model.pt` dibuang.
- Override penting: `timezone_offset: +7`; websocket `ws://10.42.0.1:8000/xiaozhi/v1/`; **`TTS.EdgeTTS.language: Bahasa Indonesia`** (bahasa jawaban LLM ikut kunci ini, bawaan "中文"); `id-ID-ArdiNeural`; persona tanpa nama (ditanya → "masih rahasia"); functions `[play_music, get_gold_price]`; `system_error_response` Bahasa Indonesia.
- **LLM lewat endpoint kompatibel OpenAI**: `GeminiLLM` di-override `type: openai` + `base_url: https://generativelanguage.googleapis.com/v1beta/openai/`. `type: gemini` bawaan (SDK `google-generativeai` 0.8.5) error *"Unknown field for Schema: minimum"* begitu ada tool berbatas angka (MCP volume 0–100 dari halaman tes; speaker asli juga mengirimnya).
- **Edge TTS 403**: Microsoft mewajibkan token Sec-MS-GEC v2 sejak Okt 2026, image memaku `edge_tts==7.2.8` → `server/Dockerfile` (base 0.9.7 + edge-tts ≥ 7.3.1, terpasang **7.4.2**). Selalu jalankan `docker compose up -d --build`.
- Kendala nyata saat pull: DNS `server misbehaving` (kabel LAN mini PC belum dicolok) dan `connection timed out` lewat IPv6 (lolos di percobaan ulang).
- Log server berbahasa Mandarin, jam UTC; `172.18.0.2` = alamat internal Docker. Log diam = menunggu koneksi.
- Masih bawaan Mandarin di server lama: sapaan saat konek (gagal diucapkan suara id-ID → diam) dan balasan wake word dari cache (`我在这里哦！`) → bereskan (`wakeup_words`, `enable_wakeup_words_response_cache`, teks sapaan) kalau server lama dipakai lagi. Peringatan `data/.mcp_server_settings.json` tidak ada = aman.

**Langkah 7 — tes lewat laptop (5 Des)**
- OTA `http://10.42.0.1:8003/xiaozhi/ota/` → *"OTA接口运行正常，向设备发送的websocket地址是：ws://10.42.0.1:8000/xiaozhi/v1/"* ✓.
- Halaman tes = modul **`main/digital-human`** (dari ZIP repo) di **`D:\digital-human`**, disajikan `python -m http.server 8006` → `http://127.0.0.1:8006/index.html` (mic hanya diizinkan di localhost). Kolom OTA di ⚙ → tombol 拨号. Kamera + mic mode auto menyala sendiri; UI Mandarin.
- Rantai lengkap jalan: *"Halo, kamu bisa denger aku nggak?"* → *"Bisa banget, aku denger kok. Ada yang bisa kubantu, Raihan?"*; pertanyaan emas → *"…aku belum punya akses ke data harga emas hari ini…"* (sebelum plugin).
- **Jeda jawab ±8–12 dtk** (server resmi ±0,65 dtk). Tes 8e: LLM memanggil tool dalam ±1 dtk tapi suara pertama ±10 dtk sesudahnya → hambatan utama kemungkinan **Edge TTS**. Rantai ini kemudian digantikan Gemini Live (8b–8c).
- STT: "Halo, kamu…" sempat didengar **"Halo, komentar."** dan dipecah VAD jadi dua ucapan.

**Langkah 8 — harga emas (5 Des; sisi server selesai)** → [ADR 0011](../decisions/0011-sumber-harga-emas-hp-lapor.md)
- `logammulia.com` menolak server (**Akamai 403 Access Denied**: alamat lama maupun `/harga-emas`, `curl` maupun Chromium headless ber-UA jujur). Antam tidak punya API developer. Tidak ditembus. → **HP (Artharium) melapor, server jadi pusat data**, database di mini PC.
- Galeri24 terbaca server (0,5 dtk) dan jadi cadangan berlabel. 5 Des: Antam 1 g di Galeri24 **Rp2.579.000** vs harga dasar Logam Mulia **Rp2.540.000** (07.18 WIB) → tidak bisa jadi patokan.
- Layanan **`harga-emas` v0.2.0** (`server/harga-emas/`, detail di README-nya): Python + Playwright, SQLite `~/xiaozhi-server/harga-emas-data/harga.db`, port **8090**; `/harga?merek=&gram=`, `/harga/semua`, `/status`, `/ambil`, **`POST /lapor`** (token `LAPOR_TOKEN` di `~/xiaozhi-server/harga-emas.env`, chmod 600, tidak pernah ke repo/chat). Galeri24 dibaca terjadwal 06–18 WIB; situs yang menolak tidak dicoba ulang 12 jam.
- Plugin **`server/plugins/get_gold_price.py`** (di-mount ke `plugins_func/functions/`): memanggil `http://harga-emas:8090/harga`, mengirim kalimat siap ucap lewat `Action.RESPONSE` (tanpa LLM kedua; angka tidak bisa dikarang; dibaca "dua juta lima ratus…").
- Perbaikan atas Artharium: berat "1,000 gr" terbaca 1000 g (bukan 1 g); baris tabel dicocokkan dengan spasi apa pun (tab/baris baru).
- **Tes 8e ✅ (5 Des, halaman tes):** "Harga emas Antam satu gram hari ini berapa?" → `get_gold_price {'gram': 1, 'merek': 'antam'}` dalam ±1 dtk → jawaban cadangan Galeri24 (Rp2.579.000) lewat `Action.RESPONSE`, tanpa LLM kedua.
- Menunggu: Artharium `POST /lapor` (brief `docs/sessions/brief-artharium-lapor-harga.md`).

**Langkah 8b — uji Gemini Live (6 Des; arah baru)**
- Pemicu: komentar penonton EP 08 — Silent Project (Gemini + `google_search` "1 baris"; Gemini Live langsung di ESP32) dan itsobliv.ian (SearXNG lokal). Raihan ingin **kemandirian server**, jadi laporan HP Artharium **ditunda**.
- Riset 6 Des (project `speaker-ai-server`): `gemini-2.5-flash` dimatikan 1 Des. **Search grounding** Gemini 3 ke atas = 0, Gemini 2/2.5 = **1.500/hari**; **Live API** RPM & RPD tanpa batas (TPM 65K; 2.5: 1M). Search di 3.x/4 Live berbayar: 5.000/bulan gratis setelah billing, lalu $14/1.000.
- Tes terpisah `server/tes-live/` (Docker sekali pakai `python:3.12-slim-bookworm`, key dibaca dari `data/.config.yaml` read-only, tidak dicetak): `cek_live.py`, `tes_live.py`, `tes_suara.py`.
- **google-genai 3.x bawaannya API v1 → Live (WebSocket) HTTP 404.** Wajib `http_options={"api_version": "v1beta"}` (v1alpha juga jalan). Setelah itu 2.5 native audio dan 3.8 Live sama-sama tersambung.
- Hasil `gemini-2.5-flash-native-audio-preview-12-2025` + `google_search` (pertanyaan teks): "Halo…" → suara pertama **1,9 dtk**; harga Antam → **2,6 dtk**, Google "harga emas Antam 1 gram hari ini", jawab ***Rp2.540.000* dari logammulia.com** = situs Logam Mulia (rantai lama ±8–12 dtk). Harga 6 Des tidak berubah → uji ulang di hari harga berubah. Model ini berhenti 31 Mar 2027.
- Suara: bawaan model ternyata cewek; dites Charon, Orus, Puck, Achird → **Achird** (cowok, ramah) dipilih Raihan.
- Lanjutannya: relay berprotokol xiaozhi di mini PC (8c) → speaker tersambung tanpa mengubah firmware (langkah 9).

**Langkah 8c — relay Gemini Live (6 Des malam)** → kode & tambalan: [`server/relay/README.md`](../../server/relay/README.md)
- Relay = **salinan [5ch4um1/xiaozhi-server-nodejs](https://github.com/5ch4um1/xiaozhi-server-nodejs)** ("Xiaozhi Universal Relay", MIT, commit `e60ce48`, saran penonton) di `server/relay/`, service `relay` di `server/docker-compose.yml` (container `xiaozhi-relay`, port **3000**, volume `relay-data` untuk daftar perangkat). Berbicara protokol xiaozhi ke speaker dan Gemini Live ke Google → **firmware tidak perlu diubah**, cukup alamat OTA. Server xiaozhi lama tetap jalan di sampingnya.
- Rahasia: `~/xiaozhi-server/relay.env` (key Gemini disalin dari `.config.yaml` tanpa tampil + password dashboard diketik tersembunyi + token acak), dibuat `relay/buat_relay_env.py` lewat Docker sekali pakai, izin 600. Key AI Studio sekarang **53 karakter** (bukan format lama 39).
- Dashboard `http://10.42.0.1:3000/` (login password dashboard): perangkat baru muncul **pending** → Approve → baru dapat alamat WebSocket + token sendiri. Atur model/suara/persona per perangkat.
- Tambalan utama (tanda `[Raihan]`, tabel lengkap di README relay): Google Search di samping tool MCP; API `v1beta`; **`timezone_offset` satuan menit** (aslinya 28800 = maju 20 hari → 420 = WIB); persona Bahasa Indonesia; Achird + 30 suara; log tanpa token; tanpa password bawaan; CORS untuk halaman tes; sesi Gemini ikut ditutup saat perangkat putus; subtitle tidak terpotong di titik angka.
- **Tes halaman tes** (`D:\digital-human`, OTA diganti `:3000`): pending → approve → tersambung; Google Search + 3 tool MCP halaman tes jalan bareng. "Naik Rp15.000 pada 5 Des" benar (4 Des Rp2.525.000 → Rp2.540.000); harga hari ini Rp2.540.000 (kompas.com / kontan.co.id).
- **Uji jeda** (relay mencatat per giliran `GILIRAN`/`rincian`, tiap 30 dtk `AUDIO MASUK`; jeda = suara terakhir user → suara jawaban pertama):

| Putaran | Setelan | Jeda |
|---|---|---|
| A | bawaan | 5,6 / 12,9 / 18,8 / 26,8 dtk (makin lama) |
| B | thinking 0 (mic laptop & earphone) | 2,3–44,6 dtk acak. Audio masuk **1,00x waktu nyata**, antrean ke Gemini **0 KB** → jaringan & relay bersih |
| C | + VAD Gemini hening 500 ms, kepekaan HIGH (derau earphone rms ±90) | 5,3–43,2 dtk acak |
| **D** | **VAD relay** (`RELAY_VAD=on`: relay kirim `activityStart`/`activityEnd`, VAD Gemini dimatikan; ambang min 350, tahan 700 ms) | **1,7–2,5 dtk** tanpa Google, **3,3–3,8 dtk** dengan Google (+0,7 dtk tunggu hening). Pertanyaan panjang tidak terpotong |

- **Kesimpulan:** biang jeda = **deteksi selesai-ngomong otomatis Gemini** (transkrip user baru muncul 0–43 dtk setelah suara terakhir; sesudahnya suara jawaban menyusul 1–2 dtk). Thinking, jaringan, derau, gema bukan penyebab. Setelan di `environment:` relay → ubah compose + `docker compose up -d relay`, tanpa build.
- Temuan lain: tanpa earphone suara AI bocor ke mic laptop → AI menjawab dirinya sendiri; salah dengar "Antam" → "antem/khatam"; suara kecil memicu giliran ("うん", rms 879).
- **Putaran E–H2 (halaman tes + earphone)**, rincian di README relay: audio saat sesi dibuka ditampung; `tts stop` 0,3 dtk setelah suara habis; ambang VAD 600. **Panjang bunyi tidak membedakan kata dari batuk** → syarat ucapan 120 ms + **jawaban dibisukan kalau transkrip cuma bunyi** (`<noise>`, huruf non-Latin, hmm) dan ucapan ≤ 1,2 dtk; tool bawaan relay dimatikan. Sambungan Live putus sendiri ±10 menit (pesan 1008 menyesatkan) → sesi ditutup setelah **120 dtk tanpa ucapan**. Jam di persona basi → **tool lokal `waktu_sekarang`**. `/activate` 202 selama belum disetujui; WebSocket `auto`. Jeda dari akhir ucapan **2–5 dtk** (dengan Google/tool 4–7).
- Catatan persona (nanti): mengarang ingatan, menjanjikan fitur yang belum ada (musik/Bluetooth), angka emas beda antar sumber.

**Langkah 9 — speaker ke relay (6 Des malam, "tahap 3")**
- **Tanpa build/flash:** firmware punya halaman setelan WiFi (komponen `78__esp-wifi-connect`, `show_ota_config = true` di `main/boards/common/wifi_board.cc`) dengan kolom **Custom OTA URL** di tab *Advanced*, disimpan di NVS `wifi/ota_url`; kosong = `CONFIG_OTA_URL` bawaan (`https://api.tenclass.net/xiaozhi/ota/`). Masuk: restart speaker, tekan **BOOT sekali** saat masih "menyambung" (`kDeviceStateStarting`) → AP **`Xiaozhi-XXXX`** → buka **`http://192.168.4.1`**.
- Isi: **`http://192.168.18.79:3000/xiaozhi/ota/`** — speaker tetap di WiFi rumah (IP mini PC dikunci DHCP reservation), tidak perlu hotspot.
- Lalu: kode aktivasi di OLED → Approve di dashboard (Xiaozhi Devices + MCP Devices, centang MCP speaker di Config) → tes suara.
- **Jalan pulang utama:** kosongkan kolom Custom OTA URL → Save → restart (speaker masih terdaftar di xiaozhi.me). **Cadangan:** `D:\VScode\esp-backup\xiaozhime-v2.6.0-hijason.bin` → `write-flash 0x0 <file>` (menimpa seluruh flash termasuk WiFi).
- **WPA3:** kalau speaker gagal konek ke hotspot, turunkan hotspot ke WPA2.
- **Uji pertama (19.54):** tersambung & approve jalan, tapi jawaban berkali-kali **batal sebelum bunyi**: bunyi pendek 0,2–0,4 dtk keras (rms 1.500–2.600, Raihan diam) saat jawaban disiapkan → dianggap user ngomong lagi; transkripnya cuma bunyi → dibisukan. Derau ruang ber-AC lewat mic speaker rms ±350 (earphone ±90).
- **Perbaikan:** syarat **400 ms** saat menunggu jawaban (utama), pengali derau 2,5, reset VAD kalau audio berhenti, setengah-dupleks + ekor 800 ms (pengaman). Rincian di README relay.
- **Uji kedua (20.06):** 7 giliran dijawab utuh (jam tepat, Antam & skor bola lewat Google, obrolan), 1 `<noise>` dibisukan, 30 dtk diam tanpa giliran palsu; jeda dari akhir ucapan **2,6–4,6 dtk**.
- **Fakta firmware:** mic **tidak dikirim selama speaker bicara** (audio masuk 20,8 dtk = jendela 42,8 − AI bicara 22,0) → menyela hanya lewat wake word. Sempat disimpulkan sebaliknya — keliru.
- **Belum dites:** menyela pakai "Hi, Jason", jawaban panjang, volume lewat MCP speaker (centang di Config). Pantau ambang yang sempat 2.032 (derau 813) dan kemungkinan speaker restart sendiri ±19.54.30 (cek log serial kalau terulang).

**Langkah 10 — uji & tuning di speaker (8 Des sore)** → rincian tambalan relay: [`server/relay/README.md`](../../server/relay/README.md)
- **Suara Orus** (menggantikan Achird): dipilih dari audisi 16 suara cowok bawaan Gemini Live — sampel `content/Footage/EP #10/Pengisi Suara Speaker/` (skrip `server/tes-live/sampel_suara.py`, kalimat gue/lu sama, volume disamakan); Achird & Orus dicoba langsung di speaker, Orus "lebih enteng, cocok buat gue/lu". Dipasang di Voice Override perangkat (dashboard) + `GEMINI_VOICE=Orus` di compose.
- **Persona perangkat** (dashboard → Config → System Prompt): nama **Dexter**, gaya **gue/lu**, "kalau ditanya nama, jawab Dexter" (persona lama aku/kamu + "nama masih rahasia" disalin dulu ke Notepad). Konsisten gue/lu, juga saat diminta pindah ke bahasa Inggris. Sebelum rekaman wake word dibuang, dipanggil "Hi Jason" dia nyeletuk sendiri *"Waduh, salah nama nih, gue Dexter!"*.
- **Tidur sendiri:** `RELAY_IDLE_CLOSE_S=60` (dari 120) ✓.
- **Tutup mic lewat ucapan:** tool lokal relay `akhiri_percakapan` + aturan di persona. Uji 1: pamit dua kali (balasan tool menyuruh pamit lagi), jeda ±2 dtk, dan perangkat baru melepas sambungan ±5,6 dtk setelah ditutup → diperbaiki: satu pamitan saja, tutup 0,8 dtk setelah suara terakhir, diputus paksa kalau 0,5 dtk belum dilepas (firmware langsung idle saat sambungan putus — `websocket_protocol.cc`), pamitan tidak ikut dibisukan ✓.
- **Nyela pakai wake word:** abort dari perangkat dulu diteruskan ke Gemini sebagai `turnComplete` kosong → `1007 invalid argument` → sesi mati, speaker putus ±10 dtk (2× kejadian). Sekarang sisa jawaban dibuang di relay, sesi jalan terus ✓. Touch 1 (tahan) juga menghentikan bicara (bawaan firmware). **Menyela pakai suara ("oke cukup") tidak bisa**: firmware tidak mengirim mic saat bicara, dan tanpa jalur referensi output speaker tidak ada AEC (`USE_DEVICE_AEC` hanya untuk board ber-codec) → masuk daftar komponen proper.
- **Rekaman wake word** dulu ikut diteruskan ke Gemini → salah transkrip (huruf Thai), dipecah VAD jadi 2 ucapan (jawaban terpotong sendiri), sapaan makan 3,8–6,2 dtk. Relay membuang audio sebelum pesan `listen` pertama; lalu firmware **`CONFIG_SEND_WAKE_WORD_DATA=n`** → firmware memutar bunyi **"ting"** saat siap dengar, mic baru aktif setelah bunyinya selesai ✓. Dexter tidak menyapa lagi saat dipanggil (keputusan Raihan).
- **Aturan bisu dipersempit:** transkrip input Gemini **terpisah** dari pemahaman modelnya — ucapan pendek ("makasih", "iya iya") sering ditranskrip `"."`, `<noise>`, atau huruf Jepang/Thai padahal modelnya mengerti (jawabannya cocok: "Sama-sama!", tool tutup mic dipanggil). Transkrip berhuruf asing tidak lagi dibisukan; `<noise>`/kosong/gumaman (termasuk うん) masih. Opsi `RELAY_MUTE_NOISE=off` (bisu mati total) dibahas, **belum dipakai** (pilihan Raihan).
- Masih terlihat: jeda 2–7 dtk dari akhir ucapan; Dexter **mengarang aksi** ("gue cek WiFi… lancar jaya" tanpa tool); `Unknown message type: abort` di log serial (relay mengirim `abort` yang tidak dikenal firmware — tidak berbahaya); subtitle pamitan kadang terpotong (`<< lagi!`) karena teksnya keburu dibuang aturan bisu sebelum pengecualian tool tutup mic.
- Log relay uji 8 Des: `content/Footage/EP #10/Log relay/`.

**Langkah 10b — muka OLED Dexter (8 Des malam)** → kode: `firmware/xiaozhi-esp32/main/boards/bread-compact-wifi/dexter_display.cc`, relay: [`server/relay/README.md`](../../server/relay/README.md)
- **Desain (keputusan Raihan):** kanvas penuh 128×64 tanpa bar status; jam hanya saat diam, ikon WiFi hanya saat putus, baterai lewat pop-up bawaan; subtitle tidak tampil (EP pakai caption). **Diam** = jam besar Inter Regular 20×24 (garis 3 px, dipilih dari 3 font tipis) + mata tidur, layar diredupkan (kontras 0x20, aktif 0x80), angka **gulir turun** 450 ms tiap ganti menit (dipilih dari gulir vs flip), grup digeser 2 px tiap menit (anti burn-in). **Dengerin** (juga saat menyambung) = mata bulat 26×40, kedip acak 2,5–6 dtk. **Mikir** (termasuk googling) = mata 24×28 melirik ke atas, gerak kiri-kanan + titik berjalan. **Ngomong** = mata bulat mantul ±2 px berirama (belum ikut level suara asli); **senyum** (busur ∩) kalau relay mengirim emosi ceria. Layar teknis (boot, setelan WiFi, aktivasi, error, notifikasi volume 3 dtk) = UI bawaan. *(Volume sejak 9 Des: popup sendiri, langkah 10c.)*
- **Implementasi:** `DexterDisplay` membangun UI bawaan lalu menumpuk lapisan muka layar penuh di atasnya. Muka dipilih dari `GetDeviceState()` + emosi (`thinking` / ceria / lainnya) + pesan sistem (peringatan). Timer LVGL 50 ms (20 fps); kontras lewat perintah SH1106 0x81. Sebelum build, kode dicek kompilasi g++ di VM laptop (header LVGL 9.5 & display xiaozhi asli, header ESP-IDF tiruan): nol error/warning.
- **Fakta port LVGL monokrom** (esp_lvgl_port, RGB565): **hitam = piksel nyala**, putih = mati; render mode FULL → layar penuh 1 KB dikirim tiap refresh (bukan cuma area yang berubah). Layar diam = tidak ada kiriman.
- Firmware tidak punya keadaan "mikir" (tetap `listening` sampai suara jawaban datang). **Googling tidak bisa dideteksi duluan:** kata kunci Google sampai ke relay ±10 dtk setelah jawaban mulai (log 8 Des 15.29, "harga bitcoin") → mikir & googling satu muka.
- **Relay** (`RELAY_MUKA=on`): kirim `{"type":"llm","emotion":...}` — `thinking` saat VAD relay memutuskan user selesai ngomong; `neutral` saat suara jawaban mulai / user ngomong lagi / giliran dibisukan; `happy` saat subtitle yang sedang dijadwalkan berisi kata ceria (`RELAY_SENYUM_KATA`, cocok kata utuh: "siap" ≠ "siapa"; tawa haha/hehe/wkwk) atau saat `akhiri_percakapan`. Uji 22.52: emosi keluar di momen yang pas ("mantap", "seru" → senyum; pamitan senyum).
- **Kunci mikir** (`RELAY_KUNCI_MIKIR=on`, pengaman 15 dtk): uji 22.55 — bunyi 0,6 & 0,4 dtk saat Dexter googling memotong jawaban 2×, sisa gilirannya `<noise>` → jawaban yang benar (sutradara Avengers: Doomsday) dibisukan. **Keputusan Raihan:** kalimat terpotong karena dia diam = tanggung jawab dia; Dexter tetap menjawab apa yang sudah didengar (atau bilang kurang jelas). Jawaban setelah potongan tidak dibisukan lagi. Uji 23.07: `bunyi saat Dexter mikir diabaikan` muncul, tidak ada jawaban terpotong (ruangan sepi, AC saja).
- **Saran persona** (dashboard → Config → System Prompt; belum dikonfirmasi dipasang): *"Kalau ucapan user kedengeran kepotong atau kurang jelas, bilang aja kurang jelas dan minta diulang. Jangan nebak maksudnya."*
- **Menyela:** "Hi, Jason" bisa saat Dexter ngomong; saat mikir tidak bisa (`WAKE_WORD_DETECTION_IN_LISTENING` mati — sudah begitu sebelum kunci mikir). Touch 1 saat mikir = menutup obrolan (dilepas → idle), bukan menyela; saat ngomong, tahan touch 1 = bicara berhenti. **Koreksi 9 Des:** touch selama ini dibaca kebalik (TTP223 aktif HIGH, firmware mengira aktif LOW) — perilaku touch 1 di atas kemungkinan efeknya. Push-to-talk sudah dilepas (langkah 10c).
- Dexter **mengarang ingatan** (uji 23.07: "Masih ingat percakapan terakhir kita?" → "rencana liburan lu", lalu "film sci-fi"). Gemini Live mulai dari nol tiap sesi → urusan persona. *(Dijawab dengan ingatan otomatis + aturan relay, langkah 10c.)*
- Pantau: di awal sesi, potongan audio tampungan 0,3 dtk memicu `thinking`, lalu ucapan asli tetap lolos (23.07.31–34). Kalau suatu saat ucapan pertama setelah "ting" diabaikan, cek kunci mikir di jalur `putarTampungan`.
- Log uji: `content/Footage/EP #10/Log relay/` (22.52 & 23.07). Rekaman: before (3 shot layar lama) + momen flash + take mikir/senyum 2 angle (Raihan; dipindah ke `content/Footage/EP #10/`).

**Langkah 10c — ingatan, mic pelan, tombol & popup volume (8 Des larut – 9 Des dini hari)** → kode: `dexter_display.cc` + `compact_wifi_board.cc` (fork), relay: [`server/relay/README.md`](../../server/relay/README.md)
- **Ingatan Dexter** (`RELAY_INGATAN=on`; Raihan "maunya inget", pilih opsi ringkasan otomatis): giliran yang diputar dikumpulkan per sesi → saat sesi ditutup diringkas `gemini-3.5-flash-lite` (teks, 1 panggilan) jadi 0–5 catatan bertanggal di `/app/data/ingatan/<mac>.json` (volume `relay-data`, maks 40) → ditempel di bawah prompt sesi berikutnya. Uji: ingat obrolan 1 sesi sebelumnya ✓. Isinya obrolan pribadi: tidak ikut repo, cek dulu sebelum masuk konten.
- **Aturan percakapan di relay** (bukan di persona dashboard): ucapan kepotong/kurang jelas → minta diulang; yang diingat hanya dari bagian ingatan; jangan mengaku melakukan aksi tanpa tool yang berhasil; jangan ucapkan keterangan dalam kurung (uji 00.12: Dexter mengucapkan "(Tidak ada respon…)").
- **Suara pelan/jauh tidak tertangkap** (uji 23.09, harus teriak): suara pelan ikut terhitung derau → derau 1.109, ambang 2.773 (derau AC asli ±330). Derau sekarang = **persentil 20** rms frame saat diam (±6 dtk terakhir), `RELAY_VAD_MIN_RMS` 600 → 450, `RELAY_VAD_NOISE_MULT` 2,5 → 2,0. Simulasi 1/8 → 8/8; uji: derau ±300–365, ambang ±600–730, Raihan: "lebih baik sekarang". Kunci mikir hanya setelah ucapan ≥ 500 ms (`RELAY_KUNCI_MIKIR_MIN_MS`; sisa bunyi "ting" 0,2 dtk sempat mengunci kalimat pertama).
- **Tombol (keputusan Raihan):** BOOT = mic, touch 2 (GPIO 40) = volume naik, touch 1 (GPIO 47) = volume turun; push-to-talk dilepas. Tekan = ±10, tahan = jalan terus tiap 150 ms setelah ±450 ms (timer `esp_timer` sendiri, berhenti saat dilepas). Batas 0/100 tetap memunculkan popup.
- **Popup volume:** awalnya dirancang di kiri → dipindah ke **tepi kanan dan dibuat tipis** (permintaan Raihan). Kapsul 6 px (x 119–124, y 5–50) dengan isi naik/turun halus, ikon speaker 8×7 di bawahnya (dicoret di 0; font ikon gambar sendiri `font_ikon_dexter.c`), masuk dari kanan ±300 ms, hilang 1,5 dtk setelah perubahan terakhir; tampil di atas muka maupun UI bawaan. Layar memantau `output_volume()` tiap frame → perubahan lewat suara/MCP ikut memunculkan popup. Cek sebelum build: kompilasi g++ dengan header tiruan + 10 uji simulasi logika tombol ✓.
- **Touch TTP223 = aktif HIGH.** Flash pertama: sekali tap volume lari sampai mentok, dan saat nyala volume turun sendiri ke 0 (kedua touch dianggap "ditekan" terus). Penyebab: `Button` bawaan xiaozhi menganggap aktif LOW (cocok untuk push button) → jari nempel dibaca "lepas", jari diangkat dibaca "tekan". Bukti di log: lari turun berhenti persis saat touch 2 **disentuh**. Fix `TOUCH_ACTIVE_HIGH true` di `config.h` ✓.
- **Volume & lampu lewat suara:** tool MCP firmware baru sampai ke Gemini setelah perangkat di-**Approve** di tab *MCP Devices* **dan** dicentang di Config → *Expose Tools from MCP Devices* (Raihan). Uji 01.10: "volume kamu berapa" → 70; "turunin ke 50" → 50 + popup; "naikin volume" → Dexter tanya "ke berapa?" → 100; lampu nyala/mati ✓.
- **Layar teknis Dexter** (build kelima, kode jadi 9 Des 01.xx, **belum di-flash/dites**): Raihan lapor layar saat baru nyala masih tampilan lama xiaozhi. Penyebab tambahan: notifikasi "Terhubung ke <WiFi>" berlaku 30 dtk, jadi muka sempat tertahan sampai ±30 dtk setelah WiFi nyambung. **Desain (pilihan Raihan):** "Dexter bangun tidur" yang seirama dengan muka — mata bulat yang sama (lebar 26, x 45/83, y tengah 23) **melek pelan-pelan** 1 px/frame sepanjang boot (merem 3 → nyari WiFi 8 → nyambung WiFi 12 → WiFi nyambung 16 → ngecek update 20 → nyambung server 26 → muka diam) + **satu baris teks santai** di bawah (font teks bawaan 14 px, y 46), halaman bergantian tiap 2,2 dtk. Setel WiFi: "Setel WiFi dulu" → "Sambung HP ke" → SSID → "Buka 192.168.4.1" (diambil dari pesan bawaan). Aktivasi: kode ≥ 4 digit dapat halaman sendiri. Peringatan saat jalan normal: mata lemes (6 px). Notifikasi hanya berlaku di state tempat dia muncul, dan saat muka aktif maks 3 dtk. Teks santai + tinggi mata ada di tabel `kTeksSantai` (gampang diganti). Cek sebelum build: kompilasi g++ + 12 uji simulasi teks/mata ✓.
- **Uji 1 layar teknis (9 Des siang): speaker restart terus** (boot loop) → rollback ke build keempat. Dugaan pertama (tumpukan `sys_evt` 4 KB habis saat event WiFi) **salah**; perubahan itu tetap dipakai (setter cuma mencatat + `perlu_refresh_`, `Refresh` di `OnFrame` task LVGL) karena lebih aman.
- **Penyebab asli (dari log Raihan 12.49):** `Guru Meditation ... LoadProhibited` di task LVGL ±50 ms setelah `Assets: Refreshing display theme...`, backtrace `lv_draw_label → lv_text_get_width → lv_font_get_glyph_dsc → (fungsi acak)`. Label layar teknis diberi font tema **secara lokal** (`lv_obj_set_style_text_font(tek_label_, theme->text_font()->font())`). Font tema = `LvglBuiltInFont`, yang menyimpan **salinan** `lv_font_t` di objek heap; saat aset memasang font teks sendiri (`LvglDisplay::SetTextFont`), objek lama dihapus → pointer di style label menggantung → LVGL memanggil `get_glyph_dsc` dari memori bekas → crash, berulang tiap boot. Label UI bawaan aman karena mewarisi font dari layar yang di-rebind `SetTheme`. **Perbaikan:** label layar teknis tidak diberi font lokal (mewarisi dari layar); pemotong teks mengambil font saat itu juga lewat `lv_obj_get_style_text_font`. Kompilasi + 12 uji ✓. **Uji 2 di speaker (9 Des 13.1x): berhasil** (Raihan: "udah berhasil").
- Masih terlihat: ucapan pendek kadang ditranskrip huruf Thai ("นี่ คือ", "อืม" — yang kedua dibisukan); `Unknown message type: listen/abort` di log serial (tidak berbahaya). Relay kecil sudah di repo tapi **belum di-deploy**: gumaman `嗯` ikut dibisukan, peringatan "MCP tools not discovered" dibatalkan kalau tool sudah masuk.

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
- **VAD** (voice activity detection) = penentu kapan orang mulai/selesai ngomong ≈ squelch di radio HT / debounce tombol: terlalu peka = motong, terlalu malas = nunggu lama. VAD otomatis Gemini Live tidak andal untuk audio kita (jeda acak 5–43 dtk); VAD sederhana di relay (energi suara + tahan 0,7 dtk) bikin stabil 2–4 dtk.
- **Ukur dulu, baru ganti setelan:** thinking & setelan VAD Gemini ternyata bukan penyebab; pengukur `AUDIO MASUK` (1,00x, antrean 0 KB) langsung menghapus tersangka jaringan.
- `timezone_offset` di jawaban OTA xiaozhi bersatuan **menit** (420 = WIB), bukan detik.
- **Panjang bunyi tidak membedakan kata dari batuk** ("Ya" 120 ms, batuk 500 ms). Yang membedakan = isi: transkrip Gemini sendiri (`<noise>`, huruf non-Latin) dipakai sebagai saringan ≈ cek CRC setelah frame diterima, bukan menebak dari panjang frame.
- **Sambungan Gemini Live umurnya ±10 menit**; diputus dengan pesan 1008 yang menyesatkan (seolah masalah key). Sesi panjang perlu *session resumption*.
- **Transkrip ≠ yang dipahami model.** Gemini Live punya penulis transkrip input terpisah yang lemah di ucapan pendek ("makasih" → ".", "iya iya" → いいよ) padahal modelnya mengerti. Jangan memutuskan "ini cuma bunyi" dari transkrip saja (≈ menilai isi frame dari LED aktivitas).
- Gemini Live menolak `turnComplete` kosong saat sedang menjawab/googling → `1007 invalid argument` → sesi ditutup (bukan masalah key).
- Menutup WebSocket dengan sopan butuh balasan perangkat (firmware butuh ±5,6 dtk); kalau perlu cepat, putus paksa — firmware langsung idle begitu sambungan putus.
- Menyela pakai suara butuh **AEC dengan jalur referensi** dari output speaker; tanpa itu mic mendengar suara speaker sendiri (≈ ukur arus tanpa titik referensi ground).
- Info yang berubah (jam) jangan ditanam di prompt awal sesi — sediakan tool yang membaca nilai saat ditanya (≈ baca RTC tiap kali, bukan nilai saat boot).
- **LVGL di OLED monokrom** (esp_lvgl_port, RGB565): warnanya terbalik — hitam = piksel nyala. Mode FULL mengirim seluruh framebuffer 1 KB lewat I2C tiap refresh, jadi animasi dibatasi ±20 fps dan layar diam tidak membebani bus.
- Font LVGL bisa dibuat sendiri dari bitmap: `lv_font_fmt_txt` 1 bpp, bit dirapatkan MSB dulu tanpa padding per baris.
- File baru di folder board ikut build otomatis (`file(GLOB)` di `main/CMakeLists.txt`), karena `scripts/build.py` selalu `reconfigure`.
- Cek kompilasi di luar ESP-IDF: header asli + header ESP-IDF tiruan, `g++ -fsyntax-only` ≈ uji modul di breadboard sebelum masuk PCB — kesalahan API ketahuan tanpa bolak-balik build.
- **Kunci mikir** ≈ debounce panjang setelah tombol dilepas: sekali "selesai ngomong" diputuskan, bunyi sesudahnya diabaikan sampai jawaban keluar.
- **Style LVGL menyimpan pointer font mentah.** Font tema xiaozhi bisa diganti saat aset dimuat (objek lamanya dihapus) → label yang fontnya diset lokal ke font tema jadi menunjuk memori bekas → crash saat digambar (≈ pointer ke buffer yang sudah di-`free`). Label yang pakai font tema: biarkan mewarisi dari layar. Font milik sendiri (`font_jam_dexter`, `font_ikon_dexter`) aman karena statis.
- Baca backtrace dari atas ke bawah: baris paling bawah = asal (task LVGL), baris atas = tempat meledak. Fungsi "nyasar" di tengah (lambda `Application::Initialize` dipanggil dari `lv_font_get_glyph_dsc`) = tanda pointer fungsi diambil dari memori rusak, bukan bug di fungsi itu.
- Callback dari ESP-IDF jalan di task bertumpukan kecil (event WiFi `sys_evt` 4 KB, timer `esp_timer` 3,5 KB) — kerja berat sebaiknya dipindah ke task sendiri (sekarang begitu), meski bukan penyebab boot loop 9 Des.
- **Touch TTP223 aktif HIGH**, push button biasa aktif LOW. Polaritas salah = jari nempel dibaca "lepas" (volume lari sendiri).
- **WakeNet vs MultiNet:** WakeNet = model yang dilatih khusus untuk satu kalimat (≈ IC dedicated); MultiNet = pengenal perintah umum yang diprogram pakai teks (≈ MCU general) — fleksibel, tapi skor deteksinya lebih tipis. WakeNet kalimat sendiri = jasa berbayar Espressif (>20 ribu rekaman).
- **Threshold ≈ ambang komparator:** kalau skor panggilan asli cuma sedikit di atas batas, geser ambang tidak menambah SNR. Ukur dulu salah nyaut saat idle. Bedakan "kebangun sendiri saat idle" (urusan wake word) dari "nyautin obrolan sekitar saat sesi aktif" (urusan relay).
- **Partisi `assets` berisi model suara.** Ganti wake word = assets berubah → backup/rollback harus seluruh flash, bukan cuma partisi app.
- `build.py` menggabung setelan: `config.json` board dulu, opsi CLI belakangan dan **menang** (≈ `#define` yang ditimpa header terakhir).
- SDK Configuration Editor VS Code sempat menulis `CONFIG_IDF_INIT_VERSION="$IDF_INIT_VERSION"`; ditulis ulang otomatis saat build. `sdkconfig.old` = cadangan otomatis editor.
- **Build gagal tanpa satu file pun dikompilasi** = gagal di tahap configure. Restart VS Code melepas file/proses yang kekunci, tapi log error-nya hilang — ambil error pertama dulu (`Ctrl+F` → `error`), baru restart. Tutup monitor sebelum Build/Flash.
- **`index.lock` git ≈ mutex:** dibuat saat git menulis index, dihapus saat selesai; proses mati di tengah = mutex nyangkut → semua `add`/`commit` ditolak. Cek tidak ada proses git (`Get-Process git`), baru hapus filenya.
- `errno=11` (EAGAIN) saat kirim = buffer TCP penuh (≈ FIFO TX UART yang tidak dikuras); `errno=104` = sambungan diputus dari seberang.
- **Klien tidak resmi hidup di belas kasihan server.** Spotify bisa menolak audio key / login dari sisinya tanpa ada yang berubah di perangkat (≈ modul seluler yang tiba-tiba ditolak operator karena firmware-nya bukan versi tersertifikasi). Tes dulu di perangkat yang gampang (mini PC) sebelum porting ke ESP32.
- **Ctrl+Z ≠ Ctrl+C.** Ctrl+Z membekukan program (≈ MCU di-halt debugger: masih hidup, masih pegang resource → Soloist menolak dijalankan lagi "another session is running"); `fg` untuk lanjut. Ctrl+C baru benar-benar berhenti.
- **Null sink + monitor ≈ probe di test point.** PipeWire bisa bikin speaker virtual; suaranya tidak bunyi di mana-mana tapi bisa direkam dari `.monitor`-nya — tes audio tanpa speaker fisik.
- **Dua pengumum mDNS di satu IP rebutan UDP 5353** (avahi-daemon vs pengumum bawaan librespot/Soloist) → perangkat tidak muncul di HP (≈ dua master di satu bus).
- **Layanan user butuh linger.** PipeWire & Soloist milik user `ai-server`; tanpa `loginctl enable-linger` keduanya mati begitu SSH ditutup (≈ task yang ikut mati saat serial monitor ditutup).
- **Sesi Gemini Live ditutup Google kalau ±2 menit tanpa input** (`1008 client inactivity`) — wajar saat musik; relay membuka sesi baru saat user memanggil lagi.
- **Limiter look-ahead ≈ current limit + FIFO:** sinyal ditunda 5 ms, jadi puncak sudah kelihatan sebelum keluar dan gain diturunkan halus duluan, bukan dipotong (clipping = pecah). Limiter cuma menjaga sisi digital; amp, speaker, dan suplai tetap bisa pecah atau brownout kalau musik keras terus-terusan.
- **Bandingkan kenyaringan pakai rms "aktif"** (hening tidak dihitung). Bicara banyak jedanya, musik rapat: rms biasa bikin suara bicara kelihatan lebih pelan dari aslinya.
- **Font LVGL kedua di file yang sama** lebih aman daripada menambah glyph ke font yang sudah dipakai: `line_height`/`base_line` font lama tidak berubah, jadi popup volume tidak bergeser.
- **Modul layar yang cuma bergantung ke LVGL bisa dirender di PC** (LVGL dikompilasi native + buffer RGB565 → PNG) ≈ uji modul di breadboard sebelum masuk PCB: tata letak dan bit font dicek sebelum flash.
- **`file(GLOB)` CMake dibaca saat configure.** File sumber baru → harus reconfigure (`scripts/build.py`); `idf.py flash` saja tidak memungutnya (link error).
- **Prompt terminal = tanda lagi di mana:** `ai-server@ai-server:~$` = mini PC (SSH), `PS C:\...>` = laptop. `diff` di PowerShell = alias `Compare-Object` (membandingkan teks argumen, bukan isi file); `scp` yang dijalankan dari mini PC menganggap `D:` nama host.
- **`docker stats --no-stream`** = task manager sekali foto per container (RAM/CPU). Dasar memutuskan mau dimatikan atau tidak.

---

## 6. Urutan kustomisasi besar

Dua fondasi memblokir hampir semua keinginan: **(a)** build firmware sendiri — ✅ 1 Des · **(b)** server sendiri — ⏳ sedang jalan.

0. **Quick win hardware** (tanpa build): volume maksimal (tahan touch 2 sampai 100); pin GAIN MAX98357A (default 9 dB, langsung ke GND 12 dB, lewat 100 kΩ ke GND 15 dB); speaker ke box tertutup (perubahan paling besar per rupiah); rapikan mic, pendekkan jumper I2S, decoupling 100 nF + 10 µF di VDD INMP441.
1. ESP-IDF v6.1.1 — ✅ 22 Nov
2. Build xiaozhi identik — ✅ 1 Des
3. **Server sendiri** + plugin info terkini (harga emas, lalu berita) — ⏳ (lihat bagian 5)
4. **OLED custom** (mata/ekspresi, LVGL) — risiko rendah, paling kelihatan di kamera, latihan menavigasi codebase. ✅ 8 Des (muka Dexter, langkah 10b)
5. **Keputusan arsitektur mic** — sebelum box & daya final: tetap 1× INMP441 (2–3 m, tidak bisa disela) vs 2 mic / ES7210 (target 5 m + jalur referensi AEC).
6. **Stereo + EQ + box akustik final.** Stereo = 2× MAX98357A di satu bus I2S (SD_MODE satu Left satu Right) + output 2 channel; hanya berguna untuk musik.
7. **Daya final** — paling belakang (arus baru ketahuan setelah amp & driver final).
8. **Plugin musik** (YouTube via server dulu, Spotify menyusul), lalu **plugin MQTT** smart home sendiri.

Lalu jalur fisik: **protoboard** (wajib, untuk memastikan semua komponen jalan sebelum cetak PCB) → desain & cetak PCB (vendor lokal 2 layer, ±1 minggu) → solder PCB → casing → finishing → rilis open-source v1.0 → rakitan kedua untuk tutorial YouTube.

**Fase 3 (diubah 21 Des)** = breadboard → **PCB bolong** → **boks Tunebox** (EP 13–15; sejak 23 Des storytelling jadi format utama, POV kedua, `konten.md` bagian 11); seri build Dexter selesai di EP 15. Rencana 17 Des (EP 13 desain 3D, EP 14 PCB + solder, EP 15 reveal badan baru) batal; desain 3D & PCB cetak tidak masuk seri ini. Bahan: bagian 3 (*Kondisi rakitan breadboard* dan *Fase 3*).

### Spotify — hasil riset opsi A (15 Des malam)

Riset web + baca kode repo (firmware tidak diubah). Ringkasan sesi di `docs/devlog.md`.

- **Paket Indonesia** (spotify.com/id, 15 Des): Premium Lite **dihapus Mei 2026**; Standard Rp59.900/bulan (320 kbps, offline), Platinum Rp119.900 (≤3 akun, lossless), Student Rp29.900 (mahasiswa terverifikasi). Spotify Connect tidak membedakan paket — cspot/librespot, Web API Player, dan Soloist cuma mensyaratkan akun Premium. **Dibeli: Standard, aktif 15 Des ±19.00** (promo 2 bulan; akun Raihan dibuat 2023).
- **cspot induk** (`feelfreelinux/cspot`) commit terakhir **12 Jul 2024**; laporan terbuka tanpa jawaban: #180 *Cannot fetch CDN Url* di ESP32-S3 (Mar 2026), #181 status library, #153 perangkat cspot tidak muncul di Web API. Yang masih dirawat = **salinan di squeezelite-esp32** (tambalan cspot sampai 7 Okt 2026, tanpa nomor versi), build-nya **ESP-IDF 4.3.5 / 4.4**.
- **Spotify vs keluarga librespot** (cspot pakai protokol yang sama — kesimpulan Claude): Nov 2025 lagu gagal diputar (fix librespot 0.8.0); **sejak akhir 2025 audio key ditolak di akun baru** (dibuat Des 2025–Mei 2026; akun 2017/2020 umumnya aman, satu akun 2024 ikut kena; librespot #1649, belum ada fix per Agt 2026); 10 Agt 2026 login5 `INVALID_CREDENTIALS` untuk login token, zeroconf tetap jalan.
- **Muat di firmware?** Flash: app 3.169.232 B dari 4.128.768 B → sisa **±937 KB**; `ota_1` 4 MB nganggur (direbut = ganti partition table = flash penuh). RAM internal minimum **±33 KB**: TLS sudah ke PSRAM (`MBEDTLS_EXTERNAL_MEM_ALLOC=y`), tapi buffer WiFi/lwIP & alokasi ≤1 KB (`SPIRAM_MALLOC_ALWAYSINTERNAL=1024`) tetap internal, cspot menambah 2–3 koneksi TCP + server HTTP zeroconf + mDNS → risiko besar. **ESP-IDF 6 = Mbed TLS 4** (kebanyakan API kripto lama dihapus, diganti PSA Crypto) → kripto `bell` harus di-port. Komponen mDNS belum ada. `esp_audio_codec` sudah punya decoder Vorbis. Output simplex **24 kHz mono**; `AudioService` cuma menerima paket Opus (belum ada pintu PCM) → perlu jalur baru + downmix/resample 44,1 kHz stereo + aturan rebutan dengan suara Dexter. CPU belum diukur.
- **"Dexter, puterin lagu X"** = tool relay `putar_lagu` → Web API `GET /search` (maks 10; `best_match=true` sejak Des 2026) → `GET /me/player/devices` → `PUT /me/player/play?device_id=…`. Development Mode **berganti nama jadi tier Personal (Des 2026)**: pemilik app wajib Premium, pemilik + 5 user, non-komersial, kuota dihitung per akun developer (Jul 2026), endpoint Player tersedia (akun yang dikendalikan juga harus Premium). **Refresh token habis 6 bulan sejak login** (semua app sejak 20 Jul 2026) → relay harus bisa minta login ulang. OAuth = login sekali di browser; relay menyimpan refresh token (≈ kunci cadangan) untuk bikin token akses 1 jam. Mode ZeroConf cspot baru terdaftar ke server setelah HP nyambung + laporan #153 → tool bisa tidak menemukan Dexter.
- **Interaksi:** tanpa jalur referensi → AEC mati. Hi Dexter (MultiNet lewat AFE) tetap aktif saat state speaking (`IsAfeWakeWord()`), tapi lawan musik keras belum dites → MVP: BOOT/touch = stop musik + volume musik lebih pelan; proper = codec dengan loopback (EP 12). Volume tombol/MCP otomatis berlaku ke musik. OLED: perlu muka "dengerin musik" (`dexter_display.cc` + sinyal relay).
- **ToS:** User Guidelines Spotify melarang reverse-engineering, mengakali teknologi Spotify, dan merekam/mentransfer konten; sanksinya akun disuspend/diputus tanpa refund.
- **Developer Policy Spotify (dicek 16 Des):** bagian III no. 3 melarang SDA atau asisten yang membuat user mengendalikan Spotify lewat suara (versi berlaku 15 Mei 2025: "voice-enabled SDA"; versi 7 Jan 2027, juga untuk tier Personal: "agent or assistant (including any AI agent or AI assistant)"). Tool `putar_lagu` (Web API, dipicu suara lewat Gemini Live) masuk kategori ini; Soloist yang dipilih dari HP (Connect biasa) tidak. Sanksi pasti belum dicek (paling mungkin akses developer / API key). Dugaan Claude: ini alasan DIY "AI + Spotify lewat suara" jarang; padanan terdekat yang ditemukan: Home Assistant Voice PE + Music Assistant.
- **Musik kalau Dexter dijual (dicek 16 Des):** jalur sekarang tidak bisa ikut dijual — Soloist: tiap pengguna wajib bikin API key sendiri dan binary tidak boleh disebar ulang. Jalur resmi = program Commercial Hardware Spotify: hanya untuk **perusahaan** (bukan perorangan), tiap produk disertifikasi + perjanjian distribusi; partner wajib eSDK (bukan Web API), **dilarang bikin solusi suara & pencarian sendiri** (suara hanya lewat Alexa / Google Assistant). Jalan pintas sertifikasi: modul pihak ketiga pre-certified (Linkplay — program ACP; StreamUnlimited Stream2Go — ada paket Voice LLM OpenAI/Gemini) = chip tambahan di samping ESP32. Opsi yang dibahas: (1) jual kit, Spotify "bawa akun sendiri" (pembeli pasang Soloist + key sendiri, Dexter dipilih dari aplikasi Spotify; perintah suara ke Spotify tidak dijual; nama/logo Spotify tidak dipakai di jualan); (2) unit jadi + Spotify resmi lewat badan usaha + modul pre-certified; (3) musik yang bebas dikontrol suara: radio internet, podcast RSS, file lokal. YouTube jalur tidak resmi (F2) jangan dibawa ke produk jualan. Arah dipilih Raihan.

| Jalur | Lagu keluar dari Dexter | Ubah firmware | Akun baru | ToS | Perkiraan kasar |
|---|---|---|---|---|---|
| A: cspot di ESP32 | ✅ | besar (port + RAM) | kemungkinan ditolak | paling berisiko | mingguan, tidak pasti |
| B: Soloist di mini PC → relay | ✅ (Opus 24k mono) | kecil (muka musik) | jalan (klien resmi) | abu-abu ("transfer") | 2–4 sesi |
| C: Dexter cuma remote | ❌ (keluar dari HP/laptop) | tidak perlu | jalan | bersih | 1–2 sesi |

Soloist = klien Spotify Connect resmi tanpa layar (diumumkan 13 Agt 2026): Linux / Mac Apple Silicon / Windows x86_64, API key dari akun Premium, **build berlaku 90 hari** (wajib diperbarui), audio lewat PipeWire/PulseAudio (relay harus menangkap & meng-encode ke Opus), WebSocket API tanpa autentikasi → LAN saja.

**Rekomendasi Claude:** A **no-go untuk EP 11**; B jalur realistis kalau payoff "lagu keluar dari speaker Dexter" tetap dikejar. **Berikutnya:** tes librespot (zeroconf) di mini PC dengan akun Raihan → vonis A; lalu Raihan pilih jalur + isi EP 11.

**Tes 15 Des malam di mini PC (tanpa firmware):**
- **librespot:** image `giof71/librespot` (librespot 0.8.0, Docker `--network host`, zeroconf libmdns, output pipe ke file). Baru muncul di HP setelah avahi-daemon dimatikan (rebutan UDP 5353). Login OK (`Country: "ID"`), tapi **tiap lagu `error audio key 0 1`** → di-skip, output 0 byte. **Opsi A gugur untuk akun Raihan (dibuat 2023).**
- **Soloist 2.0.0.31** (build 15 Des 2026, `client expires in 89 days` → **berlaku s.d. ±15 Mar 2027**), terpasang `/usr/local/bin/soloist` (arsip `soloist_release_x86_64.tar.gz` dari panduan resmi). API key dibuat di dashboard developer (Soloist API Key), **belum disimpan di mini PC** (diketik ke sesi lewat `read -rs`). Soloist juga pegang UDP 5353 sendiri (`ss -ulpn`: `soloist` + `avahi-daemon`) → avahi dimatikan selama tes. Muter "To the Bone" (Pamungkas) real-time. Speaker bayangan `dexter_test` (`pactl load-module module-null-sink …`; paket `pulseaudio-utils` dipasang), direkam `parec -d dexter_test.monitor` → WAV 30 dtk 5,7 MB → `scp` ke laptop → **suara asli terdengar. Opsi B lolos tes kunci.**
- Sisa di mini PC: `/usr/local/bin/soloist`, `~/tes-spotify/` (sesi Soloist `soloist-data`, rekaman, arsip). Avahi aktif lagi, speaker bayangan sudah dilepas.

**Bagian 2 — musik keluar dari Dexter (15 Des 22.24):**
- **Mini PC:** avahi `disable --now` (jalan pulang `sudo systemctl enable --now avahi-daemon.socket avahi-daemon.service`, Soloist dimatikan dulu), linger, speaker bayangan permanen `dexter_music` (conf PipeWire, `object.linger`), `soloist.service` (`EnvironmentFile` `soloist.env`; `--device-name Dexter --pipewire-device dexter_music --data-dir ~/.local/share/soloist --ws 127.0.0.1:9090`; `Restart=on-failure`). Pairing sekali dari HP; saat pertama nyala "Dexter" baru muncul di HP setelah `systemctl --user restart soloist`.
- **Relay `r2-musik`** (`server/relay/musik.js` baru + tambalan `app.js`, `Dockerfile`, compose): Soloist lewat WebSocket (play/pause/skip), cari lagu lewat Web API token aplikasi (Client Credentials; app developer "Dexter" tier Personal, `SPOTIFY_CLIENT_ID/SECRET` di `relay.env`), `parec -d dexter_music.monitor` 24 kHz mono → encoder Opus relay → perangkat. Musik mulai setelah Dexter selesai mengumumkan; perangkat dalam keadaan "bicara" selama musik; wake word / BOOT (abort) = musik dijeda + sesi Gemini baru kalau sudah tutup; musik di-pause dari HP = Dexter berhenti. Info lagu untuk OLED lewat subtitle berawalan `#MUSIK` (`#MUSIK\n<1 main/0 jeda>\n<durasi ms>\n<posisi ms>\n<judul>\n<penyanyi>`, `#MUSIK\n-` = selesai) — firmware belum memakainya. Ikut ter-deploy: 2 perbaikan relay kecil yang tertunda (gumaman `嗯`, timer peringatan MCP).
- **Jalan pulang relay:** `cp ~/xiaozhi-server/docker-compose.yml.r1 ~/xiaozhi-server/docker-compose.yml` lalu `docker compose up -d relay` (image r1 masih ada; sumber lama `~/xiaozhi-server/relay.r1`).
- **Uji 22.24:** "Muterin lagu Hanidi" (salah transkrip) → `putar_lagu` → honeybee – Olivia Rodrigo → "Sip, putar honeybee…" → musik mulai 0,5 dtk setelah suara Dexter. Sesi Gemini ditutup Google ±2 menit (`1008 client inactivity`) → sambungan perangkat dibiarkan, musik jalan terus. **"Hi Dexter" tembus di atas musik** → musik berhenti → sesi Gemini baru → "Stop music" → `kontrol_musik stop`.
- **Feedback Raihan:** di volume penuh + GAIN MAX98357A ke GND, **musik masih lebih pelan dari suara Dexter** → minta musik dibuat full. Dugaan: Spotify menormalkan kenyaringan lagu dan `parec` men-downmix stereo → mono, sedangkan suara Gemini lebih keras. Rencana: penguat digital di relay (mis. `MUSIK_GAIN_DB` + limiter supaya tidak pecah), dites telinga.

**Bagian 3 — musik dikeraskan + layar musik (16 Des dini hari):**
- **Relay r3-keras** (`musik.js`: `buatPengeras`/`buatMeter`; `app.js` 3 tempat kecil):
  - Penguat digital `MUSIK_GAIN_DB` (6) + limiter look-ahead 5 ms (`MUSIK_BATAS_DBFS` −1, `MUSIK_LEPAS_MS` 200). Setelan lewat compose, tanpa build.
  - Log `MUSIK level 30 dtk` (masuk/keluar, tekanan limiter) + `GILIRAN … | suara Dexter rms … dBFS`. Rms "aktif": blok 50 ms di bawah −50 dBFS tidak dihitung.
  - Uji sinyal buatan 6/6: puncak −1,00 dBFS, potongan byte ganjil identik, CPU ±0,5% satu core.
  - Deploy: backup `relay.r2` + `docker-compose.yml.r2` → staging `baru-r3` → diff (musik.js 124 baris, app.js 5 potongan, compose 1+3 baris) → build → up. Jalan pulang: `cp docker-compose.yml.r2 docker-compose.yml` lalu `docker compose up -d relay`.
- **Hasil ukur (log 15 Des 23.44 – 16 Des 00.07):**
  - Suara Dexter rms −13,0 s/d −19,7 dBFS (umumnya −15 s/d −18), puncak ±0.
  - Musik sebelum dikuatkan −15 s/d −27 dBFS (puncak −2,5 s/d −9) → itu sebabnya kalah keras.
  - Sesudah +6 dB: −11 s/d −21 dBFS, puncak −1,0. Limiter menekan maks 4,4 dB, rata-rata ≤ 1,4 dB.
  - Raihan: musik "udah lebih kedengeran", tidak pecah.
- **Harga yang dibayar:** di musik keras Dexter "agak budeg" (wake word bersaing dengan musik lewat udara, SNR turun). Diterima Raihan. Kompromi cepat: `MUSIK_GAIN_DB` 3–4. Proper: AEC dengan jalur referensi (EP 12).
- **Layar musik** = build ketujuh (bagian 4). Tes 1–6 lolos, termasuk Hi Dexter tembus di atas musik volume tinggi.
- **Konten:** shot Spotify EP 11 1–5 terekam → dibedah sesi Claude Code. Kerangka di `content/episodes/ep-11.md`.
- **Bersih-bersih mini PC:**
  - Dihapus: `~/tes-spotify` (`soloist.wav` diselamatkan ke `content/Footage/EP #11/`; log librespot tidak tersimpan), image `giof71/librespot`, `baru-r3`, `docker-compose.yml.baru`.
  - `docker stats` 16 Des: relay 85 MiB, `xiaozhi-esp32-server` 106 MiB, `harga-emas` 42 MiB, keduanya CPU 0% → dua yang tidak dipakai **dibiarkan jalan** (keputusan Raihan; riwayat harga Galeri24 tetap terkumpul).
  - Mematikan permanen nanti lewat `profiles` di compose. `docker compose stop` saja kalah oleh `restart: always` setelah reboot.
- **Ide Raihan (belum dikerjakan):** ganti tampilan musik lewat suara + musik lanjut otomatis setelah disela (seperti Nest Mini saat ditanya di tengah lagu). Butuh relay melanjutkan Soloist setelah giliran selesai kalau musik dijeda karena wake word.
- **Pantau di log:** dua giliran tercatat `jeda` 14,5 dan 28,8 dtk padahal "dari akhir ucapan" 11,3 dan 3,0 dtk. Kemungkinan `jeda` (diukur dari suara mic terakhir) meleset di sekitar musik, karena mic tidak dikirim selama musik. Satu giliran memang lambat ±11 dtk.

**Bagian 4 — batasan & cara nulis musik di README (17 Des):**
- **Musik cuma bisa dimulai lewat Dexter.** `mulaiMusik` di `app.js` hanya dipanggil dari tool `putar_lagu` / `kontrol_musik`. Lagu yang dimulai dari aplikasi Spotify saja diputar Soloist di mini PC, tapi tidak diteruskan ke speaker (kesimpulan dari baca kode, belum dites di speaker).
- **Setelah musik jalan**, ganti lagu dari HP bisa (tes 16 Des). Pause atau pindah perangkat dari HP = musik di speaker berhenti.
- **Akibatnya untuk Developer Policy III.3:** jalur yang tidak kena larangan (pilih Dexter dari HP, tanpa suara) belum jalan sendiri di relay. Kalau nanti mau jalur itu, relay harus meneruskan musik juga saat lagu dimulai dari HP.
- **README publik** (`626b601`): root, `firmware/`, dan `server/` menyebut musik + layar musik + butuh Premium + batasan di atas, tanpa menyebut kontrol lewat suara. Penjelasan lengkap tetap di `server/relay/README.md`. Jangan tulis "pertama", dan jangan tulis "tinggal pilih Dexter di aplikasi Spotify".
- *Diperbarui 17 Des malam (Bagian 5):* lagu dari HP sekarang ikut keluar di Dexter (r4) → README depan boleh menyebut jalur pilih Dexter di aplikasi Spotify (langsung kalau Dexter bangun, setelah dipanggil kalau siaga). Kontrol lewat suara tetap tidak dipajang.

**Bagian 5 — musik lanjut sendiri + lagu dari HP (relay r4-lanjut, 17 Des sore):**
- **Satu antrean "musik tertunda"** (`musikMenunggu` di `app.js`), dua jenis:
  - *Perintah user* (`putar_lagu`, `kontrol_musik`, play dari HP saat Dexter bangun): mulai begitu Dexter selesai bicara (±0,9 dtk; play dari HP langsung).
  - *Lanjut sendiri* (disela "Hi Dexter"/BOOT, lagu dari HP saat siaga): mulai setelah hening `MUSIK_LANJUT_HENING_S` (**3 dtk**, pilihan Raihan) dihitung dari yang paling akhir: disela / perangkat mulai mendengar (`listen start`/`detect`), suara Dexter terakhir, akhir ucapan user. Tertahan selama Dexter atau user ngomong, Gemini menyusun jawaban, atau pamitan berjalan. Jaring pengaman: paling lambat 5 dtk sebelum `RELAY_IDLE_CLOSE_S`. Terukur ±3,3 dtk dari suara terakhir Dexter (3 dtk sejak speaker kembali mendengar).
  - **Batal:** stop; lagu lain / berikutnya / sebelumnya / lanjutin (diambil alih perintah biasa); Spotify pindah perangkat (`device_changed` aktif tidak → tidak di-`activate` balik); sambungan putus (mis. BOOT kedua = tutup mic).
  - **"Udah, makasih" / "tutup mic"** (`akhiri_percakapan`) saat musik tertunda → pamitan diputar, musik langsung lanjut (±0,6–0,9 dtk), mic tidak ditutup, sesi Gemini ditutup (status pamit direset; sesi baru saat dipanggil lagi). Suara telat dari sesi yang sudah ditutup relay dibuang (pilihan Raihan).
  - Sesi Gemini tertutup di tengah jeda → sambungan perangkat dibiarkan, sesi dibuka ulang **sekali**; tertutup lagi → musik langsung dilanjut.
  - Disela waktu Dexter masih mengumumkan lagu → lagunya ikut tertunda (dulu batal).
  - **Lagu dari HP:** pemantau event Soloist per sambungan. `musik.js` sekarang mengirim `status_berubah` (mis. paused → playing) dan mencatat kapan relay sendiri mengirim pause (event `playing` < 1 dtk setelahnya diabaikan). Dexter bangun → lagu langsung keluar. Dexter siaga → begitu perangkat menyambung (`hello`) relay mem-pause Soloist, lalu lanjut setelah hening. Potongan yang diputar selama siaga terlewat (dipilih ketimbang mem-pause lagu yang diputar saat siaga, karena HP langsung balik "paused"). Bangun otomatis dari siaga = tahap 2, butuh firmware.
  - Setelan compose baru: `MUSIK_LANJUT=on`, `MUSIK_LANJUT_HENING_S=3`, `MUSIK_DARI_HP=on`; `off` = perilaku r3 (jalan pulang tanpa build). Deskripsi `kontrol_musik`: jangan panggil "lanjut" sendiri.
  - Log baru: `MUSIK tertunda (…)`, `MUSIK tertunda batal (…)`, `MUSIK dari HP: …`, satu baris per event Soloist (selain posisi). Event Soloist yang terlihat di tes: `auth_state`, `playback_state`, `playback_changed`, `track_changed`, `queue_changed`, `command_result`, `device_changed`, `volume_changed`, `context_changed`, `options_changed`.
- **Firmware (dibaca 17 Des, fork `ac78a2f`, `HandleToggleChatEvent`):** BOOT saat speaking = `AbortSpeaking(None)` saja (kembali ke listening setelah `tts stop` dari relay); BOOT saat listening = `CloseAudioChannel` (sambungan ditutup). Wake word saat speaking/listening = abort `wake_word_detected` + langsung listening. Jadi **BOOT sekali = jeda lalu lanjut sendiri, BOOT dua kali = musik berhenti beneran.**
- **Uji tiruan (workspace Claude):** relay asli + Gemini, Soloist, `parec`, dan perangkat tiruan (mic Opus 16 kHz, Opus 24 kHz yang diterima di-decode), tanpa API key. `node_modules` dipinjam dari image r3 (`docker exec … tar` → `scp` ke `server/relay/tmp/`) karena npm diblokir di workspace & VM laptop. Hasil akhir: utama **54/54** (17 skenario + "sebelumnya"/"berikutnya"), batas aman 3/3, setelan off 3/3; kode r3 gagal di skenario yang sama. Ketemu lewat tes: setelah "udah, makasih" relay langsung mengirim `tts stop` begitu musik mulai (status pamit masih nyala) → dibetulkan; play dari HP < 2 dtk setelah disela diabaikan → jendela jadi 1 dtk.
- **Deploy:** backup `relay.r3` + `docker-compose.yml.r3` (image `r3-keras` tetap) → staging `baru-r4` (cek SHA-256 lama & baru) → build → up 15.51. Jalan pulang: `cp docker-compose.yml.r3 docker-compose.yml`, `cp relay.r3/app.js relay.r3/musik.js relay/`, `docker compose up -d relay`.
- **Tes speaker 16.51–17.11 (log):** T1 nanya di tengah lagu → lanjut 3,1 dtk setelah jawaban ✓ · T2 dua kali beruntun ✓ · T3 wake tanpa nanya ✓ (ada bunyi kebaca, Dexter jawab dulu) · T4 stop lalu "lanjutin" ✓ · T6 pause dari HP ✓ · T7 play dari HP saat bangun 0,1 dtk ✓ · T8 dari HP saat siaga ✓ · T9 musik ±3 mnt (sesi Gemini sudah tutup) lalu disela ✓ · T10 BOOT sekali ✓ · T11 BOOT dua kali ✓ · T12 "udah makasih" → lanjut 0,6 dtk ✓ · "berikutnya" ✓. **Bug:** "lagu sebelumnya" saat tertunda → Soloist cuma mengulang dari awal dan tetap jeda → 6 dtk kemudian musik berhenti (sudah ada sejak r3). Perbaikan: judul belum berganti → `skip_prev` dikirim sekali lagi; belum memutar → `play` (r4 dibangun ulang dengan tag sama). P1 "sebelumnya", P2 "berikutnya", P3 BOOT dari siaga, P4 "udah makasih" lalu dipanggil lagi: lulus (laporan Raihan 19.38). Rekaman before/after dilewati.
- **Catatan:** lagu dari HP yang mulai < ±5 dtk setelah Dexter bangun bikin perangkat lambat menjawab daftar tool MCP (4,5 dtk, biasanya 15 ms) → sesi Gemini itu tanpa tool perangkat (volume/lampu); sesi berikutnya normal. BOOT sekali terkirim 3 abort dalam 10 ms (pantulan tombol?), aman di relay. Bunyi yang kebaca ucapan ("10 10 10", "おお") bikin Dexter menjawab dulu sebelum lagu lanjut — urusan ambang VAD.

**Bagian 6 — tuning suara di dashboard (relay r5-suara, 17 Des malam):**
- `suara.js` (baru): **low cut** (high-pass Butterworth orde 2, 12 dB/oktaf, mati atau 10–300 Hz), **EQ 5 band** ±12 dB (low shelf 80 Hz; peaking 250 Hz, 1 kHz, 3 kHz, Q 1; high shelf 8 kHz — audio relay 24 kHz, jadi maks 12 kHz), **volume musik** dan **volume suara Dexter** −18…+6 dB. Koefisien RBJ *Audio EQ Cookbook*, diproses per sampel (float). Satu EQ untuk musik & suara Dexter (drivernya sama), keadaan filter terpisah per aliran.
- **Urutan:** musik EQ → `MUSIK_GAIN_DB` → limiter; suara Dexter EQ → volume → limiter tanpa penguat. Setelan datar atau bypass = suara Dexter diteruskan apa adanya (identik r4). Dengan tuning aktif, musik selalu lewat pengeras (juga saat `MUSIK_GAIN_DB=0`).
- **Dashboard tab Suara** (`http://192.168.18.79:3000/#suara`, login dashboard): kurva respons, slider (klik angka = balik ke 0), meter limiter per detik (tekan maks, % waktu aktif, puncak sebelum limiter), tombol Simpan / Kembalikan / Reset datar / Bypass. Bypass tidak disimpan, dan geser slider mematikannya. Simpan = `/app/data/suara.json` (volume `relay-data`). API `/api/suara…` (perlu login). Setelan compose `RELAY_TUNING=on` (off = tanpa tuning).
- **Uji:** DSP 22/22 (low cut 100 Hz: −3,01 dB di 100 Hz, −12,3 dB di 50 Hz; tiap band +6 dB tepat; datar identik bit per bit; 60 dtk audio = 48 ms CPU), ujung ke ujung 16/16 (Opus di-decode perangkat tiruan: volume −6 dB → −6,00 dB; EQ sesuai rumus; limiter menahan puncak di −0,9 dBFS; volume suara Dexter terpisah), regresi musik 54/54. Halaman dicek pakai Chrome headless. **Ketemu sebelum deploy:** Dockerfile menyalin file satu per satu → `suara.js` tidak ikut image → ditambah `COPY suara.js ./` (dicek dengan meniru isi image).
- **Deploy 20.29:** backup `relay.r4` + `docker-compose.yml.r4` (image `r4-lanjut` tetap) → staging `baru-r5` (SHA-256) → build → up. Jalan pulang: `cp docker-compose.yml.r4 docker-compose.yml`, `cp relay.r4/app.js relay.r4/musik.js relay.r4/Dockerfile relay/`, `cp relay.r4/public/index.html relay/public/index.html`, `docker compose up -d relay`; atau cukup `RELAY_TUNING=off`.
- **Setelan dasar** (rekomendasi Claude untuk driver tanpa boks, dipakai Raihan 17 Des malam): low cut **120 Hz**, Bass 0, Low-mid 0, Mid 0, Presence (3 kHz) **+2**, Treble (8 kHz) **+1**, volume musik 0, suara Dexter **+2** (log 17 Des: musik keluar ±−11…−14 dBFS rms, suara Dexter ±−15…−17 → musik ±3 dB lebih keras). Prinsip: potong sebelum menambah, ubah kecil-kecil, jangan kejar bass di driver kecil. **Setel ulang setelah driver punya boks (EP 13)**, low cut kemungkinan bisa turun.
- **Setelan disarankan untuk driver di dalam boks (18 Des, hasil hitungan dari rekaman, belum didengar — Raihan yang coba):** low cut **100 Hz**, Bass 0, Low-mid (250) **−7**, Mid 0, Presence **+2**, Treble **+2**, volume musik 0, suara Dexter **+2**. Low-mid −7 = temuan kuping Raihan sendiri waktu tuning (setelan akhirnya di rekaman: low cut 150, Bass −1,5, Low-mid −7, Mid +5,5, Presence +4, Treble −4, musik +4 → kelewat terang). **Jangan naikkan Bass 80** (daya 4× di frekuensi yang tidak bisa dimainkan boks, memperbesar peluang suara hilang). Kalau masih gumam: Low-mid −9; terlalu tajam: Treble 0; kalau Tes 1 bikin bass muncul: low cut 80.

- **Setelan tersimpan per 22 Des** (log start relay r6): low cut 120 Hz, 80 Hz +3, 250 Hz −3,5, 1 kHz +9, 3 kHz −6, 8 kHz +6 dB — hasil coba Raihan, belum dibahas.

**Bagian 7 — penyanyi lagu berikutnya + lirik (relay r6-lirik, 22 Des siang):**
- **Bug penyanyi kosong:** lagu yang diputar Soloist sendiri (berikutnya / habis lalu lanjut) tampil tanpa penyanyi di layar playlist; lewat "Dexter, puterin …" aman karena penyanyi diisi dari hasil cari. Data Soloist punya `decorations.creators`, tapi bentuk namanya tidak terbaca `pembuat()` (log r6: `kunci decorations: identity, visual_identity, parent, creators, playback`). **Perbaikan:** penyanyi/durasi/album yang kosong dilengkapi sekali per lagu dari Web API `GET /v1/tracks/{id}` (token aplikasi yang sama dengan cari lagu), lalu layar musik dikirim ulang (event `info_lengkap`). Spotify error → penyanyi tetap kosong (perilaku r5), tidak diulang. Terbukti jalan dengan token aplikasi (tes speaker 22 Des).
- **Lirik** (`lirik.js` baru, sumber **LRCLIB**, gratis tanpa key): tiap lagu dicari sekali — `/api/get` (judul + penyanyi pertama + album + durasi), lalu `/api/search` dengan penyanyi (penyanyi & durasi ±2 dtk wajib cocok; juga judul tanpa "- Remastered" / "(feat. …)"); tanpa penyanyi: judul + durasi. Teks dirapihin untuk font OLED (aksen dibuang, kutip miring, mojibake); lirik yang > 30% barisnya bukan huruf Latin = tidak ada. Hasil disimpan di memori (tidak ada → dicoba lagi setelah 6 jam).
- **Ke perangkat:** subtitle `#LIRIK\n<indeks>\n<baris sekarang>\n<baris berikut>` tiap baris ganti (dicek tiap 100 ms dari posisi Soloist − `LIRIK_OFFSET_MS`); indeks −1 = intro (baris sekarang = judul); baris kosong di LRC = jeda instrumental → `...`; `#LIRIK\n-` = lagu tanpa lirik → layar playlist.
- **`RELAY_LIRIK`: off / log / on.** Temuan firmware: subtitle selain `#MUSIK` dianggap "Dexter ngomong lagi" → layar musik ditutup (`DexterDisplay::SetChatMessage`). Jadi sekarang **`log`** (cari & catat, belum dikirim); `on` setelah firmware mode lirik di-flash. `LIRIK_OFFSET_MS=300` sementara (positif = lirik lebih telat), disetel setelah lirik tampil.
- **Tes cakupan** (`server/relay/tmp/lirik/cek_lrclib.py`, dijalankan di mini PC): 82 judul unik dari log relay sejak 17 Des → 80 "bersinkron", tapi skrip cuma pakai judul (log tidak menyimpan penyanyi) → ±30 nyangkut ke lagu orang lain (*Stop The Wedding!* → Etta James); ±45–50 jelas cocok; 2 kosong (mashup, versi live 2026). Hampir semua lagu Raihan bahasa Inggris.
- **Keputusan desain Raihan (firmware, belum dikerjakan):** mode baru di OLED (bukan layar kedua); baris sekarang (maks 2 baris) + garis + baris berikut, **animasi naik** tiap ganti baris; lirik tidak ada → layar playlist; **tahan BOOT muter playlist → senyum → lirik**, mode terakhir diingat sampai mati. Aturan tambahan (usulan Claude): intro = judul + baris pertama; jeda instrumental = "..."; mode lirik + lagu tanpa lirik = tampil playlist, lagu berikutnya yang ada liriknya balik ke lirik.
- **Uji offline** (VM laptop, `node_modules` dari arsip image r3): lirik 12 kelompok (mode off & on), pelacak per lagu (on & log), musik 6 skenario (Soloist & Spotify tiruan), uji asap `app.js` (dashboard HTTP 200, log `[lirik] Aktif` hanya kalau mode ≠ off). Ketemu lewat tes: penyanyi satu huruf tidak pernah cocok → nama < 3 huruf wajib sama persis.
- **Deploy 13.04:** staging `baru-r6` (SHA-256 cocok), file lama = dasar r6, backup `relay.r5` + `docker-compose.yml.r5` (image `r5-suara` tetap) → `docker compose up -d --build relay`. Jalan pulang: `cp docker-compose.yml.r5 docker-compose.yml`, `cp relay.r5/app.js relay.r5/musik.js relay.r5/Dockerfile relay/`, `docker compose up -d relay`; lirik saja: `RELAY_LIRIK=off`.
- **Tes speaker 13.15–13.27:** penyanyi lagu berikutnya muncul di OLED (Raihan: "udah bener"); 4 lagu yang lanjut sendiri liriknya ketemu semua lewat `get` ±0,5 dtk setelah ganti lagu (*The One That Got Away* → Katy Perry, *Die With A Smile* → Lady Gaga, *Lover* → Taylor Swift, *Great Expectation (Live) - Spotify Live Room* → SIENNA SPIRO).
- **Firmware mode lirik + `on` (22 Des siang–sore):** build kedelapan (bagian 4) di-flash, `RELAY_LIRIK=on` (backup compose di mini PC `docker-compose.yml.r6-log`), offset dicoba 300 (kecepetan) → 1300 (sedikit telat) → **1000** (pas, Raihan). Compose repo disamakan.
- **Terlihat di log 22 Des (masalah lama):** tepat setelah musik lanjut, Dexter menjawab bunyi ("kurang jelas…"); subtitle jawaban itu menutup layar musik sampai `#MUSIK` berikutnya.

### Modul IoT — relay r7 (28 Des tengah malam)

Modul IoT menyambung sebagai perangkat MCP sendiri: `ws://<mini PC>:3000/mcp?device_id=<id>&token=<token>` (token pertama dikunci ke `device_id`), lalu Approve di tab *MCP Devices* dan dicentang di Config Dexter. Yang pertama: AC workshop (Sharp + Panasonic), hardware belum dirakit.

- **Masalah di r6:** perintah yang tidak dijawab 5 dtk dan perintah yang dibalas error sama-sama sampai ke Gemini sebagai `success: true` → Dexter mengaku berhasil. Modul yang listriknya dicabut tetap dianggap tersambung, dan waktu nyala lagi perintahnya masuk ke sambungan lama yang mati. Volume Dexter kena juga kalau sambungannya putus mendadak.
- **Perbaikan (`app.js`, tanda `[Raihan] 28 Des 2026`):**
  - Tidak dijawab 5 dtk, dibalas error / `isError`, atau tidak tersambung → `{ok: false, alasan}` ke Gemini. Khusus yang tidak dijawab: dilarang mengulang sendiri.
  - Ping `/mcp` tiap 3 dtk dicek balasannya; 3 kali tidak dibalas → diputus (9–12 dtk).
  - Perangkat dengan ID sama tersambung lagi → sambungan lamanya dilepas. Speaker cuma dicoret dari daftar tool, sesi suaranya tidak diputus.
  - Data WebSocket yang rusak dari modul/speaker tidak lagi mematikan relay.
- **Uji tiruan** (relay utuh, Gemini & perangkat tiruan): kode r6 22/38, r7 38/38; modul tiruan 12/12; diulang dengan setelan compose. Skrip: `server/relay/tmp/r7/uji/` (tidak ikut git).
- **Deploy ±23.45:** staging `baru-r7` (SHA-256 cocok), backup `relay.r6` + `docker-compose.yml.r6` (image `r6-lirik` tetap) → `docker compose up -d --build relay`. Jalan pulang: `cp docker-compose.yml.r6 docker-compose.yml`, `cp relay.r6/app.js relay/app.js`, `docker compose up -d relay`.
- **Tes speaker 23.49–23.57:** volume, lampu, status baterai normal (perangkat menjawab 6–8 ms). Modul AC tiruan: normal → "Oke, AC udah gue nyalain di suhu 30 derajat Celcius"; diam → setelah 5 dtk "Perintah matiin AC gagal karena perangkatnya nggak merespons"; error → "gagal karena pemancar IR-nya nggak respons".
- **Modul tiruan** (`server/relay/tmp/r7/modul-tiruan.js`, di mini PC `baru-r7/`): `docker run --rm -it --network host -v ~/xiaozhi-server/baru-r7:/tes:ro xiaozhi-relay-raihan:e60ce48-r7-iot node /tes/modul-tiruan.js`, lalu ketik `n` / `d` / `e`. Tool-nya bernama `atur_ac`, jadi hapus `modul-tiruan` dari dashboard sebelum modul asli dipasang.
- **Syarat buat firmware modul:** `device_id` unik (dua modul ber-ID sama saling memutus) · loop tidak tertahan > 9 dtk (ping tidak terbalas) · jawab perintah < 5 dtk.
- **Terlihat waktu tes, belum dikerjakan:**
  1. Modul mati sebelum sesi dibuka → tool-nya tidak didaftarkan ke Gemini → Dexter kemungkinan bilang fiturnya belum ada (belum dites).
  2. Dexter kadang ngomong sebelum tool dipanggil (volume: suara mulai 0,2 dtk lebih dulu, kalimatnya kedobel) → bisa bilang "udah" lalu "gagal". Tidak terjadi di tes modul AC.
  3. Suhu dikarang: "nyalain AC" tanpa suhu → sekali Dexter nanya, sekali langsung mengisi 22.
  4. Suara latar di atas ambang menahan "selesai ngomong" (37,5 dtk) — masalah yang sama dengan ruangan ramai 15 Des (bagian 9).

### Modul AC workshop — dikontrol Dexter lewat suara, di PCB bolong (29–30 Des)

Dexter bisa menyalakan, mematikan, mengatur suhu, dan mengatur kipas dua AC, satu-satu atau barengan. Posisi LED sudah ketemu (30 Des, kata Raihan). **Di PCB bolong sejak 30 Des siang:** `tes` 5 dari 5 untuk dua LED, dan dua perintah suara "dua-duanya" (suhu dan kipas) terdengar utuh. ON/OFF "dua-duanya" lewat suara: AC nurut (30 Des, kata Raihan). LDR di lampu Panasonic sempat diusulkan, ditolak Raihan: cukup posisi dan perbaikan toggle.

- **Sharp AH-A12SAY:** protokol `SHARP_AC` model A907, kode ON dan OFF beda. COOL 24 °C dari remote asli: ON `AA 5A CF 10 C9 11 72 00 08 80 00 E0 21`, OFF `AA 5A CF 10 C9 21 72 00 08 80 00 E0 11`. Kode ON yang dikirim waktu AC sudah nyala cuma mengganti suhu, jadi modul tidak perlu tahu statusnya. Kipas di rekaman itu angka 7 (paling kencang). AUTO = 2 menurut library dan diterima AC, tapi remote-nya tidak punya indikator AUTO, jadi belum dicocokkan.
- **Panasonic CS-PC18GKP:** protokol `PANASONIC_AC32` (tidak tertulis di daftar library, tapi cocok). **ON/OFF toggle:** kode ON dan OFF sama persis, `02F93604` (COOL 24 °C, kipas AUTO). Ganti suhu atau kipas = `0A…`, power tidak berubah, jadi aman diulang (25 °C = `0AFA3604`). Digit ke-3 kipas (2 pelan, 4 sedang, 6 kencang, F AUTO), digit ke-4 suhu dikurangi 15. Dicocokkan dengan remote asli.
- **Rangkaian:** dua jalur sama: `VIN` → 47 Ω → LED IR → kolektor 2N2222, emitor → GND, basis ← 1k ← GPIO **26** (Sharp) / **25** (Panasonic). Pin ditukar 30 Des buat PCB bolong, sebelumnya kebalik. Elko 220–470 µF di `VIN`. 2N2222 dipakai sebagai ganti BC547, kakinya **E-B-C** dari sisi rata (diukur). DHT22 belum dipasang.
- **Penerima 1838** (modul kaki G, R, Y): G → GND, R → **3V3, jangan 5V**, Y → GPIO 27. Dipakai mendengarkan LED sendiri dan remote asli. Kalau sinyalnya terlalu kuat atau dekat, ekor kode Panasonic (365 ms) kepotong, dari remote asli juga. Selembar kertas HVS di depan kubahnya membantu Sharp.
- **Hasil ke AC (pengamatan Raihan, 30 Des dini hari):** Sharp nyala 24 °C, ganti 16 °C, mati: nurut semua. Panasonic dengan LED **lurus** ke unit: 10 perintah kipas dan 6 perintah ON/OFF nurut semua, 1838 menangkap 16 kode itu utuh. Dari samping (±45°) perintah sering kelewat: sinar LED 5 mm sempit, jadi arah pemasangan menentukan.
- **Firmware modul:** `firmware/modul-ac/` (di git sejak 30 Des, README bahasa Inggris). `src/secrets.h` dibuat sendiri dari `contoh-secrets.h`. PlatformIO + Arduino, versi dikunci: `espressif32@7.1.3`, `IRremoteESP8266@2.9.0`, `WebSockets@2.7.3`, `ArduinoJson@7.4.3`, `WiFiManager@2.0.17`. Buka foldernya di VS Code → *Upload and Monitor*; log tersimpan di `logs/`. Tes di Monitor: `tes` (5 kode per LED, dicek 1838, power Panasonic tidak disentuh), `led sharp`, `led panasonic` (kedip, lihat lewat kamera HP). Perintah lain: `status`, `wifi`, `nyalakan`/`matikan`/`atur <sharp|panasonic|semua> [suhu] [pelan|sedang|kencang|auto]`, `catat_nyala`/`catat_mati <ac>`.
- **Firmware bantu** di `server/relay/tmp/` (tidak ikut git): `rekam-remote-ac/` (perekam remote) dan `kirim-ac/` (tes LED tanpa WiFi: `led sharp`, `tes pana`, `uji kipas`, `uji power`). `kirim-ac/` masih memakai pin lama (25 Sharp, 26 Panasonic).
- **WiFi modul:** dipilih dari HP lewat hotspot `Modul-AC` → `http://192.168.4.1`, kayak Dexter. Muncul kalau belum ada WiFi tersimpan, WiFi tidak ketemu waktu baru nyala, atau tombol BOOT ditahan 3 detik. Sekarang di hotspot mini PC `ai-server` (WPA3 jalan, −51 sampai −64 dBm). Alamat relay dipilih sendiri: `10.42.0.1` di hotspot, `192.168.18.79` di WiFi router.
- **Kalau PlatformIO gagal dengan `No module named 'intelhex'`:** pustaka esptool tidak ikut terpasang. Jalankan `package-postinstall.py` di `~/.platformio/packages/tool-esptoolpy` pakai Python PlatformIO.
- **Panasonic bisa kebalik:** ON/OFF-nya toggle dan modul tidak bisa melihat AC, jadi nyala/mati dicatat di flash. Aturannya (`src/aturan.h`, dites compiler tiap build): satu AC disebut → permintaan user dipercaya; "dua-duanya" → Panasonic dilewati kalau catatannya sudah sesuai; permintaan sama dalam 5 detik tidak dikirim ulang. Remote asli yang dipencet ke arah 1838 ikut mengubah catatan. Membetulkan lewat suara: "AC Panasonic sebenarnya mati", tanpa mengirim sinyal.
- **Jeda minimal 500 ms antar kiriman** (`kJedaKirimMs`, 30 Des siang). Dulu Panasonic menyusul sekitar 50 ms setelah Sharp: 4 dari 4 kiriman dibaca beda oleh 1838, jadi Dexter bilang gagal padahal AC-nya nurut. Dengan jeda 500 ms: 9 dari 11 cocok. Dugaan sebabnya, 1838 belum pulih dari sinyal Sharp.
- **Pulsa liar ditoleransi** (`salahPana` di `src/kode.h`, 30 Des siang). Dua sisanya terjadi waktu "matiin dua-duanya": 1838 mendengar 137 dari 135 spasi, dan firmware menolaknya tanpa membandingkan isi, padahal Panasonic beneran mati. Sekarang isinya dibandingkan dengan toleransi 6 kesalahan. Kode BEDA dicetak lengkap di log. Sumber pulsa liarnya belum ketahuan. Sudah di board: satu kali mati dan nyala "dua-duanya" (14.05–14.06) tanpa laporan gagal, tapi pulsa liarnya tidak muncul, jadi toleransinya baru terbukti di tes compiler.
- **1838 wajib kena pantulan dua LED.** Tiap kode didengar balik. Kalau tidak utuh, catatannya jadi "belum tahu" dan Dexter bilang sinyalnya kemungkinan tidak sampai. Kabel kendor ketahuan dari sini (30 Des, dua kali). "Kode BEDA" tetap dianggap gagal: waktu kabel kendor hasilnya juga BEDA, dan AC-nya memang diam. Sesudah laporan gagal di ON/OFF Panasonic, catatannya perlu dibetulkan (`catat_nyala`/`catat_mati panasonic`, atau lewat suara).
- **Kode suhu waktu Panasonic mati tidak menyalakannya:** disimpulkan dari urutan di log 13.56–13.58 (mati → kode suhu → power → power, dan AC-nya mati), tidak dilihat langsung.
- **Belum terbukti:** listrik modul dicabut lalu Dexter mengaku gagal.
- **Shot "before" EP 16** sudah direkam sebelum pengirim dirakit (29 Des).
- **Sambungan ke relay:**
  - `ws://<mini PC>:3000/mcp?device_id=ac-workshop&token=<acak>`. Token pertama dikunci ke ID itu, token lain ditolak (kode 1008). Token di `src/secrets.h` (di-ignore git), password WiFi cuma di flash modul.
  - Cukup menjawab tiga pesan JSON-RPC 2.0 dengan `id` yang sama: `initialize`, `tools/list`, `tools/call`. Tanpa bungkus `{"type":"mcp"}`, itu khusus speaker. `notifications/initialized` tidak perlu dijawab. Contoh yang lulus tes: `server/relay/tmp/r7/modul-tiruan.js`.
  - Tool `atur_ac`: `ac` (sharp, panasonic, semua) dan `aksi` (nyalakan, matikan, atur, catat_nyala, catat_mati) wajib; `suhu` (16–30) dan `kipas` (pelan, sedang, kencang, auto) kalau disebut. Balasannya kalimat biasa.
  - Izin di dashboard relay (✓ 30 Des): *MCP Devices* → Approve, lalu Config Dexter → *Expose Tools from MCP Devices*. `modul-tiruan` jangan disetujui bareng, nama tool-nya sama.

---

## 7. Keputusan yang sudah diambil

- Firmware base xiaozhi-esp32 (bukan ESPHome/HA); hardware dari nol, firmware dari base open-source; lisensi MIT.
- Server AI self-hosted (xiaozhi-esp32-server) dengan Whisper Groq + Gemini Flash + Edge TTS id-ID.
- Server di **mini PC rumah**, Ubuntu Desktop 26.04 LTS, Docker, dua tahap (lokal dulu, akses luar nanti) — 1–2 Des 2026.
- Boost MT3608 dengan perbaikan modul (resistor tetap); daya 1S2P + BMS 1S + IP2312 + load sharing.
- Bluetooth ke speaker lain ditunda.
- **Tujuan server sendiri: kemandirian & info terkini**, bukan salah tangkap; target minimal setara server resmi + tahu harga emas hari ini (patokan Antam 1 gram) — 3 Des 2026, [ADR 0010](../decisions/0010-tujuan-server-sendiri.md).
- **Nama asisten: Dexter** (1 Des 2026). Wake word tetap "Hi, Jason" sampai ada wake word custom → **"Hi Dexter" sejak 15 Des.**
- Protoboard tetap jadi tahap sebelum PCB.
- LLM sementara **`gemini-3.5-flash-lite` lewat endpoint kompatibel OpenAI** (5 Des; final di langkah 10).
- **IP mini PC dikunci `192.168.18.79`** lewat DHCP reservation di router (sempat mau dilewati, akhirnya dipasang) — 5 Des 2026.
- **Harga emas: HP melapor, server rumah jadi pusat data, database di mini PC**; Galeri24 cadangan berlabel; situs yang menolak tidak ditembus — 5 Des 2026, [ADR 0011](../decisions/0011-sumber-harga-emas-hp-lapor.md).
- **Arah otak baru (uji coba): Gemini Live** — satu model yang langsung dengar & ngomong + Google Search, menggantikan rantai Groq → Gemini → Edge TTS; suara **Achird**; laporan HP Artharium ditunda (Raihan ingin kemandirian server) — 6 Des 2026. Final setelah tersambung ke speaker.
- **Relay: Xiaozhi Universal Relay** (salinan + tambalan di `server/relay/`, MIT), jalan berdampingan dengan server xiaozhi di port 3000; key Gemini boleh juga di `~/xiaozhi-server/relay.env` (izin 600, dibuat skrip tanpa menampilkan isi) — 6 Des 2026.
- **Deteksi selesai-ngomong di relay** (`RELAY_VAD=on`), bukan VAD otomatis Gemini; thinking dimatikan (`GEMINI_THINKING_BUDGET=0`) — 6 Des 2026 (hasil uji 8c).
- **Speaker pindah ke relay lewat kolom *Custom OTA URL*** (tanpa build/flash, WiFi rumah, alamat `192.168.18.79:3000`); jalan pulang = kosongkan kolom itu — 6 Des 2026 (langkah 9).
- **Suara Dexter: Orus** (menggantikan Achird; audisi 16 suara cowok) · persona **Dexter, gue/lu** — 8 Des 2026.
- **Perilaku sesi:** tidur sendiri setelah 60 dtk diam; tutup mic lewat ucapan (`akhiri_percakapan`); rekaman wake word tidak dikirim ke server → firmware bunyi "ting", Dexter tidak menyapa saat dipanggil; transkrip berhuruf asing tidak dibisukan — 8 Des 2026 (langkah 10).
- **Muka OLED Dexter:** kanvas penuh; diam = jam (Inter Regular, gulir turun) + mata tidur redup; dengerin = mata bulat; mikir/googling = mata melirik + titik berjalan; ngomong = mata mantul, senyum kalau relay menemukan kata ceria / pamitan; WiFi & baterai hanya saat bermasalah; subtitle tidak tampil — 8 Des 2026 malam (langkah 10b).
- **Kunci mikir** di relay: setelah user selesai ngomong, bunyi/ucapan baru tidak memotong jawaban yang sedang disiapkan — 8 Des 2026 malam (langkah 10b).
- **Ingatan Dexter otomatis:** ringkasan tiap sesi ditutup, ditempel ke sesi berikutnya (dipilih dari 3 opsi; Raihan ingin Dexter ingat) — 9 Des 2026 (langkah 10c).
- **Tombol:** BOOT = mic, touch 1 = volume turun, touch 2 = volume naik (push-to-talk dilepas); popup volume tipis di tepi kanan — 9 Des 2026 (langkah 10c).
- **Wake word "Hi Dexter"** lewat Custom Wake Word (MultiNet7 EN), threshold 15; permanen lewat `build.py --wake-word custom` — 15 Des 2026.
- **Spotify (EP 11): opsi A — Spotify Connect langsung di ESP32 (cspot)**; Premium dibeli Raihan nanti (cek dulu paket yang dukung Connect). Kalau mentok: EP 11 jadi wake word + ingatan + suara, Spotify digeser (keputusan Raihan). Catatan Claude: sebelum nyerah masih ada jalur resmi Spotify Soloist (Linux, Agt 2026) di mini PC — 15 Des 2026. **Riset 15 Des malam** (bagian 6, *Spotify — hasil riset opsi A*): rekomendasi Claude **A no-go untuk EP 11**, vonis akhir setelah tes librespot di mini PC. **Premium Standard aktif 15 Des ±19.00** (akun Raihan dibuat 2023). **Tes malam:** A gugur (librespot: audio key ditolak), B lolos (Soloist di mini PC); Raihan lanjut ke B sampai musik keluar dari Dexter. **Jalan 15 Des 22.24** (relay r2-musik, Soloist layanan user, avahi dimatikan permanen, relay `network_mode: host`).
- **Musik dikeraskan di relay** (penguat `MUSIK_GAIN_DB=6` + limiter, r3); Dexter agak budeg di musik keras diterima — 16 Des dini hari.
- **Layar musik OLED** (rancangan disetujui Raihan) jadi tampilan bawaan saat musik. **Tahan BOOT** = mode senyum: tahan vol+ bentrok dengan volume naik terus, dan lewat suara ditunda karena wake word menjeda musik — 16 Des dini hari.
- **Kontrol lagu lewat suara tidak dipajang di README depan** (root, `firmware/`, `server/`) karena Developer Policy Spotify III.3; relay README dibiarkan (keputusan Raihan) — 17 Des. Rincian: bagian 6, *Bagian 4*.
- `harga-emas` & server xiaozhi lama **dibiarkan jalan** (±150 MiB, CPU 0%) — 16 Des.
- **Musik lanjut sendiri setelah disela** (relay r4): hening **3 dtk**; "udah, makasih" / "tutup mic" saat musik tertunda → musik lanjut (mic tidak ditutup); BOOT sekali saat musik = sama dengan "Hi Dexter" (BOOT dua kali = berhenti); lagu dari HP ikut keluar (langsung kalau Dexter bangun, setelah dipanggil kalau siaga); bangun otomatis = tahap 2 firmware — 17 Des. Rincian: bagian 6, *Bagian 5*.
- **Tuning suara di dashboard** (relay r5, tab Suara): low cut + EQ 5 band, satu EQ untuk musik & suara Dexter, volume terpisah, simpan/kembalikan/reset/bypass, langsung berlaku. Setelan dasar = rekomendasi Claude — 17 Des malam. Rincian: bagian 6, *Bagian 6*.
- **README depan boleh menyebut jalur pilih Dexter di aplikasi Spotify** (sudah jalan sejak r4); kontrol lagu lewat suara tetap tidak dipajang — 17 Des malam.
- **Daya: modul UPS LX-2BUPS**; Dexter dari UPS+/UPS−, tanpa dioda OR/P-MOSFET; 2 sel 18650 satu merek paralel; IP2312 cuma jadi colokan USB-C ke input modul — 20–21 Des (bagian 3 *Fase 3*).
- **Ampli: 2× MAX98357A**, 1 driver 1 ampli — wiring disepakati 21 Des, terpasang (dikonfirmasi 22 Des).
- **Tombol Tunebox:** V− 47, V+ 40, PP paralel BOOT (0), POW 39; pull-up 10 kΩ dekat ESP32; TTP223 dilepas — 21 Des.
- **Mic: INMP441 tetap**, dipasang di lubang mic bawaan Tunebox (searah driver; rencana lubang jack + gasket batal); AEC ditunda ke PCB cetak / modul ber-AEC — 21–22 Des.
- **Fase 3 diubah:** PCB bolong + boks Tunebox, seri build selesai di EP 15; EP 13–15 format POV — 21 Des. Sejak 23 Des storytelling (VO) format utama, POV kedua.
- **Musik: penyanyi dari Spotify Web API** kalau Soloist tidak mengirim; **lirik dari LRCLIB** lewat relay (`RELAY_LIRIK=on`, `LIRIK_OFFSET_MS=1000`); mode lirik di OLED (baris sekarang + berikut, animasi naik; tanpa lirik → playlist; tahan BOOT muter 3 mode) — 22 Des (bagian 6 *Bagian 7*).
- **Modul IoT = perangkat MCP lewat relay** (WebSocket `/mcp`), bukan MQTT; yang pertama AC workshop. Perintah yang tidak dijawab, ditolak, atau perangkatnya tidak tersambung dilaporkan gagal, dan perintah yang tidak dijawab tidak diulang sendiri (ON/OFF AC bisa toggle) — 28 Des (bagian 6, *Modul IoT*).
- **Nama papan firmware: `raihan-dexter`**, bukan `bread-compact-wifi`, supaya OTA server resmi tidak menimpa Dexter. `PROJECT_VER` tetap 2.6.0. Image rilis dites dulu di server resmi sebelum terbit — 29 Des (bagian 4).

## 8. Belum diputuskan

- Mic jangka panjang (INMP441 dipakai dulu, 21 Des): ReSpeaker Lite (modul, AEC di chip) vs ES7210 + 2 mic (PCB cetak); AEC software di xiaozhi belum dicek
- 1S2P (dipakai dulu, modul UPS 2 holder) vs 1S4P → setelah ukur pemakaian; driver final (Tunebox sekarang vs Dayton DMA58-4 + passive radiator); ~~modul daya~~ (LX-2BUPS, 20 Des); ~~1 vs 2 MAX98357A~~ (2, 21 Des)
- ~~Saklar on/off: tombol POWER Tunebox + P-MOSFET (GPIO 39 sudah disiapkan)~~ ✓ 28 Des (bagian 4)
- LLM final: `gemini-3.5-flash-lite` (500 RPD) vs `gemini-3.8-flash` (20 RPD); mode "thinking". Jeda 8–12 dtk kemungkinan di TTS (tes 8e) — TTS tetap Edge atau ganti
- Persona Dexter (prompt): nama Dexter + gaya gue/lu sudah (8 Des); larangan mengarang aksi/ingatan + minta ulang kalau kepotong sudah jadi aturan relay (9 Des); sisa: jangan menjanjikan fitur yang belum ada
- ~~Wake word custom "Dexter"~~ → **"Hi Dexter"** jalan 15 Des (MultiNet, threshold 15), ikut rilis v0.2.0 (29 Des)
- Tahap 2 server: VPS vs Cloudflare Tunnel
- Sumber berita untuk plugin (harga emas sudah: ADR 0011)
- **Google Search grounding**: ditunda 5 Des (tidak bisa lewat endpoint kompatibel OpenAI; Gemini 3 free tier 0, berbayar $14/1.000 setelah 5.000/bulan). **Update 6 Des:** lewat Gemini Live 2.5 native audio gratis 1.500/hari, terbukti di relay & speaker.
- Model Live final: 2.5 native audio (search gratis, berhenti 31 Mar 2027) vs 3.8 / 4 Live (search berbayar setelah billing) · ~~relay: Xiaozhi Universal Relay vs tulis sendiri~~ (dipilih Universal Relay, 6 Des) · SearXNG lokal sebagai cadangan search
- "Colek" HP tiap pagi lewat FCM (Artharium sudah pakai FCM via Supabase) — opsional
- Muka OLED tambahan: ekspresi sedih & kesel (ide Raihan 8 Des, nanti); mata mantul ikut level suara asli (sekarang berirama); `WAKE_WORD_DETECTION_IN_LISTENING` = bisa nyela pakai wake word saat Dexter mikir (perlu build)
- ~~Musik lanjut otomatis setelah disela~~ ✓ r4 (17 Des). Sisa: ganti tampilan musik lewat suara (ide Raihan 16 Des, perlu relay)
- ~~**Ampli & speaker sebelum solder PCB bolong** (ide Raihan 17 Des malam): tetap 1 MAX98357A + 2 driver paralel (2 Ω) vs 2× MAX98357A (satu per driver) vs ganti modul ampli~~ → **2× MAX98357A**, 1 driver 1 ampli (21 Des)
- ~~**EP 13:** rakit Dexter langsung ke boks speaker Tunebox (keinginan Raihan 17 Des malam) vs desain 3D sesuai rencana sekuel 2~~ → **boks Tunebox** (21 Des)

## 9. Menunggu / to-do kecil

- Cek INMP441 unit #1.
- Persona: perketat prompt (dikerjakan di langkah 10). Info terkini (harga emas, berita) pindah ke langkah 8 server.
- Kalau ada modul tidak jalan: sketch tes Arduino per modul (I2C scan/OLED, sinus 1 kHz MAX98357, level meter INMP441, animasi WS2812).
- Mini PC #1: pasta thermal + Memtest86+.
- ~~Artharium: `POST /lapor` + baca `/harga/semua`~~ — **ditunda 6 Des** (arah Gemini Live; brief tetap di `docs/sessions/`).
- ~~**Relay Gemini Live ↔ protokol xiaozhi** di mini PC~~ — jalan 6 Des (8c).
- ~~Sebelum langkah 9: 3 perbaikan relay~~ — selesai putaran E–H2 (8c).
- ~~Sisa tes langkah 9: menyela pakai wake word, jawaban panjang~~ ✓ 8 Des. ~~Volume lewat MCP speaker~~ ✓ 9 Des (langkah 10c).
- ~~**Muka OLED Dexter**~~ ✓ 8 Des malam (langkah 10b; before/after & take mikir/senyum sudah direkam).
- ~~Commit langkah 10b~~ ✓ (`32a2b97`). Langkah 10c + layar teknis di-commit & **di-push** 9 Des (fork `4b43b84`, repo utama `39a5a8a`; dicek 12 Des).
- Usulan persona (12 Des, opsional): kalau ditanya harga emas Antam, arahkan cari di **logammulia.com** (F02 11 Des sudah nyebut logammulia.com; rekaman lain sempat dari emasantam.id — tidak salah, cuma beda sumber).
- ~~**Deploy relay kecil** ke mini PC: gumaman `嗯` + timer peringatan MCP~~ ✓ ikut ter-deploy di r2-musik (15 Des malam).
- ~~Flash & uji layar teknis Dexter~~ ✓ 9 Des 13.1x (setelah perbaikan pointer font). Belum dicek khusus: layar setel WiFi (BOOT saat menyambung) dan layar peringatan. Catatan lama: cek urutan bangun, layar setel WiFi (BOOT saat menyambung), dan peringatan (mis. matikan relay sebentar). Jalan pulang: **`D:\VScode\esp-backup\xiaozhi-app-9des-volume.bin`** (build keempat yang sedang jalan — popup volume, touch sudah benar; disalin dari `build/xiaozhi.bin` = `xiaozhi_flashed.bin`), `write-flash 0x20000`.
- Relay kecil: hapus kiriman `abort` ke perangkat (firmware tidak kenal); subtitle pamitan jangan ikut dibuang aturan bisu.
- ~~Persona: larang mengarang aksi & ingatan, "kurang jelas → minta diulang"~~ → aturan relay 9 Des; pantau di uji berikutnya.
- Pantau: ucapan pendek ditranskrip huruf Thai ("นี่ คือ", "อืม"); kalau sering dibisukan padahal maksudnya jelas, longgarkan.
- Jeda jawab 2–7 dtk dari akhir ucapan (digarap setelah fitur EP 10 lengkap).
- Relay nanti: *session resumption* untuk obrolan > 10 menit; persona (jangan mengarang ingatan / menjanjikan fitur yang belum ada); patokan harga Antam yang konsisten (layanan `harga-emas` sebagai tool?).
- ~~Hapus `.git/stale-HEAD-lock-20261206` & `.git/stale-maintenance-lock-20261206`~~ — sudah tidak ada (dicek 15 Des). 15 Des: `index.lock` nyangkut sejak 12 Des 00.24 di `.git/modules/firmware/xiaozhi-esp32/` → dihapus setelah cek tidak ada proses git.
- Sapaan & wake word bawaan **server xiaozhi lama** masih Mandarin (lihat langkah 6) — hanya perlu dibereskan kalau server lama dipakai lagi (speaker sekarang lewat relay).
- `12 updates` di mini PC: jalankan `apt upgrade` di terminal mini PC langsung, bukan lewat SSH hotspot.
- **Relay di ruangan ramai (15 Des, speaker di WiFi lain 192.168.0.x):** jawaban telat ±32 dtk, "tolong tutup mic" tidak diproses, sesi kebuka ±4,5 menit nangkep obrolan sekitar (VAD relay tidak pernah lihat hening). Bersamaan firmware log `EspTcp: Send failed ... errno=11` dan `TCP receive failed ... errno=104` — cek ulang di WiFi rumah. **Terulang di rumah 28 Des:** "matiin lampu" baru diproses setelah 37,5 dtk (derau median 480–646, ambang 542).
- Persona bocor (15 Des): "**Kamu** tertarik coba…" dan "(Sumber: Wikipedia)" ikut diucapkan.
- ~~Hapus `sdkconfig.sebelum-hi-dexter` & `sdkconfig.hi-dexter-manual` di `firmware/xiaozhi-esp32` (salinan pembanding 15 Des, tidak ikut git)~~ ✓ dihapus 17 Des.
- **Spotify — selesai 16 Des dini hari:** ~~(1) musik lebih keras~~ (r3) · ~~(2) shot before~~ · ~~(3) layar musik OLED~~ (build ketujuh) · ~~(4) Hi Dexter di atas musik keras~~ (tembus, agak budeg) · ~~(5) README relay musik~~ · ~~(6) bersihkan tes~~.
- **Spotify — sisa:**
  1. **Ganti build Soloist sebelum ±15 Mar 2027.**
  2. ~~Relay: musik lanjut otomatis setelah disela~~ ✓ r4 17 Des. Sisa: ganti tampilan musik lewat suara (ide Raihan).
  3. Sesi lain: rapikan mini PC (`harga-emas` & server xiaozhi lama → `profiles`; `relay.r1` + image r1 kalau r3 sudah stabil).
  4. Tahap 2 lagu dari HP: speaker bangun sendiri saat Dexter dipilih / diputar dari HP (butuh firmware).
  5. Bersih-bersih setelah r5 stabil — mini PC: `baru-r4`, `baru-r5`, `~/relay-node_modules.tgz`, `~/log-r4-tes.txt`, lalu `relay.r3`/`relay.r4` + image r1/r2-musik; setelah r6 stabil juga `baru-r6`; setelah r7 stabil `baru-r7`; laptop: isi `server/relay/tmp/` (`r4/`, `r5/`, `r6/`, `lirik/`, `relay-node_modules.tgz`, `log-r4-tes.txt`, patch commit 17 Des); `r7/` disimpan dulu (modul tiruan + skrip uji relay).
  6. ~~**Lirik (22 Des):** firmware mode lirik → flash → `RELAY_LIRIK=on` → setel offset~~ ✓ 22 Des (offset 1000). Sisa: hapus `~/cek_lrclib.py` di mini PC · opsional: offset lirik di tab Suara (tanpa restart) · relay: jawaban Dexter yang keluar saat musik jangan menutup layar musik / jangan menjawab bunyi tepat setelah musik lanjut.
- **Daya speaker (17 Des malam):** cek jenis "mati" di volume penuh (OLED/serial `Brownout`), tes satu driver, ~~putuskan topologi ampli sebelum PCB bolong~~ (2× MAX98357A, 21 Des). Rincian: bagian 3, *Kondisi rakitan breadboard*.
- **Suara di boks (18 Des):** ~~coba setelan tab Suara yang disarankan~~ (dicoba Raihan, dibahas 22 Des), Tes 1 cabut satu driver (polaritas + beban 4 Ω), goyang jumper. Rincian: bagian 3, *Analisis suara EP 12*.
- **Fase 3 (21 Des):** sekrup tutup boks belum kepasang (rekaman EP 15, 23–24 Des) · catat apa saja yang sudah terpasang di PCB bolong (cek waktu bongkar EP 14) · continuity warna kabel tombol → V−/PP/V+/POW · ~~firmware tombol (aktif LOW)~~ ✓ (uji lulus, di-push 22 Des) · tes modul UPS: tanpa charger aman, tidak drop (22 Des); cabut USB saat musik jalan aman (23 Des); angka UPS+ di volume penuh (USB nyolok vs dicabut) & lama tahan baterai belum diukur · **glitch WiFi: tes buka vs tutup boks & betulkan posisi antena** (tidak sempat terekam buat EP 15) · cek tulisan baterai Tunebox (kalau mau dipakai) · ~~beli modul daya~~ (LX-2BUPS) · cek AEC software di kode xiaozhi.
- **Daya & baterai (28 Des), sisa:** tegangan popup vs multimeter → isi `BATTERY_KOREKSI` · 5V Dexter dan tegangan source–drain IRF4905 di volume penuh (target 5V Dexter ≥ 4,4 V) · peringatan 20%/10% & mati otomatis 3,3 V di baterai asli · lama tahan baterai · ganti AO3401A (gate balik ke 10k) · gambar `wiring.svg` belum memuat saklar & baca baterai.
- ~~Rilis `v0.2.0` (Hi Dexter, layar musik & lirik, tombol aktif LOW, tombol POWER + baterai): image gabungan + uji di speaker~~ ✓ 29 Des (bagian 4, *Flash & log*).
- **IoT — AC workshop:** ~~relay lapor berhasil walau modul diam~~ ✓ r7 (28 Des). ~~Rekam kode remote Sharp & Panasonic~~ ✓ 29 Des · ~~pengirim IR~~ ✓ 30 Des (bagian 6 *Modul AC workshop*). ~~Firmware modul~~ ✓ · ~~tes suara~~ ✓ · ~~posisi LED~~ ✓ · ~~PCB bolong~~ ✓ 30 Des. Berikutnya: tes cabut listrik modul. Sisa relay yang ketahuan waktu tes r7: bagian 6, *Modul IoT*.
- ~~**Sebelum push (22 Des):** samakan README & `wiring.svg` dengan tombol Tunebox~~ ✓ 22 Des sore (juga 2× MAX98357A, modul UPS, mode lirik). Di-push 22 Des: fork (`31fc3e8`, `f7bfba4`), lalu repo utama (`b2c2e64`).

## 10. Risiko

| Risiko | Mitigasi |
|---|---|
| YouTube tanpa API resmi, integrasi komunitas sering rusak | Plugin terpisah; alternatif Spotify/radio/file lokal |
| Free tier API berubah | LLM bisa diganti (format OpenAI) |
| Edge TTS endpoint tidak resmi (Okt 2026 token diganti → 403) | `server/Dockerfile` memasang edge-tts terbaru, rebuild; ganti TTS berbayar kalau komersial |
| Free tier Gemini ketat (20 RPD Flash, 500 RPD Flash-Lite) | Flash-Lite; LLM bisa diganti (format OpenAI) |
| Situs harga emas menolak bot / ganti struktur | Tidak ditembus; HP sebagai pembaca resmi; cadangan Galeri24; pengurai dites ulang |
| IP LAN mini PC berubah (router di-reset pabrik / ganti router) | DHCP reservation (5 Des). Kalau hilang: pasang lagi, atau cek IP lewat SSH hotspot `10.42.0.1` → `hostname -I` lalu ganti alamat di pengaturan Artharium. Sebelum rekam payoff EP 09, buka `http://192.168.18.79:8090` dari HP dulu |
| Tanpa AEC hardware | Terima di MVP (firmware tidak kirim mic saat bicara; relay setengah-dupleks → menyela lewat wake word); upgrade codec/mic array nanti |
| Model Live 2.5 native audio berhenti 31 Mar 2027 / free tier berubah (2.5 Flash sudah dimatikan 1 Des) | Pindah ke 3.8 / 4 Live (search berbayar) atau SearXNG lokal; script tes di `server/tes-live/` |
| VAD otomatis Gemini tidak andal (jeda acak 5–43 dtk, uji 8c) | VAD di relay (`RELAY_VAD=on`); ambang & waktu tahan diatur lewat compose |
| Tool bawaan relay bisa menyetujui perangkat / mengganti persona lewat suara | Hanya di LAN rumah; dashboard pakai password; pantau tab perangkat |
| Server resmi xiaozhi.me bukan untuk komersial | Fase 2 server sendiri |
| Wake word MultiNet kurang presisi dibanding WakeNet (skor tipis, "Hai Dex" ikut nyaut) | Threshold 15 + uji idle berisik (0 salah nyaut, 15 Des); balik ke Hi Jason lewat `--wake-word wn9_hijason_tts2` |
| Jual perangkat nirkabel di Indonesia | Sertifikasi Komdigi sebelum produksi |
| Build Soloist kedaluwarsa 90 hari (build sekarang habis ±15 Mar 2027) | Log saat start menyebut sisa hari; ganti executable dari halaman Downloads and updates sebelum habis |
| WebSocket Soloist tanpa autentikasi; relay sekarang `network_mode: host` | Soloist cuma di `127.0.0.1:9090`; relay tetap cuma port 3000; dashboard pakai password |
| avahi-daemon dimatikan permanen (nama `ai-server.local` hilang) | Semua akses lewat IP; jalan pulang `sudo systemctl enable --now avahi-daemon.socket avahi-daemon.service` (Soloist dimatikan dulu, rebutan UDP 5353) |
| Spotify memutus klien tidak resmi (audio key ditolak di akun baru, login berubah — 2025–2026) / melanggar ToS | Tes di mini PC sebelum port apa pun; jalur resmi Soloist (B) atau Dexter sebagai remote (C) |
| Musik dikeraskan: wake word kalah oleh musik ("budeg"); amp, speaker, dan suplai bekerja keras terus-terusan | Turunkan `MUSIK_GAIN_DB` (3–4) lewat compose. Limiter menjaga puncak digital di −1 dBFS. Proper: AEC + jalur referensi (EP 12). Speaker restart saat lagu keras = curigai brownout suplai |
| 2 driver Tunebox diparalel = 2 Ω di MAX98357A: suara hilang / speaker mati di volume penuh (17 Des malam) | Elko 470 µF di VIN (sudah, membantu); volume musik −3 dB di tab Suara; **selesai: 2× MAX98357A, 1 driver 1 ampli (terpasang, dikonfirmasi 22 Des)** |
| Antena ESP32 di dalam boks (ketutup, dekat magnet/baterai/step-up, keteken kabel) — glitch 21 Des | Ujung antena menghadap dinding plastik, bebas logam & kabel (keepout ±15 mm); tes buka vs tutup boks |
| Baterai 18650 beda merek / palsu diparalel | Satu pasang satu merek, tegangan disamakan; label > 3.500 mAh = palsu |
| Tuning suara: boost bass/volume bikin ampli & suplai kerja lebih keras | Meter limiter di tab Suara; jangan boost bass di driver tanpa boks; Bypass/Reset datar; `RELAY_TUNING=off` |

---

## 11. Lingkungan & lokasi

- Laptop Windows (Git Bash/MINGW64 + PowerShell). Repo **`D:\VScode\Speaker-AI-Esp32`** (pindah 22 Nov dari path berspasi), GitHub **`RaihanAlfarij/speaker-ai-esp32`** (branch main, MIT).
- Port speaker: **COM5** (CH343).
- Server: mini PC `~/xiaozhi-server/` (salinan dari repo `server/`, ditambah `data/.config.yaml`, `harga-emas.env`, `harga-emas-data/` yang tidak ada di repo). Relay: `relay.env` (rahasia) + volume Docker `relay-data` juga hanya di mini PC. Halaman tes: `D:\digital-human`.
- Relay di mini PC (28 Des): image yang jalan **`xiaozhi-relay-raihan:e60ce48-r7-iot`**; image lama `r1`, `r2-musik`, `r3-keras`, `r4-lanjut`, `r5-suara`, `r6-lirik`; sumber & compose lama `relay.r1`–`relay.r6`, `docker-compose.yml.r1`–`.r6`. Setelan tuning tersimpan di volume `relay-data` (`suara.json`).
- Backup firmware: `D:\VScode\esp-backup\` — `xiaozhime-v2.6.0-hijason.bin` (flash penuh versi xiaozhi.me, 1 Des) dan `xiaozhi-app-8des-ting.bin` (partisi app build kedua, 8 Des), `xiaozhi-app-8des-muka.bin` (partisi app build ketiga — muka Dexter, sebelum popup volume), `xiaozhi-app-9des-volume.bin` (build keempat — popup volume, sebelum layar teknis), `xiaozhi-app-9des-layar-teknis.bin` (build kelima — layar teknis Dexter, sebelum Hi Dexter), `full-15des-sebelum-hi-dexter.bin` (flash penuh 16 MB, 15 Des — build kelima + WiFi & Custom OTA URL; satu-satunya jalan balik penuh dari Hi Dexter), `full-16des-hi-dexter-sebelum-layar-musik.bin` (flash penuh 16 MB, 16 Des — build keenam Hi Dexter + WiFi & Custom OTA URL, sebelum layar musik), `full-22des-sebelum-lirik.bin` (flash penuh 16 MB, 22 Des — build tombol Tunebox 21 Des + WiFi & Custom OTA URL, sebelum mode lirik), `full-28des-sebelum-tombol-power.bin` (flash penuh 16 MB, 28 Des — build mode lirik 22 Des + WiFi & Custom OTA URL), `full-29des-sebelum-tes-rilis.bin` (flash penuh 16 MB, 29 Des — build tombol POWER 28 Des + WiFi & Custom OTA URL, sebelum tes rilis v0.2.0). Foldernya dulu di `D:\esp-backup\`; ketahuan sudah pindah 28 Des (devlog lama masih memakai path itu).
- Peta repo: `CLAUDE.md` (pintu masuk) · `docs/catatan/` (status terkini: `teknis.md`, `konten.md`) · `docs/PRD.md` (spesifikasi) · `docs/hardware/` (pinout, power, bom) · `hardware/schematics/` (wiring.svg) · `firmware/README.md` (panduan build, EN; versi lama `docs/arsip/build-firmware-22nov.md`) · `docs/devlog.md` (log harian, terbaru di atas) · `docs/decisions/` (ADR 0001–0014) · `docs/sessions/` (brief lintas proyek: plugin harga emas ⇄ Artharium) · `firmware/xiaozhi-esp32` (submodule) · `server/` (compose, Dockerfile, config contoh tanpa key, plugin `get_gold_price`, layanan `harga-emas`, tes Gemini Live `tes-live/` + sampel suara `sampel_suara.py`, relay Gemini Live `relay/`) · `docs/arsip/` (dokumen lama, jangan dipakai sebagai acuan).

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
| 6 Des | EP 08 tayang (IG + TikTok). Saran penonton → tes **Gemini Live**: suara pertama 1,9–2,6 dtk (dulu ±10), Google Search gratis jalan, Rp2.540.000 = situs Logam Mulia; suara Achird; laporan HP Artharium ditunda. Malam: **relay Gemini Live** jalan di mini PC (port 3000) lewat halaman tes; jeda acak 5–43 dtk ditelusuri 4 putaran → VAD Gemini; VAD di relay → **1,7–3,8 dtk**; lanjut putaran E–H2: saring bunyi lewat transkrip, tool jam, tutup sesi diam 120 dtk (batas sambungan Live ±10 mnt) → **speaker asli tersambung ke relay** lewat *Custom OTA URL* (tanpa flash); uji pertama jawaban batal oleh bunyi pendek → syarat 400 ms saat menunggu jawaban → uji kedua mulus |
| 8 Des | EP 09 tayang (7 Des). Langkah 10 di speaker: suara **Orus** (audisi 16 suara), persona **Dexter gue/lu**, tidur 60 dtk, tutup mic lewat ucapan, nyela pakai wake word tanpa putus (fix 1007), rekaman wake word dibuang, aturan bisu dipersempit; **build firmware kedua** (`SEND_WAKE_WORD_DATA=n` → bunyi "ting"). Malam: **muka OLED Dexter** (build ketiga: jam gulir, mata dengerin/mikir/ngomong/senyum) + relay kirim emosi muka + kunci mikir |
| 9 Des | Dini hari (langkah 10c): **ingatan Dexter** (ringkasan otomatis per sesi), aturan percakapan di relay, suara pelan/jauh tertangkap (derau persentil 20); **build keempat**: popup volume tipis di tepi kanan, touch jadi tombol volume (ternyata TTP223 aktif HIGH — sempat terbaca kebalik), BOOT = mic; **volume & lampu lewat suara** (tool MCP perangkat); **layar teknis Dexter** (mata bangun pelan-pelan saat boot, teks santai): siang sempat boot loop (pointer font menggantung), diperbaiki, jalan 13.1x |
| 15 Des | **Repo dirapihin (checkpoint):** semua README jadi bahasa Inggris (root jadi pintu depan: fitur, wiring, langkah build, dua pilihan otak: server resmi / relay sendiri), README baru di `docs/`, `docs/decisions/`, `docs/sessions/`, `content/`; skematik wiring `hardware/schematics/wiring.svg`; panduan build pindah ke `firmware/README.md`; `pinout.md` disamakan dengan firmware 9 Des; kode Kotlin Artharium dihapus; catatan uji relay dipisah ke `server/relay/TUNING-LOG.md`. Siang: **rilis firmware `v0.1.0`** di GitHub (image siap flash lewat browser, tanpa ESP-IDF; README *Option A prebuilt*), persona Dexter disusun ulang & disimpan di repo, About repo diisi (deskripsi, link IG, 8 topic). Sore: **wake word "Hi Dexter"** (Custom Wake Word MultiNet7, threshold 15, ±2 m) — backup flash penuh, build & tes di speaker, shot before/after hook EP 11, permanen lewat `build.py --wake-word custom` (fork `c3961e8`, repo `c8e2538`), README diperbarui. Malam: **riset Spotify opsi A** → rekomendasi no-go untuk EP 11 (audio key ditolak di akun baru, cspot induk tidak dirawat, IDF 6 / Mbed TLS 4, RAM internal); **Premium Standard aktif**; tes di mini PC: librespot ditolak audio key (A gugur), **Soloist muter lagu asli lewat speaker bayangan (B lolos)**; 22.24 **musik Spotify keluar dari Dexter** ("puterin lagu honeybee", relay r2-musik) |
| 16 Des | Dini hari: **musik dikeraskan** (relay r3: penguat +6 dB + limiter, level musik & suara Dexter di log; musik setara suara Dexter, Dexter agak budeg di musik keras) · shot Spotify EP 11 1–5 terekam · **layar musik OLED** (build ketujuh: judul, penyanyi, garis waktu, ⏮ ⏸ ⏭, posisi/durasi; tahan BOOT = mode senyum) · README relay musik · bersih-bersih mini PC · kerangka EP 11 |
| 17 Des | EP 11 tayang. **Repo disinkronkan:** README root, `firmware/`, `server/` menyebut musik Spotify & layar musik OLED (fase 4 mulai) · batasan musik dicatat (cuma bisa dimulai lewat Dexter) · 2 sdkconfig pembanding dihapus. Sore–malam: relay **r4-lanjut** (musik lanjut sendiri 3 dtk setelah disela, lagu dari HP keluar di Dexter; tes speaker T1–T12, bug "lagu sebelumnya" dibetulkan) → **r5-suara** (tab Suara di dashboard: low cut, EQ 5 band, volume musik & suara Dexter; setelan dasar dipakai). Keluhan baru: suara hilang / mati di volume penuh, kresek, glitch (2 driver paralel = 2 Ω; elko 470 µF membantu). Brief EP 12 (singkat: ganti speaker + tuning + pembanding Nest Mini) |
| 18 Des | 00.32 driver Tunebox masuk ke boks aslinya (masih paralel 2 Ω, daya 2 kabel USB-C). **EP 12 tayang** (ganti speaker). Analisis suara dari rekaman: dengung 250–315 Hz & bass hilang vs Nest Mini, suara hilang di B01/C01 (tersangka jumper + suplai), macet kecil juga ada di speaker lama (dugaan WiFi/buffer); setelan tab Suara disarankan (low cut 100, Low-mid −7, Presence/Treble +2) belum dicoba |
| 20 Des | Modul UPS LX-2BUPS datang & diukur: UPS+ tetap 4,939 V saat USB dicabut → Dexter dari UPS+, tanpa dioda OR |
| 21 Des | Wiring disepakati: 2× MAX98357A, tombol Tunebox (V− 47, V+ 40, PP 0, POW 39), mic INMP441 di lubang jack, IP2312 cuma colokan USB-C. Malam: **Dexter pindah ke PCB bolong + boks Tunebox** (tanpa shot). Glitch: suara + musik hilang bareng, musik mandek lalu ngebut (dugaan WiFi/antena). Fase 3 diubah → EP 13–15 format POV |
| 22 Des | **EP 13 tayang sebagai Trial Reel IG** (POV, 22 dtk). Konfirmasi hardware: 2× MAX98357A terpasang, mic di lubang mic bawaan (searah driver), tombol Tunebox normal semua, jalan dari baterai aman. Firmware tombol di-commit di fork. Siang: **relay r6-lirik** — penyanyi lagu berikutnya dari Spotify Web API (layar playlist beres), lirik LRCLIB mode `log` (4/4 lagu ketemu); desain mode lirik OLED diputuskan; sore **firmware mode lirik** (build kedelapan, fork `f7bfba4`) di-flash, `RELAY_LIRIK=on`, offset 1000 ms; fork & repo utama di-push |
| 23–26 Des | Rekam EP 13–15 storytelling: USB dicabut 2 kali, sekali pas musik jalan → Dexter tetap nyala dari baterai. **EP 13 storytelling tayang 24 Des, EP 14 tayang 26 Des**; EP 15 (boks Tunebox) selesai diedit, belum tayang. Firmware & relay tidak berubah |
| 28 Des | Dini hari–siang: PRD, bom, ADR 0012–0014 dikejar. ±16.00: **EP 15 tayang**. Malam: **tombol POWER + indikator baterai** dirakit dan di-flash (saklar P-MOSFET ditahan GPIO 8, baterai GPIO 9, charger GPIO 10, ikon di muka diam/playlist/lirik). Tengah malam: **relay r7-iot** — perintah ke perangkat yang gagal dilaporkan gagal, modul mati ketahuan 9–12 dtk; lulus tes suara pakai modul AC tiruan |
| 29 Des | **Rilis firmware `v0.2.0`** (Hi Dexter, layar musik & lirik, tombol volume, POWER + baterai). Ketahuan sebelum terbit: Dexter masih melapor sebagai papan bawaan xiaozhi, jadi bisa ketimpa OTA server resmi → nama papan sendiri `raihan-dexter` (fork `b34642f`), image dites di server resmi. README dan foto depan diperbarui. Sore: penerima IR 1838 datang, firmware perekam remote AC disiapkan (belum jalan di board asli) |
| 30 Des | Dini hari: **Dexter mengontrol dua AC lewat suara** (modul ESP32 + LED IR, masih breadboard). Remote terekam: Sharp `SHARP_AC`, Panasonic `PANASONIC_AC32` dengan ON/OFF toggle. LED harus lurus ke AC. Siang: **modul pindah ke PCB bolong**, pin ditukar (Sharp 26, Panasonic 25), jeda 500 ms antar kiriman |
