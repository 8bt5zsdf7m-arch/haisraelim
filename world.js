// world.js – terrain generation, roads, materials, mud deformation field, colliders and queries
'use strict';
const WS=3072, HN=1536, HC=WS/HN, HALF=WS/2;
const SUN=norm([.60,.29,-.74]);
const SITES={
 crash:{x:-640,z:640,r:26,n:'קו החפירות'}, base:{x:-390,z:400,r:42,n:'מוצב ארז'}, tower:{x:-560,z:-20,r:24,n:'גבעת הממסר'},
 village:{x:30,z:130,r:62,n:'כפר סורן'}, j1:{x:400,z:430,r:26,n:'משבש דרום'}, j2:{x:560,z:-40,r:26,n:'משבש הנהר'}, j3:{x:150,z:-400,r:26,n:'משבש היער'},
 crater:{x:-330,z:-540,r:30,n:'אתר ההתרסקות'}, bunker:{x:680,z:-660,r:60,n:'מגדלור'},
 o1:{x:-190,z:470,r:20,n:'עמדת הטחנה'}, o2:{x:250,z:200,r:20,n:'עמדת הגשר'}, o3:{x:350,z:-230,r:20,n:'עמדת המחצבה'}, o4:{x:-190,z:-250,r:20,n:'עמדת היער'}, o5:{x:-700,z:-330,r:20,n:'עמדת הרכס'}, arena:{x:290,z:680,r:86,n:'מתחם דקל'}};
// city, military base, industrial zone: centre x, centre z, half size, ground height
const Regions=[[-1290,-60,212,0],[60,-1290,170,0],[1290,60,170,0],[1104,1104,384,0]], REG=['city','camp','ind','town'], RNAME={city:'עיר נטושה',camp:'בסיס צבאי',ind:'אזור תעשייה',town:'נאמנות',valley:'עמק סורן'};
const regionAt=(x,z)=>{const i=Regions.findIndex(r=>Math.max(Math.abs(x-r[0]),Math.abs(z-r[1]))<r[2]+45);return i<0?'valley':REG[i]};
const ROADDEF={
 r1:['crash',[-540,560],[-470,440],'base'], r2:['base',[-260,340],[-140,260],[-70,150],'village'], r3:['village',[150,220],[260,340],'j1'],
 r4:['village',[170,90],[330,40],[450,-10],'j2'], r5:['base',[-470,250],[-590,130],'tower'], r6:['tower',[-520,-190],[-440,-380],'crater'],
 r7:['crater',[-180,-560],[-10,-470],'j3'], r8:['village',[60,-60],[130,-220],'j3'], r9:['j3',[330,-430],[500,-560],'bunker'], r10:['j2',[640,-220],[620,-420],'bunker']};
const W={h:new Float32Array(HN*HN),sh:new Float32Array(HN*HN),mm:new Uint8Array(HN*HN*4),nm:new Uint8Array(HN*HN*4),roads:{}};

