/* ---------- one engine, three stages: the opening, the long story and the ending. The canvas goes to whichever you are looking at ---------- */
const cv=$('#forest'),hero=$('#top'),earth=$('#earth'),beats=$('#beats'),lines=$$('#beats span'),tale=$('#tale'),steps=$$('.wood .step'),end=$('#closing');
const hasGL=(()=>{try{return !!document.createElement('canvas').getContext('webgl2')}catch(e){return false}})();
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),ease=t=>t*t*(3-2*t),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
let F=null,act=null,raf=0,last=0,took=[],spent=0,scale=1,odd=0,front=0,cam=null,life=1,ptr=[0,0,0],want=0,skyNow='',wind=[0,0,0,0],push=[0,0];
let still=false,rolled=0,awake=performance.now();const flow=dt=>still&&performance.now()-rolled>1400?0:dt; // when motion is paused, only your own scrolling moves things
addEventListener('scroll',()=>{rolled=performance.now()},{passive:true});
for(const n of['scroll','pointermove','touchstart','keydown'])addEventListener(n,()=>{awake=performance.now()},{passive:true});
function blow(dt){dt=Math.min(.05,dt);for(let i=0;i<2;i++){push[i]*=Math.exp(-dt*7);wind[i+2]+=((push[i]-wind[i])*46-wind[i+2]*5.2)*dt;wind[i]+=wind[i+2]*dt}} // moving the pointer through the crown is a breeze: leaves lean, overshoot, settle

/* the cast list: who is on stage, and who gets the canvas */
const acts=[];
function addAct(box,o){const a={box,seen:false,drawn:false,...o};acts.push(a);if(calm)return a;
 new IntersectionObserver(e=>{a.seen=e[0].isIntersecting;cast()},{rootMargin:o.margin||'0px'}).observe(box);
 new ResizeObserver(()=>{if(act===a){fit();a.fitted&&a.fitted()}}).observe(box);
 const area=o.area||box;area.addEventListener('pointermove',e=>{if(act!==a||e.pointerType==='touch')return;const r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;if(want){push[0]=clamp(push[0]+(x-ptr[0])*70,-26,26);push[1]=clamp(push[1]+(y-ptr[1])*36,-14,14)}ptr[0]=x;ptr[1]=y;want=1});
 area.addEventListener('pointerleave',()=>{if(act===a)want=0});return a}
const REST={duo:null,lens:null,mini:false,size:null,pal:null,keep:null,dots:null,beam:[0,0,0,0],spark:[0,0,0,1],ptr:[0,0,0,0],soilIn:[.886,.937,.867],shadeIn:.11,deep:.34,front:9999,zfar:9000};
function cast(){const a=F&&!document.hidden?acts.find(a=>a.seen&&a.box.clientWidth>0)||null:null;
 if(a!==act){if(act)act.leave&&act.leave();act=a;ptr=[0,0,0];want=0;cam=null;if(a){a.box.prepend(cv);Object.assign(F.S,REST);a.box.classList.add('live');fit();a.fitted&&a.fitted();a.enter&&a.enter()}}
 cancelAnimationFrame(raf);last=0;if(F&&!document.hidden&&(act||shows.some(c=>c.seen)))raf=requestAnimationFrame(loop)}
function fit(){if(!F||!act)return;const w=act.box.clientWidth,h=act.box.clientHeight,d=Math.min(devicePixelRatio||1,2)*scale,m=Math.min(1,Math.sqrt(5.2e6/(w*h*d*d)));cv.width=Math.max(1,Math.round(w*d*m));cv.height=Math.max(1,Math.round(h*d*m));act.drawn=false}
function loop(t){raf=requestAnimationFrame(loop);const busy=act&&act.busy&&act.busy();if(!busy&&performance.now()-awake>9000&&++odd%2)return; // rest when nobody is looking closely
 const real=last?t-last:0,dt=flow(Math.min(.2,real/1000));last=t;cards(t);if(!act||(!dt&&act.drawn))return;act.drawn=true;F.S.time+=dt;act.frame(dt);if(!F)return;F.draw();if(poster){const m=poster;poster=null;m.classList.add('gone');setTimeout(()=>m.remove(),700)}
 // keep it smooth: time the typical frame, and draw less when it falls under about 24 a second
 if(real>0&&!document.hidden){took.push(real);spent+=real;if(took.length>=45||(took.length>4&&spent>1000)){const ms=took.sort((a,b)=>a-b)[took.length>>1];took=[];spent=0;if(ms>42&&performance.now()-awake<8000)lighter(ms)}}}
