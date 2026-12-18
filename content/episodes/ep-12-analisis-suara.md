# EP 12 — analisis suara: Dexter vs Google Nest Mini

> Diukur 18 Des 2026 (Claude Code) dari footage EP 12 + EP 11. Kode klip: `ep-12-inventaris.md`. Skrip & data: `content/_analisis-claude/EP12/` (tidak ikut git), grafik `spektrum_dexter_vs_nest.png` di folder yang sama.
> **Indikatif, bukan ukuran lab.** Direkam mic HP, jadi yang dipercaya cuma beda besar yang muncul di dua lagu. Batasannya ada di bagian bawah.

## Intinya

1. **Kuping Raihan benar: vokal Nest lebih jelas.** Dibanding nada rendahnya, vokal Dexter 5–7 dB lebih lemah dari Nest.
2. **Biang utamanya dengung di 250–315 Hz**, 12–13 dB di atas Nest. Ini suara "kotak" yang nutupin vokal. **Bisa dikurangi dari tab Suara.**
3. **Bass Dexter hampir tidak ada di bawah 160 Hz**, 14–19 dB di bawah Nest. **Tidak bisa dibetulin EQ.** Cek dulu kabel +/− kedua driver (lihat *Tes 1*).
4. **Suara hilang, kresek, dan macet itu tiga masalah berbeda**, semuanya di luar jangkauan EQ.
5. **Ganti speakernya memang berhasil.** Di 160–250 Hz Dexter sekarang 18–24 dB lebih kuat dari speaker lama. Speaker lama nyaris cuma punya suara tengah ke atas.

## Yang dibandingkan

| | Klip | Bagian | Setelan |
|---|---|---|---|
| Nest Mini | D02, D01 | Stop the Wedding 62–80, Honeybee 29–77 | bawaan |
| Dexter sekarang | B01, B02 | bagian lagu yang sama persis | datar (perkiraan Raihan) |
| Dexter sekarang | C01 | Honeybee, bagian yang sama | slider sedang digeser, jadi efek EQ dihitung balik |
| Speaker lama | EP11-C06 | Stop the Wedding, bagian yang sama | sebelum ada tab Suara |

## Angka utama

| | Nest Mini | Dexter B01 | Dexter B02 | Speaker lama |
|---|---|---|---|---|
| Loudness asli di mic HP (LUFS) | −27,9 | −24,0 | −24,3 | −26,5 |
| **Vokal vs nada rendah** (1–4 kHz dibanding 100–500 Hz) | **+0,1 dB** | **−7,3 dB** | **−5,0 dB** | +14,9 dB |
| Pusat spektrum (makin tinggi makin terang) | 1.334 Hz | 692 Hz | 742 Hz | 2.472 Hz |
| Rentang keras–pelan (LRA) di bagian yang sama | 4,4 | 2,7 | 2,4 | 3,0 |
| Crest factor (puncak dibanding rata-rata) | 12,3 dB | 12,0 dB | 11,3 dB | 12,5 dB |

**Bahasa awamnya:** speaker lama terlalu tipis dan cempreng, Dexter sekarang terlalu gelap dan bergumam, Nest persis di tengah.

## Warna suara per band tab Suara

Selisih Dexter − Nest setelah kenyaringannya disamakan. Minus = Dexter kurang.

| Band | B01 | B02 | C01 (Honeybee) | Rata-rata | Artinya |
|---|---|---|---|---|---|
| Bass 80 Hz (63–125) | −14,7 | −15,1 | −7,6* | **−13,4** | Bass nyaris hilang |
| Low-mid 250 Hz (160–400) | +3,8 | +3,9 | +2,3 | **+3,3** | Rata-ratanya menipu: 250–315 Hz **+12 s/d +13**, 160 Hz −7 |
| Mid 1 kHz (630–1600) | −1,5 | +0,6 | −4,3 | −1,7 | Hampir sama |
| Presence 3 kHz (2–4 kHz) | −3,0 | −3,2 | −3,8 | **−3,3** | Kejelasan kata kurang; paling parah di 2–2,5 kHz (−7 s/d −8) |
| Treble 8 kHz (6,3–10 kHz) | −9,7 | −9,3 | −7,6 | **−8,8** | Kurang "udara" dan detail |

\* Banyak frekuensi bass di C01 tenggelam di suara ruangan, jadi angkanya kurang kuat.

