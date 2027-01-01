// models.js – every object is generated from code
'use strict';
const C={ol:[.15,.16,.09],old:[.09,.10,.06],met:[.14,.145,.15],blk:[.03,.03,.033],rub:[.035,.034,.033],con:[.42,.41,.38],cond:[.27,.265,.25],brk:[.36,.17,.11],plas:[.52,.47,.38],wood:[.24,.16,.10],char:[.05,.045,.04],sand:[.40,.34,.23],skin:[.52,.34,.25],red:[.62,.07,.04],amb:[1,.55,.15],lamp:[1,.92,.75],wh:[.7,.7,.68],rust:[.28,.13,.07],ax:[.125,.135,.15],axd:[.06,.065,.075],bl:[.20,.42,.55]};
const vary=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const X={box:2,met:1,em:2,leaf:3,con:4,wood:5};

// ----- nature -----
function mTree(seed,near){const g=new Geo(),r=rng(seed),H=9+r()*5;g.cyl([0,-.6,0],[0,H*.55,0],.24,.13,near?8:4,[.13,.095,.07],{mat:5,open:1});g.cyl([0,H*.55,0],[0,H,0],.13,.02,near?6:3,[.13,.095,.07],{mat:5,open:1});
 const rings=near?15:6;for(let k=0;k<rings;k++){const t=k/(rings-1),y=lerp(H*.2,H*.97,t),L=lerp(3.1,.5,Math.pow(t,.85))*(near?1:1.12),n=near?(t<.7?6:5):4,o=r()*TAU;
  for(let i=0;i<n;i++){const a=o+i/n*TAU+r()*.5,dr=lerp(.42,.05,t)+r()*.12,w=L*(near?.42:.6),c=Math.cos(a),s=Math.sin(a),l=L*(.8+r()*.35),tint=[.55+r()*.35,.55+r()*.3,.5];
   const P=(u,v)=>{const d=l*u,y2=y-d*dr-u*u*l*.12-Math.abs(v)*w*.35;return[c*d-s*v*w,y2,s*d+c*v*w]};
   const N=norm([c*.5,.85,s*.5]),k0=[];for(const u of near?[0,.5,1]:[0,1])for(const v of[-1,0,1])k0.push(g.vert(P(u,v),norm(add(N,[-s*v*.4,0,c*v*.4])),tint,3,u,v*.5+.5));
   for(let q=0;q<(near?2:1);q++)for(let j=0;j<2;j++){const A=q*3+j;g.i.push(k0[A],k0[A+1],k0[A+3],k0[A+1],k0[A+4],k0[A+3])}}}
 return g.build()}
function mDead(seed){const g=new Geo(),r=rng(seed);const br=(p,d,l,w,k)=>{const q=mad(p,d,l);g.cyl(p,q,w,w*.6,k>1?6:4,vary(C.char,1+r()),{mat:5,open:k>0});if(k>0)for(let i=0;i<(k>1?3:2);i++)br(mad(p,d,l*(.55+r()*.45)),norm(add(d,[(r()-.5)*1.7,r()*.4,(r()-.5)*1.7])),l*(.4+r()*.25),w*.5,k-1)};br([0,-.5,0],norm([(r()-.5)*.15,1,(r()-.5)*.15]),4+r()*3,.2,3);return g.build()}
function mRock(seed,seg=14){const g=new Geo(),r=rng(seed),o=r()*90;const cut=Array.from({length:7},()=>[norm([r()-.5,r()*.8-.2,r()-.5]),.62+r()*.3]);
 g.ball(0,.15,0,1,.75,1,seg,[.27,.265,.25],{mat:4,f:n=>{let k=1;for(const[c,d]of cut){const q=dot(n,c);if(q>.05)k=Math.min(k,d/q)}return k*(.9+.22*vn(n[0]*3+o,n[1]*3+n[2]*2.3+o))}});return g.build()}

// ----- vehicles. bones: 0 body, 1-4 wheels, 5 steering wheel, 6 gun -----
function wheel(g,b,r,w,hub=C.ol){g.b=b;const s=22;g.cyl([-w/2,0,0],[w/2,0,0],r*.93,r*.93,s,C.rub);for(let i=0;i<s;i++){const a=i/s*TAU;g.push(M.rx(a));g.box((i%2?1:-1)*w*.22,r*.95,0,w*.52,r*.13,r*.17,C.rub,{ry:i%2?.35:-.35});g.pop()}
 for(const q of[-1,1]){g.cyl([q*w*.5,0,0],[q*w*.53,0,0],r*.6,r*.55,14,hub,{mat:1});g.cyl([q*w*.5,0,0],[q*w*.62,0,0],r*.2,r*.16,8,C.met,{mat:1});for(let i=0;i<6;i++){const a=i/6*TAU;g.box(q*w*.54,Math.cos(a)*r*.38,Math.sin(a)*r*.38,.03,.045,.045,C.met,{mat:1})}}g.b=0}
