// render.js – displaced terrain clipmap, shadows, volumetric light, particles, post
'use strict';
const SUNC=[4.1,2.85,1.85];           // live values, blended by the weather system
// ---- shared GLSL ----
const GL_H=`
uniform sampler2D uHT;uniform sampler2D uNM,uMM,uDef;uniform sampler2DArray uDet;
vec2 HT(vec2 p){p=clamp((p+${HALF}.)/${HC}.,0.,${HN}.-1.01);ivec2 i=ivec2(p);vec2 f=p-vec2(i);
 vec2 a=texelFetch(uHT,i,0).rg,b=texelFetch(uHT,i+ivec2(1,0),0).rg,c=texelFetch(uHT,i+ivec2(0,1),0).rg,d=texelFetch(uHT,i+ivec2(1,1),0).rg;return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
vec2 huv(vec2 p){return((p+${HALF}.)/${HC}.+.5)/${HN}.;}
float defFade(vec2 p,vec2 c){vec2 d=abs(p-c);return 1.-smoothstep(23.,27.,max(d.x,d.y));}
float defH(vec2 p){return textureLod(uDef,p/${DW}.,0.).r*1.2-.9;}
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
`;
const GL_L=`
uniform vec3 uCam,uSun,uSunC;uniform mat4 uSM;uniform sampler2DShadow uShadow;uniform vec4 uPL[4];uniform vec3 uPC[4];uniform vec4 uSpot,uSpotD,uEnv;uniform float uTime,uSoft,uLQ;uniform vec3 uPz[5];uniform vec3 uZen;uniform sampler2D uEnvT,uShR;
float MET=0.,SKIN=0.,CAV=1.;
float shadowAt(vec3 w){float t=smoothstep(-1.2,1.6,w.y-HT(w.xz).g+.6);vec3 s=(uSM*vec4(w,1.)).xyz*.5+.5;
 if(s.x>.01&&s.y>.01&&s.x<.99&&s.y<.99&&s.z<1.){s.z-=.0009;
 if(uLQ>0.)return t*texture(uShadow,s);
 if(uSoft>0.){float a=hash(gl_FragCoord.xy+fract(uTime)*37.)*6.283,bl=0.,nb=0.;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));for(int i=0;i<6;i++){float f=(float(i)+.5)/6.;vec2 o=r*vec2(cos(float(i)*2.4),sin(float(i)*2.4))*sqrt(f)*.0042;float z=texture(uShR,s.xy+o).r;if(z<s.z){bl+=z;nb++;}}
  if(nb<.5)return t;float pw=clamp((s.z-bl/nb)*220.*.05/116.*uSoft*8.,.00045,.0034),v=0.;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;v+=texture(uShadow,s+vec3(r*vec2(cos(float(i)*2.4),sin(float(i)*2.4))*sqrt(f)*pw,-pw*.22-.0003));}return t*v/12.;}
 float e=1./float(textureSize(uShadow,0).x),v=0.;v+=texture(uShadow,s+vec3(-e,-e*.4,0));v+=texture(uShadow,s+vec3(e*.4,-e,0));v+=texture(uShadow,s+vec3(e,e*.4,0));v+=texture(uShadow,s+vec3(-e*.4,e,0));t*=v*.25;}return t;}
vec2 octE(vec3 d){d/=abs(d.x)+abs(d.y)+abs(d.z);vec2 p=d.xz;if(d.y<0.)p=(1.-abs(d.zx))*vec2(d.x>=0.?1.:-1.,d.z>=0.?1.:-1.);return p*.5+.5;}
vec3 envm(vec3 d,float r){return textureLod(uEnvT,octE(d),r*6.5).rgb;}
vec3 perez(vec3 d){float ct=max(d.y,.03),cg=clamp(dot(d,uSun),-1.,1.),g=acos(cg);vec3 F=uZen*(1.+uPz[0]*exp(uPz[1]/ct))*(1.+uPz[2]*exp(uPz[3]*g)+uPz[4]*cg*cg);float Y=F.x*.052,X=F.y/F.z*Y,Z=(1.-F.y-F.z)/F.z*Y;return max(vec3(3.2406*X-1.5372*Y-.4986*Z,-.9689*X+1.8758*Y+.0415*Z,.0557*X-.2040*Y+1.0570*Z),vec3(0.));}
vec3 sky(vec3 d){float s=max(dot(d,uSun),0.),h=max(d.y,0.);vec3 c=perez(d);c=c/(1.+c*.55);c=mix(c,vec3(1.05,.62,.30),pow(s,6.)*.38*(1.-h));c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.92,1.,1.08),uEnv.y*.8)*uEnv.x;c=mix(c,c*vec3(.45,.68,1.25),uEnv.z);return c+uSunC*(1.-uEnv.y*.8)*(pow(s,60.)*.18+pow(s,900.)*.7);}
vec3 amb(vec3 n){return mix(envm(n,.92),vec3(dot(envm(n,.92),vec3(.33))),.25)*.76+vec3(.02,.022,.025)*uEnv.x;}
vec3 locals(vec3 w,vec3 n){vec3 c=vec3(0);for(int i=0;i<4;i++){vec3 l=uPL[i].xyz-w;float d2=dot(l,l),r=uPL[i].w;if(r>0.&&d2<r*r){float a=1.-d2/(r*r);c+=uPC[i]*a*a/(1.+d2*.12)*max(dot(n,l)/sqrt(d2)*.8+.2,0.);}}
 if(uSpot.w>0.){vec3 l=w-uSpot.xyz;float d=length(l);float k=smoothstep(.80,.95,dot(l/d,uSpotD.xyz));c+=vec3(1.,.9,.72)*uSpot.w*k*max(dot(n,-l/d)*.8+.2,0.)/(1.+d*d*.012);}return c;}
vec3 light(vec3 al,vec3 n,vec3 w,float ao,float gl,float sp){if(uLQ>0.){float q=max(dot(n,uSun),0.),z=q>0.?shadowAt(w+n*.05):0.;q=mix(q,max((dot(n,uSun)+.45)/1.45,0.),SKIN*.4);vec3 e=normalize(uCam-w);vec3 c=al*(1.-MET*.5)*(uSunC*q*z+amb(n)*ao*CAV+locals(w,n));if(gl>.4)c+=envm(reflect(-e,n),1.-gl)*(.03+sp*.2+MET*.3)*ao;return c+uSunC*z*q*pow(max(dot(n,normalize(e+uSun)),0.),8.+gl*60.)*sp*gl;}vec3 v=normalize(uCam-w),h=normalize(v+uSun);float nl=max(dot(n,uSun),0.),s=nl>0.?shadowAt(w+n*.05):0.;
 // GGX specular, image based reflections, thin skin scattering
 float r=clamp(1.-gl*1.2,.06,1.),a=r*r,a2=a*a,nv=max(dot(n,v),.02),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);ao*=CAV;vec3 F0=mix(vec3(.02+sp*.12),al*1.7,MET);
 float q=nh*nh*(a2-1.)+1.,D=a2/(q*q),V=.5/max(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2),.001);vec3 F=F0+(1.-F0)*pow(1.-vh,5.);
 vec3 df=al*(1.-MET*.75);float wrap=max((dot(n,uSun)+.45)/1.45,0.);if(SKIN>0.&&s==0.)s=shadowAt(w+n*.06);vec3 sun=mix(vec3(nl),vec3(wrap,mix(nl,wrap,.45),mix(nl,wrap,.25)),SKIN);
 vec3 c=df*(uSunC*sun*s+amb(n)*ao+locals(w,n));if(SKIN>0.)c+=al*vec3(1.,.22,.10)*uSunC*s*pow(max(dot(-v,uSun),0.),3.)*(1.-nv)*.9;
 c+=uSunC*s*nl*min(D*V,6.)*F;vec4 k=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(k.x*k.x,exp2(-9.28*nv))*k.x+k.y;vec2 ab=vec2(-1.04,1.04)*a4+k.zw;vec3 R=reflect(-v,n);float hz=clamp(1.+R.y*2.5,.25,1.);
 return c+envm(R,r)*(F0*ab.x+ab.y)*ao*hz;}
`;
const OBJ_VS=`
in vec3 aP;in vec3 aN;in vec4 aC;in float aB;in vec2 aU;in vec4 aI;in vec2 aJ;
uniform mat4 uVP;uniform mat4 uB[18];uniform float uTime;uniform vec3 uCam;
out vec3 vW,vN,vL,vLN;out vec4 vC;out vec2 vU;
void main(){int m=int(aC.a*255.+.5);
#ifdef INST
 float c=cos(aI.w),s=sin(aI.w);vec3 p=aP*aJ.x;p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+aI.xyz;vN=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);
 float sw=aP.y*aP.y*.0011*(m==3?1.+aU.x*1.6:1.);p.xz+=sw*vec2(sin(uTime*1.1+aI.x*.7+aP.y*.2),cos(uTime*.8+aI.z))*step(1.5,aP.y);vC=vec4(aC.rgb*aJ.y,1.);
#else
 int ix=int(floor(aB)),bi=ix&31,b2=ix>>5;float bw=aB-float(ix);mat4 b=uB[bi];if(bw>.004)b=b*(1.-bw)+uB[b2]*bw;vec3 p=(b*vec4(aP,1.)).xyz;vN=mat3(b)*aN;vC=vec4(aC.rgb,1.);
#endif
 vL=aP;vLN=aN;vU=aU;vC.a=float(m);vW=p;gl_Position=uVP*vec4(p,1.);}`;