const gi=(x,z)=>{const i=clamp(Math.round((x+HALF)/HC),0,HN-1),j=clamp(Math.round((z+HALF)/HC),0,HN-1);return j*HN+i};
function hAt(x,z){let u=clamp((x+HALF)/HC,0,HN-1.001),v=clamp((z+HALF)/HC,0,HN-1.001);const i=u|0,j=v|0;u-=i;v-=j;const k=j*HN+i,h=W.h;
 const a=h[k],b=h[k+1],c=h[k+HN],d=h[k+HN+1];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function nAt(x,z,e=1){return norm([hAt(x-e,z)-hAt(x+e,z),2*e,hAt(x,z-e)-hAt(x,z+e)])}
function mudAt(x,z){return W.mm[gi(x,z)*4]/255}
function roadAt(x,z){return W.mm[gi(x,z)*4+1]/255}

function rawH(x,z){
 const big=fbm(x/430+7,z/430+3,4), rid=1-Math.abs(vn(x/620+40,z/620+11)*2-1), mid=fbm(x/85,z/85,3), sm=vn(x/17,z/17);
 const e=Math.max(Math.abs(x),Math.abs(z));
 return (big-.42)*88+rid*rid*26+(mid-.5)*9+(sm-.5)*.7+sstep(800,1015,e)*(95+60*vn(x/90,z/90))*(1-.45*sstep(1060,1300,e))}

function makeRoad(name){const d=ROADDEF[name].map(p=>typeof p=='string'?[SITES[p].x,SITES[p].z]:p),P=[];
 for(let i=0;i<d.length-1;i++){const a=d[Math.max(0,i-1)],b=d[i],c=d[i+1],e=d[Math.min(d.length-1,i+2)],n=Math.ceil(hyp(c[0]-b[0],c[1]-b[1])/2);
  for(let k=0;k<n;k++){const t=k/n,q=[0,1].map(o=>.5*(2*b[o]+(c[o]-a[o])*t+(2*a[o]-5*b[o]+4*c[o]-e[o])*t*t+(3*b[o]-a[o]-3*c[o]+e[o])*t*t*t));P.push(q)}}
 P.push(d[d.length-1]);const w=P.length;return P.map((p,i)=>{const f=Math.min(1,i/20,(w-1-i)/20);return[p[0]+(vn(p[0]/45+9,p[1]/45)-.5)*26*f,p[1]+(vn(p[0]/45,p[1]/45+77)-.5)*26*f]})}

async function genWorld(progress){
 const pause=()=>new Promise(r=>setTimeout(r)),h=W.h,n2=HN*HN;
 for(let j=0;j<HN;j++){const z=j*HC-HALF;for(let i=0;i<HN;i++)h[j*HN+i]=rawH(i*HC-HALF,z);if(j%64==0){progress(.05+.35*j/HN);await pause()}}
 // hydraulic erosion: droplets carve gullies and drop sediment
 {const r=rng(515),s0=h.slice();for(let d=0;d<20000;d++){let x=4+r()*(HN-9),y=4+r()*(HN-9),dx=0,dy=0,sp=1,wt=1,sd=0;for(let k=0;k<38;k++){const i=x|0,j=y|0,u=x-i,v=y-j,q=j*HN+i,a=h[q],b=h[q+1],c=h[q+HN],e=h[q+HN+1],gx=(b-a)*(1-v)+(e-c)*v,gy=(c-a)*(1-u)+(e-b)*u,h0=a+(b-a)*u+(c-a)*v+(a-b-c+e)*u*v;dx=dx*.12-gx*.88;dy=dy*.12-gy*.88;const l=Math.hypot(dx,dy);if(l<1e-4)break;dx/=l;dy/=l;x+=dx;y+=dy;if(x<2||y<2||x>HN-3||y>HN-3)break;const i2=x|0,j2=y|0,u2=x-i2,v2=y-j2,q2=j2*HN+i2,h1=h[q2]*(1-u2)*(1-v2)+h[q2+1]*u2*(1-v2)+h[q2+HN]*(1-u2)*v2+h[q2+HN+1]*u2*v2,dh=h1-h0,cap=Math.max(-dh,.02)*sp*wt*3.2;
    let m;if(sd>cap||dh>0){m=dh>0?Math.min(dh,sd):(sd-cap)*.3;sd-=m}else{m=-Math.min((cap-sd)*.3,-dh);sd-=m}h[q]+=m*(1-u)*(1-v);h[q+1]+=m*u*(1-v);h[q+HN]+=m*(1-u)*v;h[q+HN+1]+=m*u*v;sp=Math.sqrt(Math.max(.05,sp*sp-dh*2));wt*=.965}
   if(d%8000==0){progress(.4+.04*d/20000);await pause()}}
  for(let q=0;q<n2;q++)h[q]=clamp(h[q],s0[q]-7,s0[q]+4);const c=h.slice();for(let j=1;j<HN-1;j++)for(let i=1;i<HN-1;i++){const q=j*HN+i;h[q]=c[q]*.6+(c[q-1]+c[q+1]+c[q-HN]+c[q+HN])*.1}}
 // flatten building sites
 for(const k in SITES){const s=SITES[k];let y=0;for(let a=0;a<16;a++)y+=hAt(s.x+Math.cos(a)*s.r*.6,s.z+Math.sin(a)*s.r*.6)/16;if(k=='tower')y+=9;s.y=y;const R=s.r*2.6;
  for(let j=Math.floor((s.z-R+HALF)/HC);j<=(s.z+R+HALF)/HC;j++)for(let i=Math.floor((s.x-R+HALF)/HC);i<=(s.x+R+HALF)/HC;i++){const x=i*HC-HALF,z=j*HC-HALF,d=hyp(x-s.x,z-s.z),w=1-sstep(s.r,R,d),q=j*HN+i;
   h[q]=lerp(h[q],y+(vn(x/11,z/11)-.5)*(k=='arena'?.06:.55),w)}}
 // roads carve the hills
 const rd=new Float32Array(n2).fill(99),rh=new Float32Array(n2);
 for(const name in ROADDEF){const P=makeRoad(name),y=P.map(p=>hAt(p[0],p[1]));let Y=y;for(let it=0;it<3;it++)Y=Y.map((_,i)=>{let s=0,n=0;const q=Math.min(14,i,Y.length-1-i);for(let k=-q;k<=q;k++){s+=Y[i+k];n++}return s/n});
  const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));W.roads[name]={P,D,L:D[D.length-1]};
  P.forEach((p,n)=>{const ci=Math.round((p[0]+HALF)/HC),cj=Math.round((p[1]+HALF)/HC);for(let j=cj-9;j<=cj+9;j++)for(let i=ci-9;i<=ci+9;i++){const d=hyp(i*HC-HALF-p[0],j*HC-HALF-p[1]),q=j*HN+i;if(d<rd[q]){rd[q]=d;rh[q]=Y[n]}}})}
 for(let q=0;q<n2;q++)if(rd[q]<18)h[q]=lerp(h[q],rh[q],1-sstep(3.5,17,rd[q]));
 // soften joints where roads meet
 for(let it=0;it<5;it++){const c=h.slice();for(let j=1;j<HN-1;j++)for(let i=1;i<HN-1;i++){const q=j*HN+i;if(rd[q]<13)h[q]=(c[q]*2+c[q-1]+c[q+1]+c[q-HN]+c[q+HN])/6}}
 for(const g of Regions){const[X,Z,S]=g;g[3]=g[3]||14;for(let j=Math.max(0,Math.floor((Z-S-130+HALF)/HC));j<=Math.min(HN-1,(Z+S+130+HALF)/HC);j++)for(let i=Math.max(0,Math.floor((X-S-130+HALF)/HC));i<=Math.min(HN-1,(X+S+130+HALF)/HC);i++){const e=Math.max(Math.abs(i*HC-HALF-X),Math.abs(j*HC-HALF-Z)),q=j*HN+i;h[q]=lerp(h[q],g[3],1-sstep(S+14,S+130,e))}}
 if(typeof Track=='object')Track.shape(h);
 { // impact trench of the fallen satellite
  const s=SITES.crater;for(let j=-30;j<=30;j++)for(let i=-30;i<=30;i++){const x=s.x+i*HC,z=s.z+j*HC,q=gi(x,z),a=(i*HC*.8+j*HC*.6),b=(-i*HC*.6+j*HC*.8),d=hyp(Math.max(0,Math.abs(a+14)-22),b);
   h[q]+=-3.7*(1-sstep(3,11,d))+1.6*sstep(8,12,d)*(1-sstep(12,19,d))}
 }
 progress(.45);await pause();
 // materials: R mud, G road, B rock, A scorched
 const slope=new Float32Array(n2);
 for(let j=0;j<HN;j++){for(let i=0;i<HN;i++){const q=j*HN+i,l=h[q-(i>0)],r=h[q+(i<HN-1)],u=h[q-(j>0?HN:0)],d=h[q+(j<HN-1?HN:0)],nx=(l-r)/(2*HC),nz=(u-d)/(2*HC),L=1/Math.sqrt(nx*nx+nz*nz+1);
   W.nm[q*4]=nx*L*127+128;W.nm[q*4+1]=nz*L*127+128;slope[q]=L;
   const x=i*HC-HALF,z=j*HC-HALF,nz1=fbm(x/60+3,z/60+8,3),wet=sstep(.50,.62,nz1)*sstep(.90,.985,L),road=1-sstep(2.6,5.2,rd[q]);
   let mud=Math.max(wet,(1-sstep(3,9,rd[q]))*(.55+.75*(vn(x/23,z/23)-.2)));let burn=0;
   for(const k in SITES){const s=SITES[k],D=hyp(x-s.x,z-s.z);if(k=='arena'){for(const g of Regions){const e=Math.max(Math.abs(x-g[0]),Math.abs(z-g[1]));if(e<g[2]+30)mud*=sstep(g[2]+4,g[2]+30,e)}if(D<130)mud*=.12+.88*sstep(90,130,D);continue}if(D<s.r*1.5){mud=Math.max(mud,(1-sstep(s.r*.7,s.r*1.5,D))*(k=='crash'||k=='crater'?.95:.55));if(k=='crash'||k=='crater'||k=='village')burn=Math.max(burn,(1-sstep(s.r*.5,s.r*1.4,D))*vn(x/9,z/9)*1.2)}}
   const rock=1-sstep(.72,.86,L+(vn(x/6,z/6)-.5)*.1);mud*=1-rock;
   W.mm[q*4]=clamp(mud,0,1)*255;let rg=0;for(const g of Regions)if(g!==Regions[4]&&Math.max(Math.abs(x-g[0]),Math.abs(z-g[1]))<g[2]+6)rg=1;W.mm[q*4+1]=rg?255:road*255*(.6+.4*vn(x/4,z/4));W.mm[q*4+2]=rock*255;W.mm[q*4+3]=clamp(burn,0,1)*255}
  if(j%128==0){progress(.45+.2*j/HN);await pause()}}
 // height above which the sun is visible, marched towards the sun
 const sx=SUN[0]/hyp(SUN[0],SUN[2]),sz=SUN[2]/hyp(SUN[0],SUN[2]),tn=SUN[1]/hyp(SUN[0],SUN[2]);
 const steps=[];for(let t=4;t<620;t*=1.17)steps.push(t);
 for(let j=0;j<HN;j++){for(let i=0;i<HN;i++){let m=-99;for(const t of steps){const a=i+sx*t/HC,b=j+sz*t/HC;if(a<0||b<0||a>=HN||b>=HN)break;const v=h[(b|0)*HN+(a|0)]-t*tn;if(v>m)m=v}{const g=Regions[3],e=Math.max(Math.abs(i*HC-HALF-g[0]),Math.abs(j*HC-HALF-g[1]));W.sh[j*HN+i]=e<g[2]+150?-99:m}}
  if(j%128==0){progress(.65+.15*j/HN);await pause()}}
 uploadWorld();progress(.82);await pause()}