const WPOS=[[-.8,-.12,-1.32],[.8,-.12,-1.32],[-.8,-.12,1.3],[.8,-.12,1.3]];
function mJeep(){const g=new Geo(),o=C.ol,d=C.old,q={ch:.035,mat:1};
 g.box(0,.12,0,1.0,.14,3.7,C.blk);g.box(0,.32,.55,1.56,.09,2.5,d);                       // frame, floor
 for(const s of[-1,1]){g.box(s*.76,.55,.25,.07,.42,.95,o,q);g.box(s*.76,.66,1.35,.07,.5,1.25,o,q);         // sides
  g.box(s*.8,.62,-1.32,.42,.07,1.15,o,q);g.box(s*.8,.45,-1.86,.42,.32,.07,o,q);g.box(s*.86,.74,1.32,.32,.07,1.15,o,q);
  g.box(s*.84,.2,.02,.24,.06,1.3,C.blk,q);                                                                   // steps
  g.cyl([s*.5,.62,-1.965],[s*.5,.62,-1.90],.135,.15,16,C.met,{mat:1});g.b=0;g.cyl([s*.5,.62,-1.985],[s*.5,.62,-1.965],.115,.12,16,C.lamp,{mat:2});
  g.cyl([s*.74,.85,-.62],[s*.70,1.46,-.44],.03,.03,8,o,{mat:1});                                             // windscreen posts
  g.cyl([s*.72,.8,.82],[s*.68,1.66,.80],.034,.034,8,C.blk,{mat:1});g.cyl([s*.68,1.66,.80],[s*.70,1.47,-.44],.03,.03,8,C.blk,{mat:1});g.cyl([s*.68,1.6,.82],[s*.7,.9,1.8],.03,.03,8,C.blk,{mat:1});
  g.box(s*.9,.98,-.52,.05,.17,.24,C.blk,{ch:.02,rz:s*.1});g.cyl([s*.76,.85,-.5],[s*.9,.95,-.52],.012,.012,6,C.blk);
  g.box(s*.62,.5,1.99,.14,.1,.04,C.red,{mat:0});g.box(s*.4,.62,.42,.5,.14,.5,[.10,.095,.075],{ch:.05});g.box(s*.4,.93,.68,.48,.56,.13,[.10,.095,.075],{ch:.05,rx:-.14})}
 g.box(0,.66,-1.28,1.18,.3,1.28,o,{ch:.07,mat:1});g.box(0,.82,-1.24,.9,.05,1.1,o,{ch:.02,mat:1});            // bonnet
 for(let i=0;i<7;i++)g.box(-.27+i*.09,.62,-1.935,.045,.27,.04,C.blk);g.box(0,.62,-1.915,.75,.36,.03,o,{mat:1});
 g.box(0,.3,-2.08,1.6,.15,.12,C.blk,{ch:.03,mat:1});for(const s of[-1,1]){g.cyl([s*.45,.3,-2.14],[s*.45,.3,-2.24],.05,.05,8,C.red,{mat:1})}
 g.cyl([-.55,.52,-2.1],[.55,.52,-2.1],.03,.03,8,C.blk,{mat:1});for(const s of[-.55,0,.55])g.cyl([s,.3,-2.08],[s,.86,-2.05],.025,.025,8,C.blk,{mat:1});g.cyl([-.55,.86,-2.05],[.55,.86,-2.05],.025,.025,8,C.blk,{mat:1});
 g.box(0,.87,-.6,1.5,.06,.1,o,{ch:.02,mat:1});g.box(0,1.47,-.44,1.46,.05,.06,o,{ch:.02,mat:1});g.box(0,1.16,-.53,.03,.58,.03,o,{rx:.3,mat:1});
 // dash and dials
 g.box(0,.83,-.42,1.46,.24,.16,d,{ch:.04});for(const[x,r]of[[-.52,.05],[-.38,.062],[-.25,.05],[-.1,.04]]){g.cyl([x,.85,-.345],[x,.85,-.33],r,r,14,C.blk);g.cyl([x,.85,-.33],[x,.85,-.327],r*.82,r*.82,14,[.25,.32,.26],{mat:2});g.box(x+.008,.86,-.324,.006,r*.9,.004,C.red,{rz:.6})}
 g.box(.35,.86,-.33,.34,.13,.03,C.blk,{ch:.01});for(let i=0;i<4;i++)g.box(.24+i*.075,.835,-.31,.03,.03,.02,C.met,{mat:1});g.box(.35,.89,-.312,.26,.03,.006,[.55,.28,.06],{mat:2});
 g.box(0,.42,.2,.22,.12,.9,d);g.cyl([0,.45,.0],[.02,.8,.08],.013,.013,6,C.met);g.ball(.02,.82,.08,.035,.035,.035,8,C.blk);
 // cargo
 g.box(0,.55,1.6,1.4,.06,.8,d);g.box(-.3,.74,1.55,.55,.32,.5,C.wood,{ch:.02,mat:5});g.box(.38,.72,1.6,.42,.3,.4,[.11,.13,.07],{ch:.03});g.cyl([-.6,1.0,1.55],[.05,1.0,1.55],.13,.13,10,C.sand);
 g.cyl([0,.72,2.02],[0,.72,2.2],.40,.40,18,C.rub);g.cyl([0,.72,2.2],[0,.72,2.215],.22,.22,12,o,{mat:1});g.box(-.62,.75,2.06,.22,.42,.15,o,{ch:.03,mat:1});
 g.cyl([.66,.9,1.8],[.7,2.9,2.0],.008,.004,5,C.blk);
 WPOS.forEach((p,i)=>wheel(g,i+1,.42,.32));
 g.b=5;g.torus(0,0,0,.19,.016,24,8,C.blk);for(const a of[0,2.09,4.18])g.cyl([0,0,-.02],[Math.sin(a)*.19,-Math.cos(a)*.19,0],.013,.011,6,C.met,{mat:1});g.cyl([0,0,-.04],[0,0,.01],.045,.04,10,C.blk);g.cyl([0,0,-.04],[0,-.05,-.4],.022,.022,8,C.met);
 // machine gun on the windscreen frame, faces -z
 g.b=6;g.cyl([0,-.24,0],[0,-.05,0],.03,.025,8,C.met,{mat:1});g.box(0,.02,.02,.09,.12,.5,C.blk,{ch:.015,mat:1});g.cyl([0,.03,-.2],[0,.03,-.95],.022,.02,8,C.blk,{mat:1});g.cyl([0,.03,-.25],[0,.03,-.62],.038,.038,8,C.met,{mat:1});g.cyl([0,.03,-.95],[0,.03,-1.05],.03,.034,8,C.blk,{mat:1});g.box(-.14,.0,.0,.17,.16,.2,C.ol,{ch:.02,mat:1});g.box(0,.0,.36,.16,.03,.03,C.blk);g.box(0,.12,-.1,.012,.05,.012,C.blk);g.box(0,.12,.2,.05,.05,.012,C.blk);
 g.b=0;return g.build()}
const TWP=[[-1,.0,-2.3],[1,.0,-2.3],[-1,.0,1.1],[1,.0,1.1],[-1,0,2.3],[1,0,2.3]];
function mTruck(){const g=new Geo(),a=C.ax,d=C.axd,q={ch:.05,mat:1};g.box(0,.35,0,1.1,.22,6.6,C.blk);g.box(0,1.15,-2.45,2.15,1.0,1.5,a,{ch:.09,mat:1});g.box(0,1.95,-2.2,2.05,.8,1.0,a,{ch:.12,mat:1});g.box(0,2.0,-2.72,1.8,.5,.05,[.02,.025,.03],{mat:1,rx:.1});
 for(const s of[-1,1]){g.box(s*1.04,2.0,-2.2,.03,.45,.7,[.02,.025,.03],{mat:1});g.box(s*.75,1.0,-3.22,.28,.2,.06,[1,.85,.6],{mat:2});g.box(s*1.15,1.35,1.1,.06,1.2,4.2,d,q);for(let i=0;i<5;i++)g.cyl([s*1.1,1.9,-.9+i],[s*.9,2.75,-.9+i],.03,.03,5,C.met);g.box(s*1.1,.72,-2.3,.5,.08,1.2,d,q)}
 g.box(0,.72,1.1,2.3,.12,4.2,d);g.box(0,.55,-3.3,2.2,.35,.15,C.blk,q);
 const top=[];for(let i=0;i<=8;i++){const t=i/8*Math.PI;top.push([-Math.cos(t)*1.13,1.95+Math.sin(t)*.95])}for(let i=0;i<8;i++){const[A,B]=[top[i],top[i+1]];g.poly([[A[0],A[1],-1],[B[0],B[1],-1],[B[0],B[1],3.2],[A[0],A[1],3.2]],[.17,.17,.14],0,[A[0]+B[0],A[1]+B[1]-3.6,0])}g.poly(top.map(p=>[p[0],p[1],-1]),[.12,.12,.1]);
 g.box(0,1.5,3.2,2.2,1.2,.08,d,q);TWP.forEach((p,i)=>{g.push(M.t(...p));wheel(g,0,.52,.34,C.axd);g.pop()});g.b=0;return g.build()}
