// mind.js – how armed people think: react, take cover, peek, flank, fall back when hurt, search when the target is lost
'use strict';
const Mind={busy:0,
 // a spot near by that hides the body from the threat but lets a standing man shoot over or around it
 cover(e,t,flank){const c=centre(t),D0=hyp(e.p[0]-t.p[0],e.p[2]-t.p[2]),base=Math.atan2(e.p[0]-t.p[0],e.p[2]-t.p[2]);let b=null,m=1e9;
  for(let i=0;i<14;i++){const a=Math.random()*TAU,r=2+Math.random()*(flank?13:9),x=e.p[0]+Math.sin(a)*r,z=e.p[2]+Math.cos(a)*r,d=hyp(x-t.p[0],z-t.p[2]);if(d<7||d>42)continue;const y=hAt(x,z);if(Col.push([x,0,z],.45,y+.45,y+1.6))continue;
   const lo=!los([x,y+.75,z],c),hi=los([x,y+1.6,z],c);if(!lo&&!flank)continue;if(!los([e.p[0],e.p[1]+1,e.p[2]],[x,y+1,z]))continue;
   const ang=Math.abs(angDiff(Math.atan2(x-t.p[0],z-t.p[2]),base));let s=r*.8+Math.abs(d-clamp(D0,12,24))*.5-(lo?6:0)-(lo&&hi?5:0)-(flank?ang*9:0);for(const o of G.ents)if(o!==e&&!o.dead&&o instanceof Ped&&hyp(o.p[0]-x,o.p[2]-z)<2)s+=8;if(s<m){m=s;b={x,z,lo,hi}}}return b},
 // one step of a fight; the caller has already picked e.tq
 fight(e,dt,t,dmg,rate){const see=!!t,M=e.mi0||(e.mi0={st:'react',t:.25+Math.random()*.45,wing:Math.random()<.4,hp:e.hp});if(t){M.last=[t.p[0],t.p[2]];M.lost=0}else M.lost=(M.lost||0)+dt;
  const L=M.last;if(!L)return false;const D=hyp(L[0]-e.p[0],L[1]-e.p[2]),f=Math.atan2(-(L[0]-e.p[0]),-(L[1]-e.p[2]));M.t-=dt;e.arm=true;e.tg=t||null;let crouch=0;
  // being hit breaks whatever he was doing
  if(e.hp<M.hp-1){const hurt=e.hp<45;M.hp=e.hp;if(M.st!='move'&&(M.pn||0)<G.t){M.pn=G.t+2.2;M.st='pick';M.fall=hurt}}
  if(M.st=='react'){e.go(dt,0,0,0,f);if(M.t<0)M.st='pick';return true}
  if(M.lost>1.4&&M.st!='hunt'){M.st='hunt';M.t=5+Math.random()*4}
  if(M.st=='hunt'){if(see){M.st='pick'}else{if(M.t<0||D<2.2){if(M.lost>14){e.mi0=null;return false}M.t=2;M.last=[L[0]+(Math.random()-.5)*12,L[1]+(Math.random()-.5)*12]}
    if(!e.hf||e.hfk!==M.last){if(Mind.busy<G.t){Mind.busy=G.t+.12;e.hf=fieldTo(M.last[0],M.last[1]);e.hfk=M.last}}const q=e.hf&&e.hf.next(e.p[0],e.p[2],2)||M.last;e.to(dt,q[0],q[1],3.4,.3);return true}}
  if(M.st=='pick'){if(Mind.tick!=G.t){Mind.tick=G.t;const c=t?Mind.cover(e,t,M.wing&&!M.fall):null;M.c=c;M.st=c?'move':'open';M.t=c?3.6:.9+Math.random();M.sd=Math.random()<.5?1:-1}else{e.go(dt,0,0,0,f);return true}}
  if(M.st=='move'){const c=M.c,l=hyp(c.x-e.p[0],c.z-e.p[2]);if(l<.55||M.t<0){M.st=c.lo?'hide':'open';M.t=.3+Math.random()*.5}else{if(t&&l>3)e.shoot(t,dmg,dt,rate*1.5);e.to(dt,c.x,c.z,5.2,.4,t&&l<5?f:undefined);if(e.blk&&(M.bk=(M.bk||0)+dt)>.5){M.bk=0;M.st='open';M.t=.8}e.cr=lerp(e.cr||0,0,.2);return true}}
  if(M.st=='hide'){crouch=1;e.go(dt,0,0,0,f);if(M.t<0){M.st='peek';M.t=1.1+Math.random()*1.3;M.n=(M.n||0)+1}}
  else if(M.st=='peek'){e.go(dt,0,0,0,f);if(t)e.shoot(t,dmg,dt,rate*.8);if(M.t<0){if(M.n>2+Math.random()*2){M.n=0;M.wing=!M.wing;M.st='pick'}else{M.st='hide';M.t=(e.hp<45?1.8:.7)+Math.random()*.9}}}
  else if(M.st=='open'){if(t)e.shoot(t,dmg,dt,rate);const s=Math.sin(f),c=Math.cos(f),k=D>20?.9:D<8?-.8:0;if(e.blk)M.sd*=-1;e.go(dt,c*M.sd*.8-s*k,-s*M.sd*.8-c*k,3.0,f);if(M.t<0)M.st='pick'}
  e.cr=lerp(e.cr||0,crouch,1-Math.exp(-dt*8));return true}};
