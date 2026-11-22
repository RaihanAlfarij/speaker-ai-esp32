# Vlog #2 — Kenalan sama komponennya

- **Tanggal & jam rekam:** 17.11.2026 · [jam]
- **Sesi kerja:** sesi 1 (malam 17 Nov)
- **Fase teknis:** 1 (rakit breadboard)
- **Status:** ⬜ rekam · ⬜ edit · ⬜ posting (IG / Shorts / TikTok)

## Tujuan video
Menepati janji Vlog #1: **semua komponen ditunjukkan + fungsinya**, satu tips, lalu wiring dimulai.

## Naskah (±45 dtk)
> **[knolling, tampak atas]**
> "Ini semua bahan buat bikin Asisten Pintar gue."
>
> **[wajah]**
> "Sesuai janji, gue tunjukin satu-satu, sekalian fungsinya."
>
> **[close-up tiap komponen — suara jalan terus]**
> "Pertama, otaknya: ESP32-S3. Gue pilih yang N16R8 — memorinya gede, 16 mega flash plus 8 mega PSRAM — soalnya ngolah suara butuh memori lumayan.
> Ini modul Amplifiernya pake MAX98357A yang support 4-8 ohm dengan daya 3 watt, sama speakernya dari Audio Labs 5-10 Watt dengan resistansi 4 ohm, 
> Ini modul mic-nya, INMP441 ini cukup buat deteksi suara manusia dengan jelas. Ini touch sensor, buat tombol ngomong sama volume.
> OLED kecil ini bakal jadi wajahnya. Ring LED RGB ini [nyusul belakangan], biar dia kelihatan lebih hidup."
>
> **[wajah]**
> "Satu tips dari gue: sebelum nyolok kabel, bikin tabel pin dulu — kabel mana masuk ke pin berapa. Biar nggak nebak-nebak.
> Oke, sekarang kita mulai wiring. Kita lihat hasilnya nanti."
> *(tangan meraih HP)*

### Kartu kata kunci
1. **Ini semua bahannya** → janji: satu-satu + fungsinya
2. **ESP32-S3 N16R8** = otak, memori gede (16 flash + 8 PSRAM) buat suara
3. **Mic INMP441 + amp MAX98357A + speaker 4Ω** = digital, lebih bersih
4. **Touch** = ngomong & volume · **OLED** = wajah · **Ring LED** = makin hidup (nyusul)
5. **Tips: tabel pin dulu** → mulai wiring, lihat hasilnya nanti

## Rencana video (±45 dtk, 9:16)
| Bagian | Durasi | Klip | Teks layar | Suara |
|---|---|---|---|---|
| Hook | 0–3 dtk | HP 1 dipegang dari atas: knolling final, diam | stempel `● REC  VLOG #02` / `17.11.2026 · [jam]` | "Ini semua bahan…" |
| Janji | 3–6 dtk | HP 1 wajah | — | "Sesuai janji…" |
| Komponen | 6–32 dtk | HP 1 close-up tiap komponen (2–4 dtk) | Label kecil: `ESP32-S3 N16R8 · otak` · `MIC INMP441` · `AMP MAX98357A` · `SPEAKER 4Ω` · `TOUCH TTP223` · `OLED 1.3" · wajah` · `RING LED RGB` | "Pertama, otaknya…" |
| Tips | 32–40 dtk | HP 1 wajah (sisipkan sekilas tabel pin di kertas/layar) | `Tips: bikin tabel pin dulu` | "Satu tips…" |
| Mulai | 40–45 dtk | HP 2 samping: tangan memasang jumper pertama → HP 1 wajah, tangan meraih HP | `Jadi nggak nih? →` | "Oke, sekarang…" |

## Shot list (urutan rekam)
| # | Kamera | Shot | Catatan |
|---|---|---|---|
| 1 | HP 1 (lepas dari holder, dipegang) | Knolling dari atas: meja kosong → komponen ditaruh satu per satu → final diam 5 dtk | Pegang stabil, siku bertumpu di meja; final = thumbnail |
| 2 | HP 1 dipegang | Close-up tiap komponen 3–4 dtk (ESP32-S3: geser ke tulisan N16R8) | Sudut 30–45° |
| 3 | HP 1 wajah (pasang lagi di holder) | Naskah per blok, 2–3 take | |
| 4 | HP 2 samping | Jalan terus — jumper pertama dipasang | Tidak perlu diapa-apain |

### Tips knolling
- Alas polos gelap; barang sejajar & bersudut 90°, jarak sama.
- Kelompokkan: **otak** · **suara** (mic, amp, speaker) · **wajah & kontrol** (OLED, ring LED, touch) · **alat**. ESP32-S3 di tengah.

## Caption
**Instagram Reels**
```
VLOG #2 — kenalan sama komponen speaker AI gue.

🧠 ESP32-S3 N16R8 — otaknya. 16 MB flash + 8 MB PSRAM, karena ngolah suara butuh memori lumayan
🎤 INMP441 — mic digital (I2S)
🔊 MAX98357A + speaker 4Ω — amplifier digital (I2S)
👆 TTP223 — touch buat ngomong & volume
🙂 OLED 1.3" — wajahnya
🌈 Ring LED RGB — biar makin hidup (nyusul)

Tips: sebelum nyolok kabel, bikin tabel pin dulu — biar nggak nebak-nebak.

Sekarang mulai wiring. Bakal langsung jalan? Lanjut di Vlog #3 👀

#speakerAI #ESP32 #ESP32S3 #buildinpublic #diyelectronics #makerindonesia #elektronika #knolling #iot #techvlog
```
**TikTok**
```
Vlog #2: kenalan sama komponen speaker AI gue + mulai wiring 🔌 bakal langsung jalan nggak ya?
#speakerAI #ESP32 #diyelectronics #buildinpublic #fyp
```
**YouTube Shorts**
- Judul: `Vlog #2 — Komponen Speaker AI ESP32 + Mulai Wiring #shorts`

## File footage
- `20261117_atas_knolling.mp4` · `20261117_close_<komponen>.mp4`
- `20261117_wajah_vlog02-bNN.mp4`
- `20261117_samping_sesi1-NN.mp4`

## Checklist sebelum posting
- [ ] Stempel `VLOG #02` + jam rekam asli
- [ ] Nama komponen di label & caption benar
- [ ] Ejaan auto-caption dicek
- [ ] Catat di `docs/devlog.md` + isi link

## Link post
- IG: 
- Shorts: 
- TikTok: 
