# Vlog #4 — Akhirnya muncul juga!

- **Tanggal & jam rekam:** [tanggal] · [jam]
- **Sesi kerja:** sesi 1 (malam 17 Nov) — kalau masih sanggup
- **Fase teknis:** 1 (firmware jalan → setup supaya bisa ngobrol)
- **Status:** ⬜ rekam · ⬜ edit · ⬜ posting (IG / Shorts / TikTok)

> ⚠️ **Kendala di naskah ini masih tebakan.** Isi sesuai kejadian. Catatan teknis: kalau gambar OLED bergeser/berbintik, kemungkinan driver bawaan SSD1306 sementara OLED kita **SH1106** (lihat `docs/hardware/pinout.md` & PRD 6.1).

## Tujuan video
Bayar cliffhanger Vlog #3: **OLED menyala**. Ceritakan kendala + solusinya, sebut atribusi xiaozhi, lalu buka cliffhanger baru: *bisa diajak ngobrol nggak?*

## Hook (0–2 dtk)
- HP 2 close-up: OLED menyala pertama kali (gambar/emoji muncul).
- Suara spontan: *"Akhirnya muncul juga!"*

## Naskah (±35 dtk)
**Buka** *(wajah)*
> "Oke, balik lagi guys.
> Firmware-nya udah ke-flash — gue pakai project open-source, namanya xiaozhi."

**Kendala** *(wajah; sisipkan footage OLED yang masih error)*
> "Tadi sempet macet — [OLED-nya nggak mau nyala].
> Akhirnya gue modif sedikit [bagian driver OLED-nya]…"

**Hasil** *(close-up OLED menyala)*
> "…dan akhirnya muncul juga nih gambarnya."

**Penutup** *(wajah)*
> "So, kita lanjut setup biar dia bisa diajak ngobrol."
> *(tangan meraih HP → stop rekam)*

## Kendala nyata (isi setelah rekam)
- Apa yang error: 
- Penyebab: 
- Solusi (file/baris yang dimodif): 
- Ada footage momen error-nya? ⬜

## Rencana video (±35 dtk, 9:16)
| Bagian | Durasi | Klip / angle | Teks layar | Suara |
|---|---|---|---|---|
| Hook | 0–2 dtk | HP 2 close-up OLED menyala | stempel `● REC  VLOG #04` / `[tanggal] · [jam]` | "Akhirnya muncul juga!" |
| Buka | 2–8 dtk | HP 2 wajah | `firmware: xiaozhi-esp32 (open-source)` | Buka |
| Kendala | 8–20 dtk | Footage OLED error → rekam layar kode yang dimodif (sebentar, zoom) | `❌ OLED nggak nyala` → `🔧 modif driver` | Kendala |
| Hasil | 20–28 dtk | HP 2 close-up OLED menyala, pelan | `✅` | Hasil |
| Cliffhanger | 28–35 dtk | Wajah, tangan meraih HP | `Bisa diajak ngobrol nggak? → Vlog #5` | Penutup |

## Shot list
| # | Kamera | Shot | Catatan |
|---|---|---|---|
| 1 | HP 2 close-up | OLED saat masih error (kosong/berbintik) | Ambil saat kejadian |
| 2 | Laptop | Rekam layar bagian kode yang dimodif + build/flash ulang | Tutup file `.config`/kredensial |
| 3 | HP 2 close-up | **OLED menyala pertama kali** + reaksi spontan | Momen kunci — rekam dari 2 kamera kalau bisa |
| 4 | HP 2 wajah | Naskah, 2–3 take | |

## Checklist privasi (setup ngobrol dimulai setelah video ini)
- [ ] Waktu provisioning WiFi lewat HP: **password WiFi jangan terekam**
- [ ] Console xiaozhi.me: kode aktivasi, no. HP/email jangan terlihat (atau blur)
- [ ] Tidak ada API key / token di layar

## Caption
**Instagram Reels**
```
VLOG #4 — akhirnya OLED-nya nyala! 🥹

Firmware-nya pakai xiaozhi-esp32 (open-source, lisensi MIT). Tadi sempet macet: [kendala singkat]. Gue modif sedikit [bagian yang dimodif], dan akhirnya keluar juga gambarnya.

Next: setup biar dia bisa diajak ngobrol. Bisa nggak ya? 👀

#speakerAI #ESP32 #ESP32S3 #xiaozhi #opensource #buildinpublic #diyelectronics #makerindonesia #OLED #firmware #techvlog
```
**TikTok**
```
Vlog #4: OLED-nya akhirnya nyala setelah macet 🥹 next: bisa diajak ngobrol nggak?
#speakerAI #ESP32 #xiaozhi #buildinpublic #fyp
```
**YouTube Shorts**
- Judul: `Vlog #4 — Akhirnya OLED-nya Nyala! #shorts`
- Deskripsi: tambah `Firmware: xiaozhi-esp32 (MIT) — github.com/78/xiaozhi-esp32`

## File footage
- `YYYYMMDD_close_oled-error.mp4` · `YYYYMMDD_close_oled-nyala.mp4`
- `YYYYMMDD_layar_modif-oled.mp4`
- `YYYYMMDD_wajah_vlog04.mp4`

## Checklist sebelum posting
- [ ] Kendala & solusi = yang beneran terjadi
- [ ] Atribusi xiaozhi-esp32 (MIT) ada di caption
- [ ] Stempel `VLOG #04` + tanggal/jam rekam asli (kalau lewat tengah malam, tanggalnya ikut berganti)
- [ ] Catat di `docs/devlog.md` + isi link

## Link post
- IG: 
- Shorts: 
- TikTok: 
