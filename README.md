# Speaker AI ESP32: meet Dexter

A DIY, portable AI voice assistant built on the **ESP32-S3-N16R8**. You can talk to it in Indonesian or English, ask it anything, and use it to switch simple smart-home devices on and off. The hardware is hand-wired from off-the-shelf modules. The firmware is a fork of [xiaozhi-esp32](https://github.com/78/xiaozhi-esp32). For the AI "brain", you can use either the official xiaozhi cloud or your own self-hosted server.

The build is documented in public as the Instagram series **"Asisten Pintar"** ([@raihan.alfarij](https://www.instagram.com/raihan.alfarij/)).

<p align="center">
  <img src="hardware/photos/breadboard-dexter.jpg" width="600" alt="Dexter on the breadboard: ESP32-S3 devkit, OLED face, microphone, amplifier and speaker">
  <br><em>The breadboard prototype. Since 21 December 2026 Dexter runs on perfboard inside a reused Bluetooth speaker case.</em>
</p>

## Features

**Working today (December 2026)**

- On-device wake word **"Hi Dexter"** (a custom phrase on ESP-SR MultiNet; release v0.1.0 still uses "Hi, Jason"). You can also press BOOT (or the case's Play/Pause button) to talk.
- Natural voice conversation in Indonesian and English.
- **Dexter's face** on a 1.3" OLED: an idle clock, plus listening, thinking, talking and smiling eyes. Boot, Wi-Fi setup and update screens use the same face.
- Volume control with two buttons or by voice, with an on-screen volume popup.
- **Battery power**: two 18650 cells behind a 5 V UPS module. Unplug the USB cable and Dexter keeps running, even while music plays. Battery life hasn't been measured yet.
- **Power button and battery gauge**: hold the button to switch Dexter on or off, tap it to see the battery percentage and voltage. A small battery icon sits on the clock, music and lyric screens. The firmware also warns at 20% and 10% and shuts down at 3.3 V.
- Voice control of a demo lamp over MCP (the Model Context Protocol, which lets the AI call device functions).
- With the self-hosted server: real-time Gemini Live voice, Google Search for live information (e.g. today's gold price), a custom persona and voice, and memory of past conversations.
- With the self-hosted server: **Spotify music from the speaker itself** (Premium required). Soloist, Spotify's official headless Connect client, runs on the server, and the relay streams its audio to the speaker. Pick Dexter in the Spotify app: the song plays right away while Dexter is awake, or once you wake it with the wake word or BOOT. Music paused for a question resumes by itself afterwards. The OLED shows the title, artist and progress, or the line being sung (synced lyrics from [LRCLIB](https://lrclib.net)). Hold BOOT to switch views. See [how playback works](server/relay/README.md#music-spotify) and [lyrics](server/relay/README.md#lyrics).
- With the self-hosted server: a **sound tuning page** in the dashboard (low cut, 5-band EQ, separate music and voice volume) that applies live, without a restart. See [Sound tuning](server/relay/README.md#sound-tuning).

**Planned**

- WS2812 LED ring as a status light.
- A printed circuit board and a 3D-printed enclosure (later).
- MQTT and Home Assistant integrations.
- Bluetooth output to other speakers. This is postponed because the ESP32-S3 has no Bluetooth Classic.

## Status

| Phase | Scope | Status |
|---|---|---|
| 0 | Parts, repository, product spec | ✅ Done (17 Nov 2026) |
| 1 | Breadboard + stock xiaozhi firmware | ✅ Done (19 Nov 2026) |
| 2 | Self-built firmware + self-hosted AI server | 🟡 Firmware ✅ (1 Dec). Gemini Live relay running since 6 Dec, now tuning |
| 3 | Firmware mods: OLED face, buttons, LED ring | 🟡 OLED face ✅, volume and power buttons ✅, music & lyric screens ✅, LED ring pending |
| 4 | Music & IoT plugins | 🟡 Spotify ✅ (15 Dec), lyrics ✅ (22 Dec), IoT pending |
| 5 | Battery power + enclosure | 🟡 5 V UPS module + 2 × 18650, perfboard inside a reused Bluetooth speaker case (21 Dec), power button and battery gauge (28 Dec). Battery life not measured yet |
| 6 | v1.0 release | ⚪ Not started |

Day-to-day progress is logged in [`docs/devlog.md`](docs/devlog.md) (in Indonesian).

## How it works

```
┌────────── Speaker (ESP32-S3) ──────────┐          ┌──────── Brain: pick one ─────────┐
│ INMP441 mic ─► wake word (on device)   │          │ A. Official xiaozhi cloud        │
│ 2× MAX98357A ─► two 4 Ω drivers        │ ◄─WiFi─► │    (default, nothing to host)    │
│ SH1106 OLED face · buttons · lamp      │          │ B. Self-hosted relay ─► Gemini   │
└────────────────────────────────────────┘          │    Live + Google Search + memory │
                                                    └──────────────────────────────────┘
```

**The firmware is the same for both brains.** The speaker reads a server address (the "OTA URL") from its Wi-Fi setup page. Leave it empty to use the official cloud, or point it at your own server.

## Hardware

| Part | Notes |
|---|---|
| ESP32-S3-N16R8 devkit | 16 MB flash, 8 MB octal PSRAM. Pin layout of the ESP32-S3-DevKitC-1 |
| INMP441 | I2S MEMS microphone |
| MAX98357A × 2 | I2S class-D amplifier, 3.2 W into 4 Ω at 5 V. One per driver |
| Speaker | 2 × 4 Ω, 10 W drivers in their original enclosure (a reused Bluetooth speaker) |
| SH1106 OLED | 1.3", 128×64, I2C |
| 4 push buttons | Volume +, volume −, Play/Pause (parallel to BOOT), power. Dexter reuses the speaker case's buttons. 10 kΩ pull-ups |
| LED + 470 Ω | IoT demo lamp |
| 5 V UPS module | LX-2BUPS: charger, battery protection and 5 V boost in one, 2 × 18650 in parallel. See the note below |
| Power switch (optional) | P-channel MOSFET, BC547, 2 × 1N4148 and a few resistors and capacitors. See the note below |

Full bill of materials: [`docs/hardware/bom.md`](docs/hardware/bom.md).

![Wiring](hardware/schematics/wiring.svg)

| Module | Module pin | ESP32-S3 GPIO | Power |
|---|---|---|---|
| INMP441 | WS / SCK / SD | 4 / 5 / 6 | 3V3 (L/R → GND) |
| MAX98357A #1 and #2 | DIN / BCLK / LRC (shared) | 7 / 15 / 16 | 5V, own wires per module (GAIN the same on both, SD unconnected) |
| SH1106 OLED | SDA / SCL | 41 / 42 | 3V3 |
| Volume − button | to GND | 47 | 10 kΩ pull-up to 3V3 |
| Volume + button | to GND | 40 | 10 kΩ pull-up to 3V3 |
| Power button | to GND through a 1N4148 | 39 | 10 kΩ pull-up to 3V3 |
| Power switch hold | BC547 base via 10 kΩ | 8 | — |
| Battery / charger sensing | voltage dividers | 9 / 10 | — |
| Demo lamp | via 470 Ω to LED | 18 | — |
| BOOT button + Play/Pause in parallel | onboard / to GND | 0 | — |

> **5 V note:** on the clone devkit used here, the 5V pin is not powered from USB. A separate 5 V supply (here the UPS module's output) feeds the devkit's 5V pin and both amplifiers. Never connect that supply to your computer's USB 5 V.

> **Power switch and battery sensing:** the diagram above doesn't show them yet. The circuit is in [`docs/hardware/power.md`](docs/hardware/power.md) (in Indonesian). Both are optional: without them the same firmware runs, and the battery features stay off.

> **Speaker load:** one 4 Ω or 8 Ω speaker per MAX98357A. Two 4 Ω drivers in parallel make 2 Ω, below what the amplifier is specified for, and can cut out or brown out the board at high volume.

> **Touch pads instead of buttons:** release v0.1.0 and builds before 22 Dec 2026 used two TTP223 touch pads (active HIGH) on the same pins. To use them with the current source, set `VOLUME_BUTTON_ACTIVE_HIGH true` in `config.h`.

More detail (in Indonesian): [`docs/hardware/pinout.md`](docs/hardware/pinout.md) · power design [`docs/hardware/power.md`](docs/hardware/power.md).

## Getting started

### 1. Flash the firmware

**Option A: prebuilt firmware (no ESP-IDF needed).** This is the quickest way to get started.

> **v0.1.0 needs the older wiring.** It expects TTP223 touch pads (active HIGH) on GPIO 47 and 40, so follow the [v0.1.0 wiring diagram](https://github.com/RaihanAlfarij/speaker-ai-esp32/blob/v0.1.0/hardware/schematics/wiring.svg), not the one above. With push buttons and pull-ups, v0.1.0 reads both volume buttons as held down. For push buttons, use Option B.

1. Download `dexter-v0.1.0-esp32s3-n16r8.bin` from the [latest release](https://github.com/RaihanAlfarij/speaker-ai-esp32/releases/latest).
2. Open [esptool-js](https://espressif.github.io/esptool-js/) in **Chrome or Edge** on a computer. It flashes over USB straight from the browser.
3. Plug in the devkit's USB port, click **Connect**, and pick its serial port. If it won't connect, hold **BOOT** while you click Connect.
4. Click **Erase Flash**. This is recommended for a clean first install.
5. Set **Flash Address** to `0x0`, choose the downloaded `.bin`, and click **Program**. It takes 1–2 minutes.
6. Press **RESET** on the devkit, or unplug and replug it.

Prefer the command line? `python -m esptool --chip esp32s3 -p <PORT> write-flash 0x0 dexter-v0.1.0-esp32s3-n16r8.bin`

The prebuilt v0.1.0 firmware has an Indonesian UI and the "Hi, Jason" wake word. "Hi Dexter", the music and lyric screens, push-button support, the power button and the battery gauge are already in the source (branch `speaker-ai`) and will be in the next release. For English or another wake word, build from source.

**Option B: build from source.** Use this if you want to change the code or the options. You need **ESP-IDF v6.1.1** (v6.0.1 or newer; 5.x is not supported).

```bash
git clone --recurse-submodules https://github.com/RaihanAlfarij/speaker-ai-esp32.git
cd speaker-ai-esp32/firmware/xiaozhi-esp32
python scripts/build.py bread-compact-wifi --language id-ID --wake-word custom --build-options-json '{"display_model":"OLED_SH1106_128X64"}'
idf.py -p <PORT> flash monitor
```

When `build.py` asks for a variant, choose `bread-compact-wifi`. `--wake-word custom` gives the "Hi Dexter" wake word; use `--wake-word wn9_hijason_tts2` for "Hi, Jason". Use `--language en-US` for an English UI. The firmware lives in the `firmware/xiaozhi-esp32` submodule (fork `RaihanAlfarij/xiaozhi-esp32`, branch `speaker-ai`). The Windows PowerShell command, backup tips and troubleshooting are in [`firmware/README.md`](firmware/README.md).

### 2. Connect to Wi-Fi

On first boot, the speaker opens a hotspot named `Xiaozhi-XXXX`. Join it, open `http://192.168.4.1`, and pick your Wi-Fi network. To reopen this page later, press **BOOT** once while the speaker is still connecting at startup.

### 3. Choose a brain

- **A. Official xiaozhi cloud (quick start).** Leave *Custom OTA URL* empty. The speaker shows and speaks a 6-digit activation code. Add the device with that code in the console at [xiaozhi.me](https://xiaozhi.me). You get Dexter's face, the Indonesian UI, the wake word and the volume controls. The persona and voice are set in the xiaozhi console.
- **B. Your own server (full Dexter).** Run the Gemini Live relay with Docker on a PC at home, then set *Custom OTA URL* (Advanced tab of the Wi-Fi page) to `http://<server-ip>:3000/xiaozhi/ota/`. You'll need your own Gemini API key. See [`server/README.md`](server/README.md).

### Controls

| Action | How |
|---|---|
| Start talking | Say "Hi Dexter" ("Hi, Jason" on v0.1.0), or click **BOOT** / Play/Pause |
| End the conversation | Click **BOOT**, or just say goodbye (self-hosted relay) |
| Volume | V+ = +10, V− = −10 (touch pads on v0.1.0), hold to repeat. Or ask: "set the volume to 50" |
| Music view | Hold **BOOT** about 1.5 s while music plays: music screen → smiling face → lyrics (self-hosted relay, not in v0.1.0) |
| Power on / off | Hold the power button about 1 s / 2 s (not in v0.1.0) |
| Battery level | Tap the power button, or hold **BOOT** about 1.5 s while Dexter is idle (not in v0.1.0) |
| Wi-Fi setup | Press **BOOT** once while the speaker is connecting at startup |

## Repository layout

```
firmware/        xiaozhi-esp32 fork (git submodule) + build guide
hardware/        wiring schematic and photos
server/          self-hosted brain: Gemini Live relay, xiaozhi-esp32-server config, gold-price service
docs/            status notes, product spec, hardware design, decision records, devlog
content/         planning for the "Asisten Pintar" video series (raw media is git-ignored)
.claude/skills/  Claude Code skill used to edit the series' videos
CLAUDE.md        working notes for Claude Code (AI assistant)
```

Each folder has its own README. Internal notes, decision records and the devlog are written in **Indonesian**. READMEs are in English.

## Credits

- [78/xiaozhi-esp32](https://github.com/78/xiaozhi-esp32): firmware base (MIT)
- [xinnan-tech/xiaozhi-esp32-server](https://github.com/xinnan-tech/xiaozhi-esp32-server): open-source xiaozhi server (MIT)
- [5ch4um1/xiaozhi-server-nodejs](https://github.com/5ch4um1/xiaozhi-server-nodejs): the "Xiaozhi Universal Relay" that the Gemini Live relay is based on (MIT)
- Espressif [ESP-IDF](https://github.com/espressif/esp-idf) and [ESP-SR](https://github.com/espressif/esp-sr)

## License

MIT. See [`LICENSE`](LICENSE). Code derived from the projects above keeps their original MIT licenses.
