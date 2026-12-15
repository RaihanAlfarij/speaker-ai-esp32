# PRD — Speaker AI ESP32

| | |
|---|---|
| **Pemilik** | Raihan (Hardware Engineer) |
| **Status** | Draft v0.3 — fase 2 berjalan (server sendiri) |
| **Tanggal** | 17 November 2026, diperbarui 2 Desember 2026 |
| **Repo** | `speaker-ai-esp32` (lisensi MIT) |

---

## 1. Ringkasan

Speaker pintar **kompak dan portable** berbasis **ESP32-S3-N16R8** yang bisa diajak ngobrol seperti chatbot AI (Bahasa Indonesia & Inggris, mendukung bahasa lain), memutar musik, dan mengontrol perangkat smart home. Hardware dirakit sendiri dari nol; firmware memakai base open-source **xiaozhi-esp32** yang kemudian dimodifikasi; "otak" AI dijalankan di **server sendiri** (xiaozhi-esp32-server) supaya bisa ditambah plugin (Spotify, YouTube, IoT).

Proses pembuatannya sekaligus dijadikan **seri konten** (IG feed carousel + Reels → Shorts, TikTok, Threads).

Acuan pengalaman: **Google Nest Mini gen 2** (suara jernih, tombol volume, saklar mic fisik, LED status, jawab pertanyaan) — tapi dengan AI generatif dan bisa dikustom penuh.

## 2. Tujuan

1. **Pribadi (sekarang):** speaker AI yang dipakai sendiri setiap hari.
2. **Konten:** dokumentasi build sebagai seri edukasi di media sosial.
3. **Nanti (opsional):** open-source di GitHub → jual modul kit → jual unit siap pakai.

Prinsip: **biaya bulanan seminimal mungkin**, setiap fase menghasilkan sesuatu yang bisa didemokan.

## 3. Ruang lingkup

### Masuk MVP
- Ngobrol dengan AI (tanya-jawab, "berpikir" sebelum menjawab) dalam Bahasa Indonesia & Inggris
- Wake word + tombol/sentuh untuk bicara
- WiFi dengan banyak SSID tersimpan
- OLED interaktif + ring LED status
- Putar musik (streaming dari server)
- Kontrol perangkat IoT buatan sendiri + Home Assistant (opsional)
- Baterai 1S + charging USB-C, casing kompak

### Ditunda (bukan MVP)
- **Koneksi ke speaker Bluetooth lain (F7)** — ESP32-S3 hanya punya BLE, tidak mendukung Bluetooth Classic/A2DP. Opsi nanti: ESP32 klasik sebagai co-processor A2DP, atau migrasi ke ESP32-S31 (punya BT Classic + LE Audio).
- EQ hardware (DSP TAS5805M), mic array dengan AEC hardware, PCB custom, produk komersial.

## 4. Kebutuhan fungsional

| ID | Fitur | Prioritas | Kriteria selesai |
|---|---|---|---|
| F1 | Interaksi AI | P1 | Bisa tanya-jawab bebas dalam B. Indonesia & Inggris, jawaban diucapkan; mode "berpikir" (model reasoning) bisa diaktifkan |
| F2 | Musik | P2 | Perintah suara "putar lagu X" → musik diputar dari server; pause/next/volume via suara & tombol |
| F2a | Akun Google / YouTube / Spotify | P2–P3 | YouTube (via server, jalur tidak resmi) dan Spotify (Spotify Connect, perlu Premium) bisa dipanggil sebagai plugin. "Google" = Gemini API + API Google lain via OAuth di server (Google Assistant tidak bisa ditanam) |
| F3 | Kontrol IoT | P2 | Perintah suara mengontrol modul IoT sendiri (MQTT) dan/atau entitas Home Assistant (MCP) |
| F4 | WiFi multi-SSID | P1 | Simpan ≥3 SSID, auto-pindah ke jaringan yang tersedia, provisioning lewat HP |
| F5 | Kompak & portable | P2 | Berbasis baterai 1S2P, casing 3D print, ukuran setara speaker portable kecil |
| F6 | OLED interaktif | P1 | Tampil status (WiFi, baterai, mendengar/bicara), teks/emoji, menu sederhana |
| F7 | Ke speaker Bluetooth lain | **Ditunda** | Lihat bagian 3 |
| F8 | Suara jernih + atur bass/treble | P2 | Tidak pecah di volume maksimal; EQ software (bass/treble) bisa diatur via suara/menu |

