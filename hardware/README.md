# Hardware

| Folder | Contents | Status |
|---|---|---|
| [`schematics/`](schematics/) | Wiring diagrams. Breadboard first, a KiCad/PCB design later | Breadboard wiring ✅ |
| [`photos/`](photos/) | Build photos (keep them small) | ✅ |
| `enclosure/` | 3D-printable case (STL / 3MF / STEP) | Planned (phase 5) |

## Wiring

![Breadboard wiring](schematics/wiring.svg)

- `schematics/wiring.svg`: the current breadboard wiring (15 Dec 2026). The battery circuit and LED ring are not built yet, so they're not shown.
- `schematics/wiring.png`: the same diagram as PNG, for places that don't render SVG.
- `schematics/gen_wiring.py`: the script that draws the diagram. Edit it and run `python gen_wiring.py wiring.svg` to regenerate, then `rsvg-convert -w 1420 wiring.svg -o wiring.png` for the PNG.

## Design documents

These are in [`../docs/hardware/`](../docs/hardware/), in Indonesian:

| File | Contents |
|---|---|
| [`pinout.md`](../docs/hardware/pinout.md) | GPIO assignment, pins to avoid on the N16R8, wiring notes |
| [`bom.md`](../docs/hardware/bom.md) | Bill of materials with purchase status |
| [`power.md`](../docs/hardware/power.md) | Planned battery power: 1S2P 18650 → BMS → IP2312 charger → load sharing → MT3608 boost to 5.1 V |
