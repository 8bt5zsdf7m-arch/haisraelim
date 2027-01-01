// arena.js – 5v5 bot matches: palm compound, domination and team deathmatch, classes, streaks, scoreboard
'use strict';
const AR=SITES.arena,AX=62,AZ=48;
// ---------- foliage ----------
function mPalm(seed){const g=new Geo(),r=rng(seed),H=6.5+r()*3,lean=(r()-.5)*2.2,P=t=>[lean*t*t,H*t-.4,(r()*0+.3)*lean*t*t*.5];for(let i=0;i<9;i++){const a=P(i/9),b=P((i+1)/9);g.cyl(a,b,lerp(.21,.13,i/9)+.035,lerp(.2,.12,i/9),8,[.30,.24,.17],{mat:5,open:1})}
 const T=P(1),n=13;for(let k=0;k<n;k++){const a=k/n*TAU+r()*.3,L=2.9+r()*.9,up=k%2?.75:.25+r()*.2,c=Math.cos(a),s=Math.sin(a),R0=t=>[T[0]+c*L*t*(1-.12*t),T[1]+up*L*t*.75-1.5*L*t*t*.62,T[2]+s*L*t*(1-.12*t)],col=[.16+r()*.06,.24+r()*.07,.07];
  for(let i=0;i<13;i++){const t=.1+i/13*.9,p=R0(t),q=R0(t+.06),w=Math.sin(Math.min(1,t*1.1)*Math.PI*.86+.25)*.85;for(const e of[-1,1]){const tip=[p[0]-s*w*e+c*w*.55,p[1]-w*.38,p[2]+c*w*e+s*w*.55],N=norm([c*.3-s*e*.4,.9,s*.3+c*e*.4]);const A=g.vert(p,N,col,8),B=g.vert(q,N,col,8),D=g.vert(tip,N,vary(col,1.35),8);g.i.push(A,B,D)}}
  for(let i=0;i<5;i++)g.cyl(R0(i/5),R0((i+1)/5),.025,.018,3,[.25,.26,.10],{open:1})}
 for(let i=0;i<4;i++)g.ball(T[0]+Math.cos(i*1.7)*.24,T[1]-.2,T[2]+Math.sin(i*1.7)*.24,.13,.15,.13,8,[.2,.17,.06]);return g.build()}
function mBush(seed){const g=new Geo(),r=rng(seed);for(let k=0;k<26;k++){const a=r()*TAU,L=.7+r()*.8,o=r()*.3,c=Math.cos(a),s=Math.sin(a),w=.035+r()*.03,col=[.13+r()*.08,.2+r()*.08,.06],b=[c*o,-.05,s*o],m=[c*(o+L*.3),L*.75,s*(o+L*.3)],t=[c*(o+L*.75),L*.8,s*(o+L*.75)],N=norm([c*.4,.8,s*.4]);const v=[[b,-w],[b,w],[m,-w*.8],[m,w*.8],[t,0]].map(([p,e])=>g.vert([p[0]-s*e,p[1],p[2]+c*e],N,col,8));g.i.push(v[0],v[1],v[2],v[1],v[3],v[2],v[2],v[3],v[4])}return g.build()}
// ---------- building kit ----------
// opening: [side 0:-z 1:+z 2:-x 3:+x, offset, width, 'd'oor or 'w'indow]
function bld(g,X,Z,w,d,h,ops,c,mat,o={}){const y=AR.fy,t=.28,put=(cx,cz,sw,sd,a,b)=>{if(b-a>.04)sBox(g,X+cx,y+a,Z+cz,0,sw,b-a,sd,c,{mat})};
 for(let s=0;s<4;s++){const hz=s<2,L=hz?w:d,at0=(u,l,a,b)=>hz?put(u,(s?1:-1)*d/2,l,t,a,b):put((s==2?-1:1)*w/2,u,t,l,a,b);const L2=ops.filter(q=>q[0]==s).sort((a,b)=>a[1]-b[1]);let u=-L/2;
  for(const[,of,ow,k]of L2){const a=of-ow/2;at0((u+a)/2,a-u,0,h);const lo=k=='w'?1.0:0,hi=k=='w'?2.2:Math.min(h-.3,o.dh||2.6);at0(of,ow,0,lo);at0(of,ow,hi,h);
   const fr=(du,dw,a,b)=>{const p=hz?[of+du,(s?1:-1)*d/2,dw,t+.12]:[(s==2?-1:1)*w/2,of+du,t+.12,dw];g.box(X+p[0],y+(a+b)/2,Z+p[1],p[2],b-a,p[3],C.met,{mat:1})};fr(-ow/2,.1,lo,hi);fr(ow/2,.1,lo,hi);fr(0,ow+.1,hi,hi+.1);if(k=='w')fr(0,ow+.2,lo-.08,lo);u=of+ow/2}
  at0((u+L/2)/2,L/2-u,0,h)}
 for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])g.box(X+a*w/2,y+h/2,Z+b*d/2,.42,h+.1,.42,o.trim||C.con,{mat:4});
 g.box(X,y+.05,Z,w-.2,.14,d-.2,C.cond,{mat:4});
 if(!o.noroof){sBox(g,X,y+h,Z,0,w+.7,.22,d+.7,o.roof||C.cond,{mat:o.rm||4});if(o.gable){const n=Math.hypot(d/2+.5,1.5);for(const k of[-1,1])g.box(X,y+h+.95,Z+k*(d/4+.1),w+1,.09,n+.05,o.roof||C.cond,{mat:7,rx:k*Math.atan2(1.5,d/2+.5)})}else{for(const k of[-1,1]){g.box(X,y+h+.45,Z+k*(d/2+.25),w+.7,.5,.18,c,{mat});g.box(X+k*(w/2+.25),y+h+.45,Z,.18,.5,d+.7,c,{mat})}}}
 for(let i=-1;i<=1;i++)g.box(X+i*w*.3,y+h-.14,Z,.16,.24,d-.3,C.met,{mat:1});
 g.box(X,y+h-.32,Z,1.4,.06,.16,[1,.95,.8],{mat:2})}
