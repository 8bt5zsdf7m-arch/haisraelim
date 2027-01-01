// phone.js – made for the thumb: one button that drives you there, shooting by itself, quick action, a run that stays on, bigger or left-handed buttons
'use strict';
// every app stays on the phone grid, also the ones that are added late
{const I=[[/מנהל המשחק/,'🎬','#7a3b1f','אירועים'],[/^בנייה/,'🧱','#6b5a3a','בנייה'],[/טיס|מטוס/,'✈️','#2a6a9a','טיסות'],[/אקשן/,'⚡','#c2571a','אקשן'],[/כפתורים/,'🎮','#3a4f9a','כפתורים']];Cell.I.unshift(...I);
 const p0=RP.phone;RP.phone=function(){p0.call(this);if(!this.jail&&G.state=='talk'&&$('talk').classList.contains('on')){if(touch){Life.add('כפתורים','גודל, יד, ירי אוטומטי',()=>Thumb.menu())}Life.add('אקשן','משהו כיף, עכשיו',()=>Quick.open());Cell.show()}}}
// ---------- something fun, now ----------
const Quick={
 free(){if(Q.on){UI.toast('סיים קודם את המשימה','או בטל אותה מלוח המשימות');return false}if(P.jet||P.para||P.dead||RP.jail||RP.w>0){UI.toast('לא עכשיו',RP.w>0?'המשטרה אחריך':'');return false}if(Plan.cur)Plan.cur=null;if(Dir.op)Dir.end(false,'עוברים לאקשן');if(P.car)P.exit();return true},
 L:[['🏆','כיבוש שכונה','הצבא מגיע, אתה מפקד עליו','לקרב',()=>Siege.start()],
  ['✈️','אתגר נחיתה','מתחילים באוויר, מול המסלול','לטוס',()=>Airline.challenge()],
  ['🏁','מירוץ','שלוש מכוניות מולך, שתי הקפות','לזנק',()=>{const n=['DarkWolf','רוני טורבו','NiroZ'];Race.go('race',2,Object.assign(n.map((a,i)=>[a,['compact','sedan'][i%2],.78-i*.02]),{f:.6}))}],
  ['🎯','טיר מטרות','40 שניות, כמה תפגע','לירות',()=>{const c=TW.comp;P.p=[c.lane[0],hAt(...c.lane)+.1,c.lane[1]];R.fade=0;Comp.range()}],
  ['🌀','דריפט','דקה אחת, תחליק כמה שיותר','להחליק',()=>{RP.callCar(1);P.enter();Comp.drift()}],
  ['🎬','מקרה מהמציאות','מנהל המשחק שולח אותך','יוצא',()=>Master.run(pick(LCASE.filter(c=>!/siege|plane/.test(c.id))))]],
 open(){Pan.open('אקשן','לחיצה אחת ומתחילים.',this.L.map(([ic,n,d,b,f])=>({ic,n,d,b:[[b,()=>{Talk.close();if(this.free())f()}]]})))}};
