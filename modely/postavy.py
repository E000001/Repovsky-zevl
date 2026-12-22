# Postavy z dat MakeHuman (CC0): tělo podle věku a pohlaví, oblečení, vlasy, boty -> zmenšená síť + jedna textura na typ.
# python postavy.py <zdroj MakeHuman> <data 1.1.1 s oblečením> <výstup> <node složka s meshoptimizer> [typ,typ]
import sys,json,re,os,subprocess
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
SRC,DEB,OUT,NOD=sys.argv[1:5];os.makedirs(OUT,exist_ok=True)
TYP={0:dict(p='male',v=.0,sat='male_casualsuit06',boty='shoes02',vlas='short02',kuze='young_lightskinned_male_diffuse',tri=(5200,3200)),
 1:dict(p='female',v=0,sat='female_elegantsuit01',boty='shoes03',vlas='long01',kuze='young_lightskinned_female_diffuse',tri=(5200,3200)),
 2:dict(p='male',v=.55,sat='male_casualsuit05',boty='shoes04',vlas='short04',kuze='middleage_lightskinned_male_diffuse',cepice=1,tri=(5200,3200)),
 3:dict(p='female',v=.35,sat='female_casualsuit01',boty='shoes06',vlas='ponytail01',kuze='middleage_lightskinned_female_diffuse',batoh=1,tri=(5200,3200)),
 4:dict(p='male',v=.1,sat='male_casualsuit01',boty='shoes05',vlas='short02',kuze='young_lightskinned_male_diffuse2',tri=(9500,4500)),
 5:dict(p='male',v=1,sat='male_casualsuit03',boty='shoes01',vlas='short04',kuze='old_lightskinned_male_diffuse',tri=(5200,3200)),
 10:dict(p='male',v=-1,sat='male_casualsuit04',boty='shoes05',vlas='short02',kuze='young_lightskinned_male_diffuse',tri=(4200,2600)),
 11:dict(p='female',v=-1,sat='female_casualsuit01',boty='shoes06',vlas='ponytail01',kuze='young_lightskinned_female_diffuse',tri=(4200,2600))}
if len(sys.argv)>5:TYP={k:v for k,v in TYP.items() if str(k) in sys.argv[5].split(',')}
V0=[];UV0=[];F0=[];FU=[];FG=[];g=''
for l in open(SRC+'/3dobjs/base.obj'):
    a=l.split()
    if not a:continue
    if a[0]=='v':V0.append([float(q) for q in a[1:4]])
    elif a[0]=='vt':UV0.append([float(q) for q in a[1:3]])
    elif a[0]=='g':g=a[1]
    elif a[0]=='f':
        q=[s.split('/') for s in a[1:]];q=q if len(q)==4 else q+[q[2]]
        F0.append([int(s[0])-1 for s in q]);FU.append([int(s[1])-1 for s in q]);FG.append(g)
V0=np.array(V0);UV0=np.array(UV0);F0=np.array(F0);FU=np.array(FU);FG=np.array(FG)
W=json.load(open(SRC+'/rigs/default_weights.mhw'))['weights'];S=json.load(open(SRC+'/rigs/default.mhskel'))
R={}
def kam(b):
    s=1 if b.endswith('.L') else 2
    if re.match('upperleg',b):return('leg',s)
    if re.match('lowerleg',b):return('shin',s)
    if re.match('foot|toe',b):return('foot',s)
    if re.match('upperarm',b):return('arm',s)
    if re.match('lowerarm',b):return('fore',s)
    if re.match('wrist|metacarpal|finger',b):return('hand',s)
    if re.match('head|jaw|eye|levator|oculi|orbic|oris|risor|tongue|special|temporalis',b):return('head',0)
    if re.match('neck',b):return('neck',0)
    return('trup',0)
for b,v in W.items():
    a=R.setdefault(kam(b),np.zeros(len(V0)))
    v=np.array(v);np.add.at(a,v[:,0].astype(int),v[:,1])
