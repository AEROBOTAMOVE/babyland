# Бежовият студиен фон -> пастел (предметите остават). fon.py вход изход hex [сила] [решетка]
import sys, numpy as np
from PIL import Image, ImageFilter
from collections import deque
def lin(c): return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def gam(c): c=np.clip(c,0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
M1=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
M2=np.array([[.2104542553,.793617785,-.0040720468],[1.9779984951,-2.428592205,.4505937099],[.0259040371,.7827717662,-.808675766]])
I1,I2=np.linalg.inv(M1),np.linalg.inv(M2)
def lab(a): return np.cbrt(lin(a/255.)@M1.T)@M2.T
def rgb(l): return (gam((((l@I2.T))**3)@I1.T)*255).round().astype(np.uint8)
def boya(im,hexc,sila=1.,prag=.022):
    a=np.asarray(im.convert('RGB')).astype(float); L=lab(a); H,W=a.shape[:2]
    m=min(1,240/max(H,W)); s=im.convert('RGB').filter(ImageFilter.GaussianBlur(1.2)).resize((round(W*m),round(H*m)),Image.LANCZOS); S=lab(np.asarray(s).astype(float)); h,w=S.shape[:2]
    C=np.hypot(S[...,1],S[...,2]); hu=np.degrees(np.arctan2(S[...,2],S[...,1]))%360
    ok=(C<.085)&(S[...,0]>.5)&(((hu>20)&(hu<115))|(C<.012))
    v=np.zeros((h,w),bool); q=deque()
    for x in range(w):
        for y in (0,h-1):
            if ok[y,x] and not v[y,x]: v[y,x]=1; q.append((y,x))
    for y in range(h):
        for x in (0,w-1):
            if ok[y,x] and not v[y,x]: v[y,x]=1; q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            Y,X=y+dy,x+dx
            if 0<=Y<h and 0<=X<w and not v[Y,X] and ok[Y,X] and np.abs(S[Y,X]-S[y,x]).max()<prag: v[Y,X]=1; q.append((Y,X))
    mk=Image.fromarray((v*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(1.1)).resize((W,H),Image.BICUBIC)
    k=(np.asarray(mk)/255.)[...,None]*sila
    t=lab(np.array([[int(hexc[i:i+2],16) for i in (1,3,5)]],float))[0]
    N=L.copy(); med=np.median(L[...,0][k[...,0]>.5]) if (k>.5).any() else .9
    f=np.clip(L[...,0]/med,.3,1.12); N[...,0]=np.clip(t[0]*f,0,.985); g=np.clip(1.25-(f-.9)*1.6,.45,1.5)
    N[...,1]=t[1]*g; N[...,2]=t[2]*g
    # леко отразена светлина върху предмета
    O=L.copy(); O[...,1]=L[...,1]*1.1; O[...,2]=L[...,2]*1.06
    return Image.fromarray(rgb(N*k+O*(1-k))), v.mean()
if __name__=='__main__':
    i,o,c=sys.argv[1:4]; im=Image.open(i); g=int(sys.argv[4]) if len(sys.argv)>4 else 1
    cs=c.split(','); W,H=im.size; out=Image.new('RGB',im.size); 
    for r in range(g):
        for k in range(g):
            b=(k*W//g,r*H//g,(k+1)*W//g,(r+1)*H//g); x,p=boya(im.crop(b),cs[(r*g+k)%len(cs)]); out.paste(x,b[:2])
    out.save(o,quality=84,method=6); print(o.split('/')[-1],round(float(p),2))
