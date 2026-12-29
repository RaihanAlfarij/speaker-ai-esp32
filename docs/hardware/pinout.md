# Pinout — ESP32-S3-N16R8 DevKit

![Wiring](../../hardware/schematics/wiring.svg)

Mengikuti board profile `bread-compact-wifi` di xiaozhi-esp32 (`main/boards/bread-compact-wifi/config.h`, fork `RaihanAlfarij/xiaozhi-esp32` branch `speaker-ai`). Baris bertanda **(mod)** adalah perubahan kita dari config asli. Status: 28 Des 2026 (tombol POWER, saklar daya, dan baca baterai terpasang). Diagram di atas: kondisi 22 Des (PCB bolong di boks Tunebox), **belum memuat saklar daya & baca baterai** — rangkaiannya di [`power.md`](power.md).

> **Rilis `v0.1.0` memakai TTP223** (`TOUCH_ACTIVE_HIGH true`). Rilis `v0.2.0` dan branch `speaker-ai` memakai tombol Tunebox (sejak fork `31fc3e8`, 22 Des). Rincian: [`teknis.md`](../catatan/teknis.md) bagian 3, *Fase 3*.

| Modul | Pin modul | GPIO | Daya | Catatan |
|---|---|---|---|---|
| INMP441 | WS | 4 | 3V3 | |
| INMP441 | SCK | 5 | | |
| INMP441 | SD | 6 | | L/R → GND (kanal kiri) |
| MAX98357A | DIN | 7 | 5V | Sejak 22 Des: 2 modul di bus I2S yang sama, 1 driver 1 ampli (terpasang). GAIN dua-duanya ke GND (12 dB), SD dibiarkan kosong. OUT− bukan GND |
| MAX98357A | BCLK | 15 | | |
| MAX98357A | LRC | 16 | | |
| OLED SH1106 | SDA | 41 | 3V3 | I2C 0x3C. Pilih `display_model` = `OLED_SH1106_128X64` (opsi board, tidak perlu menuconfig) |
| OLED SH1106 | SCL | 42 | | |
| Tombol BOOT + Tunebox PP | — | 0 | — | BOOT onboard, PP diparalel. Klik = mulai/akhiri obrolan; saat masih menyambung = masuk setelan WiFi. Jangan ditahan saat menyalakan (mode download) |
| Tombol Tunebox V− (PREV) | ke GND | 47 **(mod)** | — | Volume −. Aktif LOW, pull-up 10 kΩ ke 3V3 dekat ESP32. Tekan = −10, tahan = jalan terus |
| Tombol Tunebox V+ (NEXT) | ke GND | 40 | — | Volume +. Aktif LOW, pull-up 10 kΩ ke 3V3 dekat ESP32. Tekan = +10, tahan = jalan terus |
| Tombol Tunebox POW | ke GND | 39 **(mod)** | — | Lewat dioda 1N4148 (gelang ke tombol), pull-up 10 kΩ ke 3V3. Dari mati: tahan ±1 dtk = nyala. Sentuh = popup baterai, tahan 2 dtk = mati |
| Saklar daya | basis BC547 lewat 10 kΩ | 8 **(mod)** | — | HIGH = listrik ditahan nyala, LOW = mati |
| Lampu demo IoT | — | 18 | — | GPIO18 → R 470 Ω → LED → GND. `LAMP_GPIO` di config asli (demo MCP) |
| LED onboard | — | 48 | — | Dipakai config asli, jangan dipakai lagi |
| WS2812B ring 16 | DIN | 21 **(mod, rencana)** | 5V | **Belum terpasang.** Resistor seri 330 Ω, elco 470–1000 µF di 5V, brightness ≤ 20 % |
| Baca baterai | titik tengah 100k/100k + 100 nF | 9 **(mod, ADC1)** | — | Dari BAT+. Maks 2,1 V di pin |
| Baca charger | titik tengah 68k/100k | 10 **(mod, ADC1)** | — | Dari 5V+ (input modul UPS). ±3 V di pin waktu charger nyolok |

**(mod) di config.h:** `TOUCH_BUTTON_GPIO` → `GPIO_NUM_NC` (push-to-talk pindah ke tombol BOOT), `VOLUME_DOWN_BUTTON_GPIO` 39 → 47, `VOLUME_BUTTON_ACTIVE_HIGH false` (sejak 21 Des; dulu `TOUCH_ACTIVE_HIGH true` untuk TTP223). Sejak 28 Des: `POWER_BUTTON_GPIO` 39, `POWER_HOLD_GPIO` 8, `BATTERY_GPIO` 9, `USB_GPIO` 10. Pin baterai harus GPIO 1–10 (ADC1), karena ADC2 dipakai bareng WiFi.

## Pin yang TIDAK boleh dipakai (N16R8)
- GPIO 26–32: flash SPI
- GPIO 35–37: octal PSRAM
- GPIO 19 / 20: USB D− / D+
- GPIO 0, 3, 45, 46: strapping (0 = BOOT)

## Catatan
- TTP223 **dilepas** dari GPIO 47/40 sebelum tombol Tunebox dipasang: keluarannya mendorong HIGH, jadi short kalau tombol ke GND ditekan. (Kalau masih memakai TTP223: jangan disentuh ketika menyalakan, dia kalibrasi saat power-on.)
- WS2812 dengan data 3,3 V dan suplai 5 V itu marginal (VIH = 0,7 × VDD). Kalau warna kacau: beri daya ring lewat 1 dioda (~4,3 V) atau pakai level shifter 74AHCT125.
- Saat masih ditenagai USB laptop, batasi brightness ring (16 LED putih penuh ≈ 1 A).
- Devkit klon yang dipakai: pin 5V **tidak** dialiri dari USB (terukur 0 V). Sejak fase 1, 5V disuplai dari luar (modul IP2312) ke pin 5V devkit + VIN amp, GND bersama. Jangan sambungkan 5V eksternal dengan 5V USB laptop secara langsung (mis. menjembatani pad IN-OUT, kalau ada) — arus bisa balik ke port laptop.
