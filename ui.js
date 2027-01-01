// ui.js – the screen: San-style status in the corner, a real phone with apps, and hand-friendly controls on a touch screen
'use strict';
const ICO={fire:'<path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',jump:'<path d="M5 13l7-8 7 8M12 6v14"/>',phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10.5 18.5h3"/>',hand:'<circle cx="12" cy="12" r="9"/><path d="M10 17V7h3a3 3 0 010 6h-3"/>',gas:'<path d="M12 20V5M6 11l6-6 6 6"/>',brk:'<path d="M12 4v15M6 13l6 6 6-6"/>',med:'<path d="M12 5v14M5 12h14"/>'},
 svg=k=>`<svg viewBox="0 0 24 24" width="46%" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none">${ICO[k]}</svg>`;
{const s=document.createElement('style');s.textContent=`
#talk>div{max-height:94dvh;overflow:auto;overscroll-behavior:contain}
#cell{display:none;position:fixed;inset:0;z-index:24;background:rgba(6,10,14,.35);align-items:center;justify-content:flex-start;padding:0 5vw;direction:rtl}#cell.on{display:flex}
#cell>div{width:min(370px,94vw);height:min(720px,96dvh);background:#0c1218;border:8px solid #20272e;border-radius:38px;display:flex;flex-direction:column;overflow:hidden;color:#f0ebe0;box-shadow:0 20px 60px #000a}
#cell header{display:flex;justify-content:space-between;align-items:center;padding:12px 20px 8px;font-weight:700;font-size:15px}#cell header b{font-size:17px}
#cell .acc{margin:0 14px 8px;padding:10px 14px;border-radius:16px;background:#17212a;display:flex;justify-content:space-between;align-items:center;font-size:15px}#cell .acc b{font-size:22px;color:#8fe08c;direction:ltr}
#cell .apps{flex:1;overflow:auto;overscroll-behavior:contain;padding:6px 12px 12px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px 6px;align-content:start;grid-auto-rows:max-content}
#cell .apps button{background:none;border:0;padding:0;min-height:0!important;height:auto!important;color:inherit;display:grid;justify-items:center;gap:5px;font:600 13px/1.15 Assistant,Arial,sans-serif;text-align:center}#cell .apps button:disabled{opacity:.35}
#cell .apps i{width:58px;height:58px;border-radius:15px;display:grid;place-items:center;font-size:29px;font-style:normal;transition:transform .1s}#cell .apps button:active i{transform:scale(.92)}#cell .apps .hot i{outline:3px solid #ffb35c;outline-offset:2px}
#cell footer{padding:8px 14px 14px}#cell footer button{width:100%;min-height:46px;border-radius:14px;border:0;background:#26323c;color:#f0ebe0;font:700 16px Assistant,Arial,sans-serif}
#hw{display:none}
@media(pointer:fine){
.inrp #rph{left:auto!important;right:18px!important;top:12px!important;width:240px!important;justify-items:start!important;text-align:right!important;text-shadow:0 1px 3px #000,0 0 2px #000!important}.inrp #rpm{font-size:40px!important;direction:ltr!important}.inrp #rps{direction:ltr!important}.inrp #rpr{font-size:15px!important}
.inrp #st0,.inrp #cmp{display:none!important}.inrp #hpw{left:auto!important;right:18px!important;bottom:auto!important;top:112px!important;width:220px!important;height:9px!important;transform:none!important;border:2px solid #0b1015!important;box-sizing:content-box!important;border-radius:3px!important}
.inrp.live #hw{display:grid!important;position:fixed!important;right:266px!important;top:14px!important;width:128px!important;justify-items:center!important;z-index:4!important;pointer-events:none!important;color:#f0ebe0!important;text-shadow:0 1px 3px #000!important;font-weight:700!important}#hw canvas{width:128px!important;height:64px!important;filter:drop-shadow(0 1px 2px #000)!important}#hw span{font-size:19px!important;direction:ltr!important}#hw small{font-size:14px!important;opacity:.85!important}
.inrp.live #lf{left:auto!important;right:18px!important;top:132px!important;display:flex!important;gap:12px!important;font-size:13px!important}
.inrp #pp:empty{display:none!important}.inrp #pp{top:160px!important;width:250px!important;padding:8px 12px 9px!important;border-radius:8px!important}#pp b{font-size:15px!important;opacity:.75!important}#pp .s0,#pp .s2{display:none!important}#pp .s1{font-size:17px!important}
.inrp #chl{top:14px!important;left:18px!important;width:min(400px,34vw)!important;font-size:16px!important;text-shadow:0 1px 2px #000,0 0 3px #000!important}
.inrp #fpsg{left:auto!important;right:14px!important;top:auto!important;bottom:8px!important;font-size:12px!important;opacity:.45!important}
.inrp #wbar{transition:opacity .4s!important;opacity:0!important}.inrp #wbar.sh{opacity:1!important}
}
#pgas,#pbrk{display:none}
.mob.inrp.live #lf{display:none}.mob.inrp.live.low #lf{display:flex;gap:10px;top:auto;bottom:calc(10px + var(--sb,0px));left:50%;transform:translateX(-50%)}
.mob .b{backdrop-filter:none;border-color:rgba(240,235,224,.28)}.mob.inrp #bfire,.mob.inrp #bjump,.mob.inrp #bphone{display:grid;place-items:center}
.mob.inrp #bact{font-size:18px;white-space:nowrap;box-shadow:0 3px 14px #0006}
.mob.inrp.car #bfire{width:62px!important;height:62px!important;--x:28px!important;--y:246px!important}.mob.inrp.car.bare #bfire{display:none}
.mob.inrp.car #pgas{display:grid;place-items:center;--x:20px;--y:44px;width:86px;height:112px;border-radius:22px;background:rgba(56,140,84,.72)}
.mob.inrp.car #pbrk{display:grid;place-items:center;--x:118px;--y:44px;width:76px;height:86px;border-radius:20px;background:rgba(160,52,36,.72)}
.mob.inrp.car #bjump{--x:206px!important;--y:52px!important;width:58px;height:58px}.mob.inrp.car #bact{--x:20px!important;--y:172px!important}
#bjump span{width:100%;place-items:center}.mob #bjump .foot,.mob.car #bjump .brake{display:grid}.mob:not(.car) #bjump .brake,.mob.car #bjump .foot{display:none}
.mob.inrp.car #spd{left:auto!important;right:calc(16px + var(--sr))!important;bottom:auto!important;top:calc(176px + var(--st))!important;transform:scale(.62)!important;transform-origin:top right!important}.mob.inrp.car #to{top:calc(330px + var(--st))}.mob.inrp.car #chl{right:calc(104px + var(--sr))}
@media(orientation:landscape){.mob.inrp.car #spd{top:calc(6px + var(--st))!important;right:calc(88px + var(--sr))!important}.mob.inrp.car #to{top:calc(168px + var(--st))}.mob.inrp.car #pgas{--y:22px}.mob.inrp.car #pbrk{--y:22px}.mob.inrp.car #bjump{--y:30px!important}.mob.inrp.car #bact{--y:146px!important}.mob.inrp.car #bfire{--y:212px!important}}
@media(max-width:520px){#cell{justify-content:center;padding:0}}
@media(max-height:480px){#cell>div{width:min(620px,86vw);border-radius:26px;border-width:6px}#cell .apps{grid-template-columns:repeat(7,minmax(0,1fr));gap:10px 4px}#cell .apps i{width:50px;height:50px;font-size:25px}#cell header{padding:6px 18px 4px}#cell .acc{padding:4px 14px;margin-bottom:4px}#cell footer{padding:4px 14px 8px}#cell footer button{min-height:40px}}
`;document.head.append(s)}
// ---------- the phone ----------
const Cell={
 I:[[/חברים|אונליין/,'👥','#2f7d4f','חברים'],[/TURFING/,'🗺️','#6b3fa0','שטחים'],[/^לוח המשימות/,'🎯','#b5452c','משימות'],[/ניווט|GPS/,'🧭','#1f6fb5','ניווט'],[/זמן את הרכב/,'🚗','#2b5f8a','הרכב שלי'],[/^התיק שלי$/,'🎒','#8a5a2b','תיק'],[/העסקים/,'💼','#37506b','עסקים'],[/^הדף שלי/,'📸','#b83280','הדף שלי'],[/לצלם/,'🤳','#5b3f91','מצלמה'],[/להיות כל אחד/,'🎭','#7a2f5f','תפקיד'],[/^תפקידים/,'🛠️','#8a6a1f','עבודות'],[/חבורות/,'🤜','#444c55','חבורות'],[/מה יש בעיר/,'🏙️','#2f6b78','בעיר'],[/ממשלה/,'🏛️','#5d5a45','ממשלה'],[/חילופים/,'🔁','#2e7a74','חילופים'],[/מסלול/,'🏁','#26292d','מסלול'],[/תחרויות/,'🏆','#9a7413','תחרויות'],[/במשטרה/,'🚔','#23427a','תיק פלילי'],[/מסמכים/,'🪪','#456','תעודות'],[/חוקי העיר/,'⚖️','#6a4a35','חוקים'],[/צ׳יטים/,'✨','#a8481f','צ׳יטים'],[/רדיו/,'📻','#7b3b2f','רדיו'],[/צ׳אט/,'💬','#2f8a46','צ׳אט'],[/שחקנים/,'🌐','#335c7d','שחקנים'],[/ידיים/,'🙌','#666','ידיים'],[/גייס/,'💪','#5a3a2a','שומר'],[/מבצע/,'🔥','#a33a1c','מבצע'],[/מחסום/,'🚧','#a0671a','מחסום'],[/מחשב/,'💻','#24465f','מחשב'],[/השכרה/,'🔑','#4b6b2f','השכרה'],[/אירוע/,'📢','#a03050','אירוע'],[/לקרוא ל/,'📞','#2f7d4f','לקרוא'],[/סיבוב|חבורה/,'🚶','#4a5560','חבורה'],[/התפטר/,'📤','#555','להתפטר']],
 show(){const T=[...$('tko').children].map(b=>({b,t:(b.querySelector('b')||b).textContent.replace(/^\d+\.\s*/,''),s:b.querySelector('small')?.textContent||''})).filter(x=>x.t!='סגור');let C=$('cell');if(!C){C=el('div');C.id='cell';document.body.append(C);C.addEventListener('pointerdown',e=>{if(e.target===C)Talk.close()})}
  C.innerHTML='';const D=el('div'),H=el('header'),hm=el('b','',RP.clock());H.append(hm,el('span','',RP.name));const A0=el('div','acc');A0.append(el('span','',RP.rn()+(RP.w?`, ${'★'.repeat(RP.w)}`:'')),el('b','',G.cr.toLocaleString('en')+'$'));const L=el('div','apps');
  const at=t=>{const i=this.I.findIndex(q=>q[0].test(t));return i<0?99:i};T.sort((a,b)=>at(a.t)-at(b.t));for(const x of T){const q=this.I[at(x.t)]||[0,'📌','#445',x.t],b=el('button'),i=el('i','',q[1]);i.style.background=q[2];b.append(i,el('span','',q[3]));b.title=x.t+(x.s?': '+x.s:'');b.disabled=x.b.disabled;if(/עכשיו|הצטרף/.test(x.s+x.t))b.className='hot';b.onclick=()=>{this.hide();x.b.click()};L.append(b)}
  const F=el('footer'),c=el('button','','סגור');c.onclick=()=>{A.click();Talk.close()};F.append(c);D.append(H,A0,L,F);C.append(D);C.classList.add('on');$('talk').classList.remove('on')},
 hide(){$('cell')?.classList.remove('on')}};
{const o0=Talk.open;Talk.open=function(...a){Cell.hide();return o0.apply(this,a)};const c0=Talk.close;Talk.close=function(...a){Cell.hide();return c0.apply(this,a)};const p0=RP.phone;RP.phone=function(){p0.call(this);if(!this.jail&&G.state=='talk'&&$('talk').classList.contains('on'))Cell.show()}}
// ---------- the corner: weapon picture, ammunition, level ----------
const Hud={ic:{},
 icon(w){if(this.ic[w])return this.ic[w];const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),S=Gun.S[Gun.W[w]];
  if(S){const q=Gun.tri(S[0]);let a=1e9,b=-1e9,u=1e9,v=-1e9;for(let i=0;i<q.n*9;i+=3){const z=-q.v[i+2],y=q.v[i+1];a=Math.min(a,z);b=Math.max(b,z);u=Math.min(u,y);v=Math.max(v,y)}const k=Math.min(236/(b-a),108/(v-u)),ox=128-(a+b)/2*k,oy=64+(u+v)/2*k;for(let t=0;t<q.n;t++){const C=GUNB.c[q.c[t]];g.fillStyle=g.strokeStyle=`rgb(${C.map(x=>Math.min(255,x*1.9+48)).join()})`;g.beginPath();for(let i=0;i<3;i++){const o=t*9+i*3;g[i?'lineTo':'moveTo'](ox-q.v[o+2]*k,oy-q.v[o+1]*k)}g.closePath();g.fill();g.stroke()}}
  else{g.font='84px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText({1:'🚀',4:'🧨',6:'⚡',7:'✊',12:'🌀',13:'🏏'}[w]||'✊',128,66)}return this.ic[w]=c},
 lvl(){return Math.floor(Math.sqrt(Math.max(0,RP.respect||0)/4))+1},
 tick(){if(!G.rp)return;const w=P.w,s=[w,P.ammo[w],P.res[w],P.rl>0,this.lvl()].join();if(s!=this.k){if(w!=this.w0){this.w0=w;this.wt=G.t+2.2}this.k=s;let e=$('hw');if(!e){e=el('div');e.id='hw';document.body.append(e)}e.innerHTML='';const no=w==7||w==13;e.append(this.icon(w),el('span','',no?'':P.rl>0?'טוען':`${P.ammo[w]} / ${P.res[w]}`),el('small','','רמה '+this.lvl()))}$('wbar').classList.toggle('sh',G.t<this.wt);
  if(touch){const n=Life.D(),b=document.body.classList;b.toggle('low',n.food<25||n.water<25);b.toggle('bare',w==7||w==13||w==6)}}};
{const t0=RP.tick;RP.tick=function(dt){t0.call(this,dt);Hud.tick()};
 // whoever stands right in front of the lens is not drawn
 const w0=worldDraw;worldDraw=function(dt){w0(dt);if(!G.rp||G.state=='title'||!R.cam||!Tps.on())return;const c=R.cam,hid=new Set();for(const d of R.draws)if(d.p&&!d.st&&!d.vm&&d.r>=2&&d.r<=2.2&&d.p!==P.p&&hyp(d.p[0]-c[0],d.p[2]-c[2])<1.9)hid.add(d.p);if(hid.size)R.draws=R.draws.filter(d=>!hid.has(d.p))}}
// ---------- touch: pictures on the buttons, pedals in the car ----------
if(touch){$('bfire').innerHTML=svg('fire');$('bphone').innerHTML=svg('phone');const j=$('bjump');j.querySelector('.foot').innerHTML=svg('jump');j.querySelector('.brake').innerHTML=svg('hand');
 const Ped=window.PEDAL={g:0,b:0};for(const[id,k,ic]of[['pgas','g','gas'],['pbrk','b','brk']]){const e=el('div','b');e.id=id;e.innerHTML=svg(ic);$('touch').append(e);const off=v=>{Ped[k]=0;e.classList.remove('dn')};e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();Ped[k]=1;e.classList.add('dn');try{e.setPointerCapture(v.pointerId)}catch(x){}});e.addEventListener('pointerup',off);e.addEventListener('pointercancel',off)}
 let was=0;const u0=P.update;P.update=function(dt){if(this.car){In.my=Ped.g-Ped.b;In.run=false;was=1}else if(was){was=0;Ped.g=Ped.b=0;In.my=0;In.mx=0}return u0.call(this,dt)};}
