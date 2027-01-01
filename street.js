// street.js – the SAN LEV ARI barbershop job, the crew that guards it, and the greenhouse: plant, water, grow, sell
'use strict';
const SALON='מספרת SAN LEV ARI',GREEN={beds:[],door:null,stall:null};
const PLANT=[{n:'בזיליקום',c:10,pay:28,t:50,col:[.10,.34,.07],f:0},{n:'ורדים',c:30,pay:85,t:130,col:[.10,.24,.07],f:[.62,.05,.08]},{n:'סחלבים',c:80,pay:230,t:300,col:[.14,.28,.12],f:[.62,.22,.60]}];
function greenHouse(g,x,z){const w=17,d=14,h=3.6,y=hAt(x,z)+.02,F=[.62,.66,.62];
 T4(g,x,y,z,w,.20,d,[.26,.19,.12],{no:1});
 // a low wall, a frame and a pitched ridge; the front stays open in the middle
 for(const[a,b,ww,dd]of[[0,-d/2,w,.25],[-w/2,0,.25,d],[w/2,0,.25,d],[-w/4-1,d/2,w/2-2,.25],[w/4+1,d/2,w/2-2,.25]])T4(g,x+a,y,z+b,ww,.9,dd,[.48,.45,.40]);
 for(let i=0;i<=5;i++){const u=x-w/2+i*w/5;for(const s of[-1,1]){g.cyl([u,y,z+s*d/2],[u,y+h,z+s*d/2],.05,.05,6,F,{mat:1});g.cyl([u,y+h,z+s*d/2],[u,y+h+1.7,z],.045,.045,6,F,{mat:1})}}
 for(const s of[-1,1])for(const[q,k]of[[h,1],[2.2,1],[h+.85,.5]])g.cyl([x-w/2,y+q,z+s*k*d/2],[x+w/2,y+q,z+s*k*d/2],.035,.035,5,F,{mat:1});g.cyl([x-w/2,y+h+1.7,z],[x+w/2,y+h+1.7,z],.05,.05,6,F,{mat:1});
 signText(g,'חממה',x,y+3.9,z+d/2+.1,0,.8,[.65,1,.55],[.03,.09,.04]);
 for(let i=0;i<4;i++)for(const s of[-1,1]){const a=x-w/2+2.4+i*4.05,b=z+s*3.6;T4(g,a,y+.1,b,3.0,.55,2.2,[.34,.22,.13],{mat:5});g.box(a,y+.67,b,2.7,.06,1.9,[.09,.06,.04]);GREEN.beds.push([a,b,y+.70])}
 T4(g,x+w/2+2.2,y,z+d/2-1.6,2.6,1,1.1,[.36,.24,.13],{mat:5});g.box(x+w/2+2.2,y+2.5,z+d/2-1.6,3.1,.08,1.9,[.12,.42,.16],{rx:.12});for(const s of[-1,1])g.cyl([x+w/2+2.2+s*1.3,y,z+d/2-2.3],[x+w/2+2.2+s*1.3,y+2.4,z+d/2-2.3],.04,.04,6,F,{mat:1});for(let i=0;i<6;i++)g.ball(x+w/2+1.2+i*.4,y+1.15,z+d/2-1.6,.16,.17,.16,8,PLANT[i%3].f||PLANT[0].col);
 GREEN.door=[x,z+d/2+1.2];GREEN.mid=[x,z];GREEN.stall=[x+w/2+2.2,z+d/2+.1];TW.lamps.push([x,y+3.2,z])}