function lighter(ms){const S=F.S;
 if(ms>130&&(S.far>2||scale>.5)){S.far=2;scale=.5;fit()}
 else if(S.far>5)S.far=5;
 else if(scale>.5){scale*=.78;fit()}
 else if(S.far>2)S.far=2;
 else if(ms>130){cancelAnimationFrame(raf);F=null;flat()}} // no real graphics chip: show the pictures instead

/* One day. Each stop: the hour, the camera, the colors and the sun. The opening plays it by itself, the story lets you scroll it.
   The camera stands at ground level, so every neuron meets the same horizon. */
const DAY='#f6fbf1',GROUND='#e2efdd',F0=3.732;
const TALL=matchMedia('{{TALL}}');
function track(w,h){const tall=TALL.matches,k=tall?Math.min(.94,1.2*w/h):Math.min(1,.62*w/h),eye=Math.min(.315*k,.218),lo=h<700?-60:-165;
 const sq=tall?0:1-clamp((w/h-1.05)/.55,0,1),X=tall?0:.44+.07*sq,shot=(z,y,sx,sy)=>({eye:[0,0,z],at:[0,y,0],shift:[sx,sy],hor:-y/z*F0-sy});
 const base=tall?shot(2380,132,0,-.35):shot(1520,155,-X,.07),near=tall?{eye:[30,0,1050],at:[24,268,0],shift:[0,-.36]}:{eye:[40,0,650],at:[20,250,0],shift:[-.62-.26*sq,.02]},wide=tall?shot(2560,142,0,-.35):shot(1600,163,-X,.07);
 const fog=tall?[2500,6400,lo,lo+170]:[1650,5600,-9000,-8000],fogN=tall?[1100,3600,-9000,-8000]:[700,3200,-9000,-8000];
 const q=(s,c,o)=>[s,[...c.eye,...c.at,...c.shift,...(o.fog||fog),...rgb(o.sky),...rgb(o.soil),...rgb(o.sunC),...rgb(o.haloC),...o.sun,o.halo??1,o.lit||0,o.key??1,o.amb??1,o.glow??1,o.cut??(tall?.4:-.6)]];
 const dawn={sky:'#17492f',soil:'#0d3020',sunC:'#ffbf47',haloC:'#2f7a50',sun:[X,base.hor,.37*k]},noon={fog:fogN,sky:'#2a6f49',soil:tall?'#2a6f49':'#174b31',haloC:'#3d8c60',sunC:'#ffd068',cut:tall?.52:-.6,sun:tall?[.02,.01+2*eye,eye]:[.4+.16*sq,-.04,.37*k*(1-.16*sq)]};
 const night={sky:'#0a2418',soil:'#071a12',sunC:'#ff8a3a',haloC:'#123626',sun:[X,base.hor-.74*k,.33*k],halo:0,key:.42,amb:.76,glow:0};
 return[q(0,base,dawn),q(.3,base,dawn),q(.82,near,noon),q(1.02,near,noon),
  q(1.42,base,{sky:'#1d583a',soil:'#0f3625',sunC:'#ffb244',haloC:'#317a51',sun:[X,base.hor+(tall?.4:.72),.27*k]}),
  q(1.98,base,{sky:'#133f2a',soil:'#0b2b1c',sunC:'#ff9440',haloC:'#256141',sun:[X,base.hor,.33*k],key:.8,amb:.92}),
  q(2.34,base,night),q(2.92,base,night),
  q(3.16,base,{...night,sky:'#10382a',soil:'#0a281b',sunC:'#ffc24a',haloC:'#2f7a50',sun:[X,base.hor,.34*k],halo:.8,key:.8,amb:.9,glow:1}),
  q(3.34,wide,{sky:'#10382a',soil:'#0a281b',sunC:'#ffe6a4',haloC:'#3f9263',sun:[X,wide.hor,.8*k],halo:.9,lit:.72}),
  q(3.62,wide,{sky:'#10382a',soil:'#0a281b',sunC:DAY,haloC:'#3f9263',sun:[X,wide.hor,tall?1.5:2.4],halo:0,lit:1,glow:.4}),
  q(4.1,wide,{sky:DAY,soil:GROUND,sunC:DAY,haloC:DAY,sun:[X,wide.hor,tall?1.5:2.4],halo:0,lit:1,glow:.4})]}