## 5. Kebutuhan non-fungsional

| Aspek | Target |
|---|---|
| Bahasa | Utama ID & EN; bahasa lain mengikuti kemampuan STT/LLM/TTS |
| Respons | Suara jawaban mulai terdengar ≲ 3 detik setelah selesai bicara (target awal) |
| Baterai | ≥ 8 jam pemakaian campuran (1S2P) |
| Privasi | Saklar mic **fisik** (memutus mic, bukan mute software); server milik sendiri |
| Biaya bulanan | < Rp50.000 untuk pemakaian pribadi (server di rumah + API murah) |
| Open-source | Kode & dokumentasi rapi, atribusi xiaozhi (MIT) dijaga |
| Keamanan baterai | Proteksi BMS, cutoff software ~3,3 V, NTC (versi final) |

## 6. Arsitektur

```
[Speaker ESP32-S3]  ⇄ WiFi ⇄  [Server sendiri]  →  [Layanan luar]
 mic, wake word,               STT (Whisper)        LLM API (Gemini, dll)
 amp+speaker, OLED,            LLM orchestrator     Musik (YouTube/Spotify)
 LED ring, touch               TTS (Edge id-ID)     IoT (MQTT / Home Assistant)
                               plugin & MCP
```

### 6.1 Lapis perangkat — firmware
- Base: **xiaozhi-esp32** (MIT), board profile `bread-compact-wifi`, OLED **SH1106 128×64**.
- Repo firmware = fork **`RaihanAlfarij/xiaozhi-esp32`**, dipasang sebagai git submodule `firmware/xiaozhi-esp32` (branch kerja `speaker-ai`, remote `upstream` → repo asli).
- Modifikasi rencana: ring WS2812 (status), 2 sensor touch (talk & volume tap/hold), UI OLED versi sendiri, bahasa default, server URL ke server sendiri.
- Toolchain: **ESP-IDF v6.1.1** lewat EIM (source xiaozhi 2.6.0 butuh ≥ 6.0.1; IDF 5.x tidak didukung). Langkah build: [`firmware/README.md`](../firmware/README.md).

### 6.2 Lapis otak — server
- **xiaozhi-esp32-server** (Python, Docker) di **mini PC rumah** (Ubuntu 26.04, mode server-only) — [ADR 0007](decisions/0007-server-mini-pc-rumah.md). Akses dari luar rumah (VPS / Cloudflare Tunnel + autentikasi) di tahap 2.
- STT: **Whisper large-v3-turbo via Groq** (multibahasa termasuk ID, sangat murah). Catatan: ASR default xiaozhi (SenseVoice) tidak mendukung Bahasa Indonesia (catatan lama — 3 Des Raihan menilai server resmi sudah cukup akurat; alasan server sendiri dikoreksi di [ADR 0010](decisions/0010-tujuan-server-sendiri.md)).
- LLM: Gemini Flash (atau LLM lain yang kompatibel API OpenAI).
- TTS: Edge TTS `id-ID-ArdiNeural` / `id-ID-GadisNeural` (gratis, endpoint tidak resmi — ganti TTS berbayar bila komersial).
- Plugin: folder `plugins_func/` di server → kode plugin kita disimpan di `server/plugins/` repo ini.

### 6.3 Lapis integrasi
- **Musik:** YouTube → server mengambil stream audio → ESP32 memutar. Spotify → Spotify Connect (cspot) / Music Assistant, butuh Premium.
- **Smart home:** perangkat buatan sendiri via **MQTT**; Home Assistant via **MCP** (mis. integrasi HACS `ha-mcp-for-xiaozhi`).

## 7. Hardware

### 7.1 Komponen (status 17 Nov 2026)
Lihat detail di [`docs/hardware/bom.md`](hardware/bom.md).

| Komponen | Status |
|---|---|
| ESP32-S3-N16R8 devkit | ✅ ada |
| INMP441 (mic I2S) | ✅ ada |
| MAX98357A (amp I2S 3,2 W/4 Ω) | ✅ ada |
| Speaker 4 Ω 5–10 W neodymium | ✅ ada |
| OLED 1,3" SH1106 I2C | ✅ ada |
| Ring WS2812B 16 LED (5050) | ✅ ada |
| Sensor touch ×2 (TTP223) | ✅ ada |
| Modul charger IP2312, boost MT3608, BMS 1S | ✅ ada |
| Baterai 18650, komponen pasif (load sharing, resistor, kapasitor) | ⬜ cek `bom.md` |

