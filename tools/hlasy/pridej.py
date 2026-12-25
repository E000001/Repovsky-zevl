# Přidá do hry věty namluvené volným hlasem Piper (běží na tomhle počítači, bez kreditů):
#   python tools/hlasy/pridej.py <složka s jirka.onnx a kasandra.onnx> tools/hlasy/piper.txt web
# Potřebuje pip install piper-tts numpy a ffmpeg. Hlasy: huggingface.co/rhasspy/piper-voices, cs_CZ (jirka CC0, kasandra CC BY 4.0, Ondřej Šimek).
# Řádek piper.txt: věta|role|výška hlasu|délka. Role f* mluví kasandra, m* jirka. Větu, která už nahrávku má, přeskočí.
import difflib,io,json,re,subprocess,sys,wave
import numpy as np
from piper import PiperVoice,SynthesisConfig
try:
    from faster_whisper import WhisperModel;W=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
except ImportError:W=None # bez pip install faster-whisper se vezme první pokus
cist=lambda t:re.sub(r'[^\w]','',t.lower())
hl,seznam,web=sys.argv[1:4];SR=24000
V={r:PiperVoice.load(f'{hl}/{j}.onnx') for r,j in(('m','jirka'),('f','kasandra'))}
I=json.load(open(web+'/hlasy.json'));B=open(web+'/hlasy.mp3','rb').read();n=0
for l in open(seznam):
    if not l.strip() or l[0]=='#':continue
    t,role,vys,del_=l.rstrip('\n').split('|')
    for r in role.split():
        if t in I.setdefault(r,{}):continue
        v=V[r[0]];a=v.config.sample_rate;L=[]
        # osm pokusů, rozpoznávač řeči vybere nejsrozumitelnější
        for k in range(8 if W else 1):
            w=io.BytesIO();f=wave.open(w,'wb')
            v.synthesize_wav(t if k%2==0 else t.replace(',',''),f,syn_config=SynthesisConfig(length_scale=float(del_)*float(vys)*(1+.05*(k//4)),noise_scale=[.5,.3,.65,.4][k%4],noise_w_scale=[.33,.2,.5,.1][k%4]));f.close()
            y=None
            if W:
                q=subprocess.run(['ffmpeg','-v','error','-i','-','-ar','16000','-ac','1','-f','f32le','-'],input=w.getvalue(),capture_output=True,check=True).stdout
                y=''.join(z.text for z in W.transcribe(np.frombuffer(q,np.float32),language='cs',beam_size=1)[0])
            L.append((-difflib.SequenceMatcher(None,cist(t),cist(y)).ratio() if y is not None else 0,k,w,y))
        d,k,w,y=min(L,key=lambda q:q[:2]);print(r,round(-d,2),t,'=>',y,flush=True)
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','-','-af',f'asetrate={int(a*float(vys))},aresample={SR}','-ac','1','-f','s16le','-'],input=w.getvalue(),capture_output=True,check=True).stdout,np.int16)/32768
        e=np.sqrt((x[:len(x)//240*240].reshape(-1,240)**2).mean(1));o=np.where(e>e.max()*.02)[0];x=x[max(0,o[0]-3)*240:(o[-1]+6)*240]
        # stejná hlasitost a konce jako balik.py
        x=x*min(.13/np.sqrt((e[e>e.max()*.1]**2).mean()),.89/abs(x).max());x[:120]*=np.linspace(0,1,120);x[-480:]*=np.linspace(1,0,480);x=np.concatenate([x,np.zeros(720)])
        m=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','40k','-write_xing','0','-id3v2_version','0','-map_metadata','-1','-fflags','+bitexact','-f','mp3','-'],input=(x*32767).astype('<i2').tobytes(),capture_output=True,check=True).stdout
        I[r][t]=[len(B),len(m),round(len(x)/SR*1000)];B+=m;n+=1
open(web+'/hlasy.mp3','wb').write(B);json.dump(I,open(web+'/hlasy.json','w'),ensure_ascii=False,separators=(',',':'))
print('přidáno',n,'nahrávek, balík',round(len(B)/1e6,2),'MB')
