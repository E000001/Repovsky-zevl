// Zkouška fyziky auta bez prohlížeče: čte src/fyzika.js a pouští ji na rovině, na trávě a proti zdi.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const F=path.join(path.dirname(fileURLToPath(import.meta.url)),'../src/fyzika.js');
const M=new Function(fs.readFileSync(F,'utf8')+';return{fyzKrok,odraz,posun,razDvou,AUTO_,KAMION_,ASFALT,TRAVA,PLAC}')();
const {fyzKrok,posun,razDvou,AUTO_,KAMION_,ASFALT,TRAVA,PLAC}=M;
const novy=(o={})=>({x:0,z:0,r:0,vx:0,vz:0,w:0,st:0,...o}),U=(o={})=>({g:0,b:0,ru:0,z:0,...o});
const V=s=>Math.hypot(s.vx,s.vz),be=s=>{const c=Math.cos(s.r),n=-Math.sin(s.r);return Math.atan2(s.vx*n-s.vz*c,s.vx*c+s.vz*n)};
// snímek dt se rozdělí na kroky nejvýš 1/60, stejně jako v autoKrok
const jed=(s,T,ridi,{dt=1/60,P=AUTO_,Z=ASFALT,volne,dotyk,sleduj}={})=>{let I=0;for(let t=0;t<T-1e-9;t+=dt){const n=Math.ceil(dt*60-1e-6);for(let i=0;i<n;i++){const h=dt/n,q=Math.round((t+i*h)*600)/600;fyzKrok(s,ridi(q,s),h,P,Z);if(volne)I=Math.max(I,posun(s,h,P,volne,dotyk));else{s.x+=s.vx*h;s.z+=s.vz*h}if(sleduj&&sleduj(s,q)===false)return I}}return I};
let zle=0;const zk=(n,h,ok)=>{console.log(ok?'ok   ':'CHYBA',n,h);if(!ok)zle++};
const na=(kmh,P,Z)=>{const s=novy();let t=null;jed(s,30,()=>U({g:1}),{P,Z,sleduj:(s,q)=>{if(V(s)*3.6>=kmh){t=q;return false}}});return t};
{const a=na(50,AUTO_,ASFALT),b=na(50,KAMION_,ASFALT);zk('auto 0–50 km/h (s)',a?.toFixed(2),a>2.4&&a<4.5);zk('kamion 0–50 km/h (s)',b?.toFixed(2),b>5.5&&b<14)}
{const s=novy();jed(s,40,()=>U({g:1}));zk('nejvyšší rychlost (km/h)',(V(s)*3.6).toFixed(0),V(s)>25&&V(s)<32);const t=novy();jed(t,30,()=>U({g:1}),{Z:TRAVA});zk('nejvyšší na trávě (km/h)',(V(t)*3.6).toFixed(0),V(t)>9&&V(t)<17)}
for(const [n,Z,a,b] of [['asfalt',ASFALT,9,15],['tráva',TRAVA,13,24]]){const s=novy({vx:50/3.6});jed(s,8,()=>U({b:s.vx>.4?1:0}),{Z});zk('brzdná dráha z 50 km/h, '+n+' (m)',s.x.toFixed(1),s.x>a&&s.x<b)}
const polomer=(v,Z=ASFALT)=>{const s=novy({vx:v});let m=0;jed(s,6,()=>U({z:1,g:V(s)<v?Math.min(1,.5):0}),{Z,sleduj:(s,t)=>{if(t>3)m=Math.max(m,Math.abs(s.bok))}});return[V(s)/Math.abs(s.w),V(s),m]};
{const a=polomer(3),b=polomer(10),c=polomer(18);zk('poloměr otáčení krokem (m)',a[0].toFixed(1),a[0]>3&&a[0]<5.5);zk('poloměr při '+(b[1]*3.6).toFixed(0)+' km/h (m)',b[0].toFixed(1),b[0]>7&&b[0]<16);zk('poloměr při '+(c[1]*3.6).toFixed(0)+' km/h (m), bez smyku '+c[2].toFixed(1),c[0].toFixed(1),c[0]>22&&c[0]<50&&c[2]<3)}
// smyk: rozjezd, zatočit a ruční, pak jen plyn a volant; musí vydržet a nesmí se roztočit
for(const [n,Z] of [['asfalt',ASFALT],['parkoviště',PLAC]]){const s=novy({vx:14});let d=0,mx=0,ot=0,rp=0;jed(s,6,t=>U({g:1,z:t<.7?1:.55,ru:t<.55?1:0}),{Z,sleduj:(s,t)=>{const b=be(s);if(t>1&&Math.abs(s.bok)>1.8&&V(s)>4)d+=1/60;mx=Math.max(mx,Math.abs(b))}});zk('smyk '+n+': drží z 5 s (s), největší úhel '+(mx*57.3).toFixed(0)+'°, rychlost '+(V(s)*3.6).toFixed(0),d.toFixed(1),d>3.5&&mx<1.35);
 const b0=Math.abs(be(s));jed(s,1.5,()=>U({g:.3}),{Z});zk('  po povolení volantu se srovná (° z '+(b0*57.3).toFixed(0)+')',(Math.abs(be(s))*57.3).toFixed(0),Math.abs(be(s))<.12)}
