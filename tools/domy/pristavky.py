import os
import json,numpy as np,fit as F,sys
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import affinity,contains_xy
from PIL import Image,ImageDraw
ob=json.load(open('obsaz.json'));hi=np.load('hi.npy');b=np.load('barvy.npy').astype(float);ng=F.zel/(b.sum(2)+1)
K=json.load(open('kand.json'));PR=json.load(open('prist.json'))
DO=[Polygon(np.array(d).reshape(-1,2)).buffer(0) for d in ob['domy']];D=unary_union(DO)
UL=unary_union([LineString(np.array(l).reshape(-1,2)).buffer((3.1,4.2,2.6)[min(j,2)]+.9) for j,l in enumerate(F.D['ulice'])])
AU=unary_union([Point(q).buffer(2) for q in ob['stoji']])
ulB=[LineString(np.array(l).reshape(-1,2)) for l in F.D['ulice']]
dt=F.nd.zoom(F.dmr,2,order=1)
gx,gz=np.meshgrid(np.arange(2480)/2-620+.25,np.arange(3040)/2-760+.25)
def body(P,m=0.):
    a,c,e,f=P.bounds;i0,i1,j0,j1=[int(v) for v in((a+620)*2-1,(e+620)*2+2,(c+760)*2-1,(f+760)*2+2)];i0=max(i0,0);j0=max(j0,0)
    s=(slice(j0,j1),slice(i0,i1));q=contains_xy(P,gx[s],gz[s]);return s,q
def barva(px):
    c=(np.median(px,0)-(76,78,83))*(1.5,1.42,1.5);L=max(c.mean(),1);c=(L+(c-L)*1.05)*(.96,.95,.86);L=max(c.mean(),1);T=L if L<115 else 115+(L-115)*.62
    return ''.join('%02x'%int(round(v)) for v in np.clip(c+T-L,30,225))
def smer(P):
    c=np.array(P.exterior.coords);d=np.diff(c,axis=0);l=np.hypot(*d.T);w=np.degrees(np.arctan2(d[:,1],d[:,0]))%90
    return min((float(np.sum(l*np.minimum(np.abs(w-a),90-np.abs(w-a)))),a) for a in w)[1]
def kusy(P,hl=0):
    # rozdělí mnohoúhelník v osách na obdélníky
    a,c,e,f=P.bounds;v=P.area/((e-a)*(f-c))
    if v>.88 or hl>2:return [P]
    best=(v+.06,None)
    X=np.array(P.exterior.coords)
    for ax in(0,1):
        for t in X[:,ax]:
            lo,hi_=((a,e),(c,f))[ax]
            if t-lo<1.5 or hi_-t<1.5:continue
            A,B=(box(a-1,c-1,t,f+1),box(t,c-1,e+1,f+1)) if ax==0 else (box(a-1,c-1,e+1,t),box(a-1,t,e+1,f+1))
            G=[g for q in(P.intersection(A),P.intersection(B)) for g in getattr(q,'geoms',[q]) if g.area>2]
            if len(G)<2:continue
            s=sum(g.area for g in G)/sum((g.bounds[2]-g.bounds[0])*(g.bounds[3]-g.bounds[1]) for g in G)
            if s>best[0]:best=(s,G)
    return [P] if best[1] is None else [r for g in best[1] for r in kusy(g,hl+1)]
def strecha(P,W,Hh,u,v,y):
    n=len(y);J=np.ones(n);M={'F':[J],'U':[J,u-.5],'Z':[J,v-.5],'S':[J,1-np.abs(2*u-1)],'P':[J,1-np.abs(2*v-1)]};best=None
    for k,B in M.items():
        A=np.stack(B,1);w=np.ones(n)
        for _ in range(8):
            c,*_x=np.linalg.lstsq(A*w[:,None],y*w,rcond=None);w=1/np.sqrt(np.maximum(np.abs(A@c-y)/.12,1))
        e=np.minimum(np.abs(A@c-y),.7).mean()+(0 if k=='F' else .035)
        if k in'SP' and (c[1]<.45 or (W if k=='S' else Hh)<2.8 or c[1]>4):continue
        if k in'UZ' and abs(c[1])>3:continue
        if best is None or e<best[0]:best=(e,k,c)
    e,k,c=best
    return e,k,[c[0]] if k=='F' else [c[0]-c[1]/2,c[0]+c[1]/2] if k in'UZ' else [c[0],c[0]+c[1]]
