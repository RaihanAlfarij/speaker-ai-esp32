# Hari ke-2 — LOG #002: Minta AI bantu merancang speaker AI

- **Tanggal sesi:** 17 November 2026
- **Fase teknis:** 0 (persiapan)
- **Format:** LOG — ngomong ke kamera ala vlog Deon di film *Chappie* + B-roll rekam layar
- **Status:** ⬜ rekam · ⬜ edit · ⬜ posting (IG / Shorts / TikTok)

## Apa yang dikerjakan hari ini
- Menyusun rencana proyek bareng Claude: PRD (fitur, komponen, pinout, roadmap), struktur folder, repo GitHub.
- Firmware base: fork **xiaozhi-esp32** (open-source, MIT) sebagai submodule.

## Momen kunci
- **Kabar kurang enak:** fitur "nyambung ke speaker Bluetooth lain" ternyata nggak bisa di ESP32-S3 (cuma punya BLE, nggak ada Bluetooth Classic) → ditunda. Ini bahan "jujur" yang bagus.
- Repo pertama ter-push ke GitHub.

---

## Hook (0–3 detik) — pilih satu
1. ⭐ **(Rekomendasi)** Wajah: *"Log hari ke-2. Hari ini aku minta AI… buat bantu ngerancang speaker AI."*
2. Rekam layar chat dengan Claude bergulir cepat, suara: *"Aku minta AI bantu bikin… AI."* → potong ke wajah: *"Log hari ke-2."*
3. Wajah: *"Satu fitur yang aku pengen ternyata nggak bisa. Log hari ke-2."* (mulai dari masalah)

## Naskah ngomong (±35–40 dtk)

> Rekam per segmen (S1–S4). Bagian [kurung siku] = sesuaikan.

**S1 — Buka** *(wajah, HP 2)*
> *(tangan merapikan HP)*
> "Oke. Log hari ke-2.
> Hari ini aku minta AI… buat bantu ngerancang speaker AI."

**S2 — Status** *(suara jalan terus, gambar = rekam layar)*
> "Aku ceritain mau bikin apa — terus kita susun rencananya bareng:
> fitur apa aja, komponen, pin-pinnya, sampai urutan kerjanya.
> Firmware-nya aku pakai yang open-source, namanya xiaozhi — nanti aku modif sendiri.
> Semuanya aku taruh di GitHub."

**S3 — Jujur** *(kembali ke wajah)*
> "Ternyata ada satu fitur yang nggak bisa:
> chip-nya nggak bisa nyambung ke speaker Bluetooth lain. Jadi… ditunda dulu.
> Di kertas sih rencananya rapi. Begitu mulai nyolok kabel… kita lihat."

**S4 — Pamit** *(wajah)*
> "Besok: mulai rakit di breadboard.
> Oke. Sampai nanti."
> *(tangan meraih HP → stop rekam)*

### Versi poin
1. Log hari ke-2 — AI bantu merancang speaker AI
2. Rencana: fitur, komponen, pin, urutan kerja; firmware xiaozhi; GitHub
3. Ada fitur yang nggak bisa (Bluetooth ke speaker lain) → ditunda
4. Besok: rakit di breadboard

## Rencana video (±40 dtk, 9:16)

| Bagian | Durasi | Klip / angle | Teks layar | Suara |
|---|---|---|---|---|
| Hook | 0–4 dtk | HP 2 wajah (S1) | `LOG #002 · 17.11.2026` | S1 |
| Rencana | 4–20 dtk | Rekam layar: chat Claude → PRD (gulir tabel fitur & pinout) → folder proyek | Label kecil: `PRD` · `PINOUT` · `ROADMAP` | S2 |
| GitHub | 20–24 dtk | Rekam layar: halaman repo + riwayat commit | `firmware: xiaozhi-esp32 (open-source, MIT)` | S2 (lanjut) |
| Jujur | 24–33 dtk | HP 2 wajah (S3); sisipkan 1–2 dtk layar bagian "Bluetooth ditunda" | `❌ Bluetooth ke speaker lain — ditunda` | S3 |
| Penutup | 33–40 dtk | HP 2 wajah (S4), tangan meraih kamera | `Besok: rakit di breadboard` | S4 |

- Rekam layar di laptop horizontal → di CapCut **zoom/crop ke bagian yang dibaca** (jangan tampilkan layar penuh kecil-kecil di frame 9:16).
- Auto-caption + stempel log sama seperti Hari 1 supaya seri konsisten.

## Shot list (urutan REKAM)