sm=sum(R.values());sm[sm==0]=1
for k in R:R[k]=R[k]/sm
def terc(n):
    d=np.zeros_like(V0);p=SRC+'/targets/macrodetails/'+n+'.target'
    for l in open(p):
        a=l.split()
        if len(a)==4 and a[0][0]!='#':d[int(a[0])]=[float(q) for q in a[1:]]
    return d
def telo(p,v):
    w={'child':1-0} if v<0 else {'young':1-v,'old':v} if v<.99 else {'old':1.}
    D=0
    for vek,k in w.items():
        if k<=0:continue
        D=D+k*(terc(f'caucasian-{p}-{vek}')+terc(f'universal-{p}-{vek}-averagemuscle-averageweight'))
    return V0+D
def mhclo(cesta):
    r=[];z={};c=0;sm_=set();
    for l in open(cesta):
        a=l.split('#')[0].split()
        if not a:continue
        if a[0]=='verts':c=1;continue
        if a[0]=='delete_verts':c=2;continue
        if a[0] in('x_scale','y_scale','z_scale'):z[a[0][0]]=(int(a[1]),int(a[2]),float(a[3]));continue
        if c==1 and re.match(r'^-?\d',a[0]):r.append([float(q) for q in a] if len(a)==9 else [float(a[0])]*3+[1,0,0,0,0,0]);continue
        if c==2 and a[0].isdigit():
            i=0
            while i<len(a):
                if i+1<len(a) and a[i+1]=='-':sm_.update(range(int(a[i]),int(a[i+2])+1));i+=3
                else:sm_.add(int(a[i]));i+=1
            continue
        if c==1 and len(a)==1 and not a[0].isdigit():c=0
    return np.array(r),z,sm_
def oblek(B,druh,n):
    d=f'{DEB}/{druh}/{n}/';f=[q for q in os.listdir(d) if q.endswith('.mhclo')][0];r,z,sm_=mhclo(d+f);m=np.load(d+f.replace('.mhclo','.npz'))
    sc=np.array([abs(B[z[k][0],i]-B[z[k][1],i])/z[k][2] if k in z else 1. for i,k in enumerate('xyz')])
    ix=r[:,:3].astype(int);v=(B[ix]*r[:,3:6,None]).sum(1)+r[:,6:9]*sc
    vah={k:(a[ix]*r[:,3:6]).sum(1) for k,a in R.items()}
    nf=len(m['fvert']);assert len(v)==len(m['coord']),(n,len(v),len(m['coord']))
    tex=[q for q in os.listdir(d) if 'diffuse' in q and q.endswith('png')][0]
    return dict(v=v,f=m['fvert'].astype(int),fu=m['fuvs'].astype(int),uv=m['texco'],w=vah,tex=d+tex,sm=sm_)
def obr(p):return Image.open(p).convert('RGBA')
def komp(f,n):
    q=np.arange(n)
    def naj(i):
        while q[i]!=i:q[i]=q[q[i]];i=q[i]
        return i
    for a in f:
        r=naj(a[0])
        for b in a[1:]:q[naj(b)]=r
    return np.array([naj(i) for i in range(n)])
