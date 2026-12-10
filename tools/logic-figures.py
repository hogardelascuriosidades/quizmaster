# Logic and maths figures (original drawings) -> assets/q/logic/*.svg
import math, sys
out = sys.argv[1]
BG = '<rect width="300" height="200" rx="14" fill="#0f1426"/>'
INK, ACC, GOLD, DIM = '#e8eaf3', '#a78bfa', '#e6c27a', '#3a4160'
def svg(name, body):
    open(f'{out}/{name}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" font-family="Helvetica,Arial,sans-serif">{BG}{body}</svg>')

def clock(name, h, m):
    cx, cy, r = 150, 100, 78
    b = f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#171c33" stroke="{INK}" stroke-width="4"/>'
    for i in range(60):
        a = math.radians(i * 6); l = 12 if i % 5 == 0 else 5; w = 3 if i % 5 == 0 else 1.2
        b += f'<line x1="{cx+math.sin(a)*(r-6):.1f}" y1="{cy-math.cos(a)*(r-6):.1f}" x2="{cx+math.sin(a)*(r-6-l):.1f}" y2="{cy-math.cos(a)*(r-6-l):.1f}" stroke="{INK}" stroke-width="{w}"/>'
    ha = math.radians((h % 12) * 30 + m * 0.5); ma = math.radians(m * 6)
    b += f'<line x1="{cx}" y1="{cy}" x2="{cx+math.sin(ha)*40:.1f}" y2="{cy-math.cos(ha)*40:.1f}" stroke="{GOLD}" stroke-width="7" stroke-linecap="round"/>'
    b += f'<line x1="{cx}" y1="{cy}" x2="{cx+math.sin(ma)*62:.1f}" y2="{cy-math.cos(ma)*62:.1f}" stroke="{ACC}" stroke-width="4" stroke-linecap="round"/>'
    b += f'<circle cx="{cx}" cy="{cy}" r="6" fill="{INK}"/>'
    svg(name, b)
clock('clock-0915', 9, 15)
clock('clock-0430', 4, 30)
clock('clock-1150', 11, 50)

# Pie with 8 slices, 3 shaded
b = ''
for i in range(8):
    a0, a1 = math.radians(i*45 - 90), math.radians((i+1)*45 - 90)
    p = f'M150 100L{150+80*math.cos(a0):.1f} {100+80*math.sin(a0):.1f}A80 80 0 0 1 {150+80*math.cos(a1):.1f} {100+80*math.sin(a1):.1f}Z'
    b += f'<path d="{p}" fill="{ACC if i < 3 else "#171c33"}" stroke="{INK}" stroke-width="2.5"/>'
svg('fraction-pie', b)
# Grid 4x3 with 6 shaded (checker)
b = ''
for r in range(3):
    for c in range(4):
        sh = (r * 4 + c) in (0, 1, 4, 5, 8, 9)
        b += f'<rect x="{70+c*40}" y="{40+r*40}" width="40" height="40" fill="{GOLD if sh else "#171c33"}" stroke="{INK}" stroke-width="2.5"/>'
svg('fraction-grid', b)

def fan(name, n):  # triangle with n lines from the apex to the base
    A, L, R = (150, 22), (40, 178), (260, 178)
    b = f'<path d="M{A[0]} {A[1]}L{L[0]} {L[1]}L{R[0]} {R[1]}Z" fill="none" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
    for i in range(1, n + 1):
        x = L[0] + (R[0] - L[0]) * i / (n + 1)
        b += f'<line x1="{A[0]}" y1="{A[1]}" x2="{x:.1f}" y2="{L[1]}" stroke="{INK}" stroke-width="3"/>'
    svg(name, b)
fan('triangles-6', 2)
fan('triangles-10', 3)

def grid(name, n):
    s = 150 / n; b = ''
    for i in range(n + 1):
        b += f'<line x1="{75+i*s:.1f}" y1="25" x2="{75+i*s:.1f}" y2="175" stroke="{INK}" stroke-width="3"/>'
        b += f'<line x1="75" y1="{25+i*s:.1f}" x2="225" y2="{25+i*s:.1f}" stroke="{INK}" stroke-width="3"/>'
    svg(name, b)
grid('squares-2', 2)
grid('squares-3', 3)

