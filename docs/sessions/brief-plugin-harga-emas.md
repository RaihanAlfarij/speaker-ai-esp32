# Brief: plugin harga emas Artharium untuk Speaker AI

Disusun 5 Des 2026 dari kode Artharium: `HargaEmas.kt`, `BacaWebView.kt`, `PemantauHarga.kt`, `RekapEmas.kt`, `LayarDaftarHarga.kt`, `HANDOFF-M9.md`. Berkas `HargaEmas.kt` dan `BacaWebView.kt` dilampirkan bersama brief ini.

## Tujuan
Speaker AI bisa menjawab pertanyaan seperti "harga emas Antam hari ini berapa?" dengan angka yang sama seperti di aplikasi Artharium.

## Konsep
- **Speaker AI membaca situs harga sendiri, tidak lewat APK/HP.** Artharium tidak punya server harga. Sejak 12 Okt HP jadi satu-satunya pembaca, harga tidak dikirim ke server, dan Edge Function `ambil-harga` sudah dihapus.
- Plugin terdiri dari dua bagian: (1) **pengambil harga** yang menyimpan hasil ke cache lokal, (2) **tool untuk LLM** yang membaca cache itu.
- **Jalankan pengambil dari jaringan rumah** (PC atau Raspberry Pi), bukan VPS/cloud. Uji 10 Okt: dari server Supabase, Antam lalu UBS kena tantangan Cloudflare (403 "Just a moment..."). Dari rumah dengan User-Agent jujur bisa lolos.
- **Di luar cakupan:** isi koleksi emas pengguna. Data emas hanya ada di HP (`emas.db`), jadi pertanyaan "emasku sekarang nilainya berapa" belum bisa dijawab di versi ini.

## 1. Halaman yang dibaca

| Merek | Alamat | Cara baca | Isi |
|---|---|---|---|
| Antam | `https://logammulia.com/harga-emas` dan `https://logammulia.com/simulasi` | **Perlu peramban.** Sejak situs baru 26 Okt, angka harga diisi JavaScript dari API bersandi; alamat lama `/id/harga-emas-hari-ini` dijawab 403 | Tabel "Emas Batangan" 0,5–1000 g + "Terakhir diperbarui: <hari, tgl> \| <jam> WIB". Buyback per gram ada di `/simulasi` ("Jual/Buyback (gr)"), sama untuk semua pecahan |
| UBS | `https://ubslifestyle.com/harga-buyback-hari-ini/` | HTML biasa | Per berat: "Harga Beli" dan "Harga Jual (Buyback)". Hanya tanggal; jam di halaman (`id="clock"`) = jam halaman dibuka, bukan jam pembaruan |
| Galeri24 | `https://galeri24.co.id/harga-emas` | HTML biasa, tanpa tantangan Cloudflare | Bagian `GALERI 24`, `ANTAM`, `UBS`: berat, harga jual, buyback. Tanggal dari "Diperbarui <hari>, <tgl>" |
| Emasku | `https://hrtagold.id/api/v1/brandings/price/daily` | JSON yang dipakai halaman `hrtagold.id/en/gold-price` sendiri (bukan layanan resmi untuk umum) | Seri Gold & Prime: `gramasi`, `price`, `buyback_price`, `created_at` (waktu lengkap) |
| BSI | `https://www.bankbsi.co.id/` | **Perlu peramban** (pemeriksaan JavaScript Imperva; muatan pertama sering berhenti di halaman pemeriksaan) | Bagian "Info Emas", hanya 1 g. Berat lain = harga 1 g × berat (1, 2, 3, 5, 10, 25, 50, 100 g) |

**Urutan saran:**
- **Tanpa peramban** (perangkat ringan): Galeri24 (sekaligus memuat Antam dan UBS) + UBS + Emasku. Antam yang diambil dari Galeri24 berstatus cadangan, jadi jawaban harus menyebut "harga Antam di Galeri24".
- **Dengan Chromium headless** (mis. Playwright di PC/RPi): tambah Antam resmi dan BSI, memakai JavaScript yang sama dengan aplikasi.

## 2. Kolom yang diambil

Simpan per baris, meniru `HargaTersimpan` di aplikasi:
`merek, seri, berat_mg, harga_jual, harga_buyback, tanggal_sumber (YYYY-MM-DD), waktu_sumber (ISO, bila situs memberi jam), sumber_url, diambil_pada, cadangan`

Pemetaan kolom (penting, nama di situs bisa terbalik):
- **Antam:** `harga_jual` = kolom **Harga Dasar**, bukan kolom "+PPh 0,25%". `harga_buyback` = buyback per gram × berat.
- **UBS:** "Harga Beli" (pembeli membeli dari UBS) → `harga_jual`; "Harga Jual (Buyback)" → `harga_buyback`.
- **BSI:** "Beli" → `harga_jual`; "Jual" → `harga_buyback`.
- **Galeri24, Emasku:** harga jual → `harga_jual`, buyback → `harga_buyback`.

Cara menjawab:
- Sebut harga jual (harga dasar), buyback, dan tanggal/jam sumber.
- Pajak hanya disebut bila ditanya ("kalau beli bayar berapa").
- Di aplikasi, nilai aset memakai **buyback** sebagai bawaan (Acuan BUYBACK, keputusan 10 Okt). Pakai acuan yang sama bila nanti fitur nilai koleksi ditambahkan.

