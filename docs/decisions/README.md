# Architecture Decision Records

Each file records one decision: context, the decision, and its consequences. The records are written in Indonesian. Don't edit an accepted record. Write a new one that supersedes or corrects it, and link both ways.

| ADR | Decision | Date | Status |
|---|---|---|---|
| [0001](0001-firmware-xiaozhi.md) | Firmware base: xiaozhi-esp32 | 2026-11-17 | Accepted |
| [0002](0002-server-self-hosted.md) | Self-hosted AI server | 2026-11-17 | Accepted. Rationale corrected by 0010, voice pipeline superseded by 0012 |
| [0003](0003-boost-mt3608.md) | 5 V boost with the MT3608 | 2026-11-17 | Superseded by 0013 |
| [0004](0004-bluetooth-ditunda.md) | Bluetooth output to other speakers postponed (ESP32-S3 has no BT Classic) | 2026-11-17 | Accepted |
| [0005](0005-format-konten.md) | Content format: daily build vlog + tutorial from the second build | 2026-11-17 | Partly superseded by 0006 |
| [0006](0006-format-vo-dokumenter.md) | Content format: voice-over documentary, produced per phase | 2026-11-22 | Production part superseded by 0008 |
| [0007](0007-server-mini-pc-rumah.md) | AI server on a home mini PC (Ubuntu + Docker), two stages | 2026-12-01 | Accepted. Rationale corrected by 0010 |
| [0008](0008-konten-milestone.md) | Content only at big milestones + filler track | 2026-12-01 | Superseded by 0009 |
| [0009](0009-konten-progress-ep.md) | Content: one progress, one episode | 2026-12-03 | Accepted. Extended by 0014 |
| [0010](0010-tujuan-server-sendiri.md) | Goal of the own server: independence and live information | 2026-12-03 | Accepted |
| [0011](0011-sumber-harga-emas-hp-lapor.md) | Gold-price source: the phone reports to the home server | 2026-12-05 | Accepted. Phone reports postponed since 6 Dec (Gemini Live + Google Search) |
| [0012](0012-otak-gemini-live-relay.md) | Voice path: a Gemini Live relay instead of speech-to-text → LLM → text-to-speech | 2026-12-06 | Accepted |
| [0013](0013-daya-modul-ups.md) | Power: a ready-made 5 V UPS module | 2026-12-20 | Accepted |
| [0014](0014-konten-storytelling-pov.md) | Content: voice-over storytelling first, POV clips second | 2026-12-23 | Accepted |
