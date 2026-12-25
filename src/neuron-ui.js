/* ---------- one human neuron you can fire: the traced cell, its own recordings, live physics. It lives in two places:
   among the promises, where firing it brings the light, and in its own article, with every control ---------- */
const REST0=-72.41,TIP=-53.6,RATE=22,BR=24,LOST=.41;
const NIGHTC={rest:['#4c8264','#73a98a','#a5cfb4'],ax:'#3f7257',leaf:['#2f7f4d','#3d9559','#4fae6b','#74c886','#a3e0a8'],big:['#5fb87a','#7ccb90','#9adba6','#bdecbf','#dff8d6'],ink:'#0d3020',sun:'#ffbf47',cream:'#fff6d8',well:'#0e3021',ring:'#2f7a50',ramp:[[127,180,148],[255,191,71],[255,246,216]],wake:'#ffbf47'};
const DAYC={...NIGHTC,rest:['#5d6b33','#36512b','#0d3020'],ax:'#6d7437',leaf:['#66743a','#4b6331','#30502b','#1b4026','#0d3020'],sun:'#ffe0a0',cream:'#0d3020',well:'#f9b63f',ring:'#d99a2b',ramp:[[60,90,45],[255,236,190],[255,255,255]],wake:'#fff7e0'}; // the same cell against the sun
const b64=(s,T)=>{const q=atob(s),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);return new T(u.buffer)};
function neuronUI(host,d,o={}){
 const el=k=>host.querySelector(`[data-n=${k}]`),cc=el('cv'),cx=cc.getContext('2d'),tr=el('tr'),tx=tr&&tr.getContext('2d'),say2=el('say'),mvv=el('mv'),ring=el('ring'),ear=el('snd'),modes=[...host.querySelectorAll('[data-m]')],glow=o.light||null;
 const D={par:b64(d.par,Int16Array),area:b64(d.area,Float32Array),half:b64(d.half,Float32Array),dist:Float32Array.from(b64(d.dist,Uint16Array),v=>v/10),type:b64(d.type,Uint8Array),len:Float32Array.from(b64(d.len,Uint16Array),v=>v/100),rad:Float32Array.from(b64(d.rad,Uint8Array),v=>v/60),pos:Float32Array.from(b64(d.pos,Int16Array),v=>v/20)};
 const sim=Neuron(D,{Rm:19282,Cm:.997,El:REST0+.18,ms:4.957,hs:18}),n=d.n,axp=Float32Array.from(b64(d.axp,Int16Array),v=>v/20);
 for(let i=0;i<200;i++)sim.step(0);const v0=sim.V[0];
 /* synapses, spread along the dendrites, sparse near the cell body. We draw 1,500 of about 30,000 */
 const rnd=(s=>()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)(29),syn=[];let W=0;for(let i=1;i<n;i++)W+=D.len[i]*(D.dist[i]<60?.25:1);
 const every=W/1500;let acc=0;for(let i=1;i<n;i++){const w=D.len[i]*(D.dist[i]<60?.25:1);acc+=w;while(acc>every){acc-=every;const u=rnd(),p=D.par[i],a=rnd()*6.283,e=rnd()*2-1,f=Math.sqrt(1-e*e),q=3.2+2.6*rnd()+D.rad[i]*2;
  syn.push({i,x:D.pos[p*3]+(D.pos[i*3]-D.pos[p*3])*u,y:D.pos[p*3+1]+(D.pos[i*3+1]-D.pos[p*3+1])*u,z:D.pos[p*3+2]+(D.pos[i*3+2]-D.pos[p*3+2])*u,ox:f*Math.cos(a)*q,oy:e*q,oz:f*Math.sin(a)*q,k:.75+.5*rnd(),live:rnd()>=LOST,at:-99,t:-99,X:0,Y:0,A:0})}}
 let C=o.light&&calm?DAYC:NIGHTC,axP=null,inkOld=true,mode=0,yaw=.25,s=1,X0=0,Y0=0,w=0,h=0,dpr=1,dirty=true,on=false,raf=0,last=0,hist=[],count=0,lastN=0,fired=-1,lastWake=-99,sunAt=-9,busy=false,touch=[],kept=null,replay=null,used=false,quietT=0,fallAt=-9,day=!!(o.light&&calm),dayAt=-9,cover=0,ox=0,oy=0;
 const base=document.createElement('canvas'),R0=()=>Math.min(h*.2,w*.26),ink=document.createElement('canvas'),bx=base.getContext('2d'),ix=ink.getContext('2d');
 const leaf=new Path2D('M0 0C1.9-.6 2.8-2.4 2.4-4.5C2.2-5.7 1.2-6.9 0-7.7C-1.2-6.9-2.2-5.7-2.4-4.5C-2.8-2.4-1.9-.6 0 0Z');
 const px=(x,z)=>X0+s*(x*Math.cos(yaw)+z*Math.sin(yaw)),py=y=>Y0-s*y,sx=new Float32Array(n),sy=new Float32Array(n);
 function size(){w=cc.clientWidth;h=cc.clientHeight;dpr=Math.min(2,devicePixelRatio||1);for(const c of[cc,base,ink]){c.width=w*dpr;c.height=h*dpr}
  if(tr){tr.width=tr.clientWidth*dpr;tr.height=tr.clientHeight*dpr}s=Math.min(h*(o.light?.92:.86)/730,w*.92/540);X0=w*(w>620?.53:.5)-s*14;Y0=h*.5+s*127;dirty=true;
  const a=cc.getBoundingClientRect(),b=host.getBoundingClientRect();ox=a.left-b.left;oy=a.top-b.top;const X=ox+X0,Y=oy+Y0;const B=b.height+(glow?Math.min(230,innerWidth*.16):0);cover=Math.max(...[[0,0],[b.width,0],[0,B],[b.width,B]].map(p=>Math.hypot(p[0]-X,p[1]-Y)))+6}
 const wide=i=>Math.max(1.15,D.rad[i]*s*2.5);
 function rebuild(){dirty=false;for(let i=0;i<n;i++){sx[i]=px(D.pos[i*3],D.pos[i*3+2]);sy[i]=py(D.pos[i*3+1])}
  bx.setTransform(dpr,0,0,dpr,0,0);bx.clearRect(0,0,w,h);bx.lineCap='round';bx.lineJoin='round';
  bx.strokeStyle=C.ax;bx.lineWidth=1.1;axP=new Path2D();for(let k=0,q=0;k<d.ax.length;k++){for(let j=0;j<d.ax[k];j++,q++){const X=px(axp[q*3],axp[q*3+2]),Y=py(axp[q*3+1]);j?axP.lineTo(X,Y):axP.moveTo(X,Y)}}bx.stroke(axP);
  const byW=new Map(),near=(x,z)=>Math.max(0,Math.min(.999,.5+(z*Math.cos(yaw)-x*Math.sin(yaw))/250));for(let i=1;i<n;i++){const q=Math.round(wide(i)*3)/3,b=near(D.pos[i*3],D.pos[i*3+2])*3|0,key=b*1000+q;(byW.get(key)||byW.set(key,[]).get(key)).push(i)}
  for(const[key,l]of[...byW].sort((a,b)=>a[0]-b[0])){const b=key/1000|0;bx.strokeStyle=C.rest[b];bx.lineWidth=(key-b*1000)*(.86+.14*b);bx.beginPath();for(const i of l){const p=D.par[i];bx.moveTo(sx[p],sy[p]);bx.lineTo(sx[i],sy[i])}bx.stroke()}
  for(const e of syn){const X=px(e.x,e.z),Y=py(e.y),ax=s*(e.ox*Math.cos(yaw)+e.oz*Math.sin(yaw)),ay=-s*e.oy;e.X=X+ax*.25;e.Y=Y+ay*.25;e.A=Math.atan2(ax,-ay);e.N=near(e.x+e.ox,e.z+e.oz)*5|0}
  for(let b=0;b<5;b++)for(const e of syn)if(e.N===b&&(!mode||e.live))mark(bx,e,(mode===2?1.55:1)*(.86+.08*b),mode===2?C.big[b]:C.leaf[b]);
  bx.setTransform(1,0,0,1,0,0);inkOld=true}
 function shadow(){inkOld=false;ix.setTransform(1,0,0,1,0,0);ix.globalCompositeOperation='source-over';ix.clearRect(0,0,ink.width,ink.height);ix.drawImage(base,0,0);ix.globalCompositeOperation='source-in';ix.fillStyle=C.ink;ix.fillRect(0,0,ink.width,ink.height)}
 function mark(c,e,k,col,dy=0,rot=0){const q=k*e.k*Math.max(.72,s*1.1),a=e.A+rot,co=Math.cos(a)*q*dpr,si=Math.sin(a)*q*dpr;c.setTransform(co,si,-si,co,e.X*dpr,(e.Y+dy)*dpr);c.fillStyle=col;c.fill(leaf);c.setTransform(dpr,0,0,dpr,0,0)}
 const ramps=c=>Array.from({length:21},(_,i)=>{const x=i/20*1.1,[A,B,E]=c.ramp,m=(p,q,t)=>p.map((v,i)=>Math.round(v+(q[i]-v)*t));return`rgb(${x<.6?m(A,B,x/.6):m(B,E,Math.min(1,(x-.6)/.5))})`});let RA=ramps(C);
 /* waking a synapse */
 const wake=(e,rec)=>{if((mode&&!e.live)||sim.t-e.t<28||busy)return;if(sim.t-lastWake>26&&!replay){count=0;touch=[];fired=-1}e.t=sim.t;e.at=clock;sim.fire(e.i,mode===2?1/(1-LOST):1);count++;if(ac)tick();lastWake=sim.t;quietT=0;if(rec)touch.push([sim.t,e])};
 function brush(x0,y0,x1,y1){const r=BR*s,L=Math.hypot(x1-x0,y1-y0),m=Math.max(1,Math.ceil(L/(r*.5)));for(let k=1;k<=m;k++){const X=x0+(x1-x0)*k/m,Y=y0+(y1-y0)*k/m;for(const e of syn){const a=e.X-X,b=e.Y-Y;if(a*a+b*b<r*r)wake(e,true)}}}
 const tell=t=>{if(say2&&say2.textContent!==t)say2.textContent=t};
 function verdict(ok){ // what just happened, in words
  const was=replay;replay=null;count=count||lastN;lastN=count;ring.classList.remove('show');if(!was&&touch.length>30)kept={ev:touch.map(([t,e])=>[t-touch[0][0],e]),n:touch.length};
  if(ok)tell(mode===0?`It fired. You woke ${count} synapses together.`:mode===1?(was?`It still fired, with ${count} synapses.`:`It fired, but this time it took ${count} synapses.`):`It fired. ${count} synapses, each one stronger.`);
  else tell(mode===1&&was?`The same touch now finds ${count}. The cell stays silent.`:count<12?'Sweep right across the branches.':`${count} synapses. Not enough at once. Try a faster sweep.`)}
 let clock=0,ac=null,owed=false,noise=null,ticked=0;const tape=[];
 function out(buf,g,hz){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();s.buffer=buf;f.type='highpass';f.frequency.value=hz;v.gain.value=g;s.connect(f).connect(v).connect(ac.destination);s.start()}
 function pop(){const L=tape.length,b=ac.createBuffer(1,L,20000),c=b.getChannelData(0);for(let i=0;i<L;i++)c[i]=(tape[i]-v0)/115*Math.min(1,i/20,(L-i)/20);out(b,1,180)} // 12 ms of voltage at its true speed
 function tick(){const t=ac.currentTime;if(t-ticked<.012)return;ticked=t;if(!noise){noise=ac.createBuffer(1,60,20000);const c=noise.getChannelData(0);for(let i=0;i<60;i++)c[i]=(Math.random()*2-1)*Math.exp(-i/9)}out(noise,.09,900)}
 if(ear)ear.addEventListener('click',()=>{const on=!ac;if(on){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();ac.resume&&ac.resume();play()}else{ac.close();ac=null}ear.setAttribute('aria-pressed',on);ear.textContent=on?'Turn off sound':'Hear it'});
 function frame(t){raf=requestAnimationFrame(frame);const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;clock+=dt;step(dt);draw()}
 function step(dt){
  if(replay){const T=sim.t-replay.t0;while(replay.k<replay.ev.length&&replay.ev[replay.k][0]<=T)wake(replay.ev[replay.k++][1],false);
   if(replay.path){const u=Math.min(1,T/replay.len),q=u*(replay.path.length-1),i=Math.min(replay.path.length-2,q|0),f=q-i,a=replay.path[i],b=replay.path[i+1];put(px(a[0]+(b[0]-a[0])*f,0),py(a[1]+(b[1]-a[1])*f));ring.classList.toggle('show',u<1)}}
  const live=replay||sim.t-lastWake<70||Math.abs(sim.V[0]-v0)>.25;
  if(live){let k=Math.min(60,Math.round(dt*RATE/.05));while(k--){sim.step(0);if(ac){tape.push(sim.V[0]);if(tape.length>240)tape.shift();if(owed&&sim.t-fired>5){owed=false;pop()}}if((++quietT&3)===0){hist.push(sim.V[0]);if(hist.length>420)hist.shift()}
    if(sim.V[0]>-5&&fired<0){fired=sim.t;owed=true;sunAt=clock;verdict(true);busy=true;o.fired&&o.fired();if(glow&&!day){day=true;dayAt=clock}}
    if(busy&&sim.t-fired>5){sim.hush();if(sim.t-fired>26)busy=false}}
   if(fired<0&&count&&sim.t-lastWake>16&&!(replay&&replay.k<replay.ev.length)){verdict(false);count=0}}
  else if(!over&&!still){yaw=.25+.3*Math.sin(clock*.16);dirty=dirty||(clock*24|0)!==((clock-dt)*24|0)}}
 function draw(){if(!w||!h)return;if(dirty)rebuild();const V=sim.V;
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,w,h);
  // the light grows from the cell body with its voltage. The ring is where the cell fires
  const a=clock-sunAt,r0=R0(),full=Math.min(h*.4,w*.42,innerWidth>900?9e9:h-Y0-6),x=Math.max(0,Math.min(1,(V[0]-v0)/(TIP-v0))),u=(a-1.5)/1.1;
  let R=r0*x,flood=0;
  if(glow){if(day&&C!==DAYC){const q=clamp((clock-dayAt)/1.25,0,1),e=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;flood=r0+(cover-r0)*e;R=Math.max(R,flood);if(q>=1){C=DAYC;RA=ramps(C);sunAt=-9;o.day&&o.day();rebuild();return draw()}}
   if(C!==DAYC)glow.style.clipPath=`circle(${R.toFixed(1)}px at ${(ox+X0).toFixed(1)}px ${(oy+Y0).toFixed(1)}px)`} // the lit copy of the words is cut to the same circle, so each letter turns as the light crosses it
  else R=Math.max(R,a<0||a>2.6?0:a<.55?r0+(full-r0)*(1-Math.pow(1-a/.55,3)):a<1.5?full:full*(1-u*u*(3-2*u)));
  cx.beginPath();cx.arc(X0,Y0,r0,0,6.2832);cx.fillStyle=C.well;cx.fill();cx.lineWidth=2;cx.strokeStyle=C.ring;cx.stroke();
  if(C===DAYC&&a>=0&&a<1.4){const q=1-Math.pow(1-a/1.4,2);cx.beginPath();cx.arc(X0,Y0,r0+(Math.max(w,h)*.62-r0)*q,0,6.2832);cx.strokeStyle='#fff3d0';cx.globalAlpha=.85*(1-a/1.4);cx.lineWidth=r0*.55*(1-.6*q);cx.stroke();cx.globalAlpha=1} // by day, firing sends a wave of light outward
  if(C===DAYC&&R>1){cx.beginPath();cx.arc(X0,Y0,R,0,6.2832);cx.fillStyle=C.sun;cx.fill()}
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(base,0,0);
  if(a>=0&&a<1.6&&axP){cx.setTransform(dpr,0,0,dpr,0,0);cx.globalAlpha=Math.exp(-a*2.4);cx.strokeStyle=C.wake;cx.lineWidth=2.4;cx.lineJoin='round';cx.stroke(axP);cx.globalAlpha=1;cx.setTransform(1,0,0,1,0,0)}
  if(C===NIGHTC&&R>1){if(inkOld)shadow();cx.save();cx.setTransform(dpr,0,0,dpr,0,0);cx.beginPath();cx.arc(X0,Y0,R,0,6.2832);cx.clip();if(glow){cx.clearRect(X0-R,Y0-R,2*R,2*R)}else{cx.fillStyle=C.sun;cx.fillRect(X0-R,Y0-R,2*R,2*R)}cx.setTransform(1,0,0,1,0,0);cx.drawImage(ink,0,0);cx.restore()}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.lineCap='round';
  const B=new Map();for(let i=1;i<n;i++){const x=(V[i]-v0)/24;if(x<.05)continue;const q=Math.min(20,(x/1.1*20)|0),z=Math.round(wide(i)*1.3*2)/2,key=q*100+z*2;(B.get(key)||B.set(key,{q,z,l:[]}).get(key)).l.push(i)}
  for(const{q,z,l}of B.values()){cx.beginPath();for(const i of l){const p=D.par[i];cx.moveTo(sx[p],sy[p]);cx.lineTo(sx[i],sy[i])}cx.strokeStyle=RA[q];cx.globalAlpha=.2*Math.min(1,q/6);cx.lineWidth=z*3.4;cx.stroke();cx.globalAlpha=Math.min(1,.35+q/8);cx.lineWidth=z;cx.stroke()}cx.globalAlpha=1;
  for(const e of syn){const g=clock-e.at;if(g<1.5&&g>=0){const k=Math.exp(-g*2.6);cx.globalAlpha=Math.min(1,k*1.6);mark(cx,e,(mode===2?1.55:1)*(1+1.3*k),C.wake)}}cx.globalAlpha=1;
  const f=clock-fallAt;if(f>=0&&f<1.7)for(const e of syn){if(e.live)continue;const u=Math.min(1,Math.max(0,(f-e.k*.5+.3)/1.1));if(u>=1)continue;cx.globalAlpha=1-u;mark(cx,e,1,C.leaf[2],u*u*70*s,u*2.4*(e.k-1))}cx.globalAlpha=1;
  const r=9.5*s;cx.beginPath();cx.arc(X0,Y0,r,0,6.2832);cx.fillStyle=C===NIGHTC&&R>r*1.6?C.ink:C.cream;cx.fill();
  if(tr){const c=tx,W=tr.width,H=tr.height;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);const yy=v=>H*(.88-.8*(v+76)/112);c.beginPath();const m=420;for(let i=0;i<m;i++){const v=hist[hist.length-m+i]??v0,X=W*.985*i/(m-1);i?c.lineTo(X,yy(v)):c.moveTo(X,yy(v))}c.strokeStyle=C.cream;c.lineWidth=2.2*dpr;c.lineJoin='round';c.stroke()}
  if(mvv){const mv=Math.round(V[0]);if(mv!==draw.mv){draw.mv=mv;mvv.textContent=(mv<0?'−':'')+Math.abs(mv)+' mV'}}}
 const put=(X,Y)=>{ring.style.transform=`translate(${X-BR*s}px,${Y-BR*s}px)`;ring.style.width=ring.style.height=2*BR*s+'px'};
 /* a sweep across the crown, for anyone who'd rather watch */
 const PATH=[[-167,-30],[-164,44],[-130,109],[-72,154],[0,170],[72,154],[130,109],[164,44],[167,-30]];
 function sample(){const ev=[],L=11,seen=new Set();for(let k=0;k<=90;k++){const q=k/90*(PATH.length-1),i=Math.min(PATH.length-2,q|0),f=q-i,X=px(PATH[i][0]+(PATH[i+1][0]-PATH[i][0])*f,0),Y=py(PATH[i][1]+(PATH[i+1][1]-PATH[i][1])*f),r=BR*s;for(const e of syn){if(seen.has(e))continue;const a=e.X-X,b=e.Y-Y;if(a*a+b*b<r*r){seen.add(e);ev.push([k/90*L,e])}}}return{ev,n:ev.length,path:PATH}}
 function play(k){if(!k){yaw=.25;rebuild();k=kept=sample()}if(!k.ev.length)return;sim.rest();for(let i=0;i<120;i++)sim.step(0);busy=false;fired=-1;count=0;lastWake=sim.t;for(const e of syn)e.t=-99;replay={ev:k.ev,k:0,t0:sim.t,len:k.ev[k.ev.length-1][0],path:k.path};used=true;tell('Watch the light grow.');
  if(calm){for(let i=0;i<900&&fired<0;i++){step(.0023);clock+=.0023}if(fired>=0)sunAt=clock-1;else if(replay)verdict(false);draw()}}
 function set(m){if(m===mode)return;const was=mode;mode=m;dirty=true;modes.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===m));if(m&&!was)fallAt=clock;setTimeout(()=>play(kept),calm?0:m&&!was?1100:450)}
 modes.forEach(b=>b.addEventListener('click',()=>set(+b.dataset.m)));const go=el('go');go&&go.addEventListener('click',()=>play());
 let over=false,lx=null,ly=0;
 const xy=e=>{const r=cc.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cc.addEventListener('pointerdown',e=>{[lx,ly]=xy(e);over=true;used=true;replay=null;if(e.pointerType!=='mouse')put(lx,ly),ring.classList.add('show')});
 cc.addEventListener('pointermove',e=>{const[X,Y]=xy(e);if(lx!==null&&!replay&&(e.pointerType==='mouse'||e.buttons)){if(dirty)rebuild();const evs=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const q of evs.length?evs:[e]){const[a,b]=xy(q);brush(lx,ly,a,b);lx=a;ly=b}used=used||count>20}lx=X;ly=Y;over=true;if(!replay){put(X,Y);ring.classList.add('show')}});
 for(const t of['pointerleave','pointercancel','pointerup'])cc.addEventListener(t,e=>{if(t==='pointerup'&&e.pointerType==='mouse')return;lx=null;over=false;if(!replay)ring.classList.remove('show')});
 const run=()=>{cancelAnimationFrame(raf);last=0;if(on&&!document.hidden){if(calm){if(dirty)draw()}else raf=requestAnimationFrame(frame)}};
 new ResizeObserver(()=>{if(cc.clientWidth!==w||cc.clientHeight!==h){size();draw()}}).observe(cc);size();draw();
 new IntersectionObserver(e=>{on=e[0].isIntersecting;run()}).observe(cc);document.addEventListener('visibilitychange',run);
 let soon=0;new IntersectionObserver((e,q)=>{clearTimeout(soon);if(e[0].intersectionRatio>(o.at||.6)&&!calm)soon=setTimeout(()=>{q.disconnect();if(!used&&!still)play()},o.wait??900)},{threshold:[o.at||.6]}).observe(cc); // it shows you once, if you stay and haven't tried it yourself
 return{run,sim,syn,play,set,get mode(){return mode},get count(){return count},get fired(){return fired},get day(){return day},sample}}
let cellData=null;const getCell=()=>cellData=cellData||fetch('cell.json').then(r=>{if(!r.ok)throw 0;return r.json()});
function whenNear(host,o,then){if(!host)return;new IntersectionObserver((e,q)=>{if(!e[0].isIntersecting)return;q.disconnect();getCell().then(d=>then(neuronUI(host,d,o))).catch(()=>host.classList.add('off'))},{rootMargin:'900px'}).observe(host)}
