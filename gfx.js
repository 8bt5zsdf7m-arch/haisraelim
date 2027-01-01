// gfx.js – physical sky, environment map, screen-space and planar reflections, cloth, motion matching, avalanches
'use strict';
// ---------- Perez / Preetham analytic daylight sky, coefficients from sun height and turbidity ----------
const Sky={T:4.2,u:new Float32Array(15),z:[0,0,0],
 set(T){this.T=T;const th=Math.acos(SUN[1]),c=[[.1787*T-1.4630,-.0193*T-.2592,-.0167*T-.2608],[-.3554*T+.4275,-.0665*T+.0008,-.0950*T+.0092],[-.0227*T+5.3251,-.0004*T+.2125,-.0079*T+.2102],[.1206*T-2.5771,-.0641*T-.8989,-.0441*T-1.6537],[-.0670*T+.3703,-.0033*T+.0452,-.0109*T+.0529]];c.flat().forEach((v,i)=>this.u[i]=v);
  const t2=th*th,t3=t2*th,Y=(4.0453*T-4.9710)*Math.tan((4/9-T/120)*(Math.PI-2*th))-.2155*T+2.4192,x=T*T*(.00166*t3-.00375*t2+.00209*th)+T*(-.02903*t3+.06377*t2-.03202*th+.00394)+(.11693*t3-.21196*t2+.06052*th+.25886),y=T*T*(.00275*t3-.00610*t2+.00317*th)+T*(-.04214*t3+.08970*t2-.04153*th+.00516)+(.15346*t3-.26756*t2+.06670*th+.26688);
  const F=[0,1,2].map(i=>(1+c[0][i]*Math.exp(c[1][i]))*(1+c[2][i]*Math.exp(c[3][i]*th)+c[4][i]*Math.cos(th)**2));this.z=[Y/F[0],x/F[1],y/F[2]]}};
Sky.set(4.2);
const SSR_FS=`in vec2 uv;out vec4 o;uniform sampler2D uT0,uT3;uniform mat4 uIV;uniform vec2 uTan,uNF;uniform vec3 uCam;uniform float uTime,uWet;
float L(vec2 u){float z=texture(uT3,u).r;return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}vec3 V(vec2 u){float l=L(u);return vec3((u*2.-1.)*uTan*l,-l);}
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){float rf=1.-texture(uT0,uv).a;if(rf<.04){o=vec4(0);return;}vec3 P=V(uv);if(-P.z<.12||-P.z>140.){o=vec4(0);return;}
 vec2 px=1.5/vec2(textureSize(uT0,0));vec3 a=V(uv+vec2(px.x,0)),b=V(uv-vec2(px.x,0)),c=V(uv+vec2(0,px.y)),d=V(uv-vec2(0,px.y));vec3 dx=abs(a.z-P.z)<abs(b.z-P.z)?a-P:P-b,dy=abs(c.z-P.z)<abs(d.z-P.z)?c-P:P-d,N=normalize(cross(dx,dy)),U=normalize(transpose(mat3(uIV))*vec3(0,1,0));
 vec3 W=(uIV*vec4(P,1.)).xyz;if(dot(N,U)>.75){vec2 r=vec2(sin(W.x*9.+uTime*2.3)+sin(W.z*13.-uTime*3.1),cos(W.z*8.+uTime*2.)+sin(W.x*15.+uTime*2.7))*(.004+.010*uWet);N=normalize(mix(N,U,.9)+transpose(mat3(uIV))*vec3(r.x,0.,r.y));}
 vec3 v=normalize(P),R=reflect(v,N);float F=.04+.96*pow(1.-max(dot(-v,N),0.),4.);if(R.z>.35){o=vec4(0);return;}
 float t=.12+.06*h1(gl_FragCoord.xy),pt=0.;for(int i=0;i<30;i++){vec3 q=P+N*.02+R*t;if(q.z>-.1)break;vec2 u=q.xy/-q.z/uTan*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float l=L(u),df=-q.z-l;
  if(df>0.&&df<.25+t*.22&&l>.12){float lo=pt,hi=t;for(int k=0;k<5;k++){float m=(lo+hi)*.5;q=P+N*.02+R*m;u=q.xy/-q.z/uTan*.5+.5;if(-q.z>L(u))hi=m;else lo=m;}vec2 e=smoothstep(vec2(0),vec2(.12),u)*smoothstep(vec2(0),vec2(.12),1.-u);o=vec4(min(texture(uT0,u).rgb,vec3(14.)),e.x*e.y*rf*clamp(F*1.35+.12,0.,1.));return;}
  pt=t;t*=1.21;t+=.05;}o=vec4(0);}`;
