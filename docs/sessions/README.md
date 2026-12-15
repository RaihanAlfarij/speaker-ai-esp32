# Cross-project briefs

Handoff briefs between this project and **Artharium**, the author's gold-tracking Android app. They describe how the two exchange gold prices. Written in Indonesian on 5 Dec 2026.

| File | Direction |
|---|---|
| [`brief-plugin-harga-emas.md`](brief-plugin-harga-emas.md) | Artharium → Speaker AI: how Artharium reads gold-price sites, used to build the [`harga-emas`](../../server/harga-emas/README.md) service |
| [`brief-artharium-lapor-harga.md`](brief-artharium-lapor-harga.md) | Speaker AI → Artharium: the phone reports Logam Mulia prices to the home server (`POST /lapor`, data contract `versi_api` 1) |

Since 6 Dec 2026 the speaker gets live prices through Gemini Live + Google Search, so the phone-report integration is on hold ([ADR 0011](../decisions/0011-sumber-harga-emas-hp-lapor.md)).

## Renamed on 15 Dec 2026

Older notes (ADR 0011, the devlog) still use the old names:

| Old name | New name |
|---|---|
| `Brief plugin harga emas Speaker AI.md` | `brief-plugin-harga-emas.md` |
| `Brief Artharium - lapor harga ke server Speaker AI.md` | `brief-artharium-lapor-harga.md` |

The Artharium reference code that came with the first brief (`HargaEmas.kt`, `BacaWebView.kt`) was removed. It's no longer used, and it's still in the git history.