// tank bones: 0 hull, 1 turret, 2 barrel
function mTank(){const g=new Geo(),a=C.ax,d=C.axd,q={ch:.08,mat:1};g.box(0,.95,.1,2.3,.75,6.2,a,q);g.box(0,1.35,.5,3.5,.28,5.4,a,q);g.box(0,1.12,-2.95,3.3,.1,1.5,a,{rx:-.42,mat:1,ch:.03});
 for(const s of[-1,1]){for(let i=0;i<7;i++){g.cyl([s*1.25,.48,-2.4+i*.82],[s*1.72,.48,-2.4+i*.82],.4,.4,14,d,{mat:1});g.cyl([s*1.72,.48,-2.4+i*.82],[s*1.76,.48,-2.4+i*.82],.16,.14,8,C.met,{mat:1})}
  const L=[];for(let i=0;i<64;i++){const u=i/64*13.4;let y,z,r;if(u<5.4){z=-2.7+u;y=.06;r=0}else if(u<6.7){const t=(u-5.4)/1.3*Math.PI;z=2.7+Math.sin(t)*.42;y=.48-Math.cos(t)*.42;r=t}else if(u<12.1){z=2.7-(u-6.7);y=.95;r=0}else{const t=(u-12.1)/1.3*Math.PI;z=-2.7-Math.sin(t)*.42;y=.48+Math.cos(t)*.42;r=t}L.push([y,z,r])}
  for(const[y,z,r]of L)g.box(s*1.49,y,z,.52,.07,.19,C.blk,{rx:-r,mat:1});g.box(s*1.72,1.05,.2,.06,.45,5.2,a,q);g.box(s*1.2,1.55,2.6,.8,.3,.9,d,q);g.box(s*1.0,1.2,-3.3,.25,.14,.1,[1,.8,.55],{mat:2})}
 g.b=1;g.push(M.t(0,1.5,.2));g.cyl([0,0,0],[0,.18,0],1.15,1.1,20,d,{mat:1});g.box(0,.5,.2,2.4,.62,2.9,a,{ch:.24,mat:1});for(const s of[-1,1])for(let i=0;i<3;i++)g.box(s*(.55+i*.02),.55,-1.25-.0*i,.5,.42,.35,d,{ry:s*.35,rx:-.25,ch:.05,mat:1});
 g.box(.55,.95,.5,.7,.22,.7,d,q);g.box(-.5,1.0,.3,.34,.36,.4,C.blk,q);g.box(-.5,1.02,.09,.2,.14,.03,[1,.08,.03],{mat:2});g.box(0,.55,1.75,2.1,.45,.5,d,q);for(const s of[-1,1])g.cyl([s*.9,.8,1.5],[s*.95,2.7,1.8],.015,.006,5,C.blk);g.pop();
 g.b=2;g.cyl([0,0,0],[0,0,-4.6],.11,.085,14,a,{mat:1});g.cyl([0,0,-2.1],[0,0,-2.8],.16,.16,14,d,{mat:1});g.cyl([0,0,-4.6],[0,0,-4.95],.13,.13,12,C.blk,{mat:1});g.box(0,0,.05,.6,.5,.5,d,q);g.b=0;return g.build()}
function mDrone(){const g=new Geo();g.box(0,0,0,.55,.2,.8,C.axd,{ch:.07,mat:1});g.box(0,.12,.1,.3,.1,.4,C.blk,{ch:.03,mat:1});g.ball(0,-.13,-.28,.13,.13,.13,10,C.blk,{mat:1});g.cyl([0,-.13,-.38],[0,-.13,-.42],.06,.055,10,[1,.06,.03],{mat:2});g.cyl([.14,-.14,.1],[.14,-.14,-.6],.025,.02,6,C.blk,{mat:1});
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([x,z],i)=>{g.b=0;g.cyl([x*.2,.03,z*.25],[x*.72,.08,z*.65],.035,.028,6,C.blk,{mat:1});g.cyl([x*.72,.02,z*.65],[x*.72,.16,z*.65],.06,.05,8,C.met,{mat:1});g.cyl([x*.2,-.08,z*.2],[x*.32,-.32,z*.3],.014,.014,5,C.blk);g.b=1+i;for(const k of[0,1])g.box(0,0,0,.72,.012,.055,[.08,.08,.085],{ry:k*Math.PI/2})});g.b=0;return g.build()}
const DROT=[[-.72,.17,-.65],[.72,.17,-.65],[-.72,.17,.65],[.72,.17,.65]];

// ----- soldiers. bones 0 torso,1 head,2 arms+rifle,3 thighL,4 shinL,5 thighR,6 shinR (feet at y=0) -----
function rifleGeo(g,c=C.blk){g.box(0,0,0,.05,.085,.34,c,{ch:.012,mat:1});g.box(0,.005,.27,.045,.10,.22,c,{ch:.015});g.box(0,.015,-.29,.055,.065,.28,[.07,.07,.055],{ch:.014});g.cyl([0,.02,-.42],[0,.02,-.66],.011,.011,8,C.met,{mat:1});g.cyl([0,.02,-.62],[0,.02,-.72],.018,.018,8,C.blk,{mat:1});g.box(0,-.12,-.09,.032,.19,.065,c,{ch:.008,rx:.22,mat:1});g.box(0,-.09,.09,.034,.12,.045,[.05,.045,.04],{ch:.01,rx:-.3});
 for(let i=0;i<17;i++)g.box(0,.052,-.41+i*.028,.024,.010,.016,C.blk,{mat:1});for(let i=0;i<5;i++)for(const s of[-1,1])g.box(s*.0285,.018,-.19-i*.045,.004,.018,.030,[.012,.012,.012]);for(let i=0;i<4;i++)g.box(0,-.055-i*.035,-.075-i*.007,.035,.007,.066,[.02,.02,.02],{rx:.22});g.box(0,-.035,.27,.03,.05,.16,C.blk,{ch:.008});g.box(0,.0,.385,.05,.12,.02,[.02,.02,.02],{ch:.006});g.cyl([.028,.0,.03],[.034,.0,.03],.012,.012,10,C.met,{mat:1});g.box(0,-.055,.02,.012,.006,.07,C.blk,{mat:1});g.box(0,-.04,-.012,.02,.03,.012,C.blk)}
