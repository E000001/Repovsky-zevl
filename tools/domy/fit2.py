"""střechy domů: struktura (překrývající se části, platí nejvyšší) a výšky podle povrchu"""
import os
os.environ["OPENBLAS_NUM_THREADS"]="1"
import numpy as np,json,sys
from multiprocessing import Pool
import fit as F
SIG,CAP=.35,1.0
MIN=2.0
# část: (typ, x0,x1,z0,z1, r, p); typy S P V F, U (sklon napříč) Z (sklon do hloubky)
NP={'S':3,'P':3,'V':2,'F':1,'U':2,'Z':2,'s':2,'p':2}  # s,p souměrné okapy
def baze(c,a,b):
    t,x0,x1,z0,z1,r,p=c;q=(a-x0)/(x1-x0);w=(b-z0)/(z1-z0);o=np.ones_like(q)
    if t=='F':return o[:,None]
    if t=='U':return np.c_[1-q,q]
    if t=='Z':return np.c_[1-w,w]
    if t=='V':
        k=min(x1-x0,z1-z0)/2;T=np.clip(np.minimum(np.minimum(a-x0,x1-a),np.minimum(b-z0,z1-b))/k,0,1);return np.c_[1-T,T]
    s=t in'Ss'
    if not s:q=w
    T=np.where(q<r,q/r,(1-q)/(1-r))
    if p:
        L=(z1-z0) if s else (x1-x0);e0,e1=(b-z0,z1-b) if s else (a-x0,x1-a);e=e0 if p<0 else e1 if p>1 else np.minimum(e0,e1);p=-p if p<0 else p/2 if p>1 else p
        W_=(x1-x0) if s else (z1-z0);d=min(p*W_*.45,L*.45);T=np.minimum(T,1-p+p*np.clip(e/d,0,1))
    if t in'sp':return np.c_[1-T,T]
    lv=q<r;return np.c_[np.where(lv,1-T,0),np.where(lv,0,1-T),T]
def hodnota(C,B,a,b):
    f=np.full(len(a),-9.);k=np.zeros(len(a),int)
    for i,(c,h) in enumerate(zip(C,B)):
        m=(a>=c[1]-1e-6)&(a<=c[2]+1e-6)&(b>=c[3]-1e-6)&(b<=c[4]+1e-6);v=np.where(m,baze(c,a,b)@h,-9);s=v>f;f[s]=v[s];k[s]=i
    return f,k
def ok(c,h):
    t,x0,x1,z0,z1,r,p=c
    if min(h)<MIN:return False
    if t=='F':return True
    if t in'UZ':return abs(h[0]-h[1])/((x1-x0) if t=='U' else (z1-z0))<1.1
    if t=='V':return .3<h[1]-h[0]<1.6*min(x1-x0,z1-z0)/2*1.1
    W=(x1-x0) if t in'Ss' else (z1-z0);H=h[-1]
    if t in'sp':return .3<H-h[0]<1.75*min(r,1-r)*W
    return H-max(h[:2])>.25 and H-h[0]<1.75*r*W and H-h[1]<1.75*(1-r)*W and abs(h[0]-h[1])<3.5