// the forest behind: [cell, x, z, size, turn, veil]. Beside the text on wide screens, above it on tall ones
const woods=()=>TALL.matches?[[0,-780,-1250,1.1,.4,.1],[1,640,-1050,1.12,2.1,0],[2,-330,-2300,1.25,1.2,.2],[3,-1400,-2300,1.3,3,.2],[4,1400,-2100,1.2,.2,.1]]
 :[[0,-900,-1900,1.25,.4,.78],[1,740,-1250,1.12,2.1,0],[2,-300,-2150,1.2,1.2,.3],[3,-1600,-2300,1.3,3,.84],[4,1360,-2000,1.2,.2,0],[5,-2400,-2900,1.35,2.6,.7],[0,380,-2500,1.4,1,0],[1,-1100,-3000,1.5,4,.66],[2,2200,-2900,1.4,2.2,0],[3,1100,-3000,1.5,.7,0]];
let T=null,opt=null;const plant=()=>{const w=act.box.clientWidth,h=act.box.clientHeight;T=track(w,h);if(opt)opt.woods=woods()};
function at(s){let i=0;while(i<T.length-2&&s>T[i+1][0])i++;const a=T[i],b=T[i+1];return mix(a[1],b[1],ease(clamp((s-a[0])/(b[0]-a[0]),0,1)))}
const NOON=.92,STILL=.4,hour=p=>p<NOON?p:Math.max(NOON,p-STILL); // at noon the day stands still while the sun opens as a lens
let lt=0; // seconds the lens has been open
function pulse(o,l,now){const T=l%2.3,c=Math.floor(l/2.3),g=k=>.74+.5*(1-Math.exp(-k*.5));return[o,g(c)+(g(c+1)-g(c))*ease(clamp((T-.66)/.5,0,1)),T,now]} // every signal that crosses leaves the synapse a little stronger
function lens(p,dt,fixed){const o=ease(clamp((p-.70)/.18,0,1))*(1-ease(clamp((p-1.34)/.16,0,1)));if(!o){lt=0;return null}lt=fixed?5.24:lt+dt;return pulse(o,lt,F.S.time)}
function shoot(p,dt,snap){ // point the camera at an hour of the day
 const S=F.S,s=hour(p),g=at(s),k=cam&&!snap?1-Math.exp(-dt*6.5):1;cam=cam?mix(cam,g,k):g;const c=cam;ptr[2]+=(want-ptr[2])*Math.min(1,dt*5);const px=ptr[0]*ptr[2];
 S.eye=[c[0]+px*60,c[1],c[2]];S.at=c.slice(3,6);S.shift=c.slice(6,8);S.fog=c.slice(8,12);S.sky=c.slice(12,15);S.soil=c.slice(15,18);S.sunC=c.slice(18,21);S.haloC=c.slice(21,24);S.sun=c.slice(24,27);S.halo=c[27];S.lit=c[28];S.key=c[29];S.amb=c[30];S.sunL=[.9*c[31],.7*c[31],.3*c[31]];S.cut=c[32];
 S.sun[0]-=px*.03;S.yaw=-.5+.14*Math.sin(S.time*.13)+s*.2;blow(dt);S.wind=wind;S.lens=lens(p,dt,snap);S.ptr=[ptr[0],ptr[1],ptr[2],0];S.gain=.8+.24*life;S.pulse=life;S.gold=.012+.022*life;S.front=9999;return s}
