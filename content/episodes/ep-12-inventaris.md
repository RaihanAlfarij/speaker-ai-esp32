# EP 12 — inventaris footage (`content/Footage/EP #12/`)

> Dibedah 18 Des 2026 (Claude Code): contact sheet tiap 3 dtk, zoom di bagian penting, transkrip faster-whisper `small` untuk bagian yang ada obrolannya, ukuran energi suara, dan posisi slider dibaca dari piksel rekam layar.
> **File sudah di-rename 18 Des 2026** (oke Raihan). Balikin ke nama asli: `python "content/Footage/EP #12/_backup-draft/rename_ep12.py" --balik`. Skemanya sama dengan EP 11: `sesi+nomor_jam_LAYAR_angle_isi.mp4`.
> Contact sheet, WAV, dan skrip ukur: `content/_analisis-claude/EP12/` (tidak ikut git).

**SPEAKER:** `LAMA` = speaker kecil bawaan · `TUNEBOX` = dua driver di dalam boks Tunebox · `LAYAR` = rekam layar laptop · `NEST` = Google Nest Mini.
**Angle:** `kiri` = laptop + Nest Mini di latar · `kanan` = dari sisi kabel USB, kardus di latar · `depan` = lurus dari depan.
**Waktu:** "±" = dari frame atau whisper (bisa meleset ±0,5 dtk). Angka tanpa "±" diukur dari suara (ketelitian 0,1 dtk).
**Kode EP 11 ditulis `EP11-C06`** supaya tidak ketukar dengan C01/D01 di EP ini.

## Daftar klip

| Kode | Nama file | Nama asli | Dtk | Isi singkat | Shot brief |
|---|---|---|---|---|---|
| **A — 23.25–23.37, ganti speaker** | | | | | |
| A01 | `A01_2325_LAMA_kiri_lepas-speaker-lama` | VID_20261217_232500 | 24 | Speaker lama dilepas pakai obeng. Dexter mati, tidak ada suara speaker | 2 |
| A02 | `A02_2334_TUNEBOX_kiri_pasang-boks-dexter-nyala` | VID_20261217_233447 | 143 | ⭐ Boks Tunebox masuk frame, dipasang, Dexter nyala | 2 |
| **B — 23.46–23.51, Dexter muter "Stop the Wedding"** | | | | | |
| B01 | `B01_2346_TUNEBOX_kiri_stop-the-wedding-suara-hilang` | VID_20261217_234629 | 132 | ⭐ **Suara hilang di tengah lagu, dibenerin tanpa cut** | 3 |
| B02 | `B02_2349_TUNEBOX_kanan_stop-the-wedding` | VID_20261217_234929 | 100 | Lagu sama, angle kanan, tidak ada suara hilang panjang | 3 |
| **C — 23.53, tuning sambil muter "Honeybee"** | | | | | |
| C01 | `C01_2353_TUNEBOX_depan_honeybee-tuning` | VID_20261217_235319 | 186 | ⭐ Dexter di depan, tab Suara di laptop belakangnya. Suara hilang sekali | 4 |
| C02 | `C02_2353_LAYAR_laptop_tab-suara` | Screen Recording 2026-12-17 235627 | 188 | Tab Suara, sesi yang sama dengan C01. **Tanpa audio** | 4 |
| **D — 23.58–00.03, Nest Mini** | | | | | |
| D01 | `D01_2358_NEST_depan_honeybee` | VID_20261217_235821 | 85 | Nest muter "Honeybee" | 5 |
| D02 | `D02_0001_NEST_depan_stop-the-wedding` | VID_20261218_000156 | 88 | Nest muter "Stop the Wedding" | 5 |

## ⭐ Klip suara hilang (kerekam nggak sengaja)

**B01 — hilang, dibenerin, balik** (satu take, tanpa cut)

| Detik | Yang terjadi |
|---|---|
| ±43,5–47,5 | Tombol sentuh ditekan beberapa kali, volume naik ±6–8 dB |
| ±48–66 | Lagu jalan keras (bagian paling keras di klip ini) |
| **66,1** | **Suara mati mendadak.** OLED tetap di layar musik, angka waktunya tetap jalan |
| ±68,5–69,5 | Tombol sentuh ditekan lagi, suara tetap mati |
| ±70,5 | Tangan masuk, megang jumper di breadboard |
| **73,0** | Suara balik |
| 75,4–76,6 | Putus lagi ±1,2 dtk |
| **76,6** | Suara balik dan normal sampai klip habis |
| ±77 | Tangan keluar frame |

- Potongan yang enak dipakai: **65–74** (lagu → senyap → tangan masuk → lagu balik). Dipercepat di bagian senyap jadi ±4 dtk.
- Lucunya kebaca dari gambar: layarnya bilang lagi muter musik, speakernya diam.