def dopln(C,a,b,y,w,it=6):
    M=[(a>=c[1]-1e-6)&(a<=c[2]+1e-6)&(b>=c[3]-1e-6)&(b<=c[4]+1e-6) for c in C];X=[baze(c,a,b) for c in C]
    if any(m.sum()<5 for m in M):return None
    # start: poslední (menší) část má přednost
    k=np.full(len(a),-1)
    for i,m in enumerate(M):k[m]=i
    if len(C)>1:
        B0=[np.quantile(y[m],.1) for m in M]
    B=[None]*len(C)
    for q in range(it):
        for i in range(len(C)):
            m=k==i
            if m.sum()<NP[C[i][0]]+2:
                if B[i] is None:return None
                continue
            A=X[i][m];Y=y[m];w0=w[m];ww=w0*np.minimum(1,.3/np.maximum(np.abs(A@B[i]-Y),1e-3))*(np.abs(A@B[i]-Y)<(3 if q<3 else 1.4))+w0*1e-3 if B[i] is not None else w0
            G=(A*ww[:,None]).T@A;G+=np.eye(len(G))*1e-3*ww.sum();rhs=(A*ww[:,None]).T@Y+1e-3*ww.sum()*np.median(Y)
            B[i]=np.linalg.solve(G,rhs)
        f,k=hodnota(C,B,a,b)
        if len(C)==1 and q>=4:break
    if not all(ok(c,h) for c,h in zip(C,B)):return None
    return B,float((w*np.minimum(np.abs(f-y),CAP)**2).sum())/SIG**2
CENA={'F':0,'U':.01,'Z':.01,'V':.01,'s':.01,'p':.01,'S':.03,'P':.03}
def cena(C,N):
    return sum((CENA[c[0]]+(.015 if abs(c[5]-.5)>.06 else 0)+(.015 if c[6] else 0))*N+4 for c in C)+(len(C)-1)*(.09*N+20)
def jedny(x0,x1,z0,z1,hrub=False):
    for t in'FUZV':yield (t,x0,x1,z0,z1,.5,0)
    for t in'sp':
        for r in ((.5,) if hrub else (.5,.4,.6,.33,.67)):yield (t,x0,x1,z0,z1,r,0)
        if not hrub:
            for p in(.35,.55):yield (t,x0,x1,z0,z1,.5,p)
    for t in'SP':
        for r in ((.4,.5,.6) if hrub else (.3,.36,.43,.5,.57,.64,.7)):yield (t,x0,x1,z0,z1,r,0)
