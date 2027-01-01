// lux.js – people you can see inside the cars, a crew and friends who ride along, and the luxury showroom
'use strict';
Object.assign(VT,{
 gt:{lx:1,L:4.55,W:1.0,roof:1.21,ws:-.85,rf:.0,rr:.55,rb:1.75,tail:.86,wr:.37,n:'כתר GT',price:18000,pw:1.35,tp:1.28,d:'ספורט נמוך ורחב'},
 hyper:{lx:1,L:4.65,W:1.04,roof:1.17,ws:-1.05,rf:-.15,rr:.35,rb:1.9,tail:.90,wr:.38,n:'ברק R',price:55000,pw:1.75,tp:1.55,d:'המהירה בעיר, כנף ענקית'},
 cabrio:{lx:1,L:4.7,W:.97,roof:1.36,notop:1,ws:-.65,rf:-.2,rr:.9,rb:1.35,tail:.92,wr:.37,n:'שקיעה קבריו',price:14000,pw:1.2,tp:1.18,d:'גג פתוח, כולם רואים אתכם'},
 royal:{lx:1,L:5.2,W:.98,roof:1.46,ws:-.95,rf:-.3,rr:1.05,rb:1.75,tail:.96,wr:.38,n:'מלכות',price:22000,pw:1.25,tp:1.2,d:'סדאן מנהלים ארוכה'},
 palace:{lx:1,L:5.1,W:1.03,roof:1.86,ws:-1.0,rf:-.5,rr:1.9,rb:2.25,tail:1.05,wr:.42,n:'ארמון X',price:26000,pw:1.3,tp:1.15,d:'ג׳יפ פאר ענק לכל הצוות'},
 limo:{lx:1,L:6.6,W:.98,roof:1.46,ws:-1.75,rf:-1.1,rr:2.0,rb:2.55,tail:.96,wr:.38,n:'לימוזינה',price:38000,pw:1.15,tp:1.1,d:'יושבים מאחור כמו כוכבים'}});