const OBJ_FS=`
in vec3 vW,vN,vL,vLN;in vec4 vC;in vec2 vU;out vec4 o;uniform sampler2D uLeaf,uAtlas;uniform vec3 uPal[8];uniform float uMud,uHurt,uClip,uFy;
void main(){if(vW.y<uClip)discard;int m=int(vC.a+.5);vec3 al=vC.rgb,n=normalize(vN);
 if(m==3){vec4 t=texture(uLeaf,vU);float md=max(length(dFdx(vU)),length(dFdy(vU)))*256.;if(t.a*(1.+max(0.,log2(max(md,1.)))*.45)<.33)discard;t.rgb/=max(t.a,.25);vec3 v=normalize(uCam-vW);al=min(t.rgb,vec3(.8))*al*vec3(.115,.115,.085);float s=shadowAt(vW);float th=pow(max(dot(-v,uSun),0.),3.);
  o=vec4(al*(uSunC*s*(max(dot(n,uSun)*.5+.35,0.)+th*1.1)+amb(n)*(.45+.55*vU.x)+locals(vW,n)),1);return;}
 if(m==2){o=vec4(vC.rgb*vC.rgb*7.,1);return;}
 if(m==8){vec3 v=normalize(uCam-vW);float s=shadowAt(vW),th=pow(max(dot(-v,uSun),0.),3.);al*=.27;o=vec4(al*(uSunC*s*(max(dot(n,uSun)*.6+.3,0.)+th*1.2)+amb(n)*.95+locals(vW,n)),1);return;}
 if(m==12){vec3 b=uPal[0]*vC.rgb;vec4 dd=texture(uDet,vec3(vL.xz*.5+vL.y*.6,2.));float ru=smoothstep(.45,.62,dd.b+uPal[1].x-.5);vec3 c=light(mix(b*(.8+.25*dd.a),vec3(.13,.055,.03)*(.4+dd.a),ru),n,vW,1.,mix(.5,.12,ru),mix(.4,.05,ru));vec3 v0=normalize(uCam-vW);float F=.04+.96*pow(1.-max(dot(n,v0),0.),5.);c+=envm(reflect(-v0,n),.06)*F*.8*(1.-ru);o=vec4(c,1);return;}
 if(m==13){vec3 v0=normalize(uCam-vW);float F=.05+.95*pow(1.-max(dot(n,v0),0.),4.);o=vec4(vec3(.01,.013,.015)*(amb(n)+.2)+envm(reflect(-v0,n),.05)*F*.9,1);return;}
 if(m>=20){vec3 an=abs(vLN),v0=normalize(uCam-vW);vec2 q=an.x>.6?vL.zy:an.y>.7?vL.xz:vL.xy;vec3 pc=m==26?uPal[0]:uPal[m-20];float gloss=.1,sp=.05;vec4 a=texture(uDet,vec3(q*2.1,0.)),b=texture(uDet,vec3(q*9.,1.));al=pc*vC.rgb*.62;
  if(m==20||m==26){SKIN=1.;if(m==26){vec4 t=texture(uAtlas,vU);if(vC.b<.98&&vU.y>.5)t.g=0.;al*=mix(vec3(1),vec3(1.12,.70,.66),t.r*.75);al=mix(al,uPal[1]*.55,t.g*.92);al*=1.-.42*t.b;}al*=.90+.18*b.a;n=normalize(n+vec3(b.r-.5,b.g-.5,0.)*.12);gloss=.42;sp=.22;}
  else if(m==21){al*=.6+.7*b.a;gloss=.5;sp=.2;}
  else if(m==24){al*=.75+.4*b.a;n=normalize(n+vec3(b.r-.5,b.g-.5,0.)*.25);gloss=.42;sp=.15;}
  else{ // camouflage, weave and folds
   if(uPal[7].x>0.){float k1=texture(uDet,vec3(q*vec2(.62,.95)+.17,1.)).b,k2=texture(uDet,vec3(q.yx*vec2(.9,.7)+.61,1.)).b;al=mix(al,al*uPal[7].x*vec3(.55,.52,.45),smoothstep(.50,.54,k1));al=mix(al,al*vec3(1.5,1.38,1.2),smoothstep(.56,.60,k2)*uPal[7].x);}
   al*=.74+.44*b.a;al*=mix(.84,1.,smoothstep(.2,.6,a.b));n=normalize(n+vec3(a.r-.5,(a.g-.5)*.5,a.g-.5)*.85+vec3(b.r-.5,b.g-.5,0.)*.25);float rm2=pow(1.-max(dot(n,v0),0.),3.);al+=al*rm2*.35;}
  if(uEnv.y>0.){al*=1.-.35*uEnv.y;gloss=mix(gloss,.6,uEnv.y*.6);sp=max(sp,.15*uEnv.y);}
  o=vec4(light(al,n,vW,1.,gloss,sp)+vec3(1.4,.15,.08)*uHurt*al,1);return;}
 if(m==14||m==16){bool w16=m==16;float uu=vU.x;vec2 U=vU;if(w16){float kd=floor(vU.y/100.);if(kd>2.5){vec2 q=vec2(uu,vL.y-uFy),pn=fract(q/vec2(1.6,1.1));bool gz=q.y<4.4&&q.y>.3&&fract(q.x/3.2)>.035||abs(q.y-8.2)<.75;vec3 c=al*.5*mix(.7,1.,step(.02,pn.x)*step(.03,pn.y));if(gz)c=vec3(.03,.035,.04);vec3 r=reflect(normalize(vW-uCam),n);o=vec4(light(c,n,vW,1.,gz?.6:.1,.06)+(gz?envm(r,.05)*.25+vec3(1.,.75,.45)*uEnv.z*.4*step(q.y,4.4):vec3(0)),1);return;}U=vec2(step(.5,kd)*step(kd,1.5),vU.y-kd*100.);} // procedural facades: plaster with windows, or a glass curtain wall
  vec3 v0=normalize(uCam-vW),an=abs(vLN);if(an.y>.6){al*=.35+.4*texture(uDet,vec3(vL.xz*.2,3.)).a;o=vec4(light(al,n,vW,1.,.15,.03),1);return;}
  bool sd=an.x>.6;vec2 q=vec2(w16?uu:sd?vL.z:vL.x,vL.y-uFy);float cl=step(1.5,U.x),st=U.x-2.*cl;vec2 cs=st>.5?vec2(1.55,3.3):vec2(3.1,3.1),c=q/cs,id=floor(c),f=fract(c);vec3 T=w16?normalize(cross(vec3(0,1,0),n)):sd?vec3(0,0,1):vec3(1,0,0);
  float gm=step(0.,q.y-(st>.5?.3:3.2));q+=0.;vec4 e=texture(uDet,vec3(q*.31,3.)),d=texture(uDet,vec3(q*.12,2.));vec3 wall=al*(.62+.42*e.a)*mix(1.,.72,smoothstep(.45,.8,d.b))*mix(.82,1.,smoothstep(0.,2.5,q.y));
  float so=smoothstep(.55,.8,texture(uDet,vec3(q*.045+U.y,1.)).b+.25*texture(uDet,vec3(q*.4,2.)).b);wall=mix(wall,vec3(.115,.072,.055)*(.45+e.a*.8),smoothstep(.74,.80,d.b+.18*e.b)*(1.-cl));wall*=1.-.72*so*(1.-cl);vec2 lo=st>.5?vec2(.035,.10):vec2(.24,.30),hi=st>.5?vec2(.965,.985):vec2(.76,.80);float dd=max(max(lo.x-f.x,f.x-hi.x)*cs.x,max(lo.y-f.y,f.y-hi.y)*cs.y);float px=fwidth(q.x)+fwidth(q.y);float win=(1.-smoothstep(-px,px,dd))*gm,fr=(1.-smoothstep(.07,.07+px,abs(dd)))*gm;
  vec3 col=light(mix(wall,vec3(.45),fr*(1.-win)*.6),normalize(n+T*(e.r-.5)*.25),vW,mix(1.,.6,smoothstep(.35,.0,dd)*(1.-win)*step(0.,q.y)),.18,.05);
  if(win>0.){float hs=hash(id+U.y*17.);vec3 R=reflect(-v0,normalize(n+T*(hs-.5)*.03));float F=.08+.92*pow(1.-max(dot(n,v0),0.),4.);vec2 off=vec2(dot(-v0,T),-v0.y)/max(dot(v0,n),.2)*.5;vec2 r=f+off/cs*1.;float sh=step(hash(id+7.)*.9,1.-f.y)*.0+smoothstep(.2,.8,r.y);
   float blind=st>.5?0.:step(.55,hash(id*1.7+U.y));vec3 inr=mix(vec3(.035,.035,.04),vec3(.30,.29,.26)*(.8+.2*step(.5,fract(f.y*22.))),blind*step(1.-hash(id+3.)*.7,f.y));vec3 g=inr*(amb(n)*.8+uSunC*.05)+envm(R,.05)*F*(st>.5?1.25:.8)*mix(vec3(1),vec3(.75,.88,1.),st);
   float lit=step(mix(1.1,mix(.86,.52,cl),uEnv.z),hs);g+=lit*uEnv.z*mix(vec3(1.,.72,.40),vec3(.85,.92,1.),step(.8,hash(id+5.)))*(.35+.65*sh)*(.6+.7*hash(id+9.))*.9;float bk=step(.42,hash(id*3.1+U.y))*(1.-cl);g=mix(g,vec3(.006,.006,.007)*(1.+lit*uEnv.z*0.)+light(vec3(.03),n,vW,.25,.05,.0)*.2,bk);col=mix(col,g,win*(1.-fr*.8));}
  o=vec4(col,1.-win*.05);return;}
 al*=.5;vec3 an=abs(vLN);vec2 q=an.y>.6?vL.xz:an.x>.6?vL.zy:vL.xy;float gloss=.25,sp=.12;
 vec4 d=texture(uDet,vec3(q*(m==4?.33:m==1?.9:1.4),m==5?0.:2.)),rm=texture(uDet,vec3(q*(m==4?.33:m==1?.9:1.4),m==5?4.:6.));float g=d.a;CAV=mix(1.,rm.g,.7);if(m==9)SKIN=1.;
 if(m==4){vec4 e=texture(uDet,vec3(q*1.7,3.));al*=.55+.75*g;al*=.8+.35*e.a;al=mix(al,al*vec3(.5,.47,.42),smoothstep(.35,.7,texture(uDet,vec3(q*.07,2.)).b));n=normalize(n+vec3(d.r-.5,0.,d.g-.5)*.8*(1.-an.y*.3));sp=.05;}
 else if(m==6){vec2 b=q*vec2(4.,12.5);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b),e=min(f,1.-f)*vec2(1.,.55);float k=smoothstep(.02,.055,min(e.x,e.y)),h=hash(floor(b));al*=mix(.62,1.25,h)*(.65+.6*g);float pl=smoothstep(.62,.72,texture(uDet,vec3(q*.09,2.)).b+.12*d.b);al=mix(vec3(.34,.32,.29)*(.6+.6*g),al,k);al=mix(al,vec3(.50,.46,.38)*(.55+.7*g),pl);n=normalize(n+vec3(d.r-.5,0.,d.g-.5)*.4*k);sp=.05;}
 else if(m==7){float x=an.y>.6?vL.x:q.x,c=sin(x*26.);vec3 tg=an.y>.6||an.x<.6?vec3(1,0,0):vec3(0,0,1);n=normalize(n+tg*cos(x*26.)*.55);float r=smoothstep(.60,.78,texture(uDet,vec3(q*vec2(.21,.07),2.)).b+.10*d.b);al=mix(al*(.75+.4*g),vec3(.21,.095,.05)*(.5+g),r);al*=.86+.14*c;gloss=.45-.25*r;sp=.22*(1.-r)+.04;}
 else if(m==1){float w=smoothstep(.62,.8,d.b);al=mix(al,vec3(.24,.18,.13),w*.35);al*=.75+.5*g;n=normalize(n+vec3(d.r-.5,d.g-.5,0.)*.12);gloss=.62-.42*rm.r-.12*w+.12;sp=.3;MET=.55*(1.-w);}
 else{al*=.6+.8*g;n=normalize(n+vec3(d.r-.5,0.,d.g-.5)*.35);}
 if(uMud>0.){float k=smoothstep(.15,.6,uMud*(1.35-vL.y*.95)+(d.b-.5)*.9);al=mix(al,vec3(.115,.082,.052)*(.6+.8*g),k);gloss=mix(gloss,.35,k);sp=mix(sp,.12,k);}
 if(m==9){al=vC.rgb*.40*(.85+.3*g);gloss=.42;sp=.25;}
 if(m==10){vec3 v=normalize(uCam-vW);if(dot(n,v)<0.)n=-n;float s=shadowAt(vW),t=max(dot(-v,uSun),0.);al=vC.rgb*(.75+.25*sin(vL.x*420.)*sin(vL.y*420.));o=vec4(al*(uSunC*s*(max(dot(n,uSun),0.)*.7+.35*t)+amb(n)+locals(vW,n)),1);return;}
 gloss*=mix(1.,1.35-.7*rm.r,.6);float wt=uEnv.y*(m==8?0.:1.),up=max(vN.y,0.);if(wt>0.){al*=1.-.38*wt;gloss=mix(gloss,.80,wt*(.45+.4*up));sp=max(sp,.22*wt);if(up>.7){vec2 rp=vW.xz*2.6;vec2 rg=floor(rp),rf2=fract(rp)-.5;float ph=fract(uTime*1.3+hash(rg)),rr=length(rf2-(vec2(hash(rg+1.),hash(rg+2.))-.5)*.4);n.xz+=normalize(rf2+.001)*sin((rr-ph*.45)*70.)*smoothstep(.07,.0,abs(rr-ph*.45))*(1.-ph)*.35*wt;n=normalize(n);}}
 float ao=.6+.4*clamp(n.y*.5+.8,0.,1.);
 o=vec4(light(al,n,vW,ao,gloss,sp)+vec3(1.6,.25,.1)*uHurt*al,1.-clamp(max(MET*.22,wt*up*.75),0.,1.));}`;
