// rides.js – the cars: six free CC0 models (zuujis, free-game-assets), stretched, dressed and painted into every type in town
'use strict';
const Ride={
 // type: [model, roof, wheel radius, extras]
 L:{sedan:['quickstep',1.40,.335],taxi:['quickstep',1.40,.335],police:['broadside',1.44,.35],compact:['skipjack',1.46,.315],suv:['skipjack',1.74,.375],van:['skipjack',1.95,.36],sport:['windshift',1.24,.345],gt:['longnote',1.21,.36],hyper:['bluehour',1.17,.36],cabrio:['quickstep',1.33,.35],royal:['broadside',1.46,.37],palace:['skipjack',1.86,.41],limo:['broadside',1.46,.37]},
 raw(){if(this.B)return this.B;const s=atob(RIDEB.b),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);RIDEB.b='';return this.B=b.buffer},
 C:[[1,1,1,12],[0,0,0,13],[.030,.030,.032,0],[.62,.62,.60,1],[.52,.53,.50,2],[.50,.012,.010,2],[.62,.26,.03,1],[.030,.030,.032,0],[.40,.40,.41,1],[.055,.052,.050,0]],
 mk(k,part){const[n,roof,wr]=this.L[k],o=VT[k],q=RIDEB.i[n],[a,b,m,ni,nn,li,ln]=q.a,B=this.raw(),P=new Int16Array(B,a,q.c*3),N=new Int8Array(B,b,q.c*4),K=new Uint8Array(B,m,q.c*2),I=new Uint16Array(B,part=='low'?li:ni,part=='low'?ln:nn),g=new Geo();
  const L=o.L||4.5,W=o.W||.9,r0=q.w[0][1],long=L>6,sz=(long?5.2:L)/(q.hi[2]*2),ex=long?L-5.2:0,sx=W/q.hi[0],belt=.84,sl=wr/r0,b1=belt*sl,sy=(roof-b1)/(q.hi[1]-belt),zz=z=>-z*sz-(ex?clamp(z/.9,-1,1)*ex/2:0),yy=y=>y<belt?y*sl:b1+(y-belt)*sy;
  const wz=q.w.map(w=>[-w[0]*sx,w[1]*sl,zz(w[2])]),wi=[1,0,3,2];// our order: left front, right front, left rear, right rear
  const M0=new Map(),lit=k=='cabrio';for(let t=0;t<I.length;t+=3){const T=[I[t],I[t+1],I[t+2]],mt=K[T[0]*2]&15,w=K[T[0]*2]>>4,cab=K[T[0]*2+1];if(part=='glass'?mt!=1:part=='open'&&mt==1)continue;if(part=='glass'&&w)continue;
   if(lit&&(cab==1||cab==2&&P[T[0]*3+2]<0)){const z=(P[T[0]*3+2]+P[T[1]*3+2]+P[T[2]*3+2])/24000,y=(P[T[0]*3+1]+P[T[1]*3+1]+P[T[2]*3+1])/24000;if(z<.22&&(cab==1||z<-1)&&(cab==2?y>.8:y>.80))continue;if(cab==1&&mt==0&&z<.30)continue}
   for(const i of T){let j=M0.get(i);if(j===undefined){let x=P[i*3]/8000,y=P[i*3+1]/8000,z=P[i*3+2]/8000,p;const c=this.C[mt];if(w){g.b=[0,2,1,4,3][w];p=[-x*sx,y*sl,-z*sl]}else{g.b=0;p=[-x*sx,yy(y),zz(z)]}const nx=-N[i*4]/sx,ny=N[i*4+1]/(y<belt||w?sl:sy),nz=-N[i*4+2]/(w?sl:sz);j=g.vert(p,norm([nx,ny,nz]),c.slice(0,3),c[3]);M0.set(i,j)}g.i.push(j)}}
  g.b=0;if(part=='glass')return g.build(1);
  const H=L/2;for(const s of[-1,1]){const z=s*(H+.012);g.box(0,s<0?.40*sl:.50*sl,z,.50,.115,.012,[.62,.44,.03],{mat:0})}
  if(k=='police'){for(const s of[-1,1]){g.box(s*.30,roof+.085,.20,.52,.11,.26,s<0?[1,.03,.02]:[.05,.18,1],{mat:2,ch:part=='low'?0:.03});g.box(s*(W+.004),.60,.16,.012,.26,1.45,[.72,.73,.72],{mat:0});if(part!='low')signText(g,'משטרה',s*(W+.016),.61,.14,s*Math.PI/2,.18,[.02,.05,.16])}g.box(0,roof+.035,.20,1.16,.05,.30,[.03,.03,.03],{mat:1})}
  if(k=='taxi'){g.box(0,roof+.10,.20,.62,.18,.20,[.85,.65,.12],{mat:2,ch:part=='low'?0:.04});for(const s of[-1,1])for(let i=0;i<14;i++)g.box(s*(W+.003),.62+(i&1)*.05,-.95+i*.15,.010,.05,.15,[.02,.02,.02])}
  if(k=='palace'||k=='suv'||k=='van')for(const s of[-1,1])g.box(s*W*.66,roof+.035,.55,.045,.045,L*.40,[.35,.35,.35],{mat:1});
  const X=g.build(1);X.wp=wi.map(i=>wz[i]);return X}};
{const b0=Ops.boot;Ops.boot=function(){b0.call(this);try{for(const k in Ride.L)if(VT[k]){const low=Ride.mk(k,'low'),a=Ride.mk(k,''),o=Ride.mk(k,'open'),g=Ride.mk(k,'glass');a.x=o.x=low;o.glass=g;Me['v_'+k]=a;Me['v_'+k+'_o']=o}}catch(e){console.error(e);Ride.bad=1}}}