function cont(g,x,z,turn,c,y0=0,open){const y=AR.fy+y0,w=turn?6.1:2.45,d=turn?2.45:6.1,h=2.6;if(!open)sBox(g,x,y,z,0,w,h,d,c,{mat:7});else{const s=.09;if(turn){sBox(g,x,y,z-d/2,0,w,h,s,c,{mat:7});sBox(g,x,y,z+d/2,0,w,h,s,c,{mat:7})}else{sBox(g,x-w/2,y,z,0,s,h,d,c,{mat:7});sBox(g,x+w/2,y,z,0,s,h,d,c,{mat:7})}sBox(g,x,y+h-.1,z,0,w,.12,d,c,{mat:7});g.box(x,y+.05,z,w,.1,d,C.wood,{mat:5})}
 for(const a of[-1,1])for(const b of[-1,1])g.box(x+a*w/2,y+h/2,z+b*d/2,.16,h+.06,.16,vary(c,.7),{mat:1});for(const b of[-1,1])for(const k of[0,h])g.box(x,y+k,z+b*d/2,w,.12,.12,vary(c,.7),{mat:1})}
const crate=(g,x,z,s,yaw=0,y0=0)=>{const y=AR.fy+y0;sBox(g,x,y,z,yaw,s,s*.9,s,[.32,.23,.13],{mat:5});g.push(Wm(x,y,z,yaw));for(const k of[-1,1])for(const e of[-1,1]){g.box(k*s*.47,s*.45,e*s*.505,s*.1,s*.92,.04,[.24,.17,.10],{mat:5});g.box(0,s*(k*.4+.45),e*s*.505,s,s*.1,.045,[.24,.17,.10],{mat:5});g.box(e*s*.505,s*.45,k*s*.47,.04,s*.92,s*.1,[.24,.17,.10],{mat:5})}g.pop()};
const APT=[['A',-39,5],['B',0,3],['C',39,-5]];
function arenaSite(g,X,Z){AR.fy=AR.y;const x=a=>X+a,z=a=>Z+a,B=[.42,.17,.11],S=[.30,.33,.33],W2=[.50,.49,.44];
 // outer wall
 for(let i=0;i<13;i++)for(const s of[-1,1])sBox(g,x(-60+i*10),AR.fy-.4,z(s*(AZ+1.5)),0,9.8,4.2,.5,W2,{mat:4});for(let i=0;i<10;i++)for(const s of[-1,1])sBox(g,x(s*(AX+3)),AR.fy-.4,z(-45+i*10),0,.5,4.2,9.8,W2,{mat:4});
 for(let i=0;i<26;i++)for(const s of[-1,1])g.cyl([x(-62+i*5),AR.fy+3.8,z(s*(AZ+1.5))],[x(-62+i*5),AR.fy+4.5,z(s*(AZ+1.2))],.03,.03,4,C.met);
 // A: large warehouse, enterable from three sides
 bld(g,x(-39),z(5),22,17,5.4,[[0,-5,3,'d'],[0,5,2.4,'w'],[1,5,3,'d'],[1,-4,2.4,'w'],[3,0,4,'d'],[2,3,2,'w'],[2,-4,2,'d']],S,7,{gable:1,roof:[.26,.13,.09],trim:C.met,dh:3});
 // C: walled yard with containers
 cont(g,x(31),z(-14),1,[.45,.13,.06]);cont(g,x(47),z(-13),0,[.08,.20,.28]);cont(g,x(47),z(-13),0,[.35,.30,.08],2.65);cont(g,x(49),z(3),0,[.12,.24,.15],0,1);cont(g,x(33),z(6),1,[.42,.38,.33]);cont(g,x(29),z(-3),0,[.08,.20,.28],0,1);
 crate(g,x(42),z(2),1.4,.3);crate(g,x(43.6),z(2.4),1.1,.1);crate(g,x(36),z(-10),1.3,.5);
 // brick blocks and sheds on the lanes
 bld(g,x(-17),z(-25),15,11,4,[[0,3,2,'d'],[1,-3,2,'d'],[1,3,2,'w'],[3,0,2,'d'],[2,0,2,'w'],[0,-4,2,'w']],B,6);
 bld(g,x(19),z(25),15,11,4,[[1,-3,2,'d'],[0,3,2,'d'],[0,-3,2,'w'],[2,0,2,'d'],[3,0,2,'w'],[1,4,2,'w']],B,6);
 bld(g,x(24),z(-30),14,9,3.6,[[1,0,3,'d'],[2,0,2,'d'],[1,-5,1.8,'w'],[0,0,2,'w'],[1,5,1.8,'w']],[.36,.37,.30],7,{gable:1,roof:[.2,.24,.16],trim:C.met});
 bld(g,x(-20),z(28),13,9,3.6,[[0,0,3,'d'],[3,0,2,'d'],[0,4.6,1.8,'w'],[1,0,2,'w'],[2,0,2,'d']],[.36,.37,.30],7,{gable:1,roof:[.2,.24,.16],trim:C.met});
 // control tower north of B
 {const cx=x(0),cz=z(-15),y=AR.fy;g.cyl([cx,y-.3,cz],[cx,y+13,cz],3.6,3,28,W2,{mat:4});Col.circle(cx,cz,3.7,y-1,y+13);for(const[a,b,r0,r1,c]of[[13,14.4,3,5.6,W2],[14.4,15.2,5.6,5.8,C.cond],[15.2,17.6,5.3,5.7,[.03,.06,.08]],[17.6,18.4,6.1,6.1,W2]])g.cyl([cx,y+a,cz],[cx,y+b,cz],r0,r1,28,c,{mat:a==15.2?1:4});for(let i=0;i<14;i++){const a=i/14*TAU;g.box(cx+Math.cos(a)*5.5,y+16.4,cz+Math.sin(a)*5.5,.16,2.5,.16,C.wh,{mat:1})}lattice(g,cx,y+18.4,cz,9,.8,.3,C.rust);g.box(cx,y+27.6,cz,.4,.4,.4,[1,.1,.05],{mat:2});dish(g,[cx+3,y+19.4,cz+1],.6,-.4,1.4,C.wh);
  for(let i=0;i<20;i++)g.box(cx+3.75*Math.cos(.7),y+.5+i*.62,cz+3.75*Math.sin(.7),.6,.05,.1,C.met,{mat:1,ry:-.7+Math.PI/2})}
 // B: plaza cover
 for(const[a,b,s,r]of[[-5,6,1.5,.2],[-6.4,5.2,1.1,.6],[5.5,-1,1.5,.1],[6.8,.2,1.1,.4],[4,9,1.2,.9],[-3.5,-4,1.3,.3]])crate(g,x(a),z(b),s,r);crate(g,x(-5.2),z(6.1),1,.7,1.35);
 for(const[a,b,w,d]of[[-9,0,.5,6],[9,6,.5,6],[0,11,7,.5],[-14,12,6,.5],[14,-9,6,.5],[-26,-10,.5,8],[24,10,.5,8],[-50,-13,8,.5],[50,16,8,.5],[-34,-20,7,.5],[36,20,7,.5],[-6,-38,8,.5],[6,38,8,.5],[-44,30,8,.5],[44,-32,8,.5]])sBox(g,x(a),AR.fy-.2,z(b),0,w,1.45,d,W2,{mat:4});
 cont(g,x(-12),z(-9),0,[.35,.30,.08]);cont(g,x(13),z(9),0,[.42,.12,.06]);cont(g,x(-52),z(-26),0,[.12,.24,.15],0,1);cont(g,x(-45),z(-33),1,[.08,.20,.28]);cont(g,x(52),z(27),0,[.42,.38,.33],0,1);cont(g,x(43),z(34),1,[.45,.13,.06]);cont(g,x(-38),z(33),0,[.35,.30,.08]);cont(g,x(38),z(-34),0,[.12,.24,.15]);
 // tanks, pipes, air conditioners, posts, wrecks
 for(const[a,b]of[[-55,14],[-55,20],[55,-20],[55,-26]]){g.cyl([x(a),AR.fy-.2,z(b)],[x(a),AR.fy+4.6,z(b)],2.2,2.2,22,W2,{mat:7});g.ball(x(a),AR.fy+4.6,z(b),2.2,.7,2.2,18,W2,{mat:1});Col.circle(x(a),z(b),2.25,AR.fy-1,AR.fy+5)}
 for(const[a,b,h,rz]of[[-24.8,-22,2.7,0],[-24.8,-27,2.7,0],[26.8,22,2.7,0],[26.8,28,2.7,0],[-28,-1,3.6,0]]){g.box(x(a),AR.fy+h,z(b),.5,.75,1.05,C.wh,{mat:1,ch:.04});const s=a<0?(a==-28?1:-1):1;g.cyl([x(a+s*.25),AR.fy+h,z(b)],[x(a+s*.27),AR.fy+h,z(b)],.3,.3,16,C.blk)}
 for(let i=0;i<5;i++)g.cyl([x(-50),AR.fy+4.9+i*.0,z(-3.7-i*.3)],[x(-28),AR.fy+4.9,z(-3.7-i*.3)],.09,.09,8,i%2?C.rust:C.met,{mat:1});
 for(const[a,b]of[[-30,-14],[30,14],[-10,20],[10,-22],[-52,0],[52,-6]]){g.cyl([x(a),AR.fy-.3,z(b)],[x(a),AR.fy+6.5,z(b)],.1,.07,8,C.met,{mat:1});g.box(x(a),AR.fy+6.5,z(b)+.5,.2,.1,1.1,C.met,{mat:1});g.box(x(a),AR.fy+6.42,z(b)+.85,.18,.04,.35,[1,.9,.7],{mat:2});Col.circle(x(a),z(b),.12,AR.fy-1,AR.fy+6.5)}
 wreck(g,x(-30),z(-31),.5,41);wreck(g,x(30),z(33),2.2,42);sandbags(g,x(-8),z(33),.1,5);sandbags(g,x(8),z(-33),.1,5);sandbags(g,x(-24),z(12),1.57,5);sandbags(g,x(26),z(-12),1.57,4);
 // reflecting pool
 {const q=Pool;for(const s of[-1,1]){sBox(g,q.x,AR.fy-.2,q.z+s*(q.d/2+.2),0,q.w+.8,.62,.4,W2,{mat:4});sBox(g,q.x+s*(q.w/2+.2),AR.fy-.2,q.z,0,.4,.62,q.d,W2,{mat:4})}g.box(q.x,AR.fy+.03,q.z,q.w,.06,q.d,[.12,.16,.15],{mat:4})}
 for(const s of[-1,1]){g.cyl([x(s*10),AR.fy-.2,z(s*44)],[x(s*10),AR.fy+6.4,z(s*44)],.07,.05,8,C.met,{mat:1});Col.circle(x(s*10),z(s*44),.12,AR.fy-1,AR.fy+6)}
 // painted capture letters and rings
 for(const[n,a,b]of APT)for(let i=0;i<40;i++){const t=i/40*TAU;g.box(x(a)+Math.cos(t)*6.2,AR.fy+.075,z(b)+Math.sin(t)*6.2,.12,.03,.55,[.75,.72,.62],{ry:-t})}
 for(const[a,b]of[[-27.5,9],[-27,10],[27,17],[-10.5,-14],[11.5,13.5],[41,-18],[-48,-9],[7.5,-10]])Barrels.push([x(a),z(b)])}
{const base=buildSites;buildSites=function(){const o=base(),g=new Geo();arenaSite(g,AR.x,AR.z);o.arena=g.build();return o}}
Object.assign(ENV,{tropic:{n:'אי',s:[4.4,3.55,2.65],e:[1.12,.12,0],d:.0024,x:1.12,r:0}});