const LUXK=['cabrio','gt','royal','palace','limo','hyper'],LXC=[['לבן פנינה',[.86,.85,.82]],['שחור מבריק',[.012,.012,.015]],['אדום לוהט',[.62,.02,.015]],['זהב',[.72,.47,.12]],['כחול חשמלי',[.02,.14,.62]],['סגול לילה',[.20,.03,.38]],['ירוק אזמרגד',[.01,.25,.12]],['כתום שקיעה',[.80,.24,.02]]];
const LX0=TPAL.length;TPAL.push(...LXC.map(c=>cPal(c[1])));
const seatRow=o=>{const wb=o.ws||-.75,rf=o.rf||-.15,z0=(wb+rf)/2+.6,rb=(o.rb||1.55)-.45;return[z0,Math.min(rb,o.L>6?1.75:z0+.86)]};
function luxBits(g,k,o,open){const W=o.W||.9,H=o.L/2,wb=o.ws||-.75,rf=o.rf||-.15,rb=o.rb||1.55,R0=o.roof||1.42,ch=[.72,.72,.70],le=o.lx?[.34,.20,.11]:[.05,.05,.055];
 if(open){const a=wb+.30,b=rb-.28;g.box(0,.945,(a+b)/2,W*1.66,.035,b-a,[.02,.02,.022]);const rows=seatRow(o);for(const z of rows)for(const s of[-1,1]){g.box(s*W*.42,1.0,z+.24,.44,.30,.10,le,{ch:.04,rx:-.12});g.box(s*W*.42,Math.min(R0-.16,1.25),z+.29,.17,.10,.06,le,{ch:.03,rx:-.12})}g.box(0,.99,wb+.42,W*1.5,.10,.26,[.03,.03,.034],{ch:.04});g.torus?.(-W*.42,1.02,rows[0]-.44,.15,.018,14,6,[.02,.02,.02],0);if(!o.notop)for(const s of[-1,1]){g.cyl([s*W*.93,.92,wb+.05],[s*W*.76,R0-.03,rf-.02],.028,.024,6,[.02,.02,.022]);g.cyl([s*W*.93,.93,rb-.02],[s*W*.76,R0-.03,o.rr||.85],.032,.026,6,[.02,.02,.022]);g.box(s*W*.86,(.92+R0)/2,.18,.035,R0-.94,.09,[.02,.02,.022],{rz:s*.19})}}
 if(!o.lx)return;
 if(o.notop){for(const s of[-1,1])g.cyl([s*W*.88,.92,wb+.02],[s*W*.72,1.33,wb+.44],.026,.022,6,ch,{mat:1});g.cyl([-W*.72,1.33,wb+.44],[W*.72,1.33,wb+.44],.022,.022,6,ch,{mat:1});g.box(0,.97,rb+.05,W*1.5,.10,.42,[.10,.04,.03],{ch:.05})}
 // light strips, chrome lines, exhausts
 for(const s of[-1,1]){g.box(s*W*.64,.70,-H+.03,.44,.035,.08,[1,1,.94],{mat:2,ry:s*.24});g.box(s*W*.62,.615,-H+.0,.30,.02,.06,[1,1,.94],{mat:2,ry:s*.2});g.box(s*W*1.004,.36,.1,.02,.035,o.L*.52,ch,{mat:1});g.cyl([s*W*.55,.33,H-.02],[s*W*.55,.33,H+.07],.055,.055,12,ch,{mat:1});if(!/gt|hyper/.test(k))g.box(s*W*.995,.93,(wb+rb)/2,.02,.02,rb-wb-.2,ch,{mat:1})}
 g.box(0,.735,H-.01,W*1.62,.035,.06,[1,.03,.02],{mat:2});
 if(k=='royal'||k=='limo'||k=='palace'){const y=k=='palace'?.68:.60;g.box(0,y,-H-.02,.78,.30,.05,ch,{mat:1,ch:.03});for(let i=0;i<9;i++)g.box(-.32+i*.08,y,-H-.05,.022,.24,.02,[.10,.10,.10],{mat:1});g.cyl([0,.80,-H+.12],[0,.90,-H+.15],.014,.03,6,ch,{mat:1})}
 if(k=='palace')for(const s of[-1,1]){g.box(s*W*.72,R0+.05,.5,.05,.05,2.5,ch,{mat:1});g.box(s*(W+.05),.30,.1,.16,.05,2.2,ch,{mat:1})}
 if(k=='gt'||k=='hyper'){for(const s of[-1,1]){g.box(s*W*1.0,.60,.95,.06,.20,.50,[.02,.02,.02],{ch:.05});g.box(s*W*.55,.34,-H-.03,.46,.16,.06,[.02,.02,.02],{ch:.04})}g.box(0,.27,H-.04,W*1.4,.12,.22,[.02,.02,.022]);for(let i=0;i<5;i++)g.box(-.5+i*.25,.27,H+.05,.02,.13,.20,[.03,.03,.03]);for(let i=0;i<3;i++)g.box(0,.96+i*.015,1.35+i*.2,W*1.0,.02,.09,[.02,.02,.022])}
 if(k=='hyper'){for(const s of[-1,1])g.box(s*.62,1.06,H-.28,.04,.30,.16,[.02,.02,.022],{rx:.2});g.box(0,1.22,H-.24,W*1.96,.035,.34,[.02,.02,.022],{rx:.08});g.box(0,.22,-H-.08,W*1.9,.03,.24,[.02,.02,.022]);g.box(0,R0+.03,.5,.10,.12,1.3,[.02,.02,.022],{ch:.04})}}
