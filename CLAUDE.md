# CLAUDE.md — Speaker AI ESP32 ("Asisten Pintar")

Speaker pintar AI berbasis ESP32-S3-N16R8, dirakit sendiri. Firmware: fork xiaozhi-esp32 (MIT). Otak AI: xiaozhi-esp32-server di server sendiri. Proses build sekaligus jadi seri konten Instagram @raihan.alfarij. Nama asisten **Dexter** (wake word **"Hi Dexter"** sejak 15 Des).

## Baca dulu sebelum mengerjakan apa pun

1. **`docs/catatan/teknis.md`** — status & progres hardware, firmware, server. Termasuk "jalan pulang" firmware dan langkah server berikutnya.
2. **`docs/catatan/konten.md`** — status & rencana konten (konsep 1 progress 1 EP, 3 Des 2026).
3. `docs/devlog.md` — log harian, terbaru di atas.

Dua file di `docs/catatan/` adalah **satu-satunya sumber status**. Kalau ada dokumen lain yang bertentangan, `docs/catatan/` yang benar. Salinan identiknya ada di Project claude.ai — kalau salah satu diubah, samakan yang lain.

**Jangan pakai `docs/arsip/` dan `content/arsip/` sebagai acuan.** Isinya rencana lama yang sudah ditinggalkan, disimpan hanya sebagai sejarah.

## Cara kerja dengan Raihan

- Raihan **Hardware Engineer**: paham wiring, multimeter, serial monitor, RS232/RS485, Modbus, RTOS. Istilah web/devops (Docker, container, SSH, DNS, reverse proxy, domain) **jelaskan singkat saat pertama muncul**. Analogi ke dunia embedded membantu.
- Bahasa santai **gue/lu**.
- **Satu langkah dalam satu waktu.** Tunggu laporan hasil sebelum langkah berikutnya. Untuk tugas multi-langkah: jelaskan rencananya dulu, tunggu persetujuan.
- Perintah terminal untuk Raihan: **satu baris, satu Enter** — jangan digabung dengan `;` atau `&&`.
- Lebih suka **UI daripada terminal** kalau ada pilihan.
- **Sebelum mengubah config firmware yang membuat speaker lepas dari server yang sedang dipakai, ingatkan cara baliknya dulu.**
- Sebelum menghapus, menimpa, atau mengganti nama file yang sudah ada: tunjukkan perubahannya dan tunggu konfirmasi.
- Di akhir tugas: sebutkan file yang dibuat/diubah, dan catat hasil sesi di `docs/devlog.md`.
- **README di semua folder ditulis dalam bahasa Inggris** (repo publik, gampang diikuti orang lain; sejak 15 Des 2026). Dokumen internal (`docs/catatan/`, devlog, ADR, PRD, isi `content/`) tetap bahasa Indonesia.
- Untuk konten: **tantang idenya**, jangan cuma mengiyakan. Editing adalah hambatan terbesar Raihan — rencana yang menambah kerjaan akan ditinggal.

## Peta repo

```
CLAUDE.md                 ← file ini
docs/catatan/             ← STATUS TERKINI (teknis.md, konten.md)
docs/PRD.md               ← spesifikasi produk (fitur, arsitektur, hardware, risiko)
docs/hardware/            ← pinout.md, power.md, bom.md
firmware/README.md        ← panduan build & flash firmware (ESP-IDF v6.1.1, bahasa Inggris)
docs/devlog.md            ← log harian
docs/decisions/           ← ADR 0001–0014 (catatan keputusan; jangan edit isi ADR lama, tulis ADR baru)
docs/sessions/            ← brief lintas proyek (plugin harga emas ⇄ Artharium)
docs/arsip/               ← dokumen lama, bukan acuan
firmware/xiaozhi-esp32/   ← submodule fork RaihanAlfarij/xiaozhi-esp32, branch kerja `speaker-ai`
firmware/modul-ac/        ← firmware modul AC workshop (ESP32 WROOM-32, PlatformIO, perangkat MCP di relay); token di src/secrets.h, di-ignore git
dist/                     ← image firmware rilis (.bin, SHA256SUMS, catatan rilis) — di-ignore git, diupload ke GitHub Releases
server/                   ← compose, Dockerfile, config contoh TANPA API key, plugin get_gold_price, layanan harga-emas, tes Gemini Live tes-live/, relay Gemini Live relay/ (otak yang dipakai sekarang, termasuk musik, lirik, tuning suara; lihat server/README.md)
hardware/                 ← skema wiring (schematics/wiring.svg + gen_wiring.py), foto (masih versi breadboard). enclosure/ kosong: Dexter di boks speaker Tunebox
content/plan.md           ← rencana konten ringkas
content/episodes/         ← brief, naskah VO, dan hasil tiap EP
content/arsip/            ← rencana & naskah konten lama, bukan acuan
content/kit-audio/        ← kit audio tetap (backsound + SFX, dicari Raihan; belum ada)
content/Footage/, content/Hasil/  ← media besar, di-ignore git (tidak ada cadangannya di GitHub)
content/_analisis-claude/ ← file kerja analisis, di-ignore git, boleh dihapus
content/Analisis konten/  ← screenshot Insight; belum di-ignore, jangan di-commit (repo publik)
.claude/skills/vo-dokumenter-capcut/  ← skill edit episode lewat file draft CapCut
```

## Aturan keras

- **API key & password tidak pernah masuk repo atau chat.** Tempatnya hanya di mini PC: `data/.config.yaml` (di-ignore lewat `**/.config.yaml`) dan `relay.env` untuk relay Gemini Live (dibuat `server/relay/buat_relay_env.py` tanpa menampilkan isi, izin 600, di-ignore lewat `*.env`; sejak 6 Des 2026).
- Backup firmware versi server resmi: `D:\VScode\esp-backup\xiaozhime-v2.6.0-hijason.bin` → pulihkan dengan `write-flash 0x0 <file>`.
- Build firmware hanya bisa di laptop Raihan (server Espressif diblokir dari workspace Claude). Perintah build yang terbukti jalan ada di `firmware/README.md` dan `docs/catatan/teknis.md`.
- **Jangan pindahkan atau ganti nama folder `content/Footage/EP #6` s.d. `EP #17`** — draft CapCut menyimpan path absolut ke situ, dan satu draft bisa mengambil dari banyak folder.
- **Jangan update CapCut** (sekarang 9.9.0 versi free, ter-update sendiri dari 9.8 pada 3 Des) — draft dari versi lebih baru bisa terenkripsi dan skill `vo-dokumenter-capcut` tidak bisa menulisnya. Hindari aset Pro (ekspor diblokir).
- Lingkungan: Windows, repo `D:\VScode\Speaker-AI-Esp32`, speaker di **COM5**, server = mini PC Ubuntu `ai-server` (SSH `ssh ai-server@10.42.0.1` lewat hotspot mini PC; IP LAN tetap `192.168.18.79` lewat DHCP reservation). Server jalan di `~/xiaozhi-server/` (salinan `server/` + `data/.config.yaml` berisi key + `harga-emas.env` berisi token); file dikirim dari laptop dengan `scp`.
