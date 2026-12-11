# Draws the v1.10 image questions' SVGs: flags, logic figures, element tiles, planets, music and sports diagrams.
# Usage: python3 tools/new-questions/v110_svgs.py   (writes into assets/q/...)
import math, os
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'q')
def save(sub, name, svg):
    os.makedirs(os.path.join(ROOT, sub), exist_ok=True)
    open(os.path.join(ROOT, sub, name + '.svg'), 'w').write(svg)

def star(cx, cy, r, rot=-90, inner=0.382):
    pts = []
    for i in range(10):
        rr = r if i % 2 == 0 else r * inner
        a = math.radians(rot + i * 36)
        pts.append(f'{cx + rr * math.cos(a):.2f},{cy + rr * math.sin(a):.2f}')
    return ' '.join(pts)

def flag(w, h, body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*10 if w < 30 else w}" height="{h*10 if w < 30 else h}">{body}</svg>'
def hbands(w, h, cols, ratios=None):
    ratios = ratios or [1] * len(cols); t = sum(ratios); y = 0; out = ''
    for c, r in zip(cols, ratios):
        hh = h * r / t; out += f'<rect y="{y:.3f}" width="{w}" height="{hh + 0.01:.3f}" fill="{c}"/>'; y += hh
    return out
def vbands(w, h, cols):
    out = ''; ww = w / len(cols)
    for i, c in enumerate(cols): out += f'<rect x="{i*ww:.3f}" width="{ww + 0.01:.3f}" height="{h}" fill="{c}"/>'
    return out