function uploadWorld(){const d=new Float32Array(HN*HN*2);for(let i=0;i<HN*HN;i++){d[i*2]=W.h[i]-(typeof Track=='object'&&Track.low?Track.low[i]*.01:0);d[i*2+1]=W.sh[i]}
 tex(0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG32F,HN,HN,0,gl.RG,gl.FLOAT,d);texPar(gl.NEAREST,gl.NEAREST,gl.CLAMP_TO_EDGE);
 for(const[u,a]of[[1,W.nm],[2,W.mm]]){tex(u);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,HN,HN,0,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);texPar(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE)}}

// ---------- procedural displacement / detail textures: RG normal, B height, A albedo ----------
// layers: 0 mud, 1 grass soil, 2 rock, 3 gravel
async function genDetail(){const N=256,out=new Uint8Array(N*N*4*8);        // layers 4-7: R roughness, G cavity, B wear
 for(let l=0;l<4;l++){const H=new Float32Array(N*N),A=new Float32Array(N*N);
  let cells=null;if(l==3||l==0){const r=rng(l+5),n=l==3?420:46;cells=Array.from({length:n},()=>[r()*N,r()*N,(l==3?5+r()*9:12+r()*20),r()])}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N;let q,a;
   if(l==0){const b=fbm(u*5,v*5,5,5),lump=1-Math.abs(vn(u*9,v*9,9)*2-1);q=b*.65+lump*lump*.35;a=.35+.5*fbm(u*12+4,v*12,3,12)}
   else if(l==1){q=fbm(u*8,v*8,5,8)*.7+vn(u*60,v*60,60)*.3;a=fbm(u*22,v*22,4,22)}
   else if(l==2){const w=fbm(u*4,v*4,3,4)*2.2,r1=1-Math.abs(vn(u*6+w,v*3+w*.4,0)*2-1);q=fbm(u*6,v*6,6,6)*.55+(1-Math.abs(fbm(u*8,v*8,4,8)*2-1))*.45;a=.3+q*.6+r1*.05}
   else{q=fbm(u*10,v*10,4,10)*.35;a=.4+.3*fbm(u*30,v*30,2,30)}
   H[y*N+x]=q;A[y*N+x]=a}
  if(l==3)for(const[cx,cy,r,t]of cells)for(let j=-r|0;j<=r;j++)for(let i=-r|0;i<=r;i++){const d=(i*i+j*j*(1+t))/(r*r);if(d<1){const k=((cy+j+N|0)%N)*N+(cx+i+N|0)%N,h=.3+Math.sqrt(1-d)*.7*(.6+t*.4);if(h>H[k]){H[k]=h;A[k]=.35+t*.6}}}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x,o=(l*N*N+k)*4,s=[5,4,7,5][l],dx=(H[y*N+(x+N-1)%N]-H[y*N+(x+1)%N])*s,dy=(H[((y+N-1)%N)*N+x]-H[((y+1)%N)*N+x])*s,L=1/Math.sqrt(dx*dx+dy*dy+1);
   out[o]=dx*L*127+128;out[o+1]=dy*L*127+128;out[o+2]=clamp(H[k],0,1)*255;out[o+3]=clamp(A[k],0,1)*255;const O=o+4*N*N*4,nb=(H[y*N+(x+3)%N]+H[y*N+(x+N-3)%N]+H[((y+3)%N)*N+x]+H[((y+N-3)%N)*N+x])/4,cv=clamp(.8+(H[k]-nb)*4,0,1);out[O]=clamp([.62,.88,.80,.84][l]+(A[k]-.5)*.34-(H[k]-.5)*[.55,.1,.25,.2][l],.05,1)*255;out[O+1]=cv*255;out[O+2]=clamp(vn(x/N*7,y/N*7,7)*.6+vn(x/N*29,y/N*29,29)*.4,0,1)*255;out[O+3]=255}
  await new Promise(r=>setTimeout(r))}
 tex(4,gl.TEXTURE_2D_ARRAY);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,N,N,8,0,gl.RGBA,gl.UNSIGNED_BYTE,out);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);texPar(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.REPEAT,gl.TEXTURE_2D_ARRAY);
 // conifer branch, drawn once on a canvas
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(3);g.lineCap='round';
 const twig=(x,y,a,l,w)=>{const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;g.strokeStyle='rgb(70,52,38)';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  for(let t=.05;t<1;t+=3/l)for(const s of[-1,1]){const b=a+s*(.75+r()*.35),q=9+r()*9,k=90+r()*110;g.strokeStyle=`rgb(${k*.62|0},${k|0},${k*.52|0})`;g.lineWidth=1.7;g.beginPath();g.moveTo(x+(X-x)*t,y+(Y-y)*t);g.lineTo(x+(X-x)*t+Math.cos(b)*q,y+(Y-y)*t+Math.sin(b)*q);g.stroke()}};
 twig(4,128,0,235,5);for(let i=0;i<9;i++)for(const s of[-1,1]){const t=.08+i*.1;twig(4+235*t,128,s*(.72+r()*.15),(1-t)*118+14,2.5)}
 tex(6);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);texPar(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE)}