const TER_VS=`
in vec3 aP;uniform mat4 uVP;uniform vec4 uLv;uniform vec2 uC,uDC;uniform float uN;out vec3 vW;out float vD;
void main(){float s=uLv.z;vec2 g=aP.xz,p=uLv.xy+g*s;float m=max(abs(p.x-uC.x),abs(p.y-uC.y))/s,a=clamp((m-uN*.36)/(uN*.5-3.-uN*.36),0.,1.);p-=(fract(g*.5)*2.)*s*a;
 float h=HT(p).r,near=1.-smoothstep(12.,34.,distance(p,uC));
 if(near>0.){vec4 mm=textureLod(uMM,huv(p),0.);float df=defFade(p,uDC),dh=defH(p)*df,l=max(0.,log2(s*(1.+a)/.0156)-1.);
  // procedural displacement maps, blended by ground material
  float mud=mm.r*(1.-mm.b),D=((textureLod(uDet,vec3(p*.25,0.),l).b-.5)*.10+(textureLod(uDet,vec3(p.yx*.093+.3,0.),max(l-1.4,0.)).b-.5)*.16)*mud+(textureLod(uDet,vec3(p*.21,2.),l).b-.5)*.42*mm.b+(textureLod(uDet,vec3(p*.4,3.),l).b-.35)*.012*mm.g+(textureLod(uDet,vec3(p*.25,1.),l).b-.5)*.09*(1.-mud)*(1.-mm.b);
  D*=1.-smoothstep(.02,.09,abs(dh))*.8;h+=(D+dh)*near;}
 vD=near;vW=vec3(p.x,h,p.y);gl_Position=uVP*vec4(vW,1.);}`;
