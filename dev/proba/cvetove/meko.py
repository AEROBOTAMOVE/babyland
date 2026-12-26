import sys, numpy as np; sys.path.insert(0, sys.argv[1]); from fon import lab, rgb
from PIL import Image, ImageFilter
C, src, out = sys.argv[1:4]
for n, c, y0 in (('igri','#d7e6ff',.40),('profil','#fbdcec',.33)):
    im = Image.open(f'{src}/{n}.webp').convert('RGB'); a = np.asarray(im).astype(float); L = lab(a); B = lab(np.asarray(im.filter(ImageFilter.GaussianBlur(3))).astype(float)); H, W = a.shape[:2]
    Cx = np.hypot(B[...,1], B[...,2]); hu = np.degrees(np.arctan2(B[...,2], B[...,1])) % 360
    s = lambda x, a, b: np.clip((x-a)/(b-a), 0, 1)
    k = s(np.arange(H)[:,None]/H, y0, y0+.07) * (1-s(Cx, .055, .085)) * s(B[...,0], .5, .68) * np.where((hu > 20) & (hu < 115), 1, np.where(Cx < .012, 1, 0)); k = np.asarray(Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(float)[...,None]/255*.85
    t = lab(np.array([[int(c[i:i+2],16) for i in (1,3,5)]], float))[0]; N = L.copy(); N[...,0] = np.clip(L[...,0]+.02, 0, .985); N[...,1] = t[1]; N[...,2] = t[2]
    Image.fromarray(rgb(N*k + L*(1-k))).save(f'{out}/{n}.webp', quality=80, method=6)
