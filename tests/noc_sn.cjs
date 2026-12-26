// node tests/noc_sn.cjs výstup.jpg [sloupců] < kód stránky; v kódu snap(popis) vyfotí herní kameru, foto(x,y,z,X,Y,Z,fov) libovolný pohled (y nad terénem), vrácená hodnota se vypíše
const fs=require('fs'),{execFileSync}=require('child_process'),kod=fs.readFileSync(0,'utf8'),out=process.argv[2];
const OUT=__dirname+'/out';fs.mkdirSync(OUT,{recursive:true});
require('./pomoc.cjs')(async p=>{
 await p.evaluate(()=>{window.OBR=[];const v=()=>{sim.cam.updateMatrixWorld();sim.ren.render(sim.dum?sim.dum.sc:sim.scene,sim.cam);return sim.ren.domElement.toDataURL('image/jpeg',.85)};
  window.snap=t=>OBR.push([t||'',v()]);
  window.kroky=(n,f)=>{for(let i=0;i<n;i++){sim.hraKrok(1/60);if(i%3==2)sim.krok(.05,window.T0+=.05);if(f&&f(i))return i}};
  window.foto=(x,y,z,X,Y,Z,f=55,t)=>{const c=sim.cam,d=sim.dum;const o=[c.position.clone(),c.quaternion.clone(),c.fov];if(d){c.position.set(d.ox+x,d.y+y,d.oz+z);c.up.set(0,1,0);c.lookAt(d.ox+X,d.y+Y,d.oz+Z)}else{c.position.set(x,sim.vyska(x,z)+y,z);c.up.set(0,1,0);c.lookAt(X,sim.vyska(X,Z)+Y,Z)}c.fov=f;c.updateProjectionMatrix();snap(t);c.position.copy(o[0]);c.quaternion.copy(o[1]);c.fov=o[2];c.updateProjectionMatrix()};
  volne();sim.cas(13)});
 await p.waitForTimeout(+process.env.CEKEJ||2500);
 console.log(JSON.stringify(await p.evaluate(k=>new Function(k)(),kod)));
 const O=await p.evaluate(()=>OBR);if(O.length){const d=fs.mkdtempSync(OUT+'/sn');const a=[];O.forEach(([t,u],i)=>{const f=d+'/'+String(i).padStart(2,'0')+'.jpg';fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));a.push('-label',i+' '+t,f)});execFileSync('montage',[...a,'-tile',(process.argv[3]||3)+'x','-geometry',(process.env.G||'640x410')+'+2+2',out]);fs.rmSync(d,{recursive:true})}
},{w:1000,h:640});