const TER_FS=`
in vec3 vW;in float vD;out vec4 o;uniform vec2 uDC;
uniform vec4 uAr,uRg[4];uniform sampler2D uTown;void main(){vec2 p=vW.xz;float sand=1.-smoothstep(uAr.z,uAr.z+38.,distance(p,uAr.xy));vec4 nm=texture(uNM,huv(p)),mm=texture(uMM,huv(p));vec3 n;n.xz=(nm.rg*255.-128.)/127.;n.y=sqrt(max(1.-dot(n.xz,n.xz),.05));
 float dist=distance(vW,uCam),far=smoothstep(30.,160.,dist),rock=mm.b,road=mm.g*(1.-rock),mud=clamp(mm.r*(1.-rock),0.,1.);
 float mac=texture(uDet,vec3(p*.013,1.)).a,mac2=texture(uDet,vec3(p*.041,2.)).b;
 vec4 dm=mix(texture(uDet,vec3(p*.25,0.)),texture(uDet,vec3(p.yx*.093+.3,0.)).grba,.5),dg=mix(texture(uDet,vec3(p*.25,1.)),texture(uDet,vec3(p*.05,1.)),far*.6),dr=texture(uDet,vec3((n.y<.75?vec2(p.x+p.y,vW.y*1.3):p)*.21,2.)),dv=texture(uDet,vec3(p*.4,3.));
 mud=smoothstep(.32,.68,mud+(dm.b-.5)*.45+(mac-.5)*.5);
 float df=defFade(p,uDC),dh=0.,wet=0.;vec2 dn=vec2(0);
 if(df>0.){vec2 uv=p/${DW}.;float e=1./1024.;vec2 c=texture(uDef,uv).rg;dh=(c.r*1.2-.9)*df;wet=c.g*df;dn=vec2(texture(uDef,uv-vec2(e,0)).r-texture(uDef,uv+vec2(e,0)).r,texture(uDef,uv-vec2(0,e)).r-texture(uDef,uv+vec2(0,e)).r)*1.2/(2.*${DW}./1024.)*df;}
 float churn=smoothstep(.015,.07,abs(dh));mud=max(mud,churn*.95);
 vec3 grass=mix(vec3(.068,.070,.030),vec3(.135,.106,.056),smoothstep(.35,.62,mac+(mac2-.5)*.5))*(.45+1.*dg.a);
 grass=mix(grass,vec3(.255,.205,.135)*(.55+.5*dm.a+.35*dg.a)*(.8+.4*mac),sand*smoothstep(.62,.40,mac2*.6+mac*.45-.12+(1.-sand)*.3));vec3 mc=mix(vec3(.086,.064,.046),vec3(.042,.032,.024),smoothstep(.62,.3,dm.b))*(.7+.6*dm.a);mc*=1.-wet*.35;
 vec3 rc=vec3(.105,.103,.10)*(.3+1.1*dr.a)*(.75+.5*mac2);vec3 gc=vec3(.25,.22,.18)*(.35+.95*dv.a);
 vec3 al=mix(grass,mc,mud);al=mix(al,gc,road*(1.-mud*.75)*(1.-churn));al=mix(al,rc,smoothstep(.3,.7,rock+(dr.b-.5)*.5));al=mix(al,vec3(.028,.025,.023)*(.6+dg.a),clamp(mm.a*1.1-.1+(dg.b-.5)*.5,0.,.85)*(1.-churn));
 float asp=0.;for(int k=0;k<4;k++){vec2 l=p-uRg[k].xy;float e=max(abs(l.x),abs(l.y));if(e<uRg[k].z+14.){float inn=1.-smoothstep(uRg[k].z-3.,uRg[k].z+9.,e+(mac2-.5)*12.);vec4 g2=texture(uDet,vec3(p*.9,3.));vec3 as=vec3(.050,.050,.051)*(.6+.65*g2.a)*(.65+.7*mac2);as*=1.-.45*smoothstep(.026,.0,abs(texture(uDet,vec3(p*.052,2.)).b-.5));
  float mk=0.;if(k==0||k==3){vec2 b=round(l/62.),q=abs(l-b*62.);float t=31.-max(q.x,q.y),a2=q.x>q.y?l.y:l.x,qo=min(q.x,q.y);if(qo<25.){mk=(1.-smoothstep(.07,.10,abs(t)))*step(.45,fract(a2/6.));mk=max(mk,step(21.5,qo)*step(qo,24.4)*step(t,5.5)*step(.5,fract(t/1.1)));}}
  if(k==1){if(abs(l.x+70.)<15.){float t=l.x+70.;mk=(1.-smoothstep(.22,.26,abs(t)))*step(.5,fract(l.y/16.));mk=max(mk,1.-smoothstep(.2,.24,abs(abs(t)-13.6)));}}
  as=mix(as,k==3&&mk>0.?vec3(.55,.50,.38):vec3(.42,.42,.39),mk*(k==3?.85:smoothstep(.25,.55,g2.a+mac*.35)*.8));float weed=k==3?0.:smoothstep(.60,.70,mac+(dg.b-.5)*.35);as=mix(as,grass,weed*.8);if(k==3){vec3 g3=texture(uTown,l/776.+.5).rgb;as=g3*g3*(.75+.5*g2.a);weed=0.;}al=mix(al,as,inn*(1.-churn));mud*=1.-inn;rock*=1.-inn;asp=max(asp,inn*(1.-weed));}}
 vec2 dt=(mix(mix(dg.rg,dm.rg,mud),dr.rg,rock)-.5)*2.;dt*=1.-.90*asp;dt=mix(dt,(dv.rg-.5)*2.,road*(1.-mud));dt*=1.-.85*asp;float hh=mix(mix(dg.b,dm.b,mud),dr.b,rock);
 n=normalize(vec3(n.x+dt.x*.75*(1.-far*.7)+dn.x,n.y,n.z+dt.y*.75*(1.-far*.7)+dn.y));
 // standing water collects in ruts, craters and low mud
 float pud=(1.-asp*(1.-uEnv.y*step(.55,mac2)))*max(smoothstep(-.085,-.13,dh+(dm.b-.5)*.05)*step(.02,wet),smoothstep(.90-uEnv.y*.22,1.05-uEnv.y*.12,mm.r+(mac2-.5)*.9+(mac-.5)*.6)*smoothstep(.47,.40,dm.b)*(1.-churn))*(1.-smoothstep(60.,130.,dist))*(1.-rock);
 vec4 rmT=mix(mix(texture(uDet,vec3(p*.25,5.)),texture(uDet,vec3(p*.25,4.)),mud),texture(uDet,vec3(p*.21,6.)),rock);CAV=mix(1.,rmT.g,.6*(1.-asp));float ao=mix(mix(.5,1.,smoothstep(.15,.6,hh)),1.,asp)*clamp(1.+dh*2.2,.35,1.);
 float gl=mix(.18,.62,mud*(.55+.45*wet))+uEnv.y*.12,sp=mix(.03,.28,mud)+uEnv.y*.10;gl*=1.55-rmT.r*.75;al*=1.-uEnv.y*.3;
 vec3 c=light(al,n,vW,ao,gl,sp);
 if(pud>.01){vec3 v=normalize(vW-uCam);vec3 wn=normalize(vec3((texture(uDet,vec3(p*.6+uTime*.03,1.)).rg-.5)*.10,1.).xzy);if(uEnv.y>0.){vec2 rp=p*3.;vec2 rg=floor(rp),rf2=fract(rp)-.5;float ph=fract(uTime*1.4+hash(rg)),rr=length(rf2);wn.xz+=normalize(rf2+.001)*sin((rr-ph*.5)*60.)*smoothstep(.08,.0,abs(rr-ph*.5))*(1.-ph)*.3*uEnv.y;wn=normalize(wn);}vec3 r=reflect(v,wn);r.y=abs(r.y);float f=.06+.94*pow(1.-max(-dot(v,wn),0.),4.);float s=shadowAt(vW);
  vec3 w=mix(al*.45*amb(wn)*2.,envm(r,.05)*mix(.7,1.,s),f)+uSunC*s*pow(max(dot(r,uSun),0.),420.)*3.;c=mix(c,w,pud);}
 o=vec4(c,1.-clamp(max(pud,uEnv.y*.28*step(.8,n.y)),0.,1.));}`;
// grass: fully procedural in the vertex shader
const GR_VS=`
uniform mat4 uVP;uniform vec2 uC,uDC;uniform float uTime,uR,uSide;uniform vec4 uAr;out vec3 vC,vW;out vec3 vN;
void main(){int id=gl_InstanceID,v=gl_VertexID;float n=uSide,S=uR*2./n;vec2 c=vec2(id%int(n),id/int(n));vec2 b=floor(uC/S)-n*.5;c=b+mod(c-b,n);float h1=hash(c),h2=hash(c+31.7),h3=hash(c*1.7+9.);
 vec2 p=(c+vec2(h1,h2))*S;vec4 mm=textureLod(uMM,huv(p),0.);float d=distance(p,uC),k=(1.-smoothstep(uR*.6,uR*.98,d))*step(mm.r+h3*.35,.62)*step(mm.g,.25)*step(mm.b,.4)*step(mm.a+h2*.5,.75);
 float cl=textureLod(uDet,vec3(p*.03,1.),2.).a;k*=smoothstep(.30,.55,cl+h3*.25);k*=1.-step(.22,h2)*(1.-smoothstep(uAr.z,uAr.z+38.,distance(p,uAr.xy)));
 float dh=defH(p)*defFade(p,uDC),fl=smoothstep(-.01,-.05,dh);
 // tuft of 3 blades, 5 verts each as triangles
 int bl=v/9,t=v%9;const int ix[9]=int[9](0,1,2,1,3,2,2,3,4);int q=ix[t];float y=q<2?0.:q<4?.55:1.,x=q==4?0.:(q%2==0?-1.:1.)*(q<2?1.:.7);
 float a=h1*6.283+float(bl)*2.2,H=(.22+.42*h2)*k*(1.-fl*.75)*(.7+.3*float(bl==1)),wd=.017+.012*h3;vec2 dir=vec2(cos(a),sin(a)),sd=vec2(-dir.y,dir.x);
 float wind=sin(uTime*1.7+p.x*.35+p.y*.22)*.09+sin(uTime*4.1+p.x*1.3)*.025;
 vec2 o2=dir*(.05+y*y*H*(.35+.4*h3)+y*y*fl*.25)+sd*x*wd+vec2(.8,.5)*wind*y*y*H*2.+dir*.03;vec3 w=vec3(p.x+o2.x,0.,p.y+o2.y);w.y=HT(w.xz).r+dh-.03+y*H;
 vN=normalize(vec3(dir.x*.4,1.,dir.y*.4));vC=mix(vec3(.055,.062,.026),vec3(.17,.135,.072),smoothstep(.3,.75,cl*.6+h3*.55))*(.35+.75*y);vW=w;gl_Position=k<.05?vec4(2,2,2,1):uVP*vec4(w,1.);}`;
