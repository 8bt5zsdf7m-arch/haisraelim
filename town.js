// town.js – Coral Bay: a living city for roleplay. Streets, police station with cells, bank, shops, gang hoods, drivable cars
'use strict';
RG.town=Regions[3];MapInfo.town={start:[0,14]};REnv.town='rday';
Object.assign(ENV,{rday:{n:'צהריים',s:[4.0,3.45,2.75],e:[1.55,0,0],d:.0011,x:.94,r:0},rdusk:{n:'שקיעה',s:[4.6,2.1,.85],e:[.95,0,.30],d:.0030,x:1.22,r:0},rnight:{n:'לילה',s:[.24,.33,.54],e:[.17,0,1],d:.0018,x:2.3,r:0}});
const TP=62,TH=24.8,TW={shops:[],turf:[],cells:[],houses:[],park:[],lamps:[],signs:[]};
const tw=(x,z)=>[RG.town[0]+x,RG.town[1]+z];
// ---------- lit letters: text rasterised once, then turned into boxes ----------
function signText(g,txt,x,y,z,yaw,h,c,back){const cv2=document.createElement('canvas'),q=cv2.getContext('2d'),F=h>=.9?(touch?30:42):22;q.font=`700 ${F}px Arial,sans-serif`;const w=Math.ceil(q.measureText(txt).width)+4;cv2.width=w;cv2.height=F+8;q.font=`700 ${F}px Arial,sans-serif`;q.direction='rtl';q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fff';q.fillText(txt,w/2,F/2+4);
 const d=q.getImageData(0,0,w,F+8).data,s=h/F;g.push(Wm(x,y,z,yaw));if(back)g.box(0,0,-.09,w*s+.5,h*1.35,.10,back,{ch:.03,mat:1});for(let j=0;j<F+8;j++){let r=-1;for(let i=0;i<=w;i++){const on=i<w&&d[(j*w+i)*4+3]>120;if(on&&r<0)r=i;else if(!on&&r>=0){g.box(((r+i)/2-w/2)*s,(F/2+4-j-.5)*s,0,(i-r)*s,s*1.02,.07,c,{mat:2});r=-1}}}g.pop()}
// ---------- vehicles: wheels are separate bones ----------
const VT={sedan:{L:4.55,n:'סדאן',price:900},compact:{L:4.0,W:.86,roof:1.47,rr:1.35,rb:1.85,tail:.95,ws:-.70,n:'קומפקט',price:500},suv:{L:4.75,W:.97,roof:1.76,rr:1.75,rb:2.15,tail:1.0,ws:-.85,rf:-.35,n:'ג׳יפון',price:1600},sport:{L:4.45,W:.95,roof:1.22,rr:.75,rb:1.7,tail:.84,ws:-.55,rf:.05,n:'ספורט',price:3200},police:{L:4.7,W:.93,n:'ניידת'},taxi:{L:4.55,n:'מונית'},bus:{L:8.6,n:'אוטובוס'},fire:{L:7.4,n:'כבאית'},trash:{L:7.2,n:'משאית אשפה'},amb:{L:5.4,n:'אמבולנס'},van:{L:4.9,W:.99,roof:2.0,rr:2.2,rb:2.35,tail:1.4,ws:-1.25,rf:-.75,n:'מסחרית'}};
function townCar(k,open){if(VT[k].L>5.2&&!VT[k].lx)return mLong(k);const o={...VT[k],open},g0=carBody({...o,live:1,add:g=>{const W=o.W||.90,R0=o.roof||1.42;if(k=='police'){for(const s of[-1,1]){g.box(s*.30,R0+.075,.32,.52,.11,.26,s<0?[1,.03,.02]:[.05,.18,1],{mat:2,ch:.03});g.box(s*W*1.004,.66,.18,.012,.34,1.55,[.72,.73,.72],{mat:1});signText(g,'משטרה',s*(W*1.004+.012),.67,.16,s*Math.PI/2,.20,[.02,.05,.16])}g.box(0,R0+.03,.32,1.16,.05,.30,[.03,.03,.03],{mat:1});g.box(0,.46,-(o.L/2+.13),1.1,.34,.08,[.03,.03,.03],{mat:1,ch:.03})}
  if(o.lx||open)luxBits(g,k,o,open);if(k=='taxi'){g.box(0,R0+.12,.30,.62,.20,.20,[.85,.65,.12],{mat:2,ch:.04});for(const s of[-1,1])for(let i=0;i<12;i++)g.box(s*W*1.006,.70+(i&1)*.05,-.75+i*.16,.010,.05,.16,[.02,.02,.02])}
  if(k=='sport')g.box(0,.99,1.95,1.5,.035,.26,[1,1,1],{mat:12,ch:.01})}});return g0}