// ---------- navigation: one distance field per destination ----------
const Nav={w:AX*2+2,h:AZ*2+2,f:[],nodes:[...APT.map(p=>[p[1],p[2]]),[-20,40],[20,40],[-20,-40],[20,-40],[-50,-20],[50,20],[0,24],[0,-26],[-17,-25],[19,25]],
 build(){const{w,h}=this,b=this.b=new Uint8Array(w*h),wx=i=>AR.x+i-AX-.5,wz=j=>AR.z+j-AZ-.5;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=[wx(i),0,wz(j)],y=hAt(p[0],p[2]);b[j*w+i]=(Col.push(p,.42,y+.5,y+1.5)||i<1||j<1||i>w-2||j>h-2)?1:0}
  const D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.42],[1,-1,1.42],[-1,1,1.42],[-1,-1,1.42]];
  this.f=this.nodes.map(([x,z])=>{const F=new Float32Array(w*h).fill(1e6);let s=this.cell(AR.x+x,AR.z+z);if(b[s]){let m=1e9;for(let q=0;q<w*h;q++)if(!b[q]){const d=hyp(q%w-s%w,(q/w|0)-(s/w|0));if(d<m){m=d;s=q}}s=[...Array(w*h).keys()].filter(q=>!b[q]).reduce((a,q)=>hyp(q%w-x-AX,(q/w|0)-z-AZ)<hyp(a%w-x-AX,(a/w|0)-z-AZ)?q:a)}F[s]=0;let L=[s];while(L.length){const N=[];for(const q of L){const i=q%w,j=q/w|0;for(const[a,c,k]of D){const u=i+a,v=j+c;if(u<0||v<0||u>=w||v>=h)continue;const e=v*w+u;if(b[e]||(a&&c&&(b[j*w+u]||b[v*w+i])))continue;if(F[q]+k<F[e]-1e-4){F[e]=F[q]+k;N.push(e)}}}L=N}return F});this.D=D},
 cell(x,z){return clamp(Math.round(z-AR.z+AZ+.5),0,this.h-1)*this.w+clamp(Math.round(x-AR.x+AX+.5),0,this.w-1)},
 // point a few cells down the field
 next(n,x,z,steps=3){const F=this.f[n],w=this.w;let q=this.cell(x,z);if(F[q]>1e5){let m=1e9,b=q;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){const e=q+a*w+c;if(F[e]<m){m=F[e];b=e}}q=b}for(let s=0;s<steps;s++){let m=F[q],b=q;for(const[a,c]of this.D){const e=q+c*w+a;if(F[e]<m&&!(a&&c&&(this.b[q+a]||this.b[q+c*w]))){m=F[e];b=e}}q=b}return[AR.x+q%w-AX-.5,AR.z+(q/w|0)-AZ-.5]},
 dist(n,x,z){return this.f[n][this.cell(x,z)]}};