| # | Kamera | Shot | Catatan |
|---|---|---|---|
| 1 | Laptop | Chat dengan Claude di Project "Speakers Esp32 AI based" — gulir pelan | Zoom browser 125–150 %, F11 (layar penuh) |
| 2 | Laptop | Dokumen PRD: gulir ke tabel fitur, pinout, roadmap | Berhenti 2 dtk di tiap tabel |
| 3 | Laptop | Bagian PRD "Ditunda — Bluetooth" | Untuk sisipan S3 |
| 4 | Laptop | Folder proyek di VS Code / Explorer (content, docs, firmware, server) | |
| 5 | Laptop | GitHub `RaihanAlfarij/speaker-ai-esp32`: halaman depan + daftar commit | |
| 6 | HP 2 | Dari belakang bahu: tangan mengetik / menggulir di laptop | B-roll "vlog", 5–10 dtk, opsional |
| 7 | HP 2 wajah | S1 → S4, 2–3 take per segmen | Rekam terakhir |

**Alat rekam layar:** Snipping Tool (Win + Shift + R) bisa merekam area tertentu termasuk desktop/Explorer; Xbox Game Bar (Win + Alt + R) hanya merekam satu aplikasi (tidak bisa desktop/Explorer); OBS untuk kontrol penuh.

## Checklist sebelum rekam
**Privasi layar (paling penting hari ini)**
- [ ] Sidebar claude.ai **ditutup** — daftar chat & project lain jangan terlihat
- [ ] Nama/email akun di pojok claude.ai & GitHub tidak terbaca (tutup menu, atau blur saat edit)
- [ ] Tab browser lain ditutup, bookmark bar disembunyikan
- [ ] Notifikasi Windows dimatikan (Focus / Jangan Ganggu), WhatsApp Desktop & email ditutup
- [ ] Tidak ada API key, password WiFi, `.config.yaml`, token di layar mana pun
- [ ] Kalau repo GitHub masih **private**, jangan janjikan link di caption dulu

**HP 2 (wajah) & suara** — sama seperti Hari 1:
- [ ] Kamera depan, 1080p/4K 30 fps, setinggi mata, ±50–70 cm, AE/AF lock
- [ ] Cahaya dari depan-samping; kipas/AC mati sebentar
- [ ] Naskah di laptop dekat HP, lihat ke lensa
- [ ] Mode pesawat + Jangan Ganggu, baterai & memori cukup

**Konsistensi seri**
- [ ] Posisi kamera wajah, pencahayaan, & latar sama dengan Hari 1 (biar terasa "log" yang sama)

## Caption

**Instagram Reels**
```
LOG #002 — hari ke-2 bikin speaker AI dari nol.

Hari ini aku minta AI (Claude) bantu ngerancang… speaker AI.
Kita susun rencananya bareng: fitur, komponen, pinout, sampai urutan kerja. Firmware-nya pakai xiaozhi-esp32 (open-source, MIT) yang nanti aku modif sendiri.

Kabar kurang enaknya: ESP32-S3 nggak punya Bluetooth Classic, jadi fitur nyambung ke speaker Bluetooth lain harus ditunda dulu.

Besok: mulai rakit di breadboard.
Kalian pernah pakai AI buat bantu proyek elektronik? 👇

#speakerAI #ESP32 #ESP32S3 #buildinpublic #xiaozhi #opensource #claudeai #diyelectronics #makerindonesia #iot #artificialintelligence #techvlog
```

**TikTok**
```
Log hari ke-2: minta AI bantu ngerancang speaker AI 🤖📋 Tapi ada 1 fitur yang ternyata nggak bisa…
#speakerAI #ESP32 #buildinpublic #AI #fyp
```

**YouTube Shorts**
- Judul: `LOG #002 — Minta AI Rancang Speaker AI (Hari ke-2) #shorts`
- Deskripsi: 2 kalimat pertama caption IG + `Firmware: xiaozhi-esp32 (MIT)` + `#shorts #ESP32 #speakerAI`

## File footage
- `20261117_layar_claude-chat.mp4`
- `20261117_layar_prd.mp4`
- `20261117_layar_folder.mp4`
- `20261117_layar_github.mp4`
- `20261117_close_ngetik.mp4`
- `20261117_wajah_log002-s1.mp4` … `-s4.mp4`

## Checklist sebelum posting
- [ ] Putar ulang tiap klip layar frame demi frame: tidak ada nama/email/chat lain/API key
- [ ] Atribusi xiaozhi-esp32 (MIT) ada di caption/deskripsi
- [ ] Ejaan auto-caption sudah dicek
- [ ] Catat di `docs/devlog.md` + isi link di bawah

## Link post
- IG: 
- Shorts: 
- TikTok: 
