# AC module

A small ESP32 that lets Dexter control two workshop air conditioners, a Sharp and a Panasonic, by voice. It joins the self-hosted [relay](../../server/relay/README.md) as its own MCP device and acts as an infrared remote.

```
"Hi Dexter, turn on both ACs" → speaker → relay (Gemini) → atur_ac tool → this module → IR LEDs → ACs
```

Status: works on perfboard (30 Dec 2026).

## Hardware

- ESP32 DevKit (WROOM-32)
- 2 × 5 mm infrared LED, each with a 2N2222, a 47 Ω and a 1 kΩ resistor
- 1838 infrared receiver module
- 220–470 µF capacitor

![AC module wiring](schematic/wiring.svg)

The same connections as a table:

| From | To |
|---|---|
| `VIN` (5 V) | 47 Ω → LED anode, one resistor per LED |
| LED cathode | 2N2222 collector |
| 2N2222 emitter | GND |
| GPIO 26 → 1 kΩ | base of the Sharp transistor |
| GPIO 25 → 1 kΩ | base of the Panasonic transistor |
| 1838 signal | GPIO 27 |
| 1838 power | **3V3**, never 5 V |
| Capacitor | `VIN` to GND |

The 2N2222 pin order differs between manufacturers. The ones used here are E-B-C, flat side facing you. Measure yours first.

**Placement matters:**

- Point each LED straight at its AC. The beam is narrow, and at about 45° commands were often missed.
- Put the 1838 where it catches the reflection of both LEDs. The module listens to every code it sends and reports a problem if it does not hear it.

## Build and flash

You need VS Code with PlatformIO.

1. Copy `src/contoh-secrets.h` to `src/secrets.h` and set `MODUL_TOKEN` to a random string (letters and digits, at least 16). `secrets.h` is ignored by git.
2. Set your relay's address in `src/main.cpp`. `kRelayDiRouter` is its address on your router's network. `kRelayDiHotspot` is only used when the relay machine is also the Wi-Fi hotspot.
3. Open this folder in VS Code and run **Upload and Monitor**.
4. On your phone, join the `Modul-AC` hotspot and open `http://192.168.4.1` to pick a 2.4 GHz Wi-Fi network. The module must be able to reach the relay from it. Hold **BOOT** for 3 seconds to change the network later.
5. In the relay dashboard: **MCP Devices** → `ac-workshop` → **Approve**, then the speaker's Config → **Expose Tools from MCP Devices** → tick it → **Save**.

The relay locks the first token it sees to `ac-workshop`. If you change the token, delete the device in the dashboard first. The connection is not encrypted, so keep it on your local network.

If the first build fails with `No module named 'intelhex'`, run `package-postinstall.py` in `~/.platformio/packages/tool-esptoolpy` with PlatformIO's Python.

## Testing the hardware

The same firmware does the testing and the daily work. Type these in the serial monitor, no relay needed:

| Command | What it does |
|---|---|
| `tes` | Sends 5 codes per LED and checks each one with the 1838. Expect 5 out of 5 for both. It never touches the Panasonic's power. The Sharp gets its last known state again, or off if that is unknown. |
| `led sharp`, `led panasonic` | Blinks that LED for 10 seconds. Look at it through a phone camera to confirm which LED is which, because the 1838 cannot tell two swapped LEDs apart. |

## Commands

The relay calls one tool, `atur_ac`. The same commands can be typed in the serial monitor.

| Argument | Values |
|---|---|
| `ac` | `sharp`, `panasonic`, `semua` (both) |
| `aksi` | `nyalakan` (on), `matikan` (off), `atur` (change settings), `catat_nyala` / `catat_mati` (correct the stored state, sends nothing) |
| `suhu` | 16–30 °C, optional |
| `kipas` | `pelan` (low), `sedang` (medium), `kencang` (high), `auto`, optional |

Monitor examples: `nyalakan semua 24`, `atur sharp 20 kencang`, `matikan panasonic`, `status`, `wifi`.

## The Panasonic toggle

This Panasonic remote sends the same code for on and off, and the module cannot see the AC. It keeps the last known state in flash and follows these rules (`src/aturan.h`, checked at compile time):

- One AC named: the request is trusted and the power code is sent.
- Both ACs: the Panasonic is skipped if the stored state already matches.
- The same request within 5 seconds is not sent twice.
- If the 1838 does not hear the code, the state becomes unknown and Dexter says the signal probably did not arrive.
- Pressing the real remote towards the 1838 updates the state too.

If it still gets out of step, say "the Panasonic is actually off" and the module corrects its record without sending anything.

The Sharp has separate on and off codes, so it does not have this problem. Its settings code is also its on code, so changing the temperature turns it on.

## Using other air conditioners

The codes in `src/kode.h` come from recordings of the real remotes: `SHARP_AC` (model A907) for a Sharp AH-A12SAY and `PANASONIC_AC32` for a Panasonic CS-PC18GKP. For another model, record your remote with the `IRrecvDumpV2` example from [IRremoteESP8266](https://github.com/crankyoldgit/IRremoteESP8266), then replace the code builders in `kode.h`.

## Files

| File | Contents |
|---|---|
| `src/main.cpp` | Wi-Fi setup, relay connection, the tool, sending and listening |
| `src/kode.h` | IR codes for both ACs, and decoding of what the 1838 hears |
| `src/aturan.h` | When to send the Panasonic power code, with its tests |
| `src/contoh-secrets.h` | Template for `secrets.h` |
| `platformio.ini` | Pinned platform and library versions |
| `schematic/wiring.svg` | The wiring diagram above |
| `schematic/gen_wiring.py` | Draws the diagram, with the GPIO numbers read from `src/main.cpp`. Run `python gen_wiring.py` after changing a pin. |