// ---------- bots ----------
const CLS=[{n:'סער',d:'רובה סער ומטול רקטות',w:[0,1],k:undefined},{n:'פורץ',d:'שוטגן ורובה, ריצה מהירה',w:[3,0],k:undefined},{n:'צלף',d:'רובה צלפים ושוטגן',w:[2,3],k:'sniper'},{n:'תמיכה',d:'מקלע קל ומטול רקטות',w:[4,1],k:undefined}];
class Bot extends Soldier{constructor(n,team,i){super(AR.x,AR.z,{team});this.name=n;this.i=i;this.bot=true;this.k=this.dd=0;this.node=0;this.think=0;this.mesh=team?'ally':'foe';this.spawn()}
 spawn(){const[x,z]=Ar.spawnAt(this.team);this.p=[x,ground(x,z),z];this.dead=false;this.hp=100;this.fall=0;this.dt=0;this.vy=0;this.tg=null;this.last=null;this.goal=null;this.alert=1;this.yaw=this.team?0:Math.PI;this.gt=8+Math.random()*12;this.think=0;this.stuck=0;this.b=0;this.cd=.6}
 update(dt){G.src=this;if(this.dead){super.update(dt);if(this.dt>4)this.spawn();return false}
  this.think-=dt;if(this.think<0||(this.arr&&Ar.mode==0&&Ar.pts[this.node]?.o===this.team&&Math.random()<dt*.12)){this.think=9+Math.random()*9;this.arr=false;this.node=Ar.pick(this)}
  const D=Nav.dist(this.node,this.p[0],this.p[2]);
  if(!this.tg){if((this.lost||0)>1||!this.last)this.last=null;this.cr2=0;if(!this.last){this.t=.6;if(D>3.5){const[x,z]=Nav.next(this.node,this.p[0],this.p[2],3);this.goal=[x,z];this.fast=1.32}else{if(!this.arr){this.arr=true;this.think=Math.max(this.think,5)}this.fast=.7;if(!this.goal||Math.random()<dt*.6){const n=Nav.nodes[this.node];this.goal=[AR.x+n[0]+(Math.random()-.5)*8,AR.z+n[1]+(Math.random()-.5)*8];if(Nav.b[Nav.cell(...this.goal)])this.goal=null}}}}
  else{this.fast=1;if(this.goal&&Nav.b[Nav.cell(...this.goal)])this.goal=null}
  const o=[this.p[0],this.p[2]],w=!!this.goal&&!this.cr2;super.update(dt);if(w&&hyp(this.p[0]-o[0],this.p[2]-o[1])<dt*.8){this.stuck+=dt;if(this.stuck>1.1){const a=Math.random()*TAU;this.p[0]+=Math.sin(a)*.25;this.p[2]+=Math.cos(a)*.25;if(this.stuck>4){this.think=0;this.stuck=0;const c=Nav.next(this.node,this.p[0],this.p[2],1);this.p[0]=c[0];this.p[2]=c[1]}}}else this.stuck=0;
  this.hp=Math.min(100,this.hp+dt*5);return false}
 hit(d,p,dir,ex){if(this.dead)return;const me=G.credit,s=me?null:G.src;const kx=killed;super.hit(d*(this.team?1:Ar.df.hp),p,dir,ex);if(this.dead){this.dd++;Ar.kill(me?'me':s,this)}}}
