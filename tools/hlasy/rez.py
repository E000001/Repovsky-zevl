# Nastříhá nahrávky (src/<dávka>.mp3, časy slov src/<dávka>.json, plán plan.json) na věty do vety.pkl; složku zadej prvním parametrem.
# Potřebuje numpy, ffmpeg a espeak-ng. Věty nastříhá: podle časů slov, jinak podle zarovnání na syntetizátor (DTW)
import json,re,os,subprocess,sys
import numpy as np
S=sys.argv[1].rstrip('/')+'/'
SR=24000;H=240
plan=json.load(open(S+'plan.json'))
def nacti(cmd):return np.frombuffer(subprocess.run(cmd,capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
dek=lambda f:nacti(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'])
def ener(x):
    n=len(x)//H;return 10*np.log10((x[:n*H].reshape(n,H)**2).mean(1)+1e-9)
MEL=None
def mfcc(x):
    global MEL
    N=600;n=(len(x)-N)//H
    F=np.stack([x[i*H:i*H+N] for i in range(n)])*np.hanning(N);P=abs(np.fft.rfft(F,1024))**2
    if MEL is None:
        m=lambda f:2595*np.log10(1+f/700);e=700*(10**(np.linspace(m(100),m(8000),28)/2595)-1);b=np.floor(e*1025/SR).astype(int);MEL=np.zeros((26,513))
        for i in range(26):
            a,c,d=b[i:i+3];c=max(c,a+1);d=max(d,c+1);MEL[i,a:c]=(np.arange(a,c)-a)/(c-a);MEL[i,c:d]=(d-np.arange(c,d))/(d-c)
    L=np.log(P@MEL.T+1e-6);k=np.arange(13)[:,None];D=np.cos(np.pi*k*(np.arange(26)+.5)/26)
    C=L@D.T;C=(C-C.mean(0))/(C.std(0)+1e-6);d=np.gradient(C,axis=0)*2;return np.hstack([C[:,:13],d])
def dtw(A,B):
    n,m=len(A),len(B);c=np.sqrt(np.maximum((A**2).sum(1)[:,None]+(B**2).sum(1)[None]-2*A@B.T,0))
    D=np.full((n+1,m+1),np.inf);D[0,0]=0
    for s in range(2,n+m+1):
        i=np.arange(max(1,s-m),min(n,s-1)+1);j=s-i
        D[i,j]=c[i-1,j-1]+np.minimum(np.minimum(D[i-1,j-1],D[i-1,j]+.3),D[i,j-1]+.3)
    i,j=n,m;M=np.zeros(m,int)
    while i>0 and j>0:
        M[j-1]=i-1;q=np.argmin([D[i-1,j-1],D[i-1,j]+.3,D[i,j-1]+.3])
        if q==0:i-=1;j-=1
        elif q==1:i-=1
        else:j-=1
    return M
def hrDTW(x,radky,hlas):
    s=[np.zeros(int(.1*SR))];st=[]
    for r in radky:
        w=nacti(['bash','-c','espeak-ng -v "$1" -s 165 --stdout "$2" | ffmpeg -v error -i - -ar 24000 -ac 1 -f s16le -','x',hlas,r])
        e=ener(w);o=np.where(e>-45)[0];w=w[o[0]*H:(o[-1]+1)*H]
        st.append(sum(map(len,s)));s+=[w,np.zeros(int(.16*SR))]
    y=np.concatenate(s).astype(np.float32);M=dtw(mfcc(x),mfcc(y+1e-4*np.random.RandomState(0).randn(len(y))));e=ener(x)
    B=[0]
    for q in st[1:]:
        t=M[min(len(M)-1,max(0,(q-int(.08*SR))//H))]     # střed mezery
        a,b=max(0,t-30),min(len(e),t+30);k=np.convolve(e,np.ones(9)/9,'same')[a:b]+abs(np.arange(a,b)-t)*.35
        B.append((a+int(np.argmin(k)))*H/SR)
    return B+[len(x)/SR]
def hrSlova(x,W):
    B=[];poc=[]
    for i,w in enumerate(W):
        if w['text'].startswith('['):poc.append(i)
    e=ener(x);k=np.convolve(e,np.ones(5)/5,'same')
    for n,i in enumerate(poc):
        if n==0:B.append(0);continue
        # nejtišší místo kolem hranice
        a=max(0,int((W[i-1]['end']-.12)*100));b=max(a+2,int((W[i]['start']+.06)*100)+1);b=min(b,len(k));B.append((a+int(np.argmin(k[a:b])))/100)
    return B+[len(x)/SR]
cti=lambda t:re.sub(r'\bRk','erk',t).replace('Preymesser','Prajmesr').strip('„“')
def orez(x):
    e=ener(x);p=max(e.max()-38,-55);o=np.where(e>p)[0];a=max(0,o[0]-4);b=min(len(e),o[-1]+9);return x[a*H:b*H],a*H/SR
if __name__=='__main__':
    V={}
    for k,d in plan.items():
        if not os.path.exists(S+f'src/{k}.mp3'):print('CHYBÍ',k);continue
        x=dek(S+f'src/{k}.mp3');W=json.load(open(S+f'src/{k}.json'))
        L=[cti(t) for t in d['t']];hl='cs+f2' if k[0]=='f' else 'cs'
        B=hrSlova(x,W) if W else hrDTW(x,L,hl)
        if W and 'zk' in sys.argv:
            C=hrDTW(x,L,hl);dd=[round(a-b,2) for a,b in zip(B,C)];print(k,'odchylka DTW od slov: max',max(map(abs,dd)),'nad .15 s:',sum(abs(q)>.15 for q in dd),'z',len(dd))
        assert len(B)==len(L)+1,(k,len(B),len(L))
        R=[]
        for i,t in enumerate(d['t']):
            c,o=orez(x[int(B[i]*SR):int(B[i+1]*SR)]);R.append((t,c))
        V[k]=R
        r=[len(c)/SR/len(t) for t,c in R];md=np.median(r)
        print(k,'slova' if W else 'DTW','medián s/znak %.3f'%md,'podezřelé:',[(t[:24],round(len(c)/SR,2)) for (t,c),q in zip(R,r) if q>md*1.9 or q<md*.55])
    import pickle;pickle.dump(V,open(S+'vety.pkl','wb'))
