import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';await S.ready;
// Jemná postava pro editor: hlava beze ztráty, tělo zjednodušené; každý typ má vlastní soubor d<typ>.json zabalený jako postavy.json.
import {zabal} from '../tools/zabal.mjs';
const [,,D,T]=process.argv,ST=16;
for(const t of T.split(',')){const hlav={},buf=[];let off=0;const pis=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);const p=(4-b.length%4)%4;buf.push(b,Buffer.alloc(p));const o=off;off+=b.length+p;return o};
 const j=JSON.parse(fs.readFileSync(`${D}/d${t}.json`)),rd=(e,A)=>{const b=fs.readFileSync(`${D}/d${t}.${e}`);return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},V=rd('v',Float32Array),I=rd('i',Uint32Array),n=V.length/ST;
 const P=new Float32Array(n*3),A=new Float32Array(n*5),lock=new Uint8Array(n);for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*3+k]=V[i*ST+k];A[i*5+k]=V[i*ST+12+k]}A[i*5+3]=V[i*ST+10];A[i*5+4]=V[i*ST+11];lock[i]=V[i*ST+6]>.3?1:0}
 let H=0;for(let i=0;i<I.length;i+=3)if(lock[I[i]]&&lock[I[i+1]]&&lock[I[i+2]])H++;
 const L=[];for(const c of [H+7000]){let[x,e]=S.simplifyWithAttributes(I,P,3,A,5,[.35,.35,.35,.6,.6],lock,c*3,.05,['Permissive']);if(x.length>c*3*1.15)console.log(t,'jen',x.length/3,e);L.push(x)}
 const o={kl:j.kl,l:[]};for(const x of L){const m=new Map,q=[];for(const i of x){if(!m.has(i)){m.set(i,q.length);q.push(i)}}
  const N=q.length,p=new Int16Array(N*4),no=new Int8Array(N*4),uv=new Uint16Array(N*2),w=new Uint8Array(N*8),ix=new Uint16Array(x.length);
  q.forEach((i,k)=>{const v=V.subarray(i*ST,i*ST+ST);for(let a=0;a<3;a++){p[k*4+a]=Math.round(v[a]*16000);no[k*4+a]=Math.round(v[12+a]*127)}uv[k*2]=Math.round(Math.min(1,Math.max(0,v[10]))*65535);uv[k*2+1]=Math.round(Math.min(1,Math.max(0,v[11]))*65535);for(let a=0;a<6;a++)w[k*8+a]=Math.round(Math.min(1,Math.max(0,v[3+a]))*255);w[k*8+6]=v[15];w[k*8+7]=v[9]*255});
  for(let k=0;k<x.length;k++)ix[k]=m.get(x[k]);o.l.push({n:N,t:x.length/3,p:pis(p),no:pis(no),uv:pis(uv),w:pis(w),i:pis(ix)})}
 hlav[t]=o;console.log(t,o.l.map(q=>q.t+'/'+q.n).join(' '))
 const h=Buffer.from(JSON.stringify(hlav).padEnd(Math.ceil(JSON.stringify(hlav).length/4)*4)),c=Buffer.alloc(4);c.writeUInt32LE(h.length);const s=JSON.stringify(zabal(Buffer.concat([c,h,...buf])));fs.writeFileSync(`${D}/d${t}.json`,s);console.log('d'+t,s.length>>10,'kB')}
