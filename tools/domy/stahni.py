import urllib.request,os,sys,time
from concurrent.futures import ThreadPoolExecutor
OX,ON=-700380.0,-1013360.0
W,H=1240,1520
def get(u,f):
    if os.path.exists(f) and os.path.getsize(f)>5000: return f
    for k in range(5):
        try:
            with urllib.request.urlopen(u,timeout=200) as r: b=r.read()
            if b[:1]==b'{' and not f.endswith('json'): raise Exception(b[:200])
            open(f,'wb').write(b); return f
        except Exception as e: print(f,e,flush=True); time.sleep(3)
J=[]
for svc,res in (('dmp',.5),('dmr5g',1)):
    for i in range(4):
        for j in range(4):
            a=OX-W/2+i*310; b=ON-H/2+j*380
            J.append((f'https://ags.cuzk.gov.cz/arcgis2/rest/services/{svc}/ImageServer/exportImage?bbox={a},{b},{a+310},{b+380}&bboxSR=5514&imageSR=5514&size={int(310/res)},{int(380/res)}&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image',f'{svc}_{i}_{j}.tif'))
for i in range(8):
    for j in range(8):
        a=OX-W/2+i*155; b=ON-H/2+j*190
        J.append((f'https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bbox={a},{b},{a+155},{b+190}&bboxSR=5514&imageSR=5514&size=1240,1520&format=jpg&f=image',f'orto_{i}_{j}.jpg'))
with ThreadPoolExecutor(4) as ex: r=list(ex.map(lambda q:get(*q),J))
print(sum(x is None for x in r),'chyb')
# budovy a kůlny ze ZABAGED (pristavky.py)
for l,f in ((99,'zb.json'),(105,'zk.json')):
    get(f'https://ags.cuzk.gov.cz/arcgis/rest/services/ZABAGED_POLOHOPIS/MapServer/{l}/query?geometry={OX-W/2},{ON-H/2},{OX+W/2},{ON+H/2}&geometryType=esriGeometryEnvelope&inSR=5514&outSR=5514&outFields=OBJECTID&returnGeometry=true&f=json&resultRecordCount=2000',f)