// ---------- the people inside ----------
const HANDS=[[[-.17,1.02,-.44],[.17,1.02,-.44]],[[-.16,.80,-.30],[.16,.80,-.30]]];
const Occ={
 seat(t,i){const o=VT[t],W=o.W||.9,[a,b]=seatRow(o),x=W*.42,R0=Math.min(o.roof||1.42,1.72),y=R0-(i>1&&!o.notop&&R0>1.3?.13:.05)-1.206;return i==0?[-x,y,a]:i==1?[x,y,a]:i==2?[-x,y,b]:i==3?[x,y,b]:[0,y,b-.05]},
 can:t=>VT[t]&&(VT[t].L<=5.2||VT[t].lx),
 put(out,B,t,L){if(!this.can(t))return;L.slice(0,5).forEach((e,i)=>{if(!e||!Me[e.mesh])return;const b=M.all(B,M.t(...this.seat(t,i)),M.s(.9),M.ry(i>1?Math.sin(G.t*.4+i)*.12:0),M.t(0,-.42,0)),h=HANDS[i?1:0];out.push({m:Me[e.mesh],b:poseHuman({B:b,mm:ZP,sit:1,free:true,hl:h[0],hr:h[1],ph:i*1.7+1}),r:2.5,pal:e.pal,p:[B[12],B[13]+1,B[14]]})})},
 me(){return{mesh:P.mesh||'c_man',pal:P.pal}},
 // everybody who rides with you right now
 mine(){return Net.list().filter(r=>r.inn&&r.inn===Net.me()).concat(G.ents.filter(e=>e.ride&&!e.dead&&!e.inCar&&!(e instanceof Mem&&!e.gang0.me)&&e.mesh).concat(RP.job?.k=='taxi'&&RP.job.st==1&&RP.job.pas?[RP.job.pas]:[]))},
 crew(){if(!P.car)return[];const L=this.mine();if(Auto.c&&L.length)return[L[0],this.me(),...L.slice(1)];return[this.me(),...L]},
 people:[],driver(c){if(!this.people.length)for(let i=0;i<14;i++){const f=FITS[i%6];this.people.push({mesh:f.m,pal:Pal(SKINS[i%4],HAIRS[(i*3)%4],vary(f.j,.7+i%5*.12),f.t,[.04,.04,.04],f.g||[.1,.1,.1],[0,0,0],[0,0,0])})}return c.dv??=this.people[c.id*14|0]}};