- **Titik −6 dB bass Dexter: ±160–180 Hz** dibanding Nest. Di 100 Hz sudah −19 dB, dan di 80 Hz hampir tidak beda dari suara ruangan. Respons absolutnya tidak bisa dihitung, karena tidak ada rekaman lagu asli sebagai patokan.
- Di atas 12 kHz Dexter kosong karena relay jalan di 24 kHz. Pengaruhnya kecil.

## Suara hilang, macet, kresek

**1. Suara hilang (mati total)**

| Klip | Detik | Lama | Catatan |
|---|---|---|---|
| B01 | 66,1–73,0 | 6,9 dtk | Tombol sentuh ditekan di ±43,5–47,5 dan volume naik ±6–8 dB. 19 detik kemudian suara mati. Balik setelah jumper dipegang |
| B01 | 75,4–76,6 | 1,2 dtk | Tangan masih di jumper |
| C01 | 94,6–96,0 | 1,4 dtk | Balik sendiri. Relay masih mengolah lagu |

- B02 main 75 detik di volume yang kira-kira sama tanpa putus. Jadi volume keras saja belum cukup menjelaskan. **Kontak jumper dan suplai daya dua-duanya tersangka.**
- Yang menguatkan soal daya: Dexter restart kalau cuma disuplai lewat IP2312 (info Raihan), dan bebannya 2 Ω.

**2. Macet sesaat ("glitch kayak radio")**
- Lagunya berhenti sebentar lalu lanjut, jadi Dexter ketinggalan waktu: **B02 ±65,3 (0,19 dtk)**, **B01 ±39,6 (0,10 dtk)**, **B01 ±54,6 (0,09 dtk)**. Sudah dicek silang ke tiga rekaman lain, jadi bukan dari lagunya.
- **Di klip speaker lama EP 11 juga ada** (EP11-D01 ±52–55, total ±0,2 dtk). Artinya **bukan** salah driver Tunebox. Dugaan: paket audio dari relay telat sampai lewat WiFi.
- C01: tidak ada macet yang terukur di ±24–84.

**3. Kresek tipis**

Yang dihitung: bunyi "tik" sangat pendek di 5–11 kHz.

| Klip | Tik per menit |
|---|---|
| **C01, detik 20–50 (intro Honeybee)** | **±410** |
| C01 keseluruhan | 151 |
| Nest, Honeybee | 15 |
| Dexter B01 / B02 | 3–7 |
| Nest, Stop the Wedding | 10 |

- Jadi kreseknya **datang dan pergi**: parah di C01, tidak terukur di B01 dan B02.
- Tik-nya tidak ikut kenceng-pelannya lagu, jadi kemungkinan besar **bukan** driver kelebihan beban. Lebih cocok dengan kontak breadboard atau jumper I2S yang panjang. Ini dugaan, belum dites.
- Sebagian kecil bisa dari klik mouse atau trackpad, karena laptop dipakai di klip ini.

**4. Desis:** tidak ada yang terukur. Waktu senyap, Dexter sama heningnya dengan ruangan (±−60 LUFS), sama seperti Nest.

## Limiter dan "kurang halus"

- Di setelan datar, limiter relay **bukan** tersangka utama: EP 11 sudah pakai penguat +6 dB dan limiter yang sama, dan Honeybee di EP11-D01 masih punya rentang 13,0 (Nest 13,4).
- Di C01 rentangnya jatuh ke **5,2**. Sebagian karena slider digeser di tengah lagu, sebagian karena Mid, Presence, dan volume musik dinaikkan sampai limiter nahan 5–13 dB hampir terus-menerus. Suara jadi padat dan capek didengar.
- **Pelajarannya: potong yang berlebih, jangan menaikkan yang kurang.**

## Rekomendasi setelan tab Suara (driver di dalam boks)

| | Datar | Setelan akhir Raihan di C01 | **Saran buat dicoba** |
|---|---|---|---|
| Low cut | mati | 150 Hz | **100 Hz** |
| Bass 80 | 0 | −1,5 | **0** |
| Low-mid 250 | 0 | −7 | **−7** |
| Mid 1k | 0 | +5,5 | **0** |
| Presence 3k | 0 | +4 | **+2** |
| Treble 8k | 0 | −4 | **+2** |
| Volume musik | 0 | +4 | **0** |
| Suara Dexter | 0 | 0 | **+2** (seperti setelan dasar lama) |
| *Vokal vs nada rendah (Nest +0,5)* | *−6,4* | *+3,5 (kelewat terang)* | ***+0,1*** |
| *Sisa beda warna dari Nest (rms, 160 Hz–8 kHz)* | *6,1 dB* | *5,9 dB* | ***5,0 dB*** |

