// core.js – math, WebGL2 helpers, procedural mesh builder, noise
'use strict';
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const TAU=Math.PI*2, hyp=Math.hypot;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mulS=(a,s)=>[a[0]*s,a[1]*s,a[2]*s], mad=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], len=a=>hyp(a[0],a[1],a[2]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
function rng(s){s|=0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// column-major 4x4
const M={
 id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 t:(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]),
 s:(x,y=x,z=x)=>new Float32Array([x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]),
 rx(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])},
 ry(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])},
 rz(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])},
 all(...m){return m.reduce((a,b)=>M.mul(a,b))},
 pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
 dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
 persp(fy,as,n,f){const t=1/Math.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])},
 ortho(w,h,n,f){return new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])},
 // inverse of a rigid (rotation+translation) matrix
 rinv(m){const o=new Float32Array(16);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*4+j]=m[j*4+i];
  for(let j=0;j<3;j++)o[12+j]=-(m[j*4]*m[12]+m[j*4+1]*m[13]+m[j*4+2]*m[14]);o[15]=1;return o},
 look(p,d){const z=mulS(norm(d),-1);let x=cross([0,1,0],z);x=len(x)<1e-4?[1,0,0]:norm(x);const y=cross(z,x);
  return new Float32Array([...x,0,...y,0,...z,0,...p,1])},
 quat(p,q){const[x,y,z,w]=q;return new Float32Array([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,...p,1])}
};
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];

// value noise, periodic when a period is given
const PERM=new Float32Array(65536);{const r=rng(9127);for(let i=0;i<65536;i++)PERM[i]=r()}
function vn(x,y,per){let xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,x1=xi+1,y1=yi+1;
 if(per){xi=((xi%per)+per)%per;yi=((yi%per)+per)%per;x1=((x1%per)+per)%per;y1=((y1%per)+per)%per}
 fx=fx*fx*fx*(fx*(fx*6-15)+10);fy=fy*fy*fy*(fy*(fy*6-15)+10);
 const a=PERM[(yi&255)<<8|xi&255],b=PERM[(yi&255)<<8|x1&255],c=PERM[(y1&255)<<8|xi&255],d=PERM[(y1&255)<<8|x1&255];
 return a+(b-a)*fx+(c-a+(a-b-c+d)*fx)*fy}
function fbm(x,y,o,per){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn(x+i*17,y+i*31,per);n+=a;a*=.5;x*=2;y*=2;if(per)per*=2}return s/n}

// ---------- WebGL ----------
const cv=document.getElementById('gl');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});
const HDR=gl&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
function shader(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(s)+'\n'+src.split('\n').map((l,i)=>i+1+' '+l).filter((l,i)=>gl.getShaderInfoLog(s).includes('0:'+(i+1)+':')).join('\n'));return s}
const ATTR=['aP','aN','aC','aB','aU','aI','aJ'];
const HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;precision highp sampler2DArray;precision highp sampler2D;\n';
const UNIT={uHT:0,uNM:1,uMM:2,uDef:3,uDet:4,uShadow:5,uLeaf:6,uEnvT:7,uShR:12,uAtlas:14,uT0:8,uT1:9,uT2:10,uT3:11,uTown:13,uPT:16,uTx:17,uTn:18,uLf:19};
function program(vs,fs,def=''){const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,HEAD+def+vs));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,HEAD+def+fs));
 ATTR.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));
 const u={};gl.useProgram(p);for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k);if(k in UNIT)gl.uniform1i(u[k],UNIT[k])}
 return{p,u}}
function tex(unit,target=gl.TEXTURE_2D){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,t);return t}
function texPar(min,mag,wrap,target=gl.TEXTURE_2D){gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,mag);gl.texParameteri(target,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(target,gl.TEXTURE_WRAP_T,wrap)}
function target(w,h,hdr,depth){const o={w,h,f:gl.createFramebuffer(),t:gl.createTexture()};gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,o.t);
 if(hdr&&HDR)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 texPar(gl.LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0);
 if(depth){o.d=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.d);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);texPar(gl.NEAREST,gl.NEAREST,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,o.d,0)}return o}
function freeTarget(o){if(!o)return;gl.deleteFramebuffer(o.f);gl.deleteTexture(o.t);if(o.d)gl.deleteTexture(o.d)}

