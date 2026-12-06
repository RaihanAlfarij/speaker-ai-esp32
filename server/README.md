# Server AI

Berbasis [xiaozhi-esp32-server](https://github.com/xinnan-tech/xiaozhi-esp32-server) (MIT) v0.9.7, mode server-only,
dijalankan di **mini PC rumah** (Ubuntu 26.04 + Docker) — [ADR 0007](../docs/decisions/0007-server-mini-pc-rumah.md).
Status & langkah: [`docs/catatan/teknis.md`](../docs/catatan/teknis.md) bagian 5.

**Status (5 Des 2026):** server jalan (langkah 6–7 ✅), tes lewat laptop berhasil. Langkah 8: layanan harga emas +
plugin jalan; harga resmi Antam menunggu laporan HP Artharium ([ADR 0011](../docs/decisions/0011-sumber-harga-emas-hp-lapor.md)).

## Isi folder → di mini PC `~/xiaozhi-server/`
| Repo | Fungsi |
|---|---|
| `docker-compose.yml` | Dua service: `xiaozhi-esp32-server` (8000 WebSocket, 8003 OTA) + `harga-emas` (8090) |
| `Dockerfile` | Image xiaozhi 0.9.7 + edge-tts ≥ 7.3.1 (Edge TTS 403 sejak Okt 2026) |
| `.dockerignore` | Supaya `data/.config.yaml` (berisi key) tidak ikut ke proses build |
| `config/config.example.yaml` | Override config **tanpa key** → di mini PC jadi `data/.config.yaml`, key diisi di sana |
| `plugins/get_gold_price.py` | Plugin harga emas (di-mount ke `plugins_func/functions/`) |
| `harga-emas/` | Layanan harga emas pribadi (Python + Playwright, SQLite) — lihat README di dalamnya |
| `relay/` | **Relay Gemini Live** (6 Des): jembatan speaker xiaozhi ↔ Gemini Live + Google Search, port 3000, dashboard — lihat [README](relay/README.md) |
| `tes-live/` | Skrip uji Gemini Live dari mini PC (latensi, Google Search, pilihan suara) |

Hanya ada di mini PC (tidak pernah ke repo): `data/.config.yaml` (API key), `harga-emas.env` (`LAPOR_TOKEN`), `relay.env` (key Gemini + password dashboard relay),
`harga-emas-data/` (database).

## Menjalankan / memperbarui
Salin file yang berubah dengan `scp` dari laptop, lalu di mini PC: `cd ~/xiaozhi-server` → `docker compose up -d --build`.
Log: `docker logs -f xiaozhi-esp32-server`, `docker logs harga-emas`, `docker logs -f xiaozhi-relay`.

| Bagian | Pilihan |
|---|---|
| STT | Whisper `whisper-large-v3-turbo` via Groq |
| LLM | `gemini-3.5-flash-lite` lewat endpoint Gemini yang kompatibel OpenAI |
| TTS | Edge TTS `id-ID-ArdiNeural` |
| Plugin | `get_gold_price` (harga emas); musik, MQTT, Home Assistant menyusul |

> ⚠️ Jangan pernah commit API key atau token.