function mSoldier(c,d,civ){const g=new Geo(),q={ch:.035},v=vary(d,.8);
 g.b=0;g.box(0,1.0,0,.34,.2,.22,c,q);g.box(0,1.28,0,.42,.44,.25,c,{ch:.06});if(!civ){g.box(0,1.29,-.02,.44,.42,.31,v,{ch:.05});for(const s of[-1,0,1])g.box(s*.13,1.17,-.19,.1,.15,.06,d,{ch:.015});g.box(0,1.34,.24,.34,.44,.2,d,{ch:.05});g.cyl([.13,1.5,.28],[.15,1.95,.3],.008,.005,5,C.blk)}else g.box(0,1.2,.0,.46,.7,.29,c,{ch:.05});g.cyl([0,1.46,0],[0,1.6,0],.065,.06,10,C.skin,{mat:9});
 g.b=1;g.ball(0,.14,0,.098,.125,.11,16,C.skin,{mat:9});g.ball(0,.125,-.105,.018,.026,.024,8,C.skin,{mat:9});for(const s of[-1,1]){g.ball(s*.036,.155,-.092,.017,.011,.012,8,[.8,.78,.74]);g.ball(s*.036,.155,-.102,.007,.008,.005,6,C.blk)}if(civ){g.ball(0,.19,.03,.115,.12,.12,12,[.07,.045,.03]);g.ball(0,.1,.13,.06,.12,.06,8,[.07,.045,.03])}else{g.ball(0,.19,.01,.142,.12,.16,14,d);g.box(0,.17,-.11,.17,.055,.06,C.blk,{ch:.02,mat:1});g.box(0,.075,-.075,.13,.09,.08,v,{ch:.02})}
 g.b=2;if(civ){for(const s of[-1,1]){g.cyl([s*.25,.05,0],[s*.28,-.24,.02],.055,.045,8,c);g.cyl([s*.28,-.24,.02],[s*.24,-.5,-.06],.045,.035,8,c);g.ball(s*.24,-.54,-.07,.04,.05,.04,8,C.skin)}}
 else{g.cyl([.24,.02,0],[.27,-.2,-.12],.07,.055,8,c);g.cyl([.27,-.2,-.12],[.1,-.13,-.3],.055,.042,8,c);g.cyl([-.24,.02,0],[-.2,-.17,-.26],.07,.055,8,c);g.cyl([-.2,-.17,-.26],[.02,-.08,-.5],.05,.04,8,c);g.ball(.1,-.13,-.32,.045,.045,.05,8,C.blk);g.ball(.04,-.08,-.53,.045,.045,.05,8,C.blk);g.push(M.t(.08,-.02,-.33));rifleGeo(g);g.pop()}
 for(const b of[3,5]){{const rg=[[.03,.098,0],[-.12,.096,0],[-.28,.082,0],[-.36,.074,.12],[-.41,.071,.32],[-.45,.071,.52],[-.50,.068,.74],[-.57,.066,.93]],sg=11,K=[];for(const[y,r,w]of rg)for(let i=0;i<=sg;i++){const t=i/sg*TAU;g.b=b+w;K.push(g.vert([Math.cos(t)*r,y,Math.sin(t)*r*1.05],[Math.cos(t),0,Math.sin(t)],vary(c,.94+.1*Math.abs(Math.sin(y*31))),0))}for(let j=0;j<rg.length-1;j++)for(let i=0;i<sg;i++){const a=j*(sg+1)+i,d=a+sg+1;g.i.push(K[a],K[a+1],K[d],K[a+1],K[d+1],K[d])}}
  g.b=b+1;g.cyl([0,-.13,0],[0,-.36,0],.066,.05,11,c);if(!civ)g.box(0,.0,-.055,.11,.14,.05,v,{ch:.02});g.box(0,-.41,-.045,.1,.11,.27,C.blk,{ch:.03})}
 g.b=0;return g.build()}

// ----- first person viewmodels, origin at the grip, facing -z -----
const arm=(g,a,b,h,c)=>{if(NOARM)return;c=[.085,.088,.058];{const s=h[3]||1,gl=[.05,.048,.042],pd=[.028,.028,.028],D=sub(b,a),n=5;for(let i=0;i<n;i++)g.cyl(mad(a,D,i/n),mad(a,D,(i+1)/n),.066-i*.004,.060-i*.0045,14,vary(c,i&1?.9:1.06));
 g.cyl(mad(b,D,-.03),mad(b,D,.03),.045,.043,14,pd);g.cyl(b,[h[0]+s*.022,h[1]-.004,h[2]+.02],.038,.036,12,gl);g.box(h[0]+s*.024,h[1],h[2],.034,.078,.088,gl,{ch:.013});g.box(h[0]+s*.043,h[1]+.006,h[2]-.006,.010,.052,.06,pd,{ch:.004});
 for(let i=0;i<4;i++){const y=h[1]+.029-i*.0195,z=h[2]-.034+Math.abs(i-1)*.003,p0=[h[0]+s*.030,y,z],p1=[h[0]+s*.026,y-.002,z-.030],p2=[h[0]-s*.006,y-.004,z-.036],p3=[h[0]-s*.024,y-.004,z-.014];g.cyl(p0,p1,.0105,.010,8,gl);g.ball(...p1,.0112,.0108,.0112,8,pd);g.cyl(p1,p2,.0098,.0092,8,gl);g.ball(...p2,.0095,.0092,.0095,8,gl);g.cyl(p2,p3,.0092,.008,8,gl)}
 g.cyl([h[0]+s*.012,h[1]+.036,h[2]+.03],[h[0]-s*.014,h[1]+.042,h[2]-.002],.0125,.010,8,gl);return}g.cyl(a,b,.062,.043,12,c);g.cyl(mad(b,sub(b,a),-.02),mad(b,sub(b,a),.05),.047,.044,12,C.blk);g.ball(...h,.045,.04,.055,10,[.07,.065,.055]);for(let i=0;i<4;i++)g.ball(h[0]+(h[3]||0)*.034,h[1]+.022-i*.018,h[2]-.02+i*.004,.022,.011,.026,8,[.07,.065,.055])};
function mRifle(){const g=new Geo();rifleGeo(g,[.034,.035,.035]);g.box(0,.075,.0,.03,.026,.06,C.blk,{ch:.006,mat:1});for(const s of[-1,1])g.box(s*.021,.112,-.005,.004,.044,.04,C.blk,{ch:.002});for(const s of[-1,1])g.box(0,.112+s*.022,-.005,.046,.004,.04,C.blk,{ch:.002});g.box(0,.112,-.02,.0026,.0032,.002,[1,.12,.05],{mat:2});g.box(.03,.005,-.02,.012,.03,.09,C.met,{mat:1});g.box(0,.075,-.4,.008,.05,.008,C.blk);
 g.box(0,-.035,-.03,.052,.02,.2,[.045,.045,.04],{mat:1});g.box(-.035,.01,-.3,.02,.03,.08,C.blk,{ch:.005});g.cyl([-.035,.01,-.34],[-.035,.01,-.35],.012,.012,8,C.lamp,{mat:2});
 arm(g,[.16,-.36,.42],[.025,-.13,.15],[.005,-.09,.09,1],C.ol);arm(g,[-.24,-.36,.22],[-.03,-.075,-.2],[-.005,-.032,-.28,-1],C.ol);return g.build()}
