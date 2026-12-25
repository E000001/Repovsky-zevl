# Postavy z dat MakeHuman (CC0): tělo podle věku a pohlaví, oblečení, vlasy, boty -> zmenšená síť + jedna textura na typ.
# python postavy.py <data 1.3.2> <data 1.1.1> <výstup> <složka s node_modules/meshoptimizer> [typ,typ]
# <data 1.3.2> = makehuman/data z balíčku makehuman 1.3.2 na PyPI (jen targets.npz, tvary těl)
# <data 1.1.1> = usr/share/makehuman/data z makehuman-data_1.1.1-1_all.deb (archive.ubuntu.com, pool/universe/m/makehuman)
# DETAIL=1 python postavy.py … dá d<typ>.json a d<typ>.webp (a d<typ>n.webp se záhyby) pro editor postavy
import sys,json,re,os,subprocess
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageFont
PISMO=[os.path.join(r,q) for r,_,s in os.walk('/usr/share/fonts') for q in s if q in('DejaVuSans-Bold.ttf','LiberationSans-Bold.ttf')][0]
SRC,DEB,OUT,NOD=sys.argv[1:5];os.makedirs(OUT,exist_ok=True)
TYP={0:dict(p='male',v=.0,sat='male_casualsuit06',boty='shoes02',vlas='short02',kuze='young_lightskinned_male_diffuse',tri=(5200,3200)),
 1:dict(p='female',v=0,sat='female_elegantsuit01',boty='shoes03',vlas='long01',cil={'head/head-oval':.5,'nose/nose-hump-decr':.5,'chin/chin-width-decr':.4},kuze='young_lightskinned_female_diffuse',tri=(5200,3200)),
 2:dict(p='male',v=.55,sat='male_casualsuit05',boty='shoes04',vlas='short04',kuze='middleage_lightskinned_male_diffuse',cepice=1,vaha=.25,cil={'nose/nose-scale-vert-incr':.3,'chin/chin-prominent-incr':.3},tri=(5200,3200)),
 3:dict(p='female',v=.35,sat='female_casualsuit01',boty='shoes06',vlas='ponytail01',kuze='middleage_lightskinned_female_diffuse',batoh=1,cil={'head/head-oval':.6,'nose/nose-scale-horiz-decr':.3},tri=(5200,3200)),
 4:dict(p='male',v=.1,sat='male_casualsuit01',boty='shoes05',zahyby=1,vlas='short01',kuze='young_lightskinned_male_diffuse2',cil={'head/head-rectangular':.3,'chin/chin-jaw-drop-decr':.3},tri=(9500,4500)),
 5:dict(p='male',v=1,sat='male_casualsuit03',boty='shoes01',vlas='short04',vaha=.2,cil={'nose/nose-scale-depth-incr':.3,'head/head-rectangular':.4},kuze='old_lightskinned_male_diffuse',tri=(5200,3200)),
 10:dict(p='male',v=-1,sat='male_casualsuit04',boty='shoes05',vlas='short02',kuze='young_lightskinned_male_diffuse',tri=(4200,2600)),
 6:dict(p='male',v=.3,sat='male_worksuit01',boty='shoes04',vlas='short01',kuze='middleage_lightskinned_male_diffuse2',cepice=2,sval=.3,cil={'nose/nose-hump-incr':.4,'head/head-square':.4},tri=(5200,3200)),
 7:dict(p='female',v=.95,sat='female_elegantsuit01',boty='shoes03',vlas='afro01',kuze='old_lightskinned_female_diffuse',ton=(.94,.88,.83),vaha=.55,cil={'head/head-round':.5,'nose/nose-scale-horiz-incr':.3},tri=(5200,3200)),
 8:dict(p='male',v=.0,sat='male_casualsuit04',boty='shoes05',vlas='short01',kuze='young_lightskinned_male_diffuse3',dres='7',sval=.2,cil={'head/head-oval':.6,'nose/nose-scale-vert-decr':.3},tri=(5200,3200)),
 9:dict(p='male',v=.5,sat='male_casualsuit02',boty='shoes02',vlas='short02',kuze='middleage_lightskinned_male_diffuse2',vaha=.75,cil={'head/head-round':.6,'neck/neck-double-incr':.4,'nose/nose-volume-incr':.4},tri=(5200,3200)),
 11:dict(p='female',v=-1,sat='female_casualsuit01',boty='shoes06',vlas='ponytail01',kuze='young_lightskinned_female_diffuse',tri=(4200,2600))}
