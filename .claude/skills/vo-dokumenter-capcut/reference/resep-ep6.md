# Resep EP #6: angka terukur dari project final

Sumber: project CapCut `EP 6 + Claude Edit` versi final Raihan (24 Nov 2026) dan export
`content/Hasil/EP #6/EP 6 + Claude Edit.mp4`. Data lengkapnya ada di `assets/plan-ep6.json`.

## Ringkasan

| | EP #6 |
|---|---|
| Durasi | 57,5 dtk, 1080×1920, 30 fps, H.264 ±12 Mbps |
| Shot | 35 di track utama + 5 overlay. Rata-rata 1,64 dtk; terpanjang 4,5 dtk (flash firmware + overlay layar) |
| Teks desain | 10 (judul, nama, kutipan, peringatan, CTA) |
| Caption | 29 potong, median 4 kata dan 1,1 dtk; jeda antar-caption median 0,23 dtk |
| SFX | 24, hampir semua di titik potong atau saat teks desain muncul |
| Musik | 1 lagu sepanjang video |

## Struktur babak (persentase dari durasi supaya bisa diskalakan)

| # | Babak | EP6 | % | Visual | Teks | SFX |
|---|---|---|---|---|---|---|
| 1 | **Hook + judul** | 0–3,5 | 0–6 | 2 shot breadboard, wajah OLED kelihatan | Tumpuk 3 teks yang muncul bertahap: label putih `HARI KE-N` (0,07, Showing Right) → pil kuning judul (0,9, Slide Unfurl) → pil putih `DARI NOL` (2,47, Text Fade In). Ketiganya hilang bersamaan di 3,53. **Tanpa caption** | swing tiap teks muncul + deep woosh ke babak 2 |
| 2 | Flashback | 3,5–7,0 | 6–12 | Foto susunan komponen, pan horizontal (posisi X 1,555 → 0, skala 3,89) + shot komponen di tangan | caption | pop |
| 3 | **Reveal karakter** | 7,0–10,1 | 12–18 | Klip sapaan dengan zoom kf skala 1→2 (0,6 dtk). Klip kutipan dengan punch 1→1,5→1,0 | `NAMANYA` kecil + `JASON` pil kuning besar (Drift Down). Kutipan dua baris di pil amber transparan, satu kata kunci disorot hitam (`bukan`). Tanpa caption | gust zoom 0,32 + zoom whoosh 0,56 |
| 4 | Demo | 10,1–16,1 | 18–28 | Ekspresi + klip tanya-jawab (audio asli Jason vol 0,3), 0,8–2,6 dtk | caption | swish/pop tiap potong |
| 5 | Komponen | 16,1–22,1 | 28–38 | Tiap komponen dipegang di atas cutting mat, skala 1,2–1,3, 1–2 dtk | caption = nama komponen | pop di **setiap** potong; transisi Slide Left 0,4 dtk |
| 6 | Proses (flash) | 22,1–28,0 | 38–49 | Footage flash + overlay rekam layar skala 2,5 (crop ke dialog); transisi Left | caption | pop-up/notifikasi |
| 7 | Cara kerja | 28,0–35,4 | 49–62 | Animasi diagram (sebagian speed 2x) diselingi overlay perangkat menjawab; Ken Burns pelan skala Y 1→1,06–1,08 | caption **dipindah ke atas** (y 0,76) saat animasi supaya diagram tidak tertutup | — |
| 8 | Masalah / twist | 35,4–44,8 | 62–78 | Shot OLED "semut" zoom 1,15→1,4, chip OLED dipegang | caption | **sengaja tanpa SFX** (bagian bercerita) |
| 9 | **Status / cliffhanger** | 44,8–47,8 | 78–83 | Animasi di-crop (skala 1,24) | Label kuning `OTAKNYA MASIH` (Showing Down) + panel gelap `NUMPANG DI` / `SERVER ORANG` merah (Shake Blur) di atas layar. Tanpa caption | buzz error 0,56 |
| 10 | Rencana berikut | 47,8–55,8 | 83–97 | Meja berantakan, flash, ekspresi Jason (zoom 1→1,06) | caption | buzzer, swish |
| 11 | **CTA** | 55,8–57,5 | 97–100 | Klip sapaan lagi (menutup seperti pembuka) | Pil kuning `FOLLOW` + pil putih `biar tau prosesnya` | follow/like ding |

Pola yang dipakai berulang:
- Setiap momen penting punya **teks desain**, dan caption di momen itu disembunyikan
  supaya tidak dobel.
- Karakter (Jason) muncul di awal, tengah, dan akhir. Wajah OLED ada di hampir semua shot breadboard.
- Klip sapaan dipakai dua kali (reveal dan CTA) sebagai bookend.
- Audio asli perangkat dibiarkan terdengar pelan (vol 0,3) di klip tanya-jawab sebagai bukti demo.

## Sistem teks (peran di style pack)

| Peran | Contoh | Font / ukuran | Latar | Posisi y | Animasi masuk |
|---|---|---|---|---|---|
| `label_white` | HARI KE-6, DARI NOL | Montserrat Bold 12, hitam | pil putih | 0,72 / 0,45 | Showing Right / Text Fade In |
| `title_yellow` | BIKIN ASISTEN PINTAR | Poppins Bold 16, hitam, bayangan | pil kuning #FFDC00 | 0,585 | Slide Unfurl |
| `name_label` | NAMANYA | Poppins 7, hitam | putih | 0,60 | Drift Down |
| `name_big` | JASON | Poppins 34, hitam, bayangan | pil kuning | 0,44 | Drift Down |
| `quote` | dan itu **bukan** gue… | Poppins 16, putih + 1 kata hitam | amber #D29600 α0,70 | −0,56 | Drift Down |
| `alert_label` | OTAKNYA MASIH | Poppins 10, hitam | pil kuning | 0,80 | Showing Down |
| `alert_panel` | NUMPANG DI / SERVER ORANG | Poppins 17, putih + merah #EC1D1D | panel #0B0F14 α0,82 | 0,58 | Shake Blur |
| `cta` | FOLLOW | Poppins 20, hitam, bayangan | pil kuning | 0,48 | Slide Unfurl |
| `cta_sub` | biar tau prosesnya | Montserrat 14, hitam | pil putih | 0,33 | Text Fade In |