### 7.2 Pinout
Mengikuti board `bread-compact-wifi` xiaozhi supaya firmware siap pakai langsung jalan. Detail: [`docs/hardware/pinout.md`](hardware/pinout.md).

| Fungsi | GPIO |
|---|---|
| Mic INMP441 WS / SCK / SD | 4 / 5 / 6 |
| Amp MAX98357 DIN / BCLK / LRC | 7 / 15 / 16 |
| OLED SDA / SCL | 41 / 42 |
| Touch 1 (talk) / Touch 2 (vol) | 47 / 40 |
| WS2812 data | 21 (modifikasi) |
| Lampu demo IoT | 18 |

### 7.3 Daya
1S2P 18650 → BMS 1S → IP2312 (charge ~2 A) ; rail sistem lewat load-sharing (Schottky + P-MOSFET) → MT3608 boost 5,0–5,1 V (resistor tetap) → amp + devkit. Detail & alasan: [`docs/hardware/power.md`](hardware/power.md).

### 7.4 Akustik
Mono: 1 driver 4 Ω + passive radiator (dari speaker BT bekas atau beli). Box tertutup rapat; ukuran dihitung dari parameter T/S driver final (contoh DMA45-4 → ~150 mL untuk Qtc ≈ 0,707).

## 8. Roadmap

| Fase | Isi | Tanda selesai | Milestone carousel |
|---|---|---|---|
| **0** | Persiapan: komponen, repo, PRD | Repo & PRD ada di GitHub | Ep 1–2 |
| **1** | Rakit breadboard + flash firmware siap pakai xiaozhi + server resmi xiaozhi.me | Bisa ngobrol dengan AI | Ep 5–6 |
| **2** | Server sendiri (Docker) + Whisper + LLM + TTS Indonesia + plugin info terkini; build firmware sendiri (SH1106) | Server milik sendiri, minimal setara server resmi, tahu harga emas hari ini | Ep 7 |
| **3** | Modifikasi firmware: ring LED, touch, UI OLED, multi-SSID | Tampilan & kontrol versi sendiri | Ep 8 |
| **4** | Plugin: musik (YouTube, Spotify) + IoT (MQTT, HA/MCP) | "Putar lagu X", "nyalakan lampu" jalan | Ep 10–11 |
| **5** | Daya portable + box akustik + casing 3D | Unit portable utuh | Ep 3–4, 9 |
| **6** | Finishing, uji harian, rilis open-source | Rilis v1.0 di GitHub | Ep 12 |
| **7** | Rakitan kedua untuk tutorial YouTube (jalur C) | Video tutorial tayang | Tutorial |
| Nanti | Bluetooth out, PCB custom, DSP/EQ hardware, kit & produk | — | — |

> **Status per 3 Des 2026:** fase 0–1 selesai; fase 2 berjalan (build firmware sendiri ✅, server 4 dari 11 langkah). Detail: [`catatan/teknis.md`](catatan/teknis.md). Kolom "Milestone carousel" merujuk rencana konten lama — konten sekarang mengikuti [ADR 0009](decisions/0009-konten-progress-ep.md).

Progres harian dicatat di [`docs/devlog.md`](devlog.md).

## 9. Rencana konten

- Branding publik **"Asisten Pintar"**; "Speaker AI" hanya istilah internal. Nama asisten **Dexter**. Atribusi xiaozhi (MIT) selalu disebut.
- Status, data, dan rencana konten: [`catatan/konten.md`](catatan/konten.md). Ringkasan: [`content/plan.md`](../content/plan.md).
- Keputusan berlaku: [ADR 0009](decisions/0009-konten-progress-ep.md) — 1 progress 1 EP (`EP NN · FASE N`) + jalur pengisi aesthetic; ritme sesempatnya, idealnya 1 post/hari.
- Tutorial YouTube tetap dibuat dari rakitan kedua setelah v1 jadi (fase 7).
- Rencana lama (daily vlog, VO per fase, carousel 12 topik) ada di `content/arsip/` — bukan acuan.
- **Privasi sebelum posting:** jangan tampilkan password WiFi, API key, `.config.yaml`, email pribadi.

