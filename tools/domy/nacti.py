import os
import numpy as np, tifffile, json, base64
from PIL import Image
W,H=1240,1520
def mos(svc):
    return np.vstack([np.hstack([tifffile.imread(f'{svc}_{i}_{j}.tif') for i in range(4)]) for j in (3,2,1,0)])
D=json.load(open(os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))+'/'+'web/data.json'))
dmp=mos('dmp')-D['base']; dmr=mos('dmr5g')-D['base']
np.save('dmp.npy',dmp.astype('f4')); np.save('dmr.npy',dmr.astype('f4'))
o=np.vstack([np.hstack([np.asarray(Image.open(f'orto_{i}_{j}.jpg').convert('RGB')) for i in range(8)]) for j in range(7,-1,-1)])
np.save('orto.npy',o); print(dmp.shape,dmr.shape,o.shape)