const CPAL=[[.55,.05,.035],[.04,.10,.34],[.66,.60,.46],[.045,.045,.05],[.05,.26,.13],[.60,.38,.04],[.26,.06,.30],[.04,.34,.36]];
const cPal=c=>{const p=new Float32Array(24);p.set(c,0);p[3]=0;return p},TPAL=[[.42,.43,.44],[.70,.70,.68],[.035,.036,.04],[.16,.17,.18],[.04,.07,.16],[.55,.56,.57],[.30,.03,.03],[.40,.36,.29]].map(cPal),POLP=cPal([.03,.05,.11]),TAXP=cPal([.78,.52,.05]);
// ---------- small buildings with an open door, counter and shelves ----------
const T4=(g,x,y,z,w,h,d,c,o={})=>sBox(g,x,y,z,0,w,h,d,c,{mat:4,...o});
function store1(g,x,z,o){const w=o.w||17,d=o.d||12,y=hAt(x,z)+.02;openHouse(g,x,z,w,d,4.2,[[1,0,2.6,'d'],[1,-w/2+3.4,3.6,'w'],[1,w/2-3.4,3.6,'w'],[0,w/2-3,1.6,'d']],o.c||[.46,.43,.38],4,{trim:vary(o.c||C.con,.6),dh:2.7});
 g.box(x,y+3.5,z+d/2+.75,w,.10,1.3,o.aw||[.4,.1,.06],{rx:.16});signText(g,o.t,x,y+5.35,z+d/2+.55,0,1.15,o.sc||[1,.75,.35],[.03,.035,.04]);T4(g,x+1,y+.1,z-d/2+3,w*.5,1.05,.8,C.wood,{mat:5});g.box(x+3,y+1.32,z-d/2+3,.45,.35,.4,[.05,.05,.055],{ch:.04});g.box(x+3,y+1.40,z-d/2+3.21,.30,.16,.02,[.12,.45,.30],{mat:2});
 if(o.k!='gun')for(const s of[-1,1]){const a=x+s*(w/2-1.3);T4(g,a,y+.1,z+.4,.8,2.0,d*.48,[.20,.20,.20],{mat:1});for(let q=0;q<3;q++)for(let i=0;i<7;i++)g.box(a-s*.42,y+.62+q*.6,z-d*.18+i*d*.075,.22,.34,.30,CPAL[(i*3+q*2)%8],{ch:.02})}
 g.box(x,y+4.05,z,w*.55,.06,.25,[1,.94,.82],{mat:2});TW.lamps.push([x,y+3.6,z]);TW.shops.push({...o,x:x+3,z:z-d/2+3,cx:x+2,cz:z-d/2+1.8,ix:x+2,iz:z-d/2+5,dx:x,dz:z+d/2+2})}
