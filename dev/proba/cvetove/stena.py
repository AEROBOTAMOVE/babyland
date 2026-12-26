# Кремавата стена на сцената -> пастел (само свързаната с центъра стена; човекът и играчките не се пипат)
import sys, numpy as np; sys.path.insert(0, sys.argv[1]); from fon import lab, rgb
from PIL import Image, ImageFilter
from collections import deque
C, src, out = sys.argv[1:4]
P = dict(bremennost='#ffdfe6', dnevnik='#eadffa', igri='#d9e9fd', instrumenti='#dfe4fc', lab='#d3e9fd', nachalo='#dcebfd', profil='#fde0ec', tarsene='#e2ecfd')
for n, c in P.items():
    im = Image.open(f'{src}/{n}.webp').convert('RGB'); a = np.asarray(im).astype(float); L = lab(a); H, W = a.shape[:2]; m = 200 / W
    S = lab(np.asarray(im.filter(ImageFilter.GaussianBlur(2)).resize((200, round(H*m)), Image.LANCZOS)).astype(float)); h, w = S.shape[:2]
    Cx = np.hypot(S[...,1], S[...,2]); hu = np.degrees(np.arctan2(S[...,2], S[...,1])) % 360; ok = (S[...,0] > .74) & (Cx < .075) & (((hu > 15) & (hu < 118)) | (Cx < .014))
    v = np.zeros((h, w), bool); q = deque()
    for y in range(int(h*.42), int(h*.72)):
        for x in range(int(w*.3), int(w*.7)):
            if ok[y,x]: v[y,x] = 1; q.append((y,x))
    while q:
        y,x = q.popleft()
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            Y,X = y+dy,x+dx
            if int(h*.3) <= Y < int(h*.86) and 0 <= X < w and not v[Y,X] and ok[Y,X] and np.abs(S[Y,X]-S[y,x]).max() < .012: v[Y,X] = 1; q.append((Y,X))
    k = np.asarray(Image.fromarray((v*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.6)).resize((W,H), Image.BICUBIC)).astype(float)[...,None]/255
    t = lab(np.array([[int(c[i:i+2],16) for i in (1,3,5)]], float))[0]; med = np.median(L[...,0][k[...,0] > .5]); f = np.clip(L[...,0]/med, .4, 1.08); N = L.copy(); N[...,0] = np.clip(t[0]*f, 0, .985); g = np.clip(1.2-(f-.94)*2, .5, 1.5); N[...,1] = t[1]*g; N[...,2] = t[2]*g
    Image.fromarray(rgb(N*k + L*(1-k))).save(f'{out}/{n}.webp', quality=80, method=6); print(n, round(float(v.mean()),2))