const Gh={
 S(){return this.s||(this.s=RP.data().gh||{open:0,b:[],k:[0,0,0]})},save(){store.set({rp:{...RP.data(),gh:this.S()}})},
 // 0..1; watering once gives the plant a head start
 grow(b){return clamp((Date.now()-b.at)/1000/PLANT[b.p].t+(b.w?.35:0),0,1)},
 guards(){return G.ents.filter(e=>e.gh&&!e.dead)},
 spawn(){if(this.S().open||this.guards().length||d2(...GREEN.door)>70||d2(...GREEN.door)<14||RP.role=='cop'||this.gt>G.t)return;this.gt=G.t+240;for(let i=0;i<4;i++){const q=Flow.free('town',2,9,GREEN.door),e=new Gang(q[0],q[1],(Math.max(RP.gang,0)+1)%3,{hp:i?100:200,gun:i%2+1});e.gh=true;if(!i)e.nm='השומר של החממה';this.had=1;G.ents.push(e)}},
 open(why){this.S().open=1;this.save();A.ok();UI.toast('החממה שלך',why||'שותלים, משקים, מחכים ומוכרים בדוכן',4)},
 bed(i){const s=this.S(),b=s.b[i];
  if(!b)return Talk.open({n:'ערוגה',r:G.cr+'$'},'מה שותלים כאן?',[...PLANT.map((p,k)=>({t:p.n,s:`שתיל ${p.c}$, נמכר ב־${p.pay}$, גדל ${p.t<60?p.t+' שניות':(p.t/60).toFixed(0)+' דקות'}`,off:G.cr<p.c,f:()=>{RP.pay(-p.c,'שתיל '+p.n);s.b[i]={p:k,at:Date.now(),w:0};this.save();A.click();Talk.close()}})),{t:'לא עכשיו'}]);
  if(this.grow(b)>=1){s.k[b.p]++;s.b[i]=null;this.save();A.ok();return UI.toast('קטפת '+PLANT[b.p].n,'מוכרים בדוכן ליד הכניסה')}
  if(!b.w){b.w=1;this.save();A.noise(1800,.5,.10,'bandpass');return UI.toast('השקית','הצמח קפץ קדימה')}
  UI.toast(PLANT[b.p].n+' גדל',Math.round(this.grow(b)*100)+'%')},
 sell(){const s=this.S(),v=s.k.reduce((a,n,i)=>a+n*PLANT[i].pay,0),n=s.k.reduce((a,b)=>a+b,0);Talk.open({n:'דוכן הצמחים',r:G.cr+'$'},n?s.k.map((q,i)=>q?`${PLANT[i].n}: ${q}`:'').filter(Boolean).join(', '):'אין לך צמחים למכירה. קודם שותלים בחממה.',[{t:'למכור הכול',s:v+'$',off:!n,f:()=>{s.k=[0,0,0];this.save();RP.pay(v,'מכירת צמחים');RP.respect+=n;A.ok();Talk.close()}},{t:'ביי'}])},
 near(){if(!GREEN.door||P.car||P.dead||RP.jail)return null;const A2=(l,f)=>Object.assign(f,{l}),s=this.S();
  if(!s.open){if(d2(...GREEN.door)<3.2||d2(...GREEN.mid)<6)return A2('החממה',()=>Talk.open({n:'החממה',r:'נעולה'},RP.role=='cop'?'המקום פרטי. אפשר לקנות אותו כמו כל אזרח.':'כנופיה שומרת על המספרה ועל החממה. אפשר לסלק אותה, או לקנות את המקום.',[{t:'לקנות את החממה',s:'400$',off:G.cr<400,f:()=>{RP.pay(-400,'חממה');Talk.close();this.open()}},{t:'ללכת'}]));return null}
  if(d2(...GREEN.stall)<2.6)return A2('מכור צמחים',()=>this.sell());
  let b=-1,m=2.5;GREEN.beds.forEach((q,i)=>{const d=d2(q[0],q[1]);if(d<m){m=d;b=i}});if(b<0)return null;const q=s.b[b];return A2(!q?'שתול':this.grow(q)>=1?'קטוף '+PLANT[q.p].n:!q.w?'השקה':PLANT[q.p].n+' '+Math.round(this.grow(q)*100)+'%',()=>this.bed(b))},
 tick(){this.spawn();if(this.had&&!this.S().open&&!G.ents.some(e=>e.gh&&!e.dead)&&G.ents.some(e=>e.gh&&e.dead)&&d2(...GREEN.door)<60){this.had=0;this.open('סילקת את השומרים. עכשיו שותלים, משקים ומוכרים')}},
 draw(){if(!GREEN.door||hyp(GREEN.mid[0]-R.cam[0],GREEN.mid[1]-R.cam[2])>70)return;this.S().b.forEach((b,i)=>{if(!b)return;const q=GREEN.beds[i],k=.25+.75*this.grow(b);for(let a=0;a<3;a++)for(const e of[-.45,.45])R.draws.push({m:Me['plant'+b.p],b:[M.all(M.t(q[0]-.85+a*.85,q[2],q[1]+e),M.ry(a*2.1+i+e),M.s(k))],r:1.2,ns:true})})}};