const spot=(x,z)=>[RG.town[0]+x,RG.town[1]+z];
function palmAt(x,z,s=1){TW.palms=TW.palms||[];TW.palms.push([x,z,s])}
function buildTown(){}
function policeStation(g,x,z,y){const c=[.50,.52,.54];openHouse(g,x,z,38,26,5,[[1,0,4,'d'],[1,-9,4,'w'],[1,9,4,'w'],[1,-15,3,'w'],[1,15,3,'w'],[3,4,3,'d'],[2,4,3,'w']],c,4,{trim:[.05,.08,.16],dh:3.1});
 g.box(x,y+4.2,z+13.4,38.2,.5,.3,[.05,.09,.20],{mat:1});signText(g,'משטרה',x,y+6.3,z+13.4,0,2.0,[.45,.65,1],[.03,.05,.10]);for(const s of[-1,1]){g.cyl([x+s*3.2,y,z+16],[x+s*3.2,y+2.3,z+16],.08,.07,8,C.blk,{mat:1});g.ball(x+s*3.2,y+2.5,z+16,.24,.24,.24,14,[.2,.4,1],{mat:2})}
 T4(g,x,y+.1,z+4,9,1.15,.9,[.16,.17,.20],{mat:5});for(let k=0;k<3;k++){g.box(x-3+k*3,y+1.55,z+4,.72,.46,.06,[.03,.03,.03]);g.box(x-3+k*3,y+1.55,z+3.96,.64,.38,.02,[.10,.30,.55],{mat:2})}for(const s of[-1,1]){T4(g,x+s*13,y+.1,z+4,3,.8,1.4,C.wood,{mat:5});T4(g,x+s*16.5,y+.1,z+8.5,1,2,3,[.22,.24,.26],{mat:1})}
 for(let k=0;k<4;k++)T4(g,x-7+k*1.4,y+.1,z+10.8,1,.5,.6,[.08,.10,.16]);g.box(x,y+4.75,z+3,20,.06,.3,[.92,.96,1],{mat:2});g.box(x,y+4.75,z-6,26,.06,.25,[.92,.96,1],{mat:2});TW.lamps.push([x,y+4.2,z+4],[x-8,y+4,z-7],[x+8,y+4,z-7]);
 // five cells along the back wall with real bars
 for(let k=0;k<5;k++){const a=x-13.6+k*6.8,zf=z-6.4;if(k<4)T4(g,a+3.4,y+.1,z-9.6,.24,4.4,6.4,[.44,.45,.45]);T4(g,a-1.6,y+.12,z-11.6,1.9,.5,.9,[.24,.26,.28],{mat:1});g.box(a-1.6,y+.70,z-11.6,1.8,.14,.8,[.30,.30,.22]);const bar=(u0,u1)=>{for(let u=u0;u<=u1;u+=.22)g.cyl([a+u,y+.1,zf],[a+u,y+3.6,zf],.028,.028,6,C.met,{mat:1});for(const h of[.35,1.9,3.55])g.box(a+(u0+u1)/2,y+h,zf,u1-u0+.1,.08,.07,C.met,{mat:1})};bar(-3.3,-.68);bar(.68,3.3);for(const q of[-1,1])Col.box(a+q*2.02,zf,0,1.38,.12,y-1,y+3.7);const col=Col.box(a,zf,0,.68,.12,y-1,y+3.7);TW.cells.push({x:a,z:z-9.4,col,dx:a,dz:zf+1.3})}for(const s of[-1,1])T4(g,x+s*17.1,y+.1,z-9.6,.24,4.4,6.4,[.44,.45,.45]);
 TW.desk=[x,z+6];TW.deskNpc=[x,z+2.6];TW.jailOut=[x,z+16.5];TW.pgar=[x+24-62*0,z+27];TW.book=[x+10,z+27.5];for(let k=0;k<4;k++)TW.park.push({x:x-15+k*7,z:z+18,yaw:1.57,t:'police'});for(const s of[-1,1])TW.flag=TW.flag||[];}
const GANG=[{n:'המאפיה',c:[.055,.19,.07],h:'#58b864'},{n:'הכתרים',c:[.24,.07,.36],h:'#a873d8'},{n:'הנמל',c:[.55,.24,.03],h:'#f09a3e'}];
{const base=buildSites;buildSites=function(){const o=base();buildTown(o);return o}}
PLACES.town=[];
