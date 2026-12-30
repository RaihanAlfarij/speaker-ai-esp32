# Catatan Proyek — Konten

**Seri:** "Asisten Pintar" (internal: Speaker AI ESP32) di Instagram **@raihan.alfarij**
**Pemilik:** Raihan
**Status per:** 31 Des 2026
**Lokasi:** `docs/catatan/konten.md` di repo = sumber utama. Salinan identik diupload ke Project claude.ai — kalau salah satu diubah, samakan yang lain.
**Menggantikan:** catatan serah-terima sesi konten (diarsipkan di `docs/arsip/sessions/`), rencana konten lama (`content/arsip/`), serta dokumen Project akun lama: Proposal Pivot Konten, Analisis 5 Akun Referensi, Audit Produksi Vlog 1-5, Brief Claude Code EP 6. Konsep terbaru (3 Des, **1 progress 1 EP**) ada di bagian 3; rencana Fase 2 di bagian 4. **Fase 3 (EP 13–15) di bagian 11**: sejak 23 Des storytelling (VO) jadi format utama, POV format kedua — seri build Dexter selesai di EP 15.

---

## 0. Cara kerja dengan Raihan

- Bahasa gue/lu, simpel, hangat. Raihan lagi belajar jadi humoris → gaya kasual, **humor diselipin ala-ala biar hangat** (bukan lawakan penuh).
- **Satu langkah dalam satu waktu**, jangan borongan.
- **Tantang idenya**, jangan cuma diiyain. Dia suka jawaban berbasis data.
- Kendala nyata yang harus selalu dijawab rencana apa pun:
  - **Editing = hambatan terbesar.** Satu video pendek 3–5 jam; paling lama milih backsound & SFX (bisa 30 menit untuk 1 SFX).
  - Lagi **mager** ngonten → rencana yang nambah kerjaan bakal ditinggal.
  - Sering **kelewat merekam** momen penting saat ngerjain.
  - Skill editing masih pemula; sejak EP 06 ngedit pakai **Claude Code yang menulis file draft CapCut langsung**, mau diteruskan.
  - Sejak Des 2026 **tidak langganan CapCut Pro lagi** → pakai CapCut free (lihat 3.8).
- Sebelum menghapus/menimpa file: tunjukkan perubahannya, tunggu konfirmasi.

---

## 1. Identitas seri