function mPlant(p){const g=new Geo(),r=rng(41+p.t);for(let k=0;k<16;k++){const a=k/16*TAU*2.4,L=.20+r()*.16,y=.10+k*.040,c=Math.cos(a),s=Math.sin(a),w=.075;g.poly([[0,y,0],[c*L*.55-s*w,y+.10,s*L*.55+c*w],[c*L,y+.06,s*L],[c*L*.55+s*w,y+.10,s*L*.55-c*w]],vary(p.col,.8+r()*.6),8,[0,1,0])}g.cyl([0,0,0],[0,.78,0],.018,.012,5,[.12,.20,.06]);if(p.f)for(let k=0;k<5;k++){const a=k*1.26;g.ball(Math.cos(a)*.15*(k?1:0),.74+k%2*.08,Math.sin(a)*.15*(k?1:0),.075,.065,.075,8,vary(p.f,.8+r()*.5),{mat:0})}return g.build()}
{const b0=Ops.boot;Ops.boot=function(){b0.call(this);PLANT.forEach((p,i)=>Me['plant'+i]=mPlant(p))}}
{const n0=RP.near;RP.near=function(){return n0.call(this)||Gh.near()};const t0=RP.tick;RP.tick=function(dt){t0.call(this,dt);Gh.tick()};const w0=RP.world;RP.world=function(dt){w0.call(this,dt);Gh.draw()};const b1=RP.begin;RP.begin=function(){Gh.s=null;Gh.had=0;Gh.gt=0;b1.call(this)};
 const s0=RP.save;RP.save=function(){s0.call(this)};
 const sh=RP.shop;RP.shop=function(s){if(s.k!='salon')return sh.call(this,s);if(this.w>0)return UI.toast('הספר סגר את הדלת','קודם תיפטר מהמשטרה');Talk.open({n:SALON,r:G.cr+'$'},'שב, אחי. מה עושים היום?',[{t:'תספורת וזקן',s:'40$, מחזיר חיים וכבוד',off:G.cr<40,f:()=>{this.pay(-40,'תספורת');P.hp=P.max;this.respect+=2;A.ok();Talk.close();UI.toast('יצאת חדש','כולם שמים לב')}},{t:'זה שוד!',s:'צריך נשק ביד',off:this.role=='cop'||!isGun(P.w),f:()=>this.robStart(s)},{t:'ביי'}])}}
// ---------- the job ----------
const salon=()=>TW.shops.find(s=>s.k=='salon'),SJOB={t:'השוד אצל SAN LEV ARI',pay:1600,i:'המספרה של SAN LEV ARI עושה הכי הרבה כסף ברחוב, וכנופיה שלמה שומרת עליה ועל החממה מאחור. מורידים את השומרים, מרוקנים את הקופה ולוקחים את החממה.',s:()=>{const s=salon(),f=[s.dx,s.dz];return[ST.go(f,'סע למספרה של SAN LEV ARI',{r:34}),ST.kill(f,6,'הכנופיה ששומרת על המספרה',{boss:'רובי הספר',r:12}),ST.hold(()=>[s.ix,s.iz],'היכנס למספרה ורוקן את הקופה','מרוקן את הקופה',6,{on:()=>RP.crime(3,'שוד במספרה',P.p,true),end:()=>{s.cd=G.t+240;if(!Gh.S().open)Gh.open('החממה מאחורי המספרה עברה אליך')}}),ST.lose('המשטרה בדרך. תיעלם'),ST.go(HQ,'הבא את הכסף לשכונה',{r:6})]}};
LINES.gang.l.push(SJOB);SEASON.gang.l.splice(1,0,QC('gang',5));
// the side job sits outside the five numbered missions, so it must not mark them as done
{const w=Q.win;Q.win=function(){const s=this.on&&this.on.t==SJOB.t,k=this.key(),d=this.done[k];w.call(this);if(s)this.done[k]=d}}
// the camera stands a little further back so the whole street is in view
if(!touch)Tps.far=1.45;