const Ar={mode:0,cls:0,diff:1,df:{hp:1,a:1},DF:[{n:'קל',hp:1.35,a:1.7},{n:'רגיל',hp:1,a:1.15},{n:'קשה',hp:.8,a:.75}],pts:[],log:[],
 spawnAt(team){const s=team?1:-1;let best=null,bs=-1;for(let i=0;i<10;i++){const x=AR.x+(Math.random()-.5)*96,z=AR.z+s*(40+Math.random()*6);if(Nav.b[Nav.cell(x,z)])continue;let m=60;for(const e of G.ents)if(!e.dead&&e.bot&&e.team!=team)m=Math.min(m,hyp(e.p[0]-x,e.p[2]-z));if(!team&&!P.dead)m=Math.min(m,hyp(P.p[0]-x,P.p[2]-z));if(m>bs){bs=m;best=[x,z]}}return best||[AR.x+(Math.random()-.5)*6,AR.z+s*44]},
 pick(b){if(this.mode==1)return Math.random()*Nav.nodes.length|0;let r=0,m=1e9;this.pts.forEach((p,i)=>{const n=G.ents.filter(e=>e.bot&&e!==b&&!e.dead&&e.team==b.team&&e.node==i).length,s=Nav.dist(i,b.p[0],b.p[2])*.6+(p.o===b.team?38:0)+n*22+Math.random()*34;if(s<m){m=s;r=i}});return r},
 kill(by,v){const vn=v==='me'?'אתה':v.name,vt=v==='me'?1:v.team,k=by==='me'?'אתה':by?.name||'פיצוץ',kt=by==='me'?1:by?.team??(1-vt);this.log.unshift([k,kt,vn,vt,5]);this.log.length=Math.min(5,this.log.length);
  if(by==='me'){this.me.k++;this.me.s++;this.streak()}else if(by&&by.bot)by.k++;if(this.mode==1&&kt!=vt)this.sc[kt]++;this.lg=null},
 streak(){const s=this.me.s;if(s==3){UI.toast('רצף 3: סריקת לוויין','כל האויבים מסומנים');A.ok();for(const e of G.ents)if(e.bot&&!e.team)Ops.spot.set(e,18);this.uav=18}if(s==5){Ops.air++;UI.toast('רצף 5: תקיפה אווירית',touch?'ציוד, ואז תקיפה':'לחץ X וסמן מטרה');A.ok()}if(s==7||s>7&&s%4==3){this.dr=(this.dr||0)+1;Ops.drT=0;UI.toast('רצף '+s+': רחפן תקיפה',touch?'ציוד, ואז רחפן':'לחץ B');A.ok()}},
 load(){const c=CLS[this.cls];P.has=P.has.map((_,i)=>c.w.includes(i));P.ammo=WEAP.map(w=>w.mag);P.res=WEAP.map((w,i)=>i==1?1:Math.min(w.cap,w.mag*5));P.w=c.w[0];P.gren=2;P.med=1;P.max=100;P.sp=c.n=='פורץ'?1.12:1;P.rl=0;UI.mode()},
 start(){G.ar=this;this.df=this.DF[this.diff];this.sc=[0,0];this.goal=this.mode?40:100;this.t=480;this.tk=0;this.me={k:0,d:0,s:0,c:0};this.log=[];this.uav=0;this.dr=0;this.pts=APT.map(([n,x,z])=>({n,x:AR.x+x,z:AR.z+z,o:-1,v:0}));if(!Nav.f.length)Nav.build();Ops.air=0;
  G.ents=G.ents.filter(e=>e instanceof Barrel);const bl=['ברק','שקד','נועם','ליאור'],rd=['ויקטור','דרגו','קאי','מילוש','סמואל'];G.ents.push(...bl.map((n,i)=>new Bot(n,1,i)),...rd.map((n,i)=>new Bot(n,0,i)));this.load();this.put();
  step={txt:this.mode?'הגיעו ראשונים ל־40 חיסולים':'כבשו והחזיקו את A, B ו־C',tick:(s,dt)=>this.tick(dt),done:()=>false,mark:()=>this.mode?[]:this.pts.map(p=>[p.x,p.z,AR.fy+3.4,p.n,p.o])};UI.obj();UI.title(this.mode?'קרב צוותים':'שליטה','מתחם דקל','חמישה נגד חמישה');document.body.classList.add('arena')},
 put(){const[x,z]=this.spawnAt(1);P.p=[x,ground(x,z),z];P.v=[0,0,0];P.yaw=Math.atan2(x-AR.x,z-AR.z);P.pitch=0;P.hp=P.max;P.dead=false;P.prone=false;R.hit=0;R.sc=null;G.god=0;this.prot=1.6},
 died(by){this.me.d++;this.me.s=0;this.kill(by,'me')},
 respawn(){$('dead').classList.remove('on');this.load();this.put()},
 tick(dt){Cloth.step(dt);for(const s of[-1,1])R.draws.push({m:s>0?Me.flagG:Me.flagR,b:[M.all(M.t(AR.x+s*10,AR.fy+5.2,AR.z+s*44),M.ry(.5))],r:3});this.t-=dt;this.prot-=dt;for(const l of this.log)l[4]-=dt;const n0=this.log.length;this.log=this.log.filter(l=>l[4]>0);if(n0!=this.log.length)this.lg=null;if(this.uav>0){this.uav-=dt}
  if(!P.dead){P.p[0]=clamp(P.p[0],AR.x-AX-2.4,AR.x+AX+2.4);P.p[2]=clamp(P.p[2],AR.z-AZ-1,AR.z+AZ+1)}
  if(this.mode==0){UI.pt=UI.pt;for(const p of this.pts){let a=0,b=0;const me=!P.dead&&!G.fpv&&hyp(P.p[0]-p.x,P.p[2]-p.z)<6.4;if(me)a++;for(const e of G.ents)if(e.bot&&!e.dead&&hyp(e.p[0]-p.x,e.p[2]-p.z)<6.4)e.team?a++:b++;const was=p.o;if(a&&!b)p.v=Math.min(1,p.v+dt*(.14+.05*Math.min(a,3)));else if(b&&!a)p.v=Math.max(-1,p.v-dt*(.14+.05*Math.min(b,3)));
     if(p.v>=1)p.o=1;else if(p.v<=-1)p.o=0;else if((p.o==1&&p.v<=0)||(p.o==0&&p.v>=0))p.o=-1;if(p.o!=was){if(p.o==1){A.ok();UI.toast('הנקודה '+p.n+' שלנו');if(me){this.me.c++;Ops.xp(60,'כיבוש '+p.n)}}else if(was==1){UI.toast('איבדנו את '+p.n);A.tone(300,.4,.1,'triangle',180)}}
     if(me&&(p.o!=1||p.v<1)){UI.capt=b?'הנקודה '+p.n+' במחלוקת':'כובש את '+p.n;UI.capk=(p.v+1)/2;this.cp=true}}
   this.tk+=dt;if(this.tk>1.9){this.tk=0;for(const p of this.pts)if(p.o>=0)this.sc[p.o]++}}
  if(this.sc[0]>=this.goal||this.sc[1]>=this.goal||this.t<=0)this.over()},
 table(){const R0=[['אתה',1,this.me.k,this.me.d],...G.ents.filter(e=>e.bot).map(e=>[e.name,e.team,e.k,e.dd])].sort((a,b)=>b[2]-a[2]);const e=document.createElement('div');e.className='tbl';for(const t of[1,0]){const c=document.createElement('table'),h=document.createElement('tr');for(const x of[t?'הכוח שלנו':'האויב','חיסולים','נפילות']){const q=document.createElement('th');q.textContent=x;h.append(q)}c.className=t?'us':'them';c.append(h);for(const r of R0.filter(r=>r[1]==t)){const w=document.createElement('tr');if(r[0]=='אתה')w.className='me';for(const x of[r[0],r[2],r[3]]){const q=document.createElement('td');q.textContent=x;w.append(q)}c.append(w)}e.append(c)}return e},
 over(){const w=this.sc[1]>this.sc[0],d=this.sc[1]==this.sc[0];if(w){G.credit=true;Ops.xp(250,'ניצחון')}store.set({xp:Ops.xpv});G.state='end';step=null;In.reset();document.exitPointerLock?.();document.body.classList.remove('live');$('dead').classList.remove('on');$('endt').textContent=d?'תיקו':w?'ניצחון':'הפסד';$('endp').textContent=`${this.sc[1]} : ${this.sc[0]}`;$('ends').textContent='';$('ends').append(this.table());$('again').textContent='חזרה לתפריט';$('rem').style.display='';$('end').classList.add('on');w?A.ok():A.tone(220,1.4,.15,'triangle',90)},
 hud(){const e=$('arh');if(!G.ar)return;const t=[this.sc.join(),Math.ceil(this.t),this.pts.map(p=>p.o+'|'+(p.v*10|0)).join()].join(';');if(this.ht!==t){this.ht=t;$('su').textContent=this.sc[1];$('st1').textContent=this.sc[0];$('bu').style.width=this.sc[1]/this.goal*100+'%';$('bt').style.width=this.sc[0]/this.goal*100+'%';const m=Math.max(0,Math.ceil(this.t));$('art').textContent=(m/60|0)+':'+String(m%60).padStart(2,'0');$('apt').innerHTML='';if(!this.mode)for(const p of this.pts){const i=document.createElement('i');i.textContent=p.n;i.className=p.o==1?'u':p.o==0?'t':'';i.style.setProperty('--v',Math.abs(p.v)*100+'%');$('apt').append(i)}}
  if(this.lg===null){this.lg=1;const f=$('klog');f.innerHTML='';for(const[a,at0,b,bt]of this.log){const d=document.createElement('div');for(const[x,t]of[[a,at0],[' חיסל את ',-1],[b,bt]]){const s=document.createElement('span');s.textContent=x;s.className=t==1?'u':t==0?'t':'';d.append(s)}f.append(d)}}
  const sb=$('sbd');if(this.tab&&!sb.firstChild)sb.append(this.table());else if(!this.tab&&sb.firstChild)sb.innerHTML=''}};
