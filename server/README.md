# Server: the self-hosted brain

This is everything that runs on a home mini PC (Ubuntu + Docker) to give the speaker its own brain instead of the official xiaozhi cloud. **It's optional.** The firmware works with the official cloud out of the box.

Docker runs each service in a container: a self-contained box with its own dependencies, a bit like flashing a separate firmware image for each job. `docker-compose.yml` lists all the containers and how they're wired together.

| Folder / service | Role | Port | Status |
|---|---|---|---|
| [`relay/`](relay/README.md) → `xiaozhi-relay` | **Current voice path.** Talks the xiaozhi protocol to the speaker and **Gemini Live** to Google: a single model listens and answers in real time, with Google Search, persona, memory and device tools | 3000 | In use since 6 Dec 2026 |
| `Dockerfile`, `config/`, `plugins/` → `xiaozhi-esp32-server` | [xiaozhi-esp32-server](https://github.com/xinnan-tech/xiaozhi-esp32-server) v0.9.7, server-only mode. Pipeline: Groq Whisper (speech-to-text) → Gemini Flash-Lite (LLM) → Edge TTS, plus the `get_gold_price` plugin | 8000 (WebSocket), 8003 (OTA) | Legacy path, still running |
| [`harga-emas/`](harga-emas/README.md) → `harga-emas` | Gold-price service: reads Indonesian gold-bar prices into SQLite and serves them over HTTP | 8090 | Running |
| `tes-live/` | One-off scripts used to test Gemini Live (latency, Google Search, voice samples) | — | Tools |

Why a relay instead of the classic pipeline? The speech-to-text → LLM → text-to-speech chain took about 8–12 s before the first word. Gemini Live answers in about 2–4 s, 4–7 s when it searches Google. Design notes (in Indonesian): [`docs/catatan/teknis.md`](../docs/catatan/teknis.md) section 5 and [ADR 0010](../docs/decisions/0010-tujuan-server-sendiri.md).

The relay also plays **Spotify** through the speaker (Premium required), using Spotify's official headless client, Soloist, installed on the host outside Docker: pick Dexter in the Spotify app. Setup and limits: [Music (Spotify)](relay/README.md#music-spotify). The relay dashboard has a sound tuning page (low cut, 5-band EQ, separate music and voice volume): [Sound tuning](relay/README.md#sound-tuning).

## Requirements

- An always-on x86_64 machine on your LAN with Docker Engine and the compose plugin. 2 cores and 4 GB RAM is plenty (all AI runs through cloud APIs).
- A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/) (free tier works).
- For the legacy path only: a [Groq](https://console.groq.com/) API key.

## Quick start: relay only

This is the recommended path to the "full Dexter" experience.

1. Copy this `server/` folder to the server, e.g. `~/xiaozhi-server/`.
2. Create the secrets file `~/xiaozhi-server/relay.env`. Use [`relay/.env.example`](relay/.env.example) as a template and fill in `GEMINI_API_KEY`, `ADMIN_PASSWORD` (dashboard login) and `CLIENT_AUTH_TOKEN` (any random string). Then `chmod 600 relay.env`.
3. Start the relay:
   ```bash
   docker compose up -d --build relay
   ```
4. Open the dashboard at `http://<server-ip>:3000/` and log in.
5. On the speaker's Wi-Fi setup page (Advanced tab), set **Custom OTA URL** to `http://<server-ip>:3000/xiaozhi/ota/` and save.
6. The device shows up as **pending** in the dashboard. Approve it, then set the persona and voice under the device's Config.

Give the server a fixed LAN IP (a DHCP reservation in your router) so the speaker always finds it.

**Going back to the official cloud:** clear *Custom OTA URL* on the speaker's setup page and restart it.

## Legacy xiaozhi-esp32-server

1. Copy `config/config.example.yaml` to `~/xiaozhi-server/data/.config.yaml` and fill in the API keys there.
2. `docker compose up -d --build` starts every service, the relay included.

The custom `Dockerfile` is the 0.9.7 image plus `edge-tts ≥ 7.3.1`, which fixes the Edge TTS 403 errors seen since October 2026. The plugin `plugins/get_gold_price.py` is mounted into the server's `plugins_func/functions/`.

## Files in this folder

| File | Purpose |
|---|---|
| `docker-compose.yml` | All three services, their ports, volumes and relay settings |
| `Dockerfile` | xiaozhi-esp32-server 0.9.7 + newer edge-tts |
| `.dockerignore` | Keeps `data/.config.yaml` (which holds keys) out of the image build |
| `config/config.example.yaml` | Server config overrides **without keys**. Becomes `data/.config.yaml` on the server |
| `plugins/get_gold_price.py` | Gold-price tool for the legacy server |

## Secrets

These files exist **only on the server** and are git-ignored. Never commit them:

| File | Contents |
|---|---|
| `data/.config.yaml` | Groq + Gemini keys (legacy server) |
| `relay.env` | Gemini key, dashboard password, client token (relay) |
| `harga-emas.env` | `LAPOR_TOKEN` for price reports from the phone app |
| `harga-emas-data/` | Gold-price database |

## Day-to-day

| Task | Command (in `~/xiaozhi-server`) |
|---|---|
| Update one service after copying changed files | `docker compose up -d --build relay` (or `harga-emas`, `xiaozhi-esp32-server`) |
| Change relay settings in `environment:` only | `docker compose up -d relay` (no rebuild needed) |
| Logs | `docker logs -f xiaozhi-relay` · `docker logs -f xiaozhi-esp32-server` · `docker logs harga-emas` |

## Security

This setup is meant for your **home LAN only**. Don't expose these ports to the internet as they are. Remote access is a later step (e.g. a tunnel with authentication).

On the Gemini free tier, Google may use conversation content to improve its products.
