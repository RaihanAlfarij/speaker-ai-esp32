# Hardware

| Folder | Contents | Status |
|---|---|---|
| [`schematics/`](schematics/) | Wiring diagrams. A KiCad/PCB design later | Current wiring ✅ (22 Dec) |
| [`photos/`](photos/) | Build photos (keep them small) | ✅ |
| `enclosure/` | 3D-printable case (STL / 3MF / STEP) | Not needed yet: Dexter lives in a reused Bluetooth speaker case (21 Dec) |

## Wiring

![Wiring](schematics/wiring.svg)

- `schematics/wiring.svg`: the current wiring (22 Dec 2026): perfboard inside a reused Bluetooth speaker case, two amplifiers, the case's buttons and a 5 V UPS module. The LED ring isn't built yet, so it's not shown.
- `schematics/wiring.png`: the same diagram as PNG, for places that don't render SVG.
- `schematics/gen_wiring.py`: the script that draws the diagram. Edit it and run `python gen_wiring.py wiring.svg` to regenerate, then `rsvg-convert -w 1420 wiring.svg -o wiring.png` (or `cairosvg wiring.svg -o wiring.png --output-width 1420`) for the PNG.

## Design documents

These are in [`../docs/hardware/`](../docs/hardware/), in Indonesian:

| File | Contents |
|---|---|
| [`pinout.md`](../docs/hardware/pinout.md) | GPIO assignment, pins to avoid on the N16R8, wiring notes |
| [`bom.md`](../docs/hardware/bom.md) | Bill of materials with purchase status |
| [`power.md`](../docs/hardware/power.md) | Battery power: the 5 V UPS module in use since 20 Dec, plus the older discrete design (1S2P → BMS → IP2312 → load sharing → MT3608) kept for a future PCB |