const lossAt=s=>s<1.42||s>3.5?0:.41*Math.pow(clamp((s-1.42)/1.06,0,1),1.35);
function shed(loss,reach,dt){F.setLoss(loss,F.S.time,reach);life+=((1-F.S.lossDone/F.leafCount/.41*.75)-life)*(1-Math.exp(-dt*3))}
function paintBar(c){const k='rgb('+c.map(v=>Math.round(v*255)).join(' ')+')';if(k!==skyNow){skyNow=k;bar.style.setProperty('--sky',k)}}
let soilNow='';function paintGround(c){const k='rgb('+c.map(v=>Math.round(v*255)).join(' ')+')';if(k!==soilNow){soilNow=k;hero.style.setProperty('--ground',k)}}

/* ---------- the opening: three sentences, and the tree acts them out ---------- */
const LEN=[5.4,5,5.4];let reel=-1,reelT=0,queue=.25,held=false,opened=false;
function roll(n){reel=n;reelT=0;beats.classList.toggle('play',n>=0);lines.forEach((l,i)=>{l.classList.toggle('on',i===n);l.style.setProperty('--p',n<0||i>n?'0%':i<n?'100%':'0%')})}
const opening=addAct(earth,{area:hero,fitted:plant,busy:()=>reel>=0||front<1,enter(){F.S.k0=-1;if(opened)queue=1.1;opened=true},leave(){if(reel>=0)roll(-1);if(front>0)front=1},
 frame(dt){let p=0,loss=0,reach=0;
  if(reel<0){if(front>=1&&queue>0){queue-=dt;if(queue<=0)roll(0)}}
  else{reelT+=dt;const n=reel,t=reelT,w=(a,b)=>ease(clamp((t-a)/(b-a),0,1));lines[n].style.setProperty('--p',clamp(t/LEN[n],0,1)*100+'%');
   if(n===0)p=1.12*w(0,1.6);else if(n===1){p=1.3+1.68*w(0,3.4);loss=lossAt(hour(p))}else{p=t<2.1?2.98+.58*w(0,1.9):0;loss=.41;reach=1200*w(.9,3.9)}
   if(t>=LEN[n]&&!held)roll(n<2?n+1:-1)}
  const s=shoot(p,dt),S=F.S;shed(loss,reach,dt);
  if(front<1){front=Math.min(1,front+dt/4);const e=1-Math.pow(1-front,2.6),g=clamp(front/.84,0,1),G=S.front=1250*Math.pow(g,1.7),m=1+1.7*(1-g*g*g)/(1+Math.pow(G/170,2.2));S.eye[2]/=m;S.at[1]/=m; // we begin at one cell body, and draw back only as fast as it grows
   S.sun[1]-=(1-ease(clamp((front-.3)/.56,0,1)))*S.sun[2]*2.1;S.halo*=ease(clamp((front-.34)/.56,0,1));S.sky=S.sky.map(v=>v*(.62+.38*e))}
  paintBar(S.sky);paintGround(S.soil)}});
if(!calm)lines.forEach((l,i)=>{let h=0;l.addEventListener('pointerenter',e=>{if(e.pointerType==='touch'||!F||still)return;h=setTimeout(()=>{held=true;queue=0;if(front<1)front=1;if(reel!==i)roll(i)},160)});l.addEventListener('pointerleave',()=>{clearTimeout(h);held=false});l.addEventListener('click',()=>{if(!F||still)return;queue=0;if(front<1)front=1;roll(i)})});