// gangs, crew and bots share the same fight; the old side-step stays only for people in cars
{const wrap=(C,dmgP,dmgO,rate)=>{const b0=C.prototype.brain;C.prototype.brain=function(dt){const lk=this.lk;if((this.tq&&!this.tq.dead||this.mi0)&&!this.ride&&!this.inCar&&!this.hu&&!this.cuffed){this.lk-=dt;if(this.aggro!==undefined)this.aggro=Math.max(0,this.aggro-dt);if(this.lk<0){this.lk=.3+Math.random()*.15;let b=null,m=56;for(const e of this.foes()){const d=hyp(e.p[0]-this.p[0],e.p[2]-this.p[2])*(e===this.tq?.8:1);if(d<m&&los(add(this.p,[0,1.55,0]),centre(e))){m=d;b=e}}this.tq=b;this.tdd=m}
   const far=this.mate||this.crew?dP(this.p)>34:false,t=this.tq&&!this.tq.dead?this.tq:null;if(!far&&(t||(this.mi0&&!this.mate&&!this.crew))){if(Mind.fight(this,dt,t,t===P?dmgP:dmgO,rate))return}else this.mi0=null}
   this.cr=lerp(this.cr||0,0,1-Math.exp(-dt*8));return b0.call(this,dt)}};
 wrap(Gang,6,9,.75);wrap(Crew,8,13,.7);
 // officers under fire use cover as well, but still walk up to a man who gives in
 const c0=Cop.prototype.brain;Cop.prototype.brain=function(dt){const hard=RP.w>=3&&!P.hu&&!(P.stun>0)&&!P.dead&&!RP.jail&&!P.car;if(hard&&this.see&&dP(this.p)<48&&dP(this.p)>5){this.lk-=dt;if(this.lk<0){this.lk=.3;this.see=los(add(this.p,[0,1.55,0]),add(P.eyeP(),[0,-.2,0]));if(this.see)RP.spotted(this.p)}if(Mind.fight(this,dt,this.see?P:null,this.sw?8:6,.6))return}this.mi0=null;this.cr=lerp(this.cr||0,0,1-Math.exp(-dt*8));return c0.call(this,dt)}}
// nobody walks through anybody
Mind.spread=dt=>{const L=G.ents,n=L.length;for(let i=0;i<n;i++){const a=L[i];if(!(a instanceof Ped)||a.dead||a.ride||a.remote||a.jail||a.stay)continue;if(!a.inCar&&dP(a.p)<70){const px=a.p[0]-P.p[0],pz=a.p[2]-P.p[2],pl=hyp(px,pz);if(!P.car&&pl<.75&&pl>.01){a.p[0]+=px/pl*(.75-pl)*.5;a.p[2]+=pz/pl*(.75-pl)*.5}for(let j=i+1;j<n;j++){const b=L[j];if(!(b instanceof Ped)||b.dead||b.ride||b.inCar)continue;const x=a.p[0]-b.p[0],z=a.p[2]-b.p[2];if(x>.8||x<-.8||z>.8||z<-.8)continue;const l=hyp(x,z);if(l<.8){const k=(.8-l)*.25,ux=l>.01?x/l:Math.cos(i),uz=l>.01?z/l:Math.sin(i);a.p[0]+=ux*k;a.p[2]+=uz*k;if(!b.stay&&!b.remote){b.p[0]-=ux*k;b.p[2]-=uz*k}}}}}};
{const t0=RP.tick;RP.tick=function(dt){t0.call(this,dt);if(G.state=='play')Mind.spread(dt)}}
