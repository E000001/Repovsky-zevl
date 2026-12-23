// gesta: pozvat na pivko, dojít s hostem k Radnici a dát rundu; zahrát si; tanec, rozloučení, děti, nabídka a klávesy
require('./pomoc.cjs')(async(p,sn)=>{
await p.evaluate(()=>{sim.cas(15);$_('cas').value=15;volne();sim.stav(true);st(3);sim.hra.pen=1000;window.kl=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c,key:'ě'}));
// najde člověka, který neodmítne, a postaví hráče k němu
window.k=(f=()=>1)=>{for(let j=0;j<30;j++){const q=k1(f);if(q)return q;sim.hra.px=118;sim.hra.pz=24;st(4)}};
window.k1=f=>{const h=sim.hra;for(let i=0;i<sim.lide.length;i++){const q=sim.lide[i];if(i%6==5||!(q.wx<1e8)||q.jdes||q.sedi||!f(q))continue;for(let a=0;a<6.3;a+=.5){const x=q.wx+Math.cos(a)*2.5,z=q.wz+Math.sin(a)*2.5;if(sim.pesVolno(x,z)&&Math.hypot(x-sim.KRAMB[0],z-sim.KRAMB[1])>7&&!sim.lide.some(w=>w!==q&&Math.hypot(w.wx-x,w.wz-z)<3.4)){h.px=x;h.pz=z;h.cr=h.pr=Math.atan2(-(q.wz-z),q.wx-x);return q}}}}});
console.log(await p.evaluate(()=>{const h=sim.hra,o=[];const q=k(q=>q.volny&&q.wz>0);if(!q)return 'nikdo';kl('Digit2');st(1.6);window.Q=q;h.cr+=.5;st(.1);return 'pozvan '+!!q.jdes+' '+h.zpr}));await sn('gesta1');
console.log(await p.evaluate(()=>{const h=sim.hra,q=Q;let m=0;for(const[x,z]of[[104,-10],[104,-31]]){z>-20?pesky(x,z,{r:2}):jdi(x,z,{r:1.2,max:40});m=Math.max(m,Math.hypot(q.wx-h.px,q.wz-h.pz))}const a='cestou nejdal '+m.toFixed(1)+' m '+(m<12);window.M=a;const[X,Z]=sim.HOSP;jdi(X+3.2,Z,{r:.8,max:20});st(2);return a+' host u hrace '+Math.hypot(q.wx-h.px,q.wz-h.pz).toFixed(1)}));await sn('gesta2');
console.log(await p.evaluate(()=>{const h=sim.hra,[X,Z]=sim.RADV;jdi(...sim.TERB(-.8,8),{r:.6,max:25});jdi(...sim.TERB(-.8,3),{r:.6,max:15});jdi(X,Z,{r:.3,max:20,kdy:()=>sim.dum});const uvn=!!sim.dum,part=sim.dum?.parta.length;sim.hospoda();const b=$_('pu').querySelector('button'),t=b?.textContent||'',c=h.pen;b?.click();const o='runda '+t.slice(0,24)+' zaplaceno '+(c-h.pen)+' '+(c-h.pen==110&&Q.runda==1);$_('pu').querySelector('[data-n=x]')?.click();sim.rdVen();st(12);return 'uvnitr '+uvn+' s hostem '+part+' '+(uvn&&part==1)+'\n'+o+'\nhost zustal '+(Math.hypot(Q.wx-97,Q.wz+31.5)<9)}));
console.log(await p.evaluate(()=>{const h=sim.hra,o=[];h.prom=0;
let q=k();kl('Digit4');st(1.6);o.push('jde se mnou '+!!q.jdes);st(.5);kl('Digit7');st(1.6);o.push('rozlouceni '+!q.jdes);
q=k();kl('Digit3');st(1.6);const j=!!q.jdes;h.px=60;h.pz=-120;st(6);o.push('zahrat '+j+' dojde sam '+(q.jdes?.sam==1)+' '+q.kam+' na hristi '+(Math.hypot(q.wx-47,q.wz+173)<12));
q=k();kl('Digit6');st(3);o.push('tanec '+(h.ge?.k=='tanec')+' pridali se '+sim.lide.filter(w=>w.ge?.k=='tanec').length);sim.kl.KeyW=1;st(1);pust();o.push('chuze tanec ukonci '+!h.ge);
// děti s cizím nejdou a hospoda ráno taky ne
h.px=91;h.pz=-52;const L=sim.lide.splice(0);st(.3);kl('Digit4');st(1.6);o.push('deti nejdou '+(sim.mluvi&&sim.deti.includes(sim.mluvi)));sim.lide.push(...L);
sim.cas(7);$_('cas').value=7;st(1);q=k();if(q){kl('Digit2');st(1.6);o.push('rano odmitne '+!q.jdes)}
kl('KeyG');o.push('nabidka '+(getComputedStyle($_('gest')).display=='flex')+' '+$_('gest').children.length);return o.join('\n')}));await sn('gesta3');
console.log(await p.evaluate(()=>{$_('gest').children[0].click();return 'klik '+(sim.hra.ge?.k=='mav')+' zavre '+(getComputedStyle($_('gest')).display=='none')}));
await p.evaluate(()=>{const h=sim.hra;if(h.akt)sim.konecAkt();sim.cas(15);$_('cas').value=15;h.px=118;h.pz=24;h.pr=0;h.cr=2.3;h.cp=.1;h.ct=0;h.ge=null;kl('Digit6');st(2.6)});await sn('gesta4');
});