**C01 — hilang lalu balik sendiri: 94,6–96,0** (±1,4 dtk)
- Tidak ada tangan di breadboard dan tidak ada slider yang digeser.
- Di C02, meter musik tetap bergerak terus di rentang waktu itu. Jadi relay masih mengolah lagunya, dan putusnya terjadi sesudah itu (WiFi, ESP32, ampli, atau kabel).
- **Bukan suara hilang:** 54,6–55,5 memang jeda di lagunya (Nest juga senyap di titik yang sama).

**Konteks daya (dari Raihan, 18 Des):** Dexter disuplai dua kabel USB-C: satu lewat modul IP2312, satu ke port USB UART ESP32-S3. Kalau cuma IP2312, Dexter restart sendiri dan suaranya "gregek". Jadi OLED yang tetap nyala di B01 **bukan** bukti suplainya aman.

## Detik penting per klip

**A01 — lepas speaker lama:** 0–3 speaker lama kelihatan utuh (cocok buat "before") · ±4–7 tangan masuk · ±7–15 obeng di terminal (lengan & punggung nutupin frame) · ±17 speaker lama diangkat · ±21–24 breadboard tanpa speaker.

**A02 — pasang boks Tunebox:** 0–12 breadboard kosong · **±13–16 boks Tunebox masuk frame dari dekat kamera** (transisi bagus) · ±17–110 pasang kabel ke terminal (panjang, harus dipercepat 8× atau dipotong) · ±116 selesai, boks + breadboard utuh · ±126 kabel USB dicolok, OLED nyala · ±128–134 muka Dexter + versi 2.6.0 · ±136–143 jam 23:37.

**B01 — kiri:** 2,7 "Hi Dexter" → 11,8–13,9 Dexter nanya mau putar lagu apa → 15,8–17,2 "Putar musik Stop The Wedding" → 22,6–25,3 Dexter umumkan lagu → lagu mulai ±27.

**B02 — kanan:** 2,0–5,7 "Hi Dexter" 2× → Dexter: kurang jelas, bisa diulang → ±12,6 "Putar musik Stop The Wedding" → 18,9–21,6 Dexter umumkan lagu → lagu mulai ±23.

**C01 — depan:** 3,5 "Hi Dexter" → 6,6–7,7 "Putar lagu Honeybee" → 13,1–16,7 Dexter umumkan lagu → lagu mulai ±19. Layar laptop kelihatan terang dan kebaca bentuk slidernya, angkanya tidak.

**D01 — Nest, Honeybee:** 5,9 "Hey Google, mainkan musik Honeybee" → 11,7–15,9 Nest umumkan (diputar di **YouTube Music**) → lagu ±17 → 78 "Stop musik" → senyap 80,6. Lampu nyala ±6–13.

**D02 — Nest, Stop the Wedding:** 0,7 "Hey Google" → 6,7–10,2 Nest umumkan (YouTube Music, bahasa Inggris) → lagu ±13 sampai klip habis.

## Urutan tuning (C02, dibaca dari layar)

Waktu C01 = waktu C02 **+ ±2,8 dtk** (diukur dari suara: termasuk jeda relay → speaker).

| Dtk C02 | Dtk C01 | Yang digeser |
|---|---|---|
| 0–22 | 0–25 | **Datar semua** (low cut mati) |
| ±24–32 | ±27–35 | Low cut mati → 130 Hz |
| 41,7–44,0 | 44,5–46,8 | Bass 0 → +6 |
| 50,1–50,5 | 52,9–53,3 | Low cut 130 → 150 Hz |
| **56,7–58,8** | 59,5–61,6 | **Mid 0 → +5,5** |
| **63,3–64,6** | 66,1–67,4 | **Presence 0 → +9** (limiter langsung merah) |
| 68,0–69,2 | 70,8–72,0 | Treble 0 → −3 |
| 74,2–75,0 | 77,0–77,8 | Low-mid 0 → −4 |
| 80,1–87,5 | 82,9–90,3 | Mid naik ke +11, balik ke +4,5 |
| 97,1 | 99,9 | Presence +9 → +10 |
| 103,1–106,6 | 105,9–109,4 | Treble −3 → +3,5 |
| 116,7 | 119,5 | Volume musik 0 → +6 |
| **123,0–123,9** | 125,8–126,7 | **Volume musik +6 → −13** |
| **129,8–133,1** | 132,6–135,9 | **Volume musik −13 → +4** |
| 137,2–138,5 | 140,0–141,3 | Bass +6 → −1,5 |
| 142,9–144,4 | 145,7–147,2 | Low-mid −4 → −7 |
| 146,7 | 149,5 | Mid +4,5 → +5,5 |
| 149,1–150,1 | 151,9–152,9 | Presence +10 → +4 |
| 151,6–157,6 | 154,4–160,4 | Treble +3,5 → −4 |
| ±158–188 | ±161–186 | **Setelan akhir**, didiamkan |

