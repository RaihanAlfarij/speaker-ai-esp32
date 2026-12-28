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
| Device commands | A command the device doesn't answer within 5 s, or answers with an error, is reported to Gemini as failed, with the reason. Upstream reported `success: true` in both cases, so the assistant claimed things it hadn't done. Modules on `/mcp` that miss three pings (9 s) are dropped, a device that reconnects replaces its old connection, and a malformed WebSocket frame no longer takes the relay down |
| Ending a chat | Local tool `akhiri_percakapan`: when the user clearly says goodbye, the goodbye plays once and the session closes. Idle sessions close after `RELAY_IDLE_CLOSE_S` |
| OLED face | Sends xiaozhi `{"type":"llm","emotion":...}` messages. `thinking` when the user stops talking, `neutral` when the answer starts, `happy` on cheerful words or laughter. Needs the Dexter firmware |
| Memory | When a session closes, its transcript is summarized into 0–5 dated notes per device. The notes are added to the next session's prompt |
| Music (Spotify) | Local tools `putar_lagu` / `kontrol_musik`. Spotify's official headless client (Soloist) plays into a virtual sink on the server; the relay captures it, makes it louder with a limiter, and streams it to the speaker as Opus. Paused music resumes by itself after a conversation, and songs started from the Spotify app reach the speaker too. Song info goes to the OLED. See [Music (Spotify)](#music-spotify) |
| Lyrics | Synced lyrics from [LRCLIB](https://lrclib.net) for each song (title + artist + duration), sent to the OLED line by line as `#LIRIK`. See [Lyrics](#lyrics) |
| Sound tuning | Dashboard tab **Suara**: low cut, 5-band EQ, separate music and voice volume, applied live before the limiter. See [Sound tuning](#sound-tuning) |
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

**Persona.** Set it per device in the dashboard (Config → System Prompt). Dexter's actual prompt, voice and tool settings are in [`persona-dexter.md`](persona-dexter.md). Deleting a device in the dashboard also wipes its config, so that file is the copy to restore from.

The relay always appends its own rules after the persona: ask again when speech is unclear, don't answer pure noise, don't invent memories or actions, quote the source of numbers, and end the session on goodbye.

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
| `RELAY_MUSIK` | off | `on` = music tools and audio capture (needs Soloist, see [Music (Spotify)](#music-spotify)) |
| `SOLOIST_WS` | `ws://127.0.0.1:9090` | Soloist's local WebSocket API |
| `MUSIK_SUMBER` | `dexter_music.monitor` | PulseAudio/PipeWire source to capture (the virtual sink's monitor) |
| `SPOTIFY_MARKET` | ID | Market for song search |
| `PULSE_SERVER` | — | Socket of the host's PipeWire-Pulse server, e.g. `unix:/run/user/1000/pulse/native` |
| `MUSIK_GAIN_DB` | 0 | Music gain in dB (0 = off, untouched audio). Dexter uses 6 |
| `MUSIK_BATAS_DBFS` | -1 | Limiter ceiling: music peaks never go above this |
| `MUSIK_LEPAS_MS` | 200 | Limiter release time. Shorter = louder but can "pump" |
| `MUSIK_LANJUT` | on | Music paused by the wake word or BOOT resumes by itself after the conversation. `off` = it stays paused until asked |
| `MUSIK_LANJUT_HENING_S` | 3 | Seconds of silence before paused music resumes (Dexter uses 3) |
| `MUSIK_DARI_HP` | on | Songs started from the Spotify app also reach the speaker. `off` = only songs started through Dexter |
| `RELAY_TUNING` | on | Sound tuning page in the dashboard (see [Sound tuning](#sound-tuning)). `off` = no processing |
| `RELAY_LIRIK` | off | Song lyrics (see [Lyrics](#lyrics)). `log` = look them up and log found / not found only. `on` = also send them to the speaker (needs firmware with lyric mode) |
| `LIRIK_OFFSET_MS` | 300 | Lyric delay in ms. Positive = lines appear later (the speaker's audio lags Soloist's position). Dexter uses 1000 (300 was early, 1300 slightly late) |

Dexter's actual values, with comments, are in [`../docker-compose.yml`](../docker-compose.yml).

## Logs

Each turn is logged like this:

```
GILIRAN jeda 1,8 dtk (suara terakhir -> suara pertama) | dari transkrip 1,2 dtk | Google: ya (1) | jawaban 6,4 dtk | rms puncak 2400 | suara Dexter rms -16.0 dBFS, puncak -1.1 dBFS
  dengar: "..."
  jawab : "..."
```

`jeda` is the delay from the user's last sound to the first audio of the answer arriving at the relay. `suara Dexter` is the loudness of the answer (RMS of the non-silent parts, and peak), so it can be compared with the music level. Every 30 s an `AUDIO MASUK` line reports the real-time ratio of incoming audio (normally 1.00×), the WebSocket backlog to Gemini, and the noise level.

While music plays, every 30 s:

```
MUSIK level 30 dtk (penguat +6 dB, batas -1 dBFS): masuk rms -17.5 dBFS, puncak -2.7 dBFS | keluar rms -12.8 dBFS, puncak -1.0 dBFS | limiter menekan maks 4.3 dB, rata-rata 0.6 dB, aktif 52% waktu
```

`masuk` is the captured audio, `keluar` what goes to the speaker. If `keluar` is still clearly quieter than `suara Dexter`, raise `MUSIK_GAIN_DB`. If the limiter is pressing more than a few dB on average, the music starts to sound squashed: lower it. Other music lines: `MUSIK mulai`, `MUSIK lagu: <title>`, `MUSIK berhenti (<reason>)`, `MUSIK tertunda (<reason>)` / `MUSIK tertunda batal (<reason>)` (paused music waiting to resume), `MUSIK dari HP: ...` (a song started from the phone). Lyrics: `LIRIK ketemu: "<title - artist>" -> <LRCLIB match>, <n> baris, lewat <get|cari>` or `LIRIK tidak ada: "<title - artist>" (<reason>)`. Each Soloist event except position updates is logged as `[musik] Soloist <event>: status <before> -> <after>, aktif ya/tidak`. Tuning changes that are saved, reset or bypassed are logged with a `[suara]` prefix.

## Music (Spotify)

Ask *"Hi Dexter, puterin lagu honeybee"*, or pick **Dexter** in the Spotify app, and the song plays from the speaker itself, the way a smart speaker does. Requires Spotify **Premium**.

```
Soloist (Spotify Connect, user service) ──► PipeWire virtual sink "dexter_music"
                                                     │ .monitor
relay: parec 24 kHz mono ──► EQ + gain + limiter ──► Opus encoder ──► speaker (same path as Dexter's voice)
relay ◄── WebSocket 127.0.0.1:9090 (play / pause / next) ──► Soloist
relay ──► Spotify Web API (search + track info, app token)
relay ──► LRCLIB (synced lyrics, one lookup per song)
```

**Why this route.** Spotify Connect directly on the ESP32 (cspot / librespot) was tested first: Spotify rejected the audio keys on this account (`error audio key`), and cspot upstream is unmaintained and would need porting to ESP-IDF 6 (Mbed TLS 4). [Soloist](https://developer.spotify.com/) is Spotify's own headless Connect client for Linux, so it is not affected. The trade-off: audio reaches the speaker as 24 kHz mono, and the speaker only plays while the server is reachable.

**How it behaves**

- `putar_lagu` searches the Web API (client-credentials token, public catalog only) and asks Soloist to play the first match. Playback starts only after Dexter has finished announcing the song.
- `kontrol_musik`: `lanjut` (resume), `berikutnya` (next), `sebelumnya` (previous), `stop`. Spotify's "previous" only restarts the current song once it has played a few seconds, and doesn't start a paused player. So when the title hasn't changed, the relay sends "previous" a second time, and sends `play` if Soloist still isn't playing.
- While music plays, the device stays in its "speaking" state: the mic is not sent, but the wake word still works. **"Hi Dexter" or one press of BOOT pauses the music** and starts a conversation (a fresh Gemini session if the old one timed out).
- **Paused music resumes by itself** from where it stopped once the conversation is over: after `MUSIK_LANJUT_HENING_S` (3 s) without anyone talking, counted from the last voice (yours or Dexter's) or from when the speaker starts listening again. So a wake word with no question resumes the song about 3 s after the chime, and you can still ask a follow-up right after an answer. Saying goodbye (`akhiri_percakapan`, e.g. *"udah, makasih"*) resumes it right after the goodbye instead of closing the mic. As a safety net it resumes at the latest 5 s before the idle timeout (`RELAY_IDLE_CLOSE_S`). If the Gemini session closes during the pause, a new one is opened once.
- It does **not** resume if you ask to stop, start another song (that one plays instead, about 1 s after Dexter finishes), pause from the phone, move playback to another device, or press BOOT a second time (that closes the mic).
- **Starting from the phone.** Pick Dexter in the Spotify app and press play. If Dexter is awake (a conversation is open), the song comes out right away. If Dexter is asleep there is no connection, and the relay can't wake the speaker: Soloist plays silently until you wake Dexter with the wake word or BOOT. The relay then pauses the song and resumes it like above. The part that played while Dexter was asleep is skipped. Waking the speaker by itself needs a firmware change and isn't done yet.
- Pausing from the phone or picking another device in Spotify stops the music on the speaker.
- If a song from the phone starts within a few seconds of waking Dexter, the speaker answers the relay's tool request slowly while it decodes music, so that Gemini session can start without the device tools (volume, lamp). The next session has them again.
- Gemini closes its session after about 2 minutes without input (`1008 client inactivity`). That is expected during music. The connection to the speaker stays open.
- **OLED.** Song info is sent as a subtitle starting with `#MUSIK` (the Dexter face never shows subtitles):
  `#MUSIK\n<1 playing / 0 paused>\n<duration ms>\n<position ms>\n<title>\n<artist>`, or `#MUSIK\n-` when the music screen should close. It is sent 1.5 s after the music starts, every 10 s, and whenever Soloist reports a change. The Dexter firmware (`dexter_musik.cc`) draws title, artist, a progress line and the position/duration from it. Holding BOOT for about 1.5 s cycles this screen, the smiling face and the lyric screen (see [Lyrics](#lyrics)). Soloist's own events don't carry the artist in a form the relay can read, so artist, duration and album are looked up once per song from the Web API (`GET /v1/tracks/{id}`, same app token). Before that, songs Soloist moved on to by itself showed no artist.

**Server setup (one time, on the host, not in Docker)**

1. Soloist binary from Spotify's developer site (API key from a Premium account). Builds expire after **90 days**: the log at startup shows how many days are left.
2. Virtual sink: a PipeWire config in `~/.config/pipewire/pipewire.conf.d/` that creates a null sink named `dexter_music`.
3. Soloist as a **user** systemd service: `--device-name Dexter --pipewire-device dexter_music --ws 127.0.0.1:9090`, API key in an `EnvironmentFile` (mode 600).
4. `loginctl enable-linger <user>`, so PipeWire and Soloist keep running without an SSH session.
5. Disable `avahi-daemon` if Soloist doesn't appear in the Spotify app: both announce mDNS on UDP 5353 and the device never shows up. Pair once from the phone.
6. Spotify app in the [developer dashboard](https://developer.spotify.com/dashboard) for the Web API search. Put `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in `relay.env`.

In [`../docker-compose.yml`](../docker-compose.yml) the relay runs with `network_mode: host` (to reach Soloist on `127.0.0.1`) and mounts the user's PipeWire-Pulse socket `/run/user/1000/pulse`. `parec` is installed in the image.

**Risks**

- Soloist's WebSocket API has **no authentication**. Keep it on `127.0.0.1`.
- Spotify's terms forbid recording or redistributing content. Capturing your own playback for your own speaker is a grey area. Don't expose the relay outside your home network.
- Spotify's Developer Policy (section III, item 3) forbids letting users control Spotify by voice through an assistant, which is what `putar_lagu` / `kontrol_musik` do. Picking Dexter in the Spotify app is ordinary Spotify Connect and involves no voice.

## Lyrics

The relay can show the line being sung on the speaker's OLED. In the Dexter firmware, holding BOOT during music cycles the music screen, the smiling face and the lyric screen (current line, up to two rows, a divider, then the next line; the text slides up on each new line). Dexter runs `RELAY_LIRIK=on` with `LIRIK_OFFSET_MS=1000`.

- **Source.** [LRCLIB](https://lrclib.net), a free, community-made database of time-stamped (LRC) lyrics that needs no API key. Requests send a User-Agent naming this project.
- **Matching.** Once per song, right after it changes: `/api/get` with title, first artist, album and duration, then `/api/search` with title and artist. A search result is only used if it has synced lyrics, the artist matches and the duration is within ±2 s (also tried with the title stripped of "- Remastered", "(feat. …)" and similar). Without an artist the relay searches by title alone, and the duration must match. Results stay in memory (songs without lyrics are retried after 6 hours). A lookup takes about 0.5 s.
- **Text.** The OLED font only has basic Latin letters, so accents are removed, curly quotes are straightened and text mangled by a wrong encoding (`ADÃ‰LA`) is repaired. Lyrics where more than 30% of the lines are in another script count as no lyrics.
- **To the speaker.** Whenever the line changes (checked every 100 ms against Soloist's position minus `LIRIK_OFFSET_MS`):
  `#LIRIK\n<line index>\n<current line>\n<next line>`. Index −1 = intro (the current line is the song title). An empty LRC line is an instrumental break, shown as `...`. `#LIRIK\n-` = this song has no lyrics, so the speaker shows the normal music screen.
- **Modes.** `off`, `log` (look up and log only), `on` (also send to the speaker). Firmware without lyric mode treats any subtitle other than `#MUSIK` as Dexter talking again and closes the music screen, so use `log` with it.
- Lyrics are copyrighted. The relay only shows them on your own speaker and never writes them to disk.

## Sound tuning

The dashboard's **Suara** tab (`http://<server-ip>:3000/#suara`, same login as the dashboard) shapes everything the relay sends to the speaker: music and Dexter's voice. Sounds played by the firmware itself (the chime, notifications) are not affected.

| Control | Range | What it is |
|---|---|---|
| Low cut | off, 10–300 Hz | 2nd-order Butterworth high-pass (12 dB/octave). Small drivers can't play deep bass; cutting it saves amplifier headroom and keeps the limiter from working hard |
| EQ 5 band | ±12 dB | 80 Hz low shelf, 250 Hz / 1 kHz / 3 kHz peaking (Q 1), 8 kHz high shelf. The relay works at 24 kHz, so nothing above 12 kHz reaches the speaker; that's why the top band is 8 kHz |
| Music volume | −18 to +6 dB | On top of `MUSIK_GAIN_DB` (0 dB = unchanged) |
| Voice volume | −18 to +6 dB | Dexter's voice |

- **Order.** Music: EQ → `MUSIK_GAIN_DB` → limiter. Voice: EQ → voice volume → limiter (no extra gain). With flat settings Dexter's voice is passed through untouched.
- **Live.** Changes apply to the next audio chunk, without a restart. **Simpan** (save) writes `/app/data/suara.json` in the `relay-data` volume, which is loaded at startup. **Kembalikan** goes back to the saved values, **Reset datar** sets everything flat (not saved until you save). **Bypass** plays without tuning so you can compare. It isn't saved, and moving any slider turns it off.
- **Feedback.** The page draws the EQ response (same formulas as the relay) and shows, once per second, how hard the limiter works: maximum reduction, percent of the time, and the peak before the limiter. Mostly red means too much bass or volume: the sound only gets more compressed, not louder.
- **API** (login required): `GET`/`POST /api/suara`, `POST /api/suara/simpan`, `/reset`, `/kembalikan`, `GET /api/suara/meter`.
- Filter coefficients from Robert Bristow-Johnson's *Audio EQ Cookbook*. Processing costs about 50 ms of CPU per minute of audio.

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
- The Soloist build used for music expires every 90 days and must be replaced (see [Music (Spotify)](#music-spotify)).