## 10. Biaya (perkiraan)

- **Hardware prototipe:** < Rp1 juta (sebagian besar sudah dibeli).
- **Bulanan:** STT Groq ≈ gratis; LLM Flash ≈ Rp20–40 rb; TTS Edge gratis; server di rumah (listrik). Target < Rp50 rb/bulan.

## 11. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| YouTube tidak punya API resmi; integrasi komunitas sering rusak | Musik YouTube mati sewaktu-waktu | Jadikan plugin terpisah, siapkan alternatif (Spotify, radio, file lokal) |
| Spotify Connect butuh Premium | Fitur terbatas | Opsional |
| Free tier API (Gemini dll) berubah | Biaya naik / limit | LLM bisa diganti (API format OpenAI) |
| Server resmi xiaozhi.me bukan untuk komersial | Tidak bisa dipakai produk | Hanya untuk tes fase 1; fase 2 server sendiri |
| Tanpa AEC hardware (INMP441 + MAX98357) | Sulit menyela saat speaker bicara/musik | Terima di MVP; upgrade ke codec ES8311+ES7210 / mic array nanti |
| Modul MT3608 murah (trimpot, induktor jenuh) | Overvoltage / brownout | Resistor tetap, induktor Isat ≥ 3 A, kapasitor bulk |
| ESP32-S3 tanpa BT Classic | F7 tidak bisa di S3 | Ditunda; co-processor ESP32 / ESP32-S31 |
| Jual perangkat nirkabel di Indonesia | Perlu sertifikasi Komdigi (dulu SDPPI/Postel) | Cek regulasi sebelum produksi |

## 12. Keputusan yang sudah diambil

Lihat [`docs/decisions/`](decisions/).
1. Firmware base xiaozhi-esp32 (bukan ESPHome/Home Assistant)
2. Server AI self-hosted (xiaozhi-esp32-server)
3. Boost MT3608 dengan perbaikan modul
4. Bluetooth ke speaker lain ditunda
5. Hardware dari nol, firmware dari base open-source yang dimodifikasi
6. Lisensi MIT
7. Konten: daily build vlog + carousel milestone; tutorial YouTube dari rakitan kedua
8. Jalur A jadi dokumenter VO per fase, default tanpa muka, produksi blok Build→Produksi→Tayang (menggantikan sebagian keputusan 7)
9. Server di mini PC rumah, Ubuntu + Docker, dua tahap: lokal dulu, akses luar rumah nanti ([ADR 0007](decisions/0007-server-mini-pc-rumah.md))
10. Konten hanya di 7 milestone besar + jalur pengisi; nama asisten **Dexter** ([ADR 0008](decisions/0008-konten-milestone.md), menggantikan bagian produksi keputusan 8)
11. Konten 1 progress 1 EP, penanda `EP NN · FASE N` ([ADR 0009](decisions/0009-konten-progress-ep.md), menggantikan keputusan 10; nama Dexter tetap)
12. Tujuan server sendiri: kemandirian & info terkini, bukan salah tangkap; patokan harga emas ([ADR 0010](decisions/0010-tujuan-server-sendiri.md))

## 13. Pertanyaan terbuka

- [x] ~~Nama asisten~~ → **Dexter** (1 Des 2026). Persona & wake word custom "Dexter" masih terbuka (wake word sekarang "Hi, Jason")
- [x] ~~Gaya konten~~ → dokumenter VO per fase, 1 fase = 3–6 episode (keputusan 8, ADR 0006)
- [x] ~~Tampil muka atau tidak; voice-over atau teks saja~~ → VO tanpa muka sebagai default; maks 1 episode bermuka per fase, opsional (keputusan 8, 22 Nov 2026)
- [x] ~~Server di mana~~ → mini PC rumah, dua tahap (ADR 0007, 1–2 Des 2026)
- [ ] Tahap 2 server: VPS atau Cloudflare Tunnel + domain
- [ ] 1 mic vs 2 mic / ES7210
- [ ] LLM utama (Gemini Flash vs alternatif) & perlu mode "thinking"?
- [ ] Driver final: speaker 4 Ω yang ada vs Dayton DMA45-4 + passive radiator
- [ ] 1S2P atau 1S4P (ukuran casing vs daya tahan)
