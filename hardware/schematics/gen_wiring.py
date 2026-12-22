#!/usr/bin/env python3
"""Generate hardware/schematics/wiring.svg (Speaker AI ESP32, wiring as of 22 Dec 2026:
perfboard inside the case of a broken Bluetooth speaker).

Usage:  python gen_wiring.py wiring.svg
Preview: rsvg-convert -w 1420 wiring.svg -o wiring.png
"""
import sys

W, H = 1420, 1360
SANS = "Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
MONO = "ui-monospace, 'JetBrains Mono', Consolas, 'DejaVu Sans Mono', monospace"

C = {
    "mic": "#15803D", "amp": "#2563EB", "i2c": "#7C3AED", "touch": "#0891B2",
    "lamp": "#DB2777", "v33": "#EA580C", "v5": "#DC2626", "gnd": "#111827",
    "spk": "#475569", "box": "#334155", "boxfill": "#F8FAFC", "muted": "#64748B",
    "text": "#0F172A",
}

out = []
def add(s):
    out.append(s)

def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def text(x, y, t, size=14, weight=400, color=None, anchor="start", family=SANS, italic=False):
    color = color or C["text"]
    st = ' font-style="italic"' if italic else ""
    add(f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" '
        f'fill="{color}" text-anchor="{anchor}"{st}>{esc(t)}</text>')

def box(x, y, w, h):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{C["boxfill"]}" '
        f'stroke="{C["box"]}" stroke-width="2"/>')

def wire(points, color, width=3):
    d = "M " + " L ".join(f"{px} {py}" for px, py in points)
    add(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" '
        f'stroke-linejoin="round" stroke-linecap="round"/>')

def dot(x, y, color, r=4.5):
    add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/>')

def pill(cx, cy, label, color):
    w = 14 + 8.5 * len(label)
    add(f'<rect x="{cx - w/2:.1f}" y="{cy - 11}" width="{w:.1f}" height="22" rx="11" fill="{color}"/>')
    text(cx, cy + 4.5, label, size=12, weight=700, color="#FFFFFF", anchor="middle", family=MONO)
    return w

def tag(px, py, label, color, side):
    """Power net tag attached to a module pin. side=+1 -> tag right of pin, -1 -> left."""
    w = 14 + 8.5 * len(label)
    stub = 18
    end = px + side * stub
    wire([(px, py), (end, py)], color, 2.5)
    cx = end + side * w / 2
    pill(cx, py, label, color)
    dot(px, py, color, 3.5)