- **Branding publik = "Asisten Pintar".** "Speaker AI" hanya istilah internal. Caption, teks layar, sampul pakai "Asisten Pintar".
- **Nama asisten: Dexter** (diputuskan 1 Des 2026, menggantikan "Jason"). Wake word sempat masih **"Hi, Jason"** (bahan humor EP 10: *"Namanya Dexter. Tapi dia masih nyaut kalau dipanggil Jason."*). **Sejak 15 Des wake word = "Hi Dexter"** (`teknis.md`, build keenam) → jadi **hook EP 11** ("Hi Jason" → diam, "Hi Dexter" → *ting*), bukan post pengisi.
- Momen paling logis mengumumkan nama: **EP 10** (Dexter pertama jalan di server sendiri) — "otaknya sekarang punya gue, jadi gue yang nentuin nama dan kepribadiannya."
- **Ciri khas "gue banget"** (disepakati 3 Des):
  - Sudut pandang **hardware engineer yang nyasar ke dunia server & AI** — tiap EP satu perbandingan ke dunia embedded (kernel panic ≈ HardFault, Docker ≈ `merged-binary.bin`, `Connection refused` ≈ I2C NACK; bahan ada di `teknis.md` "Pelajaran yang muncul").
  - **Kegagalan nyata ikut ditayangkan** (contoh: mini PC #1 tumbang).
  - **Humor diselipin ala-ala biar hangat** — satu-dua celetukan per EP, bukan lawakan penuh.
  - **Dexter diperlakukan sebagai karakter** ("dia").
  - **Cutting mat hijau** sebagai ciri visual.
- Selalu sebut atribusi firmware open-source **xiaozhi (MIT)**.
- Bio IG: "Fullstack Embedded Engineer — Build from Scratch to Delivered on field, Sharing insight based on Real Experience".
- Platform: IG Reels (repost ke YouTube Shorts & TikTok), IG feed (repost ke Threads).
- Tujuan: konsisten posting & naikin kualitas; sekarang juga naikin engagement dan cari niche yang cocok dengan background-nya. Video-video awal yang kasar sengaja dibiarkan sebagai bukti mulai dari nol.

---

## 2. Status tayang & data

| Post | Tanggal | Format | Views |
|---|---|---|---|
| EP 01 | 18 Nov | Vlog muka (format lama) | 874 |
| EP 02 | 19 Nov | Vlog muka | 829 |
| EP 03 | 20 Nov | Vlog muka | 572 |
| EP 04 | 21 Nov | Vlog muka | 1.456 |
| EP 05 | 22 Nov | Vlog muka | 1.417 (hari-1) |
| **EP 06** | **24 Nov** | VO dokumenter, diedit Claude Code via draft CapCut | **1.478** |
| Aesthetic | 27 Nov | Hampir tanpa edit | **1.748** (penonton Indonesia + India) |
| **EP 07 · FASE 2** | **4 Des** | VO dokumenter, draft CapCut free via Claude Code | **2.580** (±10 jam; simpan & komentar di atas rata-rata, 23 follow) · IG **3.140** per 8 Des 11.32 |
| **EP 08 · FASE 2** | **6 Des** | VO dokumenter (naskah & VO Raihan), CapCut free | TikTok **749** (per 6 Des 14.55; 28 suka, 7 komentar — 2 penonton kasih saran teknis) · IG **2.336** per 8 Des 11.32 |
| **EP 09 · FASE 2** | **7 Des 10.00** | VO dokumenter (naskah & VO Raihan), draft CapCut free via Claude Code, finishing Raihan ±2 jam, 49 dtk | IG **1.630** per 8 Des 11.32 (±25 jam) |
| **EP 10 · FASE 2** | **14 Des** (±16.00, dibaca dari grafik) | VO dokumenter (naskah & VO Raihan), draft CapCut free via Claude Code + 4 kali tambal, finishing Raihan, 51 dtk | IG **2.851** per 16 Des 0.11 (±32 jam) · 1.940 di ±19 jam |
| **EP 11 · FASE 2** | **17 Des** (dini hari) | VO dokumenter (naskah & VO Raihan), draft CapCut free via Claude Code, 64,6 dtk | IG **1.996** (grid 23 Des 12.00) |
| **EP 12 · FASE 2** | **18 Des** (siang) | VO dokumenter (naskah & VO Raihan), draft CapCut free via Claude Code, 53,4 dtk | IG **2.013** (grid 23 Des 12.00) |
| **EP 13 · FASE 3** | **22 Des** (Trial Reel IG, belum ke follower) | POV tanpa VO, teks & caption Inggris, draft CapCut free via Claude Code, 22 dtk | IG **1.795** per 23 Des 10.37 (±33 jam, termasuk crosspost Facebook) · ±1,8 rb per 25 Des (72 jam, laporan Raihan) · rincian di `ep-13.md` |
| **EP 13 · FASE 3 (storytelling)** | **24 Des** (±17.00) | VO dokumenter (naskah & VO Raihan), draft CapCut free via Claude Code, 50 dtk | IG **2.365** + FB **2.517** = 4.882 per 25 Des 02.10 (±9 jam) · grid 7.669 per 28 Des 12.35 · **IG 5.145 + FB 3.025 = 8.170** per 29 Des 22.13 · TikTok **7.764** per 28 Des 12.33 |
| **EP 14 · FASE 3 (storytelling)** | **26 Des** (±19.00) | VO dokumenter (naskah & VO Raihan), draft CapCut free via Claude Code, 44 dtk | IG **131.815** per 28 Des 12.34 (±41,5 jam) → **151.412** per 29 Des 22.13 (±75 jam) · TikTok **53,9 rb** per 28 Des 12.36 |
| **EP 15 · FASE 3 (storytelling)** | **28 Des** (±16.00) | VO dokumenter (naskah & VO Raihan), draft CapCut free via Claude Code, 46 dtk | IG **12.906** per 29 Des 22.13 (±30 jam) · TikTok belum dicatat |
| **EP 16 · FASE 4 (storytelling)** | **30 Des** (±17.00) | VO dokumenter (naskah & VO Raihan), draft CapCut free via Claude Code, 55 dtk | belum dicatat |
| **EP 17 · FASE 4 (storytelling)** | belum tayang (siap posting per 31 Des) | VO dokumenter (naskah & VO Raihan), draft CapCut free via Claude Code, 51,5 dtk | – |

- Follower 405 per 22 Nov → **447 per 8 Des** (+42); konversi follower ±0,28% → yang mau dinaikkan. Dasbor IG 8 Des: **15,5 rb tayangan dalam 30 hari**.
- **Insight IG EP 07–09 (8 Des 11.40, dari layar *Insight reel*; screenshot di `content/Hasil/<folder EP>/Insight IG EP NN - 8 Des 2026.png`):**

| | EP 07 (38 dtk) | EP 08 (43 dtk) | EP 09 (49 dtk) | EP 10 (51 dtk) |
|---|---|---|---|---|
| Umur saat dicatat | ±4 hari | ±2 hari | ±25 jam | ±32 jam (16 Des) |
| Tayangan | 3.140 | 2.336 (IG 2.084 + FB 252) | 1.630 (IG 1.384 + FB 246) | **2.851** (IG 2.849 + FB 2) |
| Pemirsa | 2.358 | 1.593 | 1.126 | 2.219 |
| Waktu menonton rata-rata | 19 dtk (±50%) | 17 dtk (±40%) | 20 dtk (±41%) | 19 dtk (±37%) |
| Lewati (skip) | 38,7% | 43,5% | 40,4% | 45,1% |
| Suka | 100 (4,2%) | 55 (3,2%) | 29 (2,6%) | **109 (4,8%)** |
| Simpan | 37 (1,6%, **lebih tinggi** dari reel biasa) | 18 (1,1%) | 10 (0,9%) | **48 (2,1%)** |
| Komentar | 14 (0,6%) | 5 (0,3%) | 3 (0,3%) | **22 (1,0%)** |
| Bagikan / posting ulang | 2 / 4 | 2 / 2 | 0 / 0 | **8 (0,4%) / 5 (0,2%)** |
| **Mengikuti dari reel ini** | **26** (23 di antaranya dalam ±10 jam pertama) | **4** | **0** | **10** |
| Grafik vs reel biasa | jauh di atas | di atas | sedikit di bawah, lalu menyusul | di bawah sampai ±14 jam (±430), lalu melonjak; sekarang ±2× garis biasa |
| Sumber teratas | Tab Reels 67,6% · Jelajahi 17,0% · Kabar 11,3% · Profil 2,8% | Tab Reels 62,0% · Jelajahi 17,4% | Tab Reels 64,9% | Tab Reels 73,8% · Jelajahi 16,7% |

  Kurva retensi (dibaca dari grafik, kira-kira): bentuknya sama di ketiga EP — lebih dari separuh penonton pergi di ±5 dtk pertama, lalu landai sampai akhir; bagian landai EP 07 paling tinggi. Di ketiga EP skip tercatat "lebih rendah" dari reel biasa (bagus), tapi suka/bagikan/posting ulang/komentar juga "lebih rendah" (kurang bagus); satu-satunya "lebih tinggi" = simpan EP 07.
- **Temuan (3 post saja, umur beda — dibaca sebagai petunjuk, bukan kesimpulan):**
  1. **Follow per post (metrik utama) anjlok: 26 → 4 → 0.** Follow EP 07 datang cepat (23 dalam ±10 jam), jadi 0 setelah ±25 jam di EP 09 kemungkinan bukan soal umur.
  2. **Skip & bentuk retensi mirip** di ketiga EP → hook bukan masalah utama; orang nonton separuh video seperti biasa, tapi tidak merasa perlu follow.
  3. Suka/simpan per tayangan turun tiap EP (suka 4,2 → 3,2 → 2,6%; simpan 1,6 → 1,1 → 0,9%).
  4. **Dugaan:** EP 07 punya cerita fisik & karakter (mini PC tumbang, kernel panic, "hello from Docker", Jason "pinter tapi kudet"); EP 08–09 makin teknis dan payoff-nya di layar (chat halaman tes; terminal + suara AI cewek) — speaker/Dexter hampir tidak kelihatan. Cocok dengan aturan "Dexter harus kelihatan" dan pelajaran @sebsdesktop (outlier = payoff fisik yang kebaca 1 detik).
  5. 62–68% tayangan dari Tab Reels = kebanyakan orang yang belum follow → tiap EP harus bisa dinikmati tanpa nonton EP sebelumnya.
- **Usulan untuk brief EP 10 (8 Des; hasilnya di poin berikut):** payoff di **speaker fisik + OLED**, bukan layar laptop; Dexter sebagai karakter (nama + suara baru); durasi kembali ≤ 45 dtk (EP 09 49 dtk, waktu tonton 20 dtk); detail teknis di caption. Ukuran sukses EP 10: **follow dari reel setelah ±24 jam** dibanding EP 07–09.
- **Hasil EP 10 (15 Des 10.57, ±19 jam; angka masih bergerak, umur beda dengan EP lain):**
  1. **Suka, simpan, komentar, bagikan, posting ulang semuanya "lebih tinggi" dari reel biasa** — pertama kali di seri ini, dan persentase suka/simpan/komentarnya tertinggi dari EP 07–10. Cocok dengan dugaan poin 4 di atas (Dexter sebagai karakter + payoff di speaker fisik), tapi belum terbukti: yang berubah banyak sekaligus (hook, muka, suara, caption dengan pertanyaan).
  2. **Follow belum pulih:** 4 (= EP 08, di atas EP 09 yang 0), jauh dari EP 07 (23 dalam ±10 jam). Orang suka videonya, tapi belum merasa perlu ikut serinya.
  3. **Skip 43,6% = "umumnya"**, paling tinggi dari EP 07–10 (beda tipis dengan EP 08).
  4. **Retensi (diukur dari piksel grafik, kira-kira):** 3 dtk 61% · 5 dtk 51% · 7 dtk 42% · 10 dtk 34% · 14 dtk 28% · 28 dtk 24% · 48 dtk 19%. Yang hilang ada di **14 dtk pertama**; sesudah itu cuma turun ±9 poin dalam 34 dtk. Di 5 dtk sama dengan EP 07 (±50%), tapi EP 07 lalu bertahan ±40% → ±30%; EP 10 masih kehilangan ±23 poin lagi di dtk 5–14 (VO 1–2, animasi HP, klip Jason). Reveal `DEXTER` (28 dtk) dan jawaban emas (36 dtk) cuma dilihat ±seperempat penonton.
  5. Tayangan telat naik: ±430 di jam ke-14, lalu 1.940 di jam ke-19. Jangan menilai EP dari angka belasan jam pertama. Facebook cuma 1 tayangan (EP 08–09 ±250), jadi pembanding yang adil = angka IG saja.
  - **Usulan untuk EP 11 (dipakai di brief 15 Des: hook wake word ≤ 5 dtk, cliffhanger EP 12):** satu hasil yang kelihatan/kedengeran sudah muncul di ±10 dtk pertama; penutup kasih alasan follow yang konkret.
- **EP 10 setelah lewat 24 jam (16 Des 0.11, ±32 jam; memperbarui poin di atas):** 2.851 tayangan, 2.219 pemirsa.
  1. **Follow naik 4 → 10**, jadi nomor dua setelah EP 07 (26). Per pemirsa: EP 07 1,1% · EP 08 0,25% · EP 09 0% · **EP 10 0,45%** (EP 07–09 dicatat 8 Des di umur yang beda). Ukuran sukses tercapai terhadap EP 08–09, belum terhadap EP 07.
  2. Suka 4,8%, simpan 2,1%, komentar 1,0% ikut naik waktu penontonnya melebar; tetap tertinggi dari EP 07–10.
  3. **Skip 45,1%, sekarang "lebih tinggi" dari reel biasa** (= jelek) dan tertinggi dari EP 07–10 → detik-detik awal tetap PR utama EP 11. Retensi praktis sama dengan ±19 jam (5 dtk ±50%, 14 dtk ±29%, 48 dtk ±20%).
- **Profil 16 Des 0.11:** follower **463** (447 per 8 Des, +16), dasbor **19,2 rb** tayangan/30 hari. Tayangan di grid: EP 07 3.347 · EP 08 2.437 · EP 09 1.710 · EP 10 2.851.
- **EP 10 setelah 9 hari (23 Des 11.56; screenshot di `content/Analisis konten/`):** IG **3.974** tayangan, 3.007 pemirsa, waktu nonton 20 dtk (±39%), skip 43,3%, suka 158 (5,1%), simpan 66 (2,1%), komentar 26 (0,8%), bagikan 12 (0,4%), posting ulang 10 (0,3%), **follow 20** (0,67% pemirsa). Kunjungan profil 58, ketukan tautan bio 8, bukan pengikut 95%. TikTok: 787 tayangan, 49 suka, 14 komentar, 16 simpan, 6 pengikut baru, rata-rata 19,6 dtk (38%), penonton balik 38%.
  1. **Naiknya bukan cuma di awal:** ±2.500 di hari pertama, lalu nambah ±1.450 selama 8 hari berikutnya. Reel biasa rata setelah hari pertama (±1.450).
  2. **Suka menumpuk di 2 dtk pertama** (muka Dexter + "gue bukan Jason") **dan di penutup** (Dexter ketawa) — sama di IG dan TikTok. Dexter sebagai tokoh tetap dugaan terkuat.
  3. Pertanyaan caption gampang dijawab siapa saja (*"lu namain apa?"*); EP 11–12 minta penonton menilai suara (perlu headphone). **Isi komentar belum dibaca** (di folder cuma jumlahnya). Balasan Raihan kemungkinan ikut kehitung di jumlah komentar.
- **Pola jeda (dugaan Raihan, dicek 23 Des, 12 post):** dua post dengan jeda 7 hari (EP 07: 3.423, EP 10: 3.961) memang tertinggi, rata-rata ±2,2× post lain (±1.670). **Belum terbukti jedanya yang bikin naik:** dua-duanya juga awal babak baru dan dikerjakan lebih lama; di TikTok EP 10 (787) ≈ EP 08 (749, jeda 2 hari); jeda 1, 2, dan 3 hari tidak beda jelas. Data Buffer (2 juta post) malah menunjukkan 3–5 post/minggu ±12% lebih tinggi jangkauan per post dibanding 1–2 (`buffer.com/resources/how-often-to-post-on-instagram`). **Tes berikutnya:** EP 13 storytelling tayang ≥ 7 hari setelah EP 12 (mulai 25 Des), lalu EP 14–15 dengan jeda lebih pendek. **Kejadiannya:** EP 13 tayang 24 Des ±17.00 = jeda ±6 hari (kurang sehari dari rencana).
- **EP 13 storytelling, ±9 jam (25 Des 02.10; angka masih bergerak):** 4.882 tayangan = **IG 2.365 + FB 2.517**, 1.870 pemirsa. Rincian & kurva: `content/episodes/ep-13-15-storytelling.md`.
  1. **Bandingin angka IG-nya, bukan 4.882:** Facebook biasanya kecil (EP 08–09 ±250, EP 10 2), kali ini lebih dari separuh. Penyebabnya belum diketahui. IG saja sudah ±1,7× garis reel biasa di jam yang sama dan melewati total EP 11 (1.996) & EP 12 (2.013); EP 10 di ±14 jam baru ±430, EP 07 di ±10 jam 2.580.
  2. **Pembuka terkuat di antara EP yang Insight-nya dicatat:** skip **34,9%** (EP 07–10: 38,7–45,1%).
  3. **Yang lewat dtk 14 hampir semua bertahan:** ±34% di dtk 14, ±30% di dtk 46 (EP 10: 28% → 19%). Momen colok–nyala dilihat ±30% penonton, payoff EP 10 ±22–24%.
  4. **Yang lemah:** follow **2** (EP 07: 23 di ±10 jam), komentar **0**, simpan 0,8%, bagikan 0,2%. Suka 5,3% lebih tinggi dari reel biasa. Orang betah nonton, belum merasa perlu ikut serinya.
  5. Belum bisa bilang karena apa: jeda, hook, jam posting, dan malam Natal berubah barengan. Catat ulang setelah ≥ 24 jam (25 Des ±17.00).
- **EP 14 storytelling, ±5 jam (27 Des 00.02; angka masih naik):** **10.758 tayangan**, 8.313 pemirsa, ±8× garis reel biasa di jam yang sama. Tertinggi di seri ini. Rincian & kurva: `content/episodes/ep-13-15-storytelling.md` (*Performa EP 14*).
  1. **Skip 20,0%** (EP 13 34,9%, EP 07–10 38,7–45,1%) dan **waktu nonton 22 dtk = 50%**: dua-duanya lolos patokan 11.7.
  2. **Follow 23** dalam ±5 jam, setara EP 07 (23 di ±10 jam). Per pemirsa 0,28%, masih di bawah patokan 0,45%.
  3. **Yang lemah:** bagikan 3 (0,04%) padahal diajak di VO penutup; suka 3,4% & simpan 0,7% di bawah reel biasa.
  4. **Kurva:** 71% di dtk 5 (EP 13 52%), turun ke 52% di dtk 9 pas perkenalan Dexter, lalu landai: 42% lihat kabelnya lepas (dtk 27).
  5. Penyebabnya belum bisa dipastikan: pembuka, jam posting, dan libur berubah barengan. Dicatat ulang 28 Des, poin berikut.
- **EP 14, ±41,5 jam (28 Des 12.34; memperbarui poin di atas):** IG **131.815 tayangan**, 101.332 pemirsa, waktu nonton **29 dtk (66%)**, skip **17,0%**, follow **353** (0,35% pemirsa), suka 4,3 rb (4,2%), simpan 540 (0,5%), komentar 93, bagikan 128 (0,13%), posting ulang 151. TikTok (tayang 26 Des 18.59) **53,9 rb tayangan**, waktu nonton 22,6 dtk (51%), ditonton penuh 16%, **317 pengikut baru**, suka 2.270, simpan 442, komentar 100, bagikan 88.
  1. **Naik di dua platform sekaligus**, jadi kecil kemungkinan cuma kebetulan algoritma satu platform.
  2. **Dugaan terkuat: pembukanya.** EP 13 formatnya sama dan juga tayang pas liburan, tapi ±7,7 rb di tiap platform. EP 14 dibuka pertanyaan yang baru kejawab di dtk 27; masih nonton di dtk 5: 80% (EP 13 52%). Baru satu video, belum pasti.
  3. **Masih di bawah patokan 11.7:** bagikan 0,13% (≥ 0,4%) dan follow 0,35% (≥ 0,45%). Patokannya dibuat dari video 2–3 ribu pemirsa, jadi belum tentu pas buat jangkauan sebesar ini.
  4. **Gelombang IG sudah lewat puncak:** ±6 rb tayangan/jam (27 Des 10.00–22.00) → ±0,5 rb/jam (28 Des 01.00–10.00), diukur dari grafik.
- **EP 13–15 storytelling dibandingkan (IG, 29 Des 22.13; screenshot di `content/Hasil/IG RAIHAN/`).** Rincian & kurva: `content/episodes/ep-13-15-storytelling.md`.

| | EP 13 (50 dtk) | EP 14 (44 dtk) | EP 15 (46 dtk) |
|---|---|---|---|
| Umur | ±5 hari | ±75 jam | ±30 jam |
| Tayangan | 8.170 (IG 5.145 + FB 3.025) | **151.412** | 12.906 |
| Pemirsa | 3.874 | 115.801 | 8.461 |
| Waktu nonton rata-rata | 23 dtk (46%) | **29 dtk (66%)** | 28 dtk (61%) |
| Lewati (skip) | 30,6% | **17,1%** | 26,8% |
| Masih nonton di dtk 5 / 14 / 41 | 61 / 46 / ±39% | 79 / 60 / 50% | 69 / 56 / 46% |
| Suka / simpan (kata IG) | 4,6% / 0,6% | 4,6% / 0,6% | 4,7% / 0,4% |
| Komentar | **0** | 101 (0,09%) | 24 (**0,28%**) |
| Bagikan / posting ulang | 5 (0,13%) / 5 | 162 (0,14%) / 193 | 5 (0,06%) / 20 |
| Follow (per pemirsa) | 7 (0,18%) | **443 (0,38%)** | 31 (0,37%) |
| Sumber teratas | Tab Reels 46,4% · **Profil 37,1%** | Tab Reels 86,9% · Jelajahi 10,6% | Tab Reels 80,8% · Profil 7,4% · Jelajahi 7,1% |

  1. **EP 15 nomor dua di seri ini**, ±7× reel biasa di umur yang sama, tapi ±1/12 EP 14. Lajunya sudah turun: ±8,2 rb di 9 jam pertama, sekarang ±0,2–0,35 rb/jam (dibaca dari grafik).
  2. **Bedanya di 5 detik pertama.** Urutan skip sama persis dengan urutan tayangan IG: EP 14 (17,1%) > EP 15 (26,8%) > EP 13 (30,6%). EP 14 dibuka pertanyaan yang belum kejawab; teks EP 15 langsung ngasih tau hasilnya. Baru tiga video dan jam posting ikut beda, jadi petunjuk kuat, bukan bukti.
  3. **Isi EP 15 tidak lebih lemah.** Dibandingkan EP 14 waktu pemirsanya sama-sama ±8,3 rb (EP 14 di ±5 jam): nonton 28 vs 22 dtk, dtk 14 56 vs 47%, follow 31 vs 23, suka 413 vs 300, komentar 24 vs 8. Yang kalah: skip (26,8 vs 20,0%) dan simpan (39 vs 60). Catatan: EP 15 lebih banyak ditonton dari profil, jadi sebagian penontonnya sudah kenal.
  4. **Ajakan "kirim ke temen" belum jalan dua kali:** bagikan EP 14 0,14%, EP 15 0,06% (patokan 11.7 ≥ 0,4%). Follow dua-duanya ±0,37%, juga masih di bawah patokan 0,45%.
  5. **EP 14 menarik episode lain:** 37,1% tayangan EP 13 datang dari profil, dan grafiknya naik lagi sejak ±27 Des. EP 14 sendiri masih nambah ±0,6 rb/jam.
  6. **Perlu dicek Raihan:** EP 13 0 komentar dari 3.874 pemirsa (EP 08 dapat 5 dari 1.593) → mungkin komentarnya kematiin. Di layar EP 14 & 15 tidak ada tulisan *Dicrossposting ke Facebook*, di EP 13 ada dan nyumbang 3.025 tayangan.
  - **Buat EP 16:** pembuka di brief (`GUE KASIH 5 PERINTAH` / `SANGGUP SEMUA NGGAK?`, ditanya, Dexter jawab, hasilnya baru ketahuan di akhir) polanya sama dengan EP 14 → **usulan Claude: dipertahankan**. Penutup cukup follow dengan alasan konkret, tanpa ajakan bagikan. **Dipakai (keputusan Raihan 30 Des).**
- **Profil 29 Des 22.14:** follower IG **992** (868 per 28 Des 12.35, **+124**; ±121 di antaranya dari EP 14 dan 15), dasbor **188,2 rb** tayangan/30 hari. Grid: EP 07 4.253 · EP 08 3.328 · EP 09 2.649 · EP 10 ±6,3 rb · EP 11 3.169 · EP 12 3.514 · EP 13 8.170 · EP 14 151 rb · EP 15 12,9 rb.
- **Profil 28 Des 12.35:** follower IG **868** (510 per 26 Des 22.25), TikTok **443**. Grid IG: EP 09 2.485 · EP 10 5.846 · EP 11 2.961 · EP 12 3.235 · EP 13 7.669 · EP 14 131 rb → EP 09–13 ikut naik ±5,8 rb sejak 26 Des 22.25. Grid TikTok: EP 09 1.024 · EP 10 3.709 · EP 11 4.568 · EP 12 1.387 · EP 13 7.764 · EP 14 53,8 rb.
- **GitHub (statistik repo):** 27 pengunjung unik di 26 Des, tertinggi dalam 14 hari; rujukan terbanyak dari Instagram.
- **Profil 26 Des 22.25:** follower **510** (463 per 16 Des), dasbor **22,9 rb** tayangan/30 hari. Grid: EP 09 1.826 · EP 10 4.365 · EP 11 2.092 · EP 12 2.124 · EP 13 6.025 · EP 14 6.433.
- **Facebook (profil pribadi Raihan, tab Reels, 25 Des 02.20):** EP 08 260 · EP 09 255 · EP 10 22 · EP 11 226 · EP 12 200 · POV 235 · **EP 13 2.532** (±10× biasanya). Isinya baru mulai dari EP 08; Vlog #1–5, EP 06, Aesthetic, dan EP 07 belum ada. **Trial Reel cuma "tersembunyi" di IG:** crosspost POV-nya sudah muncul di tab Reels Facebook.
- **Profil 23 Des 12.00:** follower **482** (463 per 16 Des), dasbor **21,2 rb** tayangan/30 hari. Grid: EP 07 3.423 · EP 08 2.484 · EP 09 1.752 · EP 10 3.961 · EP 11 1.996 · EP 12 2.013.
- **Temuan penting:** post aesthetic yang hampir tanpa edit **mengalahkan** EP 06 yang makan berjam-jam. Baru satu data, tapi cukup untuk menjadikan jalur pengisi jalur utama penjaga konsistensi.
- Penonton India hampir pasti tidak follow akun berbahasa gue/lu → yang dipantau di Insights adalah **jumlah follow per post**, bukan views.
- **EP 07 tayang 4 Des** (IG + TikTok). Rincian Insights + kurva retensi: `content/episodes/ep-07.md` bagian *Performa*. Separuh penonton pergi di 5 detik pertama; yang lewat itu hampir semua nonton sampai habis.
- **Sikap Raihan (4 Des):** tidak ngejar views/follower dulu — yang dikejar **kualitas tiap video** (visual, editing, isi). Angka Insights dipakai sebagai cermin kualitas, bukan target.

---

## 3. Konsep terbaru (3 Des 2026) — 1 progress 1 EP

> Keputusan: [ADR 0009](../decisions/0009-konten-progress-ep.md), menggantikan konsep milestone-only 1 Des ([ADR 0008](../decisions/0008-konten-milestone.md)). Tujuan utama: **konsistensi bikin konten**, tanpa mengorbankan kualitas visual & isi.

### 3.1 Prinsip
- **Tiap progress yang selesai = 1 EP.** Nomor lanjut dari EP 06: EP 07, 08, dst. EP 01–06 = Fase 1.
- Langkah teknis yang tidak kelihatan (mis. setup server) **boleh** jadi EP, asal punya **satu hasil yang kelihatan atau kedengeran** (payoff). Progress tanpa payoff digabung ke EP berikutnya.
- Uji keterbacaan tetap: orang yang nggak tahu ESP32 paham payoff-nya dalam 1 detik.
- **Pengaman beban editing** (alasan format sebelum 1 Des ditinggal): EP progress **30–45 dtk**, finishing **maks 45 menit**. Waktu total EP 07 diukur; kalau lewat 2 jam, format dievaluasi.

### 3.2 Penanda layar
- **`EP NN · FASE N`** ±3 dtk di awal, bertumpuk dengan judul (peran teks yang sama dengan stempel `HARI KE-N` di EP 6). Contoh: `EP 07 · FASE 2`.
- Fase ikut roadmap `docs/PRD.md` (Fase 2 = otak sendiri: server + build firmware sendiri).
- Penanda `N/7`, bar progres, dan stempel `HARI N` **tidak dipakai**.
- **Dikunci Raihan 4 Des:** penamaan seri tetap **`EP NN · FASE N`** di video, sampul, dan caption IG (bukan "Hari ke-N": nomor EP tidak rusak kalau ada jeda posting). Post lama (Vlog #1–5, Hari ke-6) tidak diganti namanya.

### 3.3 Ritme
- **Sesempatnya, idealnya 1 post per hari.**
- **Pengaman:** kalau 3 hari belum ada post, keluarkan konten aesthetic (jalur pengisi).

### 3.4 Jalur pengisi (aesthetic)
- Total kerja **≤ 30 menit** dari pilih klip sampai upload.
- **Tanpa VO**, teks maksimal satu baris — aman untuk penonton non-Indonesia.
- Audio trending bawaan IG; edit langsung di aplikasi IG atau **Edits** (aplikasi edit gratis dari Instagram, ekspor tanpa watermark). Tidak lewat Claude Code.
- **Dexter harus kelihatan** di frame.
- Ide "episode diagram" & carousel tetap **tidak** masuk jalur pengisi (butuh kerja desain).
- **Ide simpanan "TOP 5 SMART ASISTEN SPEAKER"** (8 Des; keluar kalau Raihan lagi buntu; format meme ala reel 135 rb @ikbalwiguna, bagian 6): hook kerja serius ±5 dtk (mis. `content/Footage/EP #9/Rekam Raihan lagi setup.mp4`) → #5–#2 foto produk di **latar putih penuh** (bukan kotak hitam), ±1,8 dtk per item pas ketukan → **#1 Dexter** = video asli breadboard + OLED muka 😎 di cutting mat (`content/Footage/EP #6/Expresi jason Keren.mp4` dtk ±4–9) → selesai tanpa outro supaya langsung muter lagi. Daftar awal Raihan: Google Nest Mini Gen 1, Gen 2, Alexa, Siri, "Dexter". Catatan Claude: Gen 1 namanya **Google Home Mini** dan bentuknya hampir kembar dengan Gen 2 (saran: ganti satu dengan Nest Hub / Echo Show supaya makin mewah ke #2); label pakai nama speaker — Amazon Echo (Alexa), Apple HomePod (Siri); foto resmi milik Google/Amazon/Apple → foto sendiri kalau punya barangnya. **Belum diputuskan:** nama Dexter dibuka di post ini atau ditahan (kalau keluar setelah EP 10, beres sendiri). Caption: "Urutan versi lu gimana? 👇". Ide tandingan Claude (aplikasi asisten AI di HP, #1 "otaknya Gemini juga sih") dinilai Raihan kurang nendang.
- **Ide simpanan "BREAD-board"** (ide Raihan 8 Des malam; keluar setelah seri Speaker AI kelar / proyek di breadboard sudah banyak): semua breadboard sudah terisi prototipe proyek → butuh breadboard lagi → payoff **roti tawar** dipasangi komponen dan nyala. Shot: breadboard berisi proyek dijejer, direkam memanjang satu per satu, di ujung muncul roti. Masukan Claude: (1) 5 dtk pertama — teks satu baris dari frame pertama yang menjelaskan masalahnya (mis. *"Breadboard gue abis semua."*) + gerak cepat ±0,5–0,8 dtk per breadboard, roti muncul ±6–8 dtk, total ±10 dtk lalu muter lagi; (2) makin panjang barisannya makin lucu — label 1 kata nama proyek di tiap breadboard = etalase proyek (alasan follow); (3) roti tidak punya jalur logam seperti breadboard → kaki komponen disambung langsung pakai kabel, roti cuma penyangga; roti lembab (air + garam) bisa bocor arus sedikit → pakai roti agak kering/dipanggang (lebih kokoh juga); (4) di Indonesia banyak yang menyebutnya "project board" → kata **breadboard** harus tertulis di layar supaya plesetannya nyambung; (5) jangan dimakan setelah dipakai. Bahan caption: nama breadboard memang berasal dari papan roti kayu yang dipaku komponen oleh penggemar radio awal abad ke-20. Plesetan bread ↔ breadboard sudah umum di dunia elektronika (tutorial breadboard SparkFun dibuka dengan foto roti) → yang bikin beda adalah barisan proyek Raihan sendiri.

### 3.5 Daftar shot & aturan rekam minimum
- Sebelum sesi kerja yang mau dijadikan EP, Claude bikin **daftar shot maksimal 5** (apa, dari mana, berapa detik) — jawaban untuk masalah "kelewat merekam".
- Kalau tidak ada daftar shot, pakai **aturan rekam minimum**: tiap sesi yang hasilnya berubah secara visual → 3 shot pendek (**sebelum, tangan, sesudah**, 10–20 dtk per klip) + **1 klip aesthetic** (tripod, cahaya bagus) untuk jalur pengisi.
- Rekam **1080p 30 fps** (footage EP 06 kebanyakan 60 fps).

### 3.6 Alur kerja per EP

| Tahap | Siapa | Waktu Raihan |
|---|---|---|
| Kasih ide umum EP | Raihan | 5 mnt |
| Detail EP (beat, payoff) + daftar shot ≤ 5 | Claude | — |
| Rekam shot sambil kerja | Raihan | (bagian dari kerja) |
| Dump klip ke `content/Footage/EP #N/` + tulis 3–5 poin "apa yang terjadi" | Raihan | 10 mnt |
| Inventaris klip (lihat frame), draft naskah VO | Claude Code | — |
| Sesuaikan naskah | Raihan | 10 mnt |
| **Rekam VO sendiri**, sekali duduk | Raihan | 20 mnt |
| Bersihkan VO (ffmpeg), potong klip, pasang B-roll, teks, caption, label `EP NN · FASE N`, kit audio | Claude Code | — |
| Finishing di **CapCut free**: tonton, betulkan 3–5 potongan, ekspor | Raihan | **maks 45 mnt** |

Target waktu Raihan **±1,5 jam per EP**. **EP 07 (4 Des): finishing ±30 menit** (di bawah batas 45) — caption "BERAPA YA?", fade out audio setelah "hello from Docker", transisi Left, latar hitam di panel "SERVER ORANG", ekspor (2×). VO **direkam sendiri** (bukan kloning suara AI atau narasi TTS).

**Pembagian sesi (keputusan Raihan 4 Des):** sesi Cowork/claude.ai = **brief** (ide, beat, daftar shot, cek footage, naskah, bahan siap edit). **Eksekusi edit** (tulis draft CapCut, finishing, QC ekspor) = **Claude Code** di laptop. Brief per EP: `content/episodes/ep-NN.md`.

### 3.7 Kit audio
**Raihan yang cari sendiri.** File lokal bebas royalti (mis. Pixabay Music, YouTube Audio Library) dengan nama tetap di **`content/kit-audio/`** — Claude Code hanya bisa memasang audio ke draft kalau filenya ada di disk. Daftar belanja:

| Peran | Jumlah | Kapan |
|---|---|---|
| Backsound utama | 1 | Semua EP |
| Backsound cadangan | 1 | EP yang butuh suasana beda |
| Whoosh | 1 | Label `EP NN · FASE N` muncul / ganti bagian |
| Pop / klik | 1 | Teks muncul |
| Error / glitch | 1 | Momen gagal |
| Riser | 1 | Tepat sebelum payoff |
| Ding sukses | 1 | Payoff, maks sekali per video |
| Suara khas Dexter | 1 | Pembuka tiap EP — direkam dari speaker Dexter sendiri |

Aturan yang tetap: tidak menambah SFX baru tiap EP (satu masuk, satu keluar) — supaya milih SFX tidak makan 30 menit lagi.

### 3.8 Editing pakai CapCut free (sejak 3 Des)
- Raihan tidak langganan CapCut Pro lagi → editing di **CapCut free**.
- **Tes 3 Des (project EP 6 di CapCut free):** aset Pro di timeline membuat **ekspor diblokir** (bukan sekadar watermark). Yang Pro: **Enhance voice, Auto captions + template caption `逐词高亮-黄`, font Poppins, animasi Shake Blur, transisi Slide Left**. Yang tidak muncul di daftar → aman: Montserrat, Drift Down, Slide Unfurl, Text Fade In, Showing Right/Down, Fade Out, transisi Left, SFX & musik library EP 6, Adjust/HSL/keyframe.
- Penggantinya: **style pack bebas Pro** `.claude/skills/vo-dokumenter-capcut/assets/style-free.json` (dibuat `scripts/make_style_free.py`): Poppins → Montserrat Bold, Shake Blur → Showing Down, Slide Left & template caption dibuang, peran baru `caption_free` (caption = teks biasa dari naskah, kata kunci kuning). **VO dibersihkan pakai ffmpeg** (resep EP 06 di bagian 7). Builder dipanggil dengan `--style …/style-free.json` — default-nya masih `style-ep6.json` (berisi aset Pro).
- SFX & musik library EP 6 gratis → EP 07 tidak harus menunggu kit audio.
- **Tetap di CapCut 9.9.0.4252, jangan update lagi** — project dari versi lebih baru bisa terenkripsi dan builder tidak bisa menulisnya. (Dulu 9.8; ter-update sendiri 3 Des 21:26, `ProductInfo.xml`, dicek lagi 27 Des.) Draft 9.9 masih JSON polos (`version` 360000 / `new_version` 195.0.0), builder bisa menulis, CapCut bisa membuka & mengekspor. Matikan auto-update supaya tidak lompat ke versi berikutnya.
- **Terbukti di EP 07 (4 Des):** `build_draft.py --style style-free.json` + caption `caption_free` → ekspor CapCut free **tanpa jendela Pro**. Alur lengkap: VO ffmpeg → plan → dry run → `--write` → finishing Raihan ±30 mnt → `qc_export.py` → `master_loudness.py` → sampul.
- **Caption harus dicek ke ucapan, bukan naskah.** Di EP 07, kalimat 3 & 7 diucapkan beda dari naskah. Claude Code sekarang punya transkripsi lokal **faster-whisper** (model `small`, venv `C:\Users\User\.venvs\whisper`, offline) untuk mencocokkan teks + memberi waktu per kata. Bisikan −8 dB tidak tertangkap whisper → bagian seperti itu tetap dicek telinga/energi.
- Cadangan kalau CapCut free mentok: **Kdenlive** (gratis, open-source, file project berupa teks → bisa ditulis Claude Code; builder harus ditulis ulang, ±1–2 sesi).
- Cadangan kedua (tidak jadi dipakai, foldernya sudah tidak ada per 27 Des): **`claude-editing-kit`** — kit pihak ketiga yang merender video langsung (ffmpeg + whisper + HyperFrames), tanpa aplikasi edit. Dinilai 3 Des: menghilangkan masalah Pro dan memberi timing caption per kata, **tapi** dibuat untuk video bicara ke kamera (mirror semua footage, caption di bawah dagu, potong semua jeda ≥ 0,1 dtk), setup-nya macOS, revisi kecil harus lewat render ulang, lisensi SFX/musik bawaannya tidak jelas, efek HyperFrames kelihatannya butuh login/kuota. **Keputusan:** EP 07 tetap CapCut free; kalau finishing EP 07 > 45 mnt, EP 08 dicoba lewat render (ambil intinya: ffmpeg + whisper + caption, dengan aturan format kita).
- **Pelajaran EP 16 (30 Des):**
  - Rekaman layar yang di-zoom besar jangan digeser cepat, kelihatan glitch. Diam di angka yang penting, atau potong langsung.
  - Overlay di ujung klip harus nutup sampai potongan, biar gambar di bawahnya tidak nongol sekejap.
  - Folder project CapCut bisa bernama tanggal (`1230`) walau nama project-nya sudah diganti. Cari lewat `draft_meta_info.json`.
  - Suara meme: Raihan yang cari mp3-nya, jangan disintesis.
- **Pelajaran EP 17 (31 Des):**
  - Sebelum motong klip, cari dulu bunyi bukti dari alatnya. BIP AC sempat kepotong karena klipnya dimulai dari jawaban Dexter.
  - Sebelum rekam: hapus papan tulis, tutup laptop. Di EP 17 dua-duanya kebaca dan harus ditutup satu-satu di lima klip.
  - Kalimat VO yang direkam terpisah warna suaranya beda, samain dulu ke file utamanya.
  - Penutup EP 17 tanpa "follow" (keputusan Raihan). Bandingin penonton di detik-detik akhir sama EP 13–15.

**Skill Claude Code:** `.claude/skills/vo-dokumenter-capcut/` (commit 371a4bf) mereproduksi gaya EP 6 (struktur, ritme, teks, grading, mix, SFX) lewat style pack dari draft EP 6, plus skrip `build_draft.py`, `master_loudness.py`, `qc_export.py`. `SKILL.md` sudah disesuaikan 3 Des (label `EP NN · FASE N`, caption dari Claude Code, VO ffmpeg, durasi 30–45 dtk). `build_draft.py` **tidak perlu diubah** untuk CapCut free — cukup `--style style-free.json` + caption sebagai `texts` peran `caption_free` (terbukti di dry run EP 07, 4 Des). `SKILL.md` belum menyebut keduanya → diperbarui setelah EP 07 terbukti bisa diekspor.

---

## 4. Fase 2 "Otak sendiri" — rencana EP & bahan

**Alasan server sendiri (dikoreksi 3 Des):** **bukan** salah tangkap — Jason di server resmi sudah cukup akurat & cepat. Alasannya **kemandirian & full custom**: server resmi tidak punya info terkini (harga emas, berita), musik cuma katalog kecil lagu Mandarin, nama & kepribadian tidak bisa diatur sendiri. Detail: `teknis.md` bagian 5, [ADR 0010](../decisions/0010-tujuan-server-sendiri.md).

### 4.1 Rencana EP

| EP | Progress (langkah server di `teknis.md`) | Payoff |
|---|---|---|
| **07** | Masuk Fase 2: kenapa butuh otak sendiri + mini PC #1 tumbang → mini PC #2 jadi server (langkah 1–4, sudah terjadi) | Pembuka: Jason ditanya harga emas → "nggak bisa… cek langsung di situs Antam" ("Pinter. Tapi kudet."). Kernel panic + "eh, sorry, maksudnya yang ini". Penutup: mini PC #2 nyala, kata pertamanya *hello from Docker* |
| **08** | Server AI jalan (langkah 5–7) | Ngomong lewat laptop ke otak baru, dijawab suara baru. Cliffhanger: ditanya harga emas → kemungkinan masih nggak tahu (plugin belum ada) |
| **09** | Otak bisa googling (langkah 8, arah 6 Des: Gemini Live) | Payoff duluan (angka server = situs resmi, bertanggal) → janji EP 08 "gue bikinin plugin" → plugin ditolak situs Antam (**Access Denied**) → komentar penonton → panel spek EP 08 dicoret jadi **Gemini Live** → gagal 404 → jawab 2,6 dtk sambil googling → Rp2.540.000 = situs Logam Mulia → "baru di terminal, speakernya belum ikut pinter". Alur final: `content/episodes/ep-09.md` |
| **10** | Dexter pindah otak (langkah 9–10; speaker tersambung ke relay 6 Des malam) | Speaker ditanya harga emas → jawab benar, bertanggal; **before/after pakai klip Jason EP 07** ("cek sendiri di situs Antam") — menutup cerita EP 07; harga beda dari EP 09 jadi bukti info hari ini (hanya kalau harganya memang berubah); nama **Dexter** + suara baru (**Orus**, ganti dari Achird 8 Des) diumumkan, humor "masih nyaut dipanggil Jason" |
| **11** | Sekuel 1 lanjutan (arah 11 Des, brief dikunci 15 Des): **Spotify** jadi cerita utama (opsi A cspot **gugur** 15 Des — Spotify menolak klien tidak resmi; **jalan lewat opsi B**: Soloist resmi di mini PC → relay → speaker, Premium Standard aktif); **wake word "Hi Dexter"** jadi hook; ingatan & volume/lampu lewat suara jadi sisipan | Hook ≤ 5 dtk: "Hi Jason" → diam, "Hi Dexter" → *ting* (nutup humor EP 10). Inti: "Dexter, puterin [lagu]" → muka mikir → lagu keluar dari speaker. Cliffhanger: musiknya cempreng di speaker breadboard → EP 12 ganti komponen. Lagu: yang lagi viral atau *Honeybee*, potongan 2–3 dtk di bawah VO (hak cipta; kalau dibisukan IG, segmen ditimpa musik IG). Kalau Spotify mentok: EP 11 = wake word + ingatan + suara, Spotify digeser. **Kerangka 16 Des:** `content/episodes/ep-11.md` |
| **12** | Sekuel 1 penutup (brief 17 Des malam, versi singkat): **ganti speaker** — 2 driver dari speaker Bluetooth IT Tunebox yang rusak (terpasang 16 Des malam) — + **tuning suara** di dashboard relay (r5, 17 Des). Musik lanjut sendiri & lagu dari HP (r4) cuma opsional | Hook: suara speaker lama (cempreng) → potong ke Tunebox, teks `SUARANYA UDAH OKE BELUM?` → `BELUM.` (jawab penutup EP 11). Inti: lepas speaker lama → pasang driver Tunebox → A/B kalimat & lagu yang sama. Tuning: teredam → jelas (bukan bass: speaker HP penonton hampir tidak membunyikan bass). Penutup jujur: dibanding Nest Mini masih kalah (driver telanjang, kabel breadboard) → EP berikutnya: badan. Target ±35–45 dtk. **Brief + VO kasar + daftar shot:** `content/episodes/ep-12.md` |
| **13 · FASE 3** | ~~Desain 3D badan Dexter (17 Des)~~ → **diubah 21 Des** (bagian 11): masih di **breadboard**, format POV | *"POV: your whole project depends on one jumper wire."* — klip asli EP 12 (bisu → kabel dicolok → nyala → kegoyang, mati lagi → dicolok ulang, lancar). Konsep dikunci 22 Des: `content/episodes/ep-13.md` |
| **14 · FASE 3** | Pindah ke **PCB bolong** (bagian 11) | *"POV: plugging it in after [N] hours of soldering."* — colok daya → layar Dexter nyala |
| **15 · FASE 3** | Masuk **boks Tunebox** (bagian 11) — penutup seri build Dexter | *"POV: you finally put your project in a case..."* → *"...and the WiFi stops working."* (glitch asli) |

Urutan tayang ikut urutan selesai. Brief per EP (daftar shot, hasil rekam, naskah, status): **`content/episodes/ep-07.md`, `ep-08.md`, `ep-09.md`, `ep-10.md`**.
**Status 4 Des:** **EP 07 tayang** (IG + TikTok, posting ulang setelah suara dinaikkan) — `content/Hasil/EP #7 + Claude edit/EP #7 + Claude edit - master HP.mp4` (38,6 dtk, −11,9 LUFS; **master EP berikutnya −12 LUFS**, −14 kerasa pelan di HP), sampul `sampul-v2-otak-sendiri-EP07.jpg` (pilihan Raihan: mini PC bikin penasaran), caption IG & TikTok bahasa awam di `content/episodes/ep-07.md`. EP 08 & 09: daftar shot siap, direkam sambil sesi server langkah 5–8. Pertanyaan emas di EP 07–10 selalu kalimat yang sama: *"Harga emas Antam satu gram hari ini berapa?"* (persis, tanpa "ya" — di EP 08 sempat terucap "…berapa ya"). Hindari pertanyaan "kamu siapa?" di EP 08–09 (nama Dexter baru diumumkan EP 10; persona server menjawab "namaku masih rahasia").
**Status 5 Des:** **EP 08 selesai direkam** (S1–S5 + payoff, `content/Footage/EP #8/`, inventaris & catatan edit di `content/episodes/ep-08.md`) — siap diedit Claude Code. **EP 09: S1 terekam** (`content/Footage/EP #9/`); payoff **menunggu Artharium bisa melapor harga resmi** ke server (Raihan menolak payoff pakai Galeri24, [ADR 0011](../decisions/0011-sumber-harga-emas-hp-lapor.md)).
**Status 5 Des malam:** **EP 08 — VO final direkam, draft edit v1 ditulis Claude Code** ke CapCut (`EP 08 + Claude Edit`, 43,6 dtk, 20 shot, aset Pro 0). Tinggal finishing Raihan → ekspor → master −12 LUFS → sampul & caption. Naskah final & daftar cek: `content/episodes/ep-08.md`.
**Status 6 Des:** **EP 08 tayang** (IG + TikTok) — `content/Hasil/EP 08 + Claude Edit/EP 08 + Claude Edit - master HP.mp4` (43,7 dtk, −12,0 LUFS), sampul v1 `OTAKNYA GEMINI / SERVERNYA DI MEJA GUE` (sama dengan hook), caption IG & TikTok di `ep-08.md`. Alur kerja baru: revisi setelah Raihan mengedit ditambal langsung di draft, tidak dibangun ulang dari plan.
**Status 7 Des:** **EP 09 — VO final direkam, draft edit v1 ditulis** ke CapCut (`EP 09 + Claude Edit`, 49,1 dtk, aset Pro 0; suara jawaban AI asli diputar, beat 404 dibuang, komen penonton jadi bubble parafrase tanpa nama). Tinggal finishing Raihan → ekspor → master −12 LUFS → sampul & caption. Detail: `content/episodes/ep-09.md`.
**Status 7 Des pagi:** **EP 09 siap posting** — `content/Hasil/EP 09 + Claude Edit/EP 09 + Claude Edit - master HP.mp4` (49,2 dtk, −12,0 LUFS), sampul **v2 `GUE COBA SARAN NETIZEN`** (pilihan Raihan; harga di hook video disensor → dibuka di tengah). SFX baru **slap** (joke) masuk kit skill. Caption IG & TikTok final di `ep-09.md` — **tanpa nama akun penonton**, cukup "makasih netizen" (keputusan Raihan 7 Des).
**Status 8 Des:** **EP 09 tayang 7 Des 10.00 WIB** di IG (TikTok belum dicatat); IG 1.630 tayangan per 8 Des 11.32, **follow dari reel 0** (Insight di bagian 2). **Janji EP 09 ke penonton yang harus dibayar EP 10** (VO + caption): (1) otaknya pindah ke speaker — lewat mic & speaker asli, bukan terminal; (2) suara cewek bawaan diganti (sekarang **Orus**, dipilih 8 Des); (3) tes "baca update pagi" — rekam di hari harga Logam Mulia **berubah** dari Rp2.540.000. Brief EP 10 (`content/episodes/ep-10.md`) belum dibuat; footage EP 10 belum ada.
**Status 8 Des sore:** rencana EP 10–12 **sedang didiskusikan ulang** dengan Raihan (belum diputuskan → baris EP 10 di tabel atas belum final; `ep-10.md` belum dibuat). Sisi teknis EP 10 maju (`teknis.md` langkah 10: Orus, persona Dexter gue/lu, tutup mic, bunyi "ting"). Bahan di **`content/Footage/EP #10/`**: 16 sampel suara cowok Gemini Live (`Pengisi Suara Speaker/`) + 3 log relay 8 Des (`Log relay/`, momen asli: *"Waduh, salah nama nih, gue Dexter!"*, pamit dua kali, sesi putus 1007). Belum ada footage — Raihan merekam setelah Dexter hampir jadi; **muka OLED lama wajib direkam sebelum firmware OLED di-flash**. Momen "before" yang sudah lewat diceritakan lewat VO + bukti asli (sampel, log), tidak direkam ulang seolah kejadian pertama.
**Status 8 Des malam:** **muka OLED Dexter jadi** (`teknis.md` langkah 10b: jam besar gulir turun + mata tidur saat diam, mata bulat dengerin, mata melirik + titik saat mikir/googling, mata mantul / senyum saat ngomong). **Footage EP 10 pertama terekam** (Raihan, akan dipindah ke `content/Footage/EP #10/`): 3 shot layar lama (before: diam/dengerin/ngomong) + momen flash & muka baru (after), lalu satu take obrolan mikir → senyum → pamitan **2 angle** (23.xx, ruangan sepi + AC). Muka mikir & senyum sudah sempat muncul saat uji sebelum take (log 22.52) → jangan dibilang "pertama kali" di VO. Momen asli di log 23.07 (`content/Footage/EP #10/Log relay/`): ditanya "masih ingat percakapan terakhir kita?" Dexter **ngarang** ("rencana liburan lu", "film sci-fi") — bahan humor kalau dipakai, sekaligus alasan perbaikan persona. Saat edit: satu angle utama, angle kedua cuma sisipan (jaga beban edit). `ep-10.md` masih belum dibuat; rencana EP 10–12 masih didiskusikan.
**Status 9 Des dini hari:** sisi teknis nambah (`teknis.md` langkah 10c): Dexter **sekarang ingat** obrolan sesi sebelumnya (ringkasan otomatis tiap sesi) — penutup alami buat momen "ngarang ingatan" 23.07, tapi isi ingatannya obrolan pribadi → cek dulu sebelum tampil; **popup volume** baru di tepi kanan OLED (bar tipis naik/turun), touch jadi tombol volume; **volume & lampu lewat suara**. Momen asli di log serial 01.10 (ditempel Raihan di chat, belum disimpan sebagai file): *"naikin volume dong"* → Dexter balik nanya *"Naikin ke berapa nih?"* → "100" → *"Oke, volume 100!"*. Momen gagal yang bisa jadi beat humor (flash pertama): **sekali tap, volume lari sendiri sampai mentok** (touch terbaca kebalik) — buktinya baris `Set output volume to 10 … 100` di log. Rekaman popup volume / volume lewat suara / notif volume lama (before): belum dikonfirmasi. Catatan Claude: EP 10 sekarang memuat muka, nama, suara, ingatan, volume — melanggar "satu perubahan besar per EP" (4.5) kalau semua masuk → kandidat dipecah ke EP 11–12 (belum diputuskan).
**9 Des 01.xx — layar boot ikut diganti** (kode jadi, belum di-flash): saat nyala, mata Dexter **melek pelan-pelan** sambil teks santai ("Bangun dulu..." → "Nyari WiFi..." → "Nyambung server...") lalu masuk muka diam. **Sebelum flash: rekam dulu layar boot lama (before).** Momen bangun ini kandidat shot pembuka / B-roll yang kebaca 1 detik (Dexter "bangun tidur").
**Status 11 Des:** EP 10 siap diedit. Konsep disusun ulang pakai e-book *The Art of Story Telling* (milik Raihan: HEIA, Story Spine 5 kalimat, hook = buka loop, Onion, tempo, etika; storytelling ≠ video panjang). **Lingkup EP 10** = Jason → Dexter (otak pindah ke speaker, suara, muka, nama) + harga emas hari ini, **maks 60 dtk** (dilonggarkan Raihan dari 45). **Arah sekuel tetap:** EP 11 = Spotify + ingatan + ngatur pakai suara (volume/lampu), EP 12 = ganti komponen proper. Payoff: F02 Dexter jawab **Rp2.485.000, 11 Des, menurut logammulia.com** = situs Logam Mulia (F07, diperbarui Jumat 11 Des 06.26) dan beda dari EP 09 (Rp2.540.000). Hook = momen asli B01 3:06 *"Eh sorry nih, gue bukan Jason, nama gue—"* (dipotong, nama dibuka di tengah lewat "Kenalin.."). VO final versi Raihan direkam (`VO EP 10.mp4`). Inventaris & nama file baru: `content/episodes/ep-10-inventaris.md`; konsep, naskah, adegan: `content/episodes/ep-10-naskah.md`. Alur VO yang disepakati: Claude tulis polos dulu, Raihan revisi sesuai gayanya (kata pengisi nih/sih/nah, ejaan lisan).
**Status 12 Des:** **draft v1 EP 10 ditulis** ke CapCut `EP 10 + Claude Edit` (61,4 dtk, 24 shot rata-rata 2,56 dtk, aset Pro 0; backup `content/Footage/EP #10/_backup-draft/EP 10 + Claude Edit_20261212-185442`). Brief + timeline: `content/episodes/ep-10.md`. Paket durasi pilihan Raihan **"Jaga Jason EP 07"** (dibuang: F02 "Hai Jason"+ting, VO 14, suara cewek VO 11, VO 16). Bahan baru: `VO EP10 - final.wav`, 11 `Asli - *.wav` (suara asli disamakan ±−14,5 LUFS), `Animasi - notif HP.mp4` (notif fiktif), `Freeze - B01 nama gue.png`, `Kartu - situs resmi 11 Des.png` (satu angka saja; kartu BRANKAS Rp2.427.120 di F07 tidak boleh masuk). Saran Claude: masih 61 dtk → kandidat potong VO 8–9 (±5 dtk). **Revisi 1 (12 Des malam):** suara jadi file per kalimat dengan sisa (bisa ditarik di timeline, dua track), animasi diganti `Animasi - buka HP scroll.mp4` (buka HP → malah scroll sosmed, sesuai VO). **Potong:** VO 6–9 dibuang (rekap mini PC/403/netizen/laptop) → **51,5 dtk**. **Berikutnya:** finishing Raihan → ekspor → QC → master −12 LUFS → sampul → caption.
**Status 14 Des:** **EP 10 siap posting** — `content/Hasil/EP 10 + Claude Edit/EP 10 + Claude Edit - master HP.mp4` (51,5 dtk, −12,2 LUFS), hook & sampul `ASISTEN RAKITAN GUE / PUNYA NAMA BARU / GUE AJA DIINGETIN.` (sampul varian B, muka senyum; nama Dexter tidak di sampul). Pelajaran EP 10 (VO per kalimat dengan sisa, puncak SFX, variasi angle) masuk skill `vo-dokumenter-capcut`. Caption IG & TikTok di `ep-10.md` (*Caption (final, 14 Des)*). Tinggal posting.
**Status 15 Des:** **EP 10 tayang 14 Des** di IG (TikTok belum dicatat). ±19 jam: 1.940 tayangan, suka/simpan/komentar/bagikan di atas reel biasa, follow 4 (bagian 2). **Berikutnya:** catat ulang Insight EP 10 setelah ≥ 24 jam → brief EP 11 (arah 11 Des: Spotify + ingatan + ngatur pakai suara).
**Status 15 Des sore — brief EP 11 dikunci** (baris EP 11 di tabel 4.1): Raihan setuju lingkup (Spotify utama, wake word hook, ingatan & volume sisipan), Spotify opsi A, cadangan kalau Spotify mentok, lagu viral / *Honeybee*. **Wake word "Hi Dexter" jalan** (`teknis.md` build keenam, ±2 m). **Shot hook terekam** dengan sudut & jarak sama: *before* (flash balik ke backup penuh: "Hi Jason" nyaut, "Hi Dexter" diam, opsional "puterin lagu di Spotify" → belum bisa) dan *after* ("Hi Jason" diam, "Hi Dexter" *ting*, opsional "Hai Dex" ikut nyaut / panggilan dari ±2 m). Klip masih di HP → pindah ke `content/Footage/EP #11/` (folder belum ada). **Privasi:** di uji 15 Des Dexter menyebut lokasi tempat tinggal dari ingatannya — kalimat semacam itu jangan masuk video. **Berikutnya:** riset Spotify opsi A (sesi baru), Insight EP 10 ≥ 24 jam.
**Status 15 Des malam — tes Spotify (tidak direkam):** opsi A (cspot) gugur — librespot di mini PC ditolak Spotify (`error audio key`, lagu loncat sendiri); opsi B (Soloist resmi di mini PC → relay → speaker) lolos tes, lanjut dikerjakan. Bahan yang ada: log librespot (lagu loncat + `error audio key`; **blur username akun** di baris `Authenticated as`) dan `soloist.wav` 30 dtk (lagu berhak cipta, jangan diunggah utuh). Calon beat EP 11: *ditolak Spotify → pindah ke jalur resmi*. Isi EP 11 final menunggu Raihan.
**Status 15 Des 22.24 — musik keluar dari Dexter (belum direkam):** "Hi Dexter, puterin lagu honeybee" → Dexter "Sip, putar honeybee…" → lagu keluar dari speaker; "Hi Dexter" di atas musik → berhenti. Volume musik masih kalah dari suara Dexter (dibenahi sesi berikut). Layar musik OLED (judul, penyanyi, garis waktu + bulatan, ⏮ ⏸ ⏭, posisi/durasi) dikerjakan sesi berikut.
**Status 16 Des dini hari:** Insight EP 10 ±32 jam dicatat (bagian 2): 2.851 tayangan, follow 10.
**Status 16 Des dini hari — shot Spotify EP 11 lengkap (sesi teknis):**
- Musik **dikeraskan**, sekarang setara suara Dexter. Harganya: di musik keras Dexter agak budeg.
- **Layar musik OLED** jadi: judul (bergulir), penyanyi, garis waktu + bulatan, ⏮ ⏸ ⏭, posisi/durasi. Tahan BOOT = balik ke muka senyum.
- Shot 1–5 terekam: 1 = 3 lagu × 2 angle sebelum flash; 2 = rekam layar HP; 3–5 di footage 16 Des. Dibedah sesi Claude Code.
- `soloist.wav` di `content/Footage/EP #11/`. Log librespot **tidak tersimpan** (dulu cuma keluaran container, sudah dibuang).
- Kerangka EP 11 (Story Spine, adegan, VO dasar, 5 keputusan Raihan): `content/episodes/ep-11.md`.
**Status 16 Des 01.33 — riset "udah ada belum speaker AI + Spotify":** sudah ada (speaker komersial seperti Echo/Nest; DIY terdekat Home Assistant Voice PE (ESP32-S3) + Music Assistant; penerima Spotify Connect ESP32 tanpa AI: squeezelite-esp32/cspot, StreamCore32; fork xiaozhi pemutar musik tapi bukan Spotify) → **jangan klaim "pertama"** di EP 11. Klaim aman: speaker rakitan sendiri yang muncul di Spotify kayak speaker beneran. **Catatan risiko:** kontrol Spotify lewat suara dilarang Developer Policy Spotify III.3 → `putar_lagu` masuk kategori ini (rincian `teknis.md`, bawah ToS). Raihan yang memutuskan apakah adegan perintah suara tetap tayang.
**Status 16 Des malam — EP 11 siap posting:** `content/Hasil/EP 11 + Claude Edit/EP 11 + Claude Edit - master HP.mp4` (64,6 dtk, −12,0 LUFS). Pembuka = lagu langsung kedengeran; hook & sampul `SPEAKER RAKITAN GUE / BISA MUTERIN MUSIK`; penutup nanya "suaranya udah oke belum?" → EP 12 ganti speaker. "Hi Jason" dan "masih cempreng" tidak dipakai. Lebih panjang dari target (≤ 60) karena dua lagu dibiarkan kedengeran sendirian ±2–3 dtk (keputusan Raihan; risiko dibisukan IG lebih besar). Adegan perintah suara tetap masuk video. Caption IG & TikTok: `ep-11.md`. Aturan baru di skill `vo-dokumenter-capcut`: tiap caption punya satu kata kunci kuning; keyframe CapCut dihitung dari waktu file sumber (zoom buatan skrip sampai EP 10 ternyata diam).
**Status 17 Des:** **EP 11 tayang** (dilaporkan 00.52; TikTok belum dicatat). **Berikutnya:** Insight EP 11 ≥ 24 jam (mulai 18 Des dini hari), lalu brief EP 12 (ganti speaker).
**Status 17 Des malam — brief EP 12 disetujui Raihan ("oke gas"):** versi singkat, karena Raihan ingin cepat lanjut ke EP 13 (kepikiran merakit Dexter langsung ke boks speaker Tunebox). Brief, VO kasar, daftar shot: `content/episodes/ep-12.md`. **Shot belum direkam.** Rekaman before/after fitur musik r4 dilewati (keputusan Raihan). Driver Tunebox sudah terpasang sejak 16 Des malam → shot "lepas & pasang" = pemasangan ulang yang beneran, tapi VO jangan menyiratkan "pertama kali denger". Keluhan "mati di volume penuh" belum dibetulin → tidak jadi konflik utama, cukup masuk penutup jujur. Insight EP 11 ≥ 24 jam (mulai 18 Des dini hari) bisa mengubah hook.
**Status 18 Des siang — EP 12 tayang** (IG + TikTok), 53,4 dtk, master −12,2 LUFS, sampul `SPEAKER RAKITAN GUE / VS NEST MINI`. Shot direkam 17 Des malam, driver dipindah ke dalam boks Tunebox 18 Des 00.32. Hook = A/B lagu (speaker lama dari klip EP 11 → speaker baru, 2 + 2 dtk), lalu cerita speaker Bluetooth rusak, tuning slider EQ, adu Nest Mini (Dexter kalah, jujur), momen suara hilang (B01) sebagai bukti, penutup "boksnya udah ada, sistemnya masih di breadboard" → EP 13. Inventaris, analisis suara, naskah, hasil, caption: `content/episodes/ep-12*.md`. Pelajaran: (1) A/B suara harus disamakan per pita, bukan cuma loudness keseluruhan (speaker baru ±2 dB lebih pelan di atas 400 Hz → kerasa "lebih kecil" di HP); (2) momen gagal yang jujur (suara hilang) sempat mau dibuang karena kepanjangan, lalu dibalikin: itu yang bikin "masih kalah" dan cliffhanger masuk akal. **Insight EP 11 & 12 belum dicatat.**
**Status 21 Des:** Dexter dipindah dari breadboard ke **PCB bolong** dan dirakit di **boks Tunebox** — **tanpa shot apa pun**. Arah Fase 3 diubah (bagian 11): EP 13–15 = format POV, seri build Dexter selesai di EP 15, bongkar-pasang ulang direkam dalam satu hari. Masalah baru: suara Dexter **dan** musik kadang hilang bareng, musik mandek lalu ngebut (dugaan WiFi/antena, `teknis.md` bagian 3 *Fase 3*) → jadi punchline EP 15, direkam sebelum dibetulkan.
**Status 22 Des:** konsep EP 13 dikunci (22 dtk, lagu asli, satu klip B01), brief ditulis, draft CapCut selesai, ekspor lolos cek (−11,7 LUFS), sampul & caption siap. Tayang sebagai Trial Reel IG 22 Des (11.7).
**Daftar shot Spotify EP 11** (maks 5; 1080p 30 fps, cutting mat, AC mati kalau suara speaker ikut dipakai). **Semua terekam 16 Des dini hari.**
1. **Before — rekam SEBELUM flash layar musik:** close-up OLED saat musik jalan (muka senyum lama), 10 dtk.
2. **Dexter muncul di Spotify:** rekam layar HP — lembar Connect → "Dexter" muncul & dipilih, 5–8 dtk (bukti jalur resmi, kayak speaker beneran). Boleh kapan saja.
3. **Payoff — setelah volume & layar musik beres:** tripod depan, speaker + OLED: "Hi Dexter" → *ting* → "puterin lagu honeybee" → muka mikir → Dexter jawab → lagu keluar + layar musik, 20–30 dtk.
4. **Nyela — lanjutan take 3:** lagu jalan → "Hi Dexter" → musik berhenti → "lanjutin lagunya" / "lagu berikutnya", 15–20 dtk.
5. **After — close-up layar musik baru** (judul bergeser, bulatan jalan), 10 dtk.
Sudah ada, tidak perlu direkam: `soloist.wav` (di `content/Footage/EP #11/`). Log librespot ternyata **tidak tersimpan** (cek 16 Des). Kalau ada screenshot di HP/laptop, pakai (blur username); kalau tidak, lihat keputusan 5 di `ep-11.md`. Tes librespot **jangan direkam ulang** seolah kejadian pertama — ceritakan lewat VO + log. Lagu di video maks 2–3 dtk di bawah VO (hak cipta). Saat take jangan ngobrol hal pribadi (ingatan Dexter bisa menyebut lokasi).

**Daftar shot EP 12** (brief 17 Des malam; 1080p 30 fps, cutting mat, AC mati, **volume speaker dikunci ±70**, jangan volume penuh). Rincian & VO kasar: `content/episodes/ep-12.md`.
1. **Before — speaker lama:** pasang balik speaker lama. Tripod depan; Dexter disuruh ngomong kalimat tes ("Hi Dexter, coba bilang: tes satu dua tiga, ini suara gue") + lagu ±3 dtk. 10–15 dtk.
2. **Lepas & pasang (tangan):** cabut speaker lama, pasang 2 driver Tunebox; plus 1 shot speaker Tunebox yang rusak. Beberapa klip pendek, 15–30 dtk.
3. **After — speaker Tunebox:** sudut, jarak HP, volume, kalimat, dan bagian lagu **sama persis** dengan shot 1. 10–15 dtk.
4. **Tuning:** satu take lebar, layar laptop (tab Suara) + Dexter dalam satu frame, lagu jalan: setelan jelek ("teredam": Presence −12, Treble −12, Mid −6; atau "telepon": low cut 300 Hz, Bass −12, Treble −12) → klik **Kembalikan** ke setelan dasar. Opsional rekam layar laptop untuk sisipan. 20–30 dtk.
5. **Pembanding Nest Mini (penutup):** Nest Mini & Dexter berdampingan, lagu/kalimat sama, volume setara. ±10 dtk.
Opsional (kalau masih muat): nanya di tengah lagu → lanjut sendiri (±15 dtk); putar dari HP → keluar di Dexter (±10 dtk). Suara Dexter jadi bahan A/B utama (aman hak cipta); lagu maks 2–3 dtk sendirian.

### 4.2 Patokan info terkini: harga emas
**Harga emas Antam 1 gram**, dicocokkan dengan situs resmi Logam Mulia pada hari yang sama. Berubah tiap hari → bukti jujur bahwa Dexter tahu info terkini. Berita menyusul setelah harga emas jalan.

### 4.3 Rekaman "before" (pembuka EP 07, pembanding EP 10)
**Sudah direkam 3 Des 19:10** di server resmi xiaozhi.me + log serial `content/Footage/EP #7/log.xiaozhi.20261203191037.txt`. Enam kalimat **tetap** — diulang persis di langkah 10 server dan EP 08–10:
1. "Hi, Jason" → *"Harga emas Antam satu gram hari ini berapa?"* — **tidak bisa**, malah menyuruh cek situs Antam/aplikasi Pegadaian
2. *"Berita hari ini apa?"* — tidak bisa, "nggak ada tool untuk itu"
3. *"Tiga belas kali tujuh berapa?"* — 91 ✔
4. *"Jelasin singkat, ESP32 itu apa?"* — didengar "KSP32", dibetulkan sendiri
5. *"Gue lagi mager nih, kasih semangat dong."* — dijawab, tahu proyek speaker Raihan
6. *"Udah, tutup mic."* — **sesi tertutup** (beda dari uji 18 Nov)

Baseline: salah dengar kata di 4/6 kalimat, tapi maksud tertangkap 6/6; `>>`→`<<` median ±0,65 dtk. Detail per kalimat: `content/episodes/ep-07.md`.
Layar harga Logam Mulia **tidak** dipakai di EP 07 (keputusan Raihan 3 Des: angka ditunjukkan saat Dexter sudah bisa menjawab, EP 09/10 — direkam di hari EP itu).

Rekaman lama di `content/Footage/EP #6` (`01 Jason Ngomong`, `Jason Sapa Raihan`, `Tanya Cuaca Jakarta`, `Tanya 13 x 17 ke Jason`) dipakai sebagai B-roll "Jason era lama", bukan pembanding.

### 4.4 Bahan EP 07 yang sudah ada (sesi setup server 2 Des)
- Mini PC #1 tumbang: install Ubuntu sukses → mati tiba-tiba, tidak POST, kernel panic dua kali dengan pesan berbeda → bongkar, cek RAM/CMOS/kapasitor → pindah ke mini PC cadangan. Kegagalan nyata, cocok untuk build-in-public.
- Foto (dari HP/screenshot): About Windows mini PC #1, layar kernel panic (2 versi), label adaptor, System Details Ubuntu mini PC #2, Network + hotspot aktif, `netsh` band 2.4 GHz, output `Hello from Docker!`.
- Momen kecil: pertama masuk lewat SSH, "Hello from Docker!", salah ketik perintah (`install` ketinggalan, `;` hilang) — relatable.
- Bisa jadi bahan post pengisi juga (mis. klip mini PC + kernel panic + audio trending; 15 dtk diam di akhir `Shot Mini PC.mp4` memang disiapkan untuk ini).
- Footage EP 07 + inventaris per detik: `content/Footage/EP #7/` dan `content/episodes/ep-07.md`.

### 4.5 Keputusan & bahan EP 08–09 (sesi 4–5 Des)
- **EP 08 dibuka pakai payoff** (usul Raihan, data EP 07: separuh penonton pergi di 5 detik pertama), dengan 3 syarat yang disetujui: (1) yang bikin spesial harus kebaca dari frame + teks (mini PC kelihatan, teks layar), bukan dari suaranya; (2) jujur soal "pertama kali" — karena take terakhir yang dipakai, **teks "pertama kali" dibuang**, ganti mis. *"Otak yang gue rakit sendiri. Dan dia jawab."*; (3) jeda nunggu jawaban (10–12 dtk nyata) dipotong, VO jangan klaim cepat.
- Beat humor yang muncul sendiri: **"server misbehaving" ternyata kabel LAN belum dicolok**; log server **berbahasa Mandarin** ("ngomongnya Indonesia, ngedumelnya Mandarin"); telinga server mendengar "Halo, kamu" sebagai **"Halo, komentar."**; avatar halaman tes = **cewek anime di kamar pink** (dipotong/crop, bukan jadi beat — nabrak karakter Dexter).
- Perbandingan embedded kandidat EP 08: `docker logs -f` = serial monitor; port mapping = GPIO matrix; volume = partisi NVS. EP 09: 403 = register write-protected; situs yang diisi JavaScript = baca ADC sebelum konversi selesai.
- EP 09: *"Situs Antam cuma mau sama HP. Jadi HP gue jadi kurirnya server."* — crossover dengan Artharium (proyek Brankas Mini LM) muncul alami di sini.
- **Alur EP 07 → 08 → 09, satu pesan per EP** (5 Des malam, Raihan): EP 08 = bukti calon otak sendiri bisa ngobrol → **spek otaknya** (telinga Groq & suara Edge TTS = layanan online, otak Gemini Flash-Lite gratis 500 chat/hari, semua diatur dari server sendiri) → tanya emas, **masih kudet** karena model mentah lewat API tidak bisa searching seperti Gemini di HP → harus bikin plugin (EP 09) → "Follow, biar dia makin pinter". Naskah VO ditulis & direkam Raihan sendiri. Jujur apa adanya; jokes dihindari, kecuali kabel LAN lupa dicolok. Beat log Mandarin, "Halo, komentar", dan perbandingan embedded **tidak dipakai** di EP 08.
- **EP 09 berubah arah (6 Des):** komentar penonton EP 08 (Silent Project: Gemini + Google Search / Live langsung; itsobliv.ian: SearXNG lokal) jadi benang merah — *penonton kasih saran → gue tes → gagal 404 → berhasil, jawab 2,6 dtk, angka = situs resmi*. ~~Kredit penonton di video/caption (minta izin dulu)~~ — diubah 7 Des: **tanpa nama akun**, cukup "makasih netizen". Jujur: harga 6 Des tidak berubah dari 5 Des (Rp0), jadi belum bukti baca update pagi. Footage & privasi: `content/episodes/ep-09.md`.
- **Alur EP 08 → 09 → 10 (6 Des malam, disetujui Raihan):** satu benang ke belakang per EP — EP 09 nyambung ke **janji plugin EP 08** (disebut + alasannya di ≤ 10 dtk pertama, panel spek EP 08 dipakai ulang lalu dicoret jadi Gemini Live), EP 10 nyambung ke **Jason EP 07** (before/after). Aturan perubahan: sebut yang lama → alasan satu kalimat → tunjukkan yang baru; satu perubahan besar per EP; rincian teknis di caption. Angka harga selalu bertanggal; Rp2.579.000 (Galeri24) tidak boleh muncul di EP 09. Suara jawaban tes siang (cewek) ~~tidak diputar di EP 09~~ — **diubah Raihan 7 Des: jawaban emas asli diputar** (dipotong). Cerita "43 dtk jadi 2 dtk" bukan untuk EP 10 (terlalu padat) → post sendiri.
- Logo layanan (Groq, Edge TTS, Gemini) = **screenshot Raihan sendiri** (keputusan Raihan, konten non-komersial); logo Google/Microsoft/Groq resmi butuh izin.

---

## 5. Standar teknis (masih berlaku dari audit 22 Nov)

Hasil ukur ffmpeg terhadap EP 01–05 vs akun referensi:
- **Nol kotak hitam / letterbox** — satu-satunya aturan tanpa pengecualian (EP 01–03 membuang 65% layar → views setengahnya).
- Ekspor **1080×1920, 30 fps**. Cek resolusi (EP 02 pernah keluar 478×850).
- Durasi EP progress **30–45 dtk** (EP 06 ±60 dtk).
- Audio **±−12 LUFS, true peak −1 dBTP** (yang tayang sejak EP 07: −11,9 s.d. −12,2; target audit 22 Nov dulu −14). Perintahnya `master_loudness.py --I -12 --TP -1.0`, bawaan skrip masih −14. Loudness range ≤ 7 LU, kecuali ada bagian yang sengaja sepi.
- Ritme potong "secepat narasi melepas informasi" — ±≤ 2 dtk/shot untuk episode footage.
- Sampul **full-bleed**, objek/hasil jadi fokus, teks 2 baris tebal kontras tinggi (format EP 04/05 terbukti).
- **Tanpa watermark** `@raihan.alfarij` (keputusan setelah EP 06, dikonfirmasi 3 Des); teks hook di sepertiga atas, hindari 20% bawah.
- Uji keterbacaan: **bisa nggak orang yang nggak tahu ESP32 paham payoff-nya dalam 1 detik?**
- AC **mati** saat rekam suara (noise floor EP 02–03 −37 dB karena dengung AC).

**Spek rekam VO:** ruang kecil berkain, AC mati, HP 15–20 cm dari mulut sedikit menyamping, rekam per kalimat jeda 2 dtk, naskah ditulis dengan bahasa lisan gue/lu.

**Alat:** HP 1 dipegang (close-up, portrait 1080p30), HP 2 tripod (jaring pengaman / time-lapse / klip aesthetic), laptop rekam layar (OBS / Win+Alt+R, zoom 125–150%), edit **CapCut free** (Windows, **tetap 9.9.0**, jangan update).

**Privasi sebelum posting:** jangan tampilkan password WiFi, API key, token, isi `.config.yaml`, email pribadi, **alamat IP publik** (IPv6 rumah sempat kerekam di error `docker compose` — EP 08 wajib blur). Alamat lokal (`10.42.0.1`, `192.168.x.x`, `172.x`) aman.

---

## 6. Pelajaran dari akun referensi

- **@sebsdesktop** (proyek "Monty", AI desk buddy ESP32 — paling mirip): perangkat diperlakukan sebagai **karakter** ("dia") → terapkan ke Dexter; dua outlier 25–28 rb views justru **tidak teknis** (foto produk jadi, penghitung follower fisik) — payoff kebaca dalam 1 detik; identitas visual seragam (Raihan punya **cutting mat hijau** sebagai tanda tangan visual); "Day N of building" konsisten.
- **@TINAHELLOWORLD:** 77 dtk tetap kuat karena 41 cut; caption satu kata per shot.
- **@YASTRA.BUILDS:** hook kutipan keraguan diri, angle tampak atas meja.
- **@ELONIC.ENGINEERING:** narasi parodi dokumenter alam bikin kerja biasa jadi lucu (cocok dengan gaya humor).
- **@ubaymughni** (referensi awal): 50 dtk, 1,5 dtk/shot, hook "Day N".
- **@ikbalwiguna** (humanoid #MembangunLazarus yang juga bisa ngobrol, 593 follower per 8 Des — posisi paling mirip Raihan; dianalisis 8 Des): reel seri-nya 2,1–2,2 rb views (setara EP 07–09). Outlier **135 rb** = reel meme 18 dtk tanpa VO (`content/Footage/Referensi/Konten Ikbal.mp4`): 4,8 dtk dia nyolder serius + teks kuning *"TOP 5 PROJECT ELEKTRONIKA YANG BISA KAMU BUAT SENDIRI DIRUMAH"*, musik naik → drop pas *5. LED Blink*, lalu tiap ±1,85 dtk pas ketukan: Tesla Flying Car → NASA Voyager → Iron Dome → B-2 Spirit, outro logo IG 4 dtk; gambar stok, kemungkinan template. Dugaan kenapa jalan: janji umum untuk pemula (bukan niche), #5 masuk akal lalu dibelokkan jadi absurd = alasan komen & kirim ke teman, hitung mundur bikin nunggu #1, pendek → ditonton ulang. Pembanding dari akun yang sama: reel *"TOP 5 rekomendasi hadiah untuk anak teknik"* dengan header sama cuma **713** → yang kerja leluconnya, bukan label "Top 5". **Views viral ≠ follow:** 593 follower total → konversi paling banter 0,44% (EP 07 Raihan 0,83%). Kalau format meme dipakai di jalur pengisi, **Dexter harus jadi punchline/#1**, bukan barang orang lain. Catatan: dia juga pakai cutting mat hijau.

---

## 7. Cara edit EP 06 lewat draft CapCut (sudah terbukti)

- Mulai 3 Des pakai **CapCut free**: Auto caption & Enhance voice diganti (lihat 3.8).
- Claude Code menulis `draft_content.json` (JSON biasa, tidak dienkripsi) di
  `C:\Users\User\AppData\Local\CapCut\User Data\Projects\com.lveditor.draft\<nama project>`. **Tanpa computer use, tanpa membuka CapCut.** CapCut harus tertutup; folder draft di-backup dulu.
- Jebakan: canvas default **landscape** → ubah ke 1080×1920.
- Jebakan besar: video HP tersimpan 1920×1080 **dengan metadata rotasi 90°** → tampil portrait. Cek `rotation` di `ffprobe -show_streams`, jangan percaya width/height mentah. Pasang apa adanya, jangan di-crop.
- Teks pakai elemen teks native CapCut (supaya masih bisa diedit sendiri).
- VO EP 06: highpass 80 Hz, `afftdn nr=18`, jeda diseragamkan, `loudnorm I=-14 TP=-1.0 LRA=7` → 60,1 dtk.
- Beat sheet = peta segmen VO dengan timestamp; satu segmen minimal satu shot.

---

## 8. Riwayat format (supaya tidak mengulang)

| Tanggal | Format | Kenapa berubah |
|---|---|---|
| 17 Nov | Daily build vlog, tampil muka ala Deon di *Chappie*, "Vlog #N", 1/hari | — |
| 22 Nov | **VO dokumenter** tanpa muka (ADR 0006), siklus blok Build→Produksi→Tayang, `EP NN · HARI N`, 3–6 episode/fase | Audit: kotak hitam, ritme lambat, noise AC; VO menyelesaikan masalah audio & gugup |
| 1 Des | Milestone-only (ADR 0008) | Beban editing tidak realistis (±30 video × 3–5 jam); aesthetic tanpa edit malah lebih banyak views |
| 3 Des | **1 progress 1 EP**, `EP NN · FASE N` (bagian 3, ADR 0009) | Raihan mau konten jadi alat konsistensi; progress server layak jadi konten asal ada payoff. Editing dibantu Claude Code + daftar shot sebelum rekam |
| 21 Des | **POV tanpa VO & tanpa muka, teks bahasa Inggris, 9–12 dtk, tiap video berdiri sendiri** — khusus EP 13–15 sebagai tes (bagian 11) | Riset konten sejenis: momen apes kecil yang relate > penjelasan teknis; momen penting EP 10 cuma dilihat ±¼ penonton; beban edit turun (tanpa naskah & VO); jangkau penonton luar |

Premis lama yang **sudah mati**: "wake word Hi Jason akan hilang saat build sendiri → momen umumkan nama". Faktanya wake word tetap ada (terbukti 1 Des).

Premis yang **gugur 3 Des**: "server sendiri memperbaiki salah tangkap" (payoff before/after salah tangkap). Server resmi sudah cukup akurat; alasan server sendiri = kemandirian & info terkini.

---

## 9. Lokasi file di repo

- Repo `D:\VScode\Speaker-AI-Esp32`, GitHub `RaihanAlfarij/speaker-ai-esp32`.
- `content/plan.md` — rencana konten ringkas versi 3 Des (rujukan utamanya dokumen ini).
- `content/kit-audio/` — kit audio tetap (dicari Raihan, belum ada).
- `.claude/skills/vo-dokumenter-capcut/` — skill edit lewat draft CapCut (gaya EP 6). Style pack bebas Pro: `assets/style-free.json` (dari `scripts/make_style_free.py`).
- `content/episodes/` — brief per EP (daftar shot, hasil rekam, naskah, serah terima edit): `ep-07.md` s.d. `ep-13.md` (EP 10–12 punya `-inventaris`, EP 10 & 12 punya `-naskah`, EP 12 punya `-analisis-suara`). EP 13–15 storytelling: `ep-13-15-storytelling.md` (rencana, hasil, performa) + VO final di `ep-13/14/15-story-naskah.md`. EP 16: `ep-16.md` (brief + hasil). EP 17: `ep-17.md` (brief + hasil).
- `content/Analisis konten/` — screenshot Insight EP 10 (IG & TikTok, 23 Des). **Belum di-ignore git**: jangan ikut di-commit, repo ini publik.
- `content/Hasil/IG RAIHAN/` — screenshot profil IG (Nov–Des) dan Insight EP 13–15 per 29 Des (di-ignore git).
- `docs/decisions/0005`, `0006`, `0008`, `0009` — riwayat keputusan format konten (**0009 = 1 progress 1 EP, yang berlaku**).
- `content/arsip/` — **jangan dipakai sebagai acuan**: rencana v2 (VO per fase, blok A/B/C), capture brief fase 2 (EP 07–12), brief EP 06, template carousel/episode/capture brief, naskah Vlog #1–#4.
- Media (di-ignore git, tidak ikut ke GitHub): `content/Footage/` (±36 GB: `EP #6` s.d. `EP #15`, `Referensi`, `Vlog #4` 16 GB rekaman mentah, `Vlog #5`; `EP #10` juga berisi sampel suara & log relay), `content/Hasil/` (±1,9 GB: video final EP 01–15, sampul, caption, screenshot Insight), `content/_analisis-claude/` (±480 MB, contact sheet & pratinjau analisis Claude, boleh dihapus). **Footage & Hasil tidak punya cadangan di GitHub.**
- ⚠️ **Jangan pindahkan atau ganti nama folder `content/Footage/EP #6` s.d. `EP #16`** — draft CapCut menyimpan path absolut ke situ, dan satu draft bisa mengambil dari banyak folder (EP 15 dari 7 folder; EP 09 juga dari `content/Hasil/EP 08 + Claude Edit`). `Vlog #4` cuma dipakai project lama `1120` (dicek 27 Des).
- `.gitignore` sudah menangkap media (`*.mp4`, `*.wav`, `*.zip`, `content/Footage/`, `content/Hasil/`, dll.) dan rahasia (`**/.config.yaml`, `.env`).

## 10. Yang masih terbuka

1. ~~Posting EP 07~~ — tayang 4 Des. Untuk EP 08: poles **5 detik pertama**; resep suara Raihan **VO +5 dB, BGM +2 s.d. +4 dB, SFX ikut BGM** (dari mix EP 07 lama), lalu wajib `master_loudness.py` (ekspor pasti lewat 0 dB). Target master: EP 07 tayang −11,9 LUFS; default `master_loudness.py`/`SKILL.md` masih −14 — ubah kalau Raihan setuju. Draft EP 08 sudah pakai resep ini (VO +5 dB, BGM 0,283, SFX +3 dB); master tetap jalankan dengan target −12.
2. ~~Rekam EP 08 & 09 sambil sesi server~~ · ~~Edit & posting EP 08~~ (6 Des) · ~~EP 09~~ — tayang 7 Des 10.00 ( arah Gemini Live; payoff lewat Artharium tidak dipakai). Insight IG EP 07–09 dicatat 8 Des (bagian 2: follow per post 26 → 4 → 0, usulan untuk EP 10). **Berikutnya:** brief + rekam EP 10. → 11 Des: footage + VO EP 10 lengkap; tinggal analisis VO, brief `ep-10.md`, edit. → ~~EP 10~~ tayang 14 Des; Insight ±19 jam dicatat 15 Des (bagian 2). **Berikutnya:** Insight EP 10 ≥ 24 jam, lalu brief EP 11. → 15 Des sore: brief EP 11 dikunci + shot hook wake word terekam; berikutnya riset Spotify. → 16 Des: semua shot Spotify terekam, kerangka `ep-11.md`. → 16 Des malam: EP 11 diedit, diekspor, dimaster. → ~~posting EP 11~~ tayang 17 Des. → ~~EP 12~~ (ganti speaker) tayang 18 Des. **Berikutnya:** catat Insight EP 11 & EP 12 ≥ 24 jam, lalu brief EP 13 (sistem keluar dari breadboard).
3. ~~Perbarui `SKILL.md`~~ — selesai 4 Des (`style-free.json`, `caption_free`, whisper, catatan CapCut 9.9).
4. Kit audio — Raihan cari, taruh di `content/kit-audio/` (EP 07 masih pakai SFX library EP 6 yang gratis).
5. ~~Kalau finishing EP 07 > 45 mnt → pipeline render~~ — tidak perlu: finishing EP 07 ±30 mnt, EP 08 tetap CapCut free.
6. ~~Latar panel `alert_panel` tidak tampil~~ — diperbaiki 4 Des di `make_style_free.py` (bit 16 `check_flag` + setelan Raihan: hitam, alpha 0,725). EP 08 tidak perlu pasang manual.
7. Matikan auto-update CapCut (sudah lompat ke 9.9.0): ternyata `joinBeta=true` (ikut program beta). Di CapCut → Settings: matikan **"Beta test version"** dan **"Automatic updates"**. Tetap di 9.9.0.4252 (terbukti jalan), jangan turun ke 9.8.
8. **EP 13–15 (bagian 11):** ~~angka jam nyolder asli~~ (5 jam, EP 13) · ~~rekam glitch WiFi sebelum dibetulkan~~ (tidak terekam, EP 15 pakai cerita sekrup) · ~~EP 14~~ (tayang 26 Des ±19.00) → ~~Insight 24 jam~~ (dicatat 28 Des, ±41,5 jam) → ~~cek 72 jam~~ (dicatat 29 Des, ±75 jam) · ~~posting EP 15~~ (tayang 28 Des ±16.00) → ~~Insight 24 jam~~ (dicatat 29 Des, ±30 jam) → TikTok EP 15 belum dicatat · cek komentar EP 13 & crosspost Facebook EP 14–15 (bagian 2) · catat Insight EP 11–12 · EP 13: Trial Reel tayang 22 Des → Insight 23 Des belum lolos patokan (11.7) → cek terakhir 25 Des (72 jam). · ~~**23 Des malam:** rekam footage + VO EP 13–15 versi storytelling (11.0)~~ · **EP 13 storytelling tayang 24 Des ±17.00**; Insight ±9 jam dicatat (bagian 2) → catat ulang 25 Des ±17.00 · ~~Trial Reel POV: cek 72 jam~~ (±1,8 rb, tidak jauh beda dari 23 Des → belum dibagikan) · jadwal EP 14–15 & 3 POV: 11.0.
9. **EP 16:** ~~posting~~ (tayang 30 Des ±17.00) → Insight ≥ 24 jam (mulai 31 Des ±17.00) → bandingkan skip dengan EP 14 (17,1%) dan EP 15 (26,8%).
10. **EP 17:** posting (master, sampul A, dan caption siap per 31 Des) → catat tanggal tayang di bagian 2 → Insight ≥ 24 jam → bandingkan skip dengan EP 14–16, dan penonton di detik akhir dengan EP 13–15 (penutup tanpa follow).

---

## 11. Fase 3 — EP 13–15 (storytelling utama, POV kedua)

### 11.0 Perubahan 23 Des (mengalahkan 11.1–11.6 kalau bertentangan)
- **Dua format (keputusan Raihan):** storytelling (VO dokumenter gaya EP 10–12) = **utama**, POV = **kedua**. EP 13, 14, 15 dibuat versi storytelling; footage + VO direkam 23 Des malam. Naskah & daftar shot: `content/episodes/ep-13-15-storytelling.md` (ketiganya sudah tayang).
- ~~**EP 14 diposting sebagai Trial dulu**, ditinjau setelah 24 jam.~~ → **25 Des: EP 14 & 15 diposting biasa**, seperti EP 13 (keputusan Raihan).
- **Jadwal liburan (rencana 25 Des, jeda 3 hari per konten):** ~~Min 27 Des EP 14~~ (tayang duluan, 26 Des ±19.00) · ~~Rab 30 Des EP 15~~ (tayang duluan, 28 Des ±16.00) · Sab 2 Jan POV 1 kabel jumper · Sel 5 Jan POV 2 nyolok setelah nyolder · Jum 8 Jan POV 3 masuk boks.
  - **POV 1 tidak dihapus & tidak diupload ulang:** dibiarkan jadi Trial, lalu *Share to everyone* pada tanggalnya (bisa kapan saja, dan Trial yang isinya pernah dibagikan bisa dibatasi jangkauannya; `help.instagram.com/1013292530224018`, dibaca 25 Des).
  - **Usulan Claude:** POV 2 dibuat dulu dengan kejadian di detik pertama; kalau hasilnya sama dengan POV 1, POV 3 tidak usah. Klip musik mandek untuk POV 3 tidak ketemu di `content/Footage/EP #15/` → ganti kejadian asli lain (sekrup tutup belum kepasang).
- **Setelah EP 15 tayang: 3 POV** sebagai stok: kabel jumper (sudah jadi, `ep-13.md`), nyolok setelah nyolder, masuk boks lalu WiFi mandek. Dua yang belum jadi diambil di sesi rekam yang sama. POV tanpa nomor EP → hapus `EP 13 · Phase 3` dari caption POV pertama waktu dibagikan ke semua.
- Alasan: EP 07–10 ditonton rata-rata 17–20 dtk, POV EP 13 7 dtk; simpan & komentar storytelling juga lebih tinggi. POV unggul di beban edit, dan bagikannya setara EP 10 (0,4%).

### 11.1 Keputusan
- **Seri build Dexter selesai di EP 15** (Dexter punya rumah baru). Fase 3 = **breadboard → PCB bolong → boks Tunebox**. Desain 3D & PCB cetak (rencana 17 Des) tidak masuk seri ini.
- **EP 13–15 = tes satu format: POV** — tanpa VO, tanpa muka, teks layar **bahasa Inggris** (supaya bisa dinikmati penonton luar), 9–12 dtk. Menggantikan aturan 3.1 (durasi 30–45 dtk) dan alur VO 3.6 **khusus tiga EP ini**.
- **Alur build tetap nyambung** (EP 13 breadboard → EP 14 PCB → EP 15 boks), tapi **lelucon tiap EP selesai di video itu sendiri** — tanpa cliffhanger.
- Dexter muncul sebagai benda (muka OLED di akhir), bukan pusat cerita.
- Sesudah EP 15: konten berikutnya kemungkinan **IoT** (alat kecil, 1 proyek jadi dalam 1 konten, Dexter yang ngontrol). Formatnya dipilih **setelah** data EP 13–15 masuk, supaya format & topik tidak berubah barengan. → **Datanya masuk 29 Des:** waktu nonton storytelling 46–66%, skip 17–31%; POV 32% dan 42,6% (11.7). Brief EP 16 pakai storytelling.

### 11.2 Alasan (riset 21 Des)
- Data akun: momen penting EP 10 (dtk 28 & 36) cuma dilihat ±¼ penonton; 62–74% tayangan dari Tab Reels (belum follow).
- Instagram (Adam Mosseri): tiga sinyal utama = waktu tonton, kirim lewat DM per jangkauan (terkuat untuk penonton baru), suka per jangkauan.
- Konten sejenis: momen apes kecil yang semua engineer pernah alami lebih jalan daripada penjelasan teknis; POV dengan teks relate + potongan cepat sedang ramai. Contoh yang dilihat Raihan: kapasitor SMD 0805 1 µF ditumpuk 10 jadi 10 µF, tanpa VO & muka, jutaan views tapi follower puluhan ribu (views ≠ follow; kata pembuatnya kebetulan).
- Beban edit turun: tanpa naskah, tanpa rekam & bersihin VO.

### 11.3 Definisi "berdiri sendiri"
Orang yang baru pertama lihat akun, tidak pernah nonton EP lain dan tidak akan nonton EP berikutnya, tetap paham dan puas dari satu video itu. Syarat: (1) masalah dijelaskan di video itu sendiri, 3 dtk pertama, bahasa awam; (2) tidak perlu kenal Dexter; (3) cerita selesai: masalah → hasil kelihatan; (4) penutup = hasil, bukan cliffhanger; (5) urutan tonton bebas; (6) label `EP NN · FASE N` cuma penanda. Klip lama boleh dipakai asal artinya jelas di video itu. **Tes:** kalau ini satu-satunya video di akun, orang ngerti nggak?

### 11.4 Spesifikasi bersama
- 1080×1920, 30 fps (shot slow-mo direkam 60 fps), tanpa kotak hitam. Durasi 9–12 dtk (EP 13: 22 dtk, sampai akhir reff); frame terakhir mirip frame pertama (loop).
- Teks bahasa Inggris, maks 2 per video, tiap teks ≥ 1,5 dtk, sepertiga atas (hindari 20% bawah), Montserrat Bold putih + garis tepi hitam tipis (`style-free.json`, peran `caption_free`). **Polos kecil-sedang (ukuran ±9), 1–2 baris, tanpa kotak** (Raihan 22 Des; kotak gaya EP 10–12 dicoba, terlalu nutupin).
- Label `EP NN · FASE 3` **tidak ditulis di layar**, cuma di caption (Raihan 22 Des).
- Sisipan 0,5–1 dtk, potong pas ketukan; momen hasil diperlambat.
- Audio: EP 13 lagu asli rekaman (noise dibuang), EP 15 musik library CapCut (harus berhenti tepat saat Dexter berhenti — audio trending IG tidak bisa dipotong di tengah) + suara asli, master −12 LUFS. EP 14 audio trending dipasang Raihan di IG (ekspor versi tanpa musik + versi cadangan musik library).
- Lagu berhak cipta di suara asli tidak dipakai (EP 15: take direkam pakai lagu bebas royalti). **Pengecualian EP 13 (keputusan Raihan 22 Des):** lagu asli dari rekaman dipakai (terpanjang 12 dtk, total ±17 dtk), supaya mati-nyalanya asli. EP 11 & 12 tidak dapat peringatan IG, tapi potongan lagunya jauh lebih pendek → risiko dibisukan tetap ada. Cadangan kalau dibisukan: versi musik library.
- Caption: **full bahasa Inggris** (Raihan 22 Des; sebelumnya baris 2 bahasa Indonesia): baris 1 lelucon, baris 2 penjelasan + ajakan kirim ke teman, label `EP NN · Phase 3`, *"Building Dexter: breadboard → perfboard → case"*, hashtag (#electronics #esp32 #maker #engineering). Detail teknis boleh di caption.
- Kejujuran: POV = reka ulang yang wajar; caption tidak mengaku "pertama kali". Punchline kegagalan (EP 15) harus kejadian asli.

### 11.5 Per EP

**EP 13 · masih di breadboard** — **konsep dikunci 22 Des**, brief lengkap: `content/episodes/ep-13.md`. Teks 1 *"POV: your whole project / depends on one jumper wire"*, teks 2 di penutup *"it works. / don't touch it."*, plus teks kecil judul lagu / `[ SILENCE ]` di bawah (OLED tetap jalan waktu suara hilang). **22 dtk** (sampai akhir reff), satu klip EP 12 (B01) dengan satu potongan.

| Dtk | Gambar | Suara |
|---|---|---|
| 0–3,6 | Dexter di breadboard muter lagu, lalu bisu + teks 1 | lagu asli → hening |
| 3,6–6,3 | Tangan masuk, cabut-colok kabel | hening |
| 6,3–8,9 | Musik balik, tangan masih di kabel | lagu asli |
| 8,9–10 | Kegoyang dikit, mati lagi | hening |
| 10–22 | Dicolok ulang, lancar sampai akhir reff + teks 2, zoom pelan ke OLED | lagu asli |

Beda dari rencana 21 Des: tidak ada close-up kabel terpisah dan penutup muka Dexter (OLED di klip ini layar musik); lagu asli, bukan musik library. Bahan: **tidak perlu rekam baru**.

**EP 14 · pindah ke PCB bolong** — teks *"POV: plugging it in after [N] hours of soldering."* ([N] = durasi asli nyolder, dari Raihan)

| Dtk | Gambar | Suara |
|---|---|---|
| 0–1,5 | Solder macro, timah meleleh (60 fps, slow-mo) + teks POV + label | audio trending mulai |
| 1,5–4 | Potongan 0,5 dtk: sambungan solder, header, PCB jadi tampak atas | musik naik |
| 4–7 | Tangan pegang kabel USB-C dekat papan, ragu (diperlambat) | tegang |
| 7–8 | Kabel dicolok | klik asli |
| 8–9 | Close-up papan, diam 1 dtk | hening |
| 9–12 | Layar nyala, mata Dexter melek pelan → senyum | musik pecah |

**EP 15 · masuk boks Tunebox (penutup seri)** — teks 1 *"POV: you finally put your project in a case..."*, teks 2 *"...and the WiFi stops working."*

| Dtk | Gambar | Suara |
|---|---|---|
| 0–1,5 | PCB + kabel di samping boks, tampak atas + teks 1 + label | musik library |
| 1,5–6 | Potongan cepat: PCB masuk, kabel dirapikan, tutup ditekan dua tangan, sekrup terakhir | musik + suara asli obeng |
| 6–8 | Tombol power, muka Dexter muncul, musik mulai dari speaker | suara asli |
| 8–10 | Musik mandek lalu ngebut (glitch asli) + teks 2 | suara asli glitch |
| 10–12 | Tahan di muka Dexter | hening |

Kalau glitch keburu beres sebelum direkam: teks 2 diganti hal lain yang benar-benar terjadi saat rakit (baut sisa, kabel kejepit).

### 11.6 Hari rekam (satu hari; EP 13 dari arsip)
1. Boks masih tertutup: rekam glitch, take panjang beberapa menit, lagu bebas royalti (EP 15) — **paling awal**.
2. Buka boks, keluarkan PCB ke cutting mat.
3. Solder macro beberapa sambungan asli (EP 14).
4. PCB jadi tampak atas (EP 14).
5. Colok daya di mat, 2 angle: macro OLED + 45° tangan (EP 14).
6. Rakit ke boks: PCB masuk, kabel, tutup, sekrup — tampak atas + 45° (EP 15).
7. Tombol power, Dexter nyala, musik jalan (EP 15).
8. Setelah rekam: betulkan antena WiFi.

Nama file pola `EP14_S3_solder-macro.mp4` → `content/Footage/EP #14/` dan `EP #15/`. Edit: Claude Code, **satu EP per hari**; EP 13 bisa duluan. Brief per EP dibuat Claude Code: `content/episodes/ep-13.md`, `ep-14.md`, `ep-15.md`.

### 11.7 Ukuran sukses & Trial Reels (riset 22 Des)
Ukuran utama tetap **follow dari reel** + **bagikan per jangkauan**. Hasilnya menentukan format konten IoT berikutnya. Skill edit kedua (format pendek tanpa VO) dibuat **setelah** tiga EP ini terbukti, memakai ulang skrip `vo-dokumenter-capcut` (`build_draft.py`, `master_loudness.py`, `qc_export.py`).

**Keputusan Raihan 22 Des:** format POV diuji lewat **Trial Reels** (reel yang cuma ditunjukkan ke yang belum follow, tidak muncul di profil). Bagus → dibagikan ke semua; tidak → balik ke format lama dulu.

- **Syarat (Pusat Bantuan Instagram):** akun publik, akun profesional ≥ 200 follower (kita 463 per 16 Des), *Account Status* bersih.
- **Upload sebagai Trial sejak awal, sekali saja.** Instagram bisa membatasi jangkauan kalau isi yang sama sudah pernah dibagikan. Jangan hapus lalu upload ulang.
- **Matikan *Share to everyone automatically*.** Penilaian otomatisnya dari tayangan 72 jam pertama, bukan follow. Setelan ini terbawa ke Trial berikutnya.
- **Jangan bandingkan tayangannya dengan reel biasa.** Trial hampir selalu lebih kecil (kata Adam Mosseri, dikutip Buffer; Trial penulis Buffer ±200 tayangan, reel biasanya 2.000–40.000). Bandingkan sesama Trial: EP 13 vs 14 vs 15.
- **Jangan kirim link-nya ke teman/follower** selama tes, supaya penontonnya tetap orang baru. Kolaborator tidak bisa dipakai di Trial.
- **Lihat di 24 jam, putuskan di 72 jam.**

**Patokan (usulan kita dari data EP 07–10, bukan angka Instagram):** waktu nonton rata-rata ≥ 50% (EP 07–10: 37–50%) dan skip ≤ 40% (38,7–45,1%). Bagikan ≥ 0,4% & follow ≥ 0,45% per pemirsa baru dibaca kalau pemirsa ≥ 300; di bawah itu satu orang saja sudah mengubah hasil.
- **Dua-duanya lolos** → *Share to everyone*, format POV lanjut.
- **Satu lolos** → jangan dibagikan dulu, perbaiki bagian yang gagal di EP 14 (skip tinggi = pembuka, waktu nonton rendah = panjang/tengah).
- **Dua-duanya gagal di EP 13 dan EP 14** → balik ke format lama. Satu video belum cukup buat menilai format.

**Hasil Trial EP 13 (23 Des, ±33 jam):** waktu nonton 7 dtk (32%) dan skip 42,6% → **dua-duanya belum lolos**. Bagikan 0,4% lolos, follow 0,14% (2 orang) tidak. Belum dibagikan ke semua; format dinilai setelah EP 14. Pelajaran: sepertiga penonton pergi di 2 dtk pertama (belum ada kejadian), dan penutup di dtk 12 cuma dilihat ±19%. Rincian: `content/episodes/ep-13.md`.

Sumber: `help.instagram.com/1013292530224018`, `creators.instagram.com/blog/instagram-trial-reels`, `buffer.com/resources/instagram-trial-reels/` (dibaca 22 Des).

### 11.8 Bank ide (belum dipakai)
- Format yang dibedah 21 Des: rongsok jadi baru (upcycle), kegagalan duluan, POV/meme, edukasi singkat (tunjukin, jangan ceramah), murah vs mahal, ASMR solder macro, layar dibagi dua (A vs B), "ternyata lu bisa bikin sendiri".
- Trik kecil gaya video kapasitor: cek polaritas speaker pakai baterai AA · 4 modul daya jadi 1 papan · solderan bulat vs kerucut · timbang 18650 (asli ±45–48 g; label > 3.500 mAh pasti palsu).
- Momen POV lain: lupa masang heat shrink sebelum nyolder · kemarin jalan, hari ini nggak · kabel USB yang cuma buat ngecas.
- Ide lain: "speaker Bluetooth rusak jangan dibuang" (upcycle Tunebox) · Dexter bangun di rumah baru ("Gimana rumah barunya?") · rematch Dexter vs Nest Mini.
