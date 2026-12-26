# Složí nastříhané věty (vety.pkl z rez.py) do web/hlasy.mp3 a rejstříku web/hlasy.json: {role: {věta: [začátek, délka v bajtech, ms]}}
#   python balik.py vety.pkl web            složí celý balík znovu
#   python balik.py vety.pkl web pridat     jen přilepí nové věty na konec, dosavadní nahrávky nechá být
import json,pickle,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
vstup,web=sys.argv[1:3];SR=24000
def mp3(a):
    v,t,x=a;n=len(x)//240;e=np.sqrt((x[:n*240].reshape(n,240)**2).mean(1));r=np.sqrt((e[e>e.max()*.1]**2).mean())
    x=x*min(.13*(1.35 if v=='vr' else 1)/r,.89/abs(x).max());k=120;x[:k]*=np.linspace(0,1,k);x[-k*4:]*=np.linspace(1,0,k*4)
    x=np.concatenate([x,np.zeros(720)]);b=(x*32767).astype('<i2').tobytes()
    o=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k','-write_xing','0','-id3v2_version','0','-map_metadata','-1','-fflags','+bitexact','-f','mp3','-'],input=b,capture_output=True,check=True).stdout
    return v,t,o,round(len(x)/SR*1000)
V=[(k[:2],t,c.astype(np.float64)) for k,R in pickle.load(open(vstup,'rb')).items() for t,c in R]
with ThreadPoolExecutor(4) as p:L=list(p.map(mp3,V))
I={};B=b''
if 'pridat' in sys.argv:I=json.load(open(web+'/hlasy.json'));B=open(web+'/hlasy.mp3','rb').read()
for v,t,o,ms in L:
    assert t.strip('„“') not in I.get(v,{}),('nahrávka už v balíku je',v,t)
    I.setdefault(v,{})[t.strip('„“')]=[len(B),len(o),ms];B+=o
open(web+'/hlasy.mp3','wb').write(B);json.dump(I,open(web+'/hlasy.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(L),'vět',round(len(B)/1e6,2),'MB',{k:len(v) for k,v in I.items()},'nejdelší',max(l[3] for l in L),'ms')
