// skutečné snímky smyčky: node tests/noc_real.cjs výstup.jpg hodina x,z,cr[,cp] …
const fs=require('fs'),{execFileSync}=require('child_process'),out=process.argv[2],hod=+process.argv[3],L=process.argv.slice(4);
const OUT=__dirname+'/out';fs.mkdirSync(OUT,{recursive:true});
require('./pomoc.cjs')(async p=>{const d=fs.mkdtempSync(OUT+'/re'),a=[];await p.evaluate(h=>{volne();sim.cas(h);sim.hra.casStoji=1},hod);let i=0;
 for(const s of L){await p.evaluate(s=>{const [x,z,r,cp=0]=s.split(',').map(Number),h=sim.hra;Object.assign(h,{px:x,pz:z,cr:r,pr:r,cp,ct:0,cd:4,cn:undefined,ky:undefined,vys:0,pv:0})},s);await p.waitForTimeout(3500);const f=d+'/'+i+++'.jpg';await p.screenshot({path:f,type:'jpeg',quality:85});a.push('-label',s,f)}
 execFileSync('montage',[...a,'-tile','2x','-geometry','800x512+2+2',out]);fs.rmSync(d,{recursive:true})});
