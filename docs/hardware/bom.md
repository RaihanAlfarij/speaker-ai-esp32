# Bill of Materials

Status: ✅ sudah ada · 🛒 dibeli/dalam pengiriman · ⬜ belum

## Inti
| Komponen | Qty | Status | Catatan |
|---|---|---|---|
| ESP32-S3-N16R8 DevKit | 1 | ✅ | |
| INMP441 mic I2S | 2 | ✅ | 1 spare / untuk 2-mic nanti. Unit #1 tidak menangkap suara saat fase 1 — cek |
| MAX98357A amp I2S | 3 | ✅ | 2 dipakai (1 driver 1 ampli, terpasang 22 Des), 1 spare |
| Boks + 2 driver speaker Bluetooth IT Tunebox (rusak) | 1 | ✅ | Dipakai sejak 16 Des: driver 4 Ω, passive radiator, tombol bawaan |
| Speaker 4 Ω 5–10 W neodymium | 2 | ✅ | Klaim "10 Hz–120 kHz" = marketing. Ukur DCR (3,2–3,8 Ω = OK) |
| OLED 1,3" SH1106 I2C | 1 | ✅ | |
| Ring WS2812B 16 LED 5050 | 1 | ✅ | Belum dipasang |
| Sensor touch TTP223 | 2 | ✅ | Diganti tombol Tunebox (21 Des) |

## Daya
| Komponen | Qty | Status | Catatan |
|---|---|---|---|
| **Modul UPS LX-2BUPS 5 V** | 1 | ✅ | Datang ±20 Des. Charger + proteksi + pengalih daya + step-up, 2 holder 18650 |
| Modul charger IP2312 | 2 | ✅ | Sejak 21 Des cuma colokan USB-C ke input modul UPS |
| Modul boost MT3608 | 2 | ✅ | Tidak dipakai (diganti modul UPS). Kalau dipakai lagi: trimpot → resistor tetap |
| BMS 1S | 3 | ✅ | Tidak dipakai (proteksi sudah ada di modul UPS). Kalau dipakai lagi: rating ≥ 3 A |
| Baterai 18650 | 4 | ✅ | 2 merek × 2. Pakai satu pasang satu merek (1S2P); label > 3.500 mAh = palsu |
| Holder 18650 | 2 | ✅ | Menyatu di modul UPS |

## Pasif & lain-lain

> ➖ = tidak perlu lagi sejak pakai modul UPS (20 Des). Disimpan untuk PCB cetak nanti.

| Komponen | Qty | Status | Untuk |
|---|---|---|---|
| Schottky SS34/SS54 | 2–3 | ➖ | Load sharing |
| P-MOSFET IRF4905 (TO-220) | 1 | ✅ | Saklar daya, terpasang 28 Des. Sementara: bukan tipe logic-level, jadi gate lewat 1k |
| P-MOSFET AO3401A (SOT-23) | 1 | ⬜ | Pengganti IRF4905, gate lewat 10k |
| BC547 | 1 | ✅ | Penahan saklar daya. Cek urutan kakinya dulu ([`power.md`](power.md)) |
| Dioda 1N4148 | 2 | ✅ | Tombol POWER: satu ke saklar, satu ke GPIO 39 |
| Elko 47 µF | 1 | ✅ | Basis BC547: saklar tetap nyala waktu ESP32 restart |
| Resistor 75k + 10k | beberapa | ➖ | Set MT3608 ≈ 5,1 V |
| Resistor 68k | 2 | ✅ | 1 dipakai buat baca charger (dulu RICHG IP2312 ≈ 2 A) |
| Resistor 100k ×4, 10k ×2, 1k ×1 + 100 nF ×2 | — | ✅ | Saklar daya + baca baterai & charger |
| Resistor 330 Ω | 2 | ⬜ | Data WS2812 |
| Elco 470–1000 µF 10 V low-ESR | 3–4 | sebagian | 470 µF 50 V terpasang di VIN ampli (17 Des). Sisanya: ring LED |
| Kapasitor keramik 100 nF / 10 µF | beberapa | ⬜ | Decoupling |
| Saklar slide | 2 | ⬜ | Saklar mic fisik + power utama |
| Breadboard, jumper, perfboard, header, kabel | — | ✅ | Perakitan; perfboard terpasang 21 Des. Sisa stok belum dicatat |

## Opsional / nanti
| Komponen | Untuk |
|---|---|
| Passive radiator | Bass. Sudah ada satu di boks Tunebox; beli lagi cuma kalau bikin boks sendiri |
| Dayton Audio DMA45-4 + passive radiator pasangannya | Driver final kualitas lebih baik |
| Induktor Isat ≥ 3 A | Upgrade MT3608 |
| NTC baterai | Proteksi suhu (versi final) |
| ESP32 klasik (WROOM-32) | Bluetooth A2DP ke speaker lain (F7, ditunda) |