const ENV_FS=`in vec2 uv;out vec4 o;void main(){vec2 f=uv*2.-1.;vec3 n=vec3(f.x,1.-abs(f.x)-abs(f.y),f.y);if(n.y<0.)n.xz=(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);n=normalize(n);vec3 s=full(normalize(vec3(n.x,max(n.y,.012),n.z)));
 vec3 g=vec3(.17,.135,.09)*(uSunC*max(uSun.y,0.)*.9+vec3(.30,.33,.34)*uEnv.x);o=vec4(min(mix(g,s,smoothstep(-.05,.03,n.y)),vec3(9.)),1);}`;
const WAT_VS=`in vec3 aP;uniform mat4 uVP;out vec3 vW;void main(){vW=aP;gl_Position=uVP*vec4(aP,1.);}`;
const WAT_FS=`in vec3 vW;out vec4 o;uniform sampler2D uT0;uniform vec2 uRes;void main(){vec3 v=normalize(vW-uCam);vec2 p=vW.xz;vec2 r=(texture(uDet,vec3(p*.35+uTime*.021,1.)).rg-.5)*.09+(texture(uDet,vec3(p*.9-uTime*.034,0.)).rg-.5)*.05;
 vec3 n=normalize(vec3(r.x,1.,r.y));float F=.03+.97*pow(1.-max(dot(-v,n),0.),5.);vec3 R=texture(uT0,gl_FragCoord.xy/uRes+r*.55).rgb,d=vec3(.03,.075,.07)*(uSunC*.35+amb(n));float s=shadowAt(vW+vec3(0,.1,0));vec3 h=normalize(uSun-v);
 o=vec4(mix(d,R,clamp(F*1.1+.08,0.,1.))+uSunC*s*pow(max(dot(n,h),0.),700.)*6.,1);}`;
const Pool={x:SITES.arena.x+2,z:SITES.arena.z-28.5,w:15,d:6.5,y:0};

// ---------- cloth: verlet grid pinned to the pole ----------
const Cloth={w:13,h:8,p:null,o:null,ms:[],
 mesh(c){const g=new Geo(),{w,h}=this;g.dyn=true;for(let j=0;j<h;j++)for(let i=0;i<w;i++)g.vert([i*.14,-j*.14,0],[0,0,1],vary(c,(j==3||j==4)?1.9:1),10);for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;g.i.push(a,a+1,a+w,a+1,a+w+1,a+w)}const m=g.build();this.ms.push(m);return m},
 init(){const n=this.w*this.h;this.p=new Float32Array(n*3);for(let k=0;k<n;k++){this.p[k*3]=.05+(k%this.w)*.14;this.p[k*3+1]=1.05-(k/this.w|0)*.14}this.o=this.p.slice()},
 step(dt){if(!this.p)this.init();const{w,h,p,o}=this,n=w*h,s=Math.min(dt,.03),t=G.t,wx=3.6+2.2*vn(t*.6,3)+R.env[1]*5;
  for(let k=0;k<n;k++){if(k%w==0)continue;const i=k*3,gx=wx*(.7+.6*vn(p[i]*1.4-t*1.9,p[i+1]*1.2+t*.4)),gz=(vn(p[i]*1.7-t*2.3,p[i+1]*1.3+9)-.5)*20,a=[gx,-6.2,gz];for(let c=0;c<3;c++){const v=(p[i+c]-o[i+c])*.982;o[i+c]=p[i+c];p[i+c]+=v+a[c]*s*s}}
  const con=(a,b,L)=>{const i=a*3,j=b*3,x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2],l=Math.sqrt(x*x+y*y+z*z)||1e-4,f=(l-L)/l,A=a%w?(b%w?.5:1):0,B=b%w?(a%w?.5:1):0;p[i]+=x*f*A;p[i+1]+=y*f*A;p[i+2]+=z*f*A;p[j]-=x*f*B;p[j+1]-=y*f*B;p[j+2]-=z*f*B};
  for(let q=0;q<5;q++)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=j*w+i;if(i<w-1)con(a,a+1,.14);if(j<h-1)con(a,a+w,.14);if(i<w-1&&j<h-1){con(a,a+w+1,.198);con(a+1,a+w,.198)}}
  for(const m of this.ms){const f=m.raw;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i,a=(j*w+Math.min(i+1,w-1))*3,b=(j*w+Math.max(i-1,0))*3,c=(Math.min(j+1,h-1)*w+i)*3,d=(Math.max(j-1,0)*w+i)*3,u=[p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2]],v=[p[c]-p[d],p[c+1]-p[d+1],p[c+2]-p[d+2]],q=norm(cross(v,u)),e=k*10;f[e]=p[k*3];f[e+1]=p[k*3+1];f[e+2]=p[k*3+2];f[e+3]=q[0];f[e+4]=q[1];f[e+5]=q[2]}gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,f)}}};

