# EP 11 — inventaris footage (`content/Footage/EP #11/`)

> Dibedah 16 Des 2026 (Claude Code): contact sheet tiap 2 dtk, zoom OLED, transkrip faster-whisper `small`, dan ukuran energi suara.
> **File sudah di-rename 16 Des 2026** (oke Raihan), video + transkripnya. Balikin ke nama asli: `python "content/Footage/EP #11/_backup-draft/rename_ep11.py" --balik`. Skemanya sama dengan EP 10: `sesi+nomor_jam_LAYAR_angle_isi.mp4`.
> Transkrip per klip: `content/Footage/EP #11/_transkrip/`. Contact sheet & zoom: `content/_analisis-claude/EP11/`. Keduanya tidak ikut git.

**LAYAR:** `JASON` = firmware lama, wake word "Hi Jason" · `DEXTER` = wake word baru, belum ada musik · `SENYUM` = musik jalan, OLED masih muka senyum · `MUSIK` = layar musik baru · `HP` = rekam layar HP.
**Angle:** `atas` = top-down · `kiri` = laptop + speaker pintar pabrikan di latar · `kanan` = close-up rendah, tanpa layar laptop.
**Waktu:** "±" = dari frame tiap 0,5–2 dtk atau dari whisper (bisa meleset ±0,5 dtk). Angka tanpa "±" diukur dari energi suara (ketelitian 0,1 dtk).

## Daftar klip

| Kode | Nama file | Nama asli | Dtk | Isi singkat |
|---|---|---|---|---|
| **A — 15 Des 17.02–17.08, BEFORE (firmware lama)** | | | | |
| A01 | `A01_1702_JASON_atas_hi-jason-nyaut` | VID_20261215_170228 | 9 | "Hi Jason" 2,2 → mata ±4 |
| A02 | `A02_1702_JASON_atas_hi-jason-nyaut-pendek` | VID_20261215_170255 | 6 | "Hi Jason" 2,2 → mata ±4 |
| A03 | `A03_1703_JASON_atas_hi-jason-jam` | VID_20261215_170333 | 23 | "Hi Jason" → tanya jam → dijawab 17.03 |
| A04 | `A04_1704_JASON_atas_hi-dexter-diam-jason-nyaut` | VID_20261215_170415 | 39 | "Hi Dexter" 2× dicuekin (±1 dan ±8) → "Hi Jason" ±13,5 → mata ±16 |
| A05 | `A05_1705_JASON_kiri_diam` | VID_20261215_170546 | 6 | Cuma jam, tanpa obrolan |
| A06 | `A06_1706_JASON_kiri_spotify-belum-bisa` | VID_20261215_170608 | 51 | ⭐ **Disuruh muter honeybee di Spotify, Dexter bilang belum bisa** (rincian di bawah) |
| A07 | `A07_1708_JASON_kanan_spotify-tanpa-jawaban` | VID_20261215_170803 | 31 | Pertanyaan sama, angle kanan. Cuma dijawab "kurang jelas, bisa diulang?", klip habis sebelum jawaban |
| **B — 15 Des 17.16–17.21, AFTER wake word** | | | | |
| B01 | `B01_1716_DEXTER_kanan_jason-diam-dexter-nyaut` | VID_20261215_171606 | 56 | ⭐ **"Hi Jason" diam → "Hi Dexter" ting.** Sesudahnya lampu & volume lewat suara |
| B02 | `B02_1717_DEXTER_kiri_jason-diam-dexter-nyaut` | VID_20261215_171744 | 115 | Sama, angle kiri. Sesudahnya jam, lampu, volume 20 → 100 |
| B03 | `B03_1720_DEXTER_atas_jason-diam-hai-dex-nyaut` | VID_20261215_172021 | 79 | "Hi Jason" diam, **"Hi Dexter" juga diam**, baru "Hai Dex" yang nyaut (10,5 → ting 12,2) |
| **C — 15 Des 23.51 – 16 Des 00.07, musik jalan, muka senyum** | | | | |
| C01 | `C01_2351_SENYUM_kiri_gagal-bangun` | VID_20261215_235128 | 58 | Take gagal: dipanggil berkali-kali, tangan masuk frame ±36 |
| C02 | `C02_2352_SENYUM_kiri_gagal-panggil` | VID_20261215_235245 | 20 | Take gagal: dipanggil berkali-kali, bangun ±12 |
| C03 | `C03_2353_SENYUM_kiri_gagal-geser-speaker` | VID_20261215_235322 | 31 | Take gagal: tanya jam tanpa jawaban, tangan geser speaker ±26 |
| C04 | `C04_2355_SENYUM_kiri_gagal-play-musik` | VID_20261215_235504 | 88 | Jam dijawab, "lu bisa play musik nggak?" 3× tanpa jawaban |
| C05 | `C05_2356_SENYUM_kiri_3-lagu-budeg` | VID_20261215_235654 | 289 | ⭐ 3 lagu + **dipanggil 4× baru nyaut** karena musiknya keras |
| C06 | `C06_0003_SENYUM_kanan_2-lagu-stop` | VID_20261216_000339 | 213 | 2 lagu, senyum paling jelas, stop lewat suara, pamitan |
| **D — 16 Des 00.50–01.02, AFTER layar musik** | | | | |
| D01 | `D01_0050_MUSIK_kanan_payoff-honeybee-ganti-lagu` | VID_20261216_005026 | 119 | ⭐ **Payoff utuh + nyela + ganti lagu**, satu take |
| D02 | `D02_0052_MUSIK_kiri_layar-musik-ganti-otomatis` | VID_20261216_005243 | 192 | Layar musik saja, tanpa obrolan. Lagu ganti sendiri ±153 |
| D03 | `D03_0056_MUSIK_atas-miring_layar-musik-jelas` | VID_20261216_005654 | 62 | ⭐ Layar musik paling kebaca (rekaman miring, harus diputar) |
| D04 | `D04_0101_HP_layar_spotify-connect-dexter` | Screenrecorder-2026-12-16-01-01-44-531 | 27 | Spotify HP: lembar Connect, "Dexter" aktif |
| — | `soloist.wav` (tetap) | soloist.wav | 30 | Bahan cek. Jangan dipakai di video |