## 3. Seberapa sering mengambil data

Fakta dari aplikasi:
- Antam memperbarui harga sekitar 08.20–08.40 WIB (akhir pekan bisa sekitar 06.30).
- Aplikasi membaca tiap sumber paling sering 10 menit sekali (`JEDA_HP_MS`), dan pemeriksaan latar Antam tiap 10 menit pada 06.00–10.00 WIB.
- Tulisan "Diperbarui" berwarna jingga bila belum berhasil diperbarui lebih dari 6 jam (`BATAS_SEGAR_MS`).

Saran untuk Speaker AI:
- **Terjadwal:** tiap 10 menit pada 06.00–10.00 WIB, berhenti per sumber setelah dapat harga bertanggal hari ini.
- **Saat ditanya:** ambil ulang hanya bila percobaan terakhir sumber itu lebih dari 10 menit lalu. Jangan mengambil di setiap pertanyaan.
- **Bila gagal:** jawab dari cache dan sebut tanggal/jam sumbernya. Bila belum berhasil lebih dari 6 jam, katakan datanya mungkin belum terbaru.
- **Riwayat:** simpan satu baris per varian per tanggal sumber, untuk menjawab "naik/turun berapa dari kemarin".

## 4. Kode yang bisa dipakai ulang

Semua di `HargaEmas.kt` (Kotlin, nomor baris per 5 Des 2026). Bila Speaker AI bukan JVM, logikanya dipindah ke bahasa Speaker; JavaScript untuk Antam dan BSI bisa dipakai apa adanya (mis. lewat `page.evaluate` di Playwright).

| Bagian | Baris | Isi |
|---|---|---|
| `unduh()` | 151–167 | User-Agent jujur, timeout 15 dtk, judul "Just a moment" / "Attention Required" = tantangan Cloudflare → anggap gagal |
| `rupiah()` | 169 | Teks harga → angka (ambil digit saja) |
| `BULAN`, `tanggalId()` | 284–292 | "Senin, 12 Oktober 2026" → tanggal |
| `wajar()` + syarat ≥ 5 baris | 141–147, 127 | Harga per gram 500 rb–20 jt, buyback tidak melebihi harga jual |
| UBS | 263–279 | Regex tabel + tanggal format Inggris `d MMMM yyyy` |
| Galeri24 | 283–312 | Potong per `<div id="GALERI 24">`, `ANTAM`, `UBS`; sel `whitespace-nowrap w-fit` berurutan berat / jual / buyback |
| Emasku | 316–340 | Skema JSON |
| Antam (perlu peramban) | 181–242 | `JS_ANTAM_TABEL` dipanggil dengan `(false)` (tanpa grafik), `JS_ANTAM_BUYBACK`, lalu pengurai |
| BSI (perlu peramban) | 346–372 | `JS_BSI` lalu pengurai |
| `susunTabel()` | 95–110 | Aturan cadangan: pakai sumber resmi; pakai Galeri24 hanya bila sumber resmi kosong atau tanggalnya lebih lama, dengan label cadangan |

Pola peramban di `BacaWebView.kt`: buka halaman, jalankan JS tiap 1 dtk sampai hasilnya tidak kosong, muat ulang sekali bila belum terbaca setelah 11 pemeriksaan (Antam: 25), batas 40 dtk. Hanya domain situs itu yang dimuat; gambar dan domain pihak ketiga diblokir. JS Antam baru mengembalikan teks bila isinya sama pada dua pemeriksaan berturut-turut, karena sebelum data datang "Terakhir diperbarui" berisi jam saat halaman dibuka.

**Tidak bisa dipakai:** Edge Function `ambil-harga` (TypeScript). Folder `Backend` bukan repo git dan berkasnya sudah dipindah ke Recycle Bin pada 12 Okt. Isinya juga sudah tertinggal (belum mengenal situs Antam baru).

## Aturan sumber (warisan Artharium)
- Jangan menembus blokir situs (proxy atau menyamar sebagai peramban). Pakai User-Agent jujur, mis. `SpeakerAI/<versi> (harga emas pribadi)`.
- Jeda minimal 10 menit per sumber.
- Struktur situs terakhir terbukti di aplikasi akhir Okt 2026. Cek ulang tiap pengurai sebelum dipakai.

## Antarmuka tool (usulan)
`cek_harga_emas(merek="antam", gram=1)` mengembalikan:
`{merek, seri, gram, harga_jual, harga_buyback, tanggal_sumber, waktu_sumber, sumber_url, cadangan, perubahan_harian, diambil_pada}`

Contoh jawaban: "Antam 1 gram hari ini Rp…, buyback Rp…, per pukul 08.30 tadi. Naik Rp… dari kemarin."

## Pertanyaan terbuka untuk sesi Speaker AI
1. Speaker AI jalan di perangkat apa (ESP32, Raspberry Pi, atau PC) dan memakai bahasa apa? Ini menentukan bisa memakai peramban headless atau tidak.
2. Perlu harga Antam resmi dari logammulia.com (butuh Chromium), atau cukup harga Antam di Galeri24?