def fit(n,stav=None):
    d,P,R,u,v,y,w,g=F.data(n);l,h=R['l'],R['h'];N=max(w.sum(),1);best=(1e18,None,None)
    def zk(C):
        nonlocal best
        c0=cena(C,N)
        if c0>=best[0]:return
        q=dopln(C,u,v,y,w)
        if q and q[1]+c0<best[0]:best=(q[1]+c0,C,q[0])
    if stav:
        C=stav(l,h);V=[[]]
        for c in C:
            V=[a+[z] for a in V for z in ([(c[0],*c[1:5],r,c[6]) for r in (.3,.36,.43,.5,.57,.64,.7)] if c[0] in'SPsp' and c[5] is None else [c])]
        for a in V[:400]:zk(a)
        if best[1] is None:
            for a in V:
                q=dopln(a,u,v,y,w)
    else:
        rel=P-R['A'];U=rel@R['t'];Vv=-(rel@R['N']);obd=len(P)==4
        S=len(u)/4
        pol=lambda x0,x1,z0,z1:F.uvnitr(np.c_[U,Vv],*np.meshgrid(x0+(np.arange(12)+.5)/12*(x1-x0),z0+(np.arange(12)+.5)/12*(z1-z0))).mean()
        if obd or pol(0,l,0,h)>.93:
            for c in jedny(0,l,0,h):zk([c])
            if S>38:
                gx=[f for f in np.arange(.2,.81,.1) if f*l>2.4 and (1-f)*l>2.4];gz=[f for f in np.arange(.2,.81,.1) if f*h>2.4 and (1-f)*h>2.4]
                # přístavek vedle
                def nej(x0,x1,z0,z1):
                    m=(u>=x0)&(u<=x1)&(v>=z0)&(v<=z1);b=(1e18,None)
                    if m.sum()<8:return b
                    for c in jedny(x0,x1,z0,z1,True):
                        q=dopln([c],u[m],v[m],y[m],w[m])
                        if q and q[1]+cena([c],N)<b[0]:b=(q[1]+cena([c],N),c)
                    return b
                for f in gx:
                    A,B=nej(0,f*l,0,h),nej(f*l,l,0,h)
                    if A[1] and B[1]:zk([A[1],B[1]])
                for f in gz:
                    A,B=nej(0,l,0,f*h),nej(0,l,f*h,h)
                    if A[1] and B[1]:zk([A[1],B[1]])
                # příčné křídlo
                for b0 in((('p',0,l,0,h,.5,0),('P',0,l,0,h,.5,0),('V',0,l,0,h,.5,0),('p',0,l,0,h,.4,0),('p',0,l,0,h,.6,0))):
                    for i,f0 in enumerate([0]+gx):
                        for f1 in gx+[1]:
                            if (f1-f0)*l<2.8 or f1-f0>.75:continue
                            for z in((0,.5),(.5,1),(0,1)):zk([b0,('s',f0*l,f1*l,z[0]*h,z[1]*h,.5,0)])
                for b0 in((('s',0,l,0,h,.5,0),('S',0,l,0,h,.5,0),('V',0,l,0,h,.5,0),('s',0,l,0,h,.4,0),('s',0,l,0,h,.6,0))):
                    for f0 in [0]+gz:
                        for f1 in gz+[1]:
                            if (f1-f0)*h<2.8 or f1-f0>.75:continue
                            for z in((0,.5),(.5,1),(0,1)):zk([b0,('p',z[0]*l,z[1]*l,f0*h,f1*h,.5,0)])
        else:
            def hr_(a,m):
                o=[0.]
                for q in sorted(a):
                    if q-o[-1]>.8 and m-q>.8:o.append(q)
                return o+[m]
            cu,cv=hr_(U,l),hr_(Vv,h);memo={}
            def R_(i0,i1,j0,j1):
                k=(i0,i1,j0,j1)
                if k in memo:return memo[k]
                x0,x1,z0,z1=cu[i0],cu[i1],cv[j0],cv[j1];p=pol(x0,x1,z0,z1);b=(1e18,None)
                if p<.15:b=(0,[])
                elif p>.9 or (i1-i0==1 and j1-j0==1 and p>.5):
                    m=(u>=x0)&(u<=x1)&(v>=z0)&(v<=z1);z=(1e18,None)
                    for c in jedny(x0,x1,z0,z1):
                        if m.sum()<5:break
                        q=dopln([c],u[m],v[m],y[m],w[m]);q=q and q[1]+cena([c],N)+.05*N+10
                        if q and q<z[0]:z=(q,[c])
                    b=z
                for i in range(i0+1,i1):
                    A,B=R_(i0,i,j0,j1),R_(i,i1,j0,j1)
                    if A[1] is not None and B[1] is not None and A[0]+B[0]<b[0]:b=(A[0]+B[0],A[1]+B[1])
                for j in range(j0+1,j1):
                    A,B=R_(i0,i1,j0,j),R_(i0,i1,j,j1)
                    if A[1] is not None and B[1] is not None and A[0]+B[0]<b[0]:b=(A[0]+B[0],A[1]+B[1])
                memo[k]=b;return b
            b=R_(0,len(cu)-1,0,len(cv)-1)
            if b[1]:
                q=dopln(b[1],u,v,y,w)
                if q:best=(b[0],b[1],q[0])
    if best[1] is None:return n,None
    f,_=hodnota(best[1],best[2],u,v);m=w>.5
    return n,dict(cena=float(best[0]),l=l,h=h,C=[[c[0]]+[float(q) for q in c[1:]] for c in best[1]],B=[[float(q) for q in b] for b in best[2]],rms=float(np.sqrt(np.mean(np.minimum(np.abs(f-y)[m],6)**2))) if m.any() else 9,med=float(np.median(np.abs(f-y)[m])) if m.any() else 9,cist=float((g<=22).mean()),S=len(u)/4)
