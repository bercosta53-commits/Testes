from PIL import Image, ImageOps, ImageEnhance, ImageChops
import sys, zipfile, re
PX=150; BG=(11,11,12)
SRC='/home/user/Testes/entregas/fotos/rodada2/06.jpg'
def ss(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def mask(W,H,f):
    m=Image.new('L',(W,H)); m.putdata([int(255*f(x/W,y/H)) for y in range(H) for x in range(W)]); return m
def build(variant):
    src=ImageEnhance.Contrast(ImageOps.grayscale(Image.open(SRC))).enhance(1.15)
    if variant=='A':   # photo widened to x=4.0in, long smooth fade
        x0=4.0; W,H=int((13.333-x0)*PX),int(7.5*PX)
        ph=ImageOps.fit(src,(W,H),centering=(0.62,0.5),method=Image.LANCZOS)
        def a(u,v):
            h=ss((u-0.08)/0.5)                     # horizontal fade over ~4.7in
            vt=0.35+0.65*ss(v/0.2); vb=0.22+0.78*ss((1-v)/0.30)
            return h*vt*vb
    else:              # full-bleed with dark gradient overlay
        x0=0.0; W,H=int(13.333*PX),int(7.5*PX)
        pw=int(H*src.width/src.height); ph0=src.resize((pw,H),Image.LANCZOS)
        ph=Image.new('L',(W,H),BG[0]); ph.paste(ph0,(W-pw,0))
        def a(u,v):
            h=0.10+0.90*ss((u-0.30)/0.45)          # text area stays ~90% dark
            vt=0.6+0.4*ss(v/0.14); vb=0.45+0.55*ss((1-v)/0.2)
            return h*vt*vb
    m=mask(W//4,H//4,a).resize((W,H),Image.BICUBIC)
    base=Image.new('L',(W,H),BG[0]); base.paste(ph,(0,0),m)
    out=base.convert('RGB'); out.save(f'cover_{variant}.jpg',quality=88)
    return x0,W/PX
def deck(variant,src_pptx,dst):
    x0,w=build(variant); E=914400
    zi=zipfile.ZipFile(src_pptx); zo=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED)
    for it in zi.infolist():
        d=zi.read(it.filename)
        if it.filename=='ppt/media/image-1-1.jpg': d=open(f'cover_{variant}.jpg','rb').read()
        if it.filename=='ppt/slides/slide1.xml':
            d=re.sub(rb'<a:off x="6080760" y="0"/>\s*<a:ext cx="6108192"', b'<a:off x="%d" y="0"/>  <a:ext cx="%d"'%(int(x0*E),int(round(w*E))), d)
        zo.writestr(it,d)
    zo.close()
if __name__=='__main__': deck(sys.argv[1],sys.argv[2],sys.argv[3])