function gunOnly(f){const a=arm;NOARM=true;try{return f()}finally{NOARM=false}}
let NOARM=false;
function mLauncher(){const g=new Geo();g.cyl([0,.03,.5],[0,.03,-.55],.055,.055,16,[.13,.14,.08],{mat:1,open:1});g.cyl([0,.03,-.5],[0,.03,-.6],.062,.07,16,C.blk,{mat:1,open:1});g.cyl([0,.03,.5],[0,.03,.62],.06,.085,16,C.blk,{mat:1,open:1});g.box(-.075,.085,-.12,.05,.09,.14,C.blk,{ch:.01,mat:1});g.box(-.075,.09,-.2,.03,.04,.006,[.2,.5,.55],{mat:2});g.box(0,-.08,.02,.035,.14,.05,C.blk,{ch:.01});g.box(0,-.08,-.25,.035,.13,.045,C.blk,{ch:.01});
 g.cyl([0,.03,-.52],[0,.03,-.72],.05,.02,12,C.ax,{mat:1});arm(g,[.18,-.38,.4],[.03,-.13,.09],[.005,-.08,.03,1],C.ol);arm(g,[-.24,-.38,.15],[-.03,-.12,-.17],[-.005,-.08,-.25,-1],C.ol);return g.build()}
function mRocket(){const g=new Geo();g.cyl([0,0,-.4],[0,0,-.12],.01,.05,10,C.ax);g.cyl([0,0,-.12],[0,0,.35],.05,.04,10,C.ol);for(let i=0;i<4;i++){g.push(M.rz(i*TAU/4));g.box(0,.08,.3,.008,.1,.1,C.blk);g.pop()}g.cyl([0,0,.35],[0,0,.38],.035,.03,8,[1,.6,.2],{mat:2});return g.build()}
function mGren(){const g=new Geo();g.ball(0,0,0,.05,.06,.05,10,C.old,{mat:1});g.box(0,.06,0,.03,.04,.03,C.met,{mat:1});return g.build()}
function mTape(){const g=new Geo();g.box(0,0,0,.34,.2,.09,[.2,.2,.17],{ch:.02,mat:1});for(const s of[-1,1])g.cyl([s*.08,0,-.05],[s*.08,0,-.056],.05,.05,14,C.blk);g.box(0,.075,-.05,.24,.025,.01,[1,.5,.12],{mat:2});g.cyl([.13,.1,0],[.15,.42,0],.006,.004,5,C.met);return g.build()}
function mCrate(){const g=new Geo();g.box(0,.3,0,1.1,.58,.62,[.14,.16,.08],{ch:.02,mat:5});for(const s of[-1,1]){g.box(s*.4,.3,0,.07,.62,.66,C.wood,{mat:5});g.box(0,.36,s*.325,.4,.1,.01,[.8,.72,.4])}g.box(0,.605,0,.3,.02,.2,[1,.5,.12],{mat:2});return g.build()}

// ----- structures (world space, merged per site; add their own colliders) -----
// keep structures off the roads
const onRoad=(x,z,k)=>{for(let q=k;q>=0;q-=1.5)for(let a=0;a<10;a++)if(roadAt(x+Math.sin(a*.628)*q,z+Math.cos(a*.628)*q)>.04)return true;return false};
const placed=[],wreckAt=[];
function clearSpot(x,z,k){for(let q=0;q<44;q+=1.5)for(let i=0;i<(q?14:1);i++){const X=x+Math.sin(i*.449)*q,Z=z+Math.cos(i*.449)*q;if(!onRoad(X,Z,k)&&placed.every(p=>hyp(p[0]-X,p[1]-Z)>p[2]+k)){placed.push([X,Z,k]);return[X,Z]}}return[x,z]}
const Wm=(x,y,z,yaw)=>M.mul(M.t(x,y,z),M.ry(yaw));
function sBox(g,x,y,z,yaw,w,h,d,c,o={}){g.push(Wm(x,y,z,yaw));g.box(0,h/2,0,w,h,d,c,o);g.pop();if(!o.no)Col.box(x,z,yaw,w/2,d/2,y,y+h)}
// ruined house: walls are cut into 1m columns with openings and a broken skyline
function house(g,x,z,yaw,w,d,floors,dmg,seed,col){const r=rng(seed),y=Math.min(hAt(x,z),hAt(x+w/2,z),hAt(x-w/2,z),hAt(x,z+d/2),hAt(x,z-d/2))-.05,H=floors*3,T=.32,m=Wm(x,y,z,yaw);g.push(m);
 const walls=[[-w/2,-d/2,1,0,w],[-w/2,d/2,1,0,w],[-w/2,-d/2,0,1,d],[w/2,-d/2,0,1,d]],door=dmg?(r()*4)|0:1;
 g.box(0,.04,0,w+.4,.22,d+.4,C.cond,{mat:4});
 walls.forEach(([ax,az,dx,dz,L],wi)=>{const n=Math.round(L),cw=L/n,o=r()*99;for(let i=0;i<n;i++){const cx=ax+dx*(i+.5)*cw,cz=az+dz*(i+.5)*cw,corner=i==0||i==n-1;
   const cut=dmg*(vn(i*.33+o,wi*3.1)*1.6+vn(i*1.1+o,wi+.5)*.5-.35),top=clamp(H*(1-clamp(cut*.72,0,.9))+(r()-.5)*.35*dmg,.4,H),isD=(wi==door&&i==(n>>1))||(r()<dmg*.1&&!corner),isW=!isD&&!corner&&i%3==1;
   const c=vary(col,.86+r()*.22),B=(a,b)=>{if(b-a<.05)return;g.box(cx,(a+b)/2,cz,dx?cw+.01:T,b-a,dz?cw+.01:T,c,{mat:4});if(a<1.6||b-a>.1){const p=M.pt(m,[cx,0,cz]);Col.box(p[0],p[2],yaw,(dx?cw:T)/2,(dz?cw:T)/2,y+a,y+b)}};
   let segs=[[0,top]];for(let f=0;f<floors;f++){const b=f*3;const hole=isD&&f==0?[b,b+2.25]:isW?[b+.95,b+2.25]:null;if(hole)segs=segs.flatMap(([a,t])=>t<=hole[0]||a>=hole[1]?[[a,t]]:[[a,hole[0]],[hole[1],t]].filter(s=>s[1]-s[0]>.03))
     if(isW&&top>b+2.4){g.box(cx,b+.93,cz,dx?cw+.16:T+.18,.09,dz?cw+.16:T+.18,C.con,{mat:4});if(dmg&&r()>.4)g.box(cx+(r()-.5)*.3,b+1.6,cz,dx?.05:.06,1.3,dz?.05:.06,C.wood,{mat:5,rz:(r()-.5)*.5})}}
   segs.forEach(s=>B(...s));if(top<H-.4&&r()>.45)g.box(cx+(r()-.5)*.3,top+.2,cz+(r()-.5)*.2,.3+r()*.3,.4,.28,C.brk,{mat:4,ry:r(),rz:r()});
   if(dmg&&r()<.35&&top>1.4)g.box(cx+(dz?(ax<0?-1:1)*(T/2+.01):0),.5+r()*(top-1),cz+(dx?(az<0?-1:1)*(T/2+.01):0),dx?.5+r()*.4:.03,.3+r()*.6,dz?.5+r()*.4:.03,C.brk,{mat:4})}});
 for(let f=1;f<floors;f++)for(let i=0;i<w-1;i++)if(r()>dmg*.75)g.box(-w/2+.8+i,f*3,-d*(.0+r()*.12),.98,.16,d*(.6+r()*.3),C.wood,{mat:5});
 if(!dmg)for(const s of[-1,1])g.poly([[s*w/2,H,-d/2],[s*w/2,H,d/2],[s*w/2,H+2.1,0]],vary(col,.95),4,[s,0,0]);if(dmg&&dmg<.78)for(let i=0;i<w;i+=1.4)if(r()>dmg*.9){const s=r()*.35;for(const k of[-1,1]){const L=hyp(d/2+.4,2.2);g.box(-w/2+.5+i,H+1.0-s*k*.4,k*d/4,.13,.16,L*(k>0?1:1-dmg*r()*.6),C.char,{mat:5,rx:k*.72+(r()-.5)*.1*dmg})}}
 if(dmg<.75)for(const k of[-1,1])for(let i=0;i<w;i++)for(let j=0;j<4;j++)if(r()>dmg*1.05){const t=(j+.5)/4;g.box(-w/2+.5+i,H+2.12*(1-t)+.12,k*t*(d/2+.4),1.03,.06,(hyp(d/2+.4,2.1))/4+.1,vary(C.brk,.6+r()*.5),{mat:4,rx:k*Math.atan2(2.1,d/2+.4),rz:(r()-.5)*.06})}
 for(let i=0;i<(dmg?14*dmg+4:0);i++){const a=r()*TAU,q=r();g.box(Math.cos(a)*w*(.25+q*.42),.12,Math.sin(a)*d*(.25+q*.42),.2+r()*.6,.15+r()*.35,.2+r()*.5,r()>.5?C.brk:vary(col,.8),{mat:4,ry:r()*3,rx:r(),rz:r()})}
 g.pop()}
