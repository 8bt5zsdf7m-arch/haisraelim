// drive.js – how cars drive: grip, weight, gears, drifting, a chase camera that breathes, tyre marks, dashboard and engine sound
'use strict';
// acceleration m/s2, top speed m/s, grip in g, steering reach, gears, rear bias when the back steps out
const DSP={sedan:[6.4,46,1.12,1,5],compact:[5.8,42,1.10,1.06,5],suv:[6.2,45,1.02,.94,5],sport:[9.4,62,1.38,1.08,6,1],police:[9.2,60,1.30,1.05,6],taxi:[6.4,46,1.12,1,5],bus:[3.4,27,.86,.72,5],fire:[4.4,33,.90,.76,5],trash:[3.6,27,.86,.74,5],amb:[6.2,43,1.02,.92,5],van:[5.4,40,.98,.92,5]};
const Drv={st:0,r:0,pt:0,rl:0,pv:0,rv:0,sl:0,gear:1,cut:0,cy:null,lk:9,view:0,rpm:0,wet:0,
 spec(){const t=RP.skin?.t||'sedan',d=DSP[t];if(d)return d;const v=VT[t]||{};return[7.2*(v.pw||1)**.62,50,1.26+((v.pw||1)-1)*.35,1.05,6,(v.pw||1)>1.3?1:0]},
 surf(x,z){const w=1-.24*this.wet;if(typeof Track=='object'&&Track.in(x,z))return Track.on(x,z)?w:.60*w;return w},
 step(h){const m=M.quat(Car.p,Car.q),S=this.S,yaw=Math.atan2(m[8],m[10]),s=Math.sin(yaw),c=Math.cos(yaw),f=[-s,-c],rt=[c,-s],REST=.925,Lw=2.7;
  let g=[];for(let i=0;i<4;i++){const a=WPOS[i][0]*.95,b=-WPOS[i][2],x=Car.p[0]+rt[0]*a+f[0]*b,z=Car.p[2]+rt[1]*a+f[1]*b;g.push([hAt(x,z),x,z,a,b])}
  const gy=(g[0][0]+g[1][0]+g[2][0]+g[3][0])/4,fr=(g[0][0]+g[1][0])/2,re=(g[2][0]+g[3][0])/2,ri=g.reduce((o,q)=>o+(q[3]>0?q[0]:-q[0]),0)/2,slope=(fr-re)/Lw,rs=ri/1.6;
  let vl=Car.v[0]*f[0]+Car.v[2]*f[1],vs=Car.v[0]*rt[0]+Car.v[2]*rt[1],vy=Car.v[1];const v=Math.abs(vl),spd=hyp(vl,vs);
  // up and down: a spring under the body, nothing at all in the air
  const T=gy+REST+.09,air=Car.p[1]>T+.16;let ay=-9.81*1.25;if(!air){const vg=slope*vl;ay+=clamp((T-Car.p[1])*136,-9,90)-(vy-vg)*13;if(Car.p[1]<gy+.45){Car.p[1]=gy+.45;if(vy<vg)vy=vg}}
  vy+=ay*h;if(!air&&this.air>.3&&this.vy0<-5){G.shake=Math.max(G.shake,.4);A.noise(260,.25,.5);if(this.vy0<-11)RP.carDmg(-this.vy0)}if(air){this.air=(this.air||0)+h;this.vy0=vy}else this.air=0;
  const sf=this.surf(Car.p[0],Car.p[2]),mu=S[2]*9.81*sf*1.12,hand=Car.hand&&spd>1.5;let ax=0;
  if(!air){const top=S[1]*(Car.tp||1),A0=S[0]*(Car.pw||1),x=v/top;
   if(Car.thr>0)ax+=Math.min(A0*Car.thr*Math.max(0,1-x**1.7)*(this.cut>0?.25:1),mu*.95)*(sf<.7?.75:1);else if(Car.thr<0)ax+=vl>-9*Math.abs(Car.thr)?-A0*.75*Math.abs(Car.thr):0;
   const bk=(Car.brk?Math.min(mu*1.02,12.5*sf):0)+(hand?4.6*sf:0)+(!Car.on?5:0)+(Math.abs(Car.thr)<.05?.9+v*.030:0)+(sf<.7?1.2+v*.05:0);
   ax-=Math.sign(vl)*Math.min(bk,Math.abs(vl)/h);ax-=9.81*slope*(v<.4&&Car.thr==0?0:1);ax-=vl*v*.00042*(1/Math.max(.5,(top/46)**2));
   // turning: the nose follows the wheels until the tyres give up
   const st=Car.st;let rT=vl*Math.tan(st)/Lw;const cap=mu/Math.max(v,2.5)*(hand?2.1:1.06);rT=clamp(rT,-cap,cap);
   const be=spd>3?Math.atan2(vs,Math.max(v,1)):0,sl=Math.abs(be);
   if(S[5]&&Car.thr>.75&&sl>.10&&!hand)rT*=1.18;
   let k=hand?4.2:8.5;if(sl>.25)k*=.62;this.r+=(rT-this.r)*(1-Math.exp(-k*h));
   if(!hand&&vl>2)this.r-=be*(sl>.7?5.2:2.9)*h*(Car.thr>.5?.8:1.3)*3;
   if(spd<.6)this.r*=1-h*8;
   const fy=mu*(hand?.40:sl>.16?lerp(.90,.72,clamp((sl-.16)*2.4,0,1)*(Car.thr>.4?1:.3)):1.04)*Math.sqrt(1-Math.min(.4,(ax/mu)**2*.4)),dv=clamp(-vs*(hand?5:16)*h,-fy*h,fy*h);
   vs+=dv;this.sl=lerp(this.sl,Math.abs(vs)>1.6?clamp((Math.abs(vs)-1.2)*.16,0,1):0,h*10);this.lat=dv/h}
  else{ax=0;this.lat=0;this.sl*=1-h*6;this.r*=1-h*.4}
  vl+=ax*h;this.ax=lerp(this.ax||0,ax,h*12);
  Car.v[0]=f[0]*vl+rt[0]*vs;Car.v[2]=f[1]*vl+rt[1]*vs;Car.v[1]=vy;for(let i=0;i<3;i++)Car.p[i]+=Car.v[i]*h;
  this.r=clamp(this.r+(Car.w[1]||0),-4.5,4.5);Car.w=[0,0,0];const ny=yaw+this.r*h;
  // the body leans, squats and dives on its springs
  const soft=RP.skin?.t=='suv'||S[2]<1?1.5:S[5]?.62:1,pT=(air?this.pt:Math.atan(slope)+clamp(this.ax*.0062*soft,-.09,.075)),rT2=(air?this.rl:Math.atan(rs)+clamp((this.lat||0)*.0058*soft,-.10,.10));
  this.pv+=((pT-this.pt)*(air?0:70)-this.pv*(air?.3:9))*h;this.pt=clamp(this.pt+this.pv*h,-.7,.7);this.rv+=((rT2-this.rl)*(air?0:64)-this.rv*(air?.3:8))*h;this.rl=clamp(this.rl+this.rv*h,-.6,.6);
  const ha=(a,x)=>x==0?[Math.sin(a/2),0,0,Math.cos(a/2)]:x==1?[0,Math.sin(a/2),0,Math.cos(a/2)]:[0,0,Math.sin(a/2),Math.cos(a/2)];Car.q=qmul(qmul(ha(ny,1),ha(this.pt,0)),ha(this.rl,2));
  const M2=M.quat(Car.p,Car.q);for(let i=0;i<4;i++){const w=Car.W[i],y=Car.p[1]+M.dir(M2,[g[i][3],0,-g[i][4]])[1];w.len=lerp(w.len,clamp(.405+(y-g[i][0]-REST),.28,.56),h*40);w.hit=!air;w.vl=vl;w.cp=[g[i][1],g[i][0],g[i][2]];w.mud=0;const spin=Car.thr>.8&&v<7&&S[0]>6?1:0;w.slip=air?0:Math.max(this.sl,i>1&&hand?.7:0,Car.brk&&v>9?.45:0,i>1&&spin?.5:0);w.om=hand&&i>1?0:vl/.36+(i>1?spin*Car.thr*18:0)}},
 update(dt){this.S=this.spec();this.wet=lerp(this.wet,clamp(R.rain||0,0,1),dt*.3);const I=In,v=Math.abs(Car.spd||0),S=this.S;
  if(P.car){let t=clamp(I.mx,-1,1);if(touch)t=Math.sign(t)*Math.abs(t)**1.35;const mx=Math.min(.60,Math.atan(2.7*S[2]*12.4*S[3]/Math.max(v*v,1))+.018)+(this.sl>.2?.12:0),T=-t*mx,cs=T*this.st<0||Math.abs(T)<Math.abs(this.st),k=(cs?9.5:lerp(5.2,3.4,clamp(v/40,0,1)));this.st=lerp(this.st,T,1-Math.exp(-dt*k*1.5));Car.st=this.st;
   const y=I.my;Car.brk=(y<-.1&&Car.spd>.8)||(y>.1&&Car.spd<-.8);Car.thr=Car.brk?0:lerp(Car.thr,y,1-Math.exp(-dt*(Math.abs(y)<.1?14:9)));if(Math.abs(Car.thr)<.02)Car.thr=0;Car.hand=!!I.jump}else{Car.thr=0;Car.brk=!0;Car.hand=false}
  {const n=Math.max(1,Math.ceil(Math.min(dt,.1)*110)),h=Math.min(dt,.1)/n;if(h>0)for(let i=0;i<n;i++)this.step(h)}
  if(Car.p.some(q=>!isFinite(q))){Car.place(P.p[0]+3,P.p[2],0);this.reset()}
  Car.sync();const m=Car.m,f=norm([-m[8],0,-m[10]]);Car.spd=dot(Car.v,f);this.hitWalls(m,f,dt);Car.sync();
  // gears
  {const n=S[4],top=S[1]*(Car.tp||1),x=clamp(v/top,0,1.05),g=clamp(1+Math.floor(n*x**.72),1,n);if(g!=this.gear&&Car.thr>.1&&g>this.gear&&v>4){this.cut=.13;A.noise(1200,.05,.05,'bandpass')}this.gear=g;this.cut-=dt;const lo=((g-1)/n)**(1/.72),hi=(g/n)**(1/.72);const w=clamp((x-lo)/(hi-lo),0,1);this.rpm=lerp(this.rpm,Car.on?(v<1&&Car.thr>.3?.5:.16+(g==1?w*.84:.42+w*.52)*(g==1?1:1))*(this.cut>0?.8:1):0,1-Math.exp(-dt*11))}
  this.fx(dt,v);this.sound(dt,v)},
 reset(){this.r=this.pt=this.rl=this.pv=this.rv=this.sl=this.st=this.air=0;this.cy=null},
 hitWalls(m,f,dt){for(const o of[-1.3,0,1.3]){const c=[Car.p[0]+f[0]*o,Car.p[1],Car.p[2]+f[2]*o],a=[...c],n=Col.push(c,.96,Car.p[1]-.15,Car.p[1]+1);if(!n)continue;const dx=c[0]-a[0],dz=c[2]-a[2],nn=norm([n[0],0,n[2]]);Car.p[0]+=dx;Car.p[2]+=dz;const vn=dot(Car.v,nn);if(vn<0){const im=-vn;Car.v=mad(Car.v,nn,im*1.12);const T=[Car.v[0],0,Car.v[2]],tl=len(T);if(tl>.5){const k=Math.max(0,1-im*.022);Car.v[0]*=k;Car.v[2]*=k}
     this.r=clamp(this.r+(nn[0]*-f[2]+nn[2]*f[0])*Math.sign(o)*-Math.min(im,9)*.07*(o?1:0),-3,3);
     if(im>3&&!(this.hc>G.t)){this.hc=G.t+.25;const p=[Car.p[0]+f[0]*o-nn[0]*.95,Car.p[1]-.1,Car.p[2]+f[2]*o-nn[2]*.95];A.noise(im>9?380:900,.22+im*.012,Math.min(.8,.15+im*.05));if(im>7)A.noise(3400,.35,Math.min(.4,im*.02),'bandpass');G.shake=Math.max(G.shake,Math.min(.65,im*.045));for(let i=0;i<Math.min(14,im);i++)puff(p,[(Math.random()-.5)*7+Car.v[0]*.3,1.5+Math.random()*3,(Math.random()-.5)*7+Car.v[2]*.3],{L:.45,s0:.03,s1:.01,c:[8,5,2],m:2,a:.9,g:9});RP.carDmg(im>4?im*im*.055:0);if(P.car&&im>13)P.hurt((im-13)*3.2,true)}
     else if(tl>6&&Math.random()<dt*40){const p=[Car.p[0]+f[0]*o-nn[0]*.95,Car.p[1]-.2,Car.p[2]+f[2]*o-nn[2]*.95];puff(p,[Car.v[0]*.4,1.5,Car.v[2]*.4],{L:.35,s0:.025,s1:.01,c:[8,5,2],m:2,a:.9,g:9})}}}},
 // smoke, spray and marks on the road
 fx(dt,v){const grass=typeof Track=='object'&&Track.in(Car.p[0],Car.p[2])&&!Track.on(Car.p[0],Car.p[2]);Car.W.forEach((w,i)=>{w.spin+=w.om*dt;if(!w.hit||!w.cp)return;const mv=w.lp?hyp(w.cp[0]-w.lp[0],w.cp[2]-w.lp[2]):9;
   if(w.slip>.3&&v+Math.abs(this.sl)*5>1.2&&!grass){if(i>1||Car.brk){if(mv>.35){if(mv<3)Skid.add(w.lp,w.cp,i,this.wet>.4?.5:1);w.lp=[...w.cp]}if(Math.random()<dt*26*w.slip&&this.wet<.5)puff(add(w.cp,[0,.12,0]),[Car.v[0]*.12+(Math.random()-.5),.5+Math.random()*.5,Car.v[2]*.12+(Math.random()-.5)],{L:1.5,s0:.25,s1:1.9,c:[.72,.72,.74],a:.22,d:1.2,up:.25})}}else w.lp=[...w.cp];
   if(grass&&v>5&&Math.random()<dt*16)puff(add(w.cp,[0,.15,0]),[Car.v[0]*.2,1.2,Car.v[2]*.2],{L:1.3,s0:.25,s1:1.5,c:[.34,.28,.18],a:.28,d:1});
   if(this.wet>.35&&v>8&&i>1&&Math.random()<dt*30)puff(add(w.cp,[0,.15,0]),[Car.v[0]*.45,1.6,Car.v[2]*.45],{L:.7,s0:.15,s1:1.1,c:[.62,.66,.70],a:.16,d:1})});
  if(Car.on&&Car.thr>.2&&v<14&&Math.random()<dt*5){const q=M.pt(Car.m,[.45,-.55,2.3]);puff(q,[Car.m[8]*.8,.3,Car.m[10]*.8],{L:.8,s0:.06,s1:.5,c:[.5,.5,.52],a:.10,d:1})}},
 sound(dt,v){if(!A.c||!A.eng)return;const t=A.c.currentTime,S=this.S,big=S[1]<34,lx=S[5]?1.18:big?.62:1,rp=this.rpm,f=(38+rp*112)*lx,on=Car.on;const vol=on?(P.car?.055+.05*rp+.055*Math.abs(Car.thr):.04*A.vol(Car.p)):0;
  if(!A.sq){const c=A.c;const o=A.sq={n:A.loop(1900,0)};o.n.q.type='bandpass';o.n.q.Q.value=5;A.eg3=c.createOscillator();A.eg3.type='triangle';A.eg3g=c.createGain();A.eg3g.gain.value=0;A.eg3.connect(A.eg3g);A.eg3g.connect(A.out);A.eg3.start()}
  A.eng.o.frequency.setTargetAtTime(f,t,.035);A.eng.o2.frequency.setTargetAtTime(f*.5+Math.sin(G.t*31)*.6,t,.035);A.eng.f.frequency.setTargetAtTime(190+rp*760+Math.abs(Car.thr)*520,t,.05);A.eng.g.gain.setTargetAtTime(vol,t,.05);A.eg3.frequency.setTargetAtTime(f*1.5,t,.035);A.eg3g.gain.setTargetAtTime(on&&P.car?.018+.03*rp*Math.abs(Car.thr):0,t,.05);
  const sq=P.car&&this.wet<.5?Math.max(this.sl,Car.brk&&v>14?.35:0,Car.hand&&v>4?.5:0):0;A.sq.n.n.gain.setTargetAtTime(sq*.16,t,.05);A.sq.n.q.frequency.setTargetAtTime(1500+sq*500+Math.sin(G.t*23)*90,t,.05);
  A.mudN.n.gain.setTargetAtTime(P.car?clamp(v*.0022,0,.09)*(1+this.wet):0,t,.1);A.wind.n.gain.setTargetAtTime(.04+(P.car?Math.min(.16,v*.0032):0),t,.3)},
 // ---------- the camera: follows where the car is going, not only where it points ----------
 cam(j){const dt=Math.min(.05,G.fdt||.016),m=Car.m,yaw=Math.atan2(m[8],m[10]),v=hyp(Car.v[0],Car.v[2]),a=P.ads;let T=yaw;if(v>4&&Car.spd>0)T=yaw+clamp(angDiff(Math.atan2(-Car.v[0],-Car.v[2]),yaw),-.8,.8)*.62;
  if(this.cy==null||hyp(Car.p[0]-(this.lp?.[0]??1e9),Car.p[2]-(this.lp?.[1]??1e9))>14)this.cy=T,this.ch=Car.p[1];this.lp=[Car.p[0],Car.p[2]];
  this.cy+=angDiff(T,this.cy)*(1-Math.exp(-dt*(2.6+v*.11)));this.ch=lerp(this.ch,Car.p[1],1-Math.exp(-dt*9));this.cv=lerp(this.cv??v,v,1-Math.exp(-dt*3));
  const big=(VT[RP.skin?.t]?.L||4.6)-4.6,yo=P.yaw0=this.cy+P.yaw,k=clamp(this.cv/45,0,1);
  if(this.view==2&&!P.seat){const e=M.pt(Car.body,[0,1.02,-1.15-big*.5]),d=M.dir(Car.body,M.dir(M.mul(M.ry(P.yaw),M.rx(P.pitch)),[0,0,-1])),x=norm(cross(d,[0,1,0])),y=cross(x,d);P.yaw0=Math.atan2(-d[0],-d[2]);P.camP=e;P.tpO=null;P.wy=P.yaw0;P.wp=Math.asin(clamp(d[1],-1,1));P.tpO=mad(e,d,.6);R.fov=lerp(1.18+.18*k,.7,a);return new Float32Array([...x,0,...y,0,-d[0],-d[1],-d[2],0,e[0]+j()*.05,e[1]+j()*.05,e[2]+j()*.05,1])}
  const pit=P.pitch-.115-(this.view==1?.03:0),R0=M.mul(M.ry(yo),M.rx(pit)),b=M.dir(R0,[0,0,1]),L=((this.view==1?8.4:5.7)+big*1.15+k*1.1+clamp((this.ax||0)*.03,-.5,.3))*(1-.35*a)*(innerWidth<innerHeight?1.25:1),piv=[Car.p[0],this.ch+1.12+big*.28,Car.p[2]];
  const h=Col.ray(piv,b,L+.3),l=h?Math.max(1.5,h.t-.3):L;this.cl=lerp(this.cl??l,l,l<(this.cl??l)?1:1-Math.exp(-dt*4));const c=mad(piv,b,this.cl);c[1]=Math.max(c[1]+.18,hAt(c[0],c[2])+.35);
  const sh=v>30?(v-30)*.0011:0;P.camP=M.pt(Car.body,[-.4,1.27,.30]);P.tpO=mad(c,b,-this.cl*.9);P.wy=yo;P.wp=pit;R.fov=lerp(1.06+.27*k,.7,a);
  return M.all(M.t(c[0]+j()*.08+(Math.random()-.5)*sh,c[1]+j()*.08+(Math.random()-.5)*sh,c[2]+j()*.08),R0,M.rz(clamp(-this.r*.018*k,-.03,.03)))},
 // ---------- dashboard ----------
 hud(){let e=$('spd');if(!e){e=el('div','');e.id='spd';e.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true"><path class="d0" d="M26.1 93.9A48 48 0 1 1 93.9 93.9"/><path class="d2" d="M96.6 28.6A48 48 0 0 1 93.9 93.9"/><path class="d1" d="M26.1 93.9A48 48 0 1 1 93.9 93.9"/></svg><b>0</b><i>קמ״ש</i><u>1</u><s></s>';document.body.append(e);this.E={b:e.querySelector('b'),g:e.querySelector('u'),a:e.querySelector('.d1'),s:e.querySelector('s')}}
  const on=P.car&&!P.dead&&G.rp&&G.state=='play'&&!P.tk;if(on!==this.hon){this.hon=on;e.classList.toggle('on',!!on)}if(!on)return;const k=Math.round(Math.abs(Car.spd)*3.6),E=this.E;if(k!=this.k0){this.k0=k;E.b.textContent=k}const g=Car.spd<-.8?'R':Car.hand?'P':String(this.gear);if(g!=this.g0){this.g0=g;E.g.textContent=g}E.a.style.strokeDashoffset=226.2*(1-clamp(this.rpm,0,1));const lm=Drv.lim?.()||0,s=lm?String(lm):'';if(s!=this.s0){this.s0=s;E.s.textContent=s}e.classList.toggle('ov',!!lm&&k>lm+9)}};
// ---------- tyre marks: one strip of quads, the oldest is overwritten ----------
const Skid={N:700,n:0,m:null,
 mk(){const g=new Geo();g.dyn=1;for(let i=0;i<this.N;i++)g.poly([[0,-90,0],[.01,-90,0],[.01,-90,.01],[0,-90,.01]],[.020,.020,.021],0,[0,1,0]);const X=Geo.X;Geo.X=0;this.m=g.build(1);Geo.X=X;this.w=this.m.raw.length/10/this.N;this.l=[]},
 add(a,b,i,k){if(!this.m)this.mk();const d=[b[0]-a[0],b[2]-a[2]],l=hyp(...d)||1,n=[-d[1]/l*.105,d[0]/l*.105],p=this.l[i],c=p&&hyp(p[0]-a[0],p[1]-a[2])<.02?p:null,o=this.n++%this.N,y=.022+(this.n%7)*.0006,V=[c?[c[2],a[1]+y,c[3]]:[a[0]+n[0],a[1]+y,a[2]+n[1]],c?[c[4],a[1]+y,c[5]]:[a[0]-n[0],a[1]+y,a[2]-n[1]],[b[0]-n[0],b[1]+y,b[2]-n[1]],[b[0]+n[0],b[1]+y,b[2]+n[1]]];this.l[i]=[b[0],b[2],b[0]+n[0],b[2]+n[1],b[0]-n[0],b[2]-n[1]];
  const f=this.m.raw.subarray(o*this.w*10,(o+1)*this.w*10);for(let q=0;q<this.w;q++){const r=V[this.w==4?q:[0,1,2,0,2,3][q]];f[q*10]=r[0];f[q*10+1]=r[1];f[q*10+2]=r[2];f[q*10+7]=r[0]}
  gl.bindBuffer(gl.ARRAY_BUFFER,this.m.vb);gl.bufferSubData(gl.ARRAY_BUFFER,o*this.w*40,f)},
 draw(){if(this.n&&this.m)R.draws.push({m:this.m,b:[M.id()],p:[...Car.p],r:60,ns:1,st:1,far:200})}};
{const s0=Car.update,p0=Car.place;Car.update=function(dt){return G.rp?Drv.update(dt):s0.call(this,dt)};Car.place=function(...a){p0.apply(this,a);Drv.reset?.()};
 const c0=Tps.cam;Tps.cam=function(j){return G.rp&&P.car&&!P.tk&&!P.seat?Drv.cam(j):c0.call(this,j)};
 const w0=RP.world;RP.world=function(dt){w0.call(this,dt);Skid.draw();Drv.hud()};const b0=RP.begin;RP.begin=function(){Drv.reset();b0.call(this)};
 addEventListener('keydown',e=>{if(e.code!='KeyV'||!G.rp||!P.car||G.state!='play'||G.typing)return;e.stopImmediatePropagation();if(e.repeat)return;Drv.view=(Drv.view+1)%3;store.set({cv:Drv.view});UI.toast(['מצלמה קרובה','מצלמה רחוקה','מצלמת מכסה מנוע'][Drv.view],'',1)},true);Drv.view=(store.get().cv|0)%3;
 const st=document.createElement('style');st.textContent=`#spd{position:fixed;right:calc(26px + env(safe-area-inset-right));bottom:24px;width:148px;height:148px;display:none;z-index:6;color:#fff;font-variant-numeric:tabular-nums;pointer-events:none;border-radius:50%;background:radial-gradient(circle,rgba(8,12,16,.62) 55%,rgba(8,12,16,.12) 72%,transparent 73%)}#spd.on{display:block}#spd svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#spd path{fill:none;stroke-width:6}#spd .d0{stroke:rgba(255,255,255,.18)}#spd .d2{stroke:rgba(235,70,50,.55)}#spd .d1{stroke:#fff;stroke-dasharray:226.2;stroke-dashoffset:226.2}#spd b{position:absolute;inset:44px 0 auto;text-align:center;font-size:44px;line-height:1;font-weight:800}#spd i{position:absolute;inset:90px 0 auto;text-align:center;font-size:12px;font-style:normal;opacity:.75}#spd u{position:absolute;inset:auto 0 8px;text-align:center;text-decoration:none;font-weight:800;font-size:19px;color:#ffd25a}#spd s{position:absolute;right:-20px;top:4px;width:42px;height:42px;border-radius:50%;background:#fff;border:5px solid #d32f2f;color:#111;font-weight:800;font-size:16px;line-height:32px;text-align:center;text-decoration:none;box-sizing:border-box}#spd s:empty{display:none}#spd.ov b{color:#ff6a55}@media(max-width:1000px),(max-height:560px){#spd{width:104px;height:104px;right:auto;left:50%;margin-left:-52px;bottom:8px}#spd b{font-size:30px;inset:32px 0 auto}#spd i{inset:63px 0 auto;font-size:10px}#spd u{font-size:15px;bottom:4px}#spd s{width:34px;height:34px;line-height:26px;font-size:13px;border-width:4px}}`;document.head.append(st)}