// ---------- motion matching over a generated pose database ----------
// pose: thigh pitch, thigh roll, knee (left, right), hip drop, lean pitch, lean roll, torso twist
const MM={N:24,db:[],ft:[],clips:[],
 build(){for(const v of[0,1.3,2.6,4.2,5.8])for(let d=0;d<(v?8:1);d++){const a=d*TAU/8,cd=Math.cos(a),sd=Math.sin(a),Am=v?Math.min(.74,.17+v*.112):0,f=v?v/(3.3*Math.sin(Am)):.25,c=this.clips.length;this.clips.push({v,f,s:this.db.length});
   for(let k=0;k<this.N;k++){const ph=k/this.N*TAU,leg=o=>{const s=Math.sin(ph+o),q=Math.cos(ph+o);return[Am*s*cd,Am*.72*s*sd,-(Math.max(0,q)*Am*1.75+.07+Am*.12)]},L=leg(0),Q=leg(Math.PI),br=v?0:Math.sin(ph)*.006;
    this.db.push({c,p:[...L,...Q,Math.abs(Math.sin(ph))*Am*.075+br,-v*.028*cd,v*.02*sd,Math.sin(ph)*Am*.22*cd]})}}
  const wt=[1.1,1.1,.9,.9,.9,.9,.055,.055,.055,.055];this.wt=wt;this.db.forEach((e,i)=>{const C=this.clips[e.c],n=this.db[C.s+(i-C.s+1)%this.N],a=(e.c?(e.c-1)%8:0)*TAU/8,r=C.f*this.N;e.i=i;this.ft.push([C.v*Math.cos(a),C.v*Math.sin(a),e.p[0],e.p[1],e.p[3],e.p[4],(n.p[0]-e.p[0])*r,(n.p[1]-e.p[1])*r,(n.p[3]-e.p[3])*r,(n.p[4]-e.p[4])*r])})},
 pose(e){const b=e.mm||(e.mm={i:0,fr:Math.random()*24,c:0,t:0,off:new Float32Array(10),pp:[...e.p],vx:0,vz:0,gt:G.t,out:new Float32Array(10)});const dt=Math.min(.1,G.t-b.gt);if(dt<=0)return b.out;b.gt=G.t;
  const wx=(e.p[0]-b.pp[0])/dt,wz=(e.p[2]-b.pp[2])/dt;b.pp=[...e.p];const s=Math.sin(e.yaw),c=Math.cos(e.yaw);let f=-s*wx-c*wz,r=c*wx-s*wz;const l=hyp(f,r);if(l>8){f*=8/l;r*=8/l}const k=1-Math.exp(-dt*9);b.vx=lerp(b.vx,f,k);b.vz=lerp(b.vz,r,k);
  let C=this.clips[b.c];b.fr=(b.fr+dt*C.f*this.N*(C.v?clamp(hyp(b.vx,b.vz)/C.v,.6,1.5):1))%this.N;const smp=(cl,fr)=>{const S=this.clips[cl].s,a=this.db[S+(fr|0)%this.N].p,d=this.db[S+((fr|0)+1)%this.N].p,t=fr%1;return a.map((v,i)=>v+(d[i]-v)*t)};let p=smp(b.c,b.fr);
  b.t-=dt;if(b.t<0){b.t=.09+Math.random()*.03;const q=this.ft[C.s+(b.fr|0)%this.N].slice();q[0]=b.vx;q[1]=b.vz;let m=1e9,bi=0;for(let i=0;i<this.ft.length;i++){const F=this.ft[i];let u=this.db[i].c==b.c?-.12:0;for(let j=0;j<10&&u<m;j++){const x=(F[j]-q[j])*this.wt[j];u+=x*x}if(u<m){m=u;bi=i}}
   const n=this.db[bi];if(n.c!=b.c){const old=b.out.slice();b.c=n.c;b.fr=bi-this.clips[n.c].s;p=smp(b.c,b.fr);for(let i=0;i<10;i++)b.off[i]=old[i]-p[i]}}
  const g=Math.exp(-dt*9);for(let i=0;i<10;i++){b.off[i]*=g;b.out[i]=p[i]+b.off[i]}return b.out}};