def seznam():
    J=[]
    for n,(d,t) in enumerate(zip(F.R['domy'],F.R['T'])):
        if not t:continue
        P=np.array(d[4]).reshape(-1,2)
        if P[:,0].min()<-620 or P[:,0].max()>619 or abs(np.dot(P[:,0],np.roll(P[:,1],-1))-np.dot(P[:,1],np.roll(P[:,0],-1)))/2>650:continue
        J.append(n)
    return J
import rucne
def zdsl(n):
    if n not in rucne.STR:return None
    return [lambda l,h,v=v:[(c[0],c[1]*l,c[2]*l,c[3]*h,c[4]*h,None if c[0] in'SPsp' else .5,c[5]) for c in v] for v in rucne.STR[n]]
def souměr(n,o):
    # půdorys bývá proti střeše o kus posunutý a sedlo pak vychází křivé: zkusit souměrný tvar s posunem
    if not o:return o
    C=[tuple(c) for c in o['C']]
    if not any(c[0] in'SP' or (c[0] in'sp' and abs(c[5]-.5)>.02) for c in C):return o
    d,P,R,u,v,y,w,g=F.data(n);l,h=o['l'],o['h']
    D=[(c[0].lower() if c[0] in'SP' else c[0],*c[1:5],.5 if c[0] in'SPsp' and abs(c[5]-.5)<.22 else c[5],c[6]) for c in C]
    Dr=[(C[i][0] if abs(C[i][5]-.5)>=.22 else D[i][0],*D[i][1:]) for i in range(len(C))]
    def zkus(C,dx,dz):
        a,b=u+dx,v+dz;m=(a>.1)&(a<l-.1)&(b>.1)&(b<h-.1)
        if m.sum()<.55*len(u):return None
        q=dopln(C,a[m],b[m],y[m],w[m]);return q and (q[1]/w[m].sum(),q[0],a[m],b[m],y[m],w[m])
    z=zkus(C,0,0);z0=z[0] if z else 9;b=None
    K=[(i*.3,j*.3) for i in range(-5,6) for j in range(-5,6) if i*i+j*j<30]
    for dx,dz in K:
        q=zkus(Dr,dx,dz)
        if q and (b is None or q[0]+.12*np.hypot(dx,dz)<b[0]):b=(q[0]+.12*np.hypot(dx,dz),q,dx,dz)
    if not b or b[0]>z0*1.35+.35:return o
    q=b[1];f,_=hodnota(Dr,q[1],q[2],q[3]);m=q[5]>.5;e=np.abs(f-q[4])[m]
    return dict(o,C=[list(c) for c in Dr],B=[[float(t) for t in x] for x in q[1]],rms=float(np.sqrt(np.mean(np.minimum(e,6)**2))),med=float(np.median(e)),posun=[b[2],b[3]])
def bezp(n):
    a,o=bezp_(n)
    try:return a,souměr(n,o)
    except Exception as e:print(n,'souměr',repr(e));return a,o
def bezp_(n):
    try:
        V=zdsl(n)
        if not V:return fit(n)
        b=(1e18,None)
        for st in V:
            q=fit(n,st)[1]
            if q and q['cena']<b[0]:b=(q['cena'],q)
        if b[1] is None:print('ruční nejde',n);return fit(n)
        return n,b[1]
    except Exception as e:print(n,repr(e));return n,None
if __name__=='__main__':
    J=seznam()
    if len(sys.argv)>1:J=[int(a) for a in sys.argv[1].split(',')]
    with Pool(4) as p:O=dict(p.imap_unordered(bezp,J,chunksize=2))
    if len(sys.argv)>1:
        for n in J:print(n,O[n])
    else:
        json.dump(O,open('fit2.json','w'));a=np.array([(o['rms'],o['med'],len(o['C'])) for o in O.values() if o and o['S']>40])
        print(len(O),'bez',[k for k,o in O.items() if not o],'rms',np.percentile(a[:,0],[10,25,50,75,90]).round(2),'med',np.percentile(a[:,1],[25,50,75,90]).round(2),np.bincount(a[:,2].astype(int)))
