// hra po načtení: rovnou volná procházka v dnešní obci, bez nabídky a bez návrhu; ukazatele se nepřekrývají a je jich málo
module.exports=(jm,o)=>require('./pomoc.cjs')(async(p,sn)=>{
const e=(f,a)=>p.evaluate(f,a),mob=!!o.mob;
await e(()=>{window.requestAnimationFrame=()=>0;window.IDS=['#hs','#hm','#hmap','#hryc','#smer','#hzpr','#sila','#koule','#kos [data-s=n]','#kos [data-s=l]','#kos [data-s=p]','#kos [data-s=d]','#hrad','#gest'];
window.bloky=()=>IDS.map(q=>[q,document.querySelector(q)]).filter(([,x])=>x&&x.offsetParent!==null&&x.offsetWidth&&getComputedStyle(x).visibility!='hidden').map(([n,x])=>[n,x.getBoundingClientRect()]).filter(q=>q[1].width&&q[1].height);
window.stavHud=()=>{const B=bloky(),o=[];B.forEach(([n,a],i)=>{if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1)o.push(n+' ven');B.slice(i+1).forEach(([m,b])=>{if(!/kos.*kos/.test(n+m)&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.push(n+' x '+m)})});return'prekryv '+(o.join('; ')||'zadny')+', zakryto '+(B.reduce((s,[,r])=>s+r.width*r.height,0)/innerWidth/innerHeight*100).toFixed(1)+' %'}});
if(process.env.STARE)await e(()=>{sim.hraStart();document.querySelector('#pu [data-u=v]').click()});
console.log('rovnou chuze',await e(()=>!!sim.hra&&!sim.hra.au&&!sim.hra.let&&$_('pan').hidden&&$_('pauza').hidden&&document.body.classList.contains('hra')));
await e(()=>{st(1);sim.kouleKrok?.(.03)});await sn(jm+'1');console.log('chuze:',await e(()=>stavHud()));
await e(()=>{if(!window.krk)krk=0});
console.log('jde',await e(()=>{const h=sim.hra,a=h.px,b=h.pz;sim.kl.KeyW=1;st(2);pust();return Math.hypot(h.px-a,h.pz-b)>2}));
// slovo návrh nikde vidět není, ani po N a v nabídkách
console.log('úvod bez doporučení',await e(()=>{const V=q=>getComputedStyle(document.querySelector(q)).display;const c=document.body.className;document.body.className='';const r=['#info','#mista','#zn'].every(q=>V(q)=='none')&&/ČÚZK.*MakeHuman.*elevenlabs/.test(document.getElementById('zdr').textContent);document.body.className=c;return r}));
console.log('navrh nikde',await e(()=>{const T=()=>document.body.innerText;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyN'}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyN'}));st(.3);let t=T();$_('ubtn').click();t+=T();$_('ubtn').click();const s=t.match(/.{0,30}(návrh|po úpravách|razítk).{0,30}/i);return !s||s[0]}));
await e(()=>{$_('ubtn').click();document.querySelector('#pu [data-u="0"]').click();st(1.5);if(!sim.hra.au)kAutu();st(1);sim.kouleKrok?.(.03)});await sn(jm+'2');console.log('auto:',await e(()=>stavHud()+' | '+bloky().map(q=>q[0]).join(' ')));
await e(()=>{stuj();sim.akce();sim.hra.zpr='Vystup tady a vejdi do kruhu u domu';sim.hra.zt=9;st(.5);sim.kouleKrok?.(.03)});await sn(jm+'3');console.log('ukol:',await e(()=>stavHud()));
if(!process.env.STARE){const b=p.locator('#hmen');if(mob)await b.tap();else await b.click();const a=await e(()=>!$_('pauza').hidden&&!!sim.hra.pauza);await sn(jm+'4');await p.locator('[data-p=dal]').click();console.log('menu',a,await e(()=>$_('pauza').hidden&&!sim.hra.pauza))}
await e(()=>{sim.hraKonec();sim.krok(.03,1)});await p.waitForTimeout(300);await sn(jm+'5');console.log('shora',await e(()=>{const r=q=>document.querySelector(q).getBoundingClientRect();return r('#hl').height<60&&!sim.hra}));
},{...o,adresa:'/'});
if(require.main===module)module.exports('sta',{});
