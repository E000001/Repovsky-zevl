# budovy ze ZABAGED, které ve hře nejsou: rozdíl proti půdorysům D.domy -> kand.json, hi.npy
import json,base64,numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
def pol(f):
    return [[[(x+700380,-(y+1013360)) for x,y in q] for q in a['geometry']['rings']] for a in json.load(open(f))['features']]
o=json.load(open('obsaz.json'));np.save('hi.npy',np.frombuffer(base64.b64decode(o['b']),'u1').reshape(o['H'],o['W'])/20)
D=unary_union([Polygon(np.array(d).reshape(-1,2)).buffer(0) for d in o['domy']]);K=[]
for nm,L in(('b',pol('zb.json')),('k',pol('zk.json'))):
    for q in L:
        P=Polygon(q[0],q[1:]).buffer(0).difference(D.buffer(.25)).buffer(-.7,join_style=2).buffer(.7,join_style=2)
        K+=[[nm,list(g.exterior.coords)] for g in getattr(P,'geoms',[P]) if g.area>9]
json.dump(K,open('kand.json','w'));print(len(K),'staveb')