$('rem').onclick=()=>{$('end').classList.remove('on');P.car=false;begin(false,'ar')};

// ---------- menu ----------
const Lobby={on:false,open(){$('title').classList.remove('on');$('lobby').classList.add('on');this.on=true;this.draw()},close(){$('lobby').classList.remove('on');$('title').classList.add('on');this.on=false},
 draw(){const row=(id,L,k,f)=>{const e=$(id);e.innerHTML='';L.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.className='opt'+(Ar[k]==i?' sel':'');b.setAttribute('aria-pressed',Ar[k]==i);const s=document.createElement('b');s.textContent=x.n;b.append(s);if(x.d){const q=document.createElement('small');q.textContent=x.d;b.append(q)}b.onclick=()=>{Ar[k]=i;store.set({['ar_'+k]:i});this.draw();$(id).children[i].focus()};e.append(b)})};row('lm',[{n:'שליטה',d:'כובשים את A, B ו־C'},{n:'קרב צוותים',d:'ראשונים ל־40 חיסולים'}],'mode');row('lc',CLS,'cls');row('ld2',Ar.DF.map(d=>({n:d.n})),'diff')},
 weapon(cam){if(!this.on)return;const w=['rifle','launch','sniper','shot','lmg'][CLS[Ar.cls].w[0]];const L=innerWidth>innerHeight;R.draws.push({m:Me['show_'+w]||Me[w],b:[M.all(cam,M.t(L?-.55:0,L?.02:.34,L?-1.15:-1.5),M.ry(1.35+Math.sin(G.t*.5)*.35),M.rx(.08),M.s(L?.8:.62))],vm:true,r:1})}};