OUT=[];duv={};hot=[]
VY=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vynech.json')))
def pryc(d,q):duv.setdefault(d,[]).append([round(v) for v in q.centroid.coords[0]])
def zkus(P,zdroj):
    U=unary_union([D]+hot);P=P.difference(U.buffer(.05)).difference(UL).buffer(-.6,join_style=2).buffer(.6,join_style=2)
    for G in getattr(P,'geoms',[P]):
        if G.area<7:continue
        w=smer(G);R=affinity.rotate(G,-w,origin=(0,0))
        for q in kusy(R):
            a,c,e,f=q.bounds;fi=q.area/((e-a)*(f-c))
            if fi<.62:pryc('tvar',affinity.rotate(q,w,origin=(0,0)));continue
            if fi<.88:k=(1-np.sqrt(fi/.95))/2;dx,dz=(e-a)*k,(f-c)*k;a+=dx;e-=dx;c+=dz;f-=dz
            Q=affinity.rotate(box(a,c,e,f),w,origin=(0,0));x,z=Q.centroid.coords[0]
            if any(np.hypot(x-p[0],z-p[1])<p[2] for p in VY):pryc('ručně',Q);continue
            if e-a<1.8 or f-c<1.8 or Q.area<7:continue
            if abs(x)>608 or abs(z)>748:pryc('kraj',Q);continue
            if Q.area>330:pryc('velké',Q);continue
            if Q.intersection(UL).area>.6:pryc('silnice',Q);continue
            if Q.intersects(AU):pryc('auto',Q);continue
            if Q.intersection(U).area>.2*Q.area:continue
            s,m=body(Q.buffer(-.45));
            if m.sum()<8:continue
            y=(F.dmp[s]-dt[s])[m]-F.posun(x,z);g=ng[s][m]
            obs=(hi[s][m]>.6).mean()
            if obs>.12:pryc('už stojí',Q);continue
            if np.median(g)>.07:pryc('zeleň',Q);continue
            if np.median(y)<1.75 or np.median(y)>13:pryc('nízké',Q);continue
            if zdroj=='p' and min(e-a,f-c)<3 and Q.distance(D)<1:continue
            uloz(Q,s,m,y,zdroj)