// bez ruční se auto samo do smyku nedostane
{const s=novy({vx:12});let m=0;jed(s,5,t=>U({g:1,z:Math.floor(t*1.5)%2?1:-1}),{sleduj:s=>{m=Math.max(m,Math.abs(be(s)))}});zk('kličkování na plyn bez smyku (°)',(m*57.3).toFixed(0),m<.35)}
// stejné chování při 60 a 20 snímcích
for(const [n,f] of [['slalom',t=>U({g:1,z:Math.sin(t*1.7)})],['smyk',t=>U({g:1,z:t<.7?1:.5,ru:t>.2&&t<.75?1:0})],['brzdění v zatáčce',t=>U({g:t<2?1:0,b:t>2.5?.8:0,z:t>2?.6:0})]]){const a=novy({vx:8}),b=novy({vx:8});jed(a,4,f,{dt:1/60});jed(b,4,f,{dt:1/20});const d=Math.hypot(a.x-b.x,a.z-b.z);zk('60 a 20 sn./s, '+n+' (m)',d.toFixed(3),d<.05)}
// volný test hustoty kroku: 1/60 a 1/120 se nesmí rozejít
{const f=t=>U({g:1,z:Math.sin(t*1.7)}),a=novy({vx:8}),b=novy({vx:8});jed(a,4,f,{dt:1/60});jed(b,4,f,{dt:1/120});const d=Math.hypot(a.x-b.x,a.z-b.z);zk('krok 1/60 a 1/120 (m)',d.toFixed(2),d<1)}
// zeď z = -10 (vlevo ve směru jízdy)
const rohy=(x,z,r)=>{const c=Math.cos(r),n=-Math.sin(r),o=[];for(const a of[-2.25,-1.1,0,1.1,2.25])for(const b of[-.9,.9])o.push([x+c*a+n*b,z+n*a-c*b]);return o};
const volne=(x,z,r)=>rohy(x,z,r).every(p=>p[1]>-10),dotyk=(x,z,r)=>{const p=rohy(x,z,r).filter(p=>p[1]<=-10);if(!p.length)return null;const q=p.reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]).map(v=>v/p.length);return[0,1,...q]};
for(const u of[15,30,60,90]){const a=u/57.3,s=novy({r:a,vx:14*Math.cos(a),vz:-14*Math.sin(a),z:-3});let m=0;const I=jed(s,2.5,()=>U({g:u<80?.6:0}),{volne,dotyk,sleduj:s=>{if(!volne(s.x,s.z,s.r))m=1}}),v=V(s);zk('zeď pod '+u+'°: náraz '+I.toFixed(1)+' m/s, pak '+(v*3.6).toFixed(0)+' km/h, x '+s.x.toFixed(0),'',!m&&(u<=30?v>6&&s.x>18:true)&&(u<80||v<5))}
// od zdi se dá odjet dopředu s volantem i couvat
{const s=novy({r:0,z:-9.06});jed(s,3,()=>U({g:1,z:-1}),{volne,dotyk});zk('rozjezd od zdi, vzdálenost (m)',(s.z+10).toFixed(1),s.z>-6);const t=novy({r:Math.PI/2,z:-7.7});jed(t,3,()=>U({b:1,z:1}),{volne,dotyk});zk('couvání čelem od zdi (m)',(t.z+10).toFixed(1),t.z>-5)}
// hmotnost
{const a={x:0,z:0,vx:10,vz:0,w:0},b={x:4,z:0,vx:0,vz:0,w:0};razDvou(a,AUTO_,b,KAMION_,-1,0,2,0);const k=b.vx;zk('náraz do kamionu: auto '+a.vx.toFixed(1)+', kamion '+k.toFixed(1),'',a.vx<0&&k>0&&k<3);const c={x:0,z:0,vx:10,vz:0,w:0},d={x:4,z:0,vx:0,vz:0,w:0};razDvou(c,AUTO_,d,AUTO_,-1,0,2,0);zk('náraz do osobního: '+c.vx.toFixed(1)+' a '+d.vx.toFixed(1),'',Math.abs(c.vx+d.vx-10)<1e-6&&d.vx>5)}
console.log(zle?'fyzika: '+zle+' chyb':'fyzika v pořádku');process.exit(zle?1:0);