F = {}
F['es'] = flag(750, 500, hbands(750, 500, ['#AA151B', '#F1BF00', '#AA151B'], [1, 2, 1]))
rays = ''.join(f'<polygon points="{375 + 28*math.cos(math.radians(a-6)):.1f},{250 + 28*math.sin(math.radians(a-6)):.1f} {375 + 52*math.cos(math.radians(a)):.1f},{250 + 52*math.sin(math.radians(a)):.1f} {375 + 28*math.cos(math.radians(a+6)):.1f},{250 + 28*math.sin(math.radians(a+6)):.1f}" fill="#F6B40E"/>' for a in range(0, 360, 22))
F['ar'] = flag(750, 500, hbands(750, 500, ['#74ACDF', '#FFFFFF', '#74ACDF']) + rays + '<circle cx="375" cy="250" r="30" fill="#F6B40E" stroke="#85340A" stroke-width="2"/>')
F['br'] = flag(700, 490, '<rect width="700" height="490" fill="#009B3A"/><polygon points="350,42 658,245 350,448 42,245" fill="#FEDF00"/><circle cx="350" cy="245" r="122" fill="#002776"/><path d="M232,215 Q350,190 466,270 L462,292 Q350,212 238,238 Z" fill="#FFFFFF"/>')
small = ''.join(f'<polygon points="{star(x, y, 1, math.degrees(math.atan2(5 - y, 5 - x)))}" fill="#FFDE00"/>' for x, y in [(10, 2), (12, 4), (12, 7), (10, 9)])
F['cn'] = flag(30, 20, f'<rect width="30" height="20" fill="#EE1C25"/><polygon points="{star(5, 5, 3)}" fill="#FFDE00"/>' + small)
spokes = ''.join(f'<line x1="450" y1="300" x2="{450 + 80*math.cos(math.radians(a*15)):.1f}" y2="{300 + 80*math.sin(math.radians(a*15)):.1f}" stroke="#000080" stroke-width="4"/>' for a in range(24))
F['in'] = flag(900, 600, hbands(900, 600, ['#FF9933', '#FFFFFF', '#138808']) + f'<circle cx="450" cy="300" r="85" fill="none" stroke="#000080" stroke-width="10"/>{spokes}<circle cx="450" cy="300" r="15" fill="#000080"/>')
F['cz'] = flag(900, 600, hbands(900, 600, ['#FFFFFF', '#D7141A']) + '<polygon points="0,0 450,300 0,600" fill="#11457E"/>')
F['ro'] = flag(750, 500, vbands(750, 500, ['#002B7F', '#FCD116', '#CE1126']))
F['bg'] = flag(750, 450, hbands(750, 450, ['#FFFFFF', '#00966E', '#D62612']))
F['lt'] = flag(750, 450, hbands(750, 450, ['#FDB913', '#006A44', '#C1272D']))
F['lv'] = flag(800, 400, hbands(800, 400, ['#9E3039', '#FFFFFF', '#9E3039'], [2, 1, 2]))
F['ng'] = flag(600, 300, vbands(600, 300, ['#008751', '#FFFFFF', '#008751']))
F['th'] = flag(900, 600, hbands(900, 600, ['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], [1, 1, 2, 1, 1]))
F['id'] = flag(750, 500, hbands(750, 500, ['#CE1126', '#FFFFFF']))
F['pe'] = flag(750, 500, vbands(750, 500, ['#D91023', '#FFFFFF', '#D91023']))
F['jm'] = flag(600, 300, '<rect width="600" height="300" fill="#009B3A"/><polygon points="0,0 300,150 0,300" fill="#000"/><polygon points="600,0 300,150 600,300" fill="#000"/><path d="M0,0 L600,300 M600,0 L0,300" stroke="#FED100" stroke-width="40"/>')
cuba = hbands(750, 375, ['#002A8F', '#FFFFFF', '#002A8F', '#FFFFFF', '#002A8F'])
F['cu'] = flag(750, 375, cuba + f'<polygon points="0,0 325,187.5 0,375" fill="#CF142B"/><polygon points="{star(108, 187.5, 50)}" fill="#FFFFFF"/>')
F['gh'] = flag(750, 500, hbands(750, 500, ['#CE1126', '#FCD116', '#006B3F']) + f'<polygon points="{star(375, 250, 78)}" fill="#000"/>')
us = hbands(1235, 650, ['#B22234', '#FFFFFF'] * 6 + ['#B22234']) + '<rect width="494" height="350" fill="#3C3B6E"/>'
for r in range(9):
    for c in range(6 if r % 2 == 0 else 5):
        x = 41.2 + c * 82.3 + (41.2 if r % 2 else 0); y = 35 + r * 35
        us += f'<polygon points="{star(x, y, 20)}" fill="#FFFFFF"/>'
F['us'] = flag(1235, 650, us)
F['gb'] = flag(60, 30, '<clipPath id="s"><path d="M0,0 v30 h60 v-30 z"/></clipPath><clipPath id="t"><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z"/></clipPath><g clip-path="url(#s)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" clip-path="url(#t)" stroke="#C8102E" stroke-width="4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6"/></g>')
def tri(cx, cy, r, up):
    s = -1 if up else 1
    return ' '.join(f'{cx + r*math.cos(math.radians(a)):.1f},{cy + s*r*math.sin(math.radians(a)):.1f}' for a in (90, 210, 330))
F['il'] = flag(880, 640, '<rect width="880" height="640" fill="#fff"/><rect y="60" width="880" height="100" fill="#0038B8"/><rect y="480" width="880" height="100" fill="#0038B8"/>' + f'<polygon points="{tri(440, 320, 110, True)}" fill="none" stroke="#0038B8" stroke-width="22"/><polygon points="{tri(440, 320, 110, False)}" fill="none" stroke="#0038B8" stroke-width="22"/>')
F['bs'] = flag(600, 300, hbands(600, 300, ['#00778B', '#FFC72C', '#00778B']) + '<polygon points="0,0 260,150 0,300" fill="#000"/>')
F['kw'] = flag(600, 300, hbands(600, 300, ['#007A3D', '#FFFFFF', '#CE1126']) + '<polygon points="0,0 150,100 150,200 0,300" fill="#000"/>')
F['sc'] = flag(600, 300, '<rect width="600" height="300" fill="#007A3D"/><polygon points="0,300 0,0 200,0" fill="#003F87"/><polygon points="0,300 200,0 400,0" fill="#FCD856"/><polygon points="0,300 400,0 600,0 600,100" fill="#D62828"/><polygon points="0,300 600,100 600,200" fill="#FFFFFF"/>')
penta = ' '.join(f'{375 + 120*math.cos(math.radians(-90 + 144*i)):.1f},{258 + 120*math.sin(math.radians(-90 + 144*i)):.1f}' for i in range(5))
F['ma'] = flag(750, 500, f'<rect width="750" height="500" fill="#C1272D"/><polygon points="{penta}" fill="none" stroke="#006233" stroke-width="14" stroke-linejoin="miter"/>')
for k, v in F.items(): save('flags', k, v)

# ---- dark cards (300x200) like the existing logic images
BG = '<rect width="300" height="200" rx="14" fill="#0f1426"/>'
INK, ACC, GOLD = '#e8eaf3', '#8b7cff', '#e6c27a'
def card(body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" font-family="Helvetica,Arial,sans-serif">{BG}{body}</svg>'

def clock(h, m):
    out = f'<circle cx="150" cy="100" r="78" fill="#171c33" stroke="{INK}" stroke-width="4"/>'
    for i in range(60):
        a = math.radians(i * 6 - 90); big = i % 5 == 0
        r1 = 66 if big else 73
        out += f'<line x1="{150 + 72*math.cos(a) if not big else 150 + 72*math.cos(a):.1f}" y1="{100 + 72*math.sin(a):.1f}" x2="{150 + r1*math.cos(a):.1f}" y2="{100 + r1*math.sin(a):.1f}" stroke="{INK}" stroke-width="{3 if big else 1.2}"/>'
    ah = math.radians((h % 12 + m / 60) * 30 - 90); am = math.radians(m * 6 - 90)
    out += f'<line x1="150" y1="100" x2="{150 + 40*math.cos(ah):.1f}" y2="{100 + 40*math.sin(ah):.1f}" stroke="{GOLD}" stroke-width="7" stroke-linecap="round"/>'
    out += f'<line x1="150" y1="100" x2="{150 + 62*math.cos(am):.1f}" y2="{100 + 62*math.sin(am):.1f}" stroke="{ACC}" stroke-width="4" stroke-linecap="round"/><circle cx="150" cy="100" r="6" fill="{INK}"/>'
    return card(out)
save('logic', 'clock-0245', clock(2, 45))
save('logic', 'clock-0720', clock(7, 20))
save('logic', 'clock-0605', clock(6, 5))

def die(x, y, n, s=64):
    P = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, -1), (-1, 1), (1, 1)],
         5: [(-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)], 6: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)]}[n]
    out = f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="12" fill="#f4f1e8"/>'
    for dx, dy in P: out += f'<circle cx="{x + s/2 + dx*s*0.27:.1f}" cy="{y + s/2 + dy*s*0.27:.1f}" r="6" fill="#1b1f33"/>'
    return out