/* ---------- the long story: the same day, told by scrolling ---------- */
let shown=-2,lit=false,yearNow=-1,told0=0;
$('#years').innerHTML=Array.from({length:18},()=>`<i><svg viewBox="-9 -24 18 25"><path d="${LEAF}"/></svg></i>`).join('');
const yearLeaves=$$('#years i'),events=[[18,'Amyloid shifts in the spinal fluid. Nobody feels a thing.'],[14,'The balance of amyloid tips further.'],[11,'Tau begins to climb.'],[9,'Nerve fibers show signs of damage.'],[8,'The hippocampus, where new memories form, starts to shrink.'],[6,'Thinking and memory begin to slip.'],[0,'Diagnosis. This is where most trials begin.']];
function setYear(y){if(y===yearNow)return;yearNow=y;$('#yr').textContent=y;let t='';for(const[a,b]of events)if(y<=a)t=b;$('#event').textContent=t;yearLeaves.forEach((l,i)=>l.classList.toggle('gone',i>=y))}
const stageBox=$('.wood .stage'),PACE=4/3,pos=()=>clamp(-tale.getBoundingClientRect().top/stageBox.clientHeight*PACE,0,4.1+STILL); // the day in 3.4 screens of scroll
function light(on){if(on===lit)return;lit=on;tale.classList.toggle('lit',on);toneSoon()} // daylight: the words and the menu turn dark
function words(s){const step=s<.36?0:s<1.2?1:s<2.46?2:s<3.04?3:s<3.4||!lit?-1:4;
 if(step!==shown){shown=step;$('.wood .cap').classList.toggle('off',step!==0);steps.forEach((e,i)=>e.classList.toggle('show',i===step));if(step>=0&&told0){const h=steps[step].querySelector('h1,h2,.huge');if(!h.querySelector('#yr'))grow(h,70,220)}told0=1}
 const y=Math.round(18*(1-clamp((s-1.42)/.9,0,1)));if(step<3&&step>=0)setYear(step<2?18:y)}
addAct(stageBox,{fitted:plant,enter(){F.S.k0=-1;front=1;shown=-2},
 frame(dt){const p=pos(),s=shoot(p,dt,still),S=F.S;words(s);shed(lossAt(s),s>3.06?cam[26]*2*cam[2]/F0*ease(clamp((s-3.06)/.16,0,1)):0,dt);
  const cw=cv.width/cv.height,far=Math.hypot((S.sun[0]*.5+.5)*cw,(S.sun[1]*.5+.5)-.9);light(S.lit>.3&&S.sun[2]>far);paintBar(lit?S.sunC:S.sky)}}); // has the light reached the words yet?
setYear(18);

/* ---------- the ending: two neurons lean until they touch, and make the A of a very large Alba ---------- */
const giant=$('.giant'),word=giant.querySelector('.word'),DUO={size:.8,lean:.36,turn:[5.3,2.2]};window.__duo=DUO;let lean=0,metAt=-1,E1=null;
function measure(){const r=end.getBoundingClientRect(),w=word.getBoundingClientRect(),u=w.width/167.88,H=r.height,hy=w.top-r.top+(59-4.7)*u,ax=w.left-r.left+(32-.7)*u,k=u*.103,z=F0*H/2/k,hor=1-2*hy/H,x=ax/r.width*2-1;
 E1={u,hor,x,z,R:16.6*u/H};Object.assign(F.S,{eye:[0,0,z],at:[0,z*.1122,0],shift:[-x,-.1122*F0-hor],fog:[z*4,z*5,-9000,-8000],zfar:z*3})}
