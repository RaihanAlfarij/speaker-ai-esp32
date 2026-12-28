# 0013 — Daya: modul UPS 5 V jadi (LX-2BUPS)

- **Tanggal:** 2026-12-20 (dicatat sebagai ADR 27 Des 2026)
- **Status:** Diterima
- **Menggantikan:** [0003](0003-boost-mt3608.md) (boost MT3608) beserta rangkaian IP2312 + BMS + load sharing di `docs/hardware/power.md`.

## Konteks

- Rancangan lama butuh empat bagian yang dirakit sendiri: charger, proteksi baterai, pengalih daya, dan step-up.
- Modul LX-2BUPS sudah berisi keempatnya, plus 2 holder 18650.
- Hasil ukur Raihan (20 Des): UPS+ tetap 4,939 V saat USB dicabut.

## Keputusan

1. Dexter disuplai dari **UPS+/UPS−** modul LX-2BUPS (varian 5 V), tanpa dioda OR atau P-MOSFET tambahan.
2. Baterai **2 sel 18650 satu merek, paralel** (1S2P), tegangan disamakan sebelum dipasang.
3. IP2312 cuma jadi colokan USB-C ke input modul.

## Konsekuensi

- USB dicabut saat musik jalan: Dexter tetap nyala, tidak restart (rekaman 23 Des).
- Modul tidak punya saklar, jadi Dexter nyala terus selama baterai terpasang. Tombol POWER butuh P-MOSFET + firmware (belum dikerjakan).
- **Belum diukur:** tegangan UPS+ di volume penuh dan lama tahan baterai.
- Rancangan MT3608 disimpan untuk PCB cetak nanti.
