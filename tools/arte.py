# Recorta logo, icono y portadas desde el diseño (1408x768). Uso: python3 arte.py diseno.jpg
import sys
from PIL import Image, ImageDraw
im=Image.open(sys.argv[1]).convert('RGB'); A='../app/assets/arte/'
def cut(box): return im.crop(box)
for n,b,z in [('david',(349,259,563,341),3),('sanson',(345,416,413,498),3),('exodo',(421,416,491,498),3),('ester',(498,416,567,498),3),('moises',(867,135,1061,520),3),('josue',(1141,201,1341,276),3)]:
    c=cut(b); c.resize((c.width*z,c.height*z),Image.LANCZOS).save(A+n+'.jpg',quality=88)
def key(c):
    c=c.resize((c.width*2,c.height*2),Image.LANCZOS).convert('RGBA')
    px=c.load()
    for y in range(c.height):
        for x in range(c.width):
            r,g,b,_=px[x,y]; l=(r*3+g*6+b)//10
            px[x,y]=(r,g,b,max(0,min(255,(l-75)*5)))
    return c
logo=key(cut((85,62,545,190))); logo=logo.crop(logo.getbbox()); logo.save(A+'logo.png')
# símbolo central (K con flechas) para el icono
sym=key(cut((250,64,350,194))); sym=sym.crop(sym.getbbox())
def fondo(w,h):
    f=Image.new('RGBA',(w,h),(22,28,32,255)); return f
def poner(base,img,alto,cx,cy):
    s=img.resize((int(img.width*alto/img.height),alto),Image.LANCZOS)
    base.alpha_composite(s,(cx-s.width//2,cy-s.height//2))
ic=fondo(192,192); poner(ic,sym,150,96,96)
m=Image.new('L',(192,192),0); ImageDraw.Draw(m).rounded_rectangle([2,2,189,189],40,fill=255); ic.putalpha(m)
ic.save('../app/res/drawable-xxhdpi/ic_launcher.png')
bn=fondo(320,180); poner(bn,logo,int(280*logo.height/logo.width),160,90); bn.save('../app/res/drawable-xhdpi/banner.png')
poner_s=sym.copy(); poner_s.save(A+'simbolo.png')