Angka di dua baris terakhir hasil hitungan, belum didengar di speakernya.

- **Feeling Raihan soal Low-mid −7 sudah pas.** Itu geseran paling penting di sesi tuning.
- **Kenapa low cut 100, bukan 80?** Di bawah 100 Hz boks ini hampir tidak mengeluarkan apa-apa. Sinyal yang dikirim ke situ cuma makan arus ampli, padahal bebannya 2 Ω. Kalau setelah Tes 1 bassnya muncul, turunin ke 80 Hz.
- **Jangan naikkan Bass 80.** +6 dB = daya 4× di frekuensi yang tidak bisa dimainkan, dan memperbesar peluang suara hilang.
- Musik jadi kerasa ±3 dB lebih pelan karena dengungnya dipotong. Itu wajar. Kalau mau naik, maksimal +2 dan lihat meter limiter tetap hijau/kuning.
- Kalau masih gumam: Low-mid ke −9. Kalau terlalu tajam: Treble ke 0.

### Mana yang bisa dibetulin dari EQ

| Masalah | EQ? | Jalan keluarnya |
|---|---|---|
| Dengung 250–315 Hz | **Bisa, sebagian** | Low-mid −7. Band EQ-nya lebih lebar dari dengungnya, jadi tidak hilang total. Peredam di dalam boks bisa bantu |
| Vokal kurang jelas | **Bisa** | Efek langsung dari potong Low-mid + Presence +2 |
| Treble kurang | **Sebagian** | Treble +2. Drivernya memang kurang di atas 10 kHz |
| Bass hilang | Tidak | Polaritas driver, kebocoran boks (Tes 1) |
| Suara hilang | Tidak | Kontak jumper, suplai, 1 driver 1 ampli |
| Macet / glitch radio | Tidak | Cadangan (buffer) audio relay/firmware, sinyal WiFi |
| Kresek | Tidak | Solder ke PCB bolong, jumper I2S pendek |

### Tes yang disarankan (gratis, satu-satu)

1. **Tes 1 — cabut satu driver, dengar bassnya.** Dua driver yang +/−-nya terbalik satu sama lain saling menghapus bass, sementara vokalnya tetap kedengeran. Gejalanya cocok dengan bass yang hilang di sini.
   - Bass **tambah kuat** waktu satu driver dicabut → polaritasnya terbalik, tukar kabel salah satu.
   - Bass tambah lemah → polaritas aman, cek lubang kabel dan kerapatan boks.
   - Sekalian jadi tes beban 4 Ω: kalau suara hilangnya ikut berhenti, biangnya daya.
2. **Tes 2 — goyang jumper satu per satu** di volume pelan sambil lagu jalan, buat nyari kontak kresek dan putus.

## Isi Nest Mini (tanpa bongkar, dari sumber publik)

Dianggap Nest Mini gen 2 (2019).

