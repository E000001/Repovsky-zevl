// postup: uložení přes obnovení stránky, odemykání, razítka míst Dnes a Návrh, po pití žádná zakázka, první minuty
require('./pomoc.cjs')(async(p,sn,nacti)=>{
await p.evaluate(()=>sim.hraStart());await sn('postup_start');
console.log(await p.evaluate(()=>{const o=[],h=sim.hra,Z=[];volne();let z='';h.px=118;h.pz=8;for(const c of[[118,-14],[118,8]])jdi(...c,{r:1.5,max:12,kdy:()=>{if(h.zt>0&&h.zpr!=z)Z.push(z=h.zpr)}});st(40,()=>{if(h.zt>0&&h.zpr!=z)Z.push(z=h.zpr)});o.push('napoveda '+(Z.length>=3&&Z.some(t=>/Úkoly/.test(t)))+'\n   '+Z.join('\n   '));
 // místo 1 v obou stavech
 h.px=118;h.pz=27;sim.stav(true);st(3);sim.stav(false);st(3);o.push('razitko '+(sim.postup.mista[1]===3)+' '+h.zpr);sim.stav(true);
 o.push('zamceno pes '+(sim.ukol(6),!h.mise));sim.postup.hv[5]=3;sim.ukol(6);o.push('odemceno '+(h.mise?.i===6));
 sim.napij(.4);st(.2);o.push('opily '+!!h.mise+' '+$_('pt').textContent);$_('pan').hidden=true;sim.ukol(5);o.push('opily zacne '+!!h.mise);sim.postup.uloz();return o.join('\n')}));
await nacti();console.log(await p.evaluate(()=>{sim.hraStart();return 'ulozeno '+(sim.postup.hv[5]===3&&sim.postup.mista[1]===3)+' '+sim.povest()}));await sn('postup_nabidka');
},{adresa:'/?uvod&navrh'});