# opposite faces of a die add up to 7: show 2 and ask for the hidden opposite? keep it simple: product of dice
save('logic', 'dice-product', card(die(50, 68, 4) + die(118, 68, 2) + die(186, 68, 5)))

# number sequence in boxes
def seq(nums):
    out = ''; n = len(nums); w = 48 if n < 7 else 36; gap = 8 if n < 7 else 6; x0 = (300 - (n * w + (n - 1) * gap)) / 2
    for i, v in enumerate(nums):
        x = x0 + i * (w + gap); q = v == '?'
        out += f'<rect x="{x:.1f}" y="76" width="{w}" height="48" rx="10" fill="{"#2a2350" if q else "#171c33"}" stroke="{ACC if q else "#3a4166"}" stroke-width="2"/>'
        out += f'<text x="{x + w/2:.1f}" y="108" text-anchor="middle" font-size="22" font-weight="700" fill="{ACC if q else INK}">{v}</text>'
    return card(out)
save('logic', 'seq-fib', seq([1, 1, 2, 3, 5, 8, '?']))
save('logic', 'seq-squares', seq([1, 4, 9, 16, 25, '?']))

# fraction pie 5/6
def pie(parts, filled):
    out = ''
    for i in range(parts):
        a0 = math.radians(i * 360 / parts - 90); a1 = math.radians((i + 1) * 360 / parts - 90)
        out += f'<path d="M150,100 L{150 + 75*math.cos(a0):.1f},{100 + 75*math.sin(a0):.1f} A75,75 0 0 1 {150 + 75*math.cos(a1):.1f},{100 + 75*math.sin(a1):.1f} Z" fill="{ACC if i < filled else "#171c33"}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
    return card(out)
save('logic', 'fraction-pie-56', pie(6, 5))

