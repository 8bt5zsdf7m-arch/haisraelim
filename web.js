// web.js – the public server "הישראלים": on its own site every browser talks straight to the others, with no account; inside Claude it stays out of the way
'use strict';
const SITE0='https://8bt5zsdf7m-arch.github.io/haisraelim/',SRV='הישראלים';
const Web={on:/(^|\.)github\.io$|(^|\.)netlify\.app$/.test(location.hostname)||/[?&]srv=1/.test(location.search),V:'hsrl3-',MAX:24,C:new Map(),P:new Map(),F:{},me:null,pr:{},cb:[],cc:[],up:false,slot:0,st:'מתחבר לשרת...',seq:0,
 snap(){const now=Date.now(),L=[];if(this.me)L.push({peer:this.me,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:this.pr,updatedAt:now});for(const p of this.P.values())if(p.d)L.push(p.o||(p.o={peer:p.id,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:p.d,updatedAt:p.t}));return L},
 fire(){if(this.q)return;this.q=1;setTimeout(()=>{this.q=0;const s={peers:this.snap(),joined:[],left:[],updated:[]};for(const f of this.cb)try{f(s)}catch(e){console.error(e)}},30)},
 conn(v){if(v===this.up)return;this.up=v;for(const f of this.cc)f(v)},
 room(){const W=this;if(!this.j0){this.j0=1;this.join()}return this.R||(this.R=Object.freeze({presence:async d=>{for(const k in d)if(d[k]===null)delete W.pr[k];else W.pr[k]=d[k];W.send()},peers:()=>W.snap(),onPeers(f){W.cb.push(f);setTimeout(()=>W.fire());return()=>{W.cb=W.cb.filter(x=>x!==f)}},onConnection(f){W.cc.push(f);setTimeout(()=>f(W.up));return()=>{W.cc=W.cc.filter(x=>x!==f)}},connected:()=>W.up,emit:async()=>{},on:()=>()=>{}}))},
 lib(){return this.L||(this.L=new Promise((ok,no)=>{const s=document.createElement('script');s.src='peerjs.min.js';s.onload=()=>ok(window.Peer||window.peerjs?.Peer);s.onerror=no;document.head.append(s)}))},
 // a seat in the city: the first free number out of 24
 async join(){if(this.busy)return;this.busy=1;let Pr;try{Pr=await this.lib()}catch(e){this.busy=0;this.st='השרת לא נטען. בדוק את החיבור לאינטרנט';return setTimeout(()=>this.join(),9000)}
  const go=i=>{if(i>=this.MAX){this.busy=0;this.st='השרת מלא, 24 שחקנים. מנסה שוב';return setTimeout(()=>this.join(),15000)}const p=new Pr(this.V+i,{debug:0});let ok=0;p.on('open',id=>{ok=1;this.busy=0;this.peer=p;this.me=id;this.slot=i;this.st='';this.conn(true);for(let k=0;k<i;k++)this.dial(this.V+k);this.fire()});p.on('connection',c=>this.hook(c));
   p.on('error',e=>{if(!ok&&e.type=='unavailable-id'){p.destroy();return go(i+1)}if(e.type=='peer-unavailable'){const id=(/hsrl\d-\d+/.exec(e.message)||[])[0];if(id){this.C.delete(id);this.F[id]=Date.now()+40000}return}if(!ok){p.destroy();this.busy=0;this.st='אין קשר לשרת. מנסה שוב';setTimeout(()=>this.join(),8000)}});
   p.on('disconnected',()=>{if(!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch(e){}},2500)});p.on('close',()=>{if(this.peer===p){this.peer=null;this.me=null;this.conn(false);setTimeout(()=>this.join(),3000)}})};go(0)},
 good(id){return typeof id=='string'&&id.startsWith(this.V)&&+id.slice(this.V.length)<this.MAX},
 dial(id){if(!this.peer||!this.good(id)||id===this.me||this.C.has(id)||this.C.size>=this.MAX)return;try{this.hook(this.peer.connect(id,{reliable:false,serialization:'json'}))}catch(e){}},
 hook(c){if(!c||!this.good(c.peer)||c.peer===this.me){c?.close?.();return}const old=this.C.get(c.peer);if(old&&old!==c&&old.open){/* both dialled at once: the lower number keeps its line */if(this.slot<+c.peer.slice(this.V.length)){c.on('open',()=>c.close());return}}this.C.set(c.peer,c);c.t0=Date.now();
  c.on('open',()=>{c.send({r:[...this.C.entries()].filter(([,x])=>x.open).map(([k])=>k)});if(this.s0)c.send(this.s0)});
  c.on('data',m=>{if(!m||typeof m!='object')return;if(Array.isArray(m.r)){for(const id of m.r.slice(0,this.MAX))if(!this.C.has(id))setTimeout(()=>this.dial(id),400+Math.random()*900);return}if(m.d&&typeof m.d=='object'&&typeof m.n=='number'){let p=this.P.get(c.peer);if(!p){p={id:c.peer,n:-1};this.P.set(c.peer,p)}if(m.n<=p.n&&m.n>p.n-5000)return;p.n=m.n;p.d=m.d;p.t=Date.now();p.o=null;this.fire()}});
  const off=()=>{if(this.C.get(c.peer)===c){this.C.delete(c.peer);this.P.delete(c.peer);this.fire()}};c.on('close',off);c.on('error',off)},
 // far players hear from you less often, so a full city still fits a home connection
 send(){this.dirty=1},
 flush(){if(!this.dirty||!this.me)return;this.dirty=0;const m=this.s0={n:++this.seq,d:this.pr};for(const[id,c]of this.C){if(!c.open)continue;const q=this.P.get(id)?.d,far=q&&typeof q.x=='number'&&Math.hypot(q.x-this.pr.x,q.z-this.pr.z)>260&&q.jo!==this.me&&this.pr.jo!==id;if(far&&this.seq%5)continue;const b=c.dataChannel?.bufferedAmount||0;if(b<60000)try{c.send(m)}catch(e){}}},
 tick(){const now=Date.now();for(const[id,p]of this.P)if(now-p.t>20000){this.C.get(id)?.close();this.C.delete(id);this.P.delete(id);this.fire()}for(const[id,c]of this.C)if(!c.open&&now-(c.t0||now)>14000){this.C.delete(id);this.miss=(this.miss||0)+1;try{c.close()}catch(e){}}
  // a line that failed is tried again: you call everyone who sits before you
  if(this.me&&!this.peer.disconnected&&(this.k||0)%3==1)for(let k=0;k<this.slot;k++){const id=this.V+k;if(!this.C.has(id)&&!(this.F[id]>now))this.dial(id)}
  if(this.me&&this.s0&&document.hidden)this.dirty=1;if(this.me&&(this.k=(this.k||0)+1)%4==0){const r=[...this.C.entries()].filter(([,x])=>x.open).map(([k])=>k);for(const c of this.C.values())if(c.open)try{c.send({r})}catch(e){}}}};
if(Web.on){window.claude={use:async n=>n=='room'?Web.room():null};setInterval(()=>Web.flush(),90);setInterval(()=>Web.tick(),2000);addEventListener('pagehide',()=>{try{Web.peer?.destroy()}catch(e){}});document.title=SRV+' | נאמנות'}
