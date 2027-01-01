// intro.js – the first minutes: you see your character, one thing to do at a time, and nothing jumps on the screen
'use strict';
const Intro={on:false,cine:0,T:3.6,hx:'',
 key:t=>`<kbd>${t}</kbd>`,
 begin(){this.stop();if(window.TEST!==undefined||RP.jail)return;this.cine=this.T;document.body.classList.add('cine');if(store.get().in1)return;this.on=true;window.NOCITY=window.NOROAM=1},
 stop(){if(this.on)delete window.NOCITY,delete window.NOROAM;this.on=false;this.cine=0;document.body.classList.remove('cine')},
 done(){store.set({in1:1});this.stop();this.hint('');City.t=60;Roam.t=40},
 // the first drive: to your car, to the barbershop, inside, and there you choose what to be
 go(){const s=SITE.salon,door=[s.x,s.z+s.d/2+3.2],inn=[s.x,s.z+s.d/2-2.2];if(!RP.mine||RP.gone||hyp(Car.p[0]-P.p[0],Car.p[2]-P.p[2])>40)RP.callCar(1);
  Q.start({t:'היום הראשון בעיר',pay:500,s:()=>[
   {txt:'לך לרכב שלך',start(){},marks:()=>[[Car.p[0],Car.p[2]]],tick:()=>P.car||d2(Car.p[0],Car.p[2])<3.6},
   {txt:'היכנס לרכב',start(){},marks:()=>[[Car.p[0],Car.p[2]]],tick:()=>!!P.car},
   ST.go(door,'סע ל־SANSET, המספרה של סאן',{car:1,r:17}),
   {txt:'עצור וצא מהרכב',start(){},marks:()=>[door],tick:()=>!P.car},
   ST.go(inn,'היכנס למספרה',{r:3.4})]},0,true);this.q=Q.on},
 pick(){this.done();const C=(t,s,f)=>({t,s,f:()=>{Talk.close();f()}}),n=Plan.S().l[Plan.at()];
  Talk.open({n:'סאן',r:'SANSET'},'ברוך הבא לשכונה. הנה 500$ להתחלה. אז מה מתאים לך?',[
   C('שודדים כבשו שכונה','הצבא יוצא איתך, תופסים אותם ונועלים בתא',()=>Siege.start()),
   ...(n?[C('משימה ראשונה',n.t,()=>Plan.play(n,Plan.at()))]:[]),
   C('להיות שוטר','לתחנה, להתגייס',()=>RP.goto(TW.desk,'תחנת המשטרה')),C('להצטרף לחבורה','שלוש שכונות, שלושה בוסים',()=>RP.gangGps()),C('לעבוד ולהרוויח','עבודות ועסקים',()=>Jobs.menu()),C('להסתובב חופשי','הכול פתוח, המשימות בטלפון',()=>{})])},
 // one line at the bottom that says which keys matter right now
 hint(h){if(h==this.hx)return;this.hx=h;let e=$('hnt');if(!e){e=document.createElement('div');e.id='hnt';document.body.append(e)}e.innerHTML=h;e.classList.toggle('on',!!h)},
 tip(){const K=this.key,k=Q.k;if(this.cine>0||G.state!='play'||P.dead)return'';
  if(!this.on)return(G.t-this.t0<150&&(store.get().hn||0)<4)?touch?'':P.car?`${K('E')} לצאת ${K('Space')} בלם יד ${K('R')} רדיו`:`${K('Shift')} לרוץ ${K('Space')} לקפוץ ${K('J')} טלפון ${K('M')} מפה`:'';
  if(touch)return['העיגול בצד שמאל מזיז אותך. גרור בצד ימין כדי להסתכל','לחץ על הכפתור "רכב"','הדוושות מימין, ההיגוי משמאל. לך אחרי החצים על הכביש','עצור ליד הסימון ולחץ "יציאה"','היכנס בדלת'][k]||'';
  return[`${K('W')}${K('A')}${K('S')}${K('D')} ללכת, העכבר מסתכל, ${K('Shift')} לרוץ`,`${K('E')} להיכנס לרכב`,`${K('W')} גז ${K('S')} ברקס ${K('A')}${K('D')} היגוי. לך אחרי החצים על הכביש`,`${K('S')} לעצור, ${K('E')} לצאת`,`${K('W')} להיכנס בדלת`][k]||''},
 tick(dt){if(this.cine>0){this.cine-=dt;if(In.mx||In.my||In.fire||In.act)this.cine=0;if(this.cine<=0){this.cine=0;document.body.classList.remove('cine');if(this.on){if(Q.on||Dir.op)this.done();else this.go()}}}
  else if(this.on&&Q.on!==this.q){if(this.q&&Q.k>=5)this.pick();else this.done()}
  if((this.ht=(this.ht||0)-dt)<0){this.ht=.2;const B=document.body.classList;B.toggle('fst',this.on&&!(this.cine>0));B.toggle('bare',(P.w==7||P.w==13)&&!P.car);this.hint(this.tip())}
  // the view comes back to eye height by itself while you walk
  if(Math.abs(In.lx)+Math.abs(In.ly)>.5)this.lk=G.t;if(!P.car&&!P.jet&&!P.para&&!P.dead&&!In.fire&&!In.ads&&(In.mx||In.my)&&G.t-(this.lk||0)>1.2)P.pitch+=(-.05-P.pitch)*(1-Math.exp(-dt*1.6))}};
{const b0=RP.begin;RP.begin=function(){Intro.cine=window.TEST===undefined?1:0;b0.call(this);Intro.t0=G.t;store.set({hn:(store.get().hn||0)+1});City.t=50;In.edge=Intro.edge;In.edM=false;In.lx=In.ly=0;P.pitch=-.04;Intro.begin()};
 const t0=RP.tick;RP.tick=function(dt){const L=Math.abs(In.lx)+Math.abs(In.ly)>.5;if(L)Intro.lk=G.t;t0.call(this,dt);if(G.state=='play')Intro.tick(dt);else Intro.hint('')};
 // the opening shot: round the character from the face to the back
 const c0=Tps.cam;Tps.cam=function(j){const m=c0.call(this,j);if(!(Intro.cine>0)||P.car||P.dead)return m;const k0=clamp(1-Intro.cine/Intro.T,0,1),k=k0*k0*(3-2*k0),y=P.yaw+Math.PI*.9*(1-k),R0=M.mul(M.ry(y),M.rx(lerp(-.02,P.pitch,k))),b=M.dir(R0,[0,0,1]),r=M.dir(R0,[1,0,0]),q=mad(mad(add(P.p,[0,1.5,0]),r,lerp(.25,.52,k)),b,lerp(1.75,2.55,k));q[1]=Math.max(q[1],hAt(q[0],q[2])+.25);R.fov=lerp(.85,1.05,k);return M.all(M.t(...q),R0)};
 // the mouse, when the browser keeps it: only the outer sides turn the view, never up or down, and only after you moved it there
 let was=false;addEventListener('mousemove',()=>{if(G.state=='play')In.edM=true});const st0=()=>{const p=G.state=='play';if(!p&&was)In.edM=false;was=p};
 Intro.edge=dt=>{st0();if(touch||!was||G.typing||document.pointerLockElement||!In.cin||!In.nolock||!In.edM)return;const e=Math.max(30,innerWidth*.08),x=In.cx<e?-(1-In.cx/e):In.cx>innerWidth-e?1-(innerWidth-In.cx)/e:0;In.lx+=Math.sign(x)*x*x*900*(In.ads?.5:1)*dt};
 // messages wait for each other instead of covering one another
 const o0=UI.toast,W=[];let till=0,cur='';const next=()=>{const n=W.shift();if(!n)return;cur=n[0];till=performance.now()+Math.min(n[2]??3,3.2)*1000;o0.call(UI,...n);setTimeout(next,Math.min(n[2]??3,3.2)*1000+250)};
 UI.toast=function(a,b='',t=3){if(window.TEST!==undefined)return o0.call(UI,a,b,t);if(a==cur&&performance.now()<till){o0.call(UI,a,b,t);return}if(Intro.on&&/העיר חיה|הניווט יצא/.test(a))return;if(performance.now()<till){if(W.length>1)W.shift();W.push([a,b,t]);return}W.unshift([a,b,t]);next()};
 // the big title is kept for real moments: not over your head at the start, and a new level is only a line
 const T0=UI.title;UI.title=function(a,b,c){if(Intro.on||Intro.cine>0||G.state=='talk')return;if(/^רמה /.test(a))return UI.toast(a,c||'',2.6);return T0.apply(this,arguments)};
 // the invented players talk with their mouths; the chat is for people
 const y0=Net.say;Net.say=function(n,t,me){if(!me&&!this.R.size&&n!=RP.name&&window.TEST===undefined&&!/מחובר/.test(t)&&(Intro.on||touch||n&&!Dir.op&&!Q.on&&!P.car))return;return y0.apply(this,arguments)};
 // what happens in the street is told, but does not take over your navigation
 const m0=City.make;City.make=function(k){const g=RP.gps,e=m0.call(this,k);if(e&&RP.gps===e.gps)RP.gps=g||null;return e};const e0=City.end;City.end=function(...a){e0.apply(this,a);this.t=38+Math.random()*30};
 const s=document.createElement('style');s.textContent=`
#hnt{position:fixed;left:50%;bottom:calc(26px + var(--sb,0px));transform:translate(-50%,8px);max-width:min(720px,60vw);padding:10px 18px;border-radius:12px;background:rgba(8,14,19,.78);color:#f3eee3;font:600 18px/1.5 Assistant,Arial,sans-serif;direction:rtl;text-align:center;opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;z-index:6}#hnt.on{opacity:1;transform:translate(-50%,0)}body:not(.live) #hnt{opacity:0}
#hnt kbd{display:inline-block;min-width:26px;padding:1px 7px;margin:0 2px;border-radius:6px;background:#f3eee3;color:#10181f;font:700 15px/1.6 Arial,sans-serif;text-align:center;direction:ltr;box-shadow:0 2px 0 #9a9384}
.mob #hnt{font-size:15px;padding:7px 12px;max-width:min(340px,38vw);bottom:auto;top:calc(76px + var(--st,0px))}@media(orientation:portrait){.mob #hnt{max-width:86vw;top:auto;bottom:calc(250px + var(--sb,0px))}}
.inrp #to{background:rgba(8,14,19,.72);border-radius:12px;padding:9px 16px 10px;width:max-content;max-width:min(460px,76vw);text-shadow:none;top:15%}.mob.inrp #to #tob{font-size:15px}@media(orientation:landscape){.mob.inrp #to{max-width:36vw}}
.fst.mob #pp{visibility:hidden!important}.fst.mob #hnt{top:calc(10px + var(--st,0px));font-size:17px;max-width:40vw}@media(orientation:portrait){.fst.mob #hnt{top:auto;max-width:86vw}}
.mob.inrp #chl{max-height:44px;overflow:hidden}
.cine #tw{top:6%!important}.cine #rph,.cine #hpw,.cine #pp,.cine #hw,.cine #lf,.cine #mm,.cine #touch,.cine #nav,.cine #chl,.cine #to,.cine #wbar,.cine #ch,.cine #tags,.cine #st0,.cine #prompt,.cine #xh,.fst #prompt,.bare #xh{visibility:hidden!important}`;document.head.append(s)}
