# Vymění ve hře nahrávky za nové ze stejného nastříhání jako balik.py (vety.pkl z rez.py), ostatní nechá, jak jsou:
#   python tools/hlasy/nahrad.py <vety.pkl> web [věta, která se má jen odstranit …]
import json,os,pickle,sys
vstup,web,*pryc=sys.argv[1:]
src=open(os.path.dirname(os.path.abspath(__file__))+'/balik.py').read().split('V=[(k[:2]')[0]
exec(src) # jen převod věty na mp3, ať mají staré i nové stejnou hlasitost a konce
import numpy as np
nove=[mp3((k[:2],t,c.astype(np.float64))) for k,R in pickle.load(open(vstup,'rb')).items() for t,c in R]
I=json.load(open(web+'/hlasy.json'));B=open(web+'/hlasy.mp3','rb').read();N={(v,t.strip('„“')):(o,ms) for v,t,o,ms in nove}
J={};C=b''
for r in I:
    for t,(a,d,ms) in I[r].items():
        if t in pryc or (r,t) in N:continue
        J.setdefault(r,{})[t]=[len(C),d,ms];C+=B[a:a+d]
for (r,t),(o,ms) in N.items():J.setdefault(r,{})[t]=[len(C),len(o),ms];C+=o
open(web+'/hlasy.mp3','wb').write(C);json.dump(J,open(web+'/hlasy.json','w'),ensure_ascii=False,separators=(',',':'))
print('nových',len(N),'celkem',sum(map(len,J.values())),round(len(C)/1e6,2),'MB')
