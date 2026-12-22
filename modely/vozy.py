# Osobní auta: hladká karoserie z křivek + výkres (okna, spáry, světla) promítnutý z boku, shora, zepředu a zezadu.
import sys,json,os,subprocess
import numpy as np
from scipy.interpolate import PchipInterpolator as PC
from PIL import Image,ImageDraw,ImageFilter,ImageFont
OUT,NOD=sys.argv[1:3];os.makedirs(OUT,exist_ok=True)
# st: obrys střechy a kapoty, ra: rameno (spodek oken), pu: půl šířky, kola: poloměr a osy, ok: okna z boku
A={'hatch':dict(L=(-1.98,2.06),st=[(-1.98,.62),(-1.965,.80),(-1.93,.98),(-1.84,1.13),(-1.70,1.31),(-1.56,1.415),(-1.36,1.455),(-.8,1.485),(-.2,1.49),(.18,1.465),(.42,1.40),(.75,1.225),(1.06,1.045),(1.2,1.0),(1.55,.945),(1.82,.86),(1.96,.75),(2.03,.62),(2.06,.5)],ra=[(-2,.6),(-1.95,.86),(-1.8,.955),(-1,.95),(.3,.92),(1.1,.90),(1.6,.84),(1.9,.74),(2.06,.48)],pu=[(-1.98,.60),(-1.94,.74),(-1.8,.825),(-1.4,.865),(-.5,.88),(.6,.88),(1.3,.865),(1.7,.82),(1.92,.72),(2.02,.58),(2.06,.42)],kola=(.315,-1.22,1.26),ok=(-1.52,.98),B=-.13,C=-.98,zad=(.93,1.37,-1.6)),
 'kombi':dict(L=(-2.3,2.28),st=[(-2.3,.62),(-2.285,.82),(-2.25,.98),(-2.17,1.13),(-2.05,1.31),(-1.93,1.405),(-1.75,1.45),(-1,1.485),(-.2,1.49),(.18,1.465),(.44,1.40),(.8,1.21),(1.12,1.035),(1.28,.99),(1.7,.935),(2.02,.85),(2.17,.74),(2.25,.62),(2.28,.5)],ra=[(-2.3,.6),(-2.26,.86),(-2.1,.955),(-1,.95),(.3,.92),(1.2,.90),(1.8,.83),(2.1,.74),(2.28,.48)],pu=[(-2.3,.60),(-2.25,.75),(-2.1,.83),(-1.6,.875),(-.5,.89),(.6,.89),(1.4,.875),(1.85,.83),(2.1,.73),(2.23,.58),(2.28,.42)],kola=(.325,-1.38,1.4),ok=(-1.95,1.04),B=-.13,C=-1.06,zad=(.93,1.36,-1.97),hag=1),
 'suv':dict(L=(-2.16,2.18),st=[(-2.16,.7),(-2.145,.92),(-2.11,1.1),(-2.02,1.28),(-1.88,1.47),(-1.74,1.575),(-1.5,1.625),(-.8,1.66),(-.1,1.665),(.25,1.635),(.5,1.565),(.82,1.385),(1.12,1.195),(1.28,1.145),(1.65,1.095),(1.95,1.01),(2.09,.88),(2.15,.74),(2.18,.6)],ra=[(-2.16,.7),(-2.1,.98),(-1.9,1.08),(-1,1.07),(.3,1.04),(1.2,1.02),(1.7,.98),(2,.88),(2.18,.58)],pu=[(-2.16,.64),(-2.1,.79),(-1.95,.87),(-1.5,.91),(-.5,.92),(.6,.92),(1.35,.91),(1.8,.865),(2.03,.76),(2.14,.6),(2.18,.44)],kola=(.365,-1.32,1.36),ok=(-1.72,1.06),B=-.12,C=-1.0,zad=(1.06,1.52,-1.78),hag=1,plast=1),
 'van':dict(L=(-2.6,2.56),st=[(-2.6,.6),(-2.59,1.2),(-2.57,1.9),(-2.5,2.08),(-2.35,2.16),(-1,2.2),(.4,2.19),(.95,2.12),(1.25,1.94),(1.6,1.6),(1.92,1.28),(2.1,1.18),(2.32,1.08),(2.46,.94),(2.53,.75),(2.56,.55)],ra=[(-2.6,.6),(-2.57,1.12),(-2.4,1.16),(.5,1.14),(1.5,1.12),(2,1.06),(2.35,.92),(2.56,.52)],pu=[(-2.6,.80),(-2.56,.9),(-2.4,.95),(-1,.97),(1.4,.97),(1.9,.94),(2.25,.86),(2.46,.7),(2.56,.46)],kola=(.34,-1.55,1.62),ok=(.28,1.78),B=.3,C=-9,zad=(1.2,1.85,-2.57),spz=.7)}