## Detik penting

**A06 — before: "belum bisa Spotify"** (kiri)
- ±3 "Hi Dexter" (diam) · ±11,5 "Hi Jason" → mata ±13
- 15–17,6 Raihan: *"Puterin lagu honeybee di Spotify dong."*
- ±23–26 muka mikir + titik
- **28,0–32,3 Dexter: *"Waduh, fitur putar musik belum ada nih, belum disambungin ke Spotify."***
- Jeda aslinya ±10 dtk, jadi harus dipotong. Suara Dexter pelan (±−36 s/d −50 dBFS rms, derau dasar ±−57), perlu dinaikkan.

**Hook wake word** (Jason diam → Dexter nyaut)

| Klip | "Hi Jason" | Diam | "Hi Dexter" | Mata | Ting |
|---|---|---|---|---|---|
| **B01** kanan, OLED besar, tanpa laptop | 4,6–5,3 | 2,3 dtk | 7,6–8,4 | ±9,0 | 9,3 |
| B02 kiri | 5,6–6,2 | 2,8 dtk | 9,0–9,8 | ±10,0 | 10,6 |
| B03 atas | 1,8–2,5 | — | 6,8–7,6 **nggak nyaut** | — | — |

**C05 — musik + muka senyum** (kiri)
- 35,4 *"Bisa dong, mau putar lagu apa dan dari siapa?"* → 43,5 "Play musik honeybee" → senyum ±58–92
- ±93–98 ganti ke Stop The Wedding → senyum ±108–190
- ⭐ **Budeg: dipanggil 176,5 · 181,0 · 184,2 · 189,7. Mata baru melek 190,5, musik berhenti 191,5.** Senyumnya nggak berubah selama dicuekin, jadi lucunya kebaca dari gambar.
- 195–229 salah paham: *"Maksud lu apa ya? Kurang jelas nih."* → *"Musik gue stop dulu ya"* → lagu ketiga. Judul lagunya tidak yakin kebaca whisper.
- 267,6 "Stop musik" → *"Oke, udah gue stop ya"* → pamitan.

**C06 — muka senyum dari dekat** (kanan)
- 10,9 "Mainkan musik honeybee" → Dexter jawab 15,5–21,6 → **senyum ±22–72** (paling jelas, cocok buat shot 1 "layar lama")
- 78,6 ganti lagu → senyum lagi. Stop: dipanggil 160,7 dan 164,2, musik berhenti ±166,5.

