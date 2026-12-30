import os
os.environ["OPENBLAS_NUM_THREADS"]="1"
import numpy as np,json,sys
from scipy import ndimage as nd
from multiprocessing import Pool
W,H=1240,1520
R=json.load(open('hra0.json'));D=json.load(open(os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))+'/'+'web/data.json'))
dmp=np.load('dmp.npy').astype(float);dmr=np.load('dmr.npy').astype(float)
# posun povrchu proti terénu podle silnic v okolí
Q=[]
for l in D['ulice']:
    for x,z in zip(l[::2],l[1::2]):
        i,j=int((x+620)*2),int((z+760)*2)
        if 0<=i<2480 and 0<=j<3040:
            v=dmp[j,i]-dmr[j//2,i//2]
            if -.3<v<1.5: Q.append((x,z,v))
Q=np.array(Q)
def posun(x,z):
    w=np.exp(-((Q[:,0]-x)**2+(Q[:,1]-z)**2)/2/120**2)+1e-6
    o=np.argsort(Q[:,2]);c=np.cumsum(w[o]);return Q[o,2][np.searchsorted(c,c[-1]/2)]
# zeleň z ortofota v půlmetru
import os
if not os.path.exists('zel.npy'):
    o=np.load('orto.npy');k=np.zeros((3040,2480),'f4');br=np.zeros((3040,2480,3),'f4')
    for c in range(3): br[...,c]=o[...,c].reshape(3040,4,2480,4).mean((1,3))
    np.save('zel.npy',(2*br[...,1]-br[...,0]-br[...,2]));np.save('barvy.npy',br.astype('u1'))
zel=np.load('zel.npy')
CAP,SIG,LAM=0.9,0.35,18
def ls(B,y,w0):
    w=w0.copy();b=None
    for _ in range(5):
        A=(B*w[:,None]).T@B+1e-6*np.eye(B.shape[1]);b=np.linalg.solve(A,(B*w[:,None]).T@y)
        r=np.abs(B@b-y);w=w0/np.maximum(r/.25,1)*(r<3 if _<2 else r<1.5)+w0*1e-4
    return b,float((w0*np.minimum(r,CAP)**2).sum())/SIG**2
def modely(u,v,x0,x1,z0,z1,y,w,plny=True):
    """nejlepší část pro obdélník; vrací (cena, zápis)"""
    a=(u-x0)/(x1-x0);c=(v-z0)/(z1-z0);one=np.ones_like(a);best=(1e18,None);L,HH=x1-x0,z1-z0
    def zk(B,mk,pen):
        nonlocal best
        b,e=ls(B,y,w);m=mk(b)
        if m is None: return
        e+=pen
        if e<best[0]: best=(e,m)
    zk(one[:,None],lambda b:('F',b[0]) if b[0]>1.7 else None,0)
    MIN=1.6
    for t,q,L_ in (('S',a,L),('P',c,HH)):
        def pult(b,t=t,L_=L_): return (t+'U',b[0],b[1]) if min(b)>MIN and abs(b[0]-b[1])/L_<1.2 and abs(b[0]-b[1])>.3 else None
        zk(np.c_[1-q,q],pult,6)
        for r in np.arange(.25,.76,.05) if L_>2.4 else []:
            T=np.where(q<r,q/r,(1-q)/(1-r))
            # souměrné okapy a pak různé
            def sym(b,t=t,r=r,L_=L_): return (t,round(r,2),b[0],b[0],b[1],0) if b[0]>MIN and b[1]-b[0]>.35 and (b[1]-b[0])/(min(r,1-r)*L_)<2.2 else None
            zk(np.c_[1-T,T],sym,6+(4 if abs(r-.5)>.01 else 0))
            def ruz(b,t=t,r=r,L_=L_): return (t,round(r,2),b[0],b[2],b[1],0) if min(b[0],b[2])>MIN and b[1]-max(b[0],b[2])>.25 and (b[1]-b[0])/(r*L_)<2.2 and (b[1]-b[2])/((1-r)*L_)<2.2 else None
            zk(np.c_[np.where(q<r,1-q/r,0),T,np.where(q>=r,1-(1-q)/(1-r),0)],ruz,12+(4 if abs(r-.5)>.01 else 0))
    m=min(L,HH)/2
    if m>1.5:
        d=np.minimum(np.minimum(u-x0,x1-u),np.minimum(v-z0,z1-v));T=np.clip(d/m,0,1)
        zk(np.c_[1-T,T],lambda b:('V',b[0],b[1]) if b[0]>MIN and b[1]-b[0]>.35 and (b[1]-b[0])/m<2 else None,6)
    # polovalba
    if best[1] and best[1][0] in 'SP' and len(best[1])==6:
        t,r,l,q_,hr,_=best[1]
        for p in (.2,.35,.5,.65,.8):
            for _ in (0,):
                f=vyska((t,r,l,q_,hr,p),u,v,x0,x1,z0,z1);e0=None
                # dorovnání výšek posunem
                hb=hr
                for dh in (0,.3,.6):
                    f=vyska((t,r,l,q_,hr+dh,p),u,v,x0,x1,z0,z1);e=float((w*np.minimum(np.abs(f-y),CAP)**2).sum())/SIG**2+16+(4 if abs(r-.5)>.01 else 0)
                    if e<best[0]: best=(e,(t,r,l,q_,hr+dh,p))
    return best
def vyska(m,u,v,x0,x1,z0,z1):
    a=(u-x0)/(x1-x0);c=(v-z0)/(z1-z0);t=m[0]
    if t=='F': return np.full_like(u,m[1])
    if t in('SU','PU'):
        q=a if t=='SU' else c;return m[1]*(1-q)+m[2]*q
    if t=='V':
        k=min(x1-x0,z1-z0)/2;d=np.minimum(np.minimum(u-x0,x1-u),np.minimum(v-z0,z1-v));T=np.clip(d/k,0,1);return m[1]+(m[2]-m[1])*T
    t,r,l,q_,hr,p=m;q=a if t=='S' else c
    f=np.where(q<r,l+(hr-l)*q/r,q_+(hr-q_)*(1-q)/(1-r))
    if p:
        hc=hr-p*(hr-max(l,q_));K=(z1-z0) if t=='S' else (x1-x0);d=min((hr-hc)*.85,K*.45)
        e=np.minimum(v-z0,z1-v) if t=='S' else np.minimum(u-x0,x1-u);f=np.minimum(f,hc+(hr-hc)*np.maximum(e,0)/d)
    return f
def ram(P,i):
    i%=len(P);a=P[i];q=P[(i+1)%len(P)];L=np.hypot(*(q-a));A=np.dot(P[:,0],np.roll(P[:,1],-1))-np.dot(P[:,1],np.roll(P[:,0],-1));s=1 if A>0 else -1
    N=np.array([(q[1]-a[1])/L*s,-(q[0]-a[0])/L*s]);t=np.array([N[1],-N[0]]);X=P@t;Z=P@N
    return dict(A=t*X.min()+N*Z.max(),t=t,N=N,l=np.ptp(X),h=np.ptp(Z))
def uvnitr(P,X,Z):
    k=np.zeros(X.shape,bool);n=len(P)
    for i in range(n):
        a,b=P[i],P[i-1];c=(a[1]>Z)!=(b[1]>Z)
        with np.errstate(all='ignore'): k^=c&(X<(b[0]-a[0])*(Z-a[1])/(b[1]-a[1])+a[0])
    return k
import rucne
def orez(P,F,o):
    q=np.array([F['A']+F['t']*a*F['l']-F['N']*b*F['h'] for a,b in ((o[0],o[2]),(o[1],o[2]),(o[1],o[3]),(o[0],o[3]))]);out=[]
    for p in P:
        a=(p-F['A'])@F['t']/F['l'];b=-((p-F['A'])@F['N'])/F['h'];u=o[0]+(o[1]-o[0])*round(a);v=o[2]+(o[3]-o[2])*round(b);out.append(F['A']+F['t']*u*F['l']-F['N']*v*F['h'])
    return np.array(out)
def data(n):
    d=R['domy'][n];P=np.array(d[4]).reshape(-1,2);F=ram(P,R['T'][n]['fr'])
    if n in rucne.VYREZ:
        a,b=rucne.VYREZ[n];P=np.array([F['A']+F['t']*x*F['l']-F['N']*z*F['h'] for x,z in ((0,0),(1,0),(1,b),(a,b),(a,1),(0,1))]);F=ram(P,0)
    if n in rucne.OREZ:P=orez(P,F,rucne.OREZ[n]);F=ram(P,R['T'][n]['fr'])
    x0,z0=np.floor(P.min(0)*2)/2;x1,z1=np.ceil(P.max(0)*2)/2
    X,Z=np.meshgrid(np.arange(x0+.25,x1,.5),np.arange(z0+.25,z1,.5));m=uvnitr(P,X,Z);X,Z=X[m],Z[m]
    i=((X+620)*2).astype(int);j=((Z+760)*2).astype(int);y=dmp[j,i]-d[1]-posun(X.mean(),Z.mean());g=zel[j,i]
    u=(X-F['A'][0])*F['t'][0]+(Z-F['A'][1])*F['t'][1];v=-((X-F['A'][0])*F['N'][0]+(Z-F['A'][1])*F['N'][1])
    # vzdálenost od obrysu
    e=np.full(len(u),9.);
    for k in range(len(P)):
        a,b=P[k],P[(k+1)%len(P)];ab=b-a;t=np.clip(((X-a[0])*ab[0]+(Z-a[1])*ab[1])/(ab@ab),0,1);e=np.minimum(e,np.hypot(X-a[0]-t*ab[0],Z-a[1]-t*ab[1]))
    w=np.where(e<.5,.08,np.where(e<.9,.4,1))*np.where(g>22,.05,1)
    return d,P,F,u,v,y,w,g
def fit(n):
    d,P,F,u,v,y,w,g=data(n);l,h=F['l'],F['h']
    # řezy z rohů půdorysu
    rel=P-F['A'];U=rel@F['t'];V=-(rel@F['N'])
    def hr_(a,m):
        s=sorted(a);o=[0.]
        for q in s:
            if q-o[-1]>.7 and m-q>.7:o.append(q)
        return o[1:]
    cu,cv=hr_(U,l),hr_(V,h)
    memo={};N0=len(u)
    pol=lambda x0,x1,z0,z1:uvnitr(np.c_[U,V],*np.meshgrid(x0+(np.arange(12)+.5)/12*(x1-x0),z0+(np.arange(12)+.5)/12*(z1-z0))).mean()
    def R_(x0,x1,z0,z1,hl):
        k=(round(x0,2),round(x1,2),round(z0,2),round(z1,2),hl)
        if k in memo:return memo[k]
        s=(u>=x0)&(u<=x1)&(v>=z0)&(v<=z1);p=pol(x0,x1,z0,z1)
        if p<.12: memo[k]=(0,[]);return memo[k]
        be=(1e18,None)
        if p>.93 and s.sum()>=6:
            c,m=modely(u[s],v[s],x0,x1,z0,z1,y[s],w[s])
            if m: be=(c+LAM+.035*N0,[(x0,x1,z0,z1,m)])
        if hl>0 and (be[0]>LAM+.035*N0+s.sum()*.12):
            ax=[c for c in cu if x0+.7<c<x1-.7];az=[c for c in cv if z0+.7<c<z1-.7]
            if p>.93:
                mi=2.4
                ax=ax+[x0+f*(x1-x0) for f in np.arange(.1,.95,.1 if x1-x0<14 else .05) if f*(x1-x0)>=mi and (1-f)*(x1-x0)>=mi]
                az=az+[z0+f*(z1-z0) for f in np.arange(.1,.95,.1 if z1-z0<14 else .05) if f*(z1-z0)>=mi and (1-f)*(z1-z0)>=mi]
            for c in ax:
                A=R_(x0,c,z0,z1,hl-1)
                if A[0]>=be[0]:continue
                B=R_(c,x1,z0,z1,hl-1)
                if A[0]+B[0]<be[0]:be=(A[0]+B[0],A[1]+B[1])
            for c in az:
                A=R_(x0,x1,z0,c,hl-1)
                if A[0]>=be[0]:continue
                B=R_(x0,x1,c,z1,hl-1)
                if A[0]+B[0]<be[0]:be=(A[0]+B[0],A[1]+B[1])
        memo[k]=be;return be
    hl=2 if len(P)==4 else 3 if len(P)<9 else 4
    c,L=R_(0,l,0,h,hl)
    if L is None: return n,None
    f=np.full(len(u),np.nan)
    for x0,x1,z0,z1,m in L:
        s=(u>=x0-1e-6)&(u<=x1+1e-6)&(v>=z0-1e-6)&(v<=z1+1e-6);f[s]=vyska(m,u[s],v[s],x0,x1,z0,z1)
    k=(w>.5)&np.isfinite(f);rm=float(np.sqrt(np.mean(np.minimum(np.abs(f-y)[k],6)**2))) if k.any() else 9.
    return n,dict(l=l,h=h,L=[(x0/l,x1/l,z0/h,z1/h,[q if isinstance(q,str) else float(q) for q in m]) for x0,x1,z0,z1,m in L],rms=rm,med=float(np.median(np.abs(f-y)[k])) if k.any() else 9.,cist=float((g<=22).mean()),S=len(u)/4,c=c/N0)
if __name__=='__main__':
    J=[]
    for n,(d,t) in enumerate(zip(R['domy'],R['T'])):
        if not t: continue
        P=np.array(d[4]).reshape(-1,2)
        if P[:,0].min()<-620 or P[:,0].max()>619 or len(P)<4: continue
        if abs(np.dot(P[:,0],np.roll(P[:,1],-1))-np.dot(P[:,1],np.roll(P[:,0],-1)))/2>650: continue
        J.append(n)
    if len(sys.argv)>1: J=[int(a) for a in sys.argv[1].split(',')]
    os.environ['OMP_NUM_THREADS']='1'
    with Pool(4) as p: O=dict(p.imap_unordered(fit,sorted(J,key=lambda n:-len(R['domy'][n][4])),chunksize=1))
    if len(sys.argv)>1:
        for n in J: print(n,O[n])
    else:
        json.dump(O,open('fit.json','w'));a=np.array([(o['rms'],o['med'],len(o['L']),o['cist']) for o in O.values() if o and o['S']>40])
        print(len(O),sum(o is None for o in O.values()),'rms',np.percentile(a[:,0],[10,25,50,75,90]).round(2),'med',np.percentile(a[:,1],[25,50,75,90]).round(2),'částí',np.bincount(a[:,2].astype(int)),'zeleň',(a[:,3]<.7).sum())