SS=3;Q=1024;F=ImageFont.truetype([os.path.join(r,q) for r,_,s in os.walk('/usr/share/fonts') for q in s if q in('DejaVuSans-Bold.ttf','LiberationSans-Bold.ttf')][0],10)
atl=Image.new('RGB',(2*Q,2*Q),(60,60,60));mas=Image.new('RGB',(2*Q,2*Q),(0,0,0));hl={};buf=[];off=0
def vuz(n,c,ox,oy):
    x0,x1=c['L'];st=PC(*zip(*c['st']));ra=PC(*zip(*c['ra']));pu=PC(*zip(*c['pu']));R,kz,kp=c['kola'];sp=.17 if not c.get('plast') else .24
    dol=lambda x:sp+.16*np.clip((x-(x1-.45))/.45,0,1)**2+.16*np.clip((x0+.4-x)/.4,0,1)**2
    def rez(x):
        w,ys,yt,yb=float(pu(x)),float(ra(x)),float(st(x)),float(dol(x));ys=min(ys,yt-.02);h=yt-ys;g=np.clip((h-.08)/.3,0,1);wr=w*(.9-.0*g)-(.215 if n!='van' else .10)*g;sa=[]
        for t in np.linspace(0,1,5)[:-1]:sa.append((yb,t*w*.88))
        H=ys-yb
        # bok: práh dovnitř, vyboulení, ostrá linie pod ramenem
        for t,k in((0,.905),(.07,.955),(.2,.985),(.38,1.0),(.56,1.004),(.70,1.0),(.76,1.012),(.80,1.006),(.9,.985),(.97,.965)):sa.append((yb+H*t,w*k))
        yk=yt-.085*g-.02*(1-g)
        for t in np.linspace(0,1,7):sa.append((ys+(yk-ys)*t,w*.95+(wr-w*.95)*(t**1.15)))
        for t in np.linspace(0,1,9)[1:]:a=t*np.pi/2;sa.append((yk+(yt-yk)*np.sin(a)**.8,wr*np.cos(a)**.75 if t<1 else 0))
        return np.array(sa)
    X=np.unique(np.concatenate([x0+(1-np.cos(np.linspace(0,np.pi/2,13)))*.55,np.linspace(x0+.55,x1-.6,30),x1-(1-np.cos(np.linspace(0,np.pi/2,14)))*.6]).round(4));G=np.array([rez(x) for x in X]);N=G.shape[1]
    P=np.concatenate([np.c_[np.full(N,x),g[:,0],g[:,1]] for x,g in zip(X,G)]);T=[]
    for i in range(len(X)-1):
        for j in range(N-1):a=i*N+j;b=a+N;T+=[(a,b,b+1),(a,b+1,a+1)]
    for e in(0,len(X)-1):
        o=len(P);ce=np.array([X[e],G[e][:,0].mean(),0]);P=np.vstack([P,ce]);T+=[(o,e*N+j,e*N+j+1) for j in range(N-1)]
    T=np.array(T);no=np.zeros_like(P);e=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ce=P[T].mean(1);sm=np.sign((e*(ce-[0,.75,0])).sum(1));T[sm<0]=T[sm<0][:,[0,2,1]];e*=sm[:,None]
    for i in range(3):np.add.at(no,T[:,i],e)
    no[np.abs(P[:,2])<1e-6,2]=0;no/=np.linalg.norm(no,axis=1)[:,None]+1e-9
    # --- výkres
    L=x1-x0;m=min(1010/L,(Q-24)/(2*float(max(q[1] for q in c['st']))+1.0+.06));HV=max(q[1] for q in c['st'])+.03;WV=1.0
    by=lambda x,y:((x-x0)*m+6,(HV-y)*m+4);ty=HV*m+8;to=lambda x,z:((x-x0)*m+6,ty+5+(abs(z) if z else -.016)*m);fy=ty+WV*m+6;fr=lambda z,y:((z+WV)*m+4,fy+(HV-y)*m);re=lambda z,y:((z+WV)*m+4+2*WV*m+8,fy+(HV-y)*m);wc=(4*WV*m+16,fy);wr_=max(8,min(Q-wc[0]-4,HV*m)/2)
    im=Image.new('RGB',(Q*SS,Q*SS),(238,238,238));mk=Image.new('RGB',(Q*SS,Q*SS),(255,200,0));d=ImageDraw.Draw(im);k=ImageDraw.Draw(mk)
    S=lambda p,f:[tuple(v*SS for v in f(*q)) for q in p]
    MAT=dict(sklo=(0,255,0),mat=(0,30,0),pol=(0,150,0),svt=(0,240,255),chr=(0,235,0),lak=(255,200,0))
    def pol(p,f,b,mt):
        q=S(p,f);d.polygon(q,fill=b);k.polygon(q,fill=MAT[mt])
        if mt=='svt':q=q+q[:2];d.line(q,fill=(22,22,24),width=int(.012*m*SS));k.line(q,fill=MAT['mat'],width=int(.012*m*SS))
    def car(p,f,b,mt,w):q=S(p,f);w=max(1,int(w*m*SS));d.line(q,fill=b,width=w,joint='curve');mt and k.line(q,fill=MAT[mt],width=w)
    def spara(p,f):car([(a,b-.006) for a,b in p],f,(255,255,255),None,.006);car(p,f,(42,42,42),None,.008)
    van=n=='van';sk=(20,27,32);gum=(16,17,18);xs=lambda a,b,n=40:np.linspace(a,b,n)
    # stín u prahu a pod ramenem
    for i in range(24):
        t=i/24;y=sp+.02+t*.3;car([(x0,y),(x1,y)],by,(int(190+48*t),)*3,None,.016)
    a,b=c['ok'];ho=lambda x:np.minimum(st(np.clip(x,x0,x1))-.14,st(np.clip(x+.15,x0,x1))-.06) if not van else np.minimum(st(x)-.14,st(np.clip(x+.16,x0,x1))-.05)
    do=lambda x:ra(x)+.028
    def okno(p,q,o=0,b_=sk,mt='sklo'):
        x=xs(p+o,q-o);u=np.maximum(ho(x)-o,do(x)+o*.5);z=do(x)+o;pol([*zip(x,u),*zip(x[::-1],z[::-1])],by,b_,mt)
    kon=a+.0
    okno(a-.02,b+.05,-.018,gum,'pol')
    if van:okno(.42,b-.06,.012);okno(.34,.42,0,gum,'pol')
    else:
        zs=[(a+.07,c['C']-.05),(c['C']+.01,c['B']-.045),(c['B']+.045,b-.02)]
        for p,q in zs:okno(p,q,.012)
        car([*zip(xs(a+.0,b+.02),do(xs(a+.0,b+.02))-.004)],by,(176,180,182) if n!='hatch' else gum,'chr' if n!='hatch' else 'pol',.013)
        # odlesk oblohy ve skle
        for p,q in zs:
            x=xs(p+.05,q-.05,12);v=do(x)+(ho(x)-do(x))*.62;d.line(S([*zip(x,v)],by),fill=(44,56,64),width=int(.10*m*SS))
    # dveře
    y0_=sp+.13
    if van:
        spara([(1.35,1.1),(1.32,.8),(1.22,.42),(1.12,y0_),(.38,y0_),(.32,.5),(.30,1.15),(.30,2.02)],by);spara([(-.95,2.0),(-.97,1.1),(-.97,y0_),(.26,y0_)],by);car([(-2.35,1.3),(-1.0,1.3)],by,(150,150,150),None,.02);sve=[.52,.12]
        pol([(-2.45,.55),(1.15,.55),(1.15,.66),(-2.45,.66)],by,(38,40,42),'mat')
    else:
        q=b-.06;spara([(q,float(ra(q))+.02),(q+.0,.75),(q-.05,.45),(q-.1,y0_+.02),(q-.16,y0_),(c['B']+.02,y0_),(c['B']-.01,.5),(c['B'],float(ra(0))+.02)],by)
        w=kz+R+.10;spara([(c['B'],y0_),(w+.06,y0_),(w+.02,.45),(w-.06,.62),(w-.17,.78),(c['C']-.02 if c['C']<w-.17 else w-.2,float(ra(-1))+.02)],by);sve=[c['B']+.17,c['C']+.2]
    for x in sve:
        y=float(ra(x))-.085;pol([(x-.085,y-.02),(x+.085,y-.024),(x+.085,y+.024),(x-.085,y+.02)],by,(120,120,120),'lak');pol([(x-.08,y+.002),(x+.08,y+.002),(x+.08,y+.022),(x-.08,y+.018)],by,(246,246,246),'lak')
    x=kz-.02;y=float(ra(x))-.14;van or spara([(x+.09*np.cos(t),y+.085*np.sin(t)) for t in np.linspace(0,6.3,24)],by)
    # práh, plasty
    pol([(x0,0),(x1,0),(x1,sp+.045),(x0,sp+.045)],by,(24,25,26),'mat')
    if c.get('plast') or van:
        for o in(kz,kp):pol([(o+(R+.125)*np.cos(t),R+(R+.125)*np.sin(t)) for t in np.linspace(-.6,np.pi+.6,40)],by,(34,35,36),'mat')
        pol([(x0,0),(x1,0),(x1,sp+.10),(x0,sp+.10)],by,(34,35,36),'mat')
    else:
        for o in(kz,kp):spara([(o+(R+.075)*np.cos(t),R+(R+.075)*np.sin(t)) for t in np.linspace(-.3,np.pi+.3,40)],by)
    # nárazníky z boku, světla z boku
    ys=float(ra(x1-.3));spara([(kp+R+.09,.52),(x1-.36,ys-.20),(x1,ys-.24)],by);spara([(kz-R-.09,.5),(x0+.3,.62),(x0,.62)],by)
    H=ys-.02
    pol([(x1+.02,H-.20),(x1-.18,H-.17),(x1-.44,H-.025),(x1-.40,H+.03),(x1-.15,H+.0),(x1+.02,H-.03)],by,(196,206,212),'svt');car([(x1-.40,H-.0),(x1-.2,H-.02)],by,(90,98,104),'svt',.02)
    zt=float(ra(x0+.12));vz=van
    if vz:pol([(x0,.72),(x0+.1,.72),(x0+.1,1.25),(x0,1.25)],by,(150,16,14),'svt')
    else:pol([(x0-.01,zt-.20),(x0+.16,zt-.19),(x0+.34,zt-.09),(x0+.30,zt+.0),(x0+.05,zt+.02),(x0-.01,zt+.02)],by,(156,14,14),'svt');car([(x0,zt-.10),(x0+.26,zt-.085)],by,(222,60,46),'svt',.03)
    van or pol([(kp-R-.20,.70),(kp-R-.12,.71),(kp-R-.12,.735),(kp-R-.20,.725)],by,(226,140,50),'svt')
    # --- shora: kapota, čelní sklo, střecha
    sc=[q for q in c['st'] if q[0]>.1];cs=1.98 if van else b+.10;ce_=.98 if van else .24+.0;
    wz=lambda x:float(pu(x))
    pol([(cs,0),(cs-.02,.35),(cs-.09,wz(cs)*.84),(ce_+.05,wz(ce_)*.70 if not van else .78),(ce_,.4),(ce_,0)],to,gum,'pol');pol([(cs-.05,0),(cs-.07,.35),(cs-.15,wz(cs)*.79),(ce_+.08,wz(ce_)*.655 if not van else .73),(ce_+.03,.4),(ce_+.03,0)],to,(24,32,38),'sklo')
    pol([(cs-.10,0),(cs-.12,.3),(cs-.28,.34),(cs-.30,0)],to,(36,46,53),'sklo');car([(cs-.06,.05),(cs-.10,.52)],to,(10,10,11),'mat',.018);car([(ce_+.05,0),(ce_+.05,.09)],to,(14,14,15),'mat',.07)
    pol([(cs-.01,0),(cs-.01,.6),(cs+.06,.58),(cs+.06,0)],to,(20,21,22),'mat')
    spara([(cs+.06,0),(cs+.04,wz(cs)*.84),(x1-.45,wz(x1-.45)*.84),(x1-.22,.52),(x1-.14,0)],to);car([(cs+.1,.42),(x1-.35,.36)],to,(214,214,214),None,.02);car([(cs+.1,.44),(x1-.35,.38)],to,(255,255,255),None,.012)
    ze=c['zad'][2]
    for q in(.2,):spara([(ze+.12,0),(ze+.12,.5)],to)
    if n=='suv' or n=='kombi':pol([(ce_-.12,0),(ce_-.12,.42),(ce_-.85,.42),(ce_-.85,0)],to,(20,26,31),'sklo')
    # --- zepředu
    ma=float(ra(x1-.2));w=float(pu(x1-.3));Hy=H-.02
    z2=lambda p,f,b,mt:[pol([(s*q[0],q[1]) for q in p],f,b,mt) for s in(1,-1)]
    pol([(-w*1.1,0),(w*1.1,0),(w*1.1,.255 if not c.get('plast') else .36),(-w*1.1,.255 if not c.get('plast') else .36)],fr,(28,29,30),'mat')
    gy=Hy-.13;pol([(-.40,gy+.10),(.40,gy+.10),(.34,gy-.05),(-.34,gy-.05)],fr,(12,13,14),'pol')
    for i in range(17):z=-.36+i*.045;car([(z,gy+.09),(z*.9,gy-.04)],fr,(70,74,77),'chr',.009)
    car([(-.42,gy+.105),(.42,gy+.105)],fr,(208,212,214),'chr',.018);car([(-.42,gy+.105),(-.35,gy-.055),(.35,gy-.055),(.42,gy+.105)],fr,(208,212,214),'chr',.012)
    q=S([(-.045,gy+.18),(.045,gy+.09)],fr);d.ellipse([*q[0],*q[1]],fill=(214,218,220));k.ellipse([*q[0],*q[1]],fill=MAT['chr']);q=S([(-.03,gy+.165),(.03,gy+.105)],fr);d.ellipse([*q[0],*q[1]],fill=(30,34,36))
    z2([(.43,gy+.085),(w*.80,gy+.13),(w*1.02,gy+.13),(w*1.02,gy-.0),(w*.8,gy-.05),(.44,gy-.01)],fr,(44,50,54),'svt')
    for s in(1,-1):
        for z,r in((.52,.043),(.64,.043)):
            q=S([(s*z-r,gy+.045+r),(s*z+r,gy+.045-r)],fr);d.ellipse([*q[0],*q[1]],fill=(236,240,242));q=S([(s*z-r*.6,gy+.045+r*.6),(s*z+r*.6,gy+.045-r*.6)],fr);d.ellipse([*q[0],*q[1]],fill=(160,176,188))
        car([(s*.45,gy-.0),(s*w*.8,gy-.035),(s*w*.98,gy+.01)],fr,(255,255,255),'svt',.014)
    pol([(-.52,.40),(.52,.40),(.44,.27),(-.44,.27)],fr,(16,17,18),'mat')
    for y in(.30,.33,.36):car([(-.48,y),(.48,y)],fr,(50,52,54),'mat',.007)
    z2([(.60,.42),(w*.95,.43),(w*.95,.31),(.64,.30)],fr,(18,19,20),'mat');[d.ellipse([*S([(s*.70-.035,.40)],fr)[0],*S([(s*.70+.035,.33)],fr)[0]],fill=(206,212,214)) for s in(1,-1)]
    def spz(f,y,t):
        pol([(-.265,y-.06),(.265,y-.06),(.265,y+.06),(-.265,y+.06)],f,(20,20,20),'mat');pol([(-.258,y-.053),(.258,y-.053),(.258,y+.053),(-.258,y+.053)],f,(244,244,240),'pol');pol([(-.258,y-.053),(-.215,y-.053),(-.215,y+.053),(-.258,y+.053)],f,(26,70,160),'pol')
        q=S([(.02,y)],f)[0];d.text(q,t,font=F.font_variant(size=int(.088*m*SS)),fill=(16,16,16),anchor='mm')
    spz(fr,.47 if not van else .52,'3D REPOV')
    # --- zezadu
    zd,zh,_=c['zad'];w=float(pu(x0+.25));wg=(w-.12 if not van else .80)
    pol([(-w*1.1,0),(w*1.1,0),(w*1.1,.30 if not c.get('plast') else .44),(-w*1.1,.30 if not c.get('plast') else .44)],re,(28,29,30),'mat')
    zu=(w*.95-.215)*.93 if not van else .78
    if van:
        for s in(1,-1):z2([(.06,zd),(.74,zd),(.72,zh),(.06,zh)],re,gum,'pol');z2([(.09,zd+.03),(.71,zd+.03),(.69,zh-.03),(.09,zh-.03)],re,sk,'sklo')
        spara([(0,.35),(0,2.05)],re);[spara([(s*.80,.35),(s*.80,2.0)],re) for s in(1,-1)]
    else:
        pol([(-wg*.93,zd+.02),(wg*.93,zd+.02),(zu,zh),(-zu,zh)],re,gum,'pol');pol([(-wg*.88,zd+.05),(wg*.88,zd+.05),(zu*.93,zh-.03),(-zu*.93,zh-.03)],re,sk,'sklo')
        for i in range(7):y=zd+.09+i*(zh-zd-.14)/7;car([(-wg*.8,y),(wg*.8,y)],re,(40,46,50),'sklo',.004)
        z2([(.16,zd+.08),(.40,zd+.08),(.40,zd+.21),(.36,zd+.25),(.20,zd+.25),(.16,zd+.21)],re,(11,14,16),'sklo')
        car([(-.02,zd+.05),(.30,zd+.10)],re,(8,8,9),'mat',.018);car([(-.18,zh+.018),(.18,zh+.018)],re,(196,20,18),'svt',.018)
        spara([(-wg*.96,zd+.03),(-wg*.98,.72),(-wg*.9,.60),(wg*.9,.60),(wg*.98,.72),(wg*.96,zd+.03)],re)
    ly=zt-.09
    if van:z2([(.83,.72),(1.0,.72),(1.0,1.25),(.83,1.25)],re,(150,16,14),'svt');z2([(.83,.90),(1.0,.90),(1.0,1.0),(.83,1.0)],re,(230,226,220),'svt')
    else:
        z2([(w*.50,ly+.07),(w*1.1,ly+.115),(w*1.1,ly-.11),(w*.78,ly-.10),(w*.56,ly-.05)],re,(150,14,14),'svt');z2([(w*.58,ly+.04),(w*1.1,ly+.07),(w*1.1,ly+.03),(w*.60,ly+.01)],re,(236,70,54),'svt');z2([(w*.64,ly-.02),(w*.84,ly-.02),(w*.84,ly-.06),(w*.68,ly-.055)],re,(232,226,220),'svt')
    ys_=.70 if not van else .62
    if not van:pol([(-.33,ys_+.10),(.33,ys_+.10),(.30,ys_-.075),(-.30,ys_-.075)],re,(200,200,200),'lak');car([(-.30,ys_+.085),(.30,ys_+.085)],re,(206,210,212),'chr',.02)
    q=S([(-.04,ly+.10),(.04,ly+.02)],re);d.ellipse([*q[0],*q[1]],fill=(214,218,220));k.ellipse([*q[0],*q[1]],fill=MAT['chr'])
    spz(re,ys_-.005 if not van else .5,'3D REPOV');z2([(.55,.40),(.78,.40),(.78,.36),(.55,.36)],re,(140,14,12),'svt');spara([(-w,.60),(w,.60)],re)
    z2([(.42,.24),(.52,.24),(.52,.30),(.42,.30)],re,(150,154,156),'chr')
    # --- kolo
    cx,cy=(wc[0]+wr_)*SS,(wc[1]+wr_)*SS;ro=wr_*SS*.985
    def kruh(r,b,mt):q=[cx-r*ro,cy-r*ro,cx+r*ro,cy+r*ro];d.ellipse(q,fill=b);k.ellipse(q,fill=MAT[mt])
    kruh(1.02,(20,21,22),'mat');kruh(.93,(27,28,29),'mat');kruh(.90,(20,21,22),'mat');kruh(.70,(186,190,193),'chr');kruh(.655,(26,27,28),'mat');kruh(.42,(112,114,115),'pol');kruh(.40,(134,136,137),'pol')
    for i in range(5):
        for o,sw in((-.13,1),(.13,1)):
            t=i*1.2566-np.pi/2+o;t2=i*1.2566-np.pi/2+o*1.5;p=[(cx+ro*(r*np.cos(u)+w_*np.sin(u)),cy+ro*(r*np.sin(u)-w_*np.cos(u))) for r,u,w_ in((.1,t,.05),(.67,t2,.045),(.67,t2,-.045),(.1,t,-.05))];d.polygon(p,fill=(196,200,203));k.polygon(p,fill=MAT['chr']);d.line([p[2],p[3]],fill=(110,113,116),width=int(ro*.02))
    kruh(.17,(190,194,197),'chr');kruh(.09,(40,43,45),'pol')
    im=im.resize((Q,Q),Image.LANCZOS);mk=mk.resize((Q,Q),Image.BOX);atl.paste(im,(ox,oy));mas.paste(mk,(ox,oy))
    # --- síť s promítnutím podle převládajícího směru normály; prostřih podběhů dělá shader podle barvy B/R masky = kruh
    fn=e/(np.linalg.norm(e,axis=1)[:,None]+1e-12);V=[];I=[]
    vu={}
    def vr(p,nn,uv,mt=1):
        kl=(*np.round(p,4),*np.round(uv,2),*np.round(nn,2));
        if kl not in vu:vu[kl]=len(V);V.append([*p,(uv[0]+ox)/(2*Q),(uv[1]+oy)/(2*Q),*nn,mt])
        return vu[kl]
    cen=P[T].mean(1);RJ=np.where(T.max(1)<len(X)*N,np.min(T%N,axis=1),0)
    for t,f_,cc,rj in zip(T,fn,cen,RJ):
        if t.max()>=len(X)*N:q=0
        elif rj<20:q=0 if abs(f_[0])>abs(f_[2])*1.1 else 2
        else:q=0 if f_[0]<-.38 or f_[0]>.8 else 1
        for s in(1,-1):
            r=[]
            for i in(t if s>0 else t[::-1]):
                p=P[i]*[1,1,s];nn=no[i]*[1,1,s];r.append(vr(p,nn,by(p[0],p[1]) if q==2 else to(p[0],p[2] or 1e-6) if q==1 else (fr if f_[0]>0 else re)(-p[2] if f_[0]>0 else p[2],p[1])))
            I+=r
    # kola: pneumatika a disk
    kv_=(Q-4*183-20-4);ku=lambda y,z:(KOLO[0]-ox+z*KOLO[2],KOLO[1]-oy-y*KOLO[2]);seg=22
    pw=float(pu(kz));sir=.205 if not c.get('plast') else .235
    for ox_ in(kz,kp):
        for s in(1,-1):
            zv=s*(pw-.035)
            prof=[(.0,-.055),(.62,-.045),(.70,-.008),(.80,.0),(.93,-.012),(1.0,-.045),(1.0,-sir),(.6,-sir)]
            for a_ in range(seg):
                u,v=a_/seg*2*np.pi,(a_+1)/seg*2*np.pi
                for (r1,z1),(r2,z2_) in zip(prof,prof[1:]):
                    pts=[(r1,z1,u),(r2,z2_,u),(r2,z2_,v),(r1,z1,v)];nr=np.array([z1-z2_,r2-r1])*[1/R,1];nr=np.array([-(z2_-z1)/R,1*(r2-r1)]);nr/=np.linalg.norm(nr)+1e-9;ids=[]
                    for r,z,t in pts:
                        p=(ox_+R*r*np.cos(t),R+R*r*np.sin(t),zv+s*z);tr=min(r,.98) if z>-.1 else .965;ids.append(vr(p,(nr[0]*np.cos(t),nr[0]*np.sin(t),s*nr[1]),ku(tr*np.sin(t),tr*np.cos(t)),2))
                    q=[(0,1,2),(0,2,3)]
                    for w_ in q:
                        w_=w_ if s>0 else w_[::-1];i3=[ids[j] for j in w_]
                        if len(set(i3))==3:I+=i3
    # podběhy: tmavý válec uvnitř
    tm=ku(.965,0);
    for ox_ in(kz,kp):
        for s in(1,-1):
            for a_ in range(16):
                u,v=[-.4+(np.pi+.8)*t/16 for t in(a_,a_+1)];r_=R+.07
                p=lambda t,z:vr((ox_+r_*np.cos(t),R+r_*np.sin(t),s*z),(-np.cos(t),-np.sin(t),0),tm,2)
                q=[p(u,pw*.985),p(v,pw*.985),p(v,.45),p(u,.45)];I+=[q[0],q[1],q[2],q[0],q[2],q[3],q[0],q[2],q[1],q[0],q[3],q[2]]
    # zrcátka a nosiče
    bila=to((x0+x1)/2-.5,wz(0)*.5);xz,yz,zz=(1.42,1.24,1.0) if van else (b-.16,float(ra(b-.16))+.085,float(pu(b-.16))+.075)
    for s in(1,-1):
        n_=8;g=[]
        for i in range(n_+1):
            for j in range(2*n_):
                t=i/n_*np.pi;f_=j/n_*np.pi;q=np.array([np.sin(t)*np.cos(f_),np.cos(t),np.sin(t)*np.sin(f_)]);w_=np.sign(q)*np.abs(q)**.6;p=np.array([xz,yz,s*zz])+w_*[.055,.07 if not van else .13,.10];zad_=w_[0]<-.75
                g.append(vr(p,q,tm if q[0]<-.7 else bila,1))
        for i in range(n_):
            for j in range(2*n_):a_=g[i*2*n_+j];b_=g[(i+1)*2*n_+j];c_=g[(i+1)*2*n_+(j+1)%(2*n_)];d_=g[i*2*n_+(j+1)%(2*n_)];I+=[a_,c_,b_,a_,d_,c_]
        def kvadr(x_,y_,z_,u_):
            for ax in range(3):
                for sg in(1,-1):
                    l_=[x_,y_,z_];a1,a2=[(1,2),(2,0),(0,1)][ax];R_=[]
                    for q1,q2 in((0,0),(1,0),(1,1),(0,1)):p=[0,0,0];p[ax]=l_[ax][sg>0];p[a1]=l_[a1][q1];p[a2]=l_[a2][q2];nn=[0,0,0];nn[ax]=sg;R_.append(vr(p,nn,u_,1))
                    I.extend([R_[0],R_[1],R_[2],R_[0],R_[2],R_[3]] if sg>0 else [R_[0],R_[2],R_[1],R_[0],R_[3],R_[2]])
        kvadr((xz-.03,xz+.03),(yz-.075,yz-.04),tuple(sorted((s*(zz-.16),s*(zz-.02)))),tm)
        if c.get('hag'):
            x_a,x_b=c['ok'][0]+.35,.05;zh_=(float(pu(-.8))*.9-.215)*.90
            for i in range(8):xa,xb=[x_a+(x_b-x_a)*t/8 for t in(i,i+1)];y_=float(st((xa+xb)/2))-.045;kvadr((xa,xb),(y_,y_+.05),tuple(sorted((s*zh_,s*(zh_-.03)))),tm)
    V=np.array(V,'<f4');I=np.array(I,'<u4');V.tofile(f'{OUT}/a_{n}.v');I.tofile(f'{OUT}/a_{n}.i')
    hl[n]=dict(n=len(V),t=len(I)//3,kola=[R,kz,kp],r=R+.07,zrc=[float(x) for x in((1.42,1.22,.99) if van else (b-.13,float(ra(b-.13))+.075,float(pu(b-.13))+.07))],hag=[c['ok'][0]+.25,.1,float(st(-.8))+.02,(float(pu(-.8))*.9-.215)*.97] if c.get('hag') else None)
    print(n,len(V),len(I)//3,'px/m',round(m))
def kde_kolo():   # jedno velké kolo (z výkresu dodávky) pro všechny
    c=A['van'];L=c['L'][1]-c['L'][0];h=max(q[1] for q in c['st'])+.03;m=min(1010/L,(Q-24)/(2*float(max(q[1] for q in c['st']))+1.0+.06));w=min(Q-(4*m+16)-4,h*m)/2;return Q+4*m+16+w,Q+h*m+8+m+6+w,w*.985
KOLO=kde_kolo()
for i,(n,c) in enumerate(A.items()):vuz(n,c,i%2*Q,i//2*Q)
atl.save(OUT+'/vozy.webp',quality=88,method=5);mas.save(OUT+'/vozy_m.webp',quality=80,method=5);atl.save(OUT+'/vozy_n.png')
b=[];o=0
for n,h in hl.items():
    v=np.fromfile(f'{OUT}/a_{n}.v','<f4').reshape(-1,9);i=np.fromfile(f'{OUT}/a_{n}.i','<u4').astype('<u2');assert len(v)<65536
    for kl,a in(('v',v.astype('<f4')),('i',i)):
        q=a.tobytes();q+=b'\0'*(-len(q)%4);h[kl]=o;b.append(q);o+=len(q)
j=json.dumps(hl).encode();j+=b' '*(-len(j)%4);open(OUT+'/vozy.bin','wb').write(len(j).to_bytes(4,'little')+j+b''.join(b));print(os.path.getsize(OUT+'/vozy.bin')//1024,os.path.getsize(OUT+'/vozy.webp')//1024,os.path.getsize(OUT+'/vozy_m.webp')//1024,'kB')
