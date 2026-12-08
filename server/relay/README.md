# Relay Gemini Live ↔ speaker xiaozhi

Jembatan antara speaker (firmware xiaozhi, protokol WebSocket xiaozhi) dan **Gemini Live**: satu model yang
langsung mendengar dan menjawab dengan suara, plus Google Search. Menggantikan rantai lama
Groq Whisper → Gemini teks → Edge TTS (±8–12 dtk) dengan satu sambungan (uji 6 Des: suara pertama ±2,6 dtk).

**Asal kode:** salinan [5ch4um1/xiaozhi-server-nodejs](https://github.com/5ch4um1/xiaozhi-server-nodejs)
("Xiaozhi Universal Relay", nama paket `parrot`), commit `e60ce48` (6 Des 2026), lisensi MIT. Lisensi asli ada di
[`LICENSE`](LICENSE), README aslinya di [`README.upstream.md`](README.upstream.md). Disarankan penonton EP 08.

## Yang diubah dari aslinya (tanda `[Raihan]` di kode)
| File | Perubahan | Alasan |
|---|---|---|
| `providers/gemini.js` | Tambah tool `googleSearch` di samping tool MCP perangkat | Aslinya tidak bisa cari info terkini (harga emas, berita) |
| `providers/gemini.js` | Versi API dikunci `v1beta` | Live hanya dilayani v1beta/v1alpha; v1 → HTTP 404 (uji 6 Des) |
| `providers/gemini.js`, `app.js` | Kata kunci Google dicatat di log (`Google Search: ...`) | Bukti model benar-benar mencari |
| `app.js` | `timezone_offset` 28800 → **420** (menit, WIB) | Firmware membaca satuan **menit** (`ota.cc`); 28800 = 20 hari |
| `app.js` | Persona bawaan Bahasa Indonesia (sama dengan server xiaozhi) + tanggal & jam WIB ditempel tiap sesi | Model Live tidak tahu tanggal hari ini |
| `app.js`, `providers/config.js` | Suara bawaan **Achird**; daftar 30 suara; model 2.0 (sudah mati) diganti 3.8 Live | Pilihan Raihan 6 Des |
| `app.js` | Log level `info` (aslinya `debug`), token perangkat tidak dicetak saat gagal login | Log bisa terekam saat bikin konten |
| `app.js` | Password dashboard tanpa bawaan `admin`; kosong = login ditolak | Keamanan |
| `app.js` | CORS untuk `/xiaozhi/ota`; `device-id` & `authorization` boleh lewat URL | Supaya halaman tes xiaozhi di browser laptop bisa dipakai |
| `app.js`, `Dockerfile` | `devices.json` & `mcp_devices.json` di `/app/data` (volume `relay-data`) | Data perangkat awet saat container dibangun ulang |
| `buat_relay_env.py` (baru) | Bikin `relay.env` tanpa menampilkan rahasia | Aturan key repo |
| `app.js` | **Rekaman wake word tidak diteruskan ke Gemini**: audio sebelum pesan `listen` pertama (dan setelah `abort` karena wake word) dibuang, dilepas otomatis setelah 3 dtk | Firmware (`SEND_WAKE_WORD_DATA=y`) mengirim rekaman "Hi, Jason" sekaligus sebelum `listen detect` → salah transkrip (huruf Thai), dipecah VAD jadi 2 ucapan (jawaban terpotong sendiri), sapaan makan 3,8–6,2 dtk. 8 Des |
| `app.js` | Aturan bisu dipersempit: transkrip berhuruf asing (Jepang/Thai) **tidak** lagi dianggap bunyi; gumaman Jepang/Korea (うん, 음, …) tetap | Ucapan pendek Raihan sering salah tebak bahasa ("iya iya" → いいよ) lalu jawabannya dibisukan → Dexter diam. 8 Des |
| `app.js` | **Abort dari perangkat** (wake word / tombol saat Dexter bicara) tidak lagi diteruskan ke Gemini sebagai `turnComplete` kosong; sisa jawaban dibuang di relay (suara + subtitle), ucapan user berikutnya memotong jawaban Gemini lewat `activityStart` | Gemini menolak `turnComplete` kosong saat sedang menjawab/googling (`1007 invalid argument`) → sesi mati, speaker putus ±10 dtk (uji 8 Des, 2×). 8 Des |
| `app.js` | Tool lokal **`akhiri_percakapan`** + aturan di persona: user jelas mengakhiri obrolan ("udah", "tutup mic", "dadah") → pamitan diputar sampai habis (satu kali saja; pamitan kedua dibuang, pamitan tidak ikut dibisukan) → sambungan ditutup, speaker siaga (log `Sesi ditutup: user mengakhiri obrolan`) | Setara server resmi ("Udah, tutup mic" menutup sesi, rekaman before 3 Des). Uji pertama 8 Des: pamit dua kali + jeda ±2 dtk + perangkat lambat melepas → diperbaiki |
| `app.js` | **Muka OLED Dexter**: relay mengirim pesan xiaozhi `{"type":"llm","emotion":...}` — `thinking` saat VAD relay mendeteksi user selesai ngomong; `neutral` saat suara jawaban mulai, user ngomong lagi, atau giliran dibisukan; `happy` saat subtitle yang sedang diucapkan berisi kata ceria (`RELAY_SENYUM_KATA` + tawa haha/hehe/wkwk) atau saat pamitan (`akhiri_percakapan`). Log `Muka OLED: ...` | Firmware tidak punya keadaan "mikir" (tetap `listening` sampai suara jawaban datang). Kata kunci Google baru sampai ±10 dtk setelah jawaban mulai (log 8 Des), jadi googling ikut muka mikir. Butuh firmware muka Dexter (`dexter_display.cc`). 8 Des |
| `app.js` | **Kunci mikir** (`RELAY_KUNCI_MIKIR`): setelah VAD relay memutuskan user selesai ngomong, bunyi/ucapan baru diabaikan sampai suara jawaban keluar (maks `RELAY_KUNCI_MIKIR_MAKS_MS`). Jawaban yang sempat dipotong lalu dijawab ulang atas gabungan ucapan **tidak** dibisukan | Uji 8 Des 22.55: bunyi 0,6 & 0,4 dtk saat Dexter googling memotong jawaban dua kali; sisa gilirannya cuma `<noise>` → jawaban benar (sutradara Avengers: Doomsday) dibisukan. Keputusan Raihan: ucapan yang terpotong karena dia diam = tanggung jawab dia, Dexter tetap menjawab (atau bilang kurang jelas). 8 Des |
| `app.js` | **Ingatan Dexter** (`RELAY_INGATAN`): giliran yang diputar (dengar + jawab) dikumpulkan per sesi; saat sesi ditutup, transkripnya diringkas `RELAY_INGATAN_MODEL` (teks, 1 panggilan) jadi 0–5 catatan bertanggal di `/app/data/ingatan/<mac>.json` (volume `relay-data`), lalu ditempel di bawah prompt tiap sesi baru. Log `Ingatan: ...` | Raihan ingin Dexter ingat obrolan sebelumnya (server resmi xiaozhi punya memori pengguna). Uji 23.07: tanpa ingatan, Dexter mengarang ("rencana liburan lu"). 8 Des |
| `app.js` | Aturan percakapan: kepotong/kurang jelas → minta diulang, jangan menebak; yang diingat hanya yang ada di bagian ingatan, selain itu bilang nggak ingat; jangan mengaku melakukan aksi tanpa tool yang berhasil | Uji 8 Des: Dexter mengarang ingatan & aksi ("gue cek WiFi… lancar jaya"). 8 Des |
| `app.js` | **Derau = persentil 20** rms frame saat diam (±6 dtk terakhir), bukan rata-rata bergerak frame di bawah ambang; kunci mikir hanya setelah ucapan ≥ `RELAY_KUNCI_MIKIR_MIN_MS`; aturan: jangan ucapkan keterangan dalam kurung | Uji 8 Des 23.09: suara pelan/jauh ikut terhitung derau → derau 1.109, ambang 2.773 (derau AC asli ±330) → Raihan harus teriak. Simulasi: kalimat pelan tertangkap 1/8 → 8/8. Uji 9 Des 00.12: sisa bunyi "ting" 0,2 dtk mengunci → kalimat pertama diabaikan; Dexter mengucapkan "(Tidak ada respon…)". 9 Des |
| `app.js` | Gumaman `嗯` ikut daftar bisu; peringatan "MCP tools not discovered" dibatalkan begitu tool perangkat sudah terdaftar | Uji 9 Des 00.28: Dexter menjawab gumaman `嗯`; peringatan MCP tetap muncul walau tool masuk 1 dtk kemudian. 9 Des — **belum di-deploy** (ikut kiriman berikutnya) |

## Jalan di mini PC
Service `relay` ada di [`../docker-compose.yml`](../docker-compose.yml), berdampingan dengan server xiaozhi:
port **3000** (dashboard + OTA + WebSocket), container `xiaozhi-relay`.

| Alamat | Fungsi |
|---|---|
| `http://10.42.0.1:3000/` | Dashboard: login, setujui perangkat, atur model/suara/persona per perangkat |
| `http://10.42.0.1:3000/xiaozhi/ota/` (hotspot) atau `http://192.168.18.79:3000/xiaozhi/ota/` (WiFi rumah) | OTA, diisi di halaman tes / kolom *Custom OTA URL* speaker |
| `ws://<alamat yang sama>:3000/xiaozhi/v1/` | WebSocket suara (dikirim lewat jawaban OTA; `WEBSOCKET_URL_FOR_ALLOWED_DEVICE=auto`) |

Rahasia hanya di mini PC, file `~/xiaozhi-server/relay.env` (izin 600, tidak pernah ke repo/chat), dibuat dengan:
```
docker run --rm -it -v ~/xiaozhi-server:/kerja -w /kerja python:3.12-slim-bookworm sh -c "pip install -q --root-user-action=ignore pyyaml && python relay/buat_relay_env.py"
```
Menyalakan / memperbarui hanya relay (server xiaozhi tidak disentuh): `docker compose up -d --build relay`.
Log: `docker logs -f xiaozhi-relay`.

## Setelan latensi (6 Des)
Kosong = bawaan model. Diubah di `environment:` service `relay` pada `../docker-compose.yml`, lalu
`docker compose up -d relay` (tidak perlu build ulang). Berlaku untuk sambungan baru.

| Variabel | Isi | Efek |
|---|---|---|
| `GEMINI_THINKING_BUDGET` | kosong / `0` / angka | Model 2.5 native audio "mikir" dinamis secara bawaan; `0` = langsung jawab |
| `GEMINI_VAD_SILENCE_MS` | kosong / mis. `500` | Berapa lama hening sebelum dianggap selesai ngomong (bawaan server ±800 ms) |
| `GEMINI_VAD_END_SENSITIVITY` | kosong / `HIGH` / `LOW` | HIGH = cepat menganggap selesai, LOW = lebih sabar |
| `VOICE_RMS_THRESHOLD` | bawaan `800` | Hanya untuk log jeda: ambang energi yang dianggap "masih ngomong" |
| `RELAY_VAD` | kosong / `on` | `on` = relay sendiri yang menentukan mulai/selesai ngomong (energi suara) dan mengirim `activityStart`/`activityEnd`; VAD otomatis Gemini dimatikan, setelan `GEMINI_VAD_*` diabaikan |
| `RELAY_VAD_MIN_RMS` | bawaan `600` | Ambang minimum VAD relay; ambang nyata = maks(ini, 3× derau ruangan yang terukur) |
| `RELAY_VAD_HANG_MS` | bawaan `700` | Hening selama ini = user dianggap selesai ngomong |
| `RELAY_VAD_MIN_SPEECH_MS` | bawaan `300` | Bunyi baru dianggap ucapan kalau total di atas ambang ≥ ini; bunyi lebih pendek (napas, ketukan, klik) dibuang sebelum sampai ke Gemini |
| `RELAY_VAD_BARGEIN_MS` | bawaan `600` | Syarat yang sama saat AI sedang bicara (menyela) — lebih panjang supaya jawaban tidak terpotong bunyi kecil |
| `RELAY_HALF_DUPLEX` | bawaan `on` | Selama AI bicara + `RELAY_ECHO_TAIL_MS` (bawaan 800) bunyi mic tidak memicu giliran (sisa suara di penyangga / gaung sesudah `tts stop`). Jaring pengaman: firmware sendiri tidak mengirim mic selama speaker bicara. Menyela lewat wake word |
| `RELAY_VAD_BUSY_MS` | bawaan `400` | Syarat panjang bunyi selama menunggu jawaban (sesudah user selesai, sebelum suara AI keluar) supaya derau sesaat tidak membatalkan jawaban (perbaikan utama uji speaker 6 Des) |
| `RELAY_VAD_NOISE_MULT` | bawaan `2.5` | Ambang nyata = maks(`RELAY_VAD_MIN_RMS`, derau × ini) |
| `RELAY_MUTE_NOISE` | bawaan `on` | Kalau transkrip user cuma bunyi (`<noise>`, huruf non-Latin seperti うん/아, atau gumaman hmm/eh), jawaban Gemini tidak diputar (log `GILIRAN DIBISUKAN`) |
| `RELAY_MUTE_MAX_MS` | bawaan `1200` | Pembisuan hanya kalau total ucapan giliran itu ≤ ini (batuk ±0,5 dtk); ucapan panjang yang salah ditranskrip tetap diputar |
| `RELAY_IDLE_CLOSE_S` | bawaan `120` | Tutup sambungan perangkat setelah sekian detik tanpa ucapan → speaker kembali siaga (0 = tidak pernah) |
| `RELAY_END_QUIET_MS` | bawaan `800` | `akhiri_percakapan`: sambungan ditutup sekian ms setelah potongan pamitan terakhir terkirim (ekor suara di penyangga speaker ikut habis) |
| `RELAY_END_WAIT_MS` | bawaan `6000` | `akhiri_percakapan` dipanggil sebelum pamit: tunggu pamitan maksimal sekian ms, lalu tutup |
| `RELAY_END_GAP_MS` | bawaan `500` | Suara yang datang setelah jeda sekian ms dari pamitan = pamitan kedua → dibuang (kalau sudah pamit sebelum tool dipanggil, semua suara sesudah tool langsung dibuang) |
| `RELAY_END_FORCE_MS` | bawaan `500` | Perangkat belum melepas sambungan sekian ms setelah ditutup → diputus paksa (uji 8 Des: perangkat butuh ±5,6 dtk) |
| `RELAY_BUILTIN_TOOLS` | bawaan mati | `on` = tool bawaan relay (`server.get_pending_devices`, `approve_device`, `update_config`) ikut diberikan ke Gemini |
| `RELAY_KUNCI_MIKIR` | bawaan `on` | Setelah user selesai ngomong, bunyi baru tidak memotong jawaban yang sedang disiapkan (`RELAY_VAD_BUSY_MS` diabaikan); `off` = perilaku lama |
| `RELAY_KUNCI_MIKIR_MIN_MS` | bawaan `500` | Kunci mikir hanya aktif kalau ucapan terakhir minimal sekian ms (potongan bunyi pendek tidak mengunci) |
| `RELAY_KUNCI_MIKIR_MAKS_MS` | bawaan `15000` | Pengaman: kunci lepas sendiri kalau suara jawaban belum datang setelah sekian ms |
| `RELAY_INGATAN` | bawaan `on` | Ingatan Dexter: ringkasan otomatis tiap sesi ditutup, ditempel ke sesi berikutnya; `off` = tanpa ingatan |
| `RELAY_INGATAN_MODEL` | bawaan `gemini-3.5-flash-lite` | Model teks peringkas. Kalau log `Ingatan gagal diringkas` menyebut model tidak ada, ganti di compose lalu `docker compose up -d relay` (tanpa build) |
| `RELAY_INGATAN_MAKS` | bawaan `40` | Jumlah catatan maksimal per perangkat; yang terlama dibuang |
| `RELAY_MUKA` | bawaan `on` | Kirim emosi muka OLED (mikir/netral/senyum) ke perangkat; `off` = muka mikir & senyum tidak muncul |
| `RELAY_SENYUM_KATA` | kosong = daftar bawaan | Kata/ungkapan ceria dipisah koma → mata senyum sampai giliran selesai; tawa (haha, hehe, wkwk) selalu dihitung. Dicocokkan per kata utuh ("siap" ≠ "siapa") |
| `TTS_STOP_DELAY_MS` | bawaan `300` | Jeda dari potongan suara terakhir sampai `tts stop` (ekor suara tidak terpotong) |
| `NOISE_GATE_RMS` | kosong / mis. `400` | Derau di bawah ambang diganti hening digital sebelum ke Gemini (setelah tertahan `NOISE_GATE_HOLD_MS`, bawaan 600) |

Tiap giliran relay mencatat:
```
GILIRAN jeda 1,8 dtk (suara terakhir -> suara pertama) | dari transkrip 1,2 dtk | Google: ya (1) | jawaban 6,4 dtk | rms puncak 2400
  dengar: "..."
  jawab : "..."
```
`jeda` = dari terakhir kali ada suara user (energi di atas ambang) sampai suara jawaban pertama tiba di relay. Belum termasuk
penyangga pemutar di perangkat/halaman tes. Kalau `rms puncak` di bawah ambang, jeda tertulis `?`.
Baris `rincian` memecah jeda itu (semua dihitung dari suara terakhir user): kapan transkrip ucapan user muncul,
kapan model "mikir" (bagian `thought`, plus jumlah token kalau dikirim), dan kapan suara pertama datang.
Tiap 30 dtk ada baris `AUDIO MASUK`: berapa detik audio yang diterima dari perangkat dibanding waktu jam (normal ±1,00x)
dan antrean maksimum WebSocket ke Gemini (kalau terus naik = jalur internet keluar tidak sanggup),
plus tingkat derau (`rms median/p20/p80`) dan persen potongan yang "bersuara".

Hasil uji 6 Des (halaman tes laptop): audio masuk 1,00x waktu nyata, antrean 0 KB, thinking 0 tidak mengubah jeda besar.
Begitu transkrip user muncul, suara jawaban menyusul 1–2 dtk; yang lama adalah Gemini *menyadari* ucapan user
(transkrip baru muncul 0–43 dtk setelah suara terakhir) → dicurigai deteksi selesai-ngomong (VAD) Gemini.
Putaran C (VAD Gemini 500 ms + HIGH, earphone, derau rms ±90): masih acak 5–43 dtk → putaran D: `RELAY_VAD=on`.
Putaran D: 1,7–2,5 dtk tanpa Google, 3,3–3,8 dtk dengan Google (dari akhir ucapan; +0,7 dtk tahan hening).

Perbaikan sebelum speaker (6 Des): audio yang datang sebelum sesi Gemini siap ditampung lalu diputar ulang lewat VAD
(log `Audio selama sesi dibuka`); `connected` baru dipancarkan setelah sesi terisi (dulu audio tampungan terbuang);
`tts stop` 0,3 dtk setelah suara habis, sisa subtitle dikirim sekaligus (dulu menunggu jadwal baca subtitle, min. 2 dtk
per kalimat); ambang VAD 600; log `VAD: mulai/selesai ngomong` dan `tts stop ... setelah suara terakhir`.

Putaran E: `tts stop` konsisten 0,3 dtk, tidak ada yang terpotong; tapi napas/ketukan/"hmm" (rms 900–1.700, 0,1–0,2 dtk)
masih memicu giliran → Gemini menjawab "うん"/"<noise>" dan sekali memotong jawabannya sendiri. Perbaikan: bunyi ditahan
sebagai *calon* dan baru dikirim (beserta potongan yang ditahan) setelah ≥ 300 ms di atas ambang (≥ 600 ms saat AI bicara);
kalau tidak, dibuang (log `VAD: bunyi pendek diabaikan`). Aturan tambahan selalu ditempel di belakang persona: jangan
menjawab gumaman/bunyi tanpa kata; sebut sumber angka apa adanya (sempat 3 angka emas berbeda dalam satu sesi:
Rp2.225.000 "Pandai Emas", Rp2.525.000 "Logam Mulia" (= harga 4 Des), Rp2.540.000).

Putaran F: ketukan/klik dibuang, tapi **"Ya"/"Ngga" juga terbuang** (cuma 120–180 ms di atas ambang) sementara **batuk lolos**
(400–600 ms, keras) → panjang bunyi tidak bisa membedakan ucapan dari batuk. Gemini menandai batuk sebagai `<noise>` tapi tetap
menjawab (aturan di persona tidak dipatuhi) dan dua kali memanggil `server.get_pending_devices`. "Cukup" saat AI bicara
(480 ms) tidak menyela (syarat 600 ms). Perbaikan: syarat ucapan diturunkan ke 120 ms (`RELAY_VAD_MIN_SPEECH_MS`) supaya
kata pendek masuk, bunyi disaring **sesudah** Gemini mentranskripnya (`RELAY_MUTE_NOISE`), tool bawaan relay dimatikan.
Syarat menyela tetap 600 ms (di speaker asli mic mati saat bicara, jadi menyela belum dipakai).

Putaran G: batuk dibisukan ✓, "Halo." (0,4 dtk) dijawab ✓, menyela pakai kalimat ✓. Dua temuan: (1) pertanyaan UBS (2,4 dtk)
disusul gumaman 0,3 dtk memotong jawaban; jawaban penggantinya (benar, soal UBS) ikut **dibisukan** karena transkrip
giliran itu cuma "さん ね" → yang didengar sebelum dipotong sekarang ikut dihitung, dan pembisuan hanya untuk ucapan
≤ 1,2 dtk; (2) sambungan putus sendiri setelah ±11 menit (`1008 ... missing required authentication credential`) =
**batas sambungan Gemini Live ±10 menit** (pesan 1008-nya menyesatkan) → sesi diam 120 dtk ditutup relay supaya tiap
wake word mulai sesi baru; pesan `goAway` dari Gemini dicatat. Percakapan > 10 menit tanpa jeda masih akan putus
(perlu *session resumption* — belum).

Putaran H: batuk dibisukan ✓, "Halo." ✓, cuaca lewat Google ✓, pertanyaan bertranskrip "." (2,5 dtk) tetap diputar ✓.
Temuan: jam dijawab **19.23 padahal 19.25** — jam yang ditempel di persona adalah jam saat sesi dibuka (basi), dan
Google "jam sekarang" tidak membantu → persona kini hanya berisi tanggal; jam persis lewat tool lokal relay
`waktu_sekarang` (jam mini PC, dijawab relay sendiri tanpa perangkat).

Putaran H2: jam lewat tool ✓ (19.30 tepat), sesi ditutup setelah 120 dtk diam ✓.

Persiapan speaker asli (6 Des): `/xiaozhi/ota/activate` menjawab **202** selama perangkat belum disetujui (firmware
menunggu 3 dtk lalu mencoba lagi, maks. 10× lalu cek ulang OTA) dan 200 setelah disetujui — aslinya selalu 200 sehingga
firmware berputar cepat. Alamat WebSocket `auto` = diambil dari alamat yang dipakai perangkat untuk OTA.

**Speaker asli, uji pertama (6 Des 19.54):** OTA kustom + aktivasi 202 + approve jalan; "Halo" dan jam ✓, tampungan
audio saat sesi dibuka 2,8 dtk ✓. Tapi jawaban berkali-kali **batal sebelum sempat bunyi**: bunyi pendek 0,2–0,4 dtk yang
keras (rms 1.500–2.600, padahal Raihan diam) muncul saat Gemini menyiapkan jawaban → dianggap user ngomong lagi →
jawaban dibatalkan; transkrip gabungannya cuma bunyi (うん / "Ну, ну, ну" / ".") → dibisukan. Sumber bunyinya belum
pasti. Derau ruangan ber-AC lewat mic speaker rms ±350 (earphone ±90) ikut menaikkan ambang ke ±1.000–1.500.
Perbaikan: syarat **400 ms** saat menunggu jawaban (`RELAY_VAD_BUSY_MS`), pengali derau 2,5, reset VAD kalau audio
berhenti di tengah ucapan (sesi lama sempat tidak pernah ditutup setelah speaker restart), plus setengah-dupleks + ekor
800 ms sebagai jaring pengaman.

*Koreksi:* dari uji pertama sempat disimpulkan mic speaker tetap mengirim saat speaker bicara (`AUDIO MASUK` 1,00x).
Keliru — jendela 1,00x itu hampir tanpa suara AI karena jawabannya batal/dibisukan. Di uji kedua audio masuk = lama
jendela − lama AI bicara (42,8 − 22,0 = 20,8 dtk, pas) → **firmware tidak mengirim mic selama speaker bicara** (cocok
dengan catatan putaran F), lalu mic aktif lagi begitu `tts stop`. Menyela hanya lewat wake word.

**Speaker asli, uji kedua (6 Des 20.06):** 7 giliran dijawab utuh — sapaan, jam lewat `waktu_sekarang` (20.06 tepat),
harga Antam lewat Google (jawaban 14,6 dtk tanpa terpotong), skor bola lewat Google, obrolan makan malam — dan 1
`<noise>` dibisukan. 30 dtk diam di ruang ber-AC tanpa giliran palsu. Jeda dari akhir ucapan (VAD relay) 2,6–4,6 dtk,
dari suara terakhir 3,1–5,3 dtk. Dua jawaban yang sedang disiapkan dibatalkan karena kalimat user bersambung
("Kayaknya mau makan ayam bakar.") → digabung jadi satu giliran, benar. Pantau: derau sempat naik ke rms 813 → ambang
2.032 di akhir log; kalau suara pelan tidak tertangkap, batasi ambang atas. Belum dites: menyela pakai wake word
(`Received abort from device`), jawaban panjang, volume lewat MCP speaker (sesi ini cuma 1 tool: centang MCP speaker
di Config perangkat).

## Ingatan Dexter (8 Des)
File per perangkat di volume `relay-data`, nama dari MAC (titik dua jadi `_`). Dari folder `~/xiaozhi-server`:
- Lihat: `docker exec xiaozhi-relay cat /app/data/ingatan/e8_f6_0a_89_cd_b8.json`
- Hapus semua ingatan: `docker exec xiaozhi-relay rm /app/data/ingatan/e8_f6_0a_89_cd_b8.json`

Isinya catatan obrolan pribadi — tidak ikut repo, jangan ditampilkan di konten tanpa dicek dulu.

## Tool dari perangkat: volume & lampu (9 Des)
Firmware mendaftarkan tool MCP sendiri (`self.get_device_status`, `self.audio_speaker.set_volume`, `self.screen.set_theme`,
lampu `get_state` / `turn_on` / `turn_off`), tapi relay baru meneruskannya ke Gemini kalau **dua-duanya** diset di dashboard:
1. Tab **MCP Devices** → perangkat `e8:f6:0a:89:cd:b8` → **Approve**.
2. Config perangkat → centang perangkat itu di **Expose Tools from MCP Devices** → **Save**.

Uji 9 Des 01.10: "volume kamu berapa" → 70; "turunin ke 50" → `Set output volume to 50` + popup volume di OLED;
"naikin volume" → Dexter tanya "ke berapa?" → 100; lampu nyala/mati ✓.

## Alur perangkat baru
1. Perangkat (atau halaman tes) memanggil OTA → tercatat **pending**, layar menampilkan "Relay Gemini / Setujui di dashboard".
2. Setujui di dashboard → panggil OTA lagi → dapat alamat WebSocket + token khusus perangkat.
3. Tersambung → relay membuka sesi Gemini Live (persona + Google Search + tool MCP perangkat yang diaktifkan).

## Catatan & risiko
- Model bawaan `gemini-2.5-flash-native-audio-preview-12-2025` dijadwalkan berhenti **31 Mar 2027**. Google Search
  untuk Gemini 3+ kuota gratisnya 0 di project `speaker-ai-server` (butuh billing).
- Tool bawaan relay (`server.approve_device`, `server.update_config`) bisa dipanggil lewat suara: AI bisa ganti
  suara/persona atau menyetujui perangkat pending kalau diminta. Centangnya ("Parrot Dashboard (Built-in)") bisa
  dilepas per perangkat di dashboard, tapi relay menyalakannya lagi tiap kali container dinyalakan ulang.
- Tier gratis Gemini: isi percakapan boleh dipakai Google untuk meningkatkan produk.