// ---------- mud deformation: persistent sparse chunks, streamed into a wrapping texture ----------
// byte R: signed height, 6cm per texel. byte G: wetness / churn
const DC=8,DT=128,DS=8,DW=DC*DS,DR=DT/DC, dEnc=v=>clamp(Math.round((v+.9)/1.2*255),0,255), DZERO=dEnc(0), dDec=b=>b/255*1.2-.9;
const Def={chunks:new Map(),owner:new Array(DS*DS).fill(null),dirty:new Set(),blank:null,
 init(){this.blank=new Uint8Array(DT*DT*2);for(let i=0;i<DT*DT;i++)this.blank[i*2]=DZERO;const t=new Uint8Array(1024*1024*2);for(let i=0;i<t.length;i+=2)t[i]=DZERO;
  tex(3);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,1024,1024,0,gl.RG,gl.UNSIGNED_BYTE,t);texPar(gl.LINEAR,gl.LINEAR,gl.REPEAT)},
 at(x,z){const c=this.chunks.get(Math.floor(x/DC)+','+Math.floor(z/DC));if(!c)return 0;const u=((x%DC+DC)%DC)*DR|0,v=((z%DC+DC)%DC)*DR|0;return dDec(c[(v*DT+u)*2])},
 // smooth sample used by the wheels
 soft(x,z){let s=0;for(const[a,b]of[[-.09,0],[.09,0],[0,-.09],[0,.09]])s+=this.at(x+a,z+b);return s/4},
 edit(x0,z0,x1,z1,f){for(let cz=Math.floor(z0/DC);cz<=Math.floor(z1/DC);cz++)for(let cx=Math.floor(x0/DC);cx<=Math.floor(x1/DC);cx++){const key=cx+','+cz;let c=this.chunks.get(key);
   if(!c){if(this.chunks.size>1400){const k=this.chunks.keys().next().value;this.chunks.delete(k);this.dirty.add(k)}c=this.blank.slice();this.chunks.set(key,c)}
   const u0=Math.max(0,Math.floor((x0-cx*DC)*DR)),u1=Math.min(DT-1,Math.ceil((x1-cx*DC)*DR)),v0=Math.max(0,Math.floor((z0-cz*DC)*DR)),v1=Math.min(DT-1,Math.ceil((z1-cz*DC)*DR));
   for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){const k=(v*DT+u)*2,h=dDec(c[k]),r=f(cx*DC+(u+.5)/DR,cz*DC+(v+.5)/DR,h);if(r!==undefined&&r!==h){c[k]=dEnc(r);c[k+1]=Math.min(255,c[k+1]+26)}}
   this.dirty.add(key)}},
 // tyre print: groove in the middle, displaced mud piled on both sides, lug pattern along the track
 wheel(x,z,dx,dz,dist,depth,k){const hw=.17,hl=.2,R=.45;this.edit(x-R,z-R,x+R,z+R,(px,pz,h)=>{const a=(px-x)*dx+(pz-z)*dz,b=(px-x)*-dz+(pz-z)*dx,ab=Math.abs(b);if(Math.abs(a)>hl)return;
   if(ab<hw){const lug=Math.sin((dist+a)*32+(b>0?1.6:0))>.1?.022:0,t=-depth*(1-.25*(ab/hw)**4)+lug*Math.min(1,depth*12);return h>t?lerp(h,t,k):h}
   if(ab<hw*2.1){const t=depth*.42*Math.sin((ab-hw)/(hw*1.1)*Math.PI);return h<t&&h>-.12?lerp(h,t,k*.6):h}})},
 foot(x,z,dx,dz,depth){this.edit(x-.25,z-.25,x+.25,z+.25,(px,pz,h)=>{const a=((px-x)*dx+(pz-z)*dz)/.17,b=((px-x)*-dz+(pz-z)*dx)/.075,d=a*a+b*b;return d<1?Math.min(h,-depth*(a>-.45&&a<-.2?.6:1)):d<2?Math.max(h,Math.min(h+.01,depth*.25)):h})},
 crater(x,z,r,d){this.edit(x-r*1.7,z-r*1.7,x+r*1.7,z+r*1.7,(px,pz,h)=>{const q=hyp(px-x,pz-z)/r*(1+.25*(vn(px*2,pz*2)-.5));if(q<1)return Math.max(-.88,h-d*(1-q*q)*(.85+.3*vn(px*5,pz*5)));if(q<1.65)return Math.min(.28,h+d*.3*Math.sin((q-1)/.65*Math.PI)*vn(px*4,pz*4)*1.4);})},
 stream(x,z){const cx=Math.floor(x/DC),cz=Math.floor(z/DC),h=DS/2;let up=0;gl.activeTexture(gl.TEXTURE3);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  for(let j=cz-h;j<cz+h;j++)for(let i=cx-h;i<cx+h;i++){const sx=((i%DS)+DS)%DS,sz=((j%DS)+DS)%DS,s=sz*DS+sx,key=i+','+j;
   if(this.owner[s]!==key||this.dirty.has(key)){this.owner[s]=key;this.dirty.delete(key);gl.texSubImage2D(gl.TEXTURE_2D,0,sx*DT,sz*DT,DT,DT,gl.RG,gl.UNSIGNED_BYTE,this.chunks.get(key)||this.blank);up++}}
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);if(this.dirty.size>200)this.dirty.clear();return up}
};
const ground=(x,z)=>hAt(x,z)+Def.soft(x,z);

