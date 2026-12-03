# Footer cleanup: keep only the current chapter + page number in the nav row.
import sys, re, zipfile
RY, TY = 6505956, 6455664          # nav marker / label y (EMU)
RX, TX = 914400, 1014984           # new x for the kept marker / label
def clean(xml):
    sps = re.findall(r'<p:sp>.*?</p:sp>', xml, re.S)
    nav = []
    for sp in sps:
        m = re.search(r'<a:off x="(\d+)" y="(\d+)"/>', sp)
        if not m: continue
        y = int(m.group(2))
        txt = ''.join(re.findall(r'<a:t>([^<]*)', sp))
        if y == RY: nav.append(('r', sp, 'solidFill' in sp.split('<a:ln')[0]))
        elif y == TY and int(m.group(1)) < 10000000:   # page number sits further right
            nav.append(('t', sp, None))
        if 'COMERCIAL · GROWTH · PROJETOS' in txt: xml = xml.replace(sp, '')
    rects = [n for n in nav if n[0] == 'r']; texts = [n for n in nav if n[0] == 't']
    if len(rects) != len(texts) or sum(1 for r in rects if r[2]) != 1:
        return xml, False
    k = [i for i, r in enumerate(rects) if r[2]][0]
    for i, (r, t) in enumerate(zip(rects, texts)):
        if i == k:
            xml = xml.replace(r[1], re.sub(r'<a:off x="\d+"', f'<a:off x="{RX}"', r[1], count=1))
            xml = xml.replace(t[1], re.sub(r'<a:off x="\d+"', f'<a:off x="{TX}"', t[1], count=1))
        else:
            xml = xml.replace(r[1], '').replace(t[1], '')
    return xml, True
src, dst = sys.argv[1], sys.argv[2]
zi = zipfile.ZipFile(src); zo = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED); bad = []
for it in zi.infolist():
    d = zi.read(it.filename)
    if re.match(r'ppt/slides/slide\d+\.xml$', it.filename):
        x, ok = clean(d.decode('utf-8'))
        if not ok: bad.append(it.filename)
        d = x.encode('utf-8')
    zo.writestr(it, d)
zo.close(); print(dst, 'slides not matched:', bad)
