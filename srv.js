// srv.js – the server by name: who is in, the link everybody can use, quiet for who disturbs, and where the map comes from
'use strict';
const Srv={mute:new Set(),
 text(){if(Web.on)return Net.on?SRV+': '+(Net.list().length?`${Net.list().length+1} שחקנים`:'שחקן אחד'):SRV+': '+(Web.st||'מתחבר...');return Net.on?(Net.list().length?`${Net.list().length+1} שחקנים`:'הזמן חברים'):'לשרת '+SRV},
 // one plain filter for the open chat
 bad:/(זונ[הו]|שרמוט|בן ?זונ|כוס ?אמ|מניאק|קוקסינל|fuck|nigg|cunt|whore)/gi,clean:t=>t.replace(/(https?:\/\/|www\.)\S+/gi,'[קישור]').replace(Srv.bad,m=>'*'.repeat(m.length))};
{const i0=Online.invite;Online.invite=async function(){const t='בוא לשחק איתי בשרת '+SRV+': '+SITE0;let ok=0;try{if(touch&&navigator.share){await navigator.share({text:t});return}}catch(e){if(e?.name=='AbortError')return}try{await navigator.clipboard.writeText(t);ok=1}catch(e){}
  if(G.state=='talk'||G.state=='play')Talk.open({n:ok?'הקישור הועתק':'הקישור לשרת',r:SRV},SITE0+'\nנכנסים בלי הרשמה, מהמחשב או מהטלפון. כולם באותה עיר.',[{t:'סגור'}]);else{const s=$('inv');s.textContent=ok?'הקישור הועתק. הדבק ושלח':SITE0}};
 const m0=Online.menu;Online.menu=function(){if(!Web.on&&!Net.on){Talk.open({n:'שרת '+SRV,r:''},'השרת הפתוח נמצא באתר המשחק:\n'+SITE0+'\nשם כולם נכנסים בלי הרשמה ונפגשים באותה עיר.',[{t:'להעתיק קישור',f:()=>this.invite()},{t:'סגור'}]);return}if(Web.on&&!Net.on)return Talk.open({n:'שרת '+SRV,r:''},Web.st||'מתחבר...',[{t:'סגור'}]);return m0.call(this)};
 const f0=Online.friend;Online.friend=function(r){const o0=Talk.open;Talk.open=function(n,t,L){Talk.open=o0;const q=Srv.mute.has(r.nm);L.splice(L.length-1,0,{t:q?'לבטל השתקה':'להשתיק בצ׳אט',s:'רק אצלך',f:()=>{q?Srv.mute.delete(r.nm):Srv.mute.add(r.nm);Talk.close();UI.toast(r.nm+(q?' שוב בצ׳אט':' הושתק'))}});return o0.call(this,n,t,L)};try{f0.call(this,r)}finally{Talk.open=o0}};
 const s0=Net.say;Net.say=function(n,t,me){if(n&&Srv.mute.has(n))return;return s0.call(this,n,n&&n!==RP.name?Srv.clean(String(t)):t,me)};
 const b=$('onb');if(b){let k='';setInterval(()=>{const v=G.rp&&G.state=='play'&&!RP.jail,s=v?Srv.text():'';if(s!=k||b.textContent!=s){k=s;b.textContent=s;b.style.display=s?'':'none'}},250)}
 const T=$('title');if(T){const c=document.createElement('small');c.id='crdt';c.dir='rtl';c.textContent=(Web.on?'שרת '+SRV+', עד 24 שחקנים בעיר. החיבור ישיר בין השחקנים, ולכן כתובת ה־IP שלך גלויה טכנית למחשבים שלהם. ':'')+'מפה: © OpenStreetMap contributors, ODbL. משחק מקורי, לא קשור לחברות או למותגים.';const s=document.createElement('style');s.textContent='#crdt{display:block;max-width:640px;margin-top:10px;font-size:13px;line-height:1.35;opacity:.72}';document.head.append(s);($('igb')?.parentNode||T).append(c)}}

// nobody knocks on the window of a moving aircraft
{const b0=RP.bust;RP.bust=function(...a){if(P.jet&&(P.jet.v>3||!P.jet.g)){this.arr=0;return}return b0.apply(this,a)};const k0=Law.check;Law.check=function(dt){if(P.jet||P.para)return;return k0.call(this,dt)}}
