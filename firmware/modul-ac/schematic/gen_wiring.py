#!/usr/bin/env python3
"""Generate wiring.svg for the AC module. GPIO numbers are read from ../src/main.cpp.

Usage:  python gen_wiring.py
"""
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
PINS = dict(re.findall(r"constexpr \w+ kPin(\w+) = (\d+);", (HERE / "../src/main.cpp").read_text(encoding="utf-8")))
SHARP, PANA, RECV = (f"GPIO{PINS[k]}" for k in ("Sharp", "Pana", "Penerima"))

W, H = 1280, 1010
SANS = "Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
MONO = "ui-monospace, 'JetBrains Mono', Consolas, 'DejaVu Sans Mono', monospace"
C = {
    "sharp": "#2563EB", "pana": "#7C3AED", "recv": "#15803D", "v33": "#EA580C", "v5": "#DC2626",
    "gnd": "#111827", "box": "#334155", "boxfill": "#F8FAFC", "muted": "#64748B", "text": "#0F172A",
}
V5, V33, GND = ("VIN 5V", C["v5"]), ("3V3", C["v33"]), ("GND", C["gnd"])

out = []
add = out.append


def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def text(x, y, t, size=14, weight=400, color=C["text"], anchor="start", family=SANS):
    add(f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" '
        f'fill="{color}" text-anchor="{anchor}">{esc(t)}</text>')


def pin(x, y, t, anchor="start", color=C["text"]):
    text(x, y + 4.5, t, size=13, weight=600, color=color, anchor=anchor, family=MONO)


def box(x, y, w, h):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{C["boxfill"]}" stroke="{C["box"]}" stroke-width="2"/>')


def wire(points, color=C["text"], width=2.6):
    d = "M " + " L ".join(f"{x} {y}" for x, y in points)
    add(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round"/>')


def dot(x, y, color, r=4):
    add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color}"/>')


def pill_width(label):
    return 14 + 8.5 * len(label)


def pill(cx, cy, label, color):
    w = pill_width(label)
    add(f'<rect x="{cx - w / 2:.1f}" y="{cy - 11}" width="{w:.1f}" height="22" rx="11" fill="{color}"/>')
    text(cx, cy + 4.5, label, size=12, weight=700, color="#FFFFFF", anchor="middle", family=MONO)


def tag(x, y, net, side):
    """Power label next to a pin. side=+1: to the right, -1: to the left."""
    label, color = net
    wire([(x, y), (x + side * 18, y)], color)
    pill(x + side * (18 + pill_width(label) / 2), y, label, color)
    dot(x, y, color, 3.5)


def ground(x, y):
    for i, half in enumerate((14, 9, 4)):
        wire([(x - half, y + i * 6), (x + half, y + i * 6)], C["gnd"], 2.4)


def resistor(x0, x1, y, name, value, label_dy=-18):
    """Horizontal resistor."""
    step = (x1 - x0) / 7
    zigzag = [(x0 + step * (i + 1), y + (-8 if i % 2 == 0 else 8)) for i in range(6)]
    wire([(x0, y)] + [(round(a, 1), b) for a, b in zigzag] + [(x1, y)], C["text"], 2.2)
    text((x0 + x1) / 2, y + label_dy, f"{name}  {value}", size=14, weight=700, anchor="middle")


