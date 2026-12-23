// telefon na šířku: levý palec pohyb, pravý akce, oba zároveň (skutečné dotyky)
const M=process.env.MALY;require('./pomoc.cjs')(async(p,sn)=>{const c=await p.context().newCDPSession(p);
await p.evaluate(()=>{document.body.classList.add('dotyk');volne();window.requestAnimationFrame=()=>0;const h=sim.hra;h.px=104;h.pz=-8;h.pr=h.cr=1.57;h.pen=500;st(1);sim.kouleKrok(.03)});
const S=q=>p.evaluate(q=>{const r=document.querySelector(q).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}},q),A=await S('#koule'),B=await S('#koule2 canvas');
const T=(t,P)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:P.map(([x,y,id])=>({x,y,id}))}),L=[A.x,A.y-A.w*.4,1],R=(x,y)=>[B.x+x*B.w*.4,B.y-y*B.w*.4,2],kr=(s)=>p.evaluate(s=>{for(let i=0;i<s*30;i++){if($_('pan').hidden)sim.hraKrok(1/30);sim.kouleKrok(1/30)}const h=sim.hra;return{v:h.v,vys:h.vys,px:h.px,pz:h.pz,ge:h.ge?.k,g:document.body.classList.contains('gesta'),kl:Object.keys(sim.kl).join(),au:!!h.au,akt:h.akt?.nazev,rad:sim.radS?.(),beh:sim.dru.beh}},s);
const pis=(n,v,x='')=>console.log(n,!!v,x),texty=()=>p.evaluate(()=>[...document.querySelectorAll('#koule2 b:not([hidden])')].map(b=>b.textContent).join('|'));
const prekryv=()=>p.evaluate(()=>{const e=['#hs','#hm','#hmap','#hryc','#hrad','#smer','#koule','#koule2 canvas',...['n','d','l','p'].map(s=>'#koule2 [data-s='+s+']'),'#gest','#hzpr'].map(q=>[q,document.querySelector(q)]).filter(([,x])=>x&&x.offsetParent!==null&&x.offsetWidth&&getComputedStyle(x).visibility!='hidden').map(([n,x])=>[n,x.getBoundingClientRect()]),o=[];e.forEach(([n,a],i)=>{if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1)o.push(n+' ven');e.slice(i+1).forEach(([m,b])=>{if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.push(n+' x '+m)})});return o.join('; ')||'zadny'});
console.log('popisky pesky',await texty(),'| prekryv',await prekryv());await sn('dk1'+(M||''));
let s;await T('touchStart',[L]);s=await kr(.5);const v0=s.v;await T('touchStart',[L,R(0,0)]);await T('touchMove',[L,R(0,1)]);s=await kr(.15);pis('jde a skace',s.v>1&&s.vys>.1,s.v.toFixed(1));await kr(.3);await T('touchEnd',[R(0,1)]);s=await kr(1);pis('po pusteni nic nedrzi',!s.kl&&s.v>1,s.kl);
await T('touchMove',[L]);await T('touchStart',[L,R(0,0)]);await T('touchMove',[L,R(1,0)]);await kr(.1);await T('touchEnd',[R(1,0)]);s=await kr(.6);pis('svihnuti zamkne beh',s.beh==1&&s.v>5.9,s.v.toFixed(1));
await T('touchEnd',[]);s=await kr(.6);pis('zastaveni beh odemkne',!s.beh&&!s.kl&&s.v<.2,s.kl);
// gesto jedním tahem: koule doleva a dál na políčko
await T('touchStart',[R(0,0)]);await T('touchMove',[R(-1,0)]);s=await kr(.1);const g=s.g,G=await S('#gest [data-g="5"]');const pk=await prekryv();await sn('dk2'+(M||''));await T('touchMove',[[G.x,G.y,2]]);await T('touchEnd',[]);s=await kr(.5);pis('gesto jednim tahem',g&&s.ge=='tanec'&&!s.g,'prekryv '+pk);
await T('touchStart',[R(0,0)]);await T('touchMove',[R(-1,0)]);await kr(.1);await T('touchEnd',[]);s=await kr(.1);const G1=await S('#gest [data-g="0"]');await T('touchStart',[[G1.x,G1.y,2]]);await T('touchEnd',[]);await p.waitForTimeout(150);const s2=await kr(.2);pis('gesto dvema tukanimi',s.g&&s2.ge=='mav',s2.ge);
// auto: ťuknutí nastoupí, dolů ruční brzda, ťuknutí vystoupí
await p.evaluate(()=>{const h=sim.hra,m=sim.stoji.find(q=>q.userData.moje)||sim.stoji[0];h.ge=null;h.px=m.position.x+Math.sin(m.rotation.y)*2.1;h.pz=m.position.z+Math.cos(m.rotation.y)*2.1});await kr(.3);
await T('touchStart',[R(0,0)]);await kr(.1);await T('touchEnd',[]);s=await kr(.3);pis('tuknuti nastoupi',s.au);console.log('popisky auto',await texty(),'| prekryv',await prekryv());await sn('dk3'+(M||''));
await T('touchStart',[L,R(0,0)]);await T('touchMove',[L,R(0,-1)]);s=await kr(.2);pis('rucni brzda',s.kl=='Space',s.kl);await T('touchEnd',[]);s=await kr(1.5);pis('brzda pustena',!s.kl);
await p.evaluate(()=>{const h=sim.hra;h.vx=h.vz=0});await T('touchStart',[R(0,0)]);await kr(.1);await T('touchEnd',[]);s=await kr(.2);pis('tuknuti vystoupi',!s.au);
// basket: držení středu natahuje střelu, konec je doleva
await p.evaluate(()=>{const h=sim.hra;h.px=76;h.pz=-172});s=await kr(.5);console.log('popisky hra',s.akt,await texty());await T('touchStart',[R(0,0)]);s=await kr(0);const sp=s.kl;await kr(.4);await sn('dk4'+(M||''));await T('touchEnd',[]);s=await kr(.3);pis('drzeni strili',sp=='Space'&&!s.kl&&s.akt);await T('touchStart',[R(0,0)]);await T('touchMove',[R(-1,0)]);await T('touchEnd',[]);s=await kr(.2);pis('konec doleva',!s.akt);
// na výšku zůstávají tlačítka
await p.setViewportSize({width:390,height:844});pis('na vysku tlacitka',await p.evaluate(()=>!$_('koule2').offsetWidth&&$_('dot').offsetWidth));
},M?{mob:1,w:568,h:320}:{mob:1,w:844,h:390});