const reach=()=>{const r=word.getBoundingClientRect(),v=innerHeight;return ease(clamp((v*1.0-r.top)/Math.max(r.height*1.28,1)*1.1-.1,0,1))};
addAct($('#dusk'),{area:end,margin:'6% 0px',fitted:measure,enter(){lean=reach();metAt=-1;giant.classList.add('alive');F.fine(1);F.fine(5);Object.assign(F.S,{sky:rgb('#17492f'),soil:rgb('#0a2418'),soilIn:rgb('#0a2418'),sunC:rgb('#ffbf47'),haloC:rgb('#2f7a50'),key:1,amb:1,lit:0,cut:-1,gain:1.04,gold:.03,sunL:[1.1,.85,.36]})},leave(){giant.classList.remove('alive')},busy:()=>metAt<0||F.S.time-metAt<3,
 frame(dt){const S=F.S,to=reach();lean=still?to:lean+(to-lean)*(1-Math.exp(-dt*4.2));if(lean>.985){if(metAt<0)metAt=S.time}else if(lean<.93)metAt=-1;
  const m=metAt<0?-1:S.time-metAt,up=ease(clamp(lean*1.25-.1,0,1)),breath=.012*Math.sin(S.time*.5);blow(dt);S.wind=wind;ptr[2]+=(want-ptr[2])*Math.min(1,dt*5);S.ptr=[ptr[0],ptr[1],ptr[2]*.8,0];
  S.spark=[E1.x,E1.hor+2*52*E1.u/end.clientHeight,m<0?0:Math.min(1,m*3.2)*(.34+.66*Math.exp(-m*1.5)+.1*Math.sin(m*1.7)),m<0?90:46+70*Math.exp(-m*3)]; // where they touch, the leaves light up
  S.pulse=m<0?.6:1.25;S.sun=[E1.x,E1.hor-(1-up)*E1.R*2.3,E1.R*(1+(m<0?0:.05*Math.exp(-m*2.2)*Math.sin(Math.min(1,m*2)*3.14)))];S.halo=.25+.75*up;giant.style.setProperty('--g',up.toFixed(3));
  S.duo=[[1,-243,0,DUO.size,DUO.turn[0]+breath*2,-DUO.lean*lean-breath*(1-lean)],[5,247,0,DUO.size,DUO.turn[1]-breath*2,DUO.lean*lean-breath*(1-lean)]]}});

/* reduced motion, or no graphics chip: the same scenes as pictures from the same camera */
function pic(box,n,alt){if(box.querySelector('.still'))return;const m=new Image();m.className='still';m.alt=alt;m.src=`story-${TALL.matches?'p':'w'}${n}.webp`;box.append(m);return m}
const TREE='A real human neuron standing like a tree on a dark green horizon, with the sun rising behind it.';
let poster=null;const late=setTimeout(()=>{if(hasGL&&!calm&&!F&&hero.clientWidth)poster=pic(earth,1,'')},1300); // a slow line or a slow machine sees the finished picture first
function flat(){clearTimeout(late);earth.querySelector('.still')?.remove();document.documentElement.classList.remove('ready');for(const e of $$('[data-live].live,.giant.alive'))e.classList.remove('live','alive');cv.remove();
 hero.classList.add('flat');pic(earth,1,TREE);roll(-1);
 tale.classList.remove('live');tale.classList.add('flat');steps.forEach((s,i)=>{pic(s,i+1,'');s.classList.add('show')});
 if(!$('.dates'))$('#event').insertAdjacentHTML('afterend','<p class="lead">What changes, and how many years before diagnosis.</p><ol class="dates">'+events.map(([y,t])=>`<li><b>${y}</b><span>${t}</span></li>`).join('')+'</ol>')}
window.__day=()=>{front=1;cam=null;F.S.instant=true;F.S.k0=-1}; // skip to where we are in the day, for testing
if(hasGL&&!calm){tale.classList.add('live');
 fetch('forest.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{const small=Math.min(innerWidth,innerHeight)<500;
  opt={small,leaves:small?5200:8200,farLeaves:small?1000:2200,leafSize:small?7:6,spread:15,rootShare:.4,shadow:.16,key:[1.8,1.68,1.22],yaw:-.5,colors:{bark:'#f1f5ea',gold:'#ffb52e',amb:'#54966f',c0:'#c6eec2',c1:'#84d391',c2:'#4fae6b',c3:'#effbdc',d0:'#7fcf8a',d1:'#49ab66',d2:'#268048',d3:'#b9e2a4'},woods:woods()};
  F=Forest(cv,d,opt);if(!F)throw 0;window.__forest=F;if(small)F.S.far=5;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);F=null;flat()});clearTimeout(late);if(poster)front=1;document.documentElement.classList.add('ready');cast()}).catch(()=>{F=null;flat()});
 document.addEventListener('visibilitychange',cast)}else flat();
