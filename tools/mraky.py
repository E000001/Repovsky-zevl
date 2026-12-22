"""Vlastní obloha: jednou předpočítané kupovité mraky (objemový průchod šumem) do web/mraky.webp.
R krytí kup, G osvětlení (tmavší spodky), B řasy. Vodorovně azimut, svisle výška nad obzorem (v = (úhel/90)^(1/1.6))."""
import numpy as np,sys
from scipy.ndimage import map_coordinates,gaussian_filter
from PIL import Image
rng=np.random.default_rng(11);N=128;W,H=2048,512
def sum3(s):
    a=gaussian_filter(rng.random((N,)*3).astype('f4'),s,mode='wrap');a-=a.mean();return a/a.std()
B=sum3(6);D=sum3(2.2);E=sum3(1)
def vz(a,x,y,z,k):return map_coordinates(a,[(x*k)%N,(y*k)%N,(z*k)%N],order=1,mode='grid-wrap')
Y0,Y1=900.,1750.
def hust(x,y,z,jemne=True):
    h=(y-Y0)/(Y1-Y0);d=vz(B,x,y*.7,z,.0125)+.25*vz(B,x+900,y*0+300,z-400,.0036)
    d=d-(.62+1.5*np.clip(h,0,1)**1.4)
    if jemne:d=d+.42*vz(D,x,y,z,.021)+.2*vz(E,x,y,z,.034)
    return np.clip(d*1.4,0,1)*np.clip(h*14,0,1)*(h<1)
u=(np.arange(W)+.5)/W*2*np.pi;v=1-(np.arange(H)+.5)/H;el=v**1.6*np.pi/2
A,EL=np.meshgrid(u,el);dx,dy,dz=np.sin(A)*np.cos(EL),np.sin(EL),-np.cos(A)*np.cos(EL)
dx,dy,dz=[q.ravel().astype('f4') for q in(dx,dy,dz)];dy=np.maximum(dy,.012)
T=np.ones_like(dx);L=np.zeros_like(dx);n=44
sl=np.array([.35,.85,.4]);sl/=np.linalg.norm(sl)
r=6371e3
def dal(h):return -r*dy+np.sqrt((r*dy)**2+2*r*h) # zakřivení, ať mraky u obzoru klesají
t0,t1=dal(Y0),dal(Y1);j=rng.random(dx.shape).astype('f4')
for i in range(n):
    t=t0+(t1-t0)*(i+j)/n;ok=(T>.02)&(t<26000);I=np.nonzero(ok)[0]
    if not len(I):break
    q=t[I];x,z=dx[I]*q,dz[I]*q;h=Y0+(Y1-Y0)*(i+j[I])/n
    d=hust(x,h,z);K=np.nonzero(d>.004)[0]
    if not len(K):continue
    I=I[K];x,z,h,d=x[K],z[K],h[K],d[K];o=0
    for s in(60,170,330):o=o+hust(x+sl[0]*s,h+sl[1]*s,z+sl[2]*s,s<100)*s
    sv=.30+.70*np.exp(-o*.0085)*(1-.35*np.exp(-d*6))+.12*(h-Y0)/(Y1-Y0)
    ds=np.minimum((t1-t0)[I]/n,160);a=1-np.exp(-d*ds*.022);L[I]+=T[I]*a*sv;T[I]*=1-a
al=1-T;g=np.where(al>.01,L/np.maximum(al,.01),.8)
al=al.reshape(H,W);g=g.reshape(H,W);dal_=np.clip((EL*57.3-1)/5,0,1);al*=dal_
x,z=(dx/(dy+.1)).reshape(H,W),(dz/(dy+.1)).reshape(H,W)
c=vz(D,x*3,x*0+5,z*9,1.3)*.5+vz(B,x*2,x*0+40,z*3,2.)*.8;c=np.clip(c*.5-.25,0,1)*np.clip(EL*57.3/14-.2,0,1)
g=gaussian_filter(g,.7,mode=('nearest','wrap'));al=gaussian_filter(al,.6,mode=('nearest','wrap'))
im=np.stack([al,np.clip(g,0,1),c],-1);im=Image.fromarray((np.clip(im,0,1)*255).astype('u1'));im.save(sys.argv[1],quality=86,method=6);print(al.mean())