function sandbags(g,x,z,yaw,L,rows=4){if(onRoad(x,z,L*.5+1))return;const m=Wm(x,0,z,yaw);let y=hAt(x,z);for(let j=0;j<rows;j++)for(let i=0;i<L/.55-(j&1);i++){const p=M.pt(m,[-L/2+.28+i*.55+(j&1)*.27,0,0]),r=vn(i*3.3,j*7.7+x),h=hAt(p[0],p[2]);g.push(Wm(p[0],h+.12+j*.2,p[2],yaw+(r-.5)*.2));g.ball(0,0,0,.31,.125,.2,8,vary(C.sand,.75+r*.5));g.pop()}Col.box(x,z,yaw,L/2,.2,y-1,y+rows*.2+.05)}
function hedgehog(g,x,z,yaw){if(onRoad(x,z,2.5))return;const y=hAt(x,z)+.55;g.push(Wm(x,y,z,yaw));for(const[a,b]of[[[-1,-.7,-.4],[1,.8,.4]],[[1,-.7,-.4],[-1,.8,.4]],[[0,-.7,.9],[0,.8,-.9]]]){const d=sub(b,a);g.push(M.t(0,0,0));g.cyl(a,b,.11,.11,4,C.rust,{mat:1});g.pop()}g.pop();Col.circle(x,z,.8,y-1,y+.8)}
function pole(g,x,z,h,lean){const y=hAt(x,z)-.5;g.push(M.t(x,y,z),M.rz(lean));g.cyl([0,0,0],[0,h,0],.14,.1,8,C.wood,{mat:5});g.box(0,h-.6,0,2.2,.12,.12,C.wood,{mat:5});for(const s of[-1,-.5,.5,1])g.cyl([s,h-.55,0],[s,h-.38,0],.04,.05,6,C.wh);g.pop();Col.circle(x,z,.17,y,y+h)}
function lattice(g,x,y,z,h,w0,w1,c){const n=Math.round(h/2.2),P=(k,s)=>{const t=k/n,w=lerp(w0,w1,t);return[x+s[0]*w,y+h*t,z+s[1]*w]},S=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let k=0;k<n;k++)for(let i=0;i<4;i++){const a=S[i],b=S[(i+1)%4];g.cyl(P(k,a),P(k+1,a),.07,.07,4,c,{mat:1,open:1});g.cyl(P(k,a),P(k+1,b),.035,.035,3,c,{mat:1,open:1});g.cyl(P(k+1,a),P(k+1,b),.035,.035,3,c,{mat:1,open:1})}for(const s of S)Col.circle(x+s[0]*w0,z+s[1]*w0,.25,y-1,y+3)}
function dish(g,p,yaw,tilt,R,c){g.push(M.t(...p),M.ry(yaw),M.rx(tilt));const seg=18,K=[];for(let j=0;j<=5;j++)for(let i=0;i<=seg;i++){const a=i/seg*TAU,q=j/5*R;K.push(g.vert([Math.cos(a)*q,Math.sin(a)*q,-q*q*.32/R*1.4],[-Math.cos(a)*q/R*.6,-Math.sin(a)*q/R*.6,-1],c,1))}for(let j=0;j<5;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;g.i.push(K[a],K[a+1],K[b],K[a+1],K[b+1],K[b])}for(const a of[0,2.1,4.2])g.cyl([Math.cos(a)*R*.9,Math.sin(a)*R*.9,-R*.36],[0,0,-R*.95],.03,.03,4,C.met);g.ball(0,0,-R*.95,.12,.12,.16,8,C.blk);g.pop()}
function wreck(g,x,z,yaw,seed){if(onRoad(x,z,1.5)){[x,z]=clearSpot(x,z,1.7)}wreckAt.push([x,z]);const r=rng(seed),y=hAt(x,z);g.push(Wm(x,y+.35,z,yaw),M.rz((r()-.5)*.3),M.rx((r()-.5)*.2));const c=vary(C.rust,.7),q={mat:1,ch:.05};g.box(0,.3,0,1.9,.5,4.3,c,q);g.box(0,.7,-1.4,1.7,.35,1.3,vary(c,.7),{...q,rx:.12});for(const s of[-1,1]){g.cyl([s*.8,.5,-.6],[s*.65,1.35,.0],.05,.05,5,C.char);g.cyl([s*.65,1.35,.0],[s*.65,1.35,1.2],.05,.05,5,C.char);g.cyl([s*.65,1.35,1.2],[s*.8,.5,1.7],.05,.05,5,C.char)}g.box(0,1.38,.6,1.35,.05,1.2,C.char,{...q,rz:.1});for(const w of WPOS.slice(0,3))g.cyl([w[0]*1.05,.02,w[2]],[w[0]*1.35,.05,w[2]],.36,.36,12,C.char);g.pop();Col.box(x,z,yaw,1.05,2.2,y-1,y+1.5)}