if len(sys.argv)>5:TYP={k:v for k,v in TYP.items() if str(k) in sys.argv[5].split(',')}
Z=np.load(DEB+'/3dobjs/base.npz');V0=Z['coord'].astype(float);UV0=Z['texco'].astype(float);F0=Z['fvert'].astype(int);FU=Z['fuvs'].astype(int)
jmg=Z['fgstr'].tobytes().decode();gi=[*Z['fgidx'],len(jmg)];FG=np.array([jmg[a:b] for a,b in zip(gi,gi[1:])])[Z['group']];CILE=np.load(SRC+'/targets.npz',allow_pickle=True)   # z 1.3.2, licence CC0 je zapsaná uvnitř souboru
W=json.load(open(DEB+'/rigs/default_weights.mhw'))['weights'];S=json.load(open(DEB+'/rigs/default.mhskel'))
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
    if re.match('clavicle|shoulder',b):return('clav',s)
    if re.match('neck',b):return('neck',0)
    return('trup',0)
for b,v in W.items():
    a=R.setdefault(kam(b),np.zeros(len(V0)))
    v=np.array(v)
    if v.size:np.add.at(a,v[:,0].astype(int),v[:,1])
sm=sum(R.values());sm[sm==0]=1
for k in R:R[k]=R[k]/sm
def terc(n):
    d=np.zeros_like(V0);p='targets/'+(n if '/' in n else 'macrodetails/'+n);d[CILE[p+'.index'].astype(int)]=CILE[p+'.vector']/1000.
    return d