| Bagian | Yang tertulis di sumber | Relevan buat Dexter |
|---|---|---|
| Driver | Satu driver **40 mm**, suara 360° ([spesifikasi Google](https://support.google.com/googlenest/answer/7072284)) | Drivernya kecil dan cuma satu. Jadi ukuran driver bukan alasan Dexter kalah |
| Boks | Speakernya tanpa sekrup dan kemungkinan tidak bisa dibuka tanpa merusak ([iFixit](https://www.ifixit.com/Teardown/Google+Nest+Mini+(2nd+generation)+Teardown/130974)). Di pendahulunya, Home Mini, speaker ada di wadah plastik yang dilas ([All About Circuits](https://www.allaboutcircuits.com/news/teardown-tuesday-google-home-mini/)\*) | Boks rapat = bass tidak bocor |
| Otak | Synaptics AS-370 ([iFixit](https://www.ifixit.com/Teardown/Google+Nest+Mini+(2nd+generation)+Teardown/130974)) | — |
| Penyetelan | Software tuning khusus, driver 40 mm dibuat untuk mendorong bass ([TechRadar](https://www.techradar.com/news/google-nest-mini-vs-google-home-mini-whats-new-with-the-latest-google-smart-speaker)\*) | Padanannya di Dexter = tab Suara |
| Bass | Google mengklaim 2× lebih kuat dari Home Mini, diukur 60–100 Hz di volume maksimal ([blog Google](https://blog.google/products/google-nest/nest-mini/)\*) | Persis wilayah yang kosong di Dexter |
| Daya | Adaptor 15 W ([spesifikasi Google](https://support.google.com/googlenest/answer/7072284)). Menurut komentator iFixit keluarannya 14 V 1,1 A (bukan data resmi) | Ampli Dexter 5 V dari IP2312 yang drop |

\* Dibaca lewat ringkasan hasil pencarian. Halaman aslinya tidak dibuka langsung (All About Circuits menolak akses otomatis).

**Tidak ketemu di sumber mana pun:** tipe ampli, impedansi driver, dan ada tidaknya *passive radiator* (membran tambahan penguat bass). Jangan disebut di konten.

**Pelajaran buat Dexter:** yang bikin Nest enak bukan driver besar, tapi gabungan boks rapat, suara yang disetel khusus, dan daya yang cukup.

## Rekomendasi konten

**A/B paling adil: Stop the Wedding, potongan 3 detik yang sama persis**

| Urutan | Klip | Detik | Koreksi volume (hasilnya setara, ±−23 LUFS) |
|---|---|---|---|
| Speaker lama | EP11-C06 | 148,0–151,0 | +3 dB |
| Dexter sekarang | B02 (kanan, serasi dengan EP11-C06) | 79,8–82,8 | 0 |
| Dexter sekarang (alternatif) | B01 (kiri, Nest kelihatan di latar) | 83,4–86,4 | −1 dB |
| Nest Mini | D02 | 68,0–71,0 | +4 dB |

- Bagian ini dipilih karena bedanya paling jauh: vokal vs nada rendah Nest −1, Dexter −7 s/d −11, speaker lama +13.
- **Samakan volumenya dulu.** Kalau tidak, yang lebih keras otomatis terdengar lebih bagus, dan perbandingannya tidak adil.
- Waktu potongannya nyambung, jadi lagunya bisa dibuat **jalan terus** sementara speakernya ganti-ganti. Misalnya lama 148,0–149,5 → Dexter B02 81,3–82,8. Satu potongan lagu tetap maks 3 detik.
- Di speaker HP, bass tidak kedengeran. Yang kebaca penonton: lama = cempreng, Dexter = tebal tapi bergumam, Nest = jernih.

- Contoh jadinya: `content/_analisis-claude/EP12/dengar_AB_lama-dexter-nest.mp4` (9 dtk, volume sudah disamakan; cuma buat didengar sendiri).

**Kandidat hook**
1. ⭐ **Lama → baru, lagu nyambung** (EP11-C06 148,0 → B02 81,3). Hasilnya kedengeran di detik pertama, sesuai pelajaran EP 10.
2. **Suara hilang di B01 65–74** (lagu → senyap → tangan masuk → balik). Lucu dan jujur, tapi lebih kuat di bagian "kenapa masih kalah". Kalau dipakai di awal, janji "suara baru"-nya jadi kabur.

**Tuning yang paling kedengeran**
1. ⭐ **Presence 0 → +9: C01 64–70** (layar: C02 61,5–67). Vokal naik ±7 dB sementara yang lain tetap. Paling jelas di speaker HP, dan kurvanya kelihatan naik di layar.
2. **Volume musik −13 → +4: C01 131–137** (layar: C02 128–134). Naik ±10 dB, paling gampang didengar, tapi ini volume, bukan warna suara.
3. Bass +6 **jangan dipakai**: hampir tidak mengubah apa pun yang terekam.

**Kalimat yang aman dipakai** (didukung data):
- "Suaranya jauh lebih tebal dari speaker lama."
- "Vokal di Nest masih lebih jelas." / "Punya gue masih bergumam."
- "Speaker Nest cuma 4 senti, tapi boks dan penyetelannya niat."

**Jangan diklaim:** "bass-nya nendang" (nyaris tidak ada di bawah 160 Hz), atau bahwa penyebab suara hilang sudah ketemu.

## Keterbatasan

- **Mic HP** punya pengatur level otomatis dan mungkin peredam bising. Keduanya bisa meratakan keras-pelan dan mengubah warna suara.
- **Jarak dan sudut beda-beda.** Nest direkam dari dekat, menghadap kamera, di pojok meja. Dinding dan meja ikut memengaruhi bass.
- **Sumbernya beda:** Nest dari YouTube Music, Dexter dari Spotify lewat relay (mono, 24 kHz).
- **Volume tidak disetel sama.** Warna suara dibandingkan setelah disamakan, tapi kresek dan limiter bisa berubah kalau volumenya lain.
- Setelan datar di B01/B02 dari ingatan Raihan ("kayaknya datar semua").
- Koreksi EQ di C01 memakai rumus `suara.js` dan posisi slider dari rekam layar. Geseran waktunya ±0,3 dtk.
- Dua lagu, satu ruangan, satu malam.