const GR_FS=`in vec3 vC,vW,vN;out vec4 o;void main(){float s=shadowAt(vW);vec3 v=normalize(vW-uCam);o=vec4(vC*(uSunC*s*(.32+.95*pow(max(dot(v,uSun),0.),4.))+amb(vN)+locals(vW,vN)),1);}`;
const FSQ=`out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,1.,1.);}`;
const SKY_FS=`in vec2 uv;out vec4 o;uniform mat4 uIV;uniform vec2 uTan;uniform float uFlash;
SPLITvec3 full(vec3 d){vec3 c=sky(d);
 if(d.y>.005){vec2 q=d.xz/(d.y+.09);float a=texture(uDet,vec3(q*.031+uTime*.0009,1.)).b*.55+texture(uDet,vec3(q*.085-uTime*.0012,2.)).b*.3+texture(uDet,vec3(q*.21,0.)).b*.15;float k=smoothstep(.40,.66,a)*smoothstep(.0,.16,d.y);
  float s=max(dot(d,uSun),0.);vec3 cl=mix(vec3(.13,.15,.175),vec3(.36,.37,.37),smoothstep(.72,.42,a))+uSunC*(pow(s,8.)*.20*smoothstep(.7,.45,a)+pow(s,40.)*.3);cl=mix(cl,vec3(.10,.115,.13),uEnv.y*.75)*mix(1.,uEnv.x,.97);c=mix(c,cl,min(1.,k*(.85+uEnv.y*.5)));if(uEnv.z>0.){vec2 g=floor(d.xz/(d.y+.35)*210.);c+=vec3(.75,.85,1.)*step(.9972,hash(g))*hash(g+3.)*uEnv.z*(1.-k)*smoothstep(.05,.3,d.y)*.5;}}
 c+=vec3(.9,1.,1.2)*uEnv.w*(.25+.5*d.y);c+=vec3(1.4,.75,.35)*uFlash*exp(-abs(d.y-.03)*14.)*smoothstep(.3,1.,dot(normalize(d.xz),normalize(vec2(.7,-.7))));return c;}SPLIT2`;
// ray-marched volumetric light: sun shafts from the shadow map, terrain shadow, lamps and explosions
const VOL_FS=`in vec2 uv;out vec4 o;uniform sampler2D uT0;uniform mat4 uIV;uniform vec2 uTan,uNF;uniform float uDens,uSteps;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float dens(vec3 p,float gy){float g=p.y-gy;float n=textureLod(uDet,vec3(p.xz*.011+vec2(uTime*.004,p.y*.02),1.),2.).b+textureLod(uDet,vec3(p.xz*.045-uTime*.006+p.y*.05,1.),1.).b*.5;return uDens*(exp(-max(p.y+4.,0.)*.035)*.7+exp(-max(g,0.)*.22)*1.5)*smoothstep(.45,1.05,n)*1.5;}
void main(){float z=texture(uT0,uv).r;float lin=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));vec3 v=vec3((uv*2.-1.)*uTan,-1.);float vl=length(v),t=z>=1.?1800.:lin*vl;vec3 d=normalize(mat3(uIV)*v);
 float mu=dot(d,uSun),ph=.026+.11*pow(max(mu,0.),4.)+.36*pow(max(mu,0.),24.);vec3 A=(vec3(.235,.275,.295)*mix(vec3(1),vec3(.5,.72,1.25),uEnv.z)+uEnv.w*.6)*uEnv.x;
 float T=1.,mt=min(t,72.);vec3 L=vec3(0);float N=uSteps,j=ign(gl_FragCoord.xy),pv=0.;
 for(float i=0.;i<N;i++){float q=(i+j)/N;q=q*q*mt;float ds=q-pv;pv=q;vec3 p=uCam+d*q;vec2 hs=texelFetch(uHT,ivec2(clamp((p.xz+${HALF}.)/${HC}.,0.,${HN}.-1.)),0).rg;float de=dens(p,hs.r);if(de<1e-5)continue;
  float s=smoothstep(-1.,2.,p.y-hs.g);vec3 m=(uSM*vec4(p,1.)).xyz*.5+.5;if(m.x>0.&&m.y>0.&&m.x<1.&&m.y<1.&&m.z<1.)s*=texture(uShadow,m);
  vec3 li=uSunC*s*ph*2.0+A*.5;
  for(int k=0;k<4;k++)if(uPL[k].w>0.){vec3 l=uPL[k].xyz-p;float r=uPL[k].w*1.3,a=max(1.-dot(l,l)/(r*r),0.);li+=uPC[k]*a*a*.055;}
  if(uSpot.w>0.){vec3 l=p-uSpot.xyz;float D=length(l);li+=vec3(1.,.9,.72)*uSpot.w*smoothstep(.88,.97,dot(l/D,uSpotD.xyz))/(1.+D*D*.02)*.16;}
  float e=exp(-de*ds);L+=T*(1.-e)*li;T*=e;}
 if(t>mt){float H=26.,y=uCam.y+d.y*mt+4.,dy=d.y*(t-mt),od=uDens*.62*exp(-max(y,-20.)/H)*(abs(dy)<.01?(t-mt):(1.-exp(-clamp(dy/H,-6.,60.)))/(dy/H)*(t-mt));od=min(od,z>=1.?2.2:9.);float e=exp(-od);
  vec3 li=uSunC*ph*1.15+A*.62;L+=T*(1.-e)*li;T*=e;}
 o=vec4(L,T);}`;
const BRT_FS=`in vec2 uv;out vec4 o;uniform sampler2D uT0;uniform vec2 uPx;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++)c+=min(texture(uT0,uv+uPx*(vec2(i&1,i>>1)*2.-1.)).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.1,2.6,l),1);}`;
const BLR_FS=`in vec2 uv;out vec4 o;uniform sampler2D uT0;uniform vec2 uPx;void main(){vec3 c=texture(uT0,uv).rgb*.2;float w[4]=float[4](.17,.12,.075,.035);for(int i=0;i<4;i++){vec2 d=uPx*(float(i)*2.+1.4);c+=(texture(uT0,uv+d).rgb+texture(uT0,uv-d).rgb)*w[i];}o=vec4(c,1);}`;
const CMP_FS=`in vec2 uv;out vec4 o;uniform sampler2D uT0,uT1,uT2,uT3,uT4;uniform vec2 uVS,uNF,uTan;uniform mat4 uIV,uPV;uniform float uMB,uSR;uniform vec3 uGL,uGH;uniform float uTime,uHit,uExp,uFade,uNV,uRain,uAO,uAsp;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float L(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){vec3 c=texture(uT0,uv).rgb;float z=L(texture(uT3,uv).r);
 if(uSR>0.){vec4 r=texture(uT4,uv);c=mix(c,r.rgb/max(r.a,.001)*step(.002,r.a),clamp(r.a,0.,1.));}
 if(uMB>0.&&z>.13){vec4 w=uIV*vec4((uv*2.-1.)*uTan*z,-z,1.),k=uPV*w;vec2 v=(uv-(k.xy/k.w*.5+.5))*uMB;float l=length(v);if(l>.0008&&k.w>0.){v*=min(1.,.035/l);float n=1.;float j=h1(gl_FragCoord.xy)-.5;for(int i=1;i<8;i++){vec2 u=uv+v*((float(i)+j)/8.-.5);if(L(texture(uT3,u).r)<.13)continue;c+=texture(uT0,u).rgb;n++;}c/=n;}}vec2 q=uv*uVS,b=floor(q)+.5;vec4 s=vec4(0);float w=0.;
 for(int i=0;i<9;i++){vec2 k=b+vec2(i%3-1,i/3-1),d=k-q,u=k/uVS;float a=exp(-dot(d,d)*.75),e=abs(L(texture(uT3,u).r)-z)/z;a/=.004+e*e*4.;s+=texture(uT1,u)*a;w+=a;}s/=w;
 if(uAO>0.&&z<60.&&z>.5){float a0=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*3.14,oc=0.,iz=1./z;vec3 gi=vec3(0);for(int i=0;i<5;i++){float a=a0+float(i)*.628,R=(.16+.17*float(i))*.8;vec2 d=vec2(cos(a),sin(a)*uAsp)*R/z;d=clamp(d,-.12,.12);float q=(1./L(texture(uT3,uv+d).r)+1./L(texture(uT3,uv-d).r))*.5-iz,m=q*z*z;oc+=clamp(m*2.6/R-.06,0.,1.)*smoothstep(1.6*R,.5*R,m);vec2 D=clamp(d*3.2,-.2,.2);gi+=min(texture(uT0,uv+D).rgb+texture(uT0,uv-D).rgb,vec3(3.));}c*=1.-oc*.2*uAO;vec3 cn=c/(dot(c,vec3(.33))+.08);c+=gi*.1*cn*.085*uAO*(.4+oc*.25);}
 c=c*s.a+s.rgb+texture(uT2,uv).rgb*.55;c*=uExp;
 c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.92);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.15));c=mix(c,c*c*(3.-2.*c),.55);c=mix(c*uGL,c*uGH,smoothstep(.1,.8,dot(c,vec3(.33))));
 if(uRain>0.){float rr=0.;for(int i=0;i<3;i++){float k=1.+float(i)*.75;vec2 p=vec2(uv.x/uAsp*k*34.+uv.y*k*2.2,uv.y*k*2.1+uTime*(3.4+float(i)*.5));vec2 g=floor(p);float x=h1(g+float(i)*17.);vec2 f=fract(p);rr+=step(.72,x)*smoothstep(.055,.0,abs(f.x-fract(x*7.3)))*smoothstep(0.,.3,f.y)*smoothstep(.75,.45,f.y)/k;}c+=vec3(.62,.68,.72)*rr*.17*uRain;}
 if(uNV>0.){float l=dot(c,vec3(.3,.6,.2));l=pow(l,.62)*1.35;c=mix(c,vec3(.12,1.,.34)*l+(h1(gl_FragCoord.xy+uTime*60.)-.5)*.09,uNV);}
 vec2 v=uv-.5;float vg=dot(v,v);c*=1.-vg*.75;c=mix(c,vec3(.42,.02,.01)*(.3+c),clamp(uHit*vg*3.4,0.,.85));c+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*71.,vec2(12.9898,78.233)))*43758.5453)-.5)*.028;o=vec4(c*uFade,1);}`;
