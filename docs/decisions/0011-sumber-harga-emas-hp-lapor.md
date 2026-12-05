# 0011 — Sumber harga emas: HP melapor ke server rumah

- **Tanggal:** 2026-12-05
- **Status:** Diterima
- **Melengkapi:** [0010](0010-tujuan-server-sendiri.md) poin 3 (patokan harga emas Antam 1 gram = situs resmi Logam Mulia). Patokan itu tetap.

## Konteks

- Langkah 8 (plugin info terkini). Uji 5 Des 2026 dari mini PC:
  - `logammulia.com/id/harga-emas-hari-ini` (alamat lama) dan `logammulia.com/harga-emas` (situs baru sejak 26 Okt) dijawab **403 Access Denied oleh Akamai**, baik lewat `curl` maupun Chromium tanpa layar (Playwright) dengan User-Agent jujur.
  - Antam tidak menyediakan API untuk developer (dicek Raihan).
  - Aplikasi Artharium (proyek Brankas Mini LM) membaca situs yang sama lewat **WebView di HP** dan diterima. Artharium tidak punya server harga (HP satu-satunya pembaca sejak 12 Okt).
  - `galeri24.co.id/harga-emas` terbaca biasa dari server, tetapi harga **Antam di Galeri24 ≠ harga dasar Logam Mulia** (5 Des: Rp2.579.000 vs Rp2.540.000 untuk 1 g).
- Aturan sumber warisan Artharium: tidak menembus blokir (tidak menyamar sebagai peramban, tidak lewat proxy), identitas jujur, jeda minimal 10 menit per situs.

## Keputusan

1. **Layanan `harga-emas` di mini PC** (container terpisah, `server/harga-emas/`) jadi **pusat data harga** dengan database SQLite di mini PC. Tidak ada database cloud baru.
2. **Harga resmi Antam masuk lewat laporan HP**: Artharium, setelah membaca Logam Mulia, mengirim tabelnya ke `POST /lapor` (token rahasia, hanya di mini PC & HP) saat HP berada di jaringan rumah.
3. **Server tidak membaca Logam Mulia sendiri secara terjadwal.** Situs yang menolak tidak dicoba ulang otomatis selama 12 jam.
4. **Galeri24 dibaca server** (terjadwal) sebagai **cadangan** yang selalu diberi label "harga Antam di Galeri24", plus merek Galeri24 & UBS.
5. Speaker menjawab lewat plugin `get_gold_price` yang mengirim kalimat jadi langsung ke suara (tanpa LLM kedua) — angka tidak bisa dikarang LLM.
6. Artharium nantinya juga membaca Galeri24/UBS dari server (`GET /harga/semua`) saat di rumah.
7. Payoff EP 09 tetap **angka = situs resmi Logam Mulia** → menunggu Artharium bisa melapor (opsi "payoff pakai Galeri24" ditolak Raihan 5 Des).

## Konsekuensi

- Harga resmi hari itu hanya masuk bila HP sempat membaca **dan** berada di WiFi rumah. Penghemat baterai Android bisa menunda pembacaan latar → paling buruk aplikasi dibuka sekali tiap pagi. Bila belum masuk, speaker jujur: "harga resmi hari ini belum masuk" + cadangan Galeri24 berlabel.
- HP di luar rumah baru bisa melapor setelah Tahap 2 server (Cloudflare Tunnel). Sambungan sekarang HTTP polos di LAN; Android perlu izin cleartext khusus alamat mini PC.
- Dua proyek terikat lewat kontrak data (`versi_api` 1). Format diubah = naikkan versi. Brief: `docs/sessions/Brief Artharium - lapor harga ke server Speaker AI.md`.
- Opsional nanti: server "mencolek" HP lewat FCM (sudah dipakai Artharium lewat Supabase) supaya pembacaan pagi tidak tertunda.
- IP LAN mini PC harus tetap (DHCP reservation di router).