def telo(p,v,sval=0,vaha=0,cil={}):
    """věk v (-1 dítě, 0 mladý, 1 starý), svaly a váha -1 až 1 od průměru, cil = jemné změny tvaru"""
    w={'child':1.} if v<0 else {'young':1-v,'old':v} if v<.99 else {'old':1.};D=0
    for vek,k in w.items():
        if k<=0:continue
        u=lambda s,h:terc(f'universal-{p}-{vek}-{s}muscle-{h}weight');z=u('average','average');D=D+k*(terc(f'caucasian-{p}-{vek}')+z)
        if sval:D=D+k*abs(sval)*(u('max' if sval>0 else 'min','average')-z)
        if vaha:D=D+k*abs(vaha)*(u('average','max' if vaha>0 else 'min')-z)
    # vlídnější výraz a užší ramena
    zakl={'mouth/mouth-angles-up':.45,'eyes/l-eye-height2-incr':.25,'eyes/r-eye-height2-incr':.25}
    if v>=0:zakl.update({'torso/torso-muscle-dorsi-decr':.5,'torso/torso-vshape-decr':.45,'neck/neck-scale-vert-incr':.25})
    for n,k in {**zakl,**cil}.items():D=D+k*terc(n)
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
    tex=sorted((q for q in os.listdir(d) if q.endswith('png')),key=lambda q:'diffuse' not in q)[0]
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
# DETAIL=1: jemná hlava a dvojnásobná textura pro editor postavy (d<typ>.*), jiné rozložení listu; do hry jde běžná verze
DET=bool(os.environ.get('DETAIL'));AT=(2048,2048) if DET else (2048,1024)
KAM={(1024,0,512,768):(1024,0,1024,1536),(1536,0,512,512):(0,1024,1024,768),(1024,768,512,256):(0,1792,512,256),(1536,768,256,256):(512,1792,256,256),(1536,512,256,256):(768,1792,256,256),(1792,640,256,64):(1536,1536,512,128)} if DET else {}
def postav(typ,c):
    B=telo(c['p'],c['v'],c.get('sval',0),c.get('vaha',0),c.get('cil',{}));dite=c['v']<0
    sat=oblek(B,'clothes',c['sat']);bo=oblek(B,'clothes',c['boty']);vl=oblek(B,'hair',c['vlas'])
    # obočí má jen jemná verze, na postavě v obci by nebylo vidět
    ob=oblek(B,'eyebrows','eyebrow0'+{0:'01',2:'09',3:'10',4:'08',5:'12',6:'09',7:'11',8:'04',9:'12',10:'01'}.get(typ,'10')) if DET else None
    oblmt=None;bila=(1920,1900) if DET else (1920,860);at=Image.new('RGBA',AT,(128,128,128,255));C=[]   # části: v,uv(px),f,fu,w,mt
    jm=lambda n:np.array([B[i] for i in S['joints'][n]]).mean(0)
    def vloz(o,rect,mt,maska=None,uprav=None,okraj=8):
        F,U=o['f'],o['fu']
        if maska is not None:F,U=F[maska],U[maska]
        im=o['tex'] if isinstance(o['tex'],Image.Image) else obr(o['tex']);uv=o['uv'].copy();uv[:,1]=1-uv[:,1];uz=np.unique(U);lo=np.clip(uv[uz].min(0)-.004,0,1);hi=np.clip(uv[uz].max(0)+.004,0,1)
        if uprav:im=uprav(im,F,U,uv)
        W_,H_=im.size;k=im.crop((int(lo[0]*W_),int(lo[1]*H_),int(hi[0]*W_),int(hi[1]*H_)))
        x,y,w,h=KAM.get(rect,rect);k=k.resize((w,h),Image.LANCZOS)
        if (c.get('zahyby') or DET) and mt is oblmt and os.path.exists(o['tex'].replace('_diffuse','_normal')):nm=Image.open(o['tex'].replace('_diffuse','_normal')).convert('RGB').resize((W_,H_)).crop((int(lo[0]*W_),int(lo[1]*H_),int(hi[0]*W_),int(hi[1]*H_))).resize((w,h),Image.LANCZOS);nm=np.asarray(nm).copy();nm[:,:,1]=255-nm[:,:,1];q=Image.new('RGB',AT,(128,128,255));q.paste(Image.fromarray(nm),(x,y));q.resize((1024,1024) if DET else (1024,512),Image.LANCZOS).save(f'{OUT}/{"d" if DET else "t"}{typ}n.webp',quality=88,method=5)
        at.paste(k,(x,y));p=(uv-lo)/(hi-lo)*[w-1,h-1]+[x+.5,y+.5];C.append(dict(v=o['v'],uv=p,f=F,fu=U,w=o['w'],mt=np.broadcast_to(mt,len(p)).astype(float)))
    # --- oblečení: horní díl a kalhoty přebarvitelné
    # díly poznáme podle švů ve střihu (ostrovy textury) a podle spojených částí sítě
    boky=jm('upperleg01.L____head')[1];ku=komp(sat['fu'],len(sat['uv']));kv=komp(sat['f'],len(sat['v']));u2v=np.zeros(len(sat['uv']),int);u2v[sat['fu'].ravel()]=sat['f'].ravel();yy=sat['v'][u2v,1];mt=np.zeros(len(ku));sukne=np.zeros(len(sat['v']))
    for i in np.unique(ku):
        q=ku==i;kv_=kv==kv[u2v[q][0]];spoj=sat['v'][kv_,1];hr=boky+(2.6 if not dite else 1.6)
        mt[q]=2 if (yy[q].max()<hr and yy[q].mean()<boky-.2) or (spoj.max()<hr and spoj.min()<boky-2.2) else 1
        if c['sat']=='male_casualsuit05' and mt[q][0]==1 and kv_.sum()<700 and spoj.min()<boky+1.5:mt[q]=7
        if 'worksuit' in c['sat']:   # montérky poznáme podle barvy, triko je bílé
            a=np.asarray(obr(sat['tex']).convert('RGB').resize((512,512)));b=np.clip(sat['uv'][q]*512,0,511).astype(int);b=a[511-b[:,1],b[:,0]].astype(float).mean(0);mt[q]=2 if b[2]>b[0]*1.18 else 1
        if spoj.max()<hr and -4<spoj.min()<boky-1 and c['p']=='female' and 'elegant' in c['sat']:sukne[kv_]=1
    sat['su']=sukne;lem=-99
    if c.get('dres'):
        ky=jm('lowerleg01.L____head')[1];cu=ky+.30*(boky-ky);m2=np.zeros(len(sat['v']),bool);m2[u2v[mt==2]]=1;fm=m2[sat['f']].all(1);fy_=sat['v'][sat['f']][:,:,1];nech=~(fm&(fy_.max(1)<=cu));sat['f'],sat['fu']=sat['f'][nech],sat['fu'][nech]
        for sg in(1,-1):   # nohavice volnější, dole rovně ustřižená
            q=m2&(sat['v'][:,0]*sg>0)&(sat['v'][:,1]<boky);k=np.clip((boky-sat['v'][q,1])/(boky-cu),0,1);st=sat['v'][q&(sat['v'][:,1]<boky-1)].mean(0) if (q&(sat['v'][:,1]<boky-1)).any() else sat['v'][q].mean(0);dv=sat['v'][q]-st;sat['v'][q]+=dv*np.c_[.20*k,0*k,.20*k]
        q=m2&(sat['v'][:,1]<cu);sat['v'][q,1]=cu
        sat['sm']={i for i in sat['sm'] if B[i,1]>cu+.45 or R['hand',1][i]+R['hand',2][i]>.1}
    if sukne.any():q=sukne>0;w=np.clip((sat['v'][q,1]-(boky-.2))/.8,0,1)*.07-np.clip((boky-1-sat['v'][q,1])/1.5,0,1)*-.05;st=sat['v'][q].mean(0);sat['v'][q]-=(sat['v'][q]-st)*np.c_[w,0*w,w];lem=sat['v'][q,1].min()-.05
    def seda(im,F,U,uv):
        a=np.asarray(im.convert('RGB')).astype(float);H_,W_=a.shape[:2]
        if '_casualsuit0' in c['sat'] and c['sat'][-1] in '1246' and c['sat']!='male_casualsuit01':   # potisk na tričku pryč
            z=a[int(H_*.02):int(H_*.42)];b=np.array([52,95,160.]) if c['sat'][-1]!='6' else np.array([228,228,228.]);cizi=(np.abs(z/z.sum(2)[:,:,None]-b/b.sum()).sum(2)>.16)
            if c['sat'][-1]!='6':
                cizi=np.asarray(Image.fromarray((cizi*255).astype('uint8')).filter(ImageFilter.MaxFilter(13)))>0
                k=np.asarray(Image.fromarray(np.where(cizi[:,:,None],b,z).astype('uint8')).filter(ImageFilter.GaussianBlur(22))).astype(float);z[cizi]=k[cizi]
            else:z[cizi|(z.min(2)<200)]=b
        ao=c_ao(c['sat'],(W_,H_));L=a@[.3,.59,.11]
        if '_casualsuit0' in c['sat'] and c['sat'][-1] in '1246' and c['sat']!='male_casualsuit01':   # triko bez potisku: rovná látka s vlastními měkkými záhyby
            from scipy.ndimage import gaussian_filter as gf
            rg=np.random.default_rng(typ+5);ob_=np.zeros((H_,W_),bool);ob_[:int(H_*.42)]=1;ob_[:int(H_*.97),int(W_*.735):]=1;sm=lambda a,b:(lambda q:q/q.std())(gf(rg.standard_normal((H_,W_)),(a*H_,b*W_)));L=np.where(ob_,110+1.3*sm(.05,.05)+1.8*sm(.035,.010)+.7*sm(.0009,.0009),L)
            p_=f"{DEB}/clothes/{c['sat']}/{c['sat']}_ao.png";ao=np.where(ob_,.35+.65*np.asarray(Image.open(p_).convert('L').resize((W_,H_)))/255. if os.path.exists(p_) else 1.,ao)
        out=np.full_like(a,158.);vse=np.zeros((H_,W_),bool)
        for m in(1,2,7):
            q=Image.new('L',(W_,H_));d=ImageDraw.Draw(q)
            for f,u in zip(F,U):
                if mt[u[0]]==m:d.polygon([tuple(uv[j]*[W_,H_]) for j in u],fill=255)
            q=np.asarray(q.filter(ImageFilter.MaxFilter(9)))>0
            if not q.any():continue
            vse|=q;s=L[q];st=np.median(s);k=np.clip(.62+(L-st)/max(28,s.std()*2.6)*.2,.30,1)*np.maximum(ao,.45);out[q]=(k[q]*255)[:,None]
        if c.get('dres'):
            q=Image.fromarray(np.clip(out,0,255).astype('uint8'));d=ImageDraw.Draw(q);d.text((int(W_*.165),int(H_*.19)),c['dres'],font=ImageFont.truetype(PISMO,int(H_*.15)),fill=(252,252,252),anchor='mm');out=np.asarray(q).astype(float)
        return Image.fromarray(np.dstack([np.clip(out,0,255),np.full((H_,W_),255)]).astype('uint8'),'RGBA')
    oblmt=mt;vloz(sat,(0,0,1024,1024),mt,uprav=seda);C[-1]['su']=sukne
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
                Bp=ro(Bp,Q[k-1],np.clip(w,0,1)*zn*(.13+.035*i))
    # lebka pod vlasy o kousek menší, ať neprosvítá
    from scipy.spatial import cKDTree
    hv=np.unique(F0[(FG=='body')&(R['head',0][F0].mean(1)>.5)]);oy=B[np.unique(F0[FG=='helper-l-eye'])].mean(0)[1];st=np.array([0,oy+.3,B[hv,2].mean()-.1])
    dd=cKDTree(np.r_[vl['v'],vl['v'][vl['f']].mean(1)]).query(B[hv])[0];kk=np.clip((.42-dd)/.2,0,1)*np.clip((B[hv,1]-oy-.35)/.35,0,1)*np.clip((st[2]+.75-B[hv,2])/.4,.25,1);sm_=B[hv]-st;Bp[hv]=Bp[hv]-sm_/np.linalg.norm(sm_,axis=1)[:,None]*kk[:,None]*.17
    dvl=np.full(len(B),9.);dvl[hv]=dd
    zak=set(sat['sm'])|set(bo['sm']);bf=FG=='body';dl=np.array([all(i in zak for i in f) for f in F0])
    if lem>-99:
        for n,sg in(('L',1),('R',-1)):
            u_,k_=jm(f'upperleg01.{n}____head'),jm(f'lowerleg01.{n}____head');q=(R['leg',1 if sg>0 else 2]+R['shin',1 if sg>0 else 2]>.3)&(B[:,1]>lem-.8);t=((u_[1]-B[q,1])/(u_[1]-k_[1]))[:,None];os_=u_+(k_-u_)*t;kk=.16*np.clip((B[q,1]-lem+.8)/.8,0,1)[:,None];Bp[q]-=(Bp[q]-os_)*kk*[1,0,1]
    T=dict(v=Bp,f=F0,fu=FU,uv=UV0,w=R,tex=DEB+'/skins/textures/'+c['kuze']+'.png')
    if not os.path.exists(T['tex']):T['tex']=[os.path.join(r,q) for r,_,s in os.walk(DEB+'/skins') for q in s if q==c['kuze']+'.png'][0]
    hl=(R['head',0]+R['neck',0])[F0].mean(1)>.35;x0=UV0[FU][:,:,0].mean(1);hlu=hl&(x0>.6)
    # vnitřek úst a jazyk pryč: ostatní ostrovy hlavy se nepoužijí
    def ton(im,F,U,uv):   # barva pleti a stín pod vlasy, ať hranice účesu není ostrá
        W_,H_=im.size;q=Image.new('L',(W_,H_));d=ImageDraw.Draw(q);b=np.clip(1-dvl/.42,0,1)*np.clip((B[:,1]-oy+.9)/.5,0,1)
        for f,u in zip(F,U):
            t=b[f].mean()
            if t>.02:d.polygon([tuple(uv[j]*[W_,H_]) for j in u],fill=int(255*t))
        k=1-.62*np.asarray(q.filter(ImageFilter.GaussianBlur(W_/170))).astype(float)/255;a=np.asarray(im.convert('RGB'))*np.array(c.get('ton',(1,1,1)))*np.dstack([k**.8,k,k**1.1]);return Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGBA')
    vloz(T,(1024,0,512,768),3,bf&~dl&hlu,ton)
    ost=bf&~dl&~hlu&~(hl&(UV0[FU][:,:,0].mean(1)<.12))&~((R['head',0][F0].mean(1)>.5)&(UV0[FU][:,:,1].mean(1)<.45))
    if lem>-99:ost&=~((B[F0][:,:,1].min(1)>lem+1.6)&(B[F0][:,:,1].max(1)<boky+1.5)&(np.abs(B[F0][:,:,0]).max(1)<2.2))
    def podle_tvare(im,F,U,uv):   # paže a nohy ladí s barvou obličeje
        a=np.asarray(im.convert('RGB')).astype(float);H_,W_=a.shape[:2];b=lambda m:np.median(a[np.clip(((1-UV0[FU[m],1])*H_).ravel().astype(int),0,H_-1),np.clip((UV0[FU[m],0]*W_).ravel().astype(int),0,W_-1)],0);k=b(bf&hlu&~dl)*c.get('ton',(1,1,1))/b(ost);return Image.fromarray(np.clip(a*(1+(k-1)*.8),0,255).astype('uint8')).convert('RGBA')
    if ost.any():
        rucni=UV0[FU][:,:,1].mean(1)<.2
        for m,q in((ost&rucni,(1024,768,512,256)),(ost&~rucni,(1536,768,256,256))):
            if m.any():vloz(T,q,3,m,podle_tvare)
    if c.get('dres'):   # štulpny z těla, o kousek silnější
        an,ky=jm('foot.L____head')[1],jm('lowerleg01.L____head')[1];q=bf&(B[F0][:,:,1].max(1)<ky-.35)&(B[F0][:,:,1].min(1)>an-.1);e=np.cross(B[F0[:,2]]-B[F0[:,0]],B[F0[:,3]]-B[F0[:,1]]);nn_=np.zeros_like(B);[np.add.at(nn_,F0[:,i],e) for i in range(4)];nn_/=np.linalg.norm(nn_,axis=1)[:,None]+1e-9
        C.append(dict(v=B+nn_*.07,uv=np.tile(bila,(len(B),1)).astype(float),f=F0[q],fu=F0[q],w=R,mt=np.full(len(B),1.)))
    # --- vlasy
    if c.get('cepice'):
        cel=jm('head____tail')[1] if 'head____tail' in S['joints'] else 0
    V=vl;m=None
    oci=B[np.unique(F0[FG=='helper-l-eye'])].mean(0)
    if c.get('cepice'):m=V['v'][V['f']][:,:,1].max(1)<oci[1]+.42
    def sv(im,F,U,uv):
        a=np.asarray(im).astype(float);L=a[:,:,:3]@[.3,.59,.11];q=a[:,:,3]>120;st=np.median(L[q]);k=np.clip(.55+(L-st)/max(20,L[q].std()*2.4)*.30,.1,1)*255
        k=np.where(a[:,:,3]>8,k,.45*255);return Image.fromarray(np.dstack([k,k,k,a[:,:,3]]).astype('uint8'),'RGBA')
    if m is None or m.any():vloz(V,(1536,0,512,512),4,m,sv)
    vloz(bo,(1536,512,256,256),5,None if 'elegant' in c['sat'] and c['p']=='female' else bo['v'][bo['f']][:,:,1].max(1)<jm('foot.L____head')[1]+.35)
    # --- oči: pomocné koule z těla
    oc=obr(DEB+'/eyes/materials/'+c.get('oci','brown_eye')+'.png').crop((0,512,512,1024)) if 0 else None
    ZN=4 if DET else 1;OX,OY=(1024,1536) if DET else (1792,512)   # duhovka
    pl=Image.new('RGBA',(128*ZN,128*ZN),(214,208,200,255));d=ImageDraw.Draw(pl);b={'m':(74,104,130),'h':(92,64,40)}['m' if typ%2 else 'h'];el=lambda q,f:d.ellipse(tuple(v*ZN for v in q),fill=f)
    el((36,36,92,92),tuple(int(q*.45) for q in b));el((40,40,88,88),b)
    if DET:   # paprsky duhovky
        rg=np.random.default_rng(3)
        for a in rg.uniform(0,6.2832,260):
            r0,r1=rg.uniform(11,15),rg.uniform(17,23);t=rg.uniform(.75,1.45);d.line([((64+r*np.cos(a))*ZN,(64+r*np.sin(a))*ZN) for r in(r0,r1)],fill=tuple(int(min(255,q*t)) for q in b),width=2)
    el((53,53,75,75),(12,10,10));el((68,46,78,56),(235,238,240));at.paste(pl.filter(ImageFilter.GaussianBlur(1)),(OX,OY))
    for s in 'lr':
        q=FG=='helper-'+s+'-eye';ix=np.unique(F0[q]);ce=B[ix].mean(0);ra=(B[ix].max(0)-B[ix].min(0))[1]/2;p=np.full((len(B),2),0.);p[:]=(B[:,:2]-ce[:2])/ra*[1,-1]*64*ZN*.98+[OX+64*ZN,OY+64*ZN]
        C.append(dict(v=B,uv=p,f=F0[q],fu=F0[q],w=R,mt=np.zeros(len(B)),))
    if ob:vloz(ob,(1792,640,256,64),4,uprav=sv)
    ImageDraw.Draw(at).rectangle((1536,1700,2047,2047) if DET else (1792,704,2047,1023),fill=(200,200,200,255));pass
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
        v=np.array(v);C.append(dict(v=v,uv=np.tile(bila,(len(v),1)).astype(float),f=np.array(f),fu=np.array(f),w={('head',0):np.ones(len(v))},mt=np.full(len(v),float(c['cepice']))))
    if c.get('batoh'):
        a=jm('spine01____head') if 'spine01____head' in S['joints'] else None;sp=B[(R['trup',0]+R['clav',1]+R['clav',2]>.8)];zz=np.array([0,np.percentile(sp[:,1],70),np.percentile(sp[:,2],4)])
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
        o=jm(f'clavicle.{n}____head');sg=1 if s==1 else -1;t=-(.15 if not dite else .10)*sg
        for q in C:
            w=np.clip(sum(np.broadcast_to(q['w'].get((k,s),0),len(q['v'])) for k in('clav','arm','fore','hand')),0,1);p=q['v']-o;c_,s_=np.cos(t*w),np.sin(t*w);q['v']=np.c_[c_*p[:,0]-s_*p[:,1],s_*p[:,0]+c_*p[:,1],p[:,2]]+o
            q['v'][:,0]-=sg*w*(.10 if not dite else .05)
    def ot3(p,o,t):
        p=p-o;return np.array([np.cos(t)*p[0]-np.sin(t)*p[1],np.sin(t)*p[0]+np.cos(t)*p[1],p[2]])+o
    def klic(p,s):
        n='L' if s==1 else 'R';o=jm(f'clavicle.{n}____head');sg=1 if s==1 else -1;t=-(.15 if not dite else .10)*sg;p=p-o;return np.array([np.cos(t)*p[0]-np.sin(t)*p[1]-sg*(.10 if not dite else .05),np.sin(t)*p[0]+np.cos(t)*p[1],p[2]])+o
    for s,n in((1,'L'),(2,'R')):
        r=jm(f'upperarm01.{n}____head');l=jm(f'lowerarm01.{n}____head');z=jm(f'wrist.{n}____head') if f'wrist.{n}____head' in S['joints'] else jm(f'lowerarm02.{n}____tail')
        r,l,z=klic(r,s),klic(l,s),klic(z,s)
        d=z-r;x=abs(d[0]);a=np.arctan2(x,-d[1])-(.085 if not dite else .11);J[s]=(r,a);loket=l;
        if s==1:
            def oto(p,w,r=r,a=a,sg=1):
                t=-w*a*sg;q=p-r;c_,s_=np.cos(t),np.sin(t);return np.c_[c_*q[:,0]-s_*q[:,1],s_*q[:,0]+c_*q[:,1],q[:,2]]+r
        fw=np.arctan2(d[2],np.hypot(d[0],d[1]))
        for q in C:
            w=sum(q['w'].get((k,s),0) for k in('arm','fore','hand'))+.22*q['w'].get(('clav',s),0)
            if np.isscalar(w):continue
            w=np.clip(w,0,1);sg=1 if s==1 else -1;t=-w*a*sg;p=q['v']-r;c_,s_=np.cos(t),np.sin(t);q['v']=np.c_[c_*p[:,0]-s_*p[:,1],s_*p[:,0]+c_*p[:,1],p[:,2]]+r
        loket=ot3(l,r,-a*(1 if s==1 else -1));zap=ot3(z,r,-a*(1 if s==1 else -1));
        # paže svisle, loket jen lehce pokrčený: otočení v rovině předozadní
        ot_x=lambda p,o,t:(lambda q,t:np.c_[q[:,0],q[:,2]*np.sin(t)+q[:,1]*np.cos(t),q[:,2]*np.cos(t)-q[:,1]*np.sin(t)]+o)(p-o,np.broadcast_to(t,len(p)));uhel=lambda a_,b_:np.arctan2(b_[2]-a_[2],a_[1]-b_[1])
        t1=-.03-uhel(r,loket)
        for q in C:
            w=np.clip(sum(np.broadcast_to(q['w'].get((k,s),0),len(q['v'])) for k in('arm','fore','hand')),0,1);q['v']=ot_x(q['v'],r,w*t1)
        loket,zap=ot_x(loket[None],r,t1)[0],ot_x(zap[None],r,t1)[0];t2=.15-uhel(loket,zap)
        for q in C:
            w=np.clip(sum(np.broadcast_to(q['w'].get((k,s),0),len(q['v'])) for k in('fore','hand')),0,1);q['v']=ot_x(q['v'],loket,w*t2)
        zap=ot_x(zap[None],loket,t2)[0]
        osa_=zap-loket;Lp=np.linalg.norm(osa_);osa_/=Lp
        def krut(p,w,t):
            p=p-loket;t=(w*t)[:,None];return p*np.cos(t)+np.cross(osa_,p)*np.sin(t)+osa_*(p@osa_)[:,None]*(1-np.cos(t))+loket
        pal=ot_x(ot_x(ot3(klic(jm(f'finger1-3.{n}____tail'),s),r,-a*(1 if s==1 else -1))[None],r,t1),loket,t2);uh=max((-1,1),key=lambda q:krut(pal,np.ones(1),q*.9)[0,2])*(.38 if not dite else .3)
        for q in C:
            w=sum(np.broadcast_to(q['w'].get((k,s),0),len(q['v'])) for k in('fore','hand'))
            if not np.any(w):continue
            q['v']=krut(q['v'],np.clip(w,0,1)*np.clip(((q['v']-loket)@osa_)/Lp,0,1),uh)
        if s==1:
            KL=[loket,r]
    y0=min(q['v'][:,1].min() for q in C[:1]+C);y1=B[:13380,1].max();vyska=1.78 if c['p']=='male' or dite else 1.68;k=vyska/(y1-y0)
    P=lambda p:[float((p[2])*k),float((p[1]-y0)*k)]
    stred=jm('upperleg01.L____head')[2]
    P=lambda p:[float((p[2]-stred)*k),float((p[1]-y0)*k)]
    kl=[*P(jm('foot.L____head')),*P(jm('lowerleg01.L____head')),*P(jm('upperleg01.L____head')),*P(KL[0]),*P(KL[1]),*P(jm('neck01____head') if 'neck01____head' in S['joints'] else jm('head____head'))]
    # --- jedna síť s jedinečnými (vrchol, uv)
    VV=[];II=[];o=0
    for q in C:
        g=lambda n:sum((q['w'].get((n,s),0) for s in(0,1,2)));N=len(q['v']);z=lambda a:np.broadcast_to(a,N).astype(float)
        su_=np.asarray(q.get('su',np.zeros(N)));noha=np.where(su_>0,np.clip((boky+.4-q['v'][:,1])/1.9,0,1),z(g('leg'))+z(g('shin'))+z(g('foot')));hol=(z(g('shin'))+z(g('foot')))*(1-su_)*(np.clip((lem+.1-q['v'][:,1])/.9,0,1) if lem>-99 and q['mt'][0]==3 else 1);ch=z(g('foot'));hlv=z(g('head'))+.5*z(g('neck'));paz=z(g('arm'))+z(g('fore'))+z(g('hand'));pre=z(g('fore'))+z(g('hand'));
        A=np.c_[(q['v'][:,2]-stred)*k,(q['v'][:,1]-y0)*k,-q['v'][:,0]*k,noha,hol,ch,hlv,paz,pre,q.get('su',np.zeros(N))]
        kl_=q['f'].astype(np.int64)*10**6+q['fu'];u,iv=np.unique(kl_,return_inverse=True);iv=iv.reshape(-1,4);a=u//10**6;b=u%10**6
        # hladké normály podle polohy
        f=q['f'];n=np.zeros((N,3));p=A[:,:3];e=np.cross(p[f[:,2]]-p[f[:,0]],p[f[:,3]]-p[f[:,1]]);[np.add.at(n,f[:,i],e) for i in range(4)];n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
        VV.append(np.c_[A[a],q['uv'][b]/AT,n[a],q['mt'][b]]);t=np.r_[iv[:,[0,1,2]],iv[:,[0,2,3]]];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])];II.append(t+o);o+=len(u)
    VV=np.concatenate(VV).astype('<f4');II=np.concatenate(II).astype('<u4')
    b=f'{OUT}/{"d" if DET else "t"}{typ}';VV.tofile(b+'.v');II.tofile(b+'.i');at=at if DET else at.resize((1024,1024 if typ==4 else 512),Image.LANCZOS);json.dump(dict(kl=kl,tri=c['tri'],n=len(VV)),open(b+'.json','w'));at.save(b+'.webp',quality=82 if DET else 86,alpha_quality=80,method=5);at.convert('RGB').save(b+'_n.jpg')
    print(typ,'vrcholů',len(VV),'troj',len(II),'klouby',[round(q,2) for q in kl],os.path.getsize(b+'.webp')//1024,'kB')
_ao={}
def c_ao(n,s):
    p=f'{DEB}/clothes/{n}/{n}_ao.png';o=np.ones((s[1],s[0]))
    if os.path.exists(p):o=.35+.65*np.asarray(Image.open(p).convert('L').resize(s))/255.
    p=p.replace('_ao','_normal')
    if os.path.exists(p):
        q=np.asarray(Image.open(p).convert('RGB').resize(s).filter(ImageFilter.GaussianBlur(20 if n[-2:] in('02','04','06') or n=='female_casualsuit01' else 0)))/127.5-1;o=o*np.clip(1+.55*(q[:,:,1])+.25*q[:,:,0]-.6*(1-np.clip(q[:,:,2],0,1)),.35,1.35)
    return o
for t,c in TYP.items():postav(t,c)
if len(sys.argv)<7:subprocess.run(['node',os.path.join(NOD,'zmensi_detail.mjs' if DET else 'zmensi.mjs'),OUT,','.join(map(str,TYP))],check=True)
