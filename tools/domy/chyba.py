# python3 chyba.py hra.json [stara.json]: jak daleko je střecha ve hře od naměřeného povrchu
import numpy as np,json,sys
from PIL import Image,ImageDraw
W,H=1240,1520;K=2
R=json.load(open(sys.argv[1]))
dmp=np.load('dmp.npy').astype(float)-.65  # o tolik je povrch nad terénem i na silnicích
def maska(P,x0,z0,w,h):
    im=Image.new('L',(w,h));ImageDraw.Draw(im).polygon([((x-x0)*K,(z-z0)*K) for x,z in P],fill=1);return np.array(im,bool)
def rastr(T,x0,z0,w,h):
    z=np.full((h,w),-9e9);X,Z=np.meshgrid(x0+(np.arange(w)+.5)/K,z0+(np.arange(h)+.5)/K)
    for a,b,c in T:
        d=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2])
        if abs(d)<1e-6: continue
        u=((X-a[0])*(c[2]-a[2])-(c[0]-a[0])*(Z-a[2]))/d;v=((b[0]-a[0])*(Z-a[2])-(X-a[0])*(b[2]-a[2]))/d
        m=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6);y=a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])
        z[m]=np.maximum(z,y)[m]
    return z
from scipy import ndimage as nd
out=[]
for n,(d,t) in enumerate(zip(R['domy'],R['T'])):
    if not t or not t['T']: continue
    P=np.array(d[4]).reshape(-1,2);x0,z0=np.floor(P.min(0)-1);x1,z1=np.ceil(P.max(0)+1)
    if x0<-620 or x1>620 or z0<-760 or z1>760: continue
    w,h=int((x1-x0)*K),int((z1-z0)*K)
    g=rastr(t['T'],x0,z0,w,h);j=int((z0+H/2)*K);i=int((x0+W/2)*K);S=dmp[j:j+h,i:i+w]
    m=maska(P,x0,z0,w,h);e=nd.binary_erosion(m,iterations=2)
    if e.sum()<8: e=m
    q=(g-S)[e&(g>-1e8)]
    if len(q)==0: continue
    A=e.sum()/4
    out.append((n,d[0],m.sum()/4,np.median(q),np.sqrt(np.mean(np.clip(q,-6,6)**2)),d[3]-d[1],np.percentile(S[e],98)-d[1],len(P)))
a=np.array([o[4] for o in out if o[2]>40]);print('dům nad 40 m2',len(a),'chyba v metrech (kvantily 25, 50, 75, 90)',np.percentile(a,[25,50,75,90]).round(2))
if len(sys.argv)>2:json.dump({o[0]:[float(o[4]),float(o[3])] for o in out},open(sys.argv[2],'w'))