if(touch){
 const S=()=>({af:1,big:0,left:0,look:1,...(store.get().pad||{})});
 window.Thumb={s:S(),set(o){this.s={...this.s,...o};store.set({pad:this.s});this.put()},
  put(){const b=document.body.classList;b.toggle('bigb',!!this.s.big);b.toggle('lefty',!!this.s.left);window.LEFTY=this.s.left;window.TLOOK=[.65,1,1.45][this.s.look]},
  menu(){const s=this.s,r=(ic,n,d,k,L)=>({ic,n,d,b:L.map((t,i)=>[(s[k]==i?'✓ ':'')+t,()=>{this.set({[k]:i});this.menu()}])});
   Pan.open('כפתורים','השינוי נשמר מיד.',[r('🎯','ירי אוטומטי','כשהכוונת על אויב, הנשק יורה לבד','af',['כבוי','פועל']),r('👆','גודל כפתורים','','big',['רגיל','גדול']),r('🖐️','יד מובילה','שמאלי: הכפתורים עוברים לצד שמאל','left',['ימין','שמאל']),r('👀','מהירות מבט','כמה מהר המצלמה זזה','look',['איטי','רגיל','מהיר'])])}};
 Thumb.put();const buzz=n=>{try{navigator.vibrate?.(n)}catch(e){}};
 const T=$('touch'),mk=(id,c,f)=>{const e=el('div',c);e.id=id;e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();if(G.state=='play'){buzz(12);f()}});T.append(e);return e};
 // ---------- one button: bring the car, then drive there by itself ----------
 const Go={m:'',to:null,
  goal(){const d=Way.goal();return d&&d2(d.p[0],d.p[1])>70?d:null},
  // the mission points at the car itself
  mark(){const m=RP.marks()[0];return m&&!RP.gone&&RP.chp>0&&hyp(m[0]-Car.p[0],m[1]-Car.p[2])<6?dP(Car.p):0},
  near(){return !RP.gone&&RP.chp>0&&dP(Car.p)<60},
  mode(){if(P.dead||P.jet||P.para||P.seat||RP.jail||RP.rob||G.state!='play'||Race.on||regionAt(P.p[0],P.p[2])!='town')return'';if(P.car)return Auto.c?'me':Shift.b&&!Shift.drv?'':this.goal()?'auto':'';if(Plan.lk||RP.arr>0)return'';const k=this.mark();if(k)return k>4&&k<160?'car':'';return this.goal()?'car':''},
  tap(){const m=this.m;if(m=='me'){this.to=null;Auto.stop();return}if(m=='car'){if(!this.mark()&&!this.near())RP.callCar(1);R.fade=0;P.enter();A.click();return}if(m=='auto'){const g=this.goal();this.to=g.p;Auto.go(g.p,17);UI.toast('נוסעים לבד','נגיעה בדוושה מחזירה לך את ההגה',3)}},
  tick(dt){if((this.t=(this.t||0)-dt)>0)return;this.t=.2;document.body.classList.toggle('injet',!!P.jet);const m=this.mode();if(m!=this.m){this.m=m;b.innerHTML='';if(m){b.append(el('i','',{car:'🚗',auto:'🧭',me:'🎮'}[m]),el('span','',{car:'רכב',auto:'סע לבד',me:'אני נוהג'}[m]))}b.style.display=m?'flex':'none'}
   if(Auto.c&&this.to){if(PEDAL.g||PEDAL.b||Math.abs(In.mx)>.5){this.to=null;Auto.stop();return}const g=this.goal();if(g&&hyp(g.p[0]-this.to[0],g.p[1]-this.to[1])>45){this.to=g.p;Auto.go(g.p,17)}}else this.to=null}};
 const b=mk('bgo','go',()=>Go.tap());b.style.display='none';window.Go=Go;
 const f=mk('bfun','b',()=>Quick.open());f.textContent='⚡';f.setAttribute('aria-label','אקשן');
 // ---------- fires by itself when the sight is on an enemy ----------
 let on=false,wait=0,am=0,aw=-1;
 const u0=P.update;P.update=function(dt){
  if(G.rp&&Thumb.s.af&&!this.car&&!this.dead&&isGun(this.w)&&!this.jet&&!this.seat&&!(this.rl>0)){if((wait-=dt)<0){wait=.1;let hit=false;for(const e of G.ents){if(!(e instanceof Ped)||!Plan.hostile(e)||e instanceof Cop&&RP.w<2&&!e.opf)continue;const a=Plan.ang(e);if(a.d>48)continue;const y=Math.abs(angDiff(a.y,this.yaw)),p=Math.abs(a.p-this.pitch);if(y<.10+.9/Math.max(3,a.d)&&p<.22+.8/Math.max(3,a.d)&&los(this.eyeP(),centre(e))){hit=true;break}}
    if(hit&&!on){on=true}else if(!hit&&on){on=false;if(!$('bfire').classList.contains('dn'))In.fire=false}}if(on)In.fire=true}
  else if(on){on=false;if(!$('bfire').classList.contains('dn'))In.fire=false}
  if(this.w==aw&&this.ammo[this.w]<am)buzz(9);aw=this.w;am=this.ammo[this.w];return u0.call(this,dt)};
 const h0=P.hurt;P.hurt=function(d,...a){const h=this.hp;h0.call(this,d,...a);if(this.hp<h)buzz(Math.min(90,20+(h-this.hp)*3))};
 const t0=RP.tick;RP.tick=function(dt){t0.call(this,dt);Safe('phoneGo',()=>Go.tick(dt))};
 // the server badge is a small count beside the other buttons
 const x0=Srv.text;Srv.text=function(){return Net.on?'👥 '+(Net.list().length+1):Web.on?'👥 ...':'👥 שרת'};Srv.long=x0;
 // ---------- one tap to start ----------
 const s0=()=>store.get().rp||{},play=$('rpb'),full=()=>{try{const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).catch(()=>{})}catch(e){}};
 const has=()=>!!(s0().name&&s0().sd);play.onclick=()=>{full();RPC.open();if(has())RPC.go()};
 const ed=el('button','alt','הדמות שלי');ed.id='rped';ed.onclick=()=>RPC.open();play.after(ed);const sh=()=>{ed.style.display=$('rpreset').style.display=has()?'':'none'};sh();setInterval(()=>{if(G.state=='title')sh()},700);
 const o0=RPC.open;RPC.open=function(){o0.call(this);if(!$('rpn').value)$('rpn').value='שחקן '+(100+Math.random()*900|0)};$('rpn').addEventListener('focus',e=>{if(/^שחקן \d+$/.test(e.target.value))e.target.select()});
 const g1=$('rpgo2').onclick;$('rpgo2').onclick=()=>{full();g1()};
 // a big title has the screen to itself
 let tt=0;const q0=UI.title;UI.title=function(...a){q0.apply(this,a);document.body.classList.add('ttl');clearTimeout(tt);tt=setTimeout(()=>document.body.classList.remove('ttl'),2900)};
 // an iPhone hides the browser bars only for a page on the Home Screen
 if(Web.on&&/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone){const n=el('p','','למסך מלא באייפון: לחץ על שיתוף, ואז "הוספה למסך הבית".');n.id='a2hs';$('title').querySelector('.row').after(n)}
 const c=document.createElement('style');c.textContent=`
.mob.inrp #onb{position:absolute;left:auto!important;transform:none!important;right:calc(14px + var(--sr))!important;top:calc(79px + var(--st))!important;bottom:auto!important;width:62px;min-width:0;min-height:0;height:25px;padding:0!important;font-size:14px!important;line-height:25px;border-radius:12px;text-align:center;white-space:nowrap;overflow:hidden}
.mob.inrp #bfun{left:auto;right:calc(84px + var(--sr));top:calc(14px + var(--st));bottom:auto;width:62px;height:62px;border-radius:16px;font-size:28px;background:rgba(194,87,26,.72)}
.mob.inrp.car #bfun{display:none}.mob:not(.inrp) #bfun{display:none}
#bgo{position:absolute;align-items:center;justify-content:center;gap:8px;height:56px;min-width:118px;padding:0 20px;border-radius:28px;background:#f0ebe0;color:#0c151b;font-weight:700;font-size:19px;left:50%;transform:translateX(-50%);bottom:calc(18px + var(--sb));box-shadow:0 3px 14px rgba(0,0,0,.35);white-space:nowrap}#bgo i{font-style:normal;font-size:24px}#bgo:active{background:#ff9430}
@media(orientation:portrait){#bgo{left:calc(14px + var(--sl));transform:none;bottom:calc(262px + var(--sb))}.lefty #bgo{left:auto;right:calc(14px + var(--sr))}}
.mob #mt{top:22%}.mob #mt b{font-size:clamp(40px,11vmin,58px)}.mob #mt span,.mob #mt i{font-size:16px}.mob #mt.on{animation-duration:3s}
.mob.inrp .hint{opacity:.5}.injet #nav,.injet #bfun{display:none!important}@media(orientation:landscape){.mob.inrp:not(.car) #to{top:calc(176px + var(--st))}.injet.mob #mt{top:calc(122px + var(--st))}.injet.mob.inrp #to{top:calc(226px + var(--st))}}
.bigb #bfire,.bigb #bact,.bigb #bswap,.bigb #bjump,.bigb #bmed,.bigb #pgas,.bigb #pbrk,.bigb #bads{transform:scale(1.14);transform-origin:100% 100%}.lefty.bigb .b{transform-origin:0 100%!important}
.lefty.mob.inrp .b:not(#bphone):not(#bfun):not(#bpause):not(#onb):not(#bgear){right:auto;left:calc(var(--x) + var(--sl))}.lefty .hint{left:auto!important;right:calc(60px + var(--sr))}
#title p#a2hs{font-size:15px;margin:10px 0 0;opacity:.9}#land{display:none!important}
.mob #rpcs{justify-content:flex-start!important;overflow-y:auto;padding-bottom:0!important}.mob #rpcs>p,.mob #rpcs #inv{display:none}.mob #rpcs>.row{position:sticky;bottom:0;margin-top:auto;padding:10px 0 calc(12px + var(--sb));background:linear-gradient(to top,#0a1219 75%,transparent);width:100%}.mob #rpcs #rpgo2{flex:1 1 auto;min-height:54px;font-size:20px}.mob #rpcs #rpreset,.mob #rpcs .bk{min-height:54px}
@media(orientation:landscape){.mob #rpcs{padding-top:14px}.mob #rpcs h2{display:none}.mob #rpcs #rpsd{grid-template-columns:repeat(6,minmax(0,1fr))!important}.mob #rpcs #rpsd .opt{font-size:14px;padding:4px 6px}}
.ttl.mob.inrp #chl{visibility:hidden}.mob.inrp #bact{max-width:64vw!important}.mob #rpcs>.row button{padding:0 14px;font-size:16px}
@media(orientation:portrait){.mob #rpcs>.row{flex-wrap:nowrap}.mob #mt{top:calc(212px + var(--st))}.injet.mob #mt{top:calc(330px + var(--st))}.ttl.mob.inrp #to{top:calc(345px + var(--st))}.injet.ttl.mob.inrp #to{top:calc(450px + var(--st))}.mob.inrp.car #to{top:calc(405px + var(--st))}}
.mob #bag,.mob #talk{overscroll-behavior:contain}`;document.head.append(c)}
