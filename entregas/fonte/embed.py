import sys, zipfile, re, shutil
src_fonts = sys.argv[1]; deck = sys.argv[2]
fonts = [('Manrope',[('regular','font1'),('bold','font2')]),
         ('JetBrains Mono',[('regular','font3'),('bold','font4'),('italic','font5'),('boldItalic','font6')]),
         ('Space Grotesk',[('regular','font7'),('bold','font8')])]
import os
zin = zipfile.ZipFile(deck); items = {n: zin.read(n) for n in zin.namelist()}; zin.close()
talent = zipfile.ZipFile(src_fonts)
trel = talent.read('ppt/_rels/presentation.xml.rels').decode()
tpres = talent.read('ppt/presentation.xml').decode()
rels = items['ppt/_rels/presentation.xml.rels'].decode()
# map talent rIds -> font files
rid2file = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="(fonts/[^"]+)"', trel)) or {b:a for a,b in re.findall(r'Target="(fonts/[^"]+)"[^>]*Id="(rId\d+)"', trel)}
lst = re.search(r'<p:embeddedFontLst>.*?</p:embeddedFontLst>', tpres, re.S).group(0)
n = 900; newlst = lst
for rid, f in rid2file.items():
    n += 1; nid = 'rId%d' % n
    items['ppt/' + f] = talent.read('ppt/' + f)
    rels = rels.replace('</Relationships>', f'<Relationship Id="{nid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="{f}"/></Relationships>')
    newlst = newlst.replace(f'r:id="{rid}"', f'r:id="{nid}"')
items['ppt/_rels/presentation.xml.rels'] = rels.encode()
pres = items['ppt/presentation.xml'].decode()
pres = re.sub(r'(<p:notesSz[^>]*/>)', lambda m: m.group(1) + newlst, pres, count=1)
if 'embedTrueTypeFonts' not in pres:
    pres = pres.replace('<p:presentation ', '<p:presentation embedTrueTypeFonts="1" ', 1)
items['ppt/presentation.xml'] = pres.encode()
ct = items['[Content_Types].xml'].decode()
if 'fntdata' not in ct:
    ct = ct.replace('<Default ', '<Default ContentType="application/x-fontdata" Extension="fntdata"/><Default ', 1)
items['[Content_Types].xml'] = ct.encode()
out = zipfile.ZipFile(deck, 'w', zipfile.ZIP_DEFLATED)
order = ['[Content_Types].xml'] + [k for k in items if k != '[Content_Types].xml']
for k in order: out.writestr(k, items[k])
out.close()
print('embedded', len(rid2file), 'fonts into', deck)
