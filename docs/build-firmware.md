# Build firmware sendiri — xiaozhi-esp32

Tujuan: dari toolchain kosong sampai dapat firmware hasil build sendiri yang **perilakunya sama** dengan firmware xiaozhi.me yang sekarang jalan di speaker. Belum dimodifikasi apa-apa — modifikasi baru dimulai setelah ini terbukti jalan.

Diverifikasi dari source submodule **v2.6.0** pada 22 Nov 2026.

---

## 0. Prasyarat

| Hal | Nilai |
|---|---|
| ESP-IDF | **v6.1.1** (source butuh ≥ 6.0.1; IDF 5.x tidak didukung) |
| Target chip | `esp32s3` |
| Path repo | `D:\VScode\Speaker-AI-Esp32` — **tanpa spasi**, wajib |
| Long path | `git config --global core.longpaths true` |
| Ruang disk | ≥ 15 GB |

**Sebelum flash hasil build sendiri:** simpan dulu `merged-binary.bin` dari xiaozhi.me yang sekarang jalan, di luar repo. Itu jalan pulang kalau build sendiri bermasalah.

---

## 1. Pasang ESP-IDF lewat EIM

Cara resmi sejak IDF v6.0 adalah **EIM (ESP-IDF Installation Manager)** — bukan "IDF Windows Installer" lama.

1. VS Code → Extensions (`Ctrl+Shift+X`) → cari **ESP-IDF** (publisher: Espressif Systems) → Install.
   *Versi extension-nya v2.3.x. Itu versi plugin, bukan versi ESP-IDF — jangan cari "v6.1" di marketplace.*
2. `F1` → `ESP-IDF: Configure ESP-IDF Extension` → EIM terbuka → **Start Installation**.
3. Di EIM:
   - Versi: **v6.1.1**
   - Install path: **`C:\Espressif`** (jangan folder berspasi / OneDrive / drive eksternal)
   - Target: centang **ESP32-S3 saja** (default "semua target" bikin download berkali-kali lebih besar)
4. Restart VS Code.

---

## 2. Uji toolchain dulu — jangan langsung xiaozhi

1. `F1` → `ESP-IDF: Show Examples Projects` → `get-started` → **hello_world** → simpan di folder tanpa spasi (mis. `D:\esp-test\hello_world`)
2. Set target: **esp32s3**
3. Build

Harus selesai tanpa error. **Jangan di-flash** — speaker masih pakai firmware xiaozhi.me.

Kalau gagal di sini, masalahnya toolchain, bukan xiaozhi. Jauh lebih gampang dilacak daripada gagal di tengah build xiaozhi yang ratusan komponen.

---

## 3. Build xiaozhi — pakai `scripts/build.py`

Source punya skrip build resmi yang mengurus pemilihan implementasi + model wake word otomatis. **Pakai ini, bukan menuconfig manual**, kecuali untuk hal yang tidak dia tangani.

Buka terminal ESP-IDF (`F1` → `ESP-IDF: Open ESP-IDF Terminal`):

```
cd firmware/xiaozhi-esp32
python scripts/build.py --list-boards
python scripts/build.py --list-languages
```

Cari board `bread-compact-wifi` dan locale Indonesia (`id-ID`).

### 3a. Opsi board (OLED SH1106)

```
python scripts/build.py --list-boards --json
```

Cari key opsi untuk varian `bread-compact-wifi` yang mengatur tipe OLED, lalu lewatkan ke `--build-options-json`.

Kalau tipe OLED **tidak** muncul sebagai opsi di situ, set manual lewat `idf.py menuconfig` → **Xiaozhi Assistant** → **OLED Type** → `SH1106 128*64`.

> Default-nya `OLED_SSD1306_128X32`. Kalau lupa diubah, OLED tampil "semut" persis seperti waktu pakai firmware rilis GitHub.

### 3b. Wake word — baca ini sebelum kecewa

`wn9_hijason_tts2` (yang sekarang jalan) **tidak ada di source**. Itu model dari firmware builder xiaozhi.me. Daftar model yang betul-betul tersedia dibaca dari komponen ESP-SR, dan komponen itu baru ada setelah dependency di-resolve:

```
idf.py set-target esp32s3
idf.py reconfigure
python scripts/build.py --list-wake-words
```

Lalu:

- **Kalau `wn9_hijason...` ada di daftar** → `--wake-word wn9_hijason_tts2`, identik dengan sekarang.
- **Kalau tidak ada** → jangan dipaksakan di build pertama. Pakai `--wake-word hiesp` (default untuk non-Mandarin) supaya build pertama tetap terbukti jalan. "Hi, Jason" dikejar belakangan lewat:
  - **MultiNet custom wake word:** `CONFIG_USE_CUSTOM_WAKE_WORD` + `CUSTOM_WAKE_WORD` (frasa bebas) + `CUSTOM_WAKE_WORD_THRESHOLD` (default 20 %, makin kecil makin sensitif). Lebih rawan salah picu daripada WakeNet.
  - Atau tetap pakai binary xiaozhi.me khusus untuk wake word, dan build sendiri untuk yang lain.

**Target build pertama = nyala, OLED benar, bisa ngobrol.** Wake word bukan syarat lulus.

### 3c. Perintah build

```
python scripts/build.py bread-compact-wifi --language id-ID --wake-word <model>
```

---

## 4. Yang harus dicek di menuconfig (kalau build manual)

`idf.py menuconfig` → menu **Xiaozhi Assistant**:

| Opsi | Default di source | Harus jadi |
|---|---|---|
| Board Type | `BREAD_COMPACT_WIFI` (sudah default untuk S3) | biarkan |
| Default Language | `LANGUAGE_EN_US` | **`LANGUAGE_ID_ID`** |
| OLED Type | `OLED_SSD1306_128X32` | **`OLED_SH1106_128X64`** |
| Wake Word Implementation Type | **Disabled** | **`USE_AFE_WAKE_WORD`** |

Catatan `USE_AFE_WAKE_WORD` ("Wakenet model with AFE"): butuh ESP32-S3/P4/S31 **dan PSRAM** — N16R8 punya 8 MB ✓. Ini varian yang pakai AFE (noise suppression, AGC, dan menurut help-nya "support AEC if available"). Varian inilah yang bikin wake word lebih tahan jarak dibanding varian tanpa AFE.

Sekalian pastikan di luar menu Xiaozhi:
- PSRAM aktif (`CONFIG_SPIRAM=y`), mode octal
- Flash size **16 MB**

Dua opsi yang **belum** diubah sekarang, dicatat untuk nanti:
- `WAKE_WORD_DETECTION_IN_LISTENING` (default `n`) — kalau `y`, wake word tetap aktif saat mode mendengar, jadi percakapan bisa disela. Ini yang nanti dipakai untuk barge-in.
- `SEND_WAKE_WORD_DATA` (default `y`) — kirim potongan audio wake word ke server sebagai pesan pertama.

---

## 5. Flash & verifikasi

```
idf.py -p COM<x> flash monitor
```

Lulus kalau:

- [ ] Boot tanpa panic / reboot loop
- [ ] OLED tampil bersih (status bar, wajah, teks) — bukan "semut"
- [ ] Tersambung WiFi, teks UI Bahasa Indonesia
- [ ] Bisa ngobrol (minimal push-to-talk touch 1)
- [ ] Log serial: `>>` (STT) dan `<<` (jawaban) muncul

Semua ✓ → toolchain, source, dan config sehat. Baru mulai modifikasi (OLED custom dulu).

---

## 6. Kalau gagal

| Gejala | Kemungkinan |
|---|---|
| Error path terlalu panjang | `core.longpaths` belum diaktifkan |
| Gagal download komponen | `components.espressif.com` tidak bisa diakses dari jaringan itu |
| OLED "semut" | OLED Type masih SSD1306 |
| Wake word tidak muncul di daftar | Model tidak tersedia di ESP-SR — lihat 3b |
| Gagal `Connect` saat flash | Tahan tombol BOOT selama proses Connect |
| Build error setelah ganti config | `idf.py fullclean` lalu build ulang |