**Setelan akhir Raihan:** low cut 150 Hz · Bass −1,5 · Low-mid −7 · Mid +5,5 · Presence +4 · Treble −4 · musik +4 · suara Dexter 0. Limiter menahan ±6–11 dB, aktif 100% waktu. Tombol Simpan tidak kelihatan ditekan, karena di luar layar.

Tidak ada klik "Kembalikan". Ceritanya jadi **nyari setelan yang pas**, bukan "jelek → bagus".

## Bagian lagu yang sama (untuk A/B)

Dicocokkan otomatis dari hentakan nada di lagunya, ketelitian ±0,05 dtk. Rumus: waktu di klip lain = waktu di klip Nest + geseran.

| Lagu | Patokan | Dexter sekarang | Speaker lama (EP 11) |
|---|---|---|---|
| **Stop the Wedding** (bagian Nest 62–80) | D02 | **B01 +15,4** · **B02 +11,8** | **EP11-C06 +80,0** · EP11-C05 +95,0 |
| **Honeybee** | D01 | C01 +5,8 | EP11-C06 +10,8 · EP11-D01 +12,0 s/d +12,4 |

- **Bahan A/B utama = Stop the Wedding**, bagian Nest 62–80: ada di ketiga speaker, setelannya datar (perkiraan Raihan), bebas obrolan, dan setelah bagian suara hilang di B01.
- Contoh potongan yang sama persis: Nest **D02 65–68** = Dexter **B01 80,4–83,4** / **B02 76,8–79,8** = speaker lama **EP11-C06 145,0–148,0**. Potongan yang dipilih: **Nest 68–71** (`ep-12-analisis-suara.md`).
- **Angle serasi untuk lama → baru:** EP11-C06 (kanan, dekat, speaker lama kelihatan jelas) → B02 (kanan).
- Honeybee di C01 cuma datar sampai ±25 dtk. Sesudah itu slider sudah digeser, jadi A/B Honeybee terbatas di intro.

## Catatan teknis untuk edit

- Klip HP: 1920×1080, 30 fps, rotasi −90° → tampil portrait 1080×1920. C02: 1918×1078, 30 fps, landscape.
- Tidak ada klip yang suaranya pecah di perekam (puncak −5 s/d −12 dBFS).
- A01 dan A02 praktis tanpa suara → perlu SFX atau VO.
- Loudness antar speaker beda jauh. Samakan dulu sebelum A/B (angkanya di analisis suara).

## Privasi & hak cipta

- **C02 wajib di-crop: buang 110 px paling atas.** Ada tab browser lain, foto profil, dan alamat IP lokal. Crop aman: lebar 1140 mulai x = 370, dari y = 110 ke bawah.
- **B02:** kardus paket di latar ada label pengiriman. Di frame aslinya buram, tapi crop atau blur supaya aman.
- **Angle kiri:** layar laptop menampilkan VS Code, buram dan tidak kebaca. Tidak kelihatan key atau token.
- **A02:** sisi muka Raihan (pipi, telinga) masuk pojok kanan atas, gelap dan buram, hilang-timbul di ±40–110. Kalau tidak mau kelihatan, zoom ke tangan & breadboard.
- **Obrolan:** nama panggilan Raihan disebut Dexter di B01 ±13. Tidak ada lokasi.
- **Lagu:** B01, B02, C01, D01, D02 berisi lagu berhak cipta → maks 2–3 dtk sendirian per kemunculan.

## Beda sama brief `ep-12.md`

1. **Suara speaker lama tidak direkam ulang** → pakai EP11-C06 (keputusan Raihan 18 Des).
2. **Kalimat tes Dexter tidak ada** → A/B pakai lagu (keputusan Raihan 18 Des).
3. **Speaker Tunebox yang rusak/dibongkar tidak kerekam** → cukup lewat VO (keputusan Raihan 18 Des).
4. Tuning mulai dari datar lalu dicari pelan-pelan, bukan setelan jelek → "Kembalikan".
5. Driver **sudah di dalam boks Tunebox**, jadi kalimat "masih telanjang tanpa badan" di VO kasar tidak berlaku.
6. Nest dan Dexter tidak direkam berdampingan, tapi Nest kelihatan di latar B01 (bisa jadi jembatan visual).
7. **Bonus di luar brief:** momen suara hilang di B01, bukti jujur kenapa Dexter masih kalah.
