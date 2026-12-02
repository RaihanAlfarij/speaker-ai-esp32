# Catatan serah-terima — sesi Konten

Tempel/rujuk file ini di awal sesi konten.

## Konteks
- **Penamaan (disengaja):** branding sosial media = **"Asisten Pintar"**. "Speaker AI" hanya istilah internal. Semua caption, teks layar & sampul pakai "Asisten Pintar".
- Seri: **"Bikin Speaker AI dari Nol"** — hardware rakit sendiri, firmware open-source xiaozhi (MIT) yang dimodifikasi (selalu sebut atribusinya).
- Gaya: **dokumenter VO / build in public** — bangun dulu sampai satu fase kelar sambil didokumentasikan, narasi direkam belakangan. Kegagalan ikut ditampilkan.
- **Default tanpa muka.** Maksimal 1 episode bermuka per fase (opsional, wajib portrait penuh frame).
- Bahasa **gue/lu**, simpel & hangat.
- Pola episode: hook (momen, bukan kalimat) → konteks 1 kalimat → 3–5 beat proses → payoff → kait ke episode berikut.
- Keputusan & datanya: `docs/decisions/0006-format-vo-dokumenter.md`. Rencana lengkap: `content/plan.md`. Ringkasan: `docs/PRD.md` bagian 9.

## Tiga jalur
1. **Episode dokumenter VO "EP NN"** (per fase; 1 fase = 3–6 episode) → IG Reels, YouTube Shorts, TikTok (9:16, **40–60 dtk**). Template: `content/vlog/_template-episode.md`.
2. **Carousel milestone** (12 topik) → IG feed, Threads (4:5). Template: `content/episodes/_template.md`.
3. **Tutorial YouTube** → setelah v1 jadi, dari rakitan kedua yang mulus (fase 7).

## Siklus produksi — tidak boleh tumpang tindih
| Blok | Lama | Isi | Yang tidak dikerjakan |
|---|---|---|---|
| **A Build** | 5–10 hari | Kerjakan fase sampai kelar, rekam sesuai capture brief, voice memo tiap langkah | Tidak ada editing |
| **B Produksi** | 1–2 hari | Edit semua episode fase itu, satu sesi VO untuk seluruh naskah | Tidak ada pekerjaan proyek |
| **C Tayang** | 3–6 hari | Posting 1/hari dari stok; blok A fase berikutnya sudah jalan | Tidak ada editing |

Alasannya: masalah 17–22 Nov bukan beban edit, tapi **desync** — mengejar 1 posting/hari memaksa proyek berhenti 5 hari.

## Alat
- **HP 1 dipegang** — close-up, portrait **1080p 30 fps**. Pola: Sebelum (5 dtk) → Tangan (10–15 dtk) → Hasil (5–10 dtk). Klip 10–20 dtk.
- **HP 2 tripod** — jaring pengaman: time-lapse atau nonstop 1080p30. Bukan bahan utama.
- **Laptop** — rekam layar OBS/Win+Alt+R, zoom 125–150 %.
- **VO** direkam terpisah, ruang berkain, AC mati, satu sesi per fase.
- **Voice memo 20 dtk** tiap langkah selesai → penanda waktu + devlog + kerangka naskah.
- Edit: CapCut.

## Target teknis wajib
40–60 dtk · rata-rata shot ≤ 2 dtk · **nol kotak hitam** · ekspor 1080×1920 **30 fps** · −14 LUFS, true peak −1 dBTP, **LRA ≤ 7 LU**.

Penanda layar pojok kiri atas:
```
EP 06 · HARI 14
▰▰░░░░░ FASE 2/7
```
`HARI` dihitung sejak 17 Nov 2026 = Hari 1.

## Posisi sekarang (22 Nov 2026)
- **EP 01–05 sudah tayang** (format vlog lama, 18–22 Nov). Dibiarkan apa adanya.
- Hasil: 405 follower, 4.200 views/30 hari. EP 04–05 ±1.400 views (2× EP 01–03). Konversi follower 0,28 % — ini yang mau dinaikkan.
- Audit lengkap 5 video + referensi: project doc *Audit Produksi Vlog #1–#5*.
- **Fase 2 siap dimulai**: capture brief `content/fase/fase-02-server-sendiri.md` (EP 06–11, 6 episode, EP 11 bermuka).

## Langkah berikutnya
1. Mulai **blok A fase 2** — ikuti capture brief, rekam saja, jangan ngedit.
2. ⚠️ EP 06 butuh shot kondisi **sebelum** pindah server (minta lagu Indonesia → dapat Mandarin). Ambil duluan, setelah pindah server hilang selamanya.
3. Pakai kalimat uji baku untuk semua before/after: *"Jason, jelasin kenapa langit warnanya biru."*
4. Tutup blok A → blok B: rakit kasar 6 episode, tulis naskah dari rakitan, rekam VO sekali jalan.

## Sudah diputuskan
- Jalur A jadi dokumenter VO per fase, default tanpa muka (22 Nov 2026, ADR 0006)
- Produksi blok Build → Produksi → Tayang; 1 fase = 3–6 episode (22 Nov 2026)
- Penomoran **EP NN** lintas fase; Vlog #1–#5 = EP 01–05, berikutnya EP 06 (22 Nov 2026)
- Stempel `EP NN · HARI N` + bar progres 7 fase (22 Nov 2026)
- EP 01–05 yang sudah tayang dibiarkan apa adanya (22 Nov 2026)
- Nama asisten **Jason** dikunci sementara, mengikuti wake word (22 Nov 2026)
- Tampil muka + gaya *Chappie* — **digantikan** oleh keputusan di atas (17 Nov 2026)

## Belum diputuskan
- Nama asisten permanen (Jason sementara; kalau ganti, dibuatkan episode khusus)
- Musik latar: pakai atau tidak