const FXAA_FS=`in vec2 uv;out vec4 o;uniform sampler2D uT0;uniform vec2 uPx;float l(vec3 c){return dot(c,vec3(.3,.6,.1));}
void main(){vec3 m=texture(uT0,uv).rgb;float a=l(texture(uT0,uv+uPx*vec2(-1,-1)).rgb),b=l(texture(uT0,uv+uPx*vec2(1,-1)).rgb),c=l(texture(uT0,uv+uPx*vec2(-1,1)).rgb),d=l(texture(uT0,uv+uPx).rgb),e=l(m),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));
 if(hi-lo<max(.04,hi*.1)){o=vec4(m,1);return;}vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=1./(min(abs(r.x),abs(r.y))+max((a+b+c+d)*.03,.008));r=clamp(r*k,-7.,7.)*uPx;vec3 A=.5*(texture(uT0,uv-r/6.).rgb+texture(uT0,uv+r/6.).rgb),B=A*.5+.25*(texture(uT0,uv-r*.5).rgb+texture(uT0,uv+r*.5).rgb);float x=l(B);o=vec4(x<lo||x>hi?A:B,1);}`;
const PRT_VS=`layout(location=5) in vec4 aI;layout(location=0) in vec4 aQ;layout(location=1) in vec4 aK;uniform mat4 uVP,uIV;out vec2 vU;out vec4 vK;out vec3 vW;flat out float vS;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float a=aQ.w;vec2 r=vec2(cos(a)*c.x-sin(a)*c.y,sin(a)*c.x+cos(a)*c.y)*aI.w;vec3 w;
 if(aK.a>=3.){vec3 d=aQ.xyz,s=normalize(cross(d,uCam-aI.xyz));w=aI.xyz+d*(c.y*.5+.5)+s*c.x*aI.w;}else w=aI.xyz+uIV[0].xyz*r.x+uIV[1].xyz*r.y;vU=c;vK=aK;vS=aQ.x;vW=w;gl_Position=uVP*vec4(w,1.);}`;
const PRT_FS=`in vec2 vU;in vec4 vK;in vec3 vW;flat in float vS;out vec4 o;void main(){
 if(vK.a>=3.){float a=(1.-abs(vU.x))*(vU.y*.5+.5);o=vec4(vK.rgb*a*(vK.a-3.),0.);return;}
 float r=dot(vU,vU);if(r>1.)discard;if(vK.a>=2.){float a=(1.-r);a*=a;float n=texture(uDet,vec3(vU*.13+vS,2.)).b;a*=mix(1.,smoothstep(.2,.7,n),.7);o=vec4(vK.rgb*a*(vK.a-2.),0.);return;}
 float n=texture(uDet,vec3(vU*.11+vS,1.)).b*.7+texture(uDet,vec3(vU*.3+vS*2.,1.)).b*.3,a=smoothstep(1.,.15,r+(.5-n)*1.5)*vK.a;vec3 v=normalize(vW-uCam);float s=smoothstep(-1.,3.,vW.y-HT(vW.xz).g);
 vec3 c=vK.rgb*(uSunC*s*(.22+.5*pow(max(dot(v,uSun),0.),4.)+.12*vU.y)+amb(vec3(0,.6,0)))+vK.rgb*locals(vW,vec3(0,1,0));o=vec4(c*a,a);}`;

const R={gl3:[.94,1,1.05],gh3:[1.05,1,.93],env:[1,0,0,0],nv:0,rain:0,P:{},q:{scale:1,shadow:1536,steps:18,grass:92,gr:26},w:0,h:0,PL:new Float32Array(16),PC:new Float32Array(12),spot:[0,0,0,0],spotD:[0,0,-1,0],flash:0,hit:0,fade:1,exp:1.2,near:.06,far:2400,fov:1.2,draws:[],inst:{},frame:0,time:0};
R.init=function(){const P=R.P,L=GL_H+GL_L;
 P.obj=program(OBJ_VS,L.replace('uniform float uTime;','uniform float uTime;')+OBJ_FS);P.ins=program(OBJ_VS,L+OBJ_FS,'#define INST\n');
 P.ter=program(GL_H+TER_VS,L+TER_FS);P.grass=program(GL_H+GR_VS,L+GR_FS);{const[a,b]=SKY_FS.split('SPLIT'),fn=b.split('SPLIT2')[0];P.sky=program(FSQ,L+a+fn+'void main(){o=vec4(full(normalize(mat3(uIV)*vec3((uv*2.-1.)*uTan,-1.))),1);}');P.env=program(FSQ,L+'uniform float uFlash;'+fn+ENV_FS)}P.ssr=program(FSQ,SSR_FS);P.wat=program(WAT_VS,L+WAT_FS);R.mkEnv();P.vol=program(FSQ,L+VOL_FS);P.brt=program(FSQ,BRT_FS);P.blr=program(FSQ,BLR_FS);P.cmp=program(FSQ,CMP_FS);P.fx=program(FSQ,FXAA_FS);
 P.prt=program('uniform vec3 uCam;\n'+PRT_VS,L+PRT_FS);
 const SF='in vec4 vC;in vec2 vU;uniform sampler2D uLeaf,uLf;void main(){if(vC.a>16.5&&vC.a<17.5&&texture(uLf,vU).a<.4)discard;if(vC.a>35.5&&vC.a<36.5)discard;if(vC.a>2.5&&vC.a<3.5&&texture(uLeaf,vU).a<.35)discard;}';P.so=program(OBJ_VS,SF);P.si=program(OBJ_VS,SF,'#define INST\n');
 R.evao=gl.createVertexArray();R.mkShadow();
 // clipmap grid: one vertex buffer, index buffers with the four possible holes
 const N=R.N=80,v=new Float32Array((N+1)*(N+1)*3);for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const k=(j*(N+1)+i)*3;v[k]=i-N/2;v[k+2]=j-N/2}
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
 R.grid=[null,[0,0],[1,0],[0,1],[1,1]].map(o=>{const I=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(o){const a=i-N/4-o[0],b=j-N/4-o[1];if(a>=0&&a<N/2&&b>=0&&b<N/2)continue}const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;if((i+j)&1)I.push(a,c,b,b,c,d);else I.push(a,c,d,a,d,b)}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,n:I.length}});
 // particles
 const MAX=R.pmax=1100;R.pd=new Float32Array(MAX*12);R.pvao=gl.createVertexArray();R.pbuf=gl.createBuffer();gl.bindVertexArray(R.pvao);gl.bindBuffer(gl.ARRAY_BUFFER,R.pbuf);gl.bufferData(gl.ARRAY_BUFFER,R.pd.byteLength,gl.DYNAMIC_DRAW);[[5,0],[0,16],[1,32]].forEach(([l,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,48,o);gl.vertexAttribDivisor(l,1)});gl.bindVertexArray(null);
};
R.mkEnv=function(){const N=256;R.et=tex(7);gl.texStorage2D(gl.TEXTURE_2D,9,HDR?gl.RGBA16F:gl.RGBA8,N,N);texPar(gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE);R.ef=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,R.ef);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,R.et,0);
 R.smp=gl.createSampler();gl.samplerParameteri(R.smp,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.samplerParameteri(R.smp,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.samplerParameteri(R.smp,gl.TEXTURE_COMPARE_MODE,gl.NONE);gl.samplerParameteri(R.smp,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.samplerParameteri(R.smp,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindSampler(12,R.smp);
 const q=Pool,y=q.y,v=new Float32Array([q.x-q.w/2,y,q.z-q.d/2,q.x+q.w/2,y,q.z-q.d/2,q.x-q.w/2,y,q.z+q.d/2,q.x+q.w/2,y,q.z+q.d/2]);R.wv=gl.createVertexArray();gl.bindVertexArray(R.wv);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null)};
R.envPass=function(){gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,null);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,R.ef);gl.viewport(0,0,256,256);const u=R.use(R.P.env);R.common(u);gl.uniform1f(u.uFlash,0);R.quad();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,R.et);gl.generateMipmap(gl.TEXTURE_2D);gl.enable(gl.DEPTH_TEST)};
// true mirrored render of the scene for the water plane
R.mirror=function(){const h=Pool.y,mm=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,2*h,0,1]),sv=[R.cam,R.vp,R.view,R.iv];R.cam=[sv[0][0],2*h-sv[0][1],sv[0][2]];R.vp=M.mul(sv[1],mm);R.view=M.mul(sv[2],mm);R.iv=M.mul(mm,sv[3]);R.clip=h-.02;gl.bindFramebuffer(gl.FRAMEBUFFER,R.mir.f);gl.viewport(0,0,R.mir.w,R.mir.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);R.drawObjs(R.P.obj);R.drawInst(R.P.ins);const u=R.use(R.P.sky);R.common(u);gl.uniform1f(u.uFlash,0);R.quad();[R.cam,R.vp,R.view,R.iv]=sv;R.clip=-999};
R.mkShadow=function(){const S=R.q.shadow;if(R.st)gl.deleteTexture(R.st);R.st=tex(5);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,S,S);texPar(gl.LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 R.sf=R.sf||gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,R.sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,R.st,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)};
R.resize=function(){const cw=innerWidth,ch=innerHeight,px=Math.min(devicePixelRatio||1,2),max=Math.min(1,Math.sqrt((R.q.px||1500000)/(cw*ch*px*px))),k=px*max*R.q.scale,w=Math.max(160,Math.round(cw*k)),h=Math.max(120,Math.round(ch*k));if(w==R.w&&h==R.h&&!!R.q.turbo==!!R.tbk)return;R.tbk=!!R.q.turbo;R.w=cv.width=w;R.h=cv.height=h;
 if(R.q.turbo){['ssr','mir','main','ldr','vol','b1','b2'].forEach(n=>{freeTarget(R[n]);R[n]=null});return}R.ssr=(freeTarget(R.ssr),target(w>>1,h>>1,true));R.mir=(freeTarget(R.mir),target(w>>1,h>>1,true,true));['main','ldr','vol','b1','b2'].forEach(n=>freeTarget(R[n]));R.main=target(w,h,true,true);R.ldr=target(w,h);R.vol=target(Math.ceil(w/3),Math.ceil(h/3),true);R.b1=target(w>>2,h>>2,true);R.b2=target(w>>2,h>>2,true)};
