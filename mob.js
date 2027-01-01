// mob.js – the phone layout: few buttons, one clear line for the goal, automatic aim, wider camera in portrait
'use strict';
if(touch){
 document.body.classList.add('mob');const T=$('touch');
 for(const id of['pp','rph','hpw'])T.append($(id));
 const mk=(id,t)=>{const e=document.createElement('div');e.id=id;e.className='b';e.textContent=t;T.append(e);return e};
 const med=mk('bmed','טיפול');med.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Ops.heal()});
 // the weapon button says what is in the hand and how much is left
 const sw=$('bswap');let k='';const act=$('bact');
 const t0=Bar.tick;Bar.tick=function(){t0.call(this);const w=P.w,s=w+'|'+P.ammo[w]+'|'+P.res[w]+'|'+(P.rl>0);if(s!=k){k=s;sw.innerHTML='';const a=document.createElement('b'),b=document.createElement('i');a.textContent=WEAP[w].n;b.textContent=w==7?'':P.rl>0?'טוען':`${P.ammo[w]} / ${P.res[w]}`;b.dir=P.rl>0?'rtl':'ltr';sw.append(a,b)}
  document.body.classList.toggle('scoped',!!WEAP[w].scope);act.style.display=act.classList.contains('hot')||P.car||RP.jail?'grid':'none';med.style.display=P.hp<P.max*.7&&P.med>0&&!P.car&&!P.dead?'grid':'none';
  if(!P.car&&w<7&&P.ammo[w]<=0&&P.res[w]>0&&!(P.rl>0))In.reload=true};
 // cycling skips bare hands while there is a gun
 const u0=P.update;P.update=function(dt){if(G.rp&&In.swap&&!(In.sel>=0)&&!RP.jail){const L=Bar.L.map(x=>x[0]).filter(w=>w!=7&&P.has[w]);if(L.length)In.sel=L[(L.indexOf(P.w)+1)%L.length]}return u0.call(this,dt)};
 // firing turns to the nearest enemy by itself
 const a0=Plan.aim;Plan.aim=function(dt){const o=In.ads;if(In.fire&&!P.car)In.ads=true;a0.call(this,dt);In.ads=o};
 // in portrait the picture is narrow, so the camera steps back and opens up
 const c0=Tps.cam;Tps.cam=function(j){this.far=innerWidth<innerHeight?1.55:1;return c0.call(this,j)};
}
// nobody from the crew may stand in front of the lens
{const d0=Crew.prototype.draw;Crew.prototype.draw=function(L){if(R.cam&&P.tps&&hyp(this.p[0]-R.cam[0],this.p[2]-R.cam[2])<1.7)return;return d0.call(this,L)}}
boot().catch(fail);
