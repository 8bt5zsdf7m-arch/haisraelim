// armory.js – real gun models (Quaternius, CC0) in the hands and on the walls of the gun shops: walk up, look, buy
'use strict';
const FLAT=(()=>{const m=M.id();m[10]=.09;return m})();
const Gun={M:{},
 tri(k){if(this.M[k])return this.M[k];if(!this.B){const s=atob(GUNB.b),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);this.B=b.buffer;GUNB.b=''}const[o,n]=GUNB.i[k];return this.M[k]={n,v:new Int16Array(this.B,o,n*9),c:new Uint8Array(this.B,o+n*18,n)}},
 // adds a gun to a mesh, using the mesh's current transform
 add(g,k){const q=this.tri(k),C=GUNB.c;for(let t=0;t<q.n;t++){const p=[0,1,2].map(i=>[0,1,2].map(j=>q.v[t*9+i*3+j]/20000)),n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),c=C[q.c[t]],wood=c[0]>c[2]*1.14,z=c.map(v=>(v/255)**1.35*(wood?1.6:1.15)),i=p.map(a=>g.vert(a,n,z,wood?0:1));g.i.push(...i)}return g},
 S:{rifle:['rifle',0,-.070,.070],dmr:['dmr',0,-.070,.070],auto:['auto',0,-.070,.070],sniper:['sniper',0,-.070,.070],shot:['shot',0,-.055,.070],smg:['smg',0,-.070,.070],pistol:['pistol',0,-.055,.022],revolver:['revolver',0,-.055,.022]},
 W:['rifle','launch','sniper','shot','lmg','pistol','taser','','smg','revolver','dmr','auto','mini','bat']};
{const b0=Ops.boot;Ops.boot=function(){b0.call(this);try{for(const k in Gun.S){const[n,x,y,z]=Gun.S[k],g=new Geo();g.push(M.t(x,y,z));Gun.add(g,n);g.pop();Me['show_'+k]=g.build(1)}Gunshop.boot()}catch(e){console.error(e)}}}
const Gunshop={L:[],
 // left wall and right wall, five places on each: what is really for sale
 SELL:[[5,9,8,3,13],[0,10,2,11,12]],
 boot(){for(const s of TW.shops)if(s.k=='gun')this.fit(s)},
 fit(s){const x=s.dx,z=s.dz-8,y=hAt(x,z)+.02,g=new Geo(),wood=[.17,.115,.07],bd=[.46,.40,.31],it=[];
  const board=(cx,cz,w,ry)=>{g.push(M.all(M.t(cx,y,cz),M.ry(ry)));g.box(0,2.15,0,w,2.75,.06,bd,{mat:0});for(let i=0;i<=w/.5;i++)g.box(-w/2+i*.5,2.15,.034,.012,2.75,.006,[.24,.20,.15]);for(const h of[.78,3.54])g.box(0,h,.03,w+.1,.08,.10,wood,{mat:5});g.box(0,3.42,.30,w*.94,.05,.10,[1,.95,.84],{mat:2});return()=>g.pop()},
   hang=(k,px,py,o=1)=>{g.push(M.all(M.t(px,py,.13),M.ry(-Math.PI/2*o)));Gun.add(g,k);g.pop();for(const q of[-.14,.14])g.box(px+q,py-.05,.08,.015,.02,.10,[.5,.5,.5],{mat:1})};
  // side walls: a glass case under every weapon, the weapon on the board, a price below it
  this.SELL.forEach((R0,si)=>{const sx=si?1:-1,ry=-sx*Math.PI/2,end=board(x+sx*8.22,z,11.0,ry);
   R0.forEach((w,i)=>{const G0=GUNS.find(q=>q[0]==w),px=-4.4+i*2.2,k=Gun.W[w],big=!!Gun.S[k];
    g.box(px,2.02,.045,1.72,.98,.03,[.66,.64,.58],{mat:0});g.box(px,1.40,.075,1.60,.21,.03,[.70,.52,.10],{mat:0});g.push(M.all(M.t(px,1.40,.092),FLAT));signText(g,`${G0[1]}  ${G0[3]}$`,0,0,0,0,.155,[.02,.02,.02]);g.pop();
    if(big){g.push(M.t(px+({pistol:-.09,revolver:-.11,smg:-.02}[k]??-.18),2.05,.14));const s=/pistol|revolver/.test(k)?2.1:k=='smg'?1.5:1.25;g.push(M.all(M.s(s),M.ry(-Math.PI/2)));Gun.add(g,Gun.S[k][0]);g.pop();g.pop()}
    else it.push({hang:k,p:[px,2.03,.16]});
    const pt=(a,b)=>{const m=M.all(M.t(x+sx*8.22,y,z),M.ry(ry));return M.pt(m,[a,0,b])},a=pt(px,1.75),b=pt(px,.16);it.push({w,k,g:G0,at:a,on:[b[0],y+2.05,b[2]],ry})});
   // spare guns above
   const up=si?['rifle2','dmr2','sniper2','shot2','smg2','rifle']:['shot','smg2','rifle2','dmr','smg','shot2'];up.forEach((k,i)=>hang(k,-4.55+i*1.85,2.98,i%2?1:-1));
   // cases
   for(let i=0;i<2;i++){const c=-2.75+i*5.5;g.box(c,.44,.62,4.6,.78,.72,wood,{mat:5,ch:.02});g.box(c,.86,.62,4.5,.03,.64,[.03,.07,.05]);const small=['pistol','revolver','pistol2','revolver2'];for(let q=0;q<6;q++){g.push(M.all(M.t(c-1.9+q*.76,.90,.66),M.rz(Math.PI/2),M.rx(.0),M.ry(0)));Gun.add(g,small[(q+i+si)%4]);g.pop();g.box(c-1.9+q*.76,.885,.86,.20,.012,.06,[.85,.84,.78])}for(const[a,b,w0,d0]of[[c,.94,4.6,.02],[c,.62+.35,0,0]])if(w0)g.box(a,1.06,b,w0,.02,.02,[.5,.5,.5],{mat:1});for(const e of[-2.3,2.3])for(const f of[.30,.94])g.box(c+e,.96,f,.02,.20,.02,[.5,.5,.5],{mat:1});const m=M.all(M.t(x+sx*8.22,y,z),M.ry(ry)),q=M.pt(m,[c,0,.62]);Col.box(q[0],q[2],ry,2.3,.40,y-1,y+1.05)}
   end()});
  // behind the counter
  {const end=board(x-2.2,z-5.74,11.4,0),A=['sniper','rifle','dmr','shot','sniper2','rifle2','dmr2','shot2','auto','smg','rifle','dmr'];A.forEach((k,i)=>hang(k,-4.4+(i%4)*2.9,[2.9,2.3,1.7][i/4|0],i%2?1:-1));for(let i=0;i<10;i++)g.box(-5+i*1.1,1.12,.20,.34+(i%3)*.08,.20,.24,[[.10,.14,.07],[.30,.22,.05],[.24,.05,.04],[.09,.10,.12]][i%4],{ch:.01});g.box(0,1.0,.2,11,.04,.34,wood,{mat:5});signText(g,'כל נשק מחייב רישיון',0,3.78,.05,0,.26,[1,.62,.25]);end()}
  // on the counter: a mat, two pistols, ammunition
  {const t=y+1.17;g.box(x-.6,t,z-3,1.7,.015,.56,[.03,.10,.07]);for(const[k,a,r]of[['pistol2',-1.1,.5],['revolver',-.35,-.4]]){g.push(M.all(M.t(x+a,t+.035,z-2.95),M.ry(r),M.rz(Math.PI/2)));Gun.add(g,k);g.pop()}for(let i=0;i<7;i++)g.cyl([x+.1+i*.045,t,z-2.86],[x+.1+i*.045,t+.06,z-2.86],.010,.008,7,[.62,.44,.14],{mat:1});for(let i=0;i<3;i++)g.box(x-3+i*.42,t+.10,z-3.1,.34,.20,.22,[[.30,.22,.05],[.10,.14,.07],[.24,.05,.04]][i],{ch:.01})}
  // vests and helmets on stands by the entrance
  for(const sx of[-1,1]){const px=x+sx*4.3,pz=z+4.7,h=human({acc:1,bare:1,vest:1,helm:sx<0,cap:sx>0?1:0});g.push(M.all(M.t(px,y+.12,pz),M.ry(sx*.35)));const n0=h.v.map(v=>{const c=v[3]>=20?[.055,.060,.050]:v[2];return g.vert(v[0],v[1],[c[0]*(v[2][0]||1),c[1]*(v[2][1]||1),c[2]*(v[2][2]||1)],0)});h.i.forEach(i=>g.i.push(n0[i]));g.cyl([0,-.12,0],[0,1.6,0],.03,.03,8,[.3,.3,.3],{mat:1});g.cyl([0,-.12,0],[0,-.06,0],.28,.26,16,[.12,.12,.12],{mat:1});g.pop();Col.box(px,pz,0,.3,.3,y-1,y+2)}
  g.box(x-3,y+.03,z+.6,8.8,.012,4.4,[.20,.045,.035],{mat:0});
  Geo.X=.12;const m=g.build();Geo.X=0;const c=[0,1,2].map(i=>(m.lo[i]+m.hi[i])/2);G.static.push({m,st:1,far:touch?55:85,lod:18,b:[M.id()],p:c,r:hyp(...[0,1,2].map(i=>m.hi[i]-m.lo[i]))/2});
  // things without a small model use the ones the game already has
  this.L.push({s,x,z,y,it:it.filter(i=>i.w!=null)})},
 near(){const p=P.p;let b=null,bd=1.35;for(const S of this.L)if(Math.abs(S.x-p[0])<9&&Math.abs(S.z-p[2])<7)for(const i of S.it){const d=d2(i.at[0],i.at[2]);if(d<bd){bd=d;b=i}}return b},
 price(i){const lic=RP.role=='cop'||Life.D().gun;return Math.round(i.g[3]*(lic?1:1.25)*(Biz.D().gun?.7:1))},
 take(i){const w=i.w,n=i.g[1],p=this.price(i);if(RP.w>0)return UI.toast('לא מוכרים למבוקשים','קודם תיפטר מהמשטרה');const D=WEAP[w],bar=(v,m)=>'▰'.repeat(clamp(Math.round(v/m*8),1,8)).padEnd(8,'▱'),st=w==13?'':` כוח ${bar(D.dmg*(D.pel||1),110)} קצב ${bar(1/Math.max(.05,D.rate),16)} מחסנית ${D.mag}.`;
  Talk.open({n,r:P.has[w]?'שלך':p+'$'},i.g[4]+'.'+st,P.has[w]?[{t:'להחזיק ביד',f:()=>{P.w=w;UI.mode();Talk.close()}},{t:'תחמושת ושיפורים',f:()=>Econ.guns(1)},{t:'להחזיר לקיר',f:()=>Talk.close()}]:[{t:'לקנות',s:p+'$',off:G.cr<p,f:()=>{RP.pay(-p,n);P.has[w]=true;P.ammo[w]=D.mag;P.res[w]=Math.max(P.res[w]||0,D.mag*3);P.w=w;UI.mode();RP.save();A.ok();Talk.close();UI.toast(n,'שלך. שומרים על הנצרה')}},{t:'להחזיר לקיר',f:()=>Talk.close()}])},
 draw(){const i=this.near();for(const S of this.L){if(hyp(S.x-R.cam[0],S.z-R.cam[2])>40)continue;for(const q of S.it){const m=Me['show_'+q.k];if(!m)continue;const on=q===i&&!P.car;if(!on&&Gun.S[q.k])continue;const a=on?R.time*1.3:q.ry-Math.PI/2,f=on?.55:0,s=/pistol|revolver/.test(q.k)?1.9:q.k=='bat'?1.3:1.2;R.draws.push({m,b:[M.all(M.t(q.on[0]+Math.sin(q.ry)*f,q.on[1]-(on?.28:0),q.on[2]+Math.cos(q.ry)*f),M.ry(a),M.s(s))],r:1,p:q.on,ns:1})}}}};
{const n0=RP.near;RP.near=function(){if(!P.dead&&!P.car&&!this.jail&&!this.rob){const i=Gunshop.near();if(i)return Object.assign(()=>Gunshop.take(i),{l:(P.has[i.w]?'':'לבדוק: ')+i.g[1]+(P.has[i.w]?', שלך':` ${Gunshop.price(i)}$`)})}return n0.call(this)};
 const w0=worldDraw;worldDraw=function(dt){w0(dt);if(G.rp&&G.state!='title')Gunshop.draw()}}
