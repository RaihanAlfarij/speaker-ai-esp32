# Rencana Konten — "Asisten Pintar" (versi 3 Des 2026)

> Detail lengkap, data, dan status terkini: **[`docs/catatan/konten.md`](../docs/catatan/konten.md)**. Keputusan: [ADR 0009](../docs/decisions/0009-konten-progress-ep.md).
> Rencana lama (VO per fase, blok A/B/C, `EP NN · HARI N`, milestone `N/7`) ada di [`arsip/`](arsip/) dan ADR lama — bukan acuan.

## Inti

- Branding publik **"Asisten Pintar"**; "Speaker AI" hanya istilah internal. Asisten bernama **Dexter** (wake word "Hi Dexter" sejak 15 Des).
- **1 progress 1 EP.** Nomor lanjut EP 07 dst., penanda layar `EP NN · FASE N` ±3 dtk di awal. Tiap EP wajib punya satu payoff yang kelihatan/kedengeran; progress tanpa payoff digabung ke EP berikutnya.
- Ritme: **sesempatnya, idealnya 1 post/hari**. Kalau 3 hari belum ada post → konten aesthetic.
- Ciri khas: hardware engineer yang nyasar ke dunia server & AI (satu perbandingan ke embedded per EP), kegagalan nyata ikut ditayangkan, humor diselipin ala-ala biar hangat, Dexter sebagai karakter, cutting mat hijau.

## Dua jalur

| Jalur | Isi | Kerja Raihan | Alat |
|---|---|---|---|
| **EP progress** | VO dokumenter tanpa muka, VO rekam sendiri, 30–45 dtk, `EP NN · FASE N` | ±1,5 jam (finishing maks 45 mnt) | Claude Code → draft **CapCut free** (skill `.claude/skills/vo-dokumenter-capcut`) |
| **Pengisi** | Klip aesthetic, tanpa VO, audio trending IG, Dexter terlihat | ≤ 30 mnt | Aplikasi IG / Edits |

## Fase 2 — Otak sendiri

| EP | Progress | Payoff |
|---|---|---|
| 07 | Masuk Fase 2 + mini PC #1 tumbang → mini PC #2 jadi server | Jason nggak tahu harga emas hari ini → mini PC #2 nyala, "Hello from Docker!" |
| 08 | Server AI jalan | Ngomong lewat laptop ke otak baru |
| 09 | Server tahu harga emas (lalu berita) | Jawaban = angka situs resmi Logam Mulia hari itu |
| 10 | Dexter pindah otak | Speaker jawab harga emas; nama Dexter diumumkan; before/after |

| 11 | Spotify + wake word "Hi Dexter" | Lagu keluar dari Dexter |
| 12 | Ganti speaker (driver & boks Tunebox) | Suara lama vs baru, diadu dengan Nest Mini |

Patokan info terkini: **harga emas Antam 1 gram**. Rekaman "before": Jason ditanya harga emas & berita hari ini (detail di `docs/catatan/konten.md` 4.3).

## Fase 3 — Rumah baru (EP 13–15)

**Sejak 23 Des: storytelling (VO) = format utama, POV = format kedua.** Naskah & daftar shot storytelling: `content/episodes/ep-13-15-storytelling.md`. Tabel di bawah = versi POV.

Format POV: tanpa VO & tanpa muka, teks layar bahasa Inggris, 9–12 dtk (EP 13: 22 dtk), tiap video berdiri sendiri. Seri build Dexter selesai di EP 15. Rincian: `docs/catatan/konten.md` bagian 11.

| EP | Progress | Lelucon |
|---|---|---|
| 13 | Masih di breadboard | Satu proyek bergantung pada satu kabel jumper |
| 14 | Pindah ke PCB bolong | Tegang waktu colok daya setelah berjam-jam nyolder |
| 15 | Masuk boks Tunebox | Begitu masuk boks, WiFi-nya bermasalah |

## Alur per EP

Ide umum (Raihan) → detail + daftar shot ≤ 5 (Claude) → rekam → naskah VO (Claude Code) → sesuaikan & rekam VO (Raihan) → bersihkan VO, potong, B-roll, teks, caption, kit audio (Claude Code) → finishing CapCut free (Raihan).

## Aturan rekam minimum (kalau tidak ada daftar shot)

Tiap sesi kerja yang hasilnya **berubah secara visual**: 3 shot pendek (sebelum, tangan, sesudah; 10–20 dtk) + 1 klip aesthetic (tripod, cahaya bagus). Rekam **1080p 30 fps**.

## Standar ekspor

1080×1920 30 fps · nol kotak hitam · −14 LUFS, true peak −1 dBTP, LRA ≤ 7 LU · sampul full-bleed · **tanpa watermark** · tanpa aset Pro CapCut · jangan tampilkan password, API key, `.config.yaml`, email.