def shape(kind, x, y, col, s=26):
    if kind == 'circle': return f'<circle cx="{x}" cy="{y}" r="{s}" fill="{col}"/>'
    if kind == 'square': return f'<rect x="{x-s}" y="{y-s}" width="{2*s}" height="{2*s}" rx="3" fill="{col}"/>'
    if kind == 'triangle': return f'<path d="M{x} {y-s-2}L{x+s+4} {y+s}L{x-s-4} {y+s}Z" fill="{col}"/>'
    if kind == 'q': return f'<rect x="{x-s}" y="{y-s}" width="{2*s}" height="{2*s}" rx="8" fill="none" stroke="{DIM}" stroke-width="3" stroke-dasharray="6 5"/><text x="{x}" y="{y+11}" text-anchor="middle" font-size="32" font-weight="700" fill="{INK}">?</text>'
seq = ['circle', 'square', 'triangle', 'circle', 'square', 'q']
cols = [ACC, GOLD, '#34d399', ACC, GOLD, None]
svg('sequence-shapes', ''.join(shape(k, 32 + i * 47, 100, c, 18) for i, (k, c) in enumerate(zip(seq, cols))))

def arrow(x, y, deg, col=INK):
    return f'<g transform="translate({x} {y}) rotate({deg})"><path d="M0 -26L18 -4H7V24H-7V-4H-18Z" fill="{col}"/></g>'
svg('sequence-arrows', arrow(45, 100, 0) + arrow(115, 100, 90) + arrow(185, 100, 180) + shape('q', 255, 100, None, 26))

def die(x, y, n, s=70):
    pos = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)],
           5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}[n]
    b = f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="12" fill="#f4f1e8"/>'
    for dx, dy in pos: b += f'<circle cx="{x+s/2+dx*s*0.27:.1f}" cy="{y+s/2+dy*s*0.27:.1f}" r="{s*0.085:.1f}" fill="#1b1f33"/>'
    return b
svg('dice-sum', die(30, 65, 3) + die(115, 65, 5) + die(200, 65, 6))

# Odd one out: A square, B rectangle, C rhombus, D triangle
b = ''
labels = 'ABCD'
for i in range(4):
    x = 45 + i * 70
    if i == 0: b += f'<rect x="{x-24}" y="66" width="48" height="48" fill="{ACC}"/>'
    if i == 1: b += f'<rect x="{x-28}" y="74" width="56" height="34" fill="{ACC}"/>'
    if i == 2: b += f'<path d="M{x} 60L{x+26} 90L{x} 120L{x-26} 90Z" fill="{ACC}"/>'
    if i == 3: b += f'<path d="M{x} 62L{x+28} 116L{x-28} 116Z" fill="{ACC}"/>'
    b += f'<text x="{x}" y="160" text-anchor="middle" font-size="22" font-weight="700" fill="{INK}">{labels[i]}</text>'
svg('odd-shape', b)

# Number pyramid: base 2 3 4, middle 5 7, top ?
def cell(x, y, t, hl=False):
    return (f'<rect x="{x-28}" y="{y-20}" width="56" height="40" rx="8" fill="{"#171c33" if not hl else "none"}" stroke="{GOLD if hl else INK}" stroke-width="2.5" {"stroke-dasharray=\"6 5\"" if hl else ""}/>'
            f'<text x="{x}" y="{y+9}" text-anchor="middle" font-size="24" font-weight="700" fill="{INK}">{t}</text>')
svg('pyramid', cell(150, 45, '?', True) + cell(120, 95, 5) + cell(180, 95, 7) + cell(90, 145, 2) + cell(150, 145, 3) + cell(210, 145, 4))

# Magic square (Lo Shu) with the centre hidden
vals = [2, 7, 6, 9, None, 1, 4, 3, 8]
b = ''
for i, v in enumerate(vals):
    x, y = 105 + (i % 3) * 45, 32 + (i // 3) * 45
    b += f'<rect x="{x}" y="{y}" width="45" height="45" fill="#171c33" stroke="{INK}" stroke-width="2.5"/>'
    b += f'<text x="{x+22.5}" y="{y+31}" text-anchor="middle" font-size="24" font-weight="700" fill="{GOLD if v is None else INK}">{"?" if v is None else v}</text>'
svg('magic-square', b)

# Angle (right angle with marker)
svg('angle-90', f'<path d="M90 160H230M90 160V30" stroke="{INK}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M90 135H115V160" fill="none" stroke="{GOLD}" stroke-width="3"/>')
# Dots doubling: 1, 2, 4, ?
def dots(x, n):
    return ''.join(f'<circle cx="{x + (i % 2) * 16 - 8 if n > 1 else x}" cy="{100 + (i // 2 - (n // 2 - 1) / 2) * 16 if n > 1 else 100}" r="6" fill="{ACC}"/>' for i in range(n))
svg('sequence-dots', dots(45, 1) + dots(115, 2) + dots(185, 4) + shape('q', 255, 100, None, 26))
print('ok')