# ---- science: element tiles
def tile(num, sym, color='#4fc3f7'):
    return card(f'<rect x="95" y="25" width="110" height="150" rx="14" fill="#171c33" stroke="{color}" stroke-width="4"/>'
                f'<text x="110" y="56" font-size="22" font-weight="700" fill="{color}">{num}</text>'
                f'<text x="150" y="132" text-anchor="middle" font-size="64" font-weight="800" fill="{INK}">{sym}</text>')
for num, sym in [(80, 'Hg'), (82, 'Pb'), (50, 'Sn'), (74, 'W'), (29, 'Cu'), (30, 'Zn'), (78, 'Pt'), (2, 'He')]:
    save('science', 'el-' + sym.lower(), tile(num, sym))

# planets
stars_bg = ''.join(f'<circle cx="{(i*73) % 290 + 5}" cy="{(i*47) % 190 + 5}" r="{0.8 + (i % 3) * 0.4}" fill="#ffffff" opacity=".6"/>' for i in range(28))
sat = (stars_bg + '<ellipse cx="150" cy="100" rx="118" ry="26" fill="none" stroke="#d8c08a" stroke-width="10" transform="rotate(-14 150 100)"/>'
       '<circle cx="150" cy="100" r="52" fill="#e3c27e"/><path d="M100,88 Q150,80 200,88 M98,104 Q150,98 202,104 M104,118 Q150,114 196,118" stroke="#c9a15e" stroke-width="5" fill="none"/>')
save('science', 'planet-saturn', card(sat + '<clipPath id="f"><rect x="0" y="100" width="300" height="100"/></clipPath><ellipse cx="150" cy="100" rx="118" ry="26" fill="none" stroke="#d8c08a" stroke-width="10" transform="rotate(-14 150 100)" clip-path="url(#f)"/>'))
jup = (stars_bg + '<clipPath id="j"><circle cx="150" cy="100" r="78"/></clipPath><g clip-path="url(#j)"><rect x="60" y="20" width="180" height="160" fill="#d9b48f"/>'
       + ''.join(f'<rect x="60" y="{y}" width="180" height="{h}" fill="{c}"/>' for y, h, c in [(40, 14, '#b9825a'), (66, 10, '#f0dcc0'), (86, 16, '#a86e48'), (112, 10, '#f0dcc0'), (128, 14, '#b9825a'), (152, 8, '#c99a72')])
       + '<ellipse cx="185" cy="120" rx="20" ry="11" fill="#c0472f"/></g>')
save('science', 'planet-jupiter', card(jup))
mars = stars_bg + '<circle cx="150" cy="100" r="70" fill="#c1440e"/><circle cx="125" cy="80" r="14" fill="#a3380b" opacity=".7"/><circle cx="175" cy="118" r="18" fill="#9c340a" opacity=".6"/><ellipse cx="150" cy="34" rx="22" ry="7" fill="#f4efe8"/>'
save('science', 'planet-mars', card(mars))

# ---- music: note values and a keyboard
def staffnote(kind):
    out = ''.join(f'<line x1="40" y1="{60 + i*20}" x2="260" y2="{60 + i*20}" stroke="#5b6390" stroke-width="2"/>' for i in range(5))
    cx, cy = 150, 110
    hollow = kind in ('whole', 'half'); fill = 'none' if hollow else INK
    out += f'<ellipse cx="{cx}" cy="{cy}" rx="15" ry="10.5" transform="rotate(-20 {cx} {cy})" fill="{fill}" stroke="{INK}" stroke-width="{4 if hollow else 1}"/>'
    if kind != 'whole':
        out += f'<line x1="{cx + 13.5}" y1="{cy - 4}" x2="{cx + 13.5}" y2="{cy - 72}" stroke="{INK}" stroke-width="3.5"/>'
    if kind == 'eighth':
        out += f'<path d="M{cx + 13.5},{cy - 72} C{cx + 18},{cy - 50} {cx + 44},{cy - 46} {cx + 34},{cy - 18} C{cx + 36},{cy - 40} {cx + 24},{cy - 48} {cx + 13.5},{cy - 52} Z" fill="{INK}"/>'
    return card(out)
for k in ('whole', 'half', 'quarter', 'eighth'): save('music', 'note-' + k, staffnote(k))