def uloz(Q,s,m,y,zdroj):
    x,z=Q.centroid.coords[0]
    p=np.array(Q.exterior.coords)[:4];st=[(p[i]+p[(i+1)%4])/2 for i in range(4)];d=[min(l.distance(Point(t)) for l in ulB) for t in st];kryto=[(Point(st[j]+(st[j]-p.mean(0))/np.hypot(*(st[j]-p.mean(0)))).within(D) or any(Point(st[j]+(st[j]-p.mean(0))/np.hypot(*(st[j]-p.mean(0)))).within(q) for q in hot)) for j in range(4)];i=int(np.argmin([a+(99 if k else 0)+(4 if np.hypot(*(p[j]-p[(j+1)%4]))<2.4 else 0) for j,(a,k) in enumerate(zip(d,kryto))]));p=np.roll(p,-i,0)
    n=st[i]-p.mean(0);n/=np.hypot(*n);t=np.array([n[1],-n[0]]);A=p.mean(0)
    u=(gx[s][m]-A[0])*t[0]+(gz[s][m]-A[1])*t[1];v=-((gx[s][m]-A[0])*n[0]+(gz[s][m]-A[1])*n[1])
    W=abs((p[1]-p[0])@t);H=np.hypot(*(p[2]-p[1]));u=u/W+.5;v=v/H+.5;px=b[s][m]
    celek=strecha(Q,W,H,u,v,y);V=[(0,1,0,1,celek)]
    if celek[0]>.3 and Q.area>18:
        B=(celek[0]-.09,None)
        for ax in(0,1):
            q=(u,v)[ax];L=(W,H)[ax]
            for r in np.arange(.2,.81,.1):
                if min(r,1-r)*L<2:continue
                i=q<r
                if min(i.sum(),(~i).sum())<10:continue
                g=(W*r,H) if ax==0 else (W,H*r);h=(W*(1-r),H) if ax==0 else (W,H*(1-r))
                uu=lambda i,o,k:((u[i]-o)/k,v[i]) if ax==0 else (u[i],(v[i]-o)/k)
                a1=strecha(Q,*g,*uu(i,0,r),y[i]);a2=strecha(Q,*h,*uu(~i,r,1-r),y[~i]);e=(a1[0]*i.sum()+a2[0]*(~i).sum())/len(q)
                if e<B[0]:B=(e,[(0,r,0,1,a1),(r,1,0,1,a2)] if ax==0 else [(0,1,0,r,a1),(0,1,r,1,a2)])
        if B[1]:V=B[1]
    er=max(q[4][0] for q in V)
    if er>.52:return pryc('nerovné',Q)
    hot.append(Q);C=[]
    for x0,x1,z0,z1,(e,k,c) in V:
        i=(u>=x0)&(u<=x1)&(v>=z0)&(v<=z1);c=[float(max(q,1.7)) for q in c]
        if k in'UZ' and abs(c[0]-c[1])<.15:k,c='F',[sum(c)/2]
        C.append(dict(x=[round(float(q),2) for q in(x0,x1,z0,z1)],k=k,c=c,b=barva(px[i])))
    OUT.append(dict(x=float(A[0]),z=float(A[1]),w=float(W),h=float(H),n=float(np.degrees(np.arctan2(n[0],n[1]))),C=C,k=C[0]['k'],c=C[0]['c'],er=er,zd=zdroj,S=Q.area))
for nm,L in sorted(K,key=lambda q:-Polygon(q[1]).area):zkus(Polygon(L).buffer(0),nm)
n0=len(OUT)
for q in PR:
    t=np.array([np.cos(q['t']),np.sin(q['t'])]);e=np.array([-t[1],t[0]]);a,b_,c,d=q['r']
    if q['h'][1]>2.05 and q['S']>9:zkus(Polygon([t*u+e*v for u,v in((a,c),(b_,c),(b_,d),(a,d))]),'p')
print(n0,len(OUT),round(sum(o['S'] for o in OUT)),{k:len(v) for k,v in duv.items()});
for k in('už stojí','auto','velké','nerovné','silnice'):print(k,duv.get(k))
from collections import Counter;print(Counter(len(o['C']) for o in OUT),Counter(o['k'] for o in OUT),np.percentile([o['c'][0] for o in OUT],[5,50,95]).round(1))
json.dump(OUT,open('prist2.json','w'));json.dump([list(q.exterior.coords) for q in hot],open('prist2p.json','w'))

dm=lambda v:str(int(round(v*10)));T=[]
for o in OUT:
    z=[];hx0=None
    for c in o['C']:
        a,e,f,g=c['x'];q=c['k']+('' if (a,e)==(0,1) else '%d-%d'%(round(a*100),round(e*100)))+','+','.join(dm(v) for v in c['c'])+('' if (f,g)==(0,1) else ',z%d-%d'%(round(f*100),round(g*100)))
        R=[int(c['b'][i:i+2],16) for i in(0,2,4)]
        if hx0 is None or max(abs(x-y) for x,y in zip(R,hx0))>30:q+=',c'+c['b'];hx0=hx0 or R
        z.append(q)
    T.append(f"{dm(o['x'])},{dm(o['z'])},{round(o['n'])},{dm(o['w'])},{dm(o['h'])} "+' '.join(z))
t='// Vyrábí tools/domy ze ZABAGED, povrchu DMP a ortofota (ČÚZK, CC BY 4.0). Needituj ručně.\n// Přístavky, garáže a kůlny: střed x, z a šířka s hloubkou v decimetrech, směr průčelí ve stupních, pak části jako v hmoty.js.\n// prettier-ignore\nconst PRISTAVKY = `\n'+'\n'.join(T)+'`;\n'
open(os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))+'/'+'src/pristavky_data.js','w').write(t);print(len(t),'bajtů')
