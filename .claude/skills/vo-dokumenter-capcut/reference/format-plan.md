# Format plan JSON (input `build_draft.py`)

Contoh lengkap: `assets/plan-ep6.json`. Semua waktu dalam detik di timeline. Waktu dikunci ke
grid 30 fps. Path file relatif terhadap `media_root`, atau boleh absolut.

```jsonc
{
  "version": 1,
  "media_root": "D:/VScode/Speaker-AI-Esp32/content/Footage/EP #7",
  "video": [            // track utama: harus bersambung dari 0 tanpa celah
    {"t": 0.0, "end": 1.5, "file": "VID_x.mp4", "src": 0.3,      // src = detik mulai di file
     "speed": 1.0, "vol": 0.0, "grade": true,                    // grade=false untuk animasi/rekam layar
     "scale": 1.3, "x": 0.3, "y": -0.3,                          // x/y: satuan setengah kanvas, y positif = atas
     "keyframes": [{"prop": "KFTypeScaleX", "points": [[0.0, 1.0], [0.6, 2.0]]}],  // [detik dari awal segmen, nilai]
     "transition": "Slide Left"}                                 // nama transisi dari style pack (opsional)
  ],
  "overlay": [ /* format sama dengan video, ditaruh di track overlay */ ],
  "texts": [
    {"role": "title_yellow", "t": 0.9, "end": 3.53, "text": "BIKIN ASISTEN PINTAR", "y": 0.585,
     "track": "text2",                                  // teks dengan track sama -> satu track; text1-2 di bawah audio, text3+ di atas
     "anim": ["in:Slide Unfurl", "out:Fade Out"],       // opsional; default = animasi peran
     "runs": [["NUMPANG DI\n", [1,1,1]], ["SERVER ORANG", [0.925,0.114,0.114]]],  // opsional: warna per potongan
     "size": 16}                                        // opsional
  ],
  "captions": [ {"t": 3.53, "end": 4.57, "text": "seminggu lalu", "y": -0.56,
                 "words": {"start_time": [...ms], "end_time": [...ms], "text": [...]}} ],  // biasanya [] -> Auto caption di CapCut
  "vo":    [ {"t": 0.0, "end": 16.13, "file": "VO 1 - final.wav", "src": 0.93, "vol": 1.0, "fade_in": 0, "fade_out": 0} ],
  "sfx":   [ {"t": 0.2, "end": 0.73, "name": "Deep woosh", "src": 0.0, "vol": 0.55} ],
  "music": [ {"t": 0.0, "end": 57.53, "name": "A Good Man with a Broken Heart", "src": 7.33, "vol": 0.23, "fade_out": 1.03} ]
}
```

- `role` harus salah satu peran di style pack: `label_white`, `sub_white`, `title_yellow`,
  `name_label`, `name_big`, `quote`, `alert_label`, `alert_panel`, `cta`, `cta_sub`.
- Animasi yang tersedia: semua animasi yang ada di peran mana pun (Showing Right, Showing Down,
  Slide Unfurl, Drift Down, Text Fade In, Shake Blur, Fade Out).
- Item `vo` boleh punya `"track": "vo1"`/`"vo2"`/… (opsional, sejak EP 11): tiap nama jadi track audio sendiri, jadi
  kalimat bisa bergantian track dan ditarik tanpa nabrak. Tanpa `track`, semua di satu track.
- Item `overlay` juga boleh punya `"track"` (`"ov1"`/`"ov2"`/…, opsional, sejak EP 12): dua overlay yang tampil bersamaan
  (mis. lingkaran + panah PNG di atas klip) harus beda track. Tanpa `track`, semua overlay di satu track `ov1`.
- Nama `sfx`/`music` harus sama persis dengan nama di style pack. Builder akan menampilkan daftar
  yang tersedia kalau nama tidak ketemu. Daftar saat ini:
  `python -c "import json;print(list(json.load(open('assets/style-ep6.json',encoding='utf-8'))['sfx']))"`.
- **Caption (`caption_free`): tiap potongan wajib punya satu kata kunci kuning** (satu kata saja, kecuali nama) lewat `runs`, warna `[1, 0.863, 0]`.
  Builder menampilkan `PERINGATAN caption tanpa kata kuning` kalau ada yang lupa.
- Waktu keyframe di plan tetap detik dari awal klip; builder yang mengubahnya ke waktu file sumber (sejak 16 Des 2026).
- Keyframe yang tersedia: `KFTypeScaleX`, `KFTypeScaleY`, `KFTypePositionX`, `KFTypePositionY`.
- Foto (`.jpg/.png`) otomatis bertipe photo. `src` diabaikan.
- Zoom ke titik fokus (fx, fy dalam 0–1): posisi = `(-(fx-0.5)*2*(z-1), (fy-0.5)*2*(z-1))`.
