# Rencana Konten — "Asisten Pintar" (versi 1 Des 2026)

> Detail lengkap, data, dan status terkini: **[`docs/catatan/konten.md`](../docs/catatan/konten.md)**. Keputusan: [ADR 0008](../docs/decisions/0008-konten-milestone.md).
> Rencana lama (VO per fase, blok A/B/C, `EP NN · HARI N`) ada di [`arsip/`](arsip/) — bukan acuan.

## Inti

- Branding publik **"Asisten Pintar"**; "Speaker AI" hanya istilah internal. Asisten bernama **Dexter** (wake word masih "Hi, Jason").
- Konten **hanya di milestone besar**. Langkah teknis yang hasilnya tidak kelihatan tidak dijadikan episode.
- Target ritme: **minimal 1 post per minggu**, jalur apa pun.

## Dua jalur

| Jalur | Isi | Kerja | Alat |
|---|---|---|---|
| **Milestone** | 7 milestone, VO dokumenter tanpa muka, 30–45 dtk, penanda `ASISTEN PINTAR · N/7` | ±1,5 jam (finishing maks 45 mnt) | Claude Code → draft CapCut (skill `.claude/skills/vo-dokumenter-capcut`) |
| **Pengisi** | Klip aesthetic, tanpa VO/teks, audio trending IG, Dexter terlihat | ≤ 30 mnt | Aplikasi IG langsung |

## Tujuh milestone

| # | Milestone | Payoff yang kebaca 1 detik |
|---|---|---|
| 1/7 | Otak sendiri — server + umumkan nama | Before/after salah tangkap |
| 2/7 | Pamer fitur — OLED, smart home, musik (dipecah) | Wajah OLED / lampu nyala / lagu muter |
| 3/7 | Lepas dari jumper — protoboard | Breadboard kusut → papan rapi |
| 4/7 | Papan sendiri — desain + cetak PCB | Unboxing papan yang digambar sendiri |
| 5/7 | Nyala pertama — solder PCB | Papan kecil nyala, dia ngomong |
| 6/7 | Punya badan — casing | Papan telanjang jadi barang |
| 7/7 | Jadi — penyempurnaan + hasil akhir | Dipakai sehari-hari |

## Aturan rekam minimum

Tiap sesi kerja yang hasilnya **berubah secara visual**: 3 shot pendek (sebelum, tangan, sesudah; 10–20 dtk) + 1 klip aesthetic (tripod, cahaya bagus). Rekam **1080p 30 fps**. Sesi tanpa perubahan visual tidak perlu direkam.

## Standar ekspor

1080×1920 30 fps · nol kotak hitam · −14 LUFS, true peak −1 dBTP, LRA ≤ 7 LU · sampul full-bleed · watermark `@raihan.alfarij` posisi tetap · jangan tampilkan password, API key, `.config.yaml`, email.
