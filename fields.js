// fields.js – three more airfields: in the valley, by the lake and up in the mountains; each with a runway, lights, a desk, hangars and a landing beam
'use strict';
const FDEF=[
 {k:'emek',n:'שדה העמק',X:290,Z:-640,S:170,y:31,dir:1,c:[.42,.47,.36],r:[.16,.24,.13],d:'מסלול בין גבעות ירוקות'},
 {k:'agam',n:'שדה האגם',X:-60,Z:650,S:170,y:24,dir:-1,c:[.78,.80,.80],r:[.05,.22,.42],d:'נחיתה מעל המים'},
 {k:'har',n:'שדה ההר',X:-1150,Z:-1150,S:176,y:100,dir:-1,c:[.46,.38,.30],r:[.34,.12,.07],d:'רמה בגובה 100 מטר. הכי קשה'}];
const Fields={L:[],
 init(){this.L=[{k:'air',n:'שדה התעופה נתניה',X:Air.X,Z:Air.Z,S:Air.S,y:14,RZ:Air.RZ,half:176,dir:1,d:'הבית. המסלול הכי ארוך',home:1}];for(const f of FDEF){const F={...f,RZ:f.Z-60,half:f.S-14};this.L.push(F);Regions.push([f.X,f.Z,f.S,f.y]);REG.push(f.k);RNAME[f.k]=f.n;RG[f.k]=Regions[Regions.length-1];MapInfo[f.k]={start:[40,66]};PLACES[f.k]=[];REnv[f.k]='rday'}},
 in(x,z,m=2){return this.L.find(F=>!F.home&&Math.abs(x-F.X)<F.S+m&&Math.abs(z-F.Z)<F.S+m)},
 at(p,m=40){return Air.in(p[0],p[2])?this.L[0]:this.in(p[0],p[2],m)},
 near(p){return this.L.reduce((a,b)=>hyp(a.X-p[0],a.RZ-p[2])<hyp(b.X-p[0],b.RZ-p[2])?a:b)},
 paved(F,a,b){return Math.abs(a)<F.half&&Math.abs(b+60)<13.5||a>-62&&a<112&&b>-48&&b<58},
 shape(h){for(const F of this.L){if(F.home)continue;const{X,Z,S,y,RZ}=F;
   // open sky in front of both ends of the runway
   for(let j=Math.max(1,Math.ceil((RZ-240+HALF)/HC));j<=Math.min(HN-2,(RZ+240+HALF)/HC);j++)for(let i=Math.max(1,Math.ceil((X-S-470+HALF)/HC));i<=Math.min(HN-2,(X+S+470+HALF)/HC);i++){const x=i*HC-HALF,z=j*HC-HALF;if(Math.max(Math.abs(x-X),Math.abs(z-Z))<S+8)continue;if(x>860&&z>-120)continue;const d=Math.max(0,Math.abs(x-X)-S),s=Math.abs(z-RZ),w=(1-sstep(105,225,s))*(1-sstep(330,470,d)),q=j*HN+i;h[q]=lerp(h[q],Math.min(h[q],y+d*.045),w)}
   for(let j=Math.ceil((Z-S+HALF)/HC);j<=(Z+S+HALF)/HC;j++)for(let i=Math.ceil((X-S+HALF)/HC);i<=(X+S+HALF)/HC;i++){const a=i*HC-HALF-X,b=j*HC-HALF-Z;if([[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].every(q=>this.paved(F,a+q[0],b+q[1])))Track.low[j*HN+i]=16}}},
 spot(F,k){if(F.home)return Fly.spot[k];const i=['prop','gulf','fight','heli','liner'].indexOf(k);return[F.X+[-34,-4,30,70,70][i],F.Z+(k=='heli'?-20:26)]},
 desk:F=>F.home?[Air.X+98,Air.Z+63.5]:[F.X+40,F.Z+64],
 build(){for(const F of this.L){if(F.home)continue;const{X,Z,y,S}=F,mk=(f,far,low)=>{const g=new Geo();f(g);if(low)Geo.X=low;const m=g.build();Geo.X=0;const c=[0,1,2].map(i=>(m.lo[i]+m.hi[i])/2);G.static.push({m,st:1,far:far||0,lod:120,b:[M.id()],p:c,r:hyp(...[0,1,2].map(i=>m.hi[i]-m.lo[i]))/2})},
   pad=(g,x0,x1,z0,z1,c,o,st=12)=>{for(let x=x0;x<x1;x+=st)for(let z=z0;z<z1;z+=st){const a=Math.min(x1,x+st),b=Math.min(z1,z+st),k=.94+((x*7+z*13|0)%5+5)%5*.025;g.poly([[X+x,y+o,Z+z],[X+a,y+o,Z+z],[X+a,y+o,Z+b],[X+x,y+o,Z+b]],c.map(v=>v*k),5,[0,1,0])}},W=[.82,.82,.78],YL=[.78,.58,.06],H=F.half;
  mk(g=>{pad(g,-H,H,-73.5,-46.5,F.k=='har'?[.10,.092,.085]:[.070,.072,.078],.045);pad(g,-62,112,-46.5,58,[.15,.15,.145],.042);for(let a=-H+26;a<H-36;a+=22)pad(g,a,a+11,-60.4,-59.6,W,.065);for(const s of[-1,1]){pad(g,-H+2,H-2,-60+s*12.6-.15,-60+s*12.6+.15,W,.065,60);for(let k=0;k<8;k++)pad(g,s>0?H-18:-H+4,s>0?H-4:-H+18,-71+k*2.9,-69.6+k*2.9,W,.065,20);for(const b of[-68,-54])pad(g,s>0?H-52:-H+34,s>0?H-34:-H+52,b,b+2.4,W,.065,20)}
   for(const k of['prop','gulf','fight']){const[a]=this.spot(F,k);pad(g,a-X-.12,a-X+.12,-60,44,YL,.066,60)}const q=this.spot(F,'heli');for(let i=0;i<30;i++){const t=i/30*TAU;g.box(q[0]+Math.cos(t)*7,y+.066,q[1]+Math.sin(t)*7,.16,.01,1.4,W,{ry:-t})}g.box(q[0]-1.5,y+.068,q[1],.5,.01,4,W);g.box(q[0]+1.5,y+.068,q[1],.5,.01,4,W);g.box(q[0],y+.068,q[1],3,.01,.5,W)},0);
  mk(g=>{// terminal, tower, hangar
   openHouse(g,X+40,Z+74,26,16,5,[[0,0,5,'d'],[1,0,4,'d'],[0,-8,4,'w'],[0,8,4,'w'],[1,-8,4,'w'],[1,8,4,'w']],F.c,4,{trim:F.r,dh:3.3});signText(g,F.n,X+40,y+6.3,Z+65.4,Math.PI,1.7,[1,.97,.88],F.r);signText(g,F.n,X+40,y+6.3,Z+82.6,0,1.5,[1,.97,.88],F.r);T4(g,X+33,y+.1,Z+75,7,1.1,.9,F.r,{mat:1});for(let i=0;i<4;i++){g.box(X+44+i*1.4,y+.55,Z+78,1.1,.12,.7,[.10,.14,.20],{ch:.04});g.box(X+44+i*1.4,y+.95,Z+78.3,1.1,.7,.10,[.10,.14,.20],{ch:.04})}g.box(X+40,y+4.7,Z+74,18,.06,.3,[.95,.97,1],{mat:2});TW.lamps.push([X+40,y+4.2,Z+74]);
   const a=X+66,b=Z+74;T4(g,a,y,b,4.6,13,4.6,F.c);g.box(a,y+14.5,b,7.4,3,7.4,[.02,.05,.07],{mat:13,ch:.5});g.box(a,y+16.3,b,8.4,.5,8.4,F.r,{mat:1});g.cyl([a,y+16.5,b],[a,y+21,b],.08,.03,6,C.met);g.ball(a,y+21.1,b,.18,.18,.18,8,[1,.05,.02],{mat:2});
   openHouse(g,X-26,Z+74,30,24,9,[[0,0,20,'d'],[1,9,3,'d']],F.c,7,{trim:F.r,dh:7.2,roof:[.24,.25,.27]});signText(g,'האנגר',X-26,y+9.9,Z+61.4,Math.PI,1.3,[1,.97,.88],F.r);for(const s of[-1,0,1])g.box(X-26+s*8,y+8.6,Z+74,.3,.08,18,[.95,.97,1],{mat:2});TW.lamps.push([X-26,y+7.6,Z+74]);for(let i=0;i<5;i++)g.cyl([X-38+i*.9,y+.1,Z+80],[X-38+i*.9,y+1.1,Z+80],.38,.38,12,[[.10,.22,.42],[.45,.08,.05],[.50,.42,.08]][i%3],{mat:1});
   // fuel truck stand-in, crates, benches
   T4(g,X+96,y+.1,Z+48,2.3,2.2,6,[.75,.62,.10],{mat:1});g.cyl([X+96,y+2.2,Z+45.5],[X+96,y+2.2,Z+50.5],.9,.9,14,[.80,.80,.78],{mat:1});for(const[u,v]of[[-50,60],[-52,62],[-50,64]])T4(g,X+u,y,Z+v,1.4,1.3,1.4,C.wood,{mat:5})},0,.5);
  mk(g=>{for(const[a,b,w,d]of[[0,-S,2*S,.25],[0,S,2*S,.25],[-S,0,.25,2*S],[S,0,.25,2*S]])T4(g,X+a,y-.3,Z+b,w,1.5,d,[.33,.36,.38],{mat:7});for(let i=0;i<=16;i++)for(const s of[-1,1]){const a=X-H+4+i*(H*2-8)/16;g.cyl([a,y,Z-60+s*14.4],[a,y+.35,Z-60+s*14.4],.08,.08,6,C.blk);g.ball(a,y+.42,Z-60+s*14.4,.15,.12,.15,8,[1,.86,.5],{mat:2})}for(let i=0;i<9;i++)for(const s of[-1,1])g.ball(X+s*(H+1),y+.4,Z-72+i*3,.16,.14,.16,8,[.1,1,.25],{mat:2});
   for(const a of[-60,24,110]){g.cyl([X+a,y,Z+59],[X+a,y+10,Z+59],.2,.12,8,C.met,{mat:1});Col.circle(X+a,Z+59,.25,y-1,y+10);g.box(X+a,y+10,Z+59,3,.8,.4,[.1,.1,.1],{mat:1});g.box(X+a,y+10,Z+58.75,2.6,.6,.06,[1,.97,.88],{mat:2});TW.lamps.push([X+a,y+8,Z+56])}g.cyl([X-74,y,Z-36],[X-74,y+6,Z-36],.08,.06,8,C.met,{mat:1});for(let i=0;i<4;i++)g.cyl([X-74+i*.7,y+5.8-i*.06,Z-36],[X-73.3+i*.7,y+5.74-i*.06,Z-36],.42-i*.07,.35-i*.07,12,i%2?[.9,.9,.88]:[.85,.25,.04],{open:1})},0,.4)}
  R.trees=R.trees.filter(t=>!this.in(t.x,t.z))},
 // ---------- the desk in every terminal ----------
 go(F){Talk.close();if(P.car||P.jet||RP.w>0||RP.jail)return UI.toast('לא עכשיו');RP.pay(-Math.min(40,G.cr),'טיסה ל'+F.n);R.fade=0;const q=this.desk(F);P.p=[q[0]-4,F.y+.3,q[1]-4];P.v=[0,0,0];P.yaw=Math.PI;UI.title('',F.n,F.d)},
 menu(F){const C=[{ic:'🛩️',n:'לקחת כלי טיס',d:'קל, סילון, מסוק, קרב',b:[['לבחור',()=>Hangar.menu()]]},{ic:'🎓',n:'קורס טיס',d:RP.data().plic?'יש לך רישיון. השכרה בחצי מחיר':'המראה, פנייה, נחיתה. רישיון נותן השכרה בחצי מחיר',b:[['להתחיל',()=>Airline.school(),!!Q.on]]},...this.L.filter(x=>x!==F).map(x=>({ic:'🧳',n:'טיסת נוסעים אל '+x.n,d:x.d+`. עד ${Airline.pay(F,x)}$ לפי איכות הנחיתה`,b:[['לקחת',()=>Airline.route(F,x),!!Q.on]]})),{ic:'🎯',n:'אתגר נחיתה',d:'מתחילים באוויר, מול שדה אקראי. השיא שלך: '+(Comp.rec('land')||0)+' מתוך 100',b:[['להתחיל',()=>Airline.challenge(),!!Q.on]]},{ic:'🌍',n:'לעבור לשדה אחר',d:'40$, בלי לטוס',b:this.L.filter(x=>x!==F).map(x=>[x.n.replace(/^שדה /,''),()=>this.go(x)])}];Pan.open(F.n,F.d,C)},
 near1(){if(P.car||P.jet||P.dead||RP.jail)return null;const F=this.at(P.p);if(!F)return null;const q=this.desk(F);return d2(q[0],q[1])<(F.home?2.4:3.6)?Object.assign(()=>this.menu(F),{l:'דלפק הטיסות'}):null},
 // four lamps beside the runway: red is low, white is high
 world(){for(const F of this.L){const c=R.cam;if(hyp(F.X-c[0],F.RZ-c[2])>900)continue;const s=c[0]<F.X?-1:1,x=F.X+s*(F.half-46),d=Math.abs(c[0]-x),e=(c[1]-F.y)/Math.max(8,d);for(let i=0;i<4;i++){const w=e>.055+i*.016;R.draws.push({m:w?Me.papiW:Me.papiR,b:[M.t(x,F.y+.5,F.RZ+19+i*2.2)],r:1,p:[x,F.y+.5,F.RZ+19]})}}}};
Fields.init();
{const s0=Track.shape;Track.shape=function(h){s0.call(this,h);Fields.shape(h)};
 const c0=Track.clamp;Track.clamp=function(p){if(!P.jet&&!P.para){const F=Fields.in(p[0],p[2],90);if(F){const L=F.S-2;p[0]=clamp(p[0],F.X-L,F.X+L);p[2]=clamp(p[2],F.Z-L,F.Z+L);return}if(regionAt(p[0],p[2])=='valley'&&p[0]<700)return}return c0.call(this,p)};
 const u0=Ops.update;Ops.update=function(dt){u0.call(this,dt);if(G.rp&&!P.jet&&!P.para&&Fields.in(P.p[0],P.p[2],40))Track.clamp(P.p)};
 const o0=Track.on,i0=Track.in;const b0=Ops.boot;Ops.boot=function(){b0.call(this);Fields.build();for(const[k,c]of[['papiW',[1.6,1.6,1.5]],['papiR',[1.8,.08,.04]]]){const g=new Geo();g.ball(0,0,0,.42,.42,.42,8,c,{mat:2});Me[k]=g.build(1)}};
 const w0=RP.world;RP.world=function(dt){w0.call(this,dt);Safe('fieldsW',()=>Fields.world())};const n0=RP.near;RP.near=function(){return Fields.near1()||n0.call(this)};
 const e0=Econ.places;Econ.places=function(){if(this.L)return this.L;return e0.call(this)};
 // the aircraft you pick waits at the field you are in
 const f0=Fly.fresh;Fly.fresh=function(k,F){const j=f0.call(this,k);if(F&&!F.home){const s=Fields.spot(F,k);j.p=[s[0],hAt(...s)+j.o.gh,s[1]];j.at=F}return j};
 const g0=Hangar.go;Hangar.go=function(k){const F=Fields.at(P.p);if(!F||F.home||P.car||P.jet||RP.w>0||k=='liner')return g0.call(this,k);Talk.close();const i=Fly.J.findIndex(j=>j.k==k);Fly.J[i]=Fly.fresh(k,F);const s=Fields.spot(F,k);R.fade=0;P.p=[s[0]-3.4,F.y+.3,s[1]+2];P.v=[0,0,0];P.yaw=-Math.PI/2;P.pitch=0;UI.toast(JETS[k].n+' מוכן',(touch?'הכפתור':'E')+' לעלות',4)}}
