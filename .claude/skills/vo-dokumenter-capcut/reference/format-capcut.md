# Catatan skema draft CapCut 9.8 (Windows)

Hasil kerja EP #6. Draft ditulis dari luar tiga kali (rev1, rev2, builder) dan rev1/rev2 bisa
dibuka normal.

## File di folder project (`%LOCALAPPDATA%/CapCut/User Data/Projects/com.lveditor.draft/<nama>/`)

- `draft_content.json`: timeline, berupa JSON plaintext. Ada **dua salinan**: di root project dan di
  `Timelines/<draft.id>/draft_content.json`. Tulis keduanya identik. Folder Timelines lain (id lain)
  biarkan saja.
- `Timelines/<id>/attachment/patch/mini_draft.json`: snapshot, berisi `canvas_config` dengan
  `ratio` angka (3 = 9:16). Samakan dengan draft.
- `draft_meta_info.json` (`draft_materials[type 0]`) dan `draft_virtual_store.json` (type 1):
  media pool. Media baru perlu didaftarkan di sini.
- Project yang dibuat di versi lebih baru bisa **terenkripsi** (contoh: project 1122). Kalau
  `draft_content.json` tidak diawali `{`, berhenti dan beri tahu user.

## Satuan

- Waktu dalam mikrodetik. `target_timerange` = posisi di timeline. `source_timerange` = potongan
  di file, dengan durasi = durasi target × speed.
- `clip.transform` x/y dalam satuan setengah kanvas; y positif = atas. `clip.scale` relatif
  terhadap ukuran fit.
- Keyframe ada di `segment.common_keyframes[]`: `property_type` dan `keyframe_list[]` berisi
  `time_offset` dan `values`. **`time_offset` = µs di FILE SUMBER** (awal klip = `source_timerange.start`), **bukan**
  dari awal segmen. Terbukti 16 Des 2026: keyframe buatan Raihan di EP 6/8/9/10/11 semuanya begitu, dan 7 dari 7 zoom
  EP 10 yang ditulis builder lama (dari awal segmen) **diam di nilai akhir** di hasil ekspor. Builder sudah diperbaiki.
  Klip dengan speed ≠ 1 belum diuji (builder memakai `src + t × speed`).
- Keyframe volume: `KFTypeVolume`, `values` = volume linear, aturan waktunya sama (ducking lagu EP 11,
  terbukti jalan di hasil ekspor 16 Des 2026).

## Material dan rujukan

- Segmen merujuk ke material utama (`material_id`) dan material tambahan
  (`extra_material_refs`: speeds, canvases, effects, hsl, transitions, material_animations,
  audio_fades, beats, dll.).
- Rujukan bersarang: `text_templates.text_info_resources[].text_material_id` dan
  `.extra_material_refs[]`; `videos.audio_fade.id`. `common.clone_bundle` mengganti **semua**
  id lama dengan id baru secara rekursif, jadi rujukan ini ikut aman.
- Teks: `texts.content` adalah string JSON `{"styles":[{range, fill.content.solid.color [r,g,b],
  font{id,path}, size, strokes…}], "text"}`. `range` dihitung dalam unit UTF-16. Latar dan
  bayangan diatur lewat field material (`background_style/color/alpha`, `has_shadow`, `shadow_*`).
- Animasi teks ada di `material_animations[].animations[]` (`type` in/out/caption, `duration` µs,
  `start` 0). Animasi out juga `start` 0; CapCut menghitungnya dari ujung segmen.
- Caption template (`text_templates`, type `text_template_subtitle`) memakai 1 material `texts`
  dengan `words` (`start_time`/`end_time` dalam ms relatif awal caption, token spasi " " di antara
  kata) dan 1 animasi `caption` yang durasinya = durasi segmen.
- Grading per klip berupa `effects` dengan type `saturation`/`temperature`/`tone` (resource
  7501974767453474064) plus `hsl`.
- `vocal_beautifys` (Enhance voice) menunjuk WAV olahan di `Resources/audioAlg` milik project itu.
  Jangan disalin antar-project.
- Track: `flag` 2 = overlay video, `flag` 1 = track caption, `attribute` 2 = track tersembunyi.

## Alat

- ffmpeg/ffprobe: `%LOCALAPPDATA%/CapCut/Apps/9.8.0.4213/` (tidak ada di PATH, tanpa drawtext;
  ada `ebur128`, `signalstats`, `blurdetect`, `tile`).
- Footage HP: `rotation=-90`. Lebar/tinggi material = dimensi tampil (1080×1920).