R.use=p=>{gl.useProgram(p.p);return p.u};
R.quad=()=>{gl.bindVertexArray(R.evao);gl.drawArrays(gl.TRIANGLES,0,3)};
R.bind=(u,t)=>{gl.activeTexture(gl.TEXTURE8+u);gl.bindTexture(gl.TEXTURE_2D,t)};
R.common=function(u){if(u.uTk)gl.uniform1f(u.uTk,Photo.ok?1:0);gl.uniform3fv(u.uCam,R.cam);if(u.uSun)gl.uniform3fv(u.uSun,SUN);if(u.uSunC)gl.uniform3fv(u.uSunC,SUNC);if(u.uSM&&R.sm)gl.uniformMatrix4fv(u.uSM,false,R.sm);if(u.uPL)gl.uniform4fv(u.uPL,R.PL);if(u.uPC)gl.uniform3fv(u.uPC,R.PC);if(u.uSpot)gl.uniform4fv(u.uSpot,R.spot);if(u.uSpotD)gl.uniform4fv(u.uSpotD,R.spotD);if(u.uRg)gl.uniform4fv(u.uRg,Regions.slice(0,4).flat());if(u.uAr)gl.uniform4f(u.uAr,SITES.arena.x,SITES.arena.z,70,0);if(u.uEnv)gl.uniform4fv(u.uEnv,R.env);if(u.uPz)gl.uniform3fv(u.uPz,Sky.u);if(u.uZen)gl.uniform3fv(u.uZen,Sky.z);if(u.uLQ)gl.uniform1f(u.uLQ,R.q.lq?1:0);if(u.uSoft)gl.uniform1f(u.uSoft,R.q.soft||0);if(u.uClip)gl.uniform1f(u.uClip,R.clip??-999);if(u.uTime)gl.uniform1f(u.uTime,R.time);if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,R.vp);if(u.uIV)gl.uniformMatrix4fv(u.uIV,false,R.iv);if(u.uTan)gl.uniform2fv(u.uTan,R.tan);if(u.uC)gl.uniform2f(u.uC,R.cam[0],R.cam[2]);if(u.uDC)gl.uniform2f(u.uDC,Math.floor(R.cam[0]/DC)*DC,Math.floor(R.cam[2]/DC)*DC);if(u.uNF)gl.uniform2f(u.uNF,R.near,R.far)};
// frustum test of a bounding sphere
R.vis=(x,y,z,r)=>{const p=M.pt(R.view,[x,y,z]);if(p[2]>r)return false;const d=-p[2];return Math.abs(p[0])-r*R.sx<d*R.tan[0]&&Math.abs(p[1])-r*R.sy<d*R.tan[1]};
R.scatter=function(force){ // refill instance buffers around the camera
 const c=R.cam;if(!force&&R.sc&&hyp(c[0]-R.sc[0],c[2]-R.sc[2])<9)return;R.sc=c.slice();for(const k in R.inst)R.inst[k].count=0;
 for(const t of R.trees){if(t.off)continue;const d=hyp(t.x-c[0],t.z-c[2]);if(d>620)continue;const nr=t.near*(R.q.turbo?.5+(R.q.far-1)*.35:1),I=R.inst[t.far&&d>nr?t.far:t.k];if(!t.far&&d>nr)continue;if(I.count>=I.max)continue;I.data.set([t.x,t.y,t.z,t.a,t.s,t.t],I.count++*6)}
 for(const k in R.inst){const I=R.inst[k];gl.bindBuffer(gl.ARRAY_BUFFER,I.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,I.data,0,I.count*6)}};
R.drawObjs=function(P,shadow){const u=R.use(P);R.common(u);if(shadow)gl.uniformMatrix4fv(u.uVP,false,R.sm);
 for(const d of R.draws){if(d.vm||(shadow&&d.ns))continue;const m=d.b[0],x=d.p?d.p[0]:m[12],y=d.p?d.p[1]:m[13],z=d.p?d.p[2]:m[14];if(shadow){if(hyp(x-R.sc2[0],z-R.sc2[2])>62+d.r)continue}else if((G.rp&&hyp(x-R.cam[0],z-R.cam[2])>400+d.r)||!R.vis(x,y,z,d.r))continue;const X=d.m.x;R.draw1(u,d,X&&(shadow?!d.st:hyp(x-R.cam[0],z-R.cam[2])>(d.lod||24)*(R.q.lq?.7:1))?X:d.m)}};