AT=(2048,1024)
def postav(typ,c):
    B=telo(c['p'],c['v']);dite=c['v']<0
    sat=oblek(B,'clothes',c['sat']);bo=oblek(B,'clothes',c['boty']);vl=oblek(B,'hair',c['vlas'])
    try:ob=oblek(B,'eyebrows',c.get('oboci','eyebrow001'))
    except Exception as e:ob=None
    at=Image.new('RGBA',AT,(128,128,128,255));C=[]   # části: v,uv(px),f,fu,w,mt
    jm=lambda n:np.array([B[i] for i in S['joints'][n]]).mean(0)
    def vloz(o,rect,mt,maska=None,uprav=None,okraj=8):
        F,U=o['f'],o['fu']
        if maska is not None:F,U=F[maska],U[maska]
        im=o['tex'] if isinstance(o['tex'],Image.Image) else obr(o['tex']);uv=o['uv'].copy();uv[:,1]=1-uv[:,1];uz=np.unique(U);lo=np.clip(uv[uz].min(0)-.004,0,1);hi=np.clip(uv[uz].max(0)+.004,0,1)
        if uprav:im=uprav(im,F,U,uv)
        W_,H_=im.size;k=im.crop((int(lo[0]*W_),int(lo[1]*H_),int(hi[0]*W_),int(hi[1]*H_)))
        x,y,w,h=rect;k=k.resize((w,h),Image.LANCZOS)
        at.paste(k,(x,y));p=(uv-lo)/(hi-lo)*[w-1,h-1]+[x+.5,y+.5];C.append(dict(v=o['v'],uv=p,f=F,fu=U,w=o['w'],mt=np.broadcast_to(mt,len(p)).astype(float)))
    # --- oblečení: horní díl a kalhoty přebarvitelné
    # díly poznáme podle švů ve střihu (ostrovy textury) a podle spojených částí sítě
    boky=jm('upperleg01.L____head')[1];ku=komp(sat['fu'],len(sat['uv']));kv=komp(sat['f'],len(sat['v']));u2v=np.zeros(len(sat['uv']),int);u2v[sat['fu'].ravel()]=sat['f'].ravel();yy=sat['v'][u2v,1];mt=np.zeros(len(ku));sukne=np.zeros(len(sat['v']))
    for i in np.unique(ku):
        q=ku==i;kv_=kv==kv[u2v[q][0]];spoj=sat['v'][kv_,1];hr=boky+(2.6 if not dite else 1.6)
        mt[q]=2 if (yy[q].max()<hr and yy[q].mean()<boky-.2) or (spoj.max()<hr and spoj.min()<boky-2.2) else 1
        if c['sat']=='male_casualsuit05' and mt[q][0]==1 and kv_.sum()<700 and spoj.min()<boky+1.5:mt[q]=7
        if spoj.max()<hr and -4<spoj.min()<boky-1 and c['p']=='female' and 'elegant' in c['sat']:sukne[kv_]=1
    sat['su']=sukne;lem=-99
    if sukne.any():q=sukne>0;w=np.clip((sat['v'][q,1]-(boky-.2))/.8,0,1)*.07-np.clip((boky-1-sat['v'][q,1])/1.5,0,1)*.09;st=sat['v'][q].mean(0);sat['v'][q]-=(sat['v'][q]-st)*np.c_[w,0*w,w];lem=sat['v'][q,1].min()-.05
    def seda(im,F,U,uv):
        a=np.asarray(im.convert('RGB')).astype(float);H_,W_=a.shape[:2]
        if '_casualsuit0' in c['sat'] and c['sat'][-1] in '1246' and c['sat']!='male_casualsuit01':   # potisk na tričku pryč
            z=a[int(H_*.02):int(H_*.42)];b=np.array([52,95,160.]) if c['sat'][-1]!='6' else np.array([228,228,228.]);cizi=(np.abs(z/z.sum(2)[:,:,None]-b/b.sum()).sum(2)>.16)
            if c['sat'][-1]!='6':
                cizi=np.asarray(Image.fromarray((cizi*255).astype('uint8')).filter(ImageFilter.MaxFilter(13)))>0
                k=np.asarray(Image.fromarray(np.where(cizi[:,:,None],b,z).astype('uint8')).filter(ImageFilter.GaussianBlur(22))).astype(float);z[cizi]=k[cizi]
            else:z[cizi|(z.min(2)<200)]=b
        ao=c_ao(c['sat'],(W_,H_));L=a@[.3,.59,.11];out=np.full_like(a,158.);vse=np.zeros((H_,W_),bool)
        for m in(1,2,7):
            q=Image.new('L',(W_,H_));d=ImageDraw.Draw(q)
            for f,u in zip(F,U):
                if mt[u[0]]==m:d.polygon([tuple(uv[j]*[W_,H_]) for j in u],fill=255)
            q=np.asarray(q.filter(ImageFilter.MaxFilter(9)))>0
            if not q.any():continue
            vse|=q;s=L[q];st=np.median(s);k=np.clip(.62+(L-st)/max(28,s.std()*2.6)*.2,.30,1)*np.maximum(ao,.45);out[q]=(k[q]*255)[:,None]
        return Image.fromarray(np.dstack([np.clip(out,0,255),np.full((H_,W_),255)]).astype('uint8'),'RGBA')
    vloz(sat,(0,0,1024,1024),mt,uprav=seda);C[-1]['su']=sukne
    # --- tělo: hlava a krk, ruce (a holé paže u trička)
    Bp=B.copy()
    for n,sg in(('L',1),('R',-1)):
        kn=[jm(f'finger{i}-1.{n}____head') for i in range(2,6)];osa=kn[3]-kn[0];osa/=np.linalg.norm(osa);palec=jm(f'finger1-3.{n}____tail')
        for i in range(2,6):
            Q=[jm(f'finger{i}-{k}.{n}____head') for k in(1,2,3)]+[jm(f'finger{i}-3.{n}____tail')]
            def ro(p,o,t):
                p=p-o;t=np.asarray(t).reshape(-1,1);return p*np.cos(t)+np.cross(osa,p)*np.sin(t)+osa*(p@osa)[:,None]*(1-np.cos(t))+o
            zn=min((1,-1),key=lambda z:np.linalg.norm(ro(Q[3][None],Q[0],.6*z)[0]-palec))
            for k in(3,2,1):
                w=np.zeros(len(B))
                for m in range(k,4):
                    v=np.array(W[f'finger{i}-{m}.{n}']);np.add.at(w,v[:,0].astype(int),v[:,1])
                Bp=ro(Bp,Q[k-1],np.clip(w,0,1)*zn*(.30+.06*i))
    # lebka pod vlasy o kousek menší, ať neprosvítá
    from scipy.spatial import cKDTree
    hv=np.unique(F0[(FG=='body')&(R['head',0][F0].mean(1)>.5)]);oy=B[np.unique(F0[FG=='helper-l-eye'])].mean(0)[1];st=np.array([0,oy+.3,B[hv,2].mean()-.1])
    dd=cKDTree(np.r_[vl['v'],vl['v'][vl['f']].mean(1)]).query(B[hv])[0];kk=np.clip((.42-dd)/.2,0,1)*np.clip((B[hv,1]-oy-.35)/.35,0,1)*np.clip((st[2]+.75-B[hv,2])/.4,.25,1);sm_=B[hv]-st;Bp[hv]=Bp[hv]-sm_/np.linalg.norm(sm_,axis=1)[:,None]*kk[:,None]*.17
    zak=set(sat['sm'])|set(bo['sm']);bf=FG=='body';dl=np.array([all(i in zak for i in f) for f in F0])
    T=dict(v=Bp,f=F0,fu=FU,uv=UV0,w=R,tex=DEB+'/skins/textures/'+c['kuze']+'.png')
    if not os.path.exists(T['tex']):T['tex']=[os.path.join(r,q) for r,_,s in os.walk(DEB+'/skins') for q in s if q==c['kuze']+'.png'][0]
    hl=(R['head',0]+R['neck',0])[F0].mean(1)>.35;x0=UV0[FU][:,:,0].mean(1);hlu=hl&(x0>.6)
    # vnitřek úst a jazyk pryč: ostatní ostrovy hlavy se nepoužijí
    vloz(T,(1024,0,512,768),3,bf&~dl&hlu)
    ost=bf&~dl&~hlu&~(hl&(UV0[FU][:,:,0].mean(1)<.12))&~((R['head',0][F0].mean(1)>.5)&(UV0[FU][:,:,1].mean(1)<.45))
    if lem>-99:ost&=~((B[F0][:,:,1].min(1)>lem)&(B[F0][:,:,1].max(1)<boky+1.5)&(np.abs(B[F0][:,:,0]).max(1)<2.2))
    if ost.any():
        rucni=UV0[FU][:,:,1].mean(1)<.2
        for m,q in((ost&rucni,(1024,768,512,256)),(ost&~rucni,(1536,768,256,256))):
            if m.any():vloz(T,q,3,m)
    # --- vlasy
    if c.get('cepice'):
        cel=jm('head____tail')[1] if 'head____tail' in S['joints'] else 0
    V=vl;m=None
    oci=B[np.unique(F0[FG=='helper-l-eye'])].mean(0)
    if c.get('cepice'):m=V['v'][V['f']][:,:,1].max(1)<oci[1]+.42
    def sv(im,F,U,uv):
        a=np.asarray(im).astype(float);L=a[:,:,:3]@[.3,.59,.11];q=a[:,:,3]>120;st=np.median(L[q]);k=np.clip(.55+(L-st)/max(20,L[q].std()*2.4)*.22,.1,1)*255
        k=np.where(a[:,:,3]>8,k,.45*255);return Image.fromarray(np.dstack([k,k,k,a[:,:,3]]).astype('uint8'),'RGBA')
    if m is None or m.any():vloz(V,(1536,0,512,512),4,m,sv)
    vloz(bo,(1536,512,256,256),5,None if 'elegant' in c['sat'] and c['p']=='female' else bo['v'][bo['f']][:,:,1].max(1)<jm('foot.L____head')[1]+.35)
    # --- oči: pomocné koule z těla
    oc=obr(DEB+'/eyes/materials/'+c.get('oci','brown_eye')+'.png').crop((0,512,512,1024)) if 0 else None
    pl=Image.new('RGBA',(128,128),(214,208,200,255));d=ImageDraw.Draw(pl);b={'m':(74,104,130),'h':(92,64,40)}['m' if typ%2 else 'h'];d.ellipse((36,36,92,92),fill=tuple(int(q*.45) for q in b));d.ellipse((40,40,88,88),fill=b);d.ellipse((53,53,75,75),fill=(12,10,10));d.ellipse((68,46,78,56),fill=(235,238,240));at.paste(pl.filter(ImageFilter.GaussianBlur(1)),(1792,512))
    for s in 'lr':
        q=FG=='helper-'+s+'-eye';ix=np.unique(F0[q]);ce=B[ix].mean(0);ra=(B[ix].max(0)-B[ix].min(0))[1]/2;p=np.full((len(B),2),0.);p[:]=(B[:,:2]-ce[:2])/ra*[1,-1]*64*.98+[1856,576]
        C.append(dict(v=B,uv=p,f=F0[q],fu=F0[q],w=R,mt=np.zeros(len(B)),))
    if ob:vloz(ob,(1792,640,256,64),4,uprav=sv)
    ImageDraw.Draw(at).rectangle((1792,704,2047,1023),fill=(200,200,200,255));bila=(1920,860)
    # --- čepice a batoh
    if c.get('cepice'):
        h=B[np.unique(F0[bf&hlu])];zem=oci[1]+.40;s=h[h[:,1]>zem-.05];cx=0;cz=(s[:,2].max()+s[:,2].min())/2;rx=(s[:,0].max()-s[:,0].min())/2+.12;rz=(s[:,2].max()-s[:,2].min())/2+.12;top=h[:,1].max()+.07-zem
        v=[];f=[];n=24
        for j,(k,y) in enumerate([(.86,-.06),(1.0,-.1),(1.015,.05),(.99,.35),(.9,.64),(.7,.86),(.38,.97),(.02,1.)]):
            for i in range(n):a=i/n*6.2832;v.append([cx+rx*k*np.sin(a),zem+top*y+(.10*np.cos(a) if y<.3 else 0)*(-1 if 0 else -.3),cz+rz*k*np.cos(a)])
        for j in range(7):
            for i in range(n):f.append([j*n+i,j*n+(i+1)%n,j*n+n+(i+1)%n,j*n+n+i])
        o=len(v);K=9
        for r in range(4):
            for i in range(K):
                a=(i/(K-1)-.5)*2.1;t=r/3;v.append([cx+rx*np.sin(a)*(1+.02*t),zem-.06-.20*t*t-.12*t*abs(a),cz+rz*np.cos(a)*(1+0*t)+1.15*t*(np.cos(a*1.3)*.8+.1)])
        for r in range(3):
            for i in range(K-1):q=[o+r*K+i,o+r*K+i+1,o+r*K+K+i+1,o+r*K+K+i];f.append(q)
        v=np.array(v);C.append(dict(v=v,uv=np.tile(bila,(len(v),1)).astype(float),f=np.array(f),fu=np.array(f),w={('head',0):np.ones(len(v))},mt=np.full(len(v),1.)))
    if c.get('batoh'):
        a=jm('spine01____head') if 'spine01____head' in S['joints'] else None;sp=B[(R['trup',0]>.8)];zz=np.array([0,np.percentile(sp[:,1],70),np.percentile(sp[:,2],4)])
        G=8;v=[];f=[]
        for u in range(G+1):
            for w in range(2*G):
                th=u/G*np.pi;ph=w/G*np.pi;q=np.array([np.sin(th)*np.sin(ph),np.cos(th),np.sin(th)*np.cos(ph)]);q=np.sign(q)*np.abs(q)**.45;v.append(zz+q*[1.35,2.1,.62]+[0,0,-.5])
        for u in range(G):
            for w in range(2*G):f.append([u*2*G+w,(u+1)*2*G+w,(u+1)*2*G+(w+1)%(2*G),u*2*G+(w+1)%(2*G)])
        v=np.array(v);C.append(dict(v=v,uv=np.tile(bila,(len(v),1)).astype(float),f=np.array(f),fu=np.array(f),w={('trup',0):np.ones(len(v))},mt=np.full(len(v),6.)))
    # --- nohy k sobě: otočení v kyčli, chodidlo zůstane rovně
    for s,n in((1,'L'),(2,'R')):
        r=jm(f'upperleg01.{n}____head');z=jm(f'foot.{n}____head');sg=1 if s==1 else -1;a=np.arctan2(abs(z[0]),r[1]-z[1])-np.arctan2(abs(r[0]),r[1]-z[1])*.92;a=max(0,a)
        for q in C:
            w=np.clip(sum(np.broadcast_to(q['w'].get((k,s),0),len(q['v'])) for k in('leg','shin','foot')),0,1);wf=np.broadcast_to(q['w'].get(('foot',s),0),len(q['v']))
            def ot(p,o,t):
                p=p-o;c_,s_=np.cos(t),np.sin(t);return np.c_[c_*p[:,0]-s_*p[:,1],s_*p[:,0]+c_*p[:,1],p[:,2]]+o
            q['v']=ot(ot(q['v'],z,wf*a*sg),r,-w*a*sg)
    # --- ruce k tělu: otočení paže v rameni
    J={}
    for s,n in((1,'L'),(2,'R')):
        r=jm(f'upperarm01.{n}____head');l=jm(f'lowerarm01.{n}____head');z=jm(f'wrist.{n}____head') if f'wrist.{n}____head' in S['joints'] else jm(f'lowerarm02.{n}____tail')
        d=z-r;x=abs(d[0]);a=np.arctan2(x,-d[1])-(.085 if not dite else .11);J[s]=(r,a);loket=l;
        if s==1:
            def oto(p,w,r=r,a=a,sg=1):
                t=-w*a*sg;q=p-r;c_,s_=np.cos(t),np.sin(t);return np.c_[c_*q[:,0]-s_*q[:,1],s_*q[:,0]+c_*q[:,1],q[:,2]]+r
        fw=np.arctan2(d[2],np.hypot(d[0],d[1]))
        for q in C:
            w=sum(q['w'].get((k,s),0) for k in('arm','fore','hand'))
            if np.isscalar(w):continue
            w=np.clip(w,0,1);sg=1 if s==1 else -1;t=-w*a*sg;p=q['v']-r;c_,s_=np.cos(t),np.sin(t);q['v']=np.c_[c_*p[:,0]-s_*p[:,1],s_*p[:,0]+c_*p[:,1],p[:,2]]+r
        if s==1:
            def bod(p):
                p=p-r;t=-a;return np.array([np.cos(t)*p[0]-np.sin(t)*p[1],np.sin(t)*p[0]+np.cos(t)*p[1],p[2]])+r
            KL=[bod(l),r]
    y0=min(q['v'][:,1].min() for q in C[:1]+C);y1=B[:13380,1].max();vyska=1.78 if c['p']=='male' or dite else 1.68;k=vyska/(y1-y0)
    P=lambda p:[float((p[2])*k),float((p[1]-y0)*k)]
    stred=jm('upperleg01.L____head')[2]
    P=lambda p:[float((p[2]-stred)*k),float((p[1]-y0)*k)]
    kl=[*P(jm('foot.L____head')),*P(jm('lowerleg01.L____head')),*P(jm('upperleg01.L____head')),*P(KL[0]),*P(KL[1]),*P(jm('neck01____head') if 'neck01____head' in S['joints'] else jm('head____head'))]
    # --- jedna síť s jedinečnými (vrchol, uv)
    VV=[];II=[];o=0
    for q in C:
        g=lambda n:sum((q['w'].get((n,s),0) for s in(0,1,2)));N=len(q['v']);z=lambda a:np.broadcast_to(a,N).astype(float)
        noha=z(g('leg'))+z(g('shin'))+z(g('foot'));hol=z(g('shin'))+z(g('foot'));ch=z(g('foot'));hlv=z(g('head'))+.5*z(g('neck'));paz=z(g('arm'))+z(g('fore'))+z(g('hand'));pre=z(g('fore'))+z(g('hand'));
        A=np.c_[(q['v'][:,2]-stred)*k,(q['v'][:,1]-y0)*k,-q['v'][:,0]*k,noha,hol,ch,hlv,paz,pre,q.get('su',np.zeros(N))]
        kl_=q['f'].astype(np.int64)*10**6+q['fu'];u,iv=np.unique(kl_,return_inverse=True);iv=iv.reshape(-1,4);a=u//10**6;b=u%10**6
        # hladké normály podle polohy
        f=q['f'];n=np.zeros((N,3));p=A[:,:3];e=np.cross(p[f[:,2]]-p[f[:,0]],p[f[:,3]]-p[f[:,1]]);[np.add.at(n,f[:,i],e) for i in range(4)];n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
        VV.append(np.c_[A[a],q['uv'][b]/AT,n[a],q['mt'][b]]);t=np.r_[iv[:,[0,1,2]],iv[:,[0,2,3]]];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];II.append(t+o);o+=len(u)
    VV=np.concatenate(VV).astype('<f4');II=np.concatenate(II).astype('<u4')
    b=f'{OUT}/t{typ}';VV.tofile(b+'.v');II.tofile(b+'.i');json.dump(dict(kl=kl,tri=c['tri'],n=len(VV)),open(b+'.json','w'));at.save(b+'.webp',quality=86,alpha_quality=80,method=5);at.convert('RGB').save(b+'_n.jpg')
    print(typ,'vrcholů',len(VV),'troj',len(II),'klouby',[round(q,2) for q in kl],os.path.getsize(b+'.webp')//1024,'kB')
_ao={}
def c_ao(n,s):
    p=f'{DEB}/clothes/{n}/{n}_ao.png';o=np.ones((s[1],s[0]))
    if os.path.exists(p):o=.35+.65*np.asarray(Image.open(p).convert('L').resize(s))/255.
    p=p.replace('_ao','_normal')
    if os.path.exists(p):
        q=np.asarray(Image.open(p).convert('RGB').resize(s).filter(ImageFilter.GaussianBlur(9 if n[-2:] in('02','04','06') or n=='female_casualsuit01' else 0)))/127.5-1;o=o*np.clip(1+.55*(q[:,:,1])+.25*q[:,:,0]-.6*(1-np.clip(q[:,:,2],0,1)),.35,1.35)
    return o
for t,c in TYP.items():postav(t,c)
subprocess.run(['node',os.path.join(NOD,'zmensi.mjs'),OUT,','.join(map(str,TYP))],check=True)
