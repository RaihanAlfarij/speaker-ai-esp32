# Vlog #4 — Nyala! Lanjut biar bisa ngobrol

- **Tanggal & jam rekam:** [tanggal] · [jam]
- **Sesi kerja:** sesi 1 (malam 17 Nov) — kalau masih sanggup
- **Fase teknis:** 1 (firmware jalan → setup WiFi supaya bisa ngobrol)
- **Status:** ⬜ rekam · ⬜ edit · ⬜ posting (IG / Shorts / TikTok)

> Bagian kendala ada **dua versi** — pakai yang sesuai kejadian.
> Catatan teknis: kalau gambar OLED bergeser/berbintik, kemungkinan driver bawaan SSD1306 sementara OLED kita **SH1106** (lihat PRD 6.1).

## Tujuan video
Bayar cliffhanger Vlog #3 (**nyala!**), atribusi xiaozhi, dokumentasi kendala (kalau ada), dan jelaskan **kenapa perlu WiFi: AI-nya mikir di server** → cliffhanger baru: bisa ngobrol nggak?

## Naskah (±45 dtk)
> **[close-up OLED menyala]**
> Versi A (sempat macet): "Akhirnya muncul juga!"
> Versi B (langsung jalan): "Nyala!"
>
> **[wajah]**
> "Oke, balik lagi guys. Firmware-nya udah masuk.
> Firmware ini dari project open-source namanya xiaozhi — bebas dipakai dan dimodif. Makasih banget buat yang bikin."
>
> **Versi A — sempat macet** *(wajah + footage OLED saat masih error)*
> "Tadi sempet macet: [OLED nggak mau nyala / gambarnya geser]. Ternyata [penyebabnya]. Gue modif sedikit di [bagian yang diubah], dan akhirnya muncul juga."
>
> **Versi B — langsung jalan** *(wajah)*
> "Langsung nyala di percobaan pertama. Jarang-jarang nih."
>
> **[rekam layar / HP setup WiFi]**
> "Biar bisa diajak ngobrol, dia harus konek WiFi dulu. Soalnya AI-nya nggak jalan di chip sekecil ini — ESP32 cuma ngerekam suara lu, ngirim ke server, terus muterin jawabannya. Mikirnya di server."
>
> **[wajah]**
> "So, sekarang kita setup WiFi-nya, terus kita coba ajak ngobrol. Bakal nyambung nggak ya?"
> *(tangan meraih HP)*

### Kartu kata kunci
1. **Nyala! / Akhirnya muncul!**
2. **Firmware masuk** → **xiaozhi**, open-source, makasih
3. **Kendala → penyebab → modif** (atau: langsung nyala, jarang-jarang)
4. **Perlu WiFi** → ESP32 rekam & putar, **mikirnya di server**
5. **Setup WiFi → ajak ngobrol** → nyambung nggak?

## Kendala nyata (isi setelah kejadian)
- Apa yang error: 
- Penyebab: 
- Solusi (file/bagian yang dimodif): 
- Jam kejadian di rekaman HP 2 samping: 

## Rencana video (±45 dtk, 9:16)
| Bagian | Durasi | Klip | Teks layar | Suara |
|---|---|---|---|---|
| Hook | 0–2 dtk | HP 1 close-up OLED menyala | stempel `● REC  VLOG #04` / `[tanggal] · [jam]` | "Akhirnya…!" / "Nyala!" |
| Buka | 2–10 dtk | HP 1 wajah | `firmware: xiaozhi-esp32 (open-source, MIT)` | "Oke, balik lagi…" |
| Kendala | 10–22 dtk | A: footage OLED error (HP 2 samping / HP 1) + rekam layar kode yang dimodif · B: wajah | A: `❌ OLED [kendala]` → `🔧 [solusi]` | Versi A / B |
| Kenapa WiFi | 22–38 dtk | Rekam layar/HP setup WiFi (password disembunyikan) | Diagram teks: `suara → ESP32 → WiFi → server (AI) → jawaban` | "Biar bisa diajak ngobrol…" |
| Cliffhanger | 38–45 dtk | HP 1 wajah, tangan meraih HP | `Bisa ngobrol nggak? → Vlog #5` | "So, sekarang…" |

## Shot list
| # | Kamera | Shot | Catatan |
|---|---|---|---|
| 1 | HP 1 dipegang | OLED saat masih error (kalau terjadi) | |
| 2 | Laptop | Rekam layar bagian kode yang dimodif + build/flash ulang | Tutup file konfigurasi/kredensial |
| 3 | HP 1 dipegang | **OLED menyala pertama kali** + reaksi spontan | Momen kunci — HP 2 samping juga merekam |
| 4 | HP 1 wajah | Naskah per blok, 2–3 take | |
| 5 | Laptop / HP lain | Proses setup WiFi | **Jangan rekam saat mengetik password** |

## Checklist privasi (setup ngobrol)
- [ ] Password WiFi tidak terekam — di rekam layar **maupun** di footage HP 2 samping (layar laptop kelihatan!)
- [ ] Console xiaozhi.me: kode aktivasi, no. HP/email tidak terlihat (atau blur)
- [ ] Tidak ada API key / token di layar

## Caption
**Instagram Reels**
```
VLOG #4 — nyala! 🥹

Langkah di vlog ini:
1. Firmware siap pakai dari xiaozhi-esp32 (open-source, lisensi MIT) masuk ke ESP32
2. [Kendala: … → solusi: …]
3. Next: konek WiFi — karena AI-nya nggak jalan di ESP32. ESP32 cuma ngerekam suara, kirim ke server, terus muterin jawabannya. Mikirnya di server.

Bisa diajak ngobrol nggak? Lanjut di Vlog #5 👀

#speakerAI #ESP32 #ESP32S3 #xiaozhi #opensource #buildinpublic #diyelectronics #makerindonesia #OLED #firmware #techvlog
```
**TikTok**
```
Vlog #4: nyala! 🥹 next: bisa diajak ngobrol nggak?
#speakerAI #ESP32 #xiaozhi #buildinpublic #fyp
```
**YouTube Shorts**
- Judul: `Vlog #4 — Akhirnya Nyala! #shorts`
- Deskripsi: tambah `Firmware: xiaozhi-esp32 (MIT) — github.com/78/xiaozhi-esp32`

## File footage
- `YYYYMMDD_close_oled-error.mp4` · `YYYYMMDD_close_oled-nyala.mp4`
- `YYYYMMDD_layar_modif-oled.mp4` · `YYYYMMDD_layar_setup-wifi.mp4`
- `YYYYMMDD_wajah_vlog04-bNN.mp4`
- `YYYYMMDD_samping_sesi1-NN.mp4`

## Checklist sebelum posting
- [ ] Versi kendala (A/B) & caption poin 2 sesuai kejadian
- [ ] Atribusi xiaozhi-esp32 (MIT) ada di caption
- [ ] Privasi layar (lihat checklist di atas)
- [ ] Stempel `VLOG #04` + tanggal/jam rekam asli (lewat tengah malam → tanggal berganti)
- [ ] Catat di `docs/devlog.md` + isi link

## Link post
- IG: 
- Shorts: 
- TikTok: 
