# Vlog #3 — Wiring beres, waktunya flash

- **Tanggal & jam rekam:** 17.11.2026 · [jam]
- **Sesi kerja:** sesi 1 (malam 17 Nov)
- **Fase teknis:** 1 (wiring selesai → flash firmware)
- **Status:** ⬜ rekam · ⬜ edit · ⬜ posting (IG / Shorts / TikTok)

> Bagian kendala ada **dua versi** — pakai yang sesuai kejadian. [Kurung siku] = isi dari kejadian nyata.

## Tujuan video
Dokumentasi wiring (pakai pinout apa, jalur apa), kendala + pelajaran (kalau ada), lalu flash firmware → **cliffhanger: nyala nggak?**

## Naskah (±45 dtk)
> **[breadboard jadi]**
> "Semua udah ke-wiring. Tinggal satu pertanyaan: nyala nggak?"
>
> **[wajah]**
> "Oke, balik lagi guys. Semua komponen udah gue sambungin di breadboard."
>
> **[close-up breadboard, geser pelan]**
> "Biar gampang, pin-nya gue ikutin rangkaian standar dari project xiaozhi — namanya *bread-compact-wifi*. Jadi firmware siap pakainya bisa langsung jalan.
> Mic sama amplifier pakai jalur I2S — jalur audio digital. OLED-nya pakai I2C, cuma dua kabel data."
>
> **Versi A — ada kendala** *(wajah + footage HP 2 saat error)*
> "Tadi sempet ada masalah: [apa yang terjadi]. Ternyata [penyebabnya]. Udah gue benerin.
> Pelajaran buat lu: [tips singkat]."
>
> **Versi B — mulus** *(wajah)*
> "Sejauh ini mulus. Tapi ujian sebenarnya pas dinyalain."
>
> **[rekam layar flashing / HP 2 samping]**
> "Sekarang gue flash firmware-nya ke ESP32. Gue pakai firmware siap pakai dulu, biar ketahuan hardware-nya udah bener atau belum — modif-modifnya belakangan."
>
> **[wajah]**
> "Abis ini kita lihat… nyala nggak dia."
> *(potong tepat saat tombol reset ditekan → layar hitam)*

### Kartu kata kunci
1. **Udah ke-wiring — nyala nggak?**
2. **Pin ikut standar xiaozhi** (*bread-compact-wifi*) → firmware langsung jalan
3. **I2S** = mic & amp (audio digital) · **I2C** = OLED (2 kabel)
4. **Kendala → penyebab → pelajaran** (atau: mulus, ujiannya pas nyala)
5. **Firmware siap pakai dulu** → tahu hardware bener → nyala nggak?

## Kendala nyata (isi setelah kejadian)
- Apa yang error: 
- Penyebab: 
- Solusi: 
- Pelajaran / tips untuk penonton: 
- Jam kejadian di rekaman HP 2 samping: 

## Rencana video (±45 dtk, 9:16)
| Bagian | Durasi | Klip | Teks layar | Suara |
|---|---|---|---|---|
| Hook | 0–3 dtk | HP 1 close-up breadboard jadi (atau crop HP 2 samping) | stempel `● REC  VLOG #03` / `[tanggal] · [jam]` | "Semua udah ke-wiring…" |
| Buka | 3–6 dtk | HP 1 wajah | — | "Oke, balik lagi…" |
| Wiring | 6–18 dtk | HP 1 close-up geser pelan | `pinout: bread-compact-wifi (xiaozhi)` · `I2S: mic + amp` · `I2C: OLED` | "Biar gampang…" |
| Kendala | 18–28 dtk | A: footage error dari HP 2 samping → wajah · B: wajah | A: `❌ [kendala]` → `✅ [solusi]` | Versi A / B |
| Flash | 28–40 dtk | Rekam layar progress flashing (dipercepat) / HP 2 samping | `flash firmware siap pakai` | "Sekarang gue flash…" |
| Cliffhanger | 40–45 dtk | HP 1 wajah → potong saat reset → hitam | `Nyala nggak? → Vlog #4` | "Abis ini kita lihat…" |

## Shot list
| # | Kamera | Shot | Catatan |
|---|---|---|---|
| 1 | HP 2 samping | Nonstop selama wiring & debug | Momen error otomatis terekam — catat jamnya |
| 2 | HP 1 dipegang | Reaksi spontan 3 dtk saat ada yang aneh | Kalau sempat; kalau tidak, cukup dari HP 2 |
| 3 | HP 1 dipegang | Breadboard jadi, geser pelan ujung ke ujung | |
| 4 | Laptop | Rekam layar flashing (progress bar) | Zoom 125–150 % |
| 5 | HP 1 dipegang | Kabel USB dicolok, jari menekan BOOT/RESET | |
| 6 | HP 1 wajah | Naskah per blok, 2–3 take | Rekam setelah tahap wiring selesai |

## Caption
**Instagram Reels**
```
VLOG #3 — wiring beres, waktunya flash firmware.

Langkah di vlog ini:
1. Wiring di breadboard, pin ikut rangkaian standar xiaozhi (bread-compact-wifi) biar firmware siap pakai langsung jalan
2. Mic INMP441 + amp MAX98357A lewat I2S, OLED lewat I2C
3. [Kendala: … → solusi: …]
4. Flash firmware siap pakai dulu — buat ngecek hardware-nya udah bener sebelum dimodif

Nyala nggak? Lanjut di Vlog #4 😬

#speakerAI #ESP32 #ESP32S3 #xiaozhi #buildinpublic #diyelectronics #makerindonesia #breadboard #firmware #techvlog
```
**TikTok**
```
Vlog #3: wiring beres, flash firmware… nyala nggak nih? 😬
#speakerAI #ESP32 #buildinpublic #diyelectronics #fyp
```
**YouTube Shorts**
- Judul: `Vlog #3 — Wiring Beres, Nyala Nggak? #shorts`

## File footage
- `20261117_samping_sesi1-NN.mp4`
- `20261117_close_breadboard.mp4` · `20261117_close_reaksi-<apa>.mp4`
- `20261117_layar_flash.mp4`
- `20261117_wajah_vlog03-bNN.mp4`

## Checklist sebelum posting
- [ ] Versi kendala (A/B) sesuai yang beneran terjadi; caption poin 3 diisi/dihapus
- [ ] Layar laptop di footage HP 2 & rekam layar: tidak ada password/akun/notifikasi
- [ ] Stempel `VLOG #03` + jam rekam asli
- [ ] Catat di `docs/devlog.md` + isi link

## Link post
- IG: 
- Shorts: 
- TikTok: 