R.draw1=function(u,d,m){m=m||d.m;d.b.forEach((m,i)=>R.bm.set(m,i*16));gl.uniformMatrix4fv(u.uB,false,R.bm,0,d.b.length*16);if(u.uMud)gl.uniform1f(u.uMud,d.mud||0);if(u.uHurt)gl.uniform1f(u.uHurt,d.hurt||0);if(u.uPal)gl.uniform3fv(u.uPal,d.pal||R.p0);if(u.uFy)gl.uniform1f(u.uFy,d.fy||0);if(m.tex){gl.activeTexture(gl.TEXTURE16);gl.bindTexture(gl.TEXTURE_2D,m.tex.t)}gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)};
R.bm=new Float32Array(320);
R.drawInst=function(P,shadow){const u=R.use(P);R.common(u);if(shadow)gl.uniformMatrix4fv(u.uVP,false,R.sm);if(u.uMud)gl.uniform1f(u.uMud,0);if(u.uHurt)gl.uniform1f(u.uHurt,0);for(const k in R.inst){const I=R.inst[k];if(!I.count||(shadow&&k.startsWith('far')))continue;gl.bindVertexArray(I.vao);gl.drawElementsInstanced(gl.TRIANGLES,I.n,gl.UNSIGNED_INT,0,I.count)}};
R.shadowPass=function(camM){
 // shadow camera, snapped to texels
 const f=norm([-camM[8],0,-camM[10]]),S=58,c=mad(R.cam,f,32);c[1]=hAt(c[0],c[2]);R.sc2=c;const lm=M.look([0,0,0],mulS(SUN,-1)),li=M.rinv(lm),q=M.pt(li,c),tx=2*S/R.q.shadow;q[0]=Math.round(q[0]/tx)*tx;q[1]=Math.round(q[1]/tx)*tx;R.sm=M.mul(M.ortho(S,S,-110,110),M.mul(M.t(-q[0],-q[1],-q[2]),li));
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
 for(const k of[5,12]){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,null)}gl.bindFramebuffer(gl.FRAMEBUFFER,R.sf);gl.viewport(0,0,R.q.shadow,R.q.shadow);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);R.drawObjs(R.P.so,true);R.drawInst(R.P.si,true);gl.disable(gl.POLYGON_OFFSET_FILL);
 for(const k of[5,12]){gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,R.st)}
};
// camM: rigid camera matrix
R.render=function(camM,dt){if(R.nr){R.iv=camM;R.cam=[camM[12],camM[13],camM[14]];R.tan=R.tan||[1,1];R.view=M.rinv(camM);return}R.time+=dt;R.frame++;R.iv=camM;R.cam=[camM[12],camM[13],camM[14]];const as=R.w/R.h,ty=Math.tan(R.fov/2)*(as<1?1.25:1),pr=M.persp(2*Math.atan(ty),as,R.near,R.far);R.tan=[ty*as,ty];R.sx=hyp(1,ty*as);R.sy=hyp(1,ty);R.view=M.rinv(camM);R.vp=M.mul(pr,R.view);
 if(R.q.turbo){R.scatter();R.tsh=!G.soft&&!touch&&!R.nosh;if(R.tsh){if(R.q.shadow<1536){R.q.shadow=1536;R.mkShadow()}R.shadowPass(camM)}return R.turbo(camM,dt)}Def.stream(R.cam[0],R.cam[2]);R.scatter();
 R.shadowPass(camM);
 for(let i=0;i<4;i++)R.bind(i,null);if(R.frame%24==1||R.envN>0){R.envPass();R.envN=(R.envN||1)-1}
 const wat=hyp(Pool.x-R.cam[0],Pool.z-R.cam[2])<75&&R.cam[1]>Pool.y&&R.vis(Pool.x,Pool.y,Pool.z,9);if(wat&&R.q.ref)R.mirror();
 gl.bindFramebuffer(gl.FRAMEBUFFER,R.main.f);gl.viewport(0,0,R.w,R.h);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let u;const vm=R.draws.filter(d=>d.vm);if(vm.length){gl.depthRange(0,.02);u=R.use(R.P.obj);R.common(u);vm.forEach(d=>R.draw1(u,d));gl.depthRange(0,1)}
 R.drawObjs(R.P.obj);R.drawInst(R.P.ins);
 u=R.use(R.P.ter);R.common(u);gl.uniform1f(u.uN,R.N);const s0=.125,LV=9,N=R.N;for(let l=0;l<LV;l++){const s=s0*2**l,x=Math.floor(R.cam[0]/(2*s))*2*s,z=Math.floor(R.cam[2]/(2*s))*2*s;let g=0;if(l){const p=s/2,ox=Math.round((Math.floor(R.cam[0]/(2*p))*2*p-x)/s),oz=Math.round((Math.floor(R.cam[2]/(2*p))*2*p-z)/s);g=1+ox+oz*2}
  gl.uniform4f(u.uLv,x,z,s,l);gl.bindVertexArray(R.grid[g].vao);gl.drawElements(gl.TRIANGLES,R.grid[g].n,gl.UNSIGNED_SHORT,0)}
 u=R.use(R.P.grass);R.common(u);gl.uniform1f(u.uR,R.q.gr);gl.uniform1f(u.uSide,R.q.grass);gl.bindVertexArray(R.evao);gl.drawArraysInstanced(gl.TRIANGLES,0,27,R.q.grass**2);
 u=R.use(R.P.sky);R.common(u);gl.uniform1f(u.uFlash,R.flash);R.quad();
 if(wat){u=R.use(R.P.wat);R.common(u);R.bind(0,R.q.ref?R.mir.t:R.ssr.t);gl.uniform2f(u.uRes,R.w,R.h);gl.bindVertexArray(R.wv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 if(R.pn){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);u=R.use(R.P.prt);R.common(u);gl.bindBuffer(gl.ARRAY_BUFFER,R.pbuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,R.pd,0,R.pn*12);gl.bindVertexArray(R.pvao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,R.pn);gl.disable(gl.BLEND);gl.depthMask(true)}
 gl.disable(gl.DEPTH_TEST);const pass=(P,t,f)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t?t.f:null);gl.viewport(0,0,t?t.w:R.w,t?t.h:R.h);const u=R.use(P);f(u);R.quad()};
 if(R.q.novol){gl.bindFramebuffer(gl.FRAMEBUFFER,R.vol.f);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}else pass(R.P.vol,R.vol,u=>{R.bind(0,R.main.d);R.common(u);gl.uniform1f(u.uDens,R.dens||.0042);gl.uniform1f(u.uSteps,R.q.steps)});
 if(R.q.ref)pass(R.P.ssr,R.ssr,u=>{R.bind(0,R.main.t);R.bind(3,R.main.d);R.common(u);gl.uniform1f(u.uWet,R.env[1])});
 pass(R.P.brt,R.b1,u=>{R.bind(0,R.main.t);gl.uniform2f(u.uPx,1/R.w,1/R.h)});
 for(let i=0;i<2;i++){pass(R.P.blr,R.b2,u=>{R.bind(0,R.b1.t);gl.uniform2f(u.uPx,(1+i*1.6)/R.b1.w,0)});pass(R.P.blr,R.b1,u=>{R.bind(0,R.b2.t);gl.uniform2f(u.uPx,0,(1+i*1.6)/R.b1.h)})}
 pass(R.P.cmp,R.ldr,u=>{R.bind(0,R.main.t);R.bind(1,R.vol.t);R.bind(2,R.b1.t);R.bind(3,R.main.d);gl.uniform2f(u.uVS,R.vol.w,R.vol.h);gl.uniform2f(u.uNF,R.near,R.far);gl.uniform1f(u.uTime,R.time);gl.uniform1f(u.uHit,R.hit);gl.uniform1f(u.uExp,R.exp);gl.uniform1f(u.uFade,R.fade);gl.uniform1f(u.uNV,R.nv);R.bind(5,R.ssr.t);gl.uniform1i(u.uT4,13);gl.uniform1f(u.uSR,R.q.ref?1:0);gl.uniformMatrix4fv(u.uIV,false,R.iv);gl.uniformMatrix4fv(u.uPV,false,R.pv||R.vp);gl.uniform2fv(u.uTan,R.tan);gl.uniform1f(u.uMB,R.q.mb&&!R.noMB?.55*clamp(.0167/Math.max(dt,.004),.3,1.6):0);gl.uniform3fv(u.uGL,R.gl3);gl.uniform3fv(u.uGH,R.gh3);R.pv=R.vp;gl.uniform1f(u.uRain,R.rain);gl.uniform1f(u.uAO,R.q.ao||0);gl.uniform1f(u.uAsp,R.w/R.h)});
 pass(R.P.fx,null,u=>{R.bind(0,R.ldr.t);gl.uniform2f(u.uPx,1/R.w,1/R.h)})};

// ---- particles ----
R.p0=new Float32Array(24);
const PS=[];
function puff(p,v,o){if(PS.length>=R.pmax-60)PS.splice(0,20);PS.push({p:[...p],v:[...v],t:0,L:o.L||1,s0:o.s0||.2,s1:o.s1??o.s0,c:o.c||[.3,.3,.3],a:o.a??.6,m:o.m||0,g:o.g||0,d:o.d||0,r:Math.random()*TAU,w:(Math.random()-.5)*(o.w??.6),k:Math.random()*9,up:o.up||0})}
function streak(a,b,w,c,i,L){PS.push({p:[...a],v:[0,0,0],dir:sub(b,a),t:0,L,s0:w,s1:w,c,a:i,m:3,g:0,d:0,r:0,w:0,k:0,up:0})}
function stepParticles(dt){let n=0;const c=R.cam||[0,0,0];for(let i=PS.length-1;i>=0;i--){const q=PS[i];q.t+=dt;if(q.t>=q.L){PS.splice(i,1);continue}const k=Math.exp(-q.d*dt);q.v[0]*=k;q.v[1]=q.v[1]*k-q.g*dt+q.up*dt;q.v[2]*=k;for(let j=0;j<3;j++)q.p[j]+=q.v[j]*dt;if(q.g&&q.p[1]<hAt(q.p[0],q.p[2])){q.v=[0,0,0];q.g=0;q.t=Math.max(q.t,q.L*.8)}q.r+=q.w*dt}
 // far to near for correct blending
 for(const q of PS)q.z=(q.p[0]-c[0])**2+(q.p[1]-c[1])**2+(q.p[2]-c[2])**2;PS.sort((a,b)=>b.z-a.z);
 for(const q of PS){if(n>=R.pmax)break;const t=q.t/q.L,f=q.m==3?1-t:Math.min(1,t*9)*(1-t)*(q.m?1:1.1),s=lerp(q.s0,q.s1,Math.sqrt(t)),o=n++*12;R.pd.set([q.p[0],q.p[1],q.p[2],s],o);if(q.m==3)R.pd.set([...q.dir,0],o+4);else R.pd.set([q.k,0,0,q.r],o+4);const near=q.m?1:clamp((Math.sqrt(q.z)-s*.35)/1.2,0,1);R.pd.set([...q.c,(q.m==3?3:q.m==2?2:0)+Math.min(.99,q.a*f*near)],o+8)}R.pn=n}