# ---------------------------------------------------------------- title
add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
add("<title>AC module wiring</title>")
add(f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>')
text(50, 56, "AC module — Wiring", size=30, weight=700)
text(50, 86, "As built on perfboard, 30 Dec 2026 · ESP32 WROOM-32 DevKit · two IR LEDs and one 1838 receiver", size=15, color=C["muted"])
x = 50
for label, color in (V5, V33, GND):
    w = pill_width(label)
    pill(x + w / 2, 120, label, color)
    x += w + 8
text(x + 6, 125, "same label = same net (connected)", color=C["muted"])

# ---------------------------------------------------------------- ESP32
EX0, EX1, EY0, EY1 = 180, 400, 170, 800
Y_SHARP, Y_PANA, Y_RECV = 290, 510, 680
box(EX0, EY0, EX1 - EX0, EY1 - EY0)
text(290, 196, "ESP32 DevKit", size=18, weight=700, anchor="middle")
text(290, 216, "WROOM-32", size=13, color=C["muted"], anchor="middle")
add(f'<rect x="268" y="{EY1 - 5}" width="44" height="16" rx="3" fill="#CBD5E1" stroke="{C["box"]}" stroke-width="1.5"/>')
text(290, EY1 + 32, "USB, 5 V supply", size=13, color=C["muted"], anchor="middle")
for y, label, color in ((Y_SHARP, SHARP, C["sharp"]), (Y_PANA, PANA, C["pana"]), (Y_RECV, RECV, C["recv"])):
    pin(EX1 - 12, y, label, "end", color)

# supply pins and the capacitor, on the left
Y_VIN, Y_GND, Y_3V3, CX = 290, 410, 510, 116
pin(EX0 + 12, Y_VIN, "VIN", color=C["v5"])
pin(EX0 + 12, Y_GND, "GND", color=C["gnd"])
pin(EX0 + 12, Y_3V3, "3V3", color=C["v33"])
wire([(EX0, Y_VIN), (CX, Y_VIN), (CX, 343)], C["v5"])
wire([(CX, Y_VIN), (CX, 268)], C["v5"])
pill(CX, 257, *V5)
wire([(CX, 357), (CX, Y_GND), (EX0, Y_GND)], C["gnd"])
wire([(CX, Y_GND), (CX, 430)], C["gnd"])
ground(CX, 430)
wire([(CX - 18, 343), (CX + 18, 343)], C["text"], 3)
add(f'<path d="M {CX - 18} 362 Q {CX} 350 {CX + 18} 362" fill="none" stroke="{C["text"]}" stroke-width="3" stroke-linecap="round"/>')
text(CX - 22, 336, "+", size=18, weight=700, anchor="middle")
text(CX + 26, 350, "C1", size=14, weight=700)
text(CX - 12, 384, "220–470", size=13, weight=600, anchor="end")
text(CX - 12, 401, "µF", size=13, weight=600, anchor="end")
for y, color in ((Y_VIN, C["v5"]), (Y_GND, C["gnd"])):
    dot(EX0, y, color)
    dot(CX, y, color)
tag(EX0, Y_3V3, V33, -1)


# ---------------------------------------------------------------- one IR LED channel
def channel(yb, n, ac, color):
    """GPIO -> 1k -> base. VIN -> 47 ohm -> LED -> collector. Emitter -> GND."""
    bar, leg = 600, 638
    wire([(EX1, yb), (460, yb)], color)
    dot(EX1, yb, color)
    resistor(460, 530, yb, f"R{n}", "1 kΩ")
    wire([(530, yb), (bar, yb)], color)
    add(f'<circle cx="{bar + 20}" cy="{yb}" r="38" fill="#FFFFFF" stroke="{C["text"]}" stroke-width="2"/>')
    wire([(bar - 18, yb), (bar, yb)], color)
    wire([(bar, yb - 22), (bar, yb + 22)], C["text"], 4)
    wire([(bar, yb - 10), (leg, yb - 32), (leg, yb - 80), (700, yb - 80)])
    wire([(bar, yb + 10), (leg, yb + 32), (leg, yb + 62)])
    add(f'<polygon points="{leg - 4},{yb + 30} {leg - 17},{yb + 29} {leg - 11},{yb + 18}" fill="{C["text"]}"/>')
    ground(leg, yb + 62)
    pin(bar - 30, yb - 14, "B", "end", C["muted"])
    pin(leg + 10, yb - 46, "C", color=C["muted"])
    pin(leg + 10, yb + 48, "E", color=C["muted"])
    text(674, yb - 2, f"Q{n}  2N2222", size=15, weight=700)
    text(674, yb + 17, "NPN, E to GND", size=13, color=C["muted"])
    # LED: current flows right to left, so the cathode bar is on the left
    yl = yb - 80
    wire([(700, yl - 14), (700, yl + 14)], C["text"], 3)
    add(f'<polygon points="700,{yl} 728,{yl - 14} 728,{yl + 14}" fill="{color}" fill-opacity="0.25" '
        f'stroke="{C["text"]}" stroke-width="2" stroke-linejoin="round"/>')
    for dx in (0, 13):
        wire([(708 + dx, yl - 20), (698 + dx, yl - 34)], color, 2)
        add(f'<polygon points="{695 + dx},{yl - 39} {703 + dx},{yl - 35} {696 + dx},{yl - 30}" fill="{color}"/>')
    text(736, yl - 30, f"D{n}  IR LED, aimed at the {ac}", size=14, weight=700, color=color)
    pin(690, yl + 18, "−", "end")
    pin(736, yl + 18, "+")
    wire([(728, yl), (800, yl)])
    resistor(800, 870, yl, f"R{n + 2}", "47 Ω", 28)
    tag(870, yl, V5, +1)


channel(Y_SHARP, 1, "Sharp", C["sharp"])
channel(Y_PANA, 2, "Panasonic", C["pana"])

# ---------------------------------------------------------------- 1838 receiver
RX0 = 640
box(RX0, 648, 250, 128)
for label, y in (("Y", Y_RECV), ("R", Y_RECV + 32), ("G", Y_RECV + 64)):
    pin(RX0 + 14, y, label)
text(RX0 + 52, 696, "1838 IR receiver", size=17, weight=700)
text(RX0 + 52, 717, "module with G, R, Y pins", size=13, color=C["muted"])
text(RX0 + 52, 736, "hears both LEDs and", size=13, color=C["muted"])
text(RX0 + 52, 753, "the real remotes", size=13, color=C["muted"])
wire([(EX1, Y_RECV), (RX0, Y_RECV)], C["recv"])
dot(EX1, Y_RECV, C["recv"])
dot(RX0, Y_RECV, C["recv"])
tag(RX0, Y_RECV + 32, V33, -1)
tag(RX0, Y_RECV + 64, GND, -1)

# ---------------------------------------------------------------- which leg is which
GX, GC = 1010, 1120
add(f'<rect x="{GX}" y="170" width="220" height="630" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>')
text(GC, 200, "Which leg is which", size=16, weight=700, anchor="middle")


def legs(y, names, lengths=(44, 44, 44), gap=34):
    x0 = GC - gap * (len(names) - 1) / 2
    for i, (name, length) in enumerate(zip(names, lengths)):
        lx = x0 + i * gap
        wire([(lx, y), (lx, y + length)], "#94A3B8", 4)
        text(lx, y + 64, name, size=14, weight=700, anchor="middle", family=MONO)


legs(290, "EBC")
add(f'<path d="M {GC - 50} 290 L {GC - 50} 244 Q {GC - 50} 236 {GC - 42} 236 L {GC + 42} 236 Q {GC + 50} 236 {GC + 50} 244 L {GC + 50} 290 Z" '
    f'fill="#334155"/>')
text(GC, 269, "2N2222", size=14, weight=700, color="#FFFFFF", anchor="middle", family=MONO)
text(GC, 376, "flat side facing you", size=13, color=C["muted"], anchor="middle")
text(GC, 393, "some makers use C-B-E", size=13, color=C["muted"], anchor="middle")

legs(480, "+−", (44, 30), 24)
add(f'<path d="M {GC - 22} 474 L {GC - 22} 446 A 22 22 0 0 1 {GC + 22} 446 L {GC + 22} 474 Z" fill="#DBEAFE" stroke="{C["box"]}" stroke-width="2"/>')
add(f'<rect x="{GC - 27}" y="472" width="54" height="9" rx="2" fill="#DBEAFE" stroke="{C["box"]}" stroke-width="2"/>')
text(GC, 566, "IR LED, 5 mm", size=13, weight=600, anchor="middle")
text(GC, 583, "long leg + goes to 47 Ω", size=13, color=C["muted"], anchor="middle")

legs(686, "GRY")
add(f'<rect x="{GC - 50}" y="618" width="100" height="68" rx="5" fill="#334155"/>')
add(f'<circle cx="{GC}" cy="648" r="17" fill="#0F172A" stroke="#94A3B8" stroke-width="2"/>')
text(GC, 771, "1838 module: read the", size=13, color=C["muted"], anchor="middle")
text(GC, 788, "letters, not the order", size=13, color=C["muted"], anchor="middle")

# ---------------------------------------------------------------- notes
add(f'<line x1="50" y1="856" x2="{W - 50}" y2="856" stroke="#E2E8F0" stroke-width="2"/>')
text(50, 884, "Notes", size=17, weight=700)
for i, note in enumerate((
    "The 1838 runs on 3V3, never 5 V: its output goes straight into a GPIO.",
    "Point each LED straight at its own AC, and place the 1838 where it catches the reflection of both LEDs.",
    "Keep C1 close to the two 47 Ω resistors, and the antenna end of the ESP32 clear of copper and wires.",
    "Pins are placed for readability, not in their physical order. Always go by the labels printed on your board.",
)):
    y = 912 + i * 26
    add(f'<circle cx="58" cy="{y - 5}" r="3" fill="{C["muted"]}"/>')
    text(72, y, note, size=14.5)

add("</svg>")
(HERE / "wiring.svg").write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")
print("wrote wiring.svg:", SHARP, PANA, RECV)
