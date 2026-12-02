from PIL import Image, ImageOps, ImageDraw, ImageEnhance, ImageFilter
import math
P='/tmp/claude-0/-home-user-Testes/95240d31-c109-5b3a-ada6-4af73eb65480/scratchpad/photos/'
A='assets/'
BG=(11,11,12)
def photo(pid,w,h,fade=None,dark=1.0,bg=BG,contrast=1.08,name=None,center=(0.5,0.5)):
    im=Image.open(P+pid+'.jpg'); im=ImageOps.grayscale(im)
    im=ImageEnhance.Contrast(im).enhance(contrast)
    if dark!=1.0: im=ImageEnhance.Brightness(im).enhance(dark)
    W,H=int(w*200),int(h*200)
    im=ImageOps.fit(im.convert('RGB'),(W,H),centering=center)
    if fade:
        g=Image.new('L',(W,H),0); d=ImageDraw.Draw(g); fw=int(W*fade)
        for x in range(W):
            a=255 if x>=fw else int(255*(x/fw)**1.6)
            d.line([(x,0),(x,H)],fill=a)
        base=Image.new('RGB',(W,H),bg); base.paste(im,(0,0),g); im=base
    im.save(A+name,quality=86)
photo('1486406146926-c627a92ad1ab',6.68,7.5,fade=0.45,dark=0.8,name='cover.jpg')
photo('1454165804606-c3d57bc86b40',4.58,7.5,fade=0.55,dark=0.7,name='achados.jpg')
photo('1552664730-d307ca884978',4.6,2.35,name='retro.jpg',center=(0.5,0.4))
photo('1450101499163-c8848c66ca85',4.13,6.0,name='analista.jpg')
photo('1551288049-bebda4e38f71',3.6,4.0,name='growth.jpg')
photo('1573164713988-8665fc963095',5.9,7.5,fade=0.5,dark=0.8,name='closing.jpg',center=(0.55,0.5))
photo('1505664194779-8beaceb93744',5.0,7.5,fade=0.5,dark=0.6,name='apendice.jpg')
# gradient bg
W,H=2667,1500
im=Image.new('RGB',(W,H),BG); px=im.load()
glow=Image.new('L',(W,H),0); d=ImageDraw.Draw(glow)
cx,cy=int(W*0.92),int(H*1.05); R=int(W*0.75)
for r in range(R,0,-6):
    a=int(150*(1-r/R)**1.8); d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=a)
glow=glow.filter(ImageFilter.GaussianBlur(40))
ol=Image.new('RGB',(W,H),(52,66,8)); im=Image.composite(ol,im,glow)
im.save(A+'grad.jpg',quality=90)
# converging lines (S10): canvas 6.2 x 2.6 in, three starts at left y=0.3,1.3,2.3 -> converge at right center
S=4; w,h=6.2,2.6; Wp,Hp=int(w*100*S),int(h*100*S)
im=Image.new('RGBA',(Wp,Hp),(0,0,0,0)); d=ImageDraw.Draw(im)
def bez(p0,p1,p2,p3,n=200):
    return [tuple((1-t)**3*p0[i]+3*(1-t)**2*t*p1[i]+3*(1-t)*t**2*p2[i]+t**3*p3[i] for i in range(2)) for t in [k/n for k in range(n+1)]]
end=(Wp-2, Hp/2)
for yy in [0.3,1.3,2.3]:
    p0=(0,yy*100*S); pts=bez(p0,(Wp*0.45,p0[1]),(Wp*0.55,end[1]),end)
    d.line(pts,fill=(96,94,93,255),width=int(1.4*S))
im=im.resize((int(w*100),int(h*100)),Image.LANCZOS); im.save(A+'converge.png')
# ring for S13: 4.2in square, circle with 4 nodes, arrow arcs
w=4.2; Wp=int(w*100*S); im=Image.new('RGBA',(Wp,Wp),(0,0,0,0)); d=ImageDraw.Draw(im)
c=Wp/2; r=Wp*0.36
d.ellipse([c-r,c-r,c+r,c+r],outline=(96,94,93,255),width=int(1.4*S))
for k,ang in enumerate([-90,0,90,180]):
    a=math.radians(ang); x=c+r*math.cos(a); y=c+r*math.sin(a); rr=Wp*0.035
    col=(204,255,0,255) if k==0 else (11,11,12,255)
    d.ellipse([x-rr,y-rr,x+rr,y+rr],fill=col,outline=(11,11,12,255),width=int(1.2*S))
    # small arrow head at 45 deg after node
    b=math.radians(ang+45); ax=c+r*math.cos(b); ay=c+r*math.sin(b)
    tx,ty=-math.sin(b),math.cos(b); nx,ny=math.cos(b),math.sin(b); L=Wp*0.03
    d.polygon([(ax+tx*L,ay+ty*L),(ax-tx*L*0.2+nx*L*0.7,ay-ty*L*0.2+ny*L*0.7),(ax-tx*L*0.2-nx*L*0.7,ay-ty*L*0.2-ny*L*0.7)],fill=(96,94,93,255))
im=im.resize((int(w*100),int(w*100)),Image.LANCZOS); im.save(A+'ring.png')
print('ok')
