// telefon na šířku: levý palec pohyb, pravý čtyři tlačítka do kosočtverce, oba zároveň (skutečné dotyky)
const M=process.env.MALY;require('./pomoc.cjs')(async(p,sn)=>{const c=await p.context().newCDPSession(p);
await p.evaluate(()=>{document.body.classList.add('dotyk');volne();window.requestAnimationFrame=()=>0;const h=sim.hra;h.px=104;h.pz=-8;h.pr=h.cr=1.57;h.pen=500;st(1);sim.kouleKrok(.03)});
const S=q=>p.evaluate(q=>{const r=document.querySelector(q).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}},q),A=await S('#koule');
const T=(t,P)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:P.map(([x,y,id])=>({x,y,id}))}),L=[A.x,A.y-A.w*.4,1],Q=s=>S('#kos [data-s='+s+']').then(q=>[q.x,q.y,2]),kr=(s)=>p.evaluate(s=>{for(let i=0;i<s*30;i++){if($_('pan').hidden)sim.hraKrok(1/30);sim.kouleKrok(1/30)}const h=sim.hra;return{v:h.v,vys:h.vys,px:h.px,pz:h.pz,ge:h.ge?.k,g:document.body.classList.contains('gesta'),kl:Object.keys(sim.kl).join(),au:!!h.au,akt:h.akt?.nazev,rad:sim.radS?.(),beh:sim.kos.beh}},s);
const pis=(n,v,x='')=>console.log(n,!!v,x),texty=()=>p.evaluate(()=>[...document.querySelectorAll('#kos button:not([hidden])')].map(b=>b.textContent).join('|'));
const prekryv=()=>p.evaluate(()=>{const e=['#hs','#hm','#hmap','#hryc','#hrad','#smer','#koule',...['n','d','l','p'].map(s=>'#kos [data-s='+s+']'),'#gest','#hzpr'].map(q=>[q,document.querySelector(q)]).filter(([,x])=>x&&x.offsetParent!==null&&x.offsetWidth&&getComputedStyle(x).visibility!='hidden').map(([n,x])=>[n,x.getBoundingClientRect()]),o=[];e.forEach(([n,a],i)=>{if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1)o.push(n+' ven');e.slice(i+1).forEach(([m,b])=>{if(!/kos.*kos/.test(n+m)&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.push(n+' x '+m)})});return o.join('; ')||'zadny'});
console.log('popisky pesky',await texty(),'| prekryv',await prekryv());await sn('dk1'+(M||''));
pis('kosoctverec',await p.evaluate(()=>{const[n,l,q,d]=['n','l','p','d'].map(s=>{const r=document.querySelector('#kos [data-s='+s+']').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.width]}),D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);return n[2]>=48&&[[n,l],[n,q],[d,l],[d,q]].every(([a,b])=>Math.abs(D(a,b)-D(n,l))<1&&D(a,b)>a[2]+8)&&n[1]<l[1]&&l[0]<n[0]}));
let s,q;const tuk=async(k,d=.1)=>{q=await Q(k);await T('touchStart',[q]);const a=await kr(d);await T('touchEnd',[]);return a};
q=await Q('p');await T('touchStart',[L]);await kr(.5);await T('touchStart',[L,q]);s=await kr(.15);pis('jde a skace',s.v>1&&s.vys>.1,s.v.toFixed(1));await kr(.3);await T('touchEnd',[q]);s=await kr(1);pis('po pusteni nic nedrzi',!s.kl&&s.v>1,s.kl);
q=await Q('l');await T('touchStart',[L,q]);await kr(.1);await T('touchEnd',[q]);s=await kr(.6);pis('tuknuti zamkne beh',s.beh==1&&s.v>5.9,s.v.toFixed(1));
await T('touchEnd',[]);s=await kr(.6);pis('zastaveni beh odemkne',!s.beh&&!s.kl&&s.v<.2,s.kl);
await tuk('n');s=await kr(.1);const pk=await prekryv();await sn('dk2'+(M||''));const G=await S('#gest [data-g="0"]');await T('touchStart',[[G.x,G.y,2]]);await T('touchEnd',[]);await p.waitForTimeout(150);const s2=await kr(.2);pis('gesto',s.g&&s2.ge=='mav'&&!s2.g,'prekryv '+pk);
// auto: Akce nastoupí, Ruční drží jen po dobu stisku, Vystup vystoupí
await p.evaluate(()=>{const h=sim.hra,m=sim.stoji.find(q=>q.userData.moje)||sim.stoji[0];h.ge=null;h.px=m.position.x+Math.sin(m.rotation.y)*2.1;h.pz=m.position.z+Math.cos(m.rotation.y)*2.1});await kr(.3);
await tuk('d');s=await kr(.3);pis('nastoupi',s.au);console.log('popisky auto',await texty(),'| prekryv',await prekryv());await sn('dk3'+(M||''));
q=await Q('p');await T('touchStart',[L,q]);s=await kr(.2);pis('rucni brzda',s.kl=='Space',s.kl);await T('touchEnd',[]);s=await kr(1.5);pis('brzda pustena',!s.kl);
await p.evaluate(()=>{const h=sim.hra;h.vx=h.vz=0});await tuk('d');s=await kr(.2);pis('vystoupi',!s.au);
// basket: držení natahuje střelu
await p.evaluate(()=>{const h=sim.hra;h.px=76;h.pz=-172});s=await kr(.5);console.log('popisky hra',s.akt,await texty());q=await Q('p');await T('touchStart',[q]);s=await kr(0);const sp=s.kl;await kr(.4);await sn('dk4'+(M||''));await T('touchEnd',[]);s=await kr(.3);pis('drzeni strili',sp=='Space'&&!s.kl&&s.akt);await tuk('d');s=await kr(.2);pis('konec',!s.akt);
// stisk při otevření nabídky nezůstane viset
q=await Q('p');await T('touchStart',[q]);await p.evaluate(()=>{$_('ubtn').click()});s=await kr(.1);await T('touchEnd',[]);await p.evaluate(()=>{$_('ubtn').click()});s=await kr(.2);pis('nabidka pusti',!s.kl,s.kl);
},M=='v'?{mob:1,w:390,h:844}:M?{mob:1,w:568,h:320}:{mob:1,w:844,h:390});
