# Country silhouettes from Natural Earth (public domain, naturalearthdata.com) -> small SVG files.
# Usage: python3 tools/silhouettes.py ne_50m_admin_0_countries.geojson assets/q/maps [--extra]
import json, math, sys
src, outdir = sys.argv[1], sys.argv[2]
data = json.load(open(src))
WANT = {  # ISO_A2 : optional lon/lat bbox to keep (drops far-away territories)
 'IT':None,'ES':(-10,35,5,44.5),'FR':(-6,41,10,52),'JP':None,'GB':None,'AU':(110,-45,155,-9),'BR':None,'CL':(-76,-56,-66,-17),
 'IN':(67,6,98,37),'MX':None,'EG':None,'GR':None,'PT':(-10,36,-6,42.5),'NO':(4,57,32,72),'AR':(-76,-57,-52,-20),'US':(-125,24,-66,50),
 'CN':None,'ZA':(16,-35,33,-22),'TR':None,'NZ':(165,-48,179,-34),'MG':None,'IS':None,'IE':None,'DE':None,'CU':None,'KR':None,'PE':None,'UA':None,
}
EXTRA = {  # v1.10: python3 tools/silhouettes.py <geojson> assets/q/maps --extra
 'CA':(-141,41,-52,84),'RU':(27,41,179.9,78),'SE':None,'FI':None,'HR':None,'PH':None,'TH':None,'VN':None,'VE':None,'CO':(-80,-5,-66,13),
 'SA':None,'IR':None,'PL':None,'MA':None,'CH':None,'NL':(3,50,8,54),
}
if '--extra' in sys.argv: WANT = EXTRA
def rings(geom):
    if geom['type'] == 'Polygon': return [geom['coordinates'][0]]
    return [p[0] for p in geom['coordinates']]
def area(r):
    return abs(sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r))))/2
written = {}
for f in data['features']:
    pr = f['properties']; code = pr.get('ISO_A2_EH') or pr.get('ISO_A2')
    if code not in WANT: continue
    rs = rings(f['geometry'])
    bb = WANT[code]
    if bb: rs = [r for r in rs if all(bb[0] <= x <= bb[2] and bb[1] <= y <= bb[3] for x, y in r[::5])]
    if not rs: continue
    big = max(area(r) for r in rs)
    rs = [r for r in rs if area(r) > big * 0.004]
    lat0 = sum(y for r in rs for _, y in r) / sum(len(r) for r in rs)
    k = math.cos(math.radians(lat0))
    pts = [[(x * k, -y) for x, y in r] for r in rs]
    xs = [p[0] for r in pts for p in r]; ys = [p[1] for r in pts for p in r]
    w, h = max(xs) - min(xs), max(ys) - min(ys)
    W, H, pad = 300, 200, 14
    s = min((W - 2*pad) / w, (H - 2*pad) / h)
    ox = (W - w * s) / 2 - min(xs) * s; oy = (H - h * s) / 2 - min(ys) * s
    d = ''
    for r in pts:
        last = None; seg = []
        for x, y in r:
            q = (round(x * s + ox, 1), round(y * s + oy, 1))
            if q != last: seg.append(q); last = q
        if len(seg) > 2: d += 'M' + 'L'.join(f'{a} {b}' for a, b in seg) + 'Z'
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">'
           f'<rect width="{W}" height="{H}" rx="14" fill="#0f1426"/>'
           f'<path d="{d}" fill="#e6c27a" stroke="#f6e3b0" stroke-width="1" stroke-linejoin="round"/></svg>')
    if len(svg) < written.get(code, 0): continue
    written[code] = len(svg)
    open(f'{outdir}/{code.lower()}.svg', 'w').write(svg)
    print(code, pr.get('ADMIN'), len(rs), len(svg))