MM.build();

// ---------- avalanches: loose soil slumps to its angle of repose, boulders roll off steep slopes ----------
const Slide={q:[],l:[],
 slump(x,z,r){if(this.q.length<5)this.q.push({x,z,r,n:9})},
 blast(p,r){const n=nAt(p[0],p[2],4);if(p[1]-hAt(p[0],p[2])<2)this.slump(p[0],p[2],Math.min(2.4,r*.28));if(n[1]>.9||this.l.length>60)return;const k=Math.round(clamp((.92-n[1])*70,4,18));for(let i=0;i<k;i++){const x=p[0]-n[0]*(2+Math.random()*9)+(Math.random()-.5)*12,z=p[2]-n[2]*(2+Math.random()*9)+(Math.random()-.5)*12,s=.18+Math.random()**2*.8;this.l.push({p:[x,hAt(x,z)+s,z],v:[n[0]*3+(Math.random()-.5)*2,1+Math.random()*2.5,n[2]*3+(Math.random()-.5)*2],s,a:Math.random()*6,ax:norm([Math.random()-.5,.2,Math.random()-.5]),t:0,m:Math.random()*3|0})}A.noise(160,3.6,.6*A.vol(p),'lowpass',50)},
 step(dt){const q=this.q[0];if(q){const c=.0625,N=Math.ceil(q.r*2/c),x0=q.x-q.r,z0=q.z-q.r,D=new Float32Array(N*N),H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=x0+(i+.5)*c,z=z0+(j+.5)*c,d=Def.at(x,z);D[j*N+i]=d;H[j*N+i]=hAt(x,z)+d}const mx=.052;for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;for(const e of[k+1,k+N]){const d=H[k]-H[e],m=Math.abs(d)-mx;if(m>0){const f=Math.sign(d)*m*.24;D[k]-=f;D[e]+=f}}}Def.edit(x0+c,z0+c,x0+N*c-c,z0+N*c-c,(px,pz,h)=>{const i=Math.floor((px-x0)/c),j=Math.floor((pz-z0)/c);return i>0&&j>0&&i<N-1&&j<N-1?clamp(D[j*N+i],-.88,.29):undefined});if(--q.n<=0)this.q.shift()}
  for(let i=this.l.length-1;i>=0;i--){const b=this.l[i];b.t+=dt;b.v[1]-=11*dt;b.p=mad(b.p,b.v,dt);const g=hAt(b.p[0],b.p[2])+b.s*.6;let sp=len(b.v);if(b.p[1]<g){const n=nAt(b.p[0],b.p[2],1.5),vn=dot(b.v,n);b.p[1]=g;if(vn<0)b.v=mad(b.v,n,-vn*1.32);const k=Math.exp(-dt*(n[1]>.93?2.2:.25));b.v=[b.v[0]*k,b.v[1],b.v[2]*k];if(sp>4&&Math.random()<dt*12)puff(b.p,[0,.8,0],{L:2.2,s0:.4,s1:2.6,c:[.34,.29,.22],a:.3})}
   b.a+=sp/b.s*dt*.7;if(sp>2)b.ax=norm(cross([0,1,0],b.v));const c=Col.push(b.p,b.s*.6,b.p[1]-.1,b.p[1]+.4);if(c){const n=norm([c[0],0,c[2]]),vn=dot(b.v,n);if(vn<0)b.v=mad(b.v,n,-vn*1.4)}
   if(sp>4){if(len(sub(add(P.p,[0,.8,0]),b.p))<b.s+.6&&!P.car){P.hurt(sp*b.s*7,true);b.v=mulS(b.v,.4)}for(const e of G.ents)if(!e.dead&&e instanceof Soldier&&len(sub(add(e.p,[0,.8,0]),b.p))<b.s+.6){G.credit=true;e.hit(sp*b.s*22,b.p,norm(b.v),true)}}
   if(b.t>26){this.l.splice(i,1);continue}const x=b.ax,s=Math.sin(b.a/2);R.draws.push({m:R.inst['rock'+b.m].mesh,b:[M.mul(M.quat(b.p,[x[0]*s,x[1]*s,x[2]*s,Math.cos(b.a/2)]),M.s(b.s*clamp((26-b.t)*.5,0,1)))],r:b.s*1.6})}}};
