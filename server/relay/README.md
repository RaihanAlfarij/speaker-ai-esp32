# Gemini Live relay ↔ xiaozhi speaker

A bridge between the speaker (stock xiaozhi firmware protocol over WebSocket) and **Gemini Live**: a single model that listens and answers with voice in real time, with Google Search on top. It replaced the old Groq Whisper → Gemini text → Edge TTS chain. That chain took about 8–12 s to the first word. The relay takes about 2–4 s from the end of speech, or 4–7 s when it searches Google or calls a tool.

**No firmware change is needed.** The speaker only needs its *Custom OTA URL* pointed at this relay.

**Origin:** a copy of [5ch4um1/xiaozhi-server-nodejs](https://github.com/5ch4um1/xiaozhi-server-nodejs) ("Xiaozhi Universal Relay", package name `parrot`), commit `e60ce48` (6 Dec 2026), MIT license. The original license is in [`LICENSE`](LICENSE) and the original README in [`README.upstream.md`](README.upstream.md). Every local change is marked `[Raihan]` in the code.

## Changes from upstream

| Area | Change |
|---|---|
| Live information | Adds the `googleSearch` tool next to the device's MCP tools. Search keywords are logged (`Google Search: ...`) |
| API | Gemini API version pinned to `v1beta` (Live returns HTTP 404 on `v1`) |
| Time | `timezone_offset` sent in **minutes** (420 = UTC+7), which is what the firmware expects. The persona gets today's date. The exact time comes from a local tool, `waktu_sekarang` |
| Persona & voice | Indonesian default persona. The voice is configurable (`GEMINI_VOICE`, Dexter uses **Orus**). A list of 30 voices is included |
| Turn detection | The relay's own voice activity detection (`RELAY_VAD`) instead of Gemini's automatic one. This cut response delay from a random 2–45 s to about 2–4 s. Filters for short noises, half-duplex echo guard, and a "thinking lock" so stray sounds don't cancel an answer being prepared |
| Noise | Answers to noise-only turns (`<noise>`, coughs, "hmm") are muted. The noise floor is the 20th percentile of recent silence |
| Wake word | Audio captured before the first `listen` message (the wake-word recording) is not forwarded to Gemini |
| Interruptions | An abort from the device (wake word or button while Dexter talks) discards the rest of the answer locally instead of sending an empty `turnComplete`, which used to kill the session |
| Ending a chat | Local tool `akhiri_percakapan`: when the user clearly says goodbye, the goodbye plays once and the session closes. Idle sessions close after `RELAY_IDLE_CLOSE_S` |
| OLED face | Sends xiaozhi `{"type":"llm","emotion":...}` messages. `thinking` when the user stops talking, `neutral` when the answer starts, `happy` on cheerful words or laughter. Needs the Dexter firmware |
| Memory | When a session closes, its transcript is summarized into 0–5 dated notes per device. The notes are added to the next session's prompt |
| Dashboard & security | No default `admin` password (empty = login refused), device tokens never logged, log level `info`, CORS on `/xiaozhi/ota` for the browser test page |
| Persistence | `devices.json`, `mcp_devices.json` and memory files live in `/app/data` (Docker volume `relay-data`) |
| Secrets helper | `buat_relay_env.py` creates `relay.env` without printing any secret |

The full change table with the reasoning and test results behind each change is in [`TUNING-LOG.md`](TUNING-LOG.md) (in Indonesian).

## Running it

The `relay` service is defined in [`../docker-compose.yml`](../docker-compose.yml) (container `xiaozhi-relay`, port **3000**).

| Address | Purpose |
|---|---|
| `http://<server-ip>:3000/` | Dashboard: log in, approve devices, set model / voice / persona per device |
| `http://<server-ip>:3000/xiaozhi/ota/` | OTA endpoint. Put this in the speaker's *Custom OTA URL* |
| `ws://<server-ip>:3000/xiaozhi/v1/` | Voice WebSocket. Sent to the device in the OTA reply (`WEBSOCKET_URL_FOR_ALLOWED_DEVICE=auto` reuses the address the device used) |

**Secrets** live only on the server, in `~/xiaozhi-server/relay.env` (mode 600, never committed): `GEMINI_API_KEY`, `ADMIN_PASSWORD`, `CLIENT_AUTH_TOKEN`. Either copy [`.env.example`](.env.example) and fill it in, or, if the legacy server's `data/.config.yaml` already holds the Gemini key, generate it with:

```bash
docker run --rm -it -v ~/xiaozhi-server:/kerja -w /kerja python:3.12-slim-bookworm sh -c "pip install -q --root-user-action=ignore pyyaml && python relay/buat_relay_env.py"
```

| Task | Command |
|---|---|
| Start / update only the relay | `docker compose up -d --build relay` |
| Apply changed `environment:` settings | `docker compose up -d relay` (no rebuild) |
| Logs | `docker logs -f xiaozhi-relay` |

## Adding a device

1. The device (or the browser test page) calls the OTA endpoint and shows up as **pending**.
2. Approve it in the dashboard. On its next OTA call it gets its own WebSocket address and token.
3. Once connected, the relay opens a Gemini Live session with the persona, Google Search and any exposed device tools.

**Device tools (volume, lamp, screen).** The firmware registers its own MCP tools (`self.get_device_status`, `self.audio_speaker.set_volume`, `self.screen.set_theme`, lamp on/off). The relay only passes them to Gemini when both of these are set in the dashboard:

1. **MCP Devices** tab → the device → **Approve**.
2. The device's Config → tick it under **Expose Tools from MCP Devices** → **Save**.

**Persona.** Set it per device in the dashboard (Config → System Prompt). Example of the kind of prompt Dexter uses:

> Your name is Dexter, a home assistant speaker. Speak casual Indonesian (gue/lu). Keep answers short and spoken-friendly. If a sentence was cut off or unclear, ask the user to repeat it instead of guessing. Only claim to remember what's in your memory notes. Never say you did something unless a tool call succeeded.

The relay always appends its own rules after the persona: don't answer pure noise, quote the source of numbers, and don't read stage directions out loud.

## Configuration

Set these in the `environment:` section of the `relay` service. Empty means the default.

| Variable | Default | Effect |
|---|---|---|
| `GEMINI_MODEL` | — | Live model, e.g. `gemini-2.5-flash-native-audio-preview-12-2025` |
| `GEMINI_VOICE` | Achird | Voice name (Dexter: `Orus`) |
| `GEMINI_GOOGLE_SEARCH` | — | `true` enables Google Search |
| `GEMINI_THINKING_BUDGET` | dynamic | `0` = answer without "thinking" (2.5 models) |
| `GEMINI_VAD_SILENCE_MS`, `GEMINI_VAD_END_SENSITIVITY` | model default | Gemini's own end-of-speech detection. Ignored when `RELAY_VAD=on` |
| `RELAY_VAD` | off | `on` = the relay decides when the user starts/stops talking (`activityStart` / `activityEnd`) |
| `RELAY_VAD_MIN_RMS` | 600 | Minimum energy threshold. The effective threshold is max(this, noise × `RELAY_VAD_NOISE_MULT`) |
| `RELAY_VAD_NOISE_MULT` | 2.5 | Noise multiplier for the threshold |
| `RELAY_VAD_HANG_MS` | 700 | Silence that ends a turn |
| `RELAY_VAD_MIN_SPEECH_MS` | 300 | Minimum loud time for a sound to count as speech |
| `RELAY_VAD_BARGEIN_MS` | 600 | Same, while the AI is talking (interrupting) |
| `RELAY_VAD_BUSY_MS` | 400 | Same, while waiting for an answer |
| `RELAY_HALF_DUPLEX`, `RELAY_ECHO_TAIL_MS` | on, 800 | Ignore the mic while the AI talks, plus a tail for echo |
| `RELAY_KUNCI_MIKIR` | on | "Thinking lock": once the user has finished, new sounds don't cancel the answer being prepared |
| `RELAY_KUNCI_MIKIR_MIN_MS`, `RELAY_KUNCI_MIKIR_MAKS_MS` | 500, 15000 | Minimum utterance length to lock, and a safety timeout |
| `RELAY_MUTE_NOISE`, `RELAY_MUTE_MAX_MS` | on, 1200 | Mute answers to noise-only turns shorter than this |
| `RELAY_IDLE_CLOSE_S` | 120 | Close the session after this many seconds of silence (0 = never). Dexter uses 60 |
| `RELAY_END_QUIET_MS`, `RELAY_END_WAIT_MS`, `RELAY_END_GAP_MS`, `RELAY_END_FORCE_MS` | 800, 6000, 500, 500 | Timing for `akhiri_percakapan` (goodbye playback and disconnect) |
| `RELAY_INGATAN` | on | Conversation memory |
| `RELAY_INGATAN_MODEL` | `gemini-3.5-flash-lite` | Text model that writes the memory summary |
| `RELAY_INGATAN_MAKS` | 40 | Max notes per device (oldest dropped) |
| `RELAY_MUKA` | on | Send OLED face emotions |
| `RELAY_SENYUM_KATA` | built-in list | Comma-separated cheerful words that trigger the smile (laughter always counts) |
| `RELAY_BUILTIN_TOOLS` | off | `on` = expose the relay's own dashboard tools (approve device, change config) to the AI |
| `TTS_STOP_DELAY_MS` | 300 | Delay from the last audio chunk to `tts stop` |
| `NOISE_GATE_RMS`, `NOISE_GATE_HOLD_MS` | off, 600 | Replace low-level noise with digital silence before sending to Gemini |
| `VOICE_RMS_THRESHOLD` | 800 | Only used for the latency log |

Dexter's actual values, with comments, are in [`../docker-compose.yml`](../docker-compose.yml).

## Logs

Each turn is logged like this:

```
GILIRAN jeda 1,8 dtk (suara terakhir -> suara pertama) | dari transkrip 1,2 dtk | Google: ya (1) | jawaban 6,4 dtk | rms puncak 2400
  dengar: "..."
  jawab : "..."
```

`jeda` is the delay from the user's last sound to the first audio of the answer arriving at the relay. Every 30 s an `AUDIO MASUK` line reports the real-time ratio of incoming audio (normally 1.00×), the WebSocket backlog to Gemini, and the noise level.

## Memory files

One JSON file per device in the `relay-data` volume, named after the MAC address (colons → `_`):

```bash
docker exec xiaozhi-relay cat /app/data/ingatan/<mac>.json   # view
docker exec xiaozhi-relay rm  /app/data/ingatan/<mac>.json   # forget everything
```

These are private conversation notes. They never go into the repo.

## Notes and risks

- The default model `gemini-2.5-flash-native-audio-preview-12-2025` is scheduled to shut down on **31 Mar 2027**. Google Search on Gemini 3+ Live has no free quota (billing required).
- A Gemini Live connection lasts about 10 minutes. The relay closes idle sessions so each wake word starts a fresh one. Session resumption is not implemented yet.
- With `RELAY_BUILTIN_TOOLS=on`, the AI could approve devices or change its own voice or persona when asked. Keep it off.
- On the Gemini free tier, Google may use conversation content to improve its products.
