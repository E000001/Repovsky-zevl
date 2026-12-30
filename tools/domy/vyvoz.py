import os
import json,re,numpy as np,fit as F,fit2 as G,rucne
O=json.load(open('fit2.json'));S=json.load(open('stara.json'));b=np.load('barvy.npy');KOREN=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))+'/'
dm=lambda v:str(int(round(v*10)));pc=lambda v:str(int(round(v*100)))
# vikýře z pohledů z ulice, které zůstávají (střed, šířka, spodek, vršek vůči okapu a hřebeni)
import subprocess
K={};HO={}
for f in('hmoty','detaily_jih','detaily_sever','doplnky'):
    s=subprocess.run(['git','-C',KOREN,'show',f'722b3f2:src/{f}.js'],capture_output=True,text=True).stdout
    for bl in re.findall(r"(?:const HMOTY = |Object\.assign\(HMOTY, )\{(.*?)\n\}",s,re.S):
        for n,z in re.findall(r"^\s*(\d+): '(.*?)'",bl,re.M):HO[int(n)]=z
KZ={20,78,83,151,209,213,221}
def barva(px):
    # ortofoto má závoj do modra; převod je srovnaný podle domů, jejichž krytinu známe z pohledů z ulice
    c=(np.median(px,0)-(76,78,83))*(1.5,1.42,1.5);L=max(c.mean(),1);c=(L+(c-L)*1.05)*(.96,.95,.86);L=max(c.mean(),1);T=L if L<115 else 115+(L-115)*.62
    q=np.clip(c+T-L,30,225);return ''.join('%02x'%int(round(v)) for v in q),q
out={};KRY=[]
for k,o in O.items():
    n=int(k)
    if not o or n in rucne.NECH or n not in range(400):continue
    if o['S']<14 or o['med']>.75:continue
    st=S.get(k)
    if st and o['rms']>st[0]-.02 and not F.R['domy'][n][6] and n not in rucne.STR:continue
    d,P,R,u,v,y,w,g=F.data(n);l,h=o['l'],o['h'];X=R['A'][0]+R['t'][0]*u-R['N'][0]*v;Z=R['A'][1]+R['t'][1]*u-R['N'][1]*v
    px=b[((Z+760)*2).astype(int),((X+620)*2).astype(int)].astype(float);dobre=(w>.3)&(g<=22);z=[]
    C,B=o['C'],[np.array(q) for q in o['B']]
    # části bez vlivu pryč
    _,kt=G.hodnota(C,B,u,v)
    zby=[i for i in range(len(C)) if (kt==i).sum()>5 or i==0]
    ci=None
    for i in zby:
        c,q=C[i],B[i];t=c[0];s=t.upper()+f"{pc(c[1]/l)}-{pc(c[2]/l)},"
        if t=='F':s+=dm(q[0])
        elif t in'UZ':s+=dm(q[0])+','+dm(q[1])
        elif t in'Vsp':s+=dm(q[0])+','+dm(q[1])
        else:
            s+=dm(q[0])+','+dm(q[2])
            if abs(q[0]-q[1])>.08:s+=',q'+dm(q[1])
        if t in'SPsp' and abs(c[5]-.5)>.02:s+=',r'+pc(c[5])
        if c[3]>.01*h or c[4]<.99*h:s+=f",z{pc(c[3]/h)}-{pc(c[4]/h)}"
        p=c[6]
        if p:s+=','+('a' if p<0 else 'b' if p>1 else 'p')+pc(abs(p) if p<=1 else p/2)
        m=dobre&(kt==i)
        if m.sum()>25 or ci is None:
            if m.sum()<12:m=kt>=0
            hx,cc=barva(px[m])
            if ci is None:ci=cc;s+=',c'+hx
            elif np.abs(cc-ci).max()>30:s+=',c'+hx
        z.append(s)
    if n in KZ and n in HO:
        old=HO[n].split(' ')[0].split(',');a0,h0=float(old[1]),float(old[2]);q=B[0];a1,h1=min(q[:-1])*10,q[-1]*10
        for x in HO[n].split(' '):
            if x[0] in'DLR':
                e=x.split(',');y0=a1+(float(e[2])-a0)/(h0-a0)*(h1-a1);v_=min(float(e[3])-float(e[2]),h1-y0-1);e[2]=str(int(round(y0)));e[3]=str(int(round(y0+v_)));z.append(','.join(e))
    pre=''
    if n in rucne.OREZ:a=rucne.OREZ[n];pre='o'+pc(a[0])+'-'+pc(a[1])+',z'+pc(a[2])+'-'+pc(a[3])+' '
    if n in rucne.VYREZ:a=rucne.VYREZ[n];pre='n'+pc(a[0])+','+pc(a[1])+' '
    out[n]=pre+' '.join(z)
out[149]=re.sub(r',(\d+)',lambda m:','+str(int(m[1])-8),out[150],count=1)  # tentýž dům podruhé, o kus menší
# ruční doplňky: vikýře podle ortofota a dům, u kterého pohled z ulice rozhoduje
out[93]+=' D51,16,49,68';out[179]+=' D41,46,51,71,t0';out[228]='V0-100,47,73,c4f382e'
# co zůstává z původní tabulky
zu={n:z for n,z in HO.items() if n not in out}
print(len(out),'naměřených, zůstává',zu);print(sum(len(v)+6 for v in out.values()),'bajtů')
print('ex zůstane u',[n for n,d in enumerate(F.R['domy']) if d[6] and n not in out])
json.dump(out,open('hmoty.json','w'))
t='// Vyrábí tools/domy/vyvoz.py z povrchu DMP a ortofota (ČÚZK, CC BY 4.0). Needituj ručně, stavba střech se zapisuje do tools/domy/rucne.py.\n// Zápis části je v hmoty.js.\n// prettier-ignore\nconst HMOTYM = {\n'+''.join(f"  {n}: '{out[n]}',\n" for n in sorted(out))+'};\n'
open(KOREN+'src/hmoty_data.js','w').write(t)