# ---------------------------------------------------------------- background
add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
add(f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>')

# ---------------------------------------------------------------- title
text(60, 58, "Speaker AI ESP32 — Wiring", size=30, weight=700)
text(60, 88, "As of 22 Dec 2026 · perfboard in a reused Bluetooth speaker case · firmware xiaozhi-esp32 v2.6.0 (fork), "
     "board bread-compact-wifi · LED ring not included", size=15, color=C["muted"])

# ---------------------------------------------------------------- legend
lx, ly = 60, 128
for key, label in [("mic", "I2S mic"), ("amp", "I2S amp"), ("i2c", "I2C OLED"),
                   ("touch", "Buttons"), ("lamp", "IoT lamp")]:
    wire([(lx, ly), (lx + 30, ly)], C[key], 4)
    text(lx + 38, ly + 5, label, size=14)
    lx += 38 + 9 * len(label) + 34
lx += 6
for label, col in [("3V3", C["v33"]), ("5V", C["v5"]), ("GND", C["gnd"])]:
    w = pill(lx + (14 + 8.5 * len(label)) / 2, ly, label, col)
    lx += w + 8
text(lx + 6, ly + 5, "same label = same net (connected)", size=14, color=C["muted"])

# ---------------------------------------------------------------- ESP32 devkit
EX0, EX1 = 680, 920
EY0, EY1 = 180, 996
def py(n):  # header pin n (1..22) -> y
    return 210 + (n - 1) * 36

box(EX0, EY0, EX1 - EX0, EY1 - EY0)
text((EX0 + EX1) / 2, EY0 - 14, "ESP32-S3-N16R8 DevKit", size=18, weight=700, anchor="middle")
# faint vertical name in the middle
add(f'<text x="{(EX0 + EX1) / 2}" y="{(EY0 + EY1) / 2}" font-family="{SANS}" font-size="40" '
    f'font-weight="800" fill="#E2E8F0" text-anchor="middle" '
    f'transform="rotate(-90 {(EX0 + EX1) / 2} {(EY0 + EY1) / 2})" dominant-baseline="middle">ESP32-S3</text>')
# USB ports at bottom
for ux in (760, 840):
    add(f'<rect x="{ux - 18}" y="{EY1 - 4}" width="36" height="14" rx="3" fill="#CBD5E1" stroke="{C["box"]}" stroke-width="1.5"/>')

used_left = {1: ("3V3", C["v33"]), 4: ("GPIO4", C["mic"]), 5: ("GPIO5", C["mic"]),
             6: ("GPIO6", C["mic"]), 7: ("GPIO7", C["amp"]), 8: ("GPIO15", C["amp"]),
             9: ("GPIO16", C["amp"]), 11: ("GPIO18", C["lamp"]), 21: ("5V", C["v5"]),
             22: ("GND", C["gnd"])}
used_right = {1: ("GND", C["gnd"]), 6: ("GPIO42", C["i2c"]), 7: ("GPIO41", C["i2c"]),
              8: ("GPIO40", C["touch"]), 14: ("GPIO0", C["touch"]),
              17: ("GPIO47", C["touch"])}
for n in range(1, 23):
    for side, used, ex in (("L", used_left, EX0), ("R", used_right, EX1)):
        if n in used:
            continue
        add(f'<circle cx="{ex}" cy="{py(n)}" r="2.6" fill="#CBD5E1"/>')
for n, (lab, col) in used_left.items():
    text(EX0 + 14, py(n) + 4.5, lab, size=13, weight=600, family=MONO,
         color=col if n != 22 else C["gnd"])
for n, (lab, col) in used_right.items():
    text(EX1 - 14, py(n) + 4.5, lab, size=13, weight=600, family=MONO, color=col, anchor="end")

# ---------------------------------------------------------------- INMP441 (left, top)
MX0, MX1 = 160, 350
box(MX0, 186, MX1 - MX0, 222)
text(MX0 + 16, 288, "INMP441", size=18, weight=700)
text(MX0 + 16, 309, "I2S microphone", size=13, color=C["muted"])
mic_pins = [("VDD", py(1)), ("GND", py(2)), ("L/R", py(3)),
            ("WS", py(4)), ("SCK", py(5)), ("SD", py(6))]
for lab, y in mic_pins:
    text(MX1 - 12, y + 4.5, lab, size=13, weight=600, family=MONO, anchor="end")
# VDD -> 3V3 straight
wire([(MX1, py(1)), (EX0, py(1))], C["v33"])
dot(MX1, py(1), C["v33"]); dot(EX0, py(1), C["v33"])
tag(MX1, py(2), "GND", C["gnd"], +1)
tag(MX1, py(3), "GND", C["gnd"], +1)
for i, n in enumerate((4, 5, 6)):
    wire([(MX1, py(n)), (EX0, py(n))], C["mic"])
    dot(MX1, py(n), C["mic"]); dot(EX0, py(n), C["mic"])

# ---------------------------------------------------------------- MAX98357A (left, middle)
AX0, AX1 = 400, 580
AY0, AY1 = 408, 712
box(AX0, AY0, AX1 - AX0, AY1 - AY0)
text((AX0 + AX1) / 2, AY1 - 34, "MAX98357A #1", size=18, weight=700, anchor="middle")
text((AX0 + AX1) / 2, AY1 - 14, "I2S amplifier, driver 1", size=13, color=C["muted"], anchor="middle")
amp_pins = [("DIN", py(7)), ("BCLK", py(8)), ("LRC", py(9)), ("GAIN", 534), ("SD", 570),
            ("GND", 606), ("VIN", 642)]
for lab, y in amp_pins:
    text(AX1 - 12, y + 4.5, lab, size=13, weight=600, family=MONO, anchor="end")
for n in (7, 8, 9):
    wire([(AX1, py(n)), (EX0, py(n))], C["amp"])
    dot(AX1, py(n), C["amp"]); dot(EX0, py(n), C["amp"])
for y, note in ((534, "see notes"), (570, "NC")):
    add(f'<circle cx="{AX1}" cy="{y}" r="4" fill="#FFFFFF" stroke="{C["muted"]}" stroke-width="1.8"/>')
    text(AX1 + 12, y + 4.5, note, size=12, color=C["muted"], italic=True)
tag(AX1, 606, "GND", C["gnd"], +1)
tag(AX1, 642, "5V", C["v5"], +1)
# speaker outputs
for lab, y in (("OUT+", 516), ("OUT−", 548)):
    text(AX0 + 12, y + 4.5, lab, size=13, weight=600, family=MONO)

# ---------------------------------------------------------------- speaker
SX = 300  # magnet rect left
add(f'<rect x="{SX + 26}" y="{504}" width="20" height="56" rx="2" fill="#E2E8F0" stroke="{C["spk"]}" stroke-width="2"/>')
add(f'<polygon points="{SX + 26},504 {SX + 26},560 {SX},588 {SX},476" fill="#E2E8F0" stroke="{C["spk"]}" stroke-width="2" stroke-linejoin="round"/>')
wire([(AX0, 516), (SX + 46, 516)], C["spk"])
wire([(AX0, 548), (SX + 46, 548)], C["spk"])
dot(AX0, 516, C["spk"]); dot(AX0, 548, C["spk"])
text(SX + 60, 509, "+", size=14, weight=700, color=C["spk"])
text(SX + 60, 572, "−", size=14, weight=700, color=C["spk"])
text(SX + 18, 612, "Driver 1", size=15, weight=700, anchor="middle")
text(SX + 18, 631, "4 Ω, 10 W", size=13, color=C["muted"], anchor="middle")

# ---------------------------------------------------------------- MAX98357A #2 + driver 2 (left, lower)
# Same I2S lines as #1 (daisy-chained on the board: ESP32 -> #1 -> #2). Drawn with net labels to keep it readable.
BX0, BX1 = 130, 310
BY0, BY1 = 652, 852
box(BX0, BY0, BX1 - BX0, BY1 - BY0)
text((BX0 + BX1) / 2, BY0 + 24, "MAX98357A #2", size=18, weight=700, anchor="middle")
text((BX0 + BX1) / 2, BY0 + 42, "I2S amplifier, driver 2", size=13, color=C["muted"], anchor="middle")
def net(px, y, label, color):
    w = 14 + 8.5 * len(label)
    wire([(px, y), (px + 8, y)], color, 2.5)
    pill(px + 8 + w / 2, y, label, color)
    dot(px, y, color, 3.5)
for lab, y, n in (("DIN", 718, "GPIO7"), ("BCLK", 746, "GPIO15"), ("LRC", 774, "GPIO16")):
    text(BX1 - 12, y + 4.5, lab, size=13, weight=600, family=MONO, anchor="end")
    net(BX1, y, n, C["amp"])
for lab, y, n, col in (("GND", 802, "GND", C["gnd"]), ("VIN", 830, "5V", C["v5"])):
    text(BX1 - 12, y + 4.5, lab, size=13, weight=600, family=MONO, anchor="end")
    net(BX1, y, n, col)
for lab, y in (("OUT+", 746), ("OUT−", 774)):
    text(BX0 + 12, y + 4.5, lab, size=13, weight=600, family=MONO)
SX2 = 50
add(f'<rect x="{SX2 + 26}" y="{732}" width="20" height="56" rx="2" fill="#E2E8F0" stroke="{C["spk"]}" stroke-width="2"/>')
add(f'<polygon points="{SX2 + 26},732 {SX2 + 26},788 {SX2},816 {SX2},704" fill="#E2E8F0" stroke="{C["spk"]}" stroke-width="2" stroke-linejoin="round"/>')
wire([(BX0, 746), (SX2 + 46, 746)], C["spk"])
wire([(BX0, 774), (SX2 + 46, 774)], C["spk"])
dot(BX0, 746, C["spk"]); dot(BX0, 774, C["spk"])
text(SX2 + 18, 840, "Driver 2", size=15, weight=700, anchor="middle")
text(SX2 + 18, 859, "4 Ω, 10 W", size=13, color=C["muted"], anchor="middle")

# ---------------------------------------------------------------- lamp demo (GPIO18 -> 470R -> LED -> GND)
LX = 648
wire([(EX0, py(11)), (LX, py(11)), (LX, 690)], C["lamp"])
dot(EX0, py(11), C["lamp"])
# resistor (zigzag) 690..750
zz = [(LX, 690)]
for i in range(6):
    zz.append((LX + (9 if i % 2 == 0 else -9), 695 + i * 10))
zz.append((LX, 750))
wire(zz, C["text"], 2.2)
text(LX - 16, 716, "R", size=13, weight=700, anchor="end")
text(LX - 16, 733, "470 Ω", size=13, weight=600, anchor="end")
wire([(LX, 750), (LX, 776)], C["text"], 2.2)
# LED triangle pointing down 776..804, bar at 804
add(f'<polygon points="{LX - 12},776 {LX + 12},776 {LX},804" fill="#FBCFE8" stroke="{C["text"]}" stroke-width="2" stroke-linejoin="round"/>')
wire([(LX - 12, 804), (LX + 12, 804)], C["text"], 2.4)
# light arrows
for dy in (0, 10):
    wire([(LX - 16, 782 + dy), (LX - 26, 774 + dy)], C["lamp"], 1.6)
text(LX - 34, 788, "LED", size=13, weight=700, anchor="end")
text(LX - 34, 805, "IoT demo lamp", size=12, color=C["muted"], anchor="end")
wire([(LX, 804), (LX, 836)], C["text"], 2.2)
for i, half in enumerate((14, 9, 4)):
    wire([(LX - half, 836 + i * 6), (LX + half, 836 + i * 6)], C["gnd"], 2.4)

# ---------------------------------------------------------------- 5V source (bottom left)
PX0, PX1 = 180, 440
box(PX0, 896, PX1 - PX0, 92)
text(PX0 + 16, 930, "5 V UPS module", size=16, weight=700)
text(PX0 + 16, 950, "LX-2BUPS, 2 × 18650", size=12, color=C["muted"])
text(PX0 + 16, 966, "in parallel, USB-C in", size=12, color=C["muted"])
text(PX1 - 12, py(21) + 4.5, "UPS+", size=13, weight=600, family=MONO, anchor="end")
text(PX1 - 12, py(22) + 4.5, "UPS−", size=13, weight=600, family=MONO, anchor="end")
wire([(PX1, py(21)), (EX0, py(21))], C["v5"])
wire([(PX1, py(22)), (EX0, py(22))], C["gnd"])
for y, col in ((py(21), C["v5"]), (py(22), C["gnd"])):
    dot(PX1, y, col); dot(EX0, y, col)

# ---------------------------------------------------------------- right side
# GND tag on right header pin 1
wire([(EX1, py(1)), (EX1 + 18, py(1))], C["gnd"], 2.5)
dot(EX1, py(1), C["gnd"], 3.5)
pill(EX1 + 18 + (14 + 8.5 * 3) / 2, py(1), "GND", C["gnd"])

# OLED SH1106
OX0, OX1 = 1100, 1350
box(OX0, 286, OX1 - OX0, 172)
oled_pins = [("GND", py(4)), ("VCC", py(5)), ("SCL", py(6)), ("SDA", py(7))]
for lab, y in oled_pins:
    text(OX0 + 12, y + 4.5, lab, size=13, weight=600, family=MONO)
text(OX0 + 70, 352, "OLED SH1106", size=18, weight=700)
text(OX0 + 70, 373, "1.3\" 128×64, I2C", size=13, color=C["muted"])
text(OX0 + 70, 391, "address 0x3C", size=13, color=C["muted"])
# little screen
add(f'<rect x="{OX0 + 70}" y="404" width="64" height="34" rx="3" fill="#0F172A"/>')
for ex in (OX0 + 90, OX0 + 114):
    add(f'<ellipse cx="{ex}" cy="421" rx="5" ry="8" fill="#E2E8F0"/>')
tag(OX0, py(4), "GND", C["gnd"], -1)
tag(OX0, py(5), "3V3", C["v33"], -1)
for n in (6, 7):
    wire([(EX1, py(n)), (OX0, py(n))], C["i2c"])
    dot(EX1, py(n), C["i2c"]); dot(OX0, py(n), C["i2c"])

def button(y_io, title, sub, esp_pin, channel_x=None, pullup=True):
    """Push button to GND (active LOW). Optional 10 kΩ pull-up to 3V3 drawn below the wire near the ESP32."""
    x0, x1 = 1100, 1350
    box(x0, y_io - 30, x1 - x0, 70)
    for lab, y in (("A", y_io), ("B", y_io + 24)):
        text(x0 + 12, y + 4.5, lab, size=13, weight=600, family=MONO)
    text(x0 + 40, y_io - 2, title, size=16, weight=700)
    text(x0 + 40, y_io + 17, sub, size=12.5, color=C["muted"])
    # push button symbol
    bx = x1 - 52
    wire([(bx, y_io + 10), (bx + 10, y_io + 10)], C["touch"], 2.2)
    wire([(bx + 30, y_io + 10), (bx + 40, y_io + 10)], C["touch"], 2.2)
    add(f'<circle cx="{bx + 10}" cy="{y_io + 10}" r="2.6" fill="{C["touch"]}"/>')
    add(f'<circle cx="{bx + 30}" cy="{y_io + 10}" r="2.6" fill="{C["touch"]}"/>')
    wire([(bx + 6, y_io - 2), (bx + 34, y_io - 2)], C["touch"], 2.4)
    wire([(bx + 20, y_io - 2), (bx + 20, y_io - 10)], C["touch"], 2.4)
    tag(x0, y_io + 24, "GND", C["gnd"], -1)
    ey = py(esp_pin)
    if channel_x is None:
        wire([(EX1, ey), (x0, y_io)], C["touch"])
    else:
        wire([(EX1, ey), (channel_x, ey), (channel_x, y_io), (x0, y_io)], C["touch"])
    dot(EX1, ey, C["touch"]); dot(x0, y_io, C["touch"])
    if pullup:
        rx = 950
        dot(rx, ey, C["touch"], 3.5)
        wire([(rx, ey), (rx, ey + 8)], C["text"], 2)
        zz = [(rx, ey + 8)]
        for i in range(5):
            zz.append((rx + (6 if i % 2 == 0 else -6), ey + 12 + i * 6))
        zz.append((rx, ey + 40))
        wire(zz, C["text"], 1.8)
        text(rx + 10, ey + 30, "10 kΩ", size=12, weight=600)
        wire([(rx, ey + 40), (rx, ey + 48)], C["text"], 2)
        pill(rx, ey + 60, "3V3", C["v33"])

button(560, "V+ (NEXT)", "volume +", 8, channel_x=1040)
button(py(14), "Play/Pause", "parallel to BOOT", 14, pullup=False)
button(py(17), "V− (PREV)", "volume −", 17)

# ---------------------------------------------------------------- notes
NY = 1040
add(f'<line x1="60" y1="{NY - 20}" x2="{W - 60}" y2="{NY - 20}" stroke="#E2E8F0" stroke-width="2"/>')
text(60, NY + 8, "Notes", size=17, weight=700)
notes = [
    "This clone devkit does not feed its 5V pin from USB (measured 0 V), so 5 V comes from the UPS module. "
    "Never tie that 5 V to the laptop's USB 5 V.",
    "One MAX98357A per 4 Ω driver: two drivers in parallel on one amp make 2 Ω, which cuts out at high volume.",
    "Both amps share DIN/BCLK/LRC (daisy-chained ESP32 → #1 → #2), each with its own 5V/GND wires. GAIN set the same on both, SD unconnected.",
    "INMP441: L/R to GND = left channel. The demo lamp is controlled over MCP (GPIO18 → 470 Ω → LED → GND).",
    "Buttons from the reused speaker case close to GND (active LOW), 10 kΩ pull-ups near the ESP32. "
    "Holding Play/Pause (= BOOT) at power-up enters download mode.",
    "V+ / V− = volume ±10, hold to repeat. Play/Pause = start / stop a conversation; hold while music plays = next music view.",
    "Release v0.1.0 and builds before 22 Dec used TTP223 touch pads (active HIGH): set VOLUME_BUTTON_ACTIVE_HIGH true in config.h for those.",
    "Not installed yet: WS2812 LED ring (planned on GPIO21) and a battery gauge (planned ADC on GPIO1).",
    "Pin positions follow the ESP32-S3-DevKitC-1 (grey dots = unused pins). Always go by the labels printed on your modules.",
]
for i, n in enumerate(notes):
    y = NY + 40 + i * 30
    add(f'<circle cx="68" cy="{y - 5}" r="3" fill="{C["muted"]}"/>')
    text(82, y, n, size=14.5)

add("</svg>")

path = sys.argv[1] if len(sys.argv) > 1 else "wiring.svg"
with open(path, "w", encoding="utf-8") as f:
    f.write("\n".join(out) + "\n")
print("wrote", path)