def keyboard(mark):
    whites = 'CDEFGAB' * 2; w = 18.5; x0 = 20; out = ''
    for i, n in enumerate(whites):
        on = i == mark
        out += f'<rect x="{x0 + i*w:.1f}" y="40" width="{w - 1.5:.1f}" height="120" rx="3" fill="{ACC if on else "#f4f1e8"}"/>'
    for i, n in enumerate(whites[:-1]):
        if n in 'CDFGA':
            out += f'<rect x="{x0 + i*w + w*0.62:.1f}" y="40" width="{w*0.7:.1f}" height="74" rx="2" fill="#1b1f33"/>'
    return card(out)
save('music', 'keys-do', keyboard(7))   # second C
save('music', 'keys-fa', keyboard(3))   # F
save('music', 'keys-la', keyboard(12))  # A

# ---- sports: playing fields seen from above
L = '#ffffff'
def field(body, grass): return card(f'<rect x="20" y="25" width="260" height="150" rx="6" fill="{grass}"/>' + body)
tennis = field(f'<g fill="none" stroke="{L}" stroke-width="2.5"><rect x="40" y="45" width="220" height="110"/><line x1="40" y1="59" x2="260" y2="59"/><line x1="40" y1="141" x2="260" y2="141"/><line x1="90" y1="59" x2="90" y2="141"/><line x1="210" y1="59" x2="210" y2="141"/><line x1="90" y1="100" x2="210" y2="100"/></g><line x1="150" y1="38" x2="150" y2="162" stroke="#1b1f33" stroke-width="4"/>', '#3a7d5a')
basket = field(f'<g fill="none" stroke="{L}" stroke-width="2.5"><rect x="35" y="40" width="230" height="120"/><line x1="150" y1="40" x2="150" y2="160"/><circle cx="150" cy="100" r="16"/><rect x="35" y="78" width="48" height="44"/><rect x="217" y="78" width="48" height="44"/><path d="M35,50 L50,50 A52,52 0 0 1 50,150 L35,150"/><path d="M265,50 L250,50 A52,52 0 0 0 250,150 L265,150"/></g><circle cx="42" cy="100" r="3.5" fill="#ff7a1a"/><circle cx="258" cy="100" r="3.5" fill="#ff7a1a"/>', '#c98a4b')
soccer = field(f'<g fill="none" stroke="{L}" stroke-width="2.5"><rect x="35" y="40" width="230" height="120"/><line x1="150" y1="40" x2="150" y2="160"/><circle cx="150" cy="100" r="20"/><rect x="35" y="66" width="36" height="68"/><rect x="229" y="66" width="36" height="68"/><rect x="35" y="84" width="13" height="32"/><rect x="252" y="84" width="13" height="32"/><path d="M71,88 A16,16 0 0 1 71,112"/><path d="M229,88 A16,16 0 0 0 229,112"/></g>', '#2f8a4c')
volley = field(f'<g fill="none" stroke="{L}" stroke-width="2.5"><rect x="60" y="55" width="180" height="90"/><line x1="120" y1="55" x2="120" y2="145"/><line x1="180" y1="55" x2="180" y2="145"/></g><line x1="150" y1="45" x2="150" y2="155" stroke="#1b1f33" stroke-width="4"/>', '#d0703c')
handball = field(f'<g fill="none" stroke="{L}" stroke-width="2.5"><rect x="35" y="40" width="230" height="120"/><line x1="150" y1="40" x2="150" y2="160"/><path d="M35,64 A36,36 0 0 1 71,100 A36,36 0 0 1 35,136"/><path d="M265,64 A36,36 0 0 0 229,100 A36,36 0 0 0 265,136"/><path d="M35,52 A50,50 0 0 1 85,100 A50,50 0 0 1 35,148" stroke-dasharray="6 5"/><path d="M265,52 A50,50 0 0 0 215,100 A50,50 0 0 0 265,148" stroke-dasharray="6 5"/></g>', '#3a6fb0')
for k, v in {'court-tennis': tennis, 'court-basket': basket, 'pitch-soccer': soccer, 'court-volley': volley, 'court-handball': handball}.items():
    save('sports', k, v)
print('ok')
