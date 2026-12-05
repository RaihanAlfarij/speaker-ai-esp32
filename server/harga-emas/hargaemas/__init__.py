"""Layanan harga emas pribadi untuk Speaker AI (Dexter).

Membaca harga emas batangan dari situs penjualnya, menyimpannya di SQLite, dan
menyediakannya lewat HTTP untuk plugin get_gold_price di xiaozhi-esp32-server.
Sumber utama Antam = logammulia.com (perlu Chromium tanpa layar); cadangan = galeri24.co.id.
Cara kerja dirujuk dari aplikasi Artharium (HargaEmas.kt, BacaWebView.kt), ditulis ulang di Python.
"""
VERSI = "0.2.0"
