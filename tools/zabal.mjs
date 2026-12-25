// node tools/zabal.mjs [soubor…]  Zmenší web/postavy.json a web/vozy.json z modely/*.py (base64 řetězec) na {z, k}: sloupce po složkách, rozdíly, deflate, base64.
// Rozbalí je rozbal() v src/nacteni.js zpátky na stejný binární soubor. Už zabalený soubor nechá být.
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {fileURLToPath} from 'url';
const W=path.join(path.dirname(fileURLToPath(import.meta.url)),'../web/');
export function zabal(b){const n=b.readUInt32LE(0),o=4+n,H=JSON.parse(b.subarray(4,o)),K=[[0,o,0,1]],V=[b.subarray(0,o)];
 // [začátek, prvků, druh, složek, …min a krok]: druh 0 bajty, 1 bajty s rozdílem, 2 šestnáctibitová čísla, 3 float zaokrouhlený na 16 bitů
 const sl=(z,p,d,c,q)=>{const O=Buffer.alloc(p*c*(d>1?2:1));let w=0;for(let j=0;j<c;j++){let m=0;for(let i=0;i<p;i++){let v=q?q[i*c+j]:d>1?b.readUInt16LE(z+(i*c+j)*2):b[z+i*c+j],r=v-m;m=v;if(d>1){r=((r&65535)<<16)>>16;r=(r<<1^r>>31)&65535;O[w+i]=r&255;O[w+p*c+i]=r>>8}else O[w+i]=r&255}w+=p}V.push(O)};
 const u16=(z,p,c)=>{K.push([z,p,2,c]);sl(z,p,2,c)},u8=(z,p,c)=>{K.push([z,p,1,c]);sl(z,p,1,c)};
 for(const k in H){const h=H[k];if(h.l){for(const l of h.l){u16(o+l.p,l.n,4);u8(o+l.no,l.n,4);u16(o+l.uv,l.n,2);u8(o+l.w,l.n,8);u16(o+l.i,l.t*3,1)}if(h.d)u16(o+h.d.i,h.d.t*3,1)}
  else{const z=o+h.v,q=new Uint16Array(h.n*9),M=[];for(let j=0;j<9;j++){let a=1e9,c=-1e9;for(let i=0;i<h.n;i++){const v=b.readFloatLE(z+(i*9+j)*4);a=Math.min(a,v);c=Math.max(c,v)}const s=(c-a)/(j>4&&j<8?1023:65535)||1;for(let i=0;i<h.n;i++)q[i*9+j]=Math.round((b.readFloatLE(z+(i*9+j)*4)-a)/s);M.push(a,s)}
   K.push([z,h.n,3,9,...M]);sl(z,h.n,3,9,q);u16(o+h.i,h.t*3,1);for(const e of h.d)u16(o+e.i,e.t*3,1)}}
 return{n:b.length,k:K,z:zlib.deflateRawSync(Buffer.concat(V),{level:9,memLevel:9}).toString('base64')}}
if(process.argv[1]===fileURLToPath(import.meta.url))for(const f of process.argv.length>2?process.argv.slice(2):['postavy.json','vozy.json']){const t=fs.readFileSync(W+f),s=JSON.parse(t);if(typeof s!='string'){console.log(f,'už je zabalený');continue}const r=JSON.stringify(zabal(Buffer.from(s,'base64')));fs.writeFileSync(W+f,r);console.log(f,t.length,'→',r.length)}