**D01 — payoff utuh** (kanan, satu take)
- 3,0–3,8 *"Hi Dexter"* → **4,6 ting**
- 8,5–10,3 Dexter: *"Kurang jelas, bisa ulang lagi?"* (dibuang atau jadi beat lucu)
- 13,9–15,6 Raihan: *"Mainkan musik honeybee."* → mikir ±16–19
- **19,7–23,0 Dexter: *"Oke, putar honeybee dari Olivia Rodrigo."***
- senyum ±24 → **layar musik ±25** → lagu kedengeran ±26,5 (intronya pelan)
- Nyela: **71,0–71,5 *"Hi Dexter"* → layar balik ke mata ±72,5, musik berhenti 73,0**
- 73,5–75,6 *"Ganti musik. Stop The Wedding."* → 81,0–82,5 *"Musik sudah dihentikan"*
- 83,8–85,4 diulang → 88,5–91,8 Dexter umumkan lagu → layar musik ±93

**D02 — layar musik** (kiri): 0–153 Stop The Wedding (posisi 0:44 → 3:18), ±153 pindah ke lagu berikutnya sendiri. **Lagu kedua ini nggak ada nama penyanyinya** di layar (kemungkinan data penyanyi telat/kosong waktu lagu ganti otomatis). Jangan dipakai sesudah dtk 150.

**D03 — layar musik dari atas:** 1,3–3,3 Dexter umumkan lagu (awalnya kepotong) → senyum ±4 → **layar musik ±5 sampai habis**. Dipegang tangan, goyang sedikit.

**D04 — rekam layar HP:** 0–8 layar pemutar → **±8,5–25 lembar Connect: "Dexter" + ikon speaker hijau** → ±16 volume digeser turun lalu naik. Tanpa suara.

## Catatan teknis untuk edit

- Semua video HP tersimpan 1920×1080, 30 fps, rotasi −90° → tampil portrait 1080×1920. **Kecuali D03: rotasi +90° dan adegannya miring.** Putar 90° searah jarum jam → jadi landscape, lalu zoom minimal 178% supaya penuh. OLED-nya kecil, jadi zoom memang perlu.
- D04: 1280×2772, fps berubah-ubah (rata-rata ±24). Lebar dipaskan → atas-bawah kepotong, tanpa kotak hitam.
- Tidak ada klip yang suaranya pecah. Suara Dexter jauh lebih pelan dari Raihan, samakan per potongan seperti EP 10.

## Privasi & hak cipta (cek awal)

- **D04 bersih:** nggak ada nama akun, notifikasi terbuka, atau nama orang. Tapi dtk 0–8 dan 25–27 menampilkan **lirik + sampul album** → pakai lembar Connect saja (±8,5–25).
- **Angle kiri (A05, A06, B02, C01–C05, D02):** layar laptop di pojok kiri atas menampilkan jendela Claude. Buram, isinya nggak kebaca, nggak kelihatan key/token. Tetap di-crop/zoom. Speaker pintar pabrikan di latar juga ikut hilang kalau di-zoom.
- **Obrolan:** nggak ketemu lokasi atau ingatan pribadi di transkrip. Yang disebut cuma nama panggilan Raihan (A04, B03). Tangan kelihatan di C01 & C03, nggak ada muka.
- **Lagu:** C05, C06, D01–D03 berisi lagu berhak cipta yang panjang → maks 2–3 dtk per kemunculan, di bawah VO.

## Beda sama kerangka `ep-11.md`

1. **Ada bukti "before" asli yang belum masuk kerangka:** A06, Dexter sendiri yang bilang belum nyambung ke Spotify.
2. Kalimat payoff aslinya *"Mainkan musik honeybee"* → *"Oke, putar honeybee dari Olivia Rodrigo"*. Bukan "puterin lagu honeybee" → "Sip, putar honeybee".
3. *"Lagu berikutnya"* **nggak ada** di footage. Yang ada *"Ganti musik. Stop The Wedding."*
4. Judul **nggak kelihatan bergulir** (judul lagunya pendek semua).
5. Di D04 Dexter **sudah tersambung**, nggak ada momen dipilih dari daftar.
6. Momen "budeg" terekam jelas di C05, tapi di layar lama (muka senyum), bukan layar musik baru.
7. Tahan BOOT → balik ke muka senyum **nggak kelihatan** di klip mana pun.
8. Nggak ada rekaman mini PC baru. B-roll tetap dari EP 07 `Shot Mini PC.mp4`.