// ---------- friends ride with friends ----------
const Seat={
 near(){if(P.car||P.seat||P.dead||RP.jail)return null;for(const r of Net.list())if(r.cr0&&Occ.can(r.cr0.t)&&r.sp<4&&dP(r.p)<3.6)return Object.assign(()=>this.go(r),{l:'עלה לרכב של '+r.nm});return null},
 go(r){P.seat=r;P.tps0=P.tps;P.tps=true;P.prone=false;UI.toast('אתה ברכב של '+r.nm,(touch?'פעולה':'E')+' לירידה. אפשר לירות מהחלון',4);A.noise(300,.3,.3)},
 out(q){const r=P.seat;if(!r)return;P.seat=null;P.tps=P.tps0;Tps.far=1;if(P.dead||RP.jail)return;const y=r.yaw,p=near0(r.p[0]+Math.cos(y)*2.3,r.p[2]-Math.sin(y)*2.3,'town');P.p=[p[0],hAt(...p)+.1,p[1]];P.v=[0,0,0];if(q)UI.toast(q)},
 tick(){const r=P.seat;if(r){if(!r.on||r.gone2||!r.cr0)return this.out('הנסיעה נגמרה');if(P.dead||RP.jail||P.car)return this.out();P.p=[r.p[0],hAt(r.p[0],r.p[2])+.05,r.p[2]];P.v=[0,0,0];P.g=true;P.mv=0}
  const L=Net.list().filter(q=>q.inn&&q.inn===Net.me()).map(q=>q.nm).join(', ');if(L!=(this.k||'')){if(P.car&&L&&L.length>(this.k||'').length)UI.toast('עלו אליך לרכב',L);this.k=L}
  // your own people: say when the car is full
  if(P.car&&!Auto.c){const n=Occ.mine().length,all=Dir.on?Dir.crew.filter(c=>!c.dead).length:0;if(all&&n>=all&&!this.full){this.full=1;UI.toast('כולם ברכב',n+' נוסעים, אפשר לצאת',2.2);Dir.crew[0]&&Dir.radio(Dir.crew[0],['סגור דלת, יוצאים!','יש לך רישיון, כן?','אני ליד הנהג!'],1)}}else this.full=0}};
{// crew members run to the car, sit in it, and shoot from the windows
 const c0=Crew.prototype.brain;Crew.prototype.brain=function(dt){if(!P.car||this.dead||P.dead||RP.jail){this.brd=0;return c0.call(this,dt)}if(this.inCar)this.leave();this.fear=0;
  if(!this.ride){const d=hyp(Car.p[0]-this.p[0],Car.p[2]-this.p[2]);this.brd=(this.brd||0)+dt;if(d<3||this.brd>3.5&&(d>12||this.brd>6))this.ride=true;else City.walk(this,dt,[Car.p[0],Car.p[2]],7);if(!this.ride)return}
  this.p=[Car.p[0],Car.p[1]-.6,Car.p[2]];this.yaw=Math.atan2(Car.m[8],Car.m[10]);this.cd-=0;this.lk-=dt;if(this.lk<0){this.lk=.4;let b=null,m=44;for(const e of this.foes()){const q=hyp(e.p[0]-this.p[0],e.p[2]-this.p[2]);if(q<m&&los(add(this.p,[0,1.5,0]),centre(e))){m=q;b=e}}this.tq=b}const t=this.tq;if(t&&!t.dead){const g=this.tg;this.tg=t;this.shoot(t,9,dt,.9);this.tg=null}};
 const S0=Crew.prototype.S;Crew.prototype.S=function(){return this.ride?[]:S0.call(this)};
 // your car, with its windows open and everybody in it
 const d0=RP.drawCar;RP.drawCar=function(){const n=R.draws.length;d0.call(this);const q=R.draws[n],t=this.skin.t;if(!q||!Occ.can(t))return;if(Me['v_'+t+'_o']&&this.chp>0&&hyp(Car.p[0]-R.cam[0],Car.p[2]-R.cam[2])<45){q.m=Me['v_'+t+'_o'];const L=Occ.crew();if(L.length&&(G.rp?Drv.view==2&&!P.seat:!Tps.on()))L[0]=null;Occ.put(R.draws,q.b[0],t,L)}};
 const r0=RCar.prototype.draw;RCar.prototype.draw=function(o){const n=o.length;r0.call(this,o);const q=o[n];if(!q||this.dead||!Me['v_'+this.t+'_o'])return;const D=hyp(this.p[0]-R.cam[0],this.p[2]-R.cam[2]);if(D>(R.q.turbo&&!touch?26:15))return;let L=this.bot?[this.bot]:null;if(!L){const b=Band.l.find(b=>b.car===this);L=b?b.l.filter(m=>m.ride):this.mode!='park'?[this.t=='police'?{mesh:'cop',pal:this.cp??=COPPAL(this.id*9|0)}:Occ.driver(this)]:[]}q.m=Me['v_'+this.t+'_o'];Occ.put(o,q.b[0],this.t,L)};
 const s0=Remote.prototype.set;Remote.prototype.set=function(q){s0.call(this,q);this.inn=str(q.in,80)};
 const w0=Remote.prototype.draw;Remote.prototype.draw=function(o){if(this.inn&&(this.inn===Net.me()&&P.car||Net.R.get(this.inn)?.cr0))return;const n=o.length;w0.call(this,o);const q=o[n];if(this.cr0&&q&&Me['v_'+this.cr0.t+'_o']&&dP(this.p)<45){q.m=Me['v_'+this.cr0.t+'_o'];Occ.put(o,q.b[0],this.cr0.t,[{mesh:this.mesh,pal:this.pal},...(P.seat===this?[Occ.me()]:[]),...Net.list().filter(r=>r.inn===this.remote)])}};
 const S1=Remote.prototype.S;Remote.prototype.S=function(){return this.inn&&!this.cr0?[]:S1.call(this)};
 const t0=Tps.draw;Tps.draw=function(dt){if(P.seat)return;return t0.call(this,dt)};const m0=Tps.cam;Tps.cam=function(j){if(!P.seat)return m0.call(this,j);const c=Car.p,k=P.car;P.car=true;Car.p=[P.p[0],P.p[1]+.9,P.p[2]];try{return m0.call(this,j)}finally{P.car=k;Car.p=c}};
 const a0=In.action;In.action=function(){if(P.seat&&G.state=='play')return P.seat.sp>9?UI.toast('הרכב נוסע מהר מדי'):Seat.out();return a0.call(In)};
 const n0=RP.near;RP.near=function(){return P.seat?null:Seat.near()||n0.call(this)};
 const k0=RP.tick;RP.tick=function(dt){k0.call(this,dt);Seat.tick()};const b0=RP.begin;RP.begin=function(){P.seat=null;b0.call(this)};
 // showroom: a colour for each, and they really are faster
 const e0=Econ.tune;Econ.tune=function(){e0.call(this);const v=VT[RP.skin.t];if(v?.lx){Car.pw*=v.pw;Car.tp*=v.tp}};
 const g0=Econ.garage;Econ.garage=function(tab=0,k){if(tab!=4){g0.call(this,tab);const T=document.querySelector('#bag .btabs');if(T){const b=el('button','','💎 פאר');b.onclick=()=>{A.click();this.garage(4)};T.append(b)}return}
  const D=this.D(),tabs={tabs:[['הרכבים שלי',()=>this.garage(0)],['קנייה',()=>this.garage(1)],['שיפורים',()=>this.garage(2)],['משופרים',()=>this.garage(3)],['💎 פאר',()=>this.garage(4),true]]};
  if(k)return Pan.open(VT[k].n,VT[k].price+'$. באיזה צבע?',LXC.map(([n,c],i)=>({ic:'🎨',n,d:'',b:[['זה שלי',()=>{RP.pay(-VT[k].price,VT[k].n);const g={t:k,c:LX0+i};D.gar.push(g);RP.own=g;Talk.close();RP.callCar();this.tune();RP.save();this.save();RP.respect+=5;UI.title(VT[k].n,n,'מחכה לך בכביש')},G.cr<VT[k].price]]})),tabs);
  Pan.open('סוכנות הפאר',`יש לך ${G.cr}$. דגמים מקוריים של נתניה`,LUXK.map(q=>({ic:{cabrio:'🌅',gt:'🏎️',royal:'👑',palace:'🏰',limo:'🥂',hyper:'⚡'}[q],n:VT[q].n,d:VT[q].d,b:[[VT[q].price+'$',()=>this.garage(4,q),G.cr<VT[q].price||D.gar.length>=8]]})),tabs)};
 const c1=Cheat.car;Cheat.car=function(k){c1.call(this,k);if(VT[k].lx)RP.skin.pal=TPAL[LX0+(Math.random()*LXC.length|0)];Econ.tune()};
 // now and then one of them drives by
 const f0=RP.traffic;RP.traffic=function(m){const c=f0.call(this,m);if(c&&c.pal!==POLP&&!/bus|taxi|police/.test(c.t)&&Math.random()<.10){c.t=pick(['gt','cabrio','royal','palace','limo']);c.pal=TPAL[LX0+(Math.random()*LXC.length|0)]}return c};
 const o0=Ops.boot;Ops.boot=function(){o0.call(this);for(const k in VT)if(Occ.can(k)){Geo.X=.17;Me['v_'+k+'_o']=townCar(k,1);Geo.X=0}}}
