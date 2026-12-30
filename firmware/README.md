# Firmware

The firmware is a fork of [78/xiaozhi-esp32](https://github.com/78/xiaozhi-esp32) (MIT), included here as a git submodule:

| | |
|---|---|
| Submodule path | `firmware/xiaozhi-esp32` |
| Fork | [RaihanAlfarij/xiaozhi-esp32](https://github.com/RaihanAlfarij/xiaozhi-esp32) |
| Working branch | `speaker-ai` |
| Upstream base | xiaozhi-esp32 **v2.6.0** |
| Board profile | `bread-compact-wifi` (ESP32-S3) |

The AC module, a separate ESP32 that controls two air conditioners, is in [`modul-ac/`](modul-ac/README.md).

## What's changed from upstream

Almost all changes are in `main/boards/bread-compact-wifi/`. The only change outside it is a small patch in `scripts/build.py` (marked `[Raihan]`) that adds `--wake-word custom`. The rest of the upstream code is untouched, so merging new upstream releases stays simple.

| File | Change |
|---|---|
| `dexter_display.h/.cc` (new) | `DexterDisplay`, a subclass of `OledDisplay`. It draws Dexter's full-screen face: an idle clock with scrolling digits (dimmed, shifted 2 px a minute against burn-in), eyes for listening, thinking and talking, and a smile. The boot, Wi-Fi setup, activation and update screens use Dexter's eyes plus one line of text. Volume changes show a popup on the right edge. A small battery icon sits on the idle, music and lyric screens, and a popup with the percentage and voltage slides down on request |
| `dexter_musik.h/.cc` (new) | `LayarMusik`, the music screen: scrolling title, artist, a progress line, and the position and duration. It appears when the self-hosted relay sends song info (a subtitle starting with `#MUSIK`). `LayarLirik`, the lyric screen: the line being sung (up to two rows) above a divider and the next line, sliding up on each new line, from `#LIRIK` subtitles |
| `dexter_daya.h/.cc`, `dexter_baterai.h/.cc` (new) | Power button and battery. Drives GPIO 8 HIGH before `app_main` to keep the power switch on, and LOW after a 2 s press. Reads the battery and charger voltage once a second, warns at 20% and 10%, and shuts down at 3.3 V. Without the battery divider these features stay off |
| `font_jam_dexter.c`, `font_ikon_dexter.c` (new) | Clock font (Inter, 20×24), icons, and the small digits and player icons of the music and battery screens |
| `compact_wifi_board.cc` | Uses `DexterDisplay`. The volume buttons step ±10 per press and auto-repeat when held. Holding BOOT while music plays cycles the music view (music screen → smile → lyrics); while idle it shows the battery |
| `config.h` | `TOUCH_BUTTON_GPIO` → `GPIO_NUM_NC` (push-to-talk moved to BOOT), `VOLUME_DOWN_BUTTON_GPIO` 39 → **47**, `VOLUME_BUTTON_ACTIVE_HIGH false` (push buttons to GND since 22 Dec; set `true` for TTP223 touch pads, as release v0.1.0 used). New: `POWER_BUTTON_GPIO` 39, `POWER_HOLD_GPIO` 8, `BATTERY_GPIO` 9, `USB_GPIO` 10, and `BATTERY_KOREKSI` to calibrate the voltage reading |
| `config.json` | Own board identity, `raihan-dexter`, instead of `bread-compact-wifi`. On the official xiaozhi cloud each board name has its own OTA update channel, so under the stock name an update could replace Dexter with the stock firmware. Give your own variant its own name too. `CONFIG_SEND_WAKE_WORD_DATA=n`: plays a "ting" when ready to listen and doesn't upload the wake-word audio. Custom wake word "Hi Dexter": `CONFIG_CUSTOM_WAKE_WORD="hi dexter"`, threshold 15, English MultiNet7 model (`CONFIG_SR_MN_EN_MULTINET7_QUANT`) |
| `scripts/build.py` | New `--wake-word custom` value. It turns on the MultiNet custom wake word and takes the phrase from `config.json`. Upstream `build.py` always forces the custom wake word off |

The thinking and smiling faces react to `llm` emotion messages from the server. The self-hosted relay sends these on purpose (see [`../server/relay/`](../server/relay/README.md)).

Wiring: [`../hardware/schematics/wiring.svg`](../hardware/schematics/wiring.svg) · pin table: [`../docs/hardware/pinout.md`](../docs/hardware/pinout.md)

## Prebuilt firmware (no ESP-IDF)

Every [release](https://github.com/RaihanAlfarij/speaker-ai-esp32/releases) includes a single merged image, e.g. `dexter-v0.2.0-esp32s3-n16r8.bin`, that is flashed at address `0x0`:

- **Browser:** [esptool-js](https://espressif.github.io/esptool-js/) in Chrome/Edge → Connect → Erase Flash → address `0x0` + the `.bin` → Program → reset.
- **Command line:** `python -m esptool --chip esp32s3 -p <PORT> write-flash 0x0 dexter-v0.2.0-esp32s3-n16r8.bin`

The image covers the whole flash from `0x0`, so it **erases saved Wi-Fi settings and the custom OTA URL**. To update a speaker that already runs your own build, use `idf.py flash` instead. That only writes the changed partitions.

| Release | Firmware commit | Base | UI / wake word |
|---|---|---|---|
| **v0.2.0** | `b34642f` (branch `speaker-ai`) | xiaozhi-esp32 v2.6.0 | Indonesian / "Hi Dexter" |
| v0.1.0 | `4b43b84` (branch `speaker-ai`) | xiaozhi-esp32 v2.6.0 | Indonesian / "Hi, Jason" |

New in v0.2.0: the custom wake word "Hi Dexter" (`c3961e8`), the music screen (`ac78a2f`), push buttons instead of touch pads (`31fc3e8`), the lyric screen (`f7bfba4`), the power button and battery gauge (`2d1903a`), and its own board identity (`b34642f`).

v0.1.0 is kept for reference only. It expects TTP223 touch pads (active HIGH) on GPIO 47 and 40, wired as in the [v0.1.0 diagram](https://github.com/RaihanAlfarij/speaker-ai-esp32/blob/v0.1.0/hardware/schematics/wiring.svg), and it still uses the stock board name, so an update from the official cloud could replace it.

### Making a release image

After a build, merge the parts listed in `build/flash_args` into one file. Run this from `firmware/xiaozhi-esp32/build`:

```bash
python -m esptool --chip esp32s3 merge-bin -o ../../../dist/dexter-vX.Y.Z-esp32s3-n16r8.bin @flash_args
```

That gives `0x0` bootloader, `0x8000` partition table, `0xd000` OTA data, `0x20000` app (`xiaozhi.bin`) and `0x800000` assets, with gaps filled with `0xFF`. Before you publish, test the merged file on a real board the way a new user would: back up the full flash, flash the image, set up Wi-Fi with an empty Custom OTA URL, and check that the serial log says `Ota: Current is the latest version`. Then write the backup back. Attach it plus its SHA-256 checksum to a GitHub release. `dist/` is git-ignored.

## Requirements

| | |
|---|---|
| ESP-IDF | **v6.1.1** (v6.0.1 or newer; ESP-IDF 5.x is not supported). Install it with **EIM**, the ESP-IDF Installation Manager (the official installer since v6.0) |
| Target | `esp32s3` |
| Repository path | No spaces in the path |
| Windows | `git config --global core.longpaths true` |
| Disk | ≥ 15 GB free |

> The ESP-IDF VS Code extension has its own version number (v2.3.x). That is not the ESP-IDF version.

Before you build xiaozhi, it's worth building the `hello_world` example once. That way any problem shows up as a toolchain problem first.

## Build

Open an ESP-IDF terminal (VS Code: `F1` → *ESP-IDF: Open ESP-IDF Terminal*) and go to the submodule:

```bash
cd firmware/xiaozhi-esp32
```

**Linux / macOS / Git Bash**

```bash
python scripts/build.py bread-compact-wifi --name raihan-dexter --language id-ID --wake-word custom --build-options-json '{"display_model":"OLED_SH1106_128X64"}'
```

**Windows PowerShell.** The `--%` and the escaped quotes are required. Without them PowerShell eats the quotes and the JSON breaks.

```powershell
python scripts/build.py --% bread-compact-wifi --name raihan-dexter --language id-ID --wake-word custom --build-options-json {\"display_model\":\"OLED_SH1106_128X64\"}
```

- `bread-compact-wifi` is the source folder. `--name raihan-dexter` is the board name the firmware reports to the server. The OLED type comes from `display_model`, not from the name.
- `--wake-word custom` gives the "Hi Dexter" wake word. The phrase is `CONFIG_CUSTOM_WAKE_WORD` in `main/boards/bread-compact-wifi/config.json` (lowercase English, no digits or punctuation). `CONFIG_CUSTOM_WAKE_WORD_THRESHOLD` sets the sensitivity: lower reaches further but may wake on its own. For "Hi, Jason", use `--wake-word wn9_hijason_tts2`.
- `--language en-US` gives an English UI. `python scripts/build.py --list-languages` shows all locales.
- To list wake words, run `idf.py set-target esp32s3` and `idf.py reconfigure` once, then `python scripts/build.py --list-wake-words`.
- After the first build, `idf.py build` (or `flash`) rebuilds only the files that changed and keeps the board name. Rerun `build.py` only when you change these options.

Resulting key options in `sdkconfig`: `CONFIG_BOARD_TYPE_BREAD_COMPACT_WIFI`, `CONFIG_OLED_SH1106_128X64`, `CONFIG_LANGUAGE_ID_ID`, `CONFIG_USE_CUSTOM_WAKE_WORD`, `CONFIG_CUSTOM_WAKE_WORD="hi dexter"`, `CONFIG_SR_MN_EN_MULTINET7_QUANT`, octal PSRAM, 16 MB flash.

## Flash

Back up whatever is on the board before flashing your own build for the first time:

```bash
python -m esptool --chip esp32s3 -p <PORT> read-flash 0 0x1000000 backup-full.bin
```

Then flash and open the serial monitor:

```bash
idf.py -p <PORT> flash monitor
```

- `<PORT>` is e.g. `COM5` on Windows or `/dev/ttyACM0` on Linux.
- `idf.py flash` writes per partition. Wi-Fi credentials and the custom OTA URL (stored in NVS) are kept.
- The speech models live in the `assets` partition. Switching between "Hi, Jason" and "Hi Dexter" rewrites it, so flashing only the app partition is not enough.
- If it fails to connect, hold **BOOT** while flashing starts.
- Exit the monitor with `Ctrl+]`. In the log, `>>` is what the speaker heard and `<<` is the reply.
- To restore the backup: `python -m esptool --chip esp32s3 -p <PORT> write-flash 0x0 backup-full.bin`. This overwrites the whole flash, Wi-Fi settings included.

## First boot

1. The speaker opens a hotspot `Xiaozhi-XXXX`. Join it and open `http://192.168.4.1`.
2. Pick your Wi-Fi network.
3. Optional: in the **Advanced** tab, set **Custom OTA URL** to use your own server. Leave it empty for the official xiaozhi cloud.
4. Official cloud: add the device at [xiaozhi.me](https://xiaozhi.me) with the 6-digit activation code. Self-hosted: approve the device in the relay dashboard.

To get back to the setup page later, restart the speaker and press **BOOT** once while it's still connecting.

## Controls

| Input | Action |
|---|---|
| "Hi Dexter" | Wake word |
| BOOT (GPIO 0) or Play/Pause, click | Start / stop a conversation. While connecting at boot: open Wi-Fi setup |
| BOOT, hold about 1.5 s while music plays | Cycle the music screen, the smiling face and the lyric screen (lyrics need the self-hosted relay with `RELAY_LIRIK=on`). The choice is kept until power-off |
| BOOT, hold about 1.5 s while idle | Show the battery percentage and voltage |
| POWER button (GPIO 39), tap | Show the battery percentage and voltage |
| POWER button (GPIO 39), hold 2 s | Switch off. If USB still powers the board it goes to deep sleep instead; press Play/Pause to wake it |
| V+ button (GPIO 40) | Volume +10, hold to repeat |
| V− button (GPIO 47) | Volume −10, hold to repeat |
| Voice | "Set the volume to 50", "turn on the lamp" |

Don't hold Play/Pause (wired to BOOT) while powering up: that puts the ESP32 in download mode. With TTP223 touch pads instead (`VOLUME_BUTTON_ACTIVE_HIGH true`), don't touch them at power-up, they calibrate then.

## Keeping up with upstream

```bash
cd firmware/xiaozhi-esp32
git fetch upstream
git log --oneline speaker-ai..upstream/main
git merge upstream/main
```

If `upstream` isn't set yet: `git remote add upstream https://github.com/78/xiaozhi-esp32.git`.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| "Path too long" errors | `core.longpaths` not enabled, or the repo path is too deep / has spaces |
| Component download fails | `components.espressif.com` is blocked on that network |
| OLED shows random dots ("snow") | Wrong `display_model`. The default is `OLED_SSD1306_128X32` |
| JSON error from `build.py` in PowerShell | Missing `--%` or unescaped quotes |
| `Connect` fails when flashing | Hold BOOT during connect |
| Odd build errors after changing options | `idf.py fullclean`, then build again |
| Wake word only works up close | Expected with a single INMP441. "Hi Dexter" at threshold 15 reaches about 2 m in a quiet room. Lower `CONFIG_CUSTOM_WAKE_WORD_THRESHOLD` for more range, raise it if the speaker wakes up on its own |