// ---------- colliders ----------
const Col={g:new Map(),cs:8,
 put(o,r){for(let j=Math.floor((o.z-r)/this.cs);j<=Math.floor((o.z+r)/this.cs);j++)for(let i=Math.floor((o.x-r)/this.cs);i<=Math.floor((o.x+r)/this.cs);i++){const k=i*4096+j;let a=this.g.get(k);if(!a)this.g.set(k,a=[]);a.push(o)}return o},
 circle(x,z,r,y0,y1,tree){return this.put({x,z,r,y0,y1,tree},r)},
 box(x,z,yaw,hx,hz,y0,y1){return this.put({x,z,hx,hz,c:Math.cos(yaw),s:Math.sin(yaw),y0,y1},hyp(hx,hz))},
 near(x,z,r){const S=new Set();for(let j=Math.floor((z-r)/this.cs);j<=Math.floor((z+r)/this.cs);j++)for(let i=Math.floor((x-r)/this.cs);i<=Math.floor((x+r)/this.cs);i++){const a=this.g.get(i*4096+j);if(a)for(const o of a)if(!o.off)S.add(o)}return S},
 // push a circle out of everything it touches; returns the summed normal
 push(p,r,y0,y1){let n=null;for(const o of this.near(p[0],p[2],r)){if(o.y1<y0||o.y0>y1)continue;const dx=p[0]-o.x,dz=p[2]-o.z;let nx,nz,d;
   if(o.r){const l=hyp(dx,dz)||1e-3;d=o.r+r-l;nx=dx/l;nz=dz/l}
   else{const lx=o.c*dx-o.s*dz,lz=o.s*dx+o.c*dz,qx=clamp(lx,-o.hx,o.hx),qz=clamp(lz,-o.hz,o.hz);let ex=lx-qx,ez=lz-qz,l=hyp(ex,ez);
    if(l<1e-5){const px=o.hx-Math.abs(lx),pz=o.hz-Math.abs(lz);if(px<pz){ex=Math.sign(lx)||1;ez=0;d=px+r}else{ex=0;ez=Math.sign(lz)||1;d=pz+r}}else{ex/=l;ez/=l;d=r-l}
    nx=o.c*ex+o.s*ez;nz=-o.s*ex+o.c*ez}
   if(d>0){p[0]+=nx*d;p[2]+=nz*d;n=n||[0,0,0];n[0]+=nx;n[2]+=nz;n.d=Math.max(n.d||0,d)}}return n},
 // ray against terrain and colliders. returns {t,p,n,o}
 ray(o,d,max,solid=true){let best=max,hit=null;const hd=hyp(d[0],d[2]);
  let t=0,pt=0;while(t<best){const x=o[0]+d[0]*t,y=o[1]+d[1]*t,z=o[2]+d[2]*t,g=y-hAt(x,z);if(g<0){let a=pt,b=t;for(let i=0;i<7;i++){const m=(a+b)/2;if(o[1]+d[1]*m<hAt(o[0]+d[0]*m,o[2]+d[2]*m))b=m;else a=m}best=b;hit={t:b,n:nAt(o[0]+d[0]*b,o[2]+d[2]*b),ground:true};break}pt=t;t+=clamp(g*.6,.4,8)}
  if(solid){const S=new Set(),st=this.cs*.5;for(let s=0;;s+=st){const q=Math.min(s*(hd>.02?1/Math.max(hd,.05):1),best);const a=this.g.get(Math.floor((o[0]+d[0]*q)/this.cs)*4096+Math.floor((o[2]+d[2]*q)/this.cs));if(a)for(const c of a)if(!c.off)S.add(c);if(q>=best||s>max+st)break}
   for(const c of S){const dx=o[0]-c.x,dz=o[2]-c.z;let t0,n;
    if(c.r){const A=d[0]*d[0]+d[2]*d[2],B=dx*d[0]+dz*d[2],C=dx*dx+dz*dz-c.r*c.r,D=B*B-A*C;if(D<0||A<1e-8)continue;t0=(-B-Math.sqrt(D))/A;if(t0<0||t0>=best)continue;const y=o[1]+d[1]*t0;if(y<c.y0||y>c.y1)continue;n=norm([dx+d[0]*t0,0,dz+d[2]*t0])}
    else{const lo=[c.c*dx-c.s*dz,o[1],c.s*dx+c.c*dz],ld=[c.c*d[0]-c.s*d[2],d[1],c.s*d[0]+c.c*d[2]],mn=[-c.hx,c.y0,-c.hz],mx=[c.hx,c.y1,c.hz];let a=0,b=best,ax=-1,ok=true;
     for(let k=0;k<3;k++){if(Math.abs(ld[k])<1e-7){if(lo[k]<mn[k]||lo[k]>mx[k]){ok=false;break}continue}let u=(mn[k]-lo[k])/ld[k],v=(mx[k]-lo[k])/ld[k];if(u>v)[u,v]=[v,u];if(u>a){a=u;ax=k}if(v<b)b=v;if(a>b){ok=false;break}}
     if(!ok||ax<0)continue;t0=a;const l=[0,0,0];l[ax]=-Math.sign(ld[ax]);n=[c.c*l[0]+c.s*l[2],l[1],-c.s*l[0]+c.c*l[2]]}
    if(t0<best){best=t0;hit={t:t0,n,o:c}}}}
  if(hit)hit.p=mad(o,d,hit.t);return hit},
 // walkable surface: terrain or the top of a low box
 floor(x,z,y,r=.2){let g=ground(x,z);for(const o of this.near(x,z,r)){if(o.r||o.y1>y+.5||o.y1<=g)continue;const dx=x-o.x,dz=z-o.z;if(Math.abs(o.c*dx-o.s*dz)<o.hx+r&&Math.abs(o.s*dx+o.c*dz)<o.hz+r)g=o.y1}return g}
};
const los=(a,b)=>{const d=sub(b,a),l=len(d);return !Col.ray(a,mulS(d,1/l),l-.3)};
