import json,numpy as np,fit as F
from scipy import ndimage as nd
from PIL import Image,ImageDraw
b=np.load('barvy.npy').astype(float)
dt=nd.zoom(F.dmr,2,order=1);X,Z=np.meshgrid(np.arange(2480)/2-620+.25,np.arange(3040)/2-760+.25)
# posun po blocích
off=np.array([[F.posun(x,z) for x in range(-620,621,40)] for z in range(-760,761,40)]);of=nd.map_coordinates(off,[(Z+760)/40,(X+620)/40],order=1)
h=F.dmp-dt-of
im=Image.new('L',(2480,3040));g=ImageDraw.Draw(im)
R=F.R
for d in R['domy']:
    c=d[4];g.polygon([((c[i]+620)*2,(c[i+1]+760)*2) for i in range(0,len(c),2)],fill=1,outline=1)
dum=nd.binary_dilation(np.array(im)>0,iterations=1)
im=Image.new('L',(2480,3040));g=ImageDraw.Draw(im)
for l in F.D['ulice']:g.line([((l[i]+620)*2,(l[i+1]+760)*2) for i in range(0,len(l),2)],fill=1,width=11)
ul=np.array(im)>0
ng=F.zel/(b.sum(2)+1)
m=(h>1.9)&(h<7.5)&(ng<.055)&~dum&~ul
m=nd.binary_opening(m,np.ones((3,3)),iterations=1)
L,k=nd.label(m);out=[]
sl=nd.find_objects(L)
cent=[(np.mean(d[4][::2]),np.mean(d[4][1::2]),n) for n,d in enumerate(R['domy']) if R['T'][n]]
CA=np.array(cent)
for i,s in enumerate(sl):
    q=L[s]==i+1
    if q.sum()<36:continue
    x,z,y=X[s][q],Z[s][q],h[s][q]
    if abs(x.mean())>600 or abs(z.mean())>740:continue
    # rovinnost
    A=np.c_[x-x.mean(),z-z.mean(),np.ones(len(x))];c,*_=np.linalg.lstsq(A,y,rcond=None);r=y-A@c;rm=np.median(np.abs(r))
    n=int(CA[np.argmin(np.hypot(CA[:,0]-x.mean(),CA[:,1]-z.mean())),2]);dist=np.min(np.hypot(CA[:,0]-x.mean(),CA[:,1]-z.mean()))
    fr=F.ram(np.array(R['domy'][n][4]).reshape(-1,2),R['T'][n]['fr']);best=None
    for a0 in np.arange(-45,45,5):
        t0=np.arctan2(fr['t'][1],fr['t'][0])+np.radians(a0);t=np.array([np.cos(t0),np.sin(t0)]);e=np.array([-t[1],t[0]])
        u,v=x*t[0]+z*t[1],x*e[0]+z*e[1];lo,hi=np.percentile(u,[2,98]);l2,h2=np.percentile(v,[2,98]);S=(hi-lo+.5)*(h2-l2+.5);fill=q.sum()/4/S-(.05 if a0 else 0)
        if best is None or fill>best[0]:best=(fill,t0,lo-.25,hi+.25,l2-.25,h2+.25)
    out.append(dict(x=float(x.mean()),z=float(z.mean()),S=q.sum()/4,rm=float(rm),fill=float(best[0]),t=float(best[1]),r=[float(v) for v in best[2:]],h=[float(v) for v in np.percentile(y,[10,50,90])],dum=n,dist=float(dist),ng=float(ng[s][q].mean())))
G=[o for o in out if o['fill']>.62 and o['rm']<.22 and o['dist']<45]
print(k,len(out),len(G),sum(o['S'] for o in G));json.dump(G,open('prist.json','w'))