const Spots={};       // named positions used by missions
function buildSites(){const out={},R=rng(77);const site=(k,f)=>{const g=new Geo(),s=SITES[k];f(g,s.x,s.z,s.y);out[k]=g.build()};
 site('crash',(g,x,z)=>{for(let i=0;i<9;i++){const a=i/9*TAU+.3;if(i!=1&&i!=8)sandbags(g,x+Math.cos(a)*15,z+Math.sin(a)*13,-a+Math.PI/2,6,3+(i&1))}wreck(g,x-9,z-4,.8,1);wreck(g,x+4,z+11,2.3,2);wreck(g,x+18,z-20,1.2,8);for(let i=0;i<7;i++)hedgehog(g,x+24+i*2.4-6,z-12-i*5+8,i);
  for(let i=0;i<18;i++){const a=R()*TAU,q=5+R()*16;g.box(x+Math.cos(a)*q,hAt(x+Math.cos(a)*q,z+Math.sin(a)*q)+.1,z+Math.sin(a)*q,.2+R(),.12,.2+R()*.6,R()>.5?C.wood:C.char,{mat:5,ry:R()*3,rz:R()*.4})}});
 site('base',(g,x,z,y)=>{for(let i=0;i<16;i++){const a=i/16*TAU;const px=x+Math.cos(a)*36,pz=z+Math.sin(a)*36;if(i==4||onRoad(px,pz,7.5))continue;sBox(g,px,hAt(px,pz)-.4,pz,-a+Math.PI/2,12,2.7,1.1,C.con,{mat:4,ch:.06});sandbags(g,x+Math.cos(a)*34.6,z+Math.sin(a)*34.6,-a+Math.PI/2,8,3)}
  for(const[a,b]of[[-16,-12],[-16,2],[12,14]]){const[X0,Z0]=clearSpot(x+a,z+b,4.6),Y=hAt(X0,Z0)-.1;g.push(Wm(X0,Y,Z0,0));const n=9,pr=[];for(let i=0;i<=n;i++){const t=i/n*Math.PI;pr.push([-Math.cos(t)*3.2,Math.sin(t)*2.9])}for(let i=0;i<n;i++)for(const[s,c]of[[1,C.ol],[.96,C.old]])g.poly([[pr[i][0]*s,pr[i][1]*s,-5],[pr[i+1][0]*s,pr[i+1][1]*s,-5],[pr[i+1][0]*s,pr[i+1][1]*s,5],[pr[i][0]*s,pr[i][1]*s,5]],c,0,[pr[i][0]+pr[i+1][0],pr[i][1]+pr[i+1][1],0]);g.poly(pr.map(p=>[p[0],p[1],5]),C.old);g.pop();Col.box(X0-3,Z0,0,.25,5,Y,Y+2.5);Col.box(X0+3,Z0,0,.25,5,Y,Y+2.5);Col.box(X0,Z0+5,0,3,.2,Y,Y+3)}
  const[cx,cz]=clearSpot(x+14,z-14,4.4);sBox(g,cx,hAt(cx,cz)-.1,cz,.3,7,2.9,5,C.cond,{mat:4,ch:.05});dish(g,[cx,hAt(cx,cz)+4,cz],2,-.6,1.4,C.wh);lattice(g,x+22,hAt(x+22,z+2)-.2,z+2,11,1.1,.5,C.met);
  for(let i=0;i<8;i++){const px=x-6+R()*18,pz=z+20+R()*8;sBox(g,px,hAt(px,pz)-.05,pz,R(),1.3,.8+R()*.5,.9,C.wood,{mat:5,ch:.03})}wreck(g,x+30,z+27,.4,3);Spots.crateA=[x-2,z-8];Spots.cmd=[cx-5,cz+4]});
 site('tower',(g,x,z,y)=>{lattice(g,x,hAt(x,z)-.3,z,34,2.6,.6,C.rust);dish(g,[x+1.2,hAt(x,z)+22,z],.9,-.1,1.5,C.wh);dish(g,[x-1.2,hAt(x,z)+26,z],3.9,-.1,1.2,C.wh);g.b=0;g.box(x,hAt(x,z)+34.2,z,.25,.5,.25,[1,.1,.05],{mat:2});sBox(g,x+7,hAt(x+7,z+5)-.1,z+5,.4,4.6,2.8,3.6,C.con,{mat:4,ch:.05});g.push(Wm(x+7,hAt(x+7,z+5),z+5,.4));g.box(0,1,-1.85,1,2,.1,C.rust,{mat:1});g.box(1.4,1.5,-1.85,.6,.7,.15,C.met,{mat:1});g.box(1.4,1.6,-1.94,.25,.08,.02,[.2,1,.35],{mat:2});g.pop();sandbags(g,x-10,z+8,.6,6);sandbags(g,x+2,z+15,0,7);sandbags(g,x+13,z-6,1.4,6);Spots.relay=[x+4.4,z+2.4]});
 site('village',(g,x,z)=>{const p=[[-34,-20,.1,9,7,2,.6],[-16,-27,.05,8,7,2,.9],[6,-29,-.1,10,7,2,.45],[27,-24,.2,8,8,1,.8],[-42,8,1.5,9,7,2,.75],[-22,20,.1,8,6,1,.5],[-3,24,-.08,9,7,2,.8],[18,26,.15,8,7,2,.55],[40,4,1.6,10,7,2,.7],[-20,40,.3,8,6,1,.95],[14,46,-.2,9,7,1,.85],[43,34,.9,7,7,1,.6]];
  p.forEach(([a,b,c,w,d,f,q],i)=>{const[X,Z]=clearSpot(x+a,z+b,Math.max(w,d)*.62);if(i==2)Spots.lena=[X,Z+.5];house(g,X,Z,c,w,d,f,q,200+i,[C.plas,C.con,[.46,.33,.24],[.38,.40,.36]][i&3])});
  { // church with a broken bell tower
   const[X0,Z0]=clearSpot(x+4,z-54,11),Y=hAt(X0,Z0);house(g,X0+3,Z0-4,1.57,14,8,2,.8,331,C.con);for(let i=0;i<13;i++)for(const[a,b,w,d]of[[-1.8,0,.45,4],[1.8,0,.45,4],[0,-1.8,3.2,.45],[0,1.8,3.2,.45]]){if(i>8&&vn(i*2.1,a*3+b*5+9)>.52)continue;if(i<2&&b>0)continue;if((i==7||i==8)&&a)continue;g.box(X0-7+a,Y+i+.5,Z0+4+b,w,1.02,d,vary(C.con,.8+R()*.3),{mat:4})}
   Col.box(X0-8.8,Z0+4,0,.3,2,Y,Y+12);Col.box(X0-5.2,Z0+4,0,.3,2,Y,Y+12);Col.box(X0-7,Z0+2.2,0,1.8,.3,Y,Y+12)}
  wreck(g,x-8,z-4,1.1,4);wreck(g,x+21,z+3,2.6,5);wreck(g,x-30,z+4,.2,6);sandbags(g,x-12,z-10,.2,6);sandbags(g,x+10,z-8,1.2,5);sandbags(g,x+30,z+12,.4,6);for(let i=0;i<5;i++)hedgehog(g,x-52+i*3,z+20-i*3,i);});
 for(const k of['j1','j2','j3'])site(k,(g,x,z)=>{const y=hAt(x,z);sBox(g,x,y-.2,z,.4,5.4,1.5,5.4,C.con,{mat:4,ch:.08});for(let i=0;i<7;i++){const a=i/7*TAU;if(i!=2&&i!=5)sandbags(g,x+Math.cos(a)*13,z+Math.sin(a)*13,-a+Math.PI/2,5.5,4)}for(let i=0;i<5;i++){const a=R()*TAU;hedgehog(g,x+Math.cos(a)*22,z+Math.sin(a)*22,a)}sBox(g,x+8,hAt(x+8,z+7)-.1,z+7,.7,3,1.7,1.6,C.axd,{mat:1,ch:.06});sBox(g,x-8,hAt(x-8,z+6)-.1,z+6,.2,1.3,1,1,C.wood,{mat:5,ch:.03})});
 site('crater',(g,x,z)=>{const X0=x+6,Z0=z+5,Y=hAt(X0,Z0);g.push(Wm(X0,Y+.9,Z0,-.65),M.rx(-.28),M.rz(.35));g.cyl([0,0,2.2],[0,0,-2.4],1.25,1.15,18,[.35,.33,.28],{mat:1});g.cyl([0,0,-2.4],[0,0,-3.1],1.15,.5,18,C.char,{mat:1});for(let i=0;i<12;i++){const a=i/12*TAU;g.box(Math.cos(a)*1.24,Math.sin(a)*1.24,0,.1,.1,4.3,C.met,{mat:1})}for(let i=0;i<4;i++)g.box(2.4+i*1.35,.1,.2-i*.15,1.25,.06,2.2,[.03,.05,.12],{mat:1,rz:.1*i,ch:.02});g.box(-1.8,.2,.4,1.1,.06,1.6,[.03,.05,.12],{mat:1,rz:-.7});g.box(0,1.28,.8,.5,.12,.6,C.blk,{mat:1});g.box(0,1.35,.8,.2,.03,.2,[.2,.8,1],{mat:2});g.pop();Col.circle(X0,Z0,1.9,Y-2,Y+2.4);
  for(let i=0;i<26;i++){const a=R()*TAU,q=4+R()*24,X1=x+Math.cos(a)*q,Z1=z+Math.sin(a)*q;g.box(X1,hAt(X1,Z1)+.1,Z1,.2+R()*1.2,.05,.2+R()*.7,R()>.4?C.met:C.char,{mat:1,ry:R()*3,rz:R()*.8,rx:R()*.5})}Spots.sat=[X0-2.1,Z0-2.2]});
 site('bunker',(g,x,z)=>{const y=hAt(x,z-22)-.3,X0=x,Z0=z-22;sBox(g,X0,y,Z0-6,0,34,7,12,C.con,{mat:4,ch:.5});sBox(g,X0-10,y,Z0+2,0,10,4.6,5,C.cond,{mat:4,ch:.3});sBox(g,X0+10,y,Z0+2,0,10,4.6,5,C.cond,{mat:4,ch:.3});g.box(X0,y+4.9,Z0+1.5,10,.6,4,C.cond,{mat:4,ch:.1});g.box(X0,y+2.2,Z0+.08,4.4,4.4,.3,C.met,{mat:1,ch:.05});g.box(X0,y+2.2,Z0+.25,.08,4.2,.05,C.blk);for(const s of[-1,1]){g.box(X0+s*3.2,y+3.6,Z0+.2,.5,.14,.1,[1,.12,.05],{mat:2});for(let i=0;i<5;i++)g.box(X0+s*(1+i*.45),y+.6,Z0+.26,.2,.6,.02,[.6,.42,.05],{rz:.5})}
  const Yt=y+7;lattice(g,X0,Yt,Z0-6,16,1.6,.5,C.met);g.cyl([X0,Yt,Z0-6],[X0,Yt+1.2,Z0-6],3,2.6,20,C.cond,{mat:4});g.box(X0,Yt+16.3,Z0-6,1.1,.5,1.1,[1,.14,.06],{mat:2});dish(g,[X0-11,Yt+2.4,Z0-6],.5,-.7,2.4,C.wh);dish(g,[X0+11,Yt+2.4,Z0-6],-.6,-.6,2.4,C.wh);
  for(const s of[-1,1])g.cyl([X0+s*11,Yt,Z0-6],[X0+s*11,Yt+2.4,Z0-6],.3,.2,8,C.met,{mat:1});
  for(const[a,b,c]of[[-26,10,.2],[-12,22,0],[14,20,.1],[28,8,-.3],[-30,30,.9],[32,32,-.8],[0,38,0]])sBox(g,x+a,hAt(x+a,z+b)-.3,z+b,c,7,2.4,1.4,C.con,{mat:4,ch:.12});for(let i=0;i<10;i++)hedgehog(g,x-45+i*10,z+52+Math.sin(i)*5,i);for(const[a,b]of[[-20,16],[20,14],[-4,30]])sandbags(g,x+a,z+b,.1,6);Spots.door=[X0,Z0+3.4];Spots.crB=[[x-30,z+14],[x+30,z+14],[x,z+44]]});
 // power line and roadside wrecks along the roads
 {const g=new Geo();let n=0;for(const k of['r1','r2','r3','r4','r8','r10']){const{P,D}=W.roads[k];let next=30;P.forEach((p,i)=>{if(D[i]<next||i<3||i>P.length-9)return;next+=46;const q=P[i+2],dx=q[0]-p[0],dz=q[1]-p[1],l=hyp(dx,dz);pole(g,p[0]-dz/l*8,p[1]+dx/l*8,8,(R()-.5)*(R()<.2?1.2:.16));if(R()<.13)wreck(g,p[0]+dz/l*6.5,p[1]-dx/l*6.5,R()*6,900+n++)})}out.line=g.build()}
 return out}
