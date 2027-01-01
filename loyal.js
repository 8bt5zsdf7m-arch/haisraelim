// loyal.js – "נאמנות": the moustached boss, the special unit under Shai, and turfing for every side
'use strict';
const BOSSN='האיש והשפם',SHAI='שי לוצו המקורי',NBR=t=>TW.turf.some(q=>q.o==RP.gang&&Math.abs(q.i-t.i)+Math.abs(q.j-t.j)==1);
{const b0=Ops.boot;Ops.boot=function(){b0.call(this);for(const[k,o]of[['mrs',{hair:.7,bare:1,stache:1,chain:1}]]){Geo.X=.052;Me[k]=human(o);Me[k+'_l']=human({...o,lod:1});Geo.X=0}}}
const BPAL=Pal(SKINS[1],HAIRS[0],[.035,.035,.04],[.035,.035,.04],[.02,.02,.02],[.55,.40,.10],[0,0,0],[0,0,0]),SPAL=Pal(SKINS[1],HAIRS[1%HAIRS.length],[.10,.11,.13],[.05,.055,.065],[.02,.02,.02],[.05,.05,.06],[0,0,0],[0,0,0]);
const Turf={
 mine:()=>TW.turf.filter(t=>t.o==RP.gang).length,sp:()=>RP.role=='cop'&&!!RP.data().sp,
 can(){return RP.gang>=0||this.sp()},
 // gangs grow from the streets they already hold, the unit clears whatever a gang holds
 list(){const home=t=>GANG.some(q=>q.at[0]==t.i&&q.at[1]==t.j);return TW.turf.filter(t=>this.sp()?t.o>=0:t.o!=RP.gang).map(t=>({t,d:d2(...t.tag),h:home(t),n:!this.sp()&&NBR(t)})).sort((a,b)=>(b.n-a.n)*60+a.d-b.d)},
 name:t=>{let b='',m=1e9;for(const[n,x,z]of PLACES.town){const q=tw(x,z),d=hyp(q[0]-t.x,q[1]-t.z);if(d<m){m=d;b=n}}return(m<30?'':'ליד ')+b},
 menu(){if(!this.can())return Talk.open({n:'TURFING',r:''},'רק מאפיה, גאנג או יחידה מיוחדת יכולים להילחם על שטחים.',[{t:'הבנתי'}]);const sp=this.sp(),L=this.list().slice(0,6);
  Talk.open({n:'TURFING',r:sp?'יחידה מיוחדת':GANG[RP.gang].n},`${GANG.map((g,i)=>`${g.n}: ${TW.turf.filter(t=>t.o==i).length}`).join(', ')}, חופשיים: ${TW.turf.filter(t=>t.o<0).length}.\n${sp?'מגיעים לסימון, מתחילים טיהור והודפים שני גלים. כל שטח נקי: 450$.':`מגיעים לסימון, מרססים תגית והודפים שני גלים. כל שטח שלך מכניס 20$ בדקה, עכשיו ${this.mine()*20}$.`}`,[...L.map(q=>({t:this.name(q.t),s:`${q.t.o<0?'חופשי':'של '+GANG[q.t.o].n}, ${Math.round(q.d)} מ׳${q.h?', הבסיס שלהם':q.n?', גובל בשטח שלך':''}`,f:()=>{Talk.close();RP.gps=[q.t.tag[0],q.t.tag[1],sp?'טהר את השטח':'כבוש את השטח'];UI.toast('השטח סומן',sp?'בסימון מתחילים את הטיהור':'בסימון מרססים את התגית')}})),{t:'סגור'}])}};
{const n0=RP.near;RP.near=function(){const r=n0.call(this);if(r||P.car||P.dead||this.jail||this.war)return r;const A2=(l,f)=>Object.assign(f,{l});
  if(Turf.sp())for(const t of TW.turf)if(t.o>=0&&d2(...t.tag)<2.4)return A2('התחל טיהור',()=>this.tag(t));
  const s=G.ents.find(e=>e.shai&&!e.dead);if(s&&dP(s.p)<2.8&&!s.fear)return A2('דבר עם '+SHAI,()=>Shai.talk());return r}}
{const p0=RP.phone;RP.phone=function(){p0.call(this);if(this.jail||G.state!='talk')return;const b=document.createElement('button');b.className='alt';b.innerHTML='<b>TURFING</b><small>שליטה על שטחים</small>';b.onclick=()=>{A.click();Turf.menu()};$('tko').prepend(b)}}
addEventListener('keydown',e=>{if(!G.rp||e.repeat||G.typing||e.code!='KeyB')return;if(G.state=='play'&&!RP.jail&&!P.dead)Turf.menu()});
// ---------- the special unit ----------
const Shai={
 talk(){const sp=Turf.sp(),n={n:SHAI,r:'ראש המוסד'};if(RP.gang>=0)return Talk.open(n,'אני יודע מי אתה ומי שלח אותך. תגיד לאיש והשפם שאני סבלני.',[{t:'ללכת'}]);if(!sp)return Talk.open(n,'אנחנו לא מופיעים בעיתון. אם אתה נכנס, אתה נכנס עד הסוף.',[{t:'להצטרף ליחידה המיוחדת',f:()=>{Talk.close();Shai.join(1)}},{t:'לא היום'}]);
  const go=(k,t,d,pay)=>({t,s:pay+'$',off:!Plan.idle(),f:()=>Plan.play(O(k,t,d,pay))});Talk.open(n,'מה עושים היום?',[go('raid','פשיטה על בסיס','',600),go('siege','חילוץ מהבנק','',800),{t:'TURFING, טיהור שטחים',s:'450$ לשטח',f:()=>Turf.menu()},{t:'לעזוב את היחידה',f:()=>{Talk.close();Shai.join(0)}},{t:'ביי'}])},
 join(v){store.set({rp:{...RP.data(),sp:v,sd:1}});if(RP.role!='cop')RP.setRole('cop');this.kit();RP.look();RP.save();UI.title(v?'היחידה המיוחדת':'חזרת למשטרה',v?SHAI:'רס״ל דורון',v?'רובה סער, שוטגן ושכפ״ץ':'')},
 kit(){if(!Turf.sp())return;for(const[w,r]of[[0,180],[3,24]]){P.has[w]=true;P.ammo[w]=P.ammo[w]||WEAP[w].mag;P.res[w]=Math.max(P.res[w],r)}P.arm=100;UI.mode()}};
{const l0=RP.look;RP.look=function(){l0.call(this);if(Turf.sp()){P.mesh='swat';P.pal=SWPAL(this.sk)}};const r0=RP.rn;RP.rn=function(...a){return Turf.sp()?'יחידה מיוחדת':r0.apply(this,a)};
 const c0=Citi.prototype.setRole;Citi.prototype.setRole=function(r){c0.call(this,r);if(this.crew&&r=='cop'&&Turf.sp()){this.mesh='swat';this.pal=SWPAL(this.i);this.gun=2}};
 const p0=RP.pop;RP.pop=function(){p0.call(this);const q=near0(TW.jailOut[0]+9,TW.jailOut[1]+1,'town'),s=new Ped(q[0],q[1],{stay:[q[0],q[1],Math.PI],nm:SHAI,mesh:'c_man',pal:SPAL,hp:9999});s.shai=true;G.ents.push(s);Shai.kit()};
 const r1=RP.setRole;RP.setRole=function(r,q){if(!q&&r!='cop'&&this.data().sp)store.set({rp:{...this.data(),sp:0}});return r1.call(this,r,q)};
 // the boss keeps his own face wherever he is created
 const d0=Gang.prototype.draw;Gang.prototype.draw=function(L){if(!this.bz&&this.nm===BOSSN){this.bz=1;this.mesh='mrs';this.pal=BPAL}return d0.call(this,L)}}
{const w0=RP.world;RP.world=function(dt){w0.call(this,dt);if(!Turf.sp()||G.state!='play')return;const c=R.cam;for(const t of TW.turf)if(t.o>=0&&hyp(t.tag[0]-c[0],t.tag[1]-c[2])<70)R.draws.push({m:Me.ring,b:[M.t(t.tag[0],hAt(...t.tag)+.12+Math.sin(G.t*2)*.03,t.tag[1])],r:1.4,ns:true})}}
