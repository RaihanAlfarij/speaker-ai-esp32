# Desain Daya

> **Diganti 20 Des 2026.** Rancangan yang dipakai: satu modul UPS 5 V (**LX-2BUPS**) yang sudah berisi charger, proteksi baterai, pengalih daya, dan step-up; Dexter disuplai dari **UPS+/UPS−**, IP2312 cuma jadi colokan USB-C ke input modul. Hasil ukur & aturan pasang: [`teknis.md`](../catatan/teknis.md) bagian 3, *Fase 3*. Rancangan lama ada di bagian bawah, disimpan untuk PCB cetak nanti.

## Saklar daya & baca baterai (dipakai sejak 28 Des 2026)

```
UPS+ ──┬──────────── S │ P-MOSFET │ D ──────► 5V Dexter (devkit + 2× MAX98357A)
       ├── 100k ──┐      G
       └── 100nF ─┴──────┴── Rg ── PULL

PULL ─────►|── 1N4148 ──┬── tombol POW ── GND
GPIO 39 ──►|── 1N4148 ──┘                          (GPIO 39: pull-up 10k ke 3V3)

PULL ── C │ BC547 │ E ── GND
            B ──┬── 47 µF (+ ke basis) ── GND
                └── 10k ── GPIO 8

BAT+ ── 100k ──┬── GPIO 9            5V+ (input charger) ── 68k ──┬── GPIO 10
               ├── 100k ── GND                                    └── 100k ── GND
               └── 100nF ── GND
```

- **Cara kerja:** POW ditekan → gate turun → listrik masuk → firmware bikin GPIO 8 HIGH → BC547 menahan gate, tombol boleh dilepas. Mati: GPIO 8 LOW.
- **Rg:** 1k untuk IRF4905, 10k untuk AO3401A. IRF4905 bukan tipe logic-level: ambang gate −2 sampai −4 V, RDS(on) cuma dijamin di −10 V. Dengan 10k ada unit yang tidak mau nyala (simulasi).
- **47 µF di basis**, bukan di kolektor. Ini yang menahan saklar waktu ESP32 restart (±3 detik di tes meja).
- **100 nF gate–source** wajib: meredam lonjakan arus waktu elko di sisi Dexter terisi.
- **BC547:** urutan kaki standar dari sisi datar C-B-E. Di rakitan ini yang jalan justru posisi kebalikannya, jadi cek dulu (soket hFE, atau tes nahan pakai LED).
- **GND = UPS−**, bukan minus baterai (proteksi modul ada di jalur minus).
- Jalur 5 V jangan lewat breadboard. Puncak arus waktu bass keras diperkirakan ±2,5 A.
- Tes tanpa ESP32: beban LED + 330 Ω, ujung 10k (yang ke GPIO 8) ditempel ke 5V Dexter = tetap nyala, ke GND = mati.
- **USB devkit nyolok ke laptop:** listrik tidak bisa diputus, jadi Dexter tidur (*deep sleep*). Bangunin lewat Play/Pause.

---

## Rancangan lama (sebelum 20 Des)

```
USB-C 5V ──► IP2312 ──► BMS 1S ──► Baterai 1S2P (18650)
   │                                  │
   └──(Schottky)──┬──(P-MOSFET)───────┘   ← load sharing
                  ▼
           MT3608 boost 5,0–5,1 V
                  ├──► MAX98357A (VDD 5V)
                  ├──► ESP32-S3 devkit (pin 5V → LDO onboard)
                  └──► Ring WS2812 (5V)
```

## IP2312 (charger)
- Charger buck sinkron 5 V → Li-ion 1 sel, maks 3 A, efisiensi ±94 %.
- Arus charge: `ICHG = 135000 / RICHG`. **1S2P → 68 kΩ (≈ 2 A, ±1 A per sel)**. 1S4P → 3 A boleh.
- Pin NTC: kalau tidak dipakai, ikat ke GND lewat **51 kΩ** (jangan floating). Charger throttle > 43 °C, stop > 45 °C.
- IP2312 **tidak punya power path** dan punya timeout charge 24 jam → wajib load sharing (di bawah).

## Load sharing
Saat USB tercolok: sistem diberi daya dari VBUS lewat Schottky, jalur baterai diputus P-MOSFET (gate ditarik oleh VBUS). Tujuannya: charger bisa mendeteksi baterai penuh, dan baterai tidak terus "dicas sambil dipakai".

## MT3608 (boost)
- Batas arus switch internal 4 A (dijamin desain), cukup untuk puncak ±1,1 A di rail 5 V (amp ±0,75 A + ESP32 ±0,35 A).
- **Ganti trimpot dengan resistor tetap**: `VOUT = 0,6 × (1 + R1/R2)` → R1 = 75k, R2 = 10k ≈ 5,1 V. (MAX98357A maks 5,5 V.)
- Induktor modul murah cepat jenuh → kalau suara pecah/ESP32 reset saat bass, ganti induktor Isat ≥ 3 A.
- Elco 470–1000 µF low-ESR dekat VDD amp.
- Non-sinkron → efisiensi lebih rendah, perkiraan daya tahan turun ±10–15 %.
- Jauhkan dari mic; beri filter RC/LC pada 3V3 mic bila ada noise.

## Proteksi baterai
- BMS 1S rating ≥ 3 A.
- Monitor tegangan via ADC (pembagi 100k/100k), **cutoff software ±3,3 V**. Cutoff BMS (±2,4–2,5 V) hanya pengaman terakhir.
- Sel paralel: satu tipe/kapasitas, samakan tegangan sebelum disambung, **spot weld** (bukan solder).

## Estimasi daya tahan (kasar)
Rata-rata 1,5–2 W (ESP32 WiFi aktif + amp volume sedang + rugi boost):
- 1S2P (±18 Wh): **8–12 jam**
- 1S4P: 16–24 jam (casing jauh lebih besar)