$('arena').onclick=()=>Lobby.open();$('lback').onclick=()=>Lobby.close();$('lgo').onclick=()=>{Lobby.on=false;$('lobby').classList.remove('on');begin(false,'ar')};$('quit').onclick=()=>location.reload();
{const s=store.get();for(const k of['mode','cls','diff'])if(s['ar_'+k]>=0)Ar[k]=s['ar_'+k]}
let TS=null;titleCam=function(){const t=Math.sin(G.t*.08),x=AR.x-9+t*1.2,z=AR.z+33,y=ground(x,z)+1.75;if(!TS){TS=[[ -2.1,-4.2,2.7,'ally'],[-3.7,-6.4,.5,'ally'],[1.2,-13,.2,'ally']].map(([a,b,w,m])=>{const s=new Soldier(AR.x-9+a,AR.z+33+b,{team:1,yaw:w});s.mesh=m;s.aim=-.5;return s})}for(const s of TS){s.ph+=.01;s.draw(R.draws)}return M.look([x,y,z],[.24-t*.03,.10,-.97])};
addEventListener('keydown',e=>{if(e.code=='Tab'&&G.ar&&G.state=='play'){e.preventDefault();e.stopImmediatePropagation();Ar.tab=true}},true);addEventListener('keyup',e=>{if(e.code=='Tab')Ar.tab=false});
Ar.boot=function(){for(const[k,f]of[['palm0',mPalm(3)],['palm1',mPalm(8)],['bush',mBush(4)]])R.inst[k]=instanced(f,260);const r=rng(88),put=(x,z,k,s)=>{const X=AR.x+x,Z=AR.z+z,y=hAt(X,Z);const T={x:X,y,z:Z,a:r()*TAU,s,t:.8+r()*.4,k,near:k=='bush'?95:480};R.trees.push(T);if(k!='bush')T.col=Col.circle(X,Z,.22,y-1,y+7,T)};const free=(x,z,q)=>{const p=[AR.x+x,0,AR.z+z],y=hAt(p[0],p[2]);return!Col.push(p,q,y+.2,y+3)&&!APT.some(a=>hyp(a[1]-x,a[2]-z)<7)};
 for(const[x,z]of[[-8,24],[-4,27],[9,17],[-21,16],[-14,-14],[17,-15],[27,-20],[-30,-24],[-52,35],[-48,38],[52,-38],[56,12],[-57,-8],[33,14],[12,33],[-12,-34],[14,-22],[-33,20],[22,-8],[-22,-5]])if(free(x,z,.9))put(x,z,'palm'+(r()*2|0),.85+r()*.4);
 for(let i=0;i<70;i++){const a=r()*TAU,q=1.12+r()*.55;put(Math.cos(a)*(AX+8)*q,Math.sin(a)*(AZ+8)*q,'palm'+(r()*2|0),.9+r()*.6)}for(let i=0;i<260;i++){const x=(r()-.5)*AX*2,z=(r()-.5)*AZ*2;if(free(x,z,.6)&&vn(x/9+5,z/9)>.5)put(x,z,'bush',.6+r()*.7)}};
