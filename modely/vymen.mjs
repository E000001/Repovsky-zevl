// Vymění v zabaleném web/vozy.json jen některá vozidla: node modely/vymen.mjs <vozy.json z vozy.py a zmensi_dalku.mjs> <druh,druh>
import fs from 'fs';import path from 'path';import vm from 'vm';import {fileURLToPath} from 'url';import {zabal} from '../tools/zabal.mjs';
const K=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),[,,NOVY,DR]=process.argv,W=K+'/web/vozy.json';
const {rozbal}=vm.runInNewContext(fs.readFileSync(K+'/src/balik.js','utf8')+';({rozbal})',{bajty:s=>new Uint8Array(Buffer.from(s,'base64')),Uint8Array,Uint16Array,DataView,Error,Array});
const cti=f=>{const j=JSON.parse(fs.readFileSync(f)),b=Buffer.from(rozbal(j)),n=b.readUInt32LE(0);return{b,o:4+n,h:JSON.parse(b.subarray(4,4+n))}};
const A=cti(W),B=cti(NOVY),H={},V=[];let off=0;const dej=(z,i,l)=>{const p=(4-l%4)%4,r=off;V.push(z.b.subarray(z.o+i,z.o+i+l),Buffer.alloc(p));off+=l+p;return r};
for(const k in A.h){const z=DR.split(',').includes(k)?B:A,h=z.h[k];H[k]={...h,a:A.h[k].a,v:dej(z,h.v,h.n*36),i:dej(z,h.i,h.t*6),d:h.d.map(e=>({i:dej(z,e.i,e.t*6),t:e.t}))}}
let s=JSON.stringify(H);s=s.padEnd(Math.ceil(s.length/4)*4);const c=Buffer.alloc(4);c.writeUInt32LE(s.length);
const r=JSON.stringify(zabal(Buffer.concat([c,Buffer.from(s),...V])));console.log('vozy.json',fs.statSync(W).size,'→',r.length);fs.writeFileSync(W,r);