// ---------- procedural mesh builder ----------
class Geo{
 constructor(){this.v=[];this.i=[];this.m=M.id();this.st=[];this.b=0}
 push(...m){this.st.push(this.m);this.m=M.all(this.m,...m);return this}
 pop(){this.m=this.st.pop();return this}
 vert(p,n,c,mat,u=0,w=0){p=M.pt(this.m,p);n=norm(M.dir(this.m,n));this.v.push([p,n,c,mat,this.b,u,w]);return this.v.length-1}
 poly(ps,c,mat=0,out=null){let n=norm(cross(sub(ps[1],ps[0]),sub(ps[2],ps[0])));if(out&&dot(n,out)<0){ps=ps.slice().reverse();n=mulS(n,-1)}
  const k=ps.map(p=>this.vert(p,n,c,mat));for(let j=2;j<k.length;j++)this.i.push(k[0],k[j-1],k[j])}
 box(x,y,z,w,h,d,c,o={}){w/=2;h/=2;d/=2;this.push(M.t(x,y,z));if(o.ry)this.push(M.ry(o.ry));if(o.rx)this.push(M.rx(o.rx));if(o.rz)this.push(M.rz(o.rz));
  const e=[w,h,d],q=Math.min(o.ch??0,w*.9,h*.9,d*.9),mt=o.mat||0;
  const V=(a,s)=>s.map((k,i)=>k*(e[i]-(i==a?0:q)));
  for(let a=0;a<3;a++)for(const s of[-1,1]){const b=(a+1)%3,g=(a+2)%3,ps=[[-1,-1],[1,-1],[1,1],[-1,1]].map(k=>{const t=[0,0,0];t[a]=s;t[b]=k[0];t[g]=k[1];return V(a,t)}),out=[0,0,0];out[a]=s;this.poly(ps,c,mt,out)}
  if(q>0){for(let g=0;g<3;g++){const a=(g+1)%3,b=(g+2)%3;for(const sa of[-1,1])for(const sb of[-1,1]){const S=k=>{const t=[0,0,0];t[a]=sa;t[b]=sb;t[g]=k;return t},out=[0,0,0];out[a]=sa;out[b]=sb;
    this.poly([V(a,S(-1)),V(b,S(-1)),V(b,S(1)),V(a,S(1))],c,mt,out)}}
   for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){const s=[x,y,z];this.poly([V(0,s),V(1,s),V(2,s)],c,mt,s)}}
  if(o.ry)this.pop();if(o.rx)this.pop();if(o.rz)this.pop();this.pop();return this}
 // cylinder/cone between two points
 cyl(a,b,r0,r1,seg,c,o={}){const ax=norm(sub(b,a)),u=norm(cross(ax,Math.abs(ax[1])>.9?[1,0,0]:[0,1,0])),w=cross(ax,u),k=[],mt=o.mat||0;
  for(let i=0;i<=seg;i++){const t=i/seg*TAU,n=add(mulS(u,Math.cos(t)),mulS(w,Math.sin(t)));k.push(this.vert(mad(a,n,r0),n,c,mt),this.vert(mad(b,n,r1),n,c,mt))}
  for(let i=0;i<seg;i++){const j=i*2;this.i.push(k[j],k[j+2],k[j+1],k[j+1],k[j+2],k[j+3])}
  if(!o.open){const ring=(p,r)=>Array.from({length:seg},(_,i)=>{const t=i/seg*TAU;return add(p,add(mulS(u,Math.cos(t)*r),mulS(w,Math.sin(t)*r)))});
   if(r0>.001)this.poly(ring(a,r0),c,mt,mulS(ax,-1));if(r1>.001)this.poly(ring(b,r1),c,mt,ax)}return this}
 // sphere with a displacement function
 ball(x,y,z,rx,ry,rz,seg,c,o={}){const f=o.f||(()=>1),R=[],mt=o.mat||0,rows=seg>>1,P=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=seg;i++){const t=i/seg*TAU,p=j/rows*Math.PI,n=[Math.sin(p)*Math.cos(t),Math.cos(p),Math.sin(p)*Math.sin(t)],k=f(n);P.push([x+n[0]*rx*k,y+n[1]*ry*k,z+n[2]*rz*k,n])}
  const at=(j,i)=>P[j*(seg+1)+i];
  for(let j=0;j<=rows;j++)for(let i=0;i<=seg;i++){let n=at(j,i)[3];if(o.f&&j>0&&j<rows){const a=at(j,(i+1)%seg),b=at(j,(i+seg-1)%seg),e=at(j+1,i),g=at(j-1,i);const nn=cross(sub(a,b),sub(e,g));n=norm(dot(nn,n)<0?mulS(nn,-1):nn)}R.push(this.vert(at(j,i),n,c,mt))}
  for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;this.i.push(R[a],R[a+1],R[b],R[a+1],R[b+1],R[b])}return this}
 torus(x,y,z,R,r,sg,s2,c,mat=0){this.push(M.t(x,y,z));const K=[];for(let i=0;i<=sg;i++)for(let j=0;j<=s2;j++){const a=i/sg*TAU,b=j/s2*TAU,n=[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)];K.push(this.vert([Math.cos(a)*R+n[0]*r,Math.sin(a)*R+n[1]*r,n[2]*r],n,c,mat))}
  for(let i=0;i<sg;i++)for(let j=0;j<s2;j++){const a=i*(s2+1)+j,b=a+s2+1;this.i.push(K[a],K[b],K[a+1],K[a+1],K[b],K[b+1])}this.pop();return this}
 low(c){const g=new Geo(),K=new Map(),R=[];this.v.forEach((v,i)=>{const p=v[0],k=[Math.round(p[0]/c),Math.round(p[1]/c),Math.round(p[2]/c),v[3],v[4]|0].join();let j=K.get(k);if(j===undefined){j=g.v.length;K.set(k,j);g.v.push([[...p],[...v[1]],v[2],v[3],v[4],v[5],v[6],1])}else{const q=g.v[j];for(let a=0;a<3;a++){q[0][a]+=p[a];q[1][a]+=v[1][a]}q[7]++}R[i]=j});for(const q of g.v){q[0]=q[0].map(x=>x/q[7]);const l=hyp(...q[1])||1;q[1]=q[1].map(x=>x/l);if(l<.01)q[1]=[0,1,0]}const S=new Set();for(let i=0;i<this.i.length;i+=3){const a=R[this.i[i]],b=R[this.i[i+1]],d=R[this.i[i+2]];if(a==b||b==d||a==d)continue;const k=[a,b,d].sort((x,y)=>x-y).join();if(S.has(k))continue;S.add(k);g.i.push(a,b,d)}return g.build(1)}
 build(raw){const LX=!raw&&Geo.X?this.low(Geo.X):null;const n=this.v.length,b=new ArrayBuffer(n*40),f=new Float32Array(b),u=new Uint8Array(b);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  this.v.forEach((v,i)=>{const o=i*10;for(let k=0;k<3;k++){f[o+k]=v[0][k];f[o+3+k]=v[1][k];u[i*40+24+k]=clamp(v[2][k],0,1)*255;lo[k]=Math.min(lo[k],v[0][k]);hi[k]=Math.max(hi[k],v[0][k])}u[i*40+27]=v[3];f[o+7]=v[4];f[o+8]=v[5];f[o+9]=v[6]});
  const mesh={n:this.i.length,lo,hi,vao:gl.createVertexArray(),vb:gl.createBuffer(),ib:gl.createBuffer()};
  gl.bindVertexArray(mesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);meshAttrs();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(this.i),gl.STATIC_DRAW);gl.bindVertexArray(null);if(this.dyn)mesh.raw=f;this.v=this.i=null;if(LX)mesh.x=LX;return mesh}
}
function meshAttrs(){[[0,3,gl.FLOAT,0],[1,3,gl.FLOAT,12],[2,4,gl.UNSIGNED_BYTE,24],[3,1,gl.FLOAT,28],[4,2,gl.FLOAT,32]].forEach(([l,n,t,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,l==2&&true,40,o)})}
// instanced copy of a mesh: per instance x,y,z,yaw + scale,tint
function instanced(mesh,max){const o={mesh,n:mesh.n,count:0,max,data:new Float32Array(max*6),vao:gl.createVertexArray(),buf:gl.createBuffer()};
 gl.bindVertexArray(o.vao);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vb);meshAttrs();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.ib);
 gl.bindBuffer(gl.ARRAY_BUFFER,o.buf);gl.bufferData(gl.ARRAY_BUFFER,o.data.byteLength,gl.DYNAMIC_DRAW);
 for(const[l,n,f]of[[5,4,0],[6,2,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,24,f);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);return o}
