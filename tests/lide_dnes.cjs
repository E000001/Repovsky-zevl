// dnešní obec: na návsi a u Radnice je pořád někdo k zastižení, nikdo nepostává na silnici ani ve zdi
require('./pomoc.cjs')(async(p,sn)=>{
console.log(await p.evaluate(()=>{const h=sim.hra,o=[],S=[h.px,h.pz],_=(window.START=[h.px,h.pz,h.cr]),K=(a,b,c,d)=>Math.hypot(a-c,b-d);h.casStoji=1;
 const L=()=>sim.lide.filter(l=>l.volny&&l.wx<1e8),u=(x,z,r)=>L().filter(l=>K(l.wx,l.wz,x,z)<r).length,g=sim.graf;
 const osa=(x,z)=>{let m=99;g.N.forEach((q,i)=>{for(const w of g.N)if(w!==q&&K(q[0],q[1],w[0],w[1])<6.5){const a=w[0]-q[0],b=w[1]-q[1],t=Math.max(0,Math.min(1,((x-q[0])*a+(z-q[1])*b)/(a*a+b*b)));m=Math.min(m,K(x,z,q[0]+a*t,q[1]+b*t))}});return m};
 for(const c of [8,12,15,20]){sim.cas(c);document.getElementById('cas').value=c;for(const l of sim.lide)l.cek=Math.min(l.cek||0,Math.random()*6);st(40);let nA=99,nR=99,zed=0,sil=0,n=0;st(60,i=>{if(i%30)return;nA=Math.min(nA,u(...S,32));nR=Math.min(nR,u(97,-31.5,13));for(const l of L()){n++;if(!sim.volno(l.wx,l.wz))zed++;if(!(l.rych>.2)&&K(l.wx,l.wz,...S)<45&&osa(l.wx,l.wz)<2.5)sil++}});
  o.push(c+' h naves nejmene '+nA+' radnice nejmene '+nR+' ve zdi '+zed+' stoji na silnici '+sil+' z '+n+' '+(nA>=2&&nR>=1&&!zed&&sil/n<.01))}
 return o.join('\n')}));
await p.evaluate(()=>{const h=sim.hra;sim.cas(15);document.getElementById('cas').value=15;[h.px,h.pz,h.cr]=window.START;h.pr=h.cr;h.co=0;h.ct=0;st(2)});await sn('lide_naves');
console.log('ze startu videt',await p.evaluate(()=>{const c=sim.cam,V=new THREE.Vector3();const n=sim.lide.filter(l=>{if(!(l.wx<1e8))return;V.set(l.wx,c.position.y-1,l.wz).project(c);return V.z<1&&Math.abs(V.x)<1&&Math.hypot(l.wx-c.position.x,l.wz-c.position.z)<45}).length;return n+' '+(n>=2)}));
await p.evaluate(()=>{const h=sim.hra;h.px=105;h.pz=-24;h.cr=h.pr=Math.atan2(7.5,-8);h.co=0;h.ct=0;st(2)});await sn('lide_radnice');
// pozvání na pivko od zvoničky
console.log('pozvani',await p.evaluate(()=>{const h=sim.hra,l=sim.lide.filter(l=>l.volny&&l.wx<1e8&&l.kam=='zvon').sort((a,b)=>Math.hypot(a.wx-99,a.wz+3)-Math.hypot(b.wx-99,b.wz+3))[0];h.px=l.wx+2;h.pz=l.wz;h.pr=h.cr=Math.PI;st(.5);/* každý šestý schválně odmítne (řídí), pak se zve další; nikdo jiný odmítnout nesmí */const odm=q=>q.odm>0&&sim.lide.indexOf(q)%6==5;let ok=true;for(let i=0;i<4&&ok&&!sim.lide.some(q=>q.jdes);i++){const n=sim.lide.filter(odm).length;dispatchEvent(new KeyboardEvent('keydown',{code:'Digit2'}));st(3);ok=sim.lide.some(q=>q.jdes)||sim.lide.filter(odm).length>n}return ok&&sim.lide.some(q=>q.jdes)}));
},{adresa:'/'});