Semua teks keluar dengan **Fade Out** (0,23–0,37 dtk). Palet: kuning #FFDC00, putih, hitam;
merah hanya untuk "masalah". Pakai huruf kapital untuk label/judul dan huruf kecil untuk kutipan.

**Caption:** Auto caption CapCut, template `逐词高亮-黄` (sorot per kata kuning, font ZY Resolve 12,
kapital otomatis), y −0,56; y 0,76 saat animasi diagram. Tiap tampilan berisi 2–4 kata,
maksimal 2 baris.

## Grading

Per klip (bukan adjustment layer), Adjust dasar CapCut: **saturasi +0,4, temperatur +0,5,
tone −0,4** (HSL ada tapi netral). Hanya untuk footage kamera. Animasi diagram dan rekam
layar tidak di-grade.

## Audio

| Lapisan | Setelan EP6 | Terukur di export |
|---|---|---|
| VO | `VO 1 - final.wav`, dipotong 8 bagian (buang "tapi", buang napas awal), vol 1,0–1,035, Enhance voice aktif | −21,8 dB RMS saat bicara, rata antar-potongan (±1 dB) ✔ |
| Musik | *A Good Man with a Broken Heart* mulai dari detik 7,33 lagu, vol 0,23, fade out 1,03 dtk | dasar −30,5 dB saat VO diam, 8,8 dB di bawah VO |
| SFX | 24 klip dari library CapCut | lihat temuan |
| Total | Normalisasi loudness **mati** | **−18,3 LUFS, true peak −0,1 dBTP**, LRA 3,2 |

## Target QC (dipakai `qc_export.py`)

- Loudness −14 LUFS ±1, true peak ≤ −1 dBTP, LRA ≤ 7 (ADR 0006).
- VO 10–15 dB di atas musik. SFX maksimal +3 dB di atas puncak VO sekitarnya.
- Rata-rata shot ≤ 2 dtk. Tidak ada kotak hitam. Grading sama di semua footage kamera
  (selisih R−B ≤ 0,15 dari median).
- VO yang bicara tanpa teks: hanya ekor kata < 0,3 dtk.
- Caption di y ≥ −0,6, di atas UI bawah TikTok/Reels.

## Perbaikan yang sudah diterapkan ke EP6 (24 Nov, disetujui Raihan)

- SFX: pop 0,64 · swing 0,50–0,55 · deep woosh 0,65 · zoom whoosh 0,49 (puncak tiap SFX ≤ −6 dBFS),
  lalu semua lapisan +3 dB: VO 1,46 · musik 0,33 · suara Jason 0,42 → mix ≈ −16 LUFS, lalu
  `master_loudness.py` ke −14.
- Preset **B-roll dingin** (footage 23 Nov): temperatur **0,9**, saturasi **−0,1**, tone −0,4
  (Shot OLED yang sedikit dingin: 0,8 / 0,1). Footage normal tetap 0,5 / 0,4 / −0,4.
  Pakai preset ini untuk klip yang `qc_export.py` tandai "WARNA beda".

## Temuan QC EP6 (pelajaran untuk episode berikutnya)

1. **Loudness terlalu pelan dan puncak mepet:** −18,3 LUFS dan −0,1 dBTP. Puncaknya ada di SFX
   swing di 2,54 dtk. Nyalakan normalisasi loudness atau naikkan master, lalu turunkan SFX yang keras.
2. **SFX terlalu keras +4,5 s.d. +5,7 dB** dibanding puncak VO:
   - swing di 0,20 dan 2,47;
   - pop di 5,8, 14,4, 16,1, 18,2, 19,2, 20,4;
   - zoom whoosh di 8,17.
   Saran volume: pop sekitar 0,55, swing sekitar 0,55, zoom whoosh sekitar 0,35.
3. **Warna B-roll komponen lebih dingin.** Shot ESP32, Mic, Amplifier, Speaker, Susunan Komponen,
   dan OLED punya R−B sekitar −0,1, sedangkan footage lain +0,2. Penyebabnya white balance saat
   rekam 23 Nov, jadi preset yang sama tidak menyamakan hasilnya. Untuk klip itu, tambah
   temperatur sekitar +0,3 dan turunkan saturasi sekitar 0,15, atau kunci WB kamera saat rekam.
4. **Shot Mic di 5,8–7,0 (ring LED) out of focus.** Amplifier dan Mic di 18–20 dtk agak lembut
   karena di-zoom 1,3x. Rekam ulang atau pakai skala ≤ 1,15.
5. **Teks:** caption bawaan ASR masih menulis `gua` (22 dtk), `Wi fi`, dan `indo`. Perbaiki
   ejaan sebelum export. Dua ASR berbeda hasil di 47,4: "dan dia (masih) belum punya badan",
   jadi cek dengan telinga. Teks kutipan selesai 0,2 dtk sebelum kata "nama" selesai diucapkan.
6. Caption y −0,56 (sekitar 1500 px dari atas) mepet zona UI bawah Reels. Pertimbangkan −0,50.
