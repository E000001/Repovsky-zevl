// Sestaví web/sim.js a web/index.html ze src/. Moduly sdílejí jeden blokový scope, pořadí určuje src/poradi.json.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {transform} from 'esbuild';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),P=JSON.parse(fs.readFileSync(R+'/src/poradi.json'));
const na=fs.readdirSync(R+'/src').filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)),chybi=na.filter(f=>!P.includes(f));if(chybi.length)throw Error('modul není v poradi.json: '+chybi);
let s='{\n';for(const n of P)s+=`// ==== ${n}.js\n`+fs.readFileSync(`${R}/src/${n}.js`,'utf8')+'\n';s+='}\n';
fs.writeFileSync(R+'/web/sim.dev.js',s);
try{const o=await transform(s,{loader:'js',target:'es2022',minifyWhitespace:true,minifySyntax:true,charset:'utf8'});fs.writeFileSync(R+'/web/sim.js',o.code);fs.copyFileSync(R+'/src/index.html',R+'/web/index.html');console.log('sim.js',(o.code.length/1024|0)+' kB,',P.length,'modulů')}
catch(e){for(const q of e.errors||[]){let l=q.location?.line||0,m='';for(const x of s.split('\n').slice(0,l))if(x.startsWith('// ==== ')){m=x.slice(8);l=q.location.line-s.split('\n').indexOf(x)-1}console.error(`${m}:${l} ${q.text}`)}process.exit(1)}
