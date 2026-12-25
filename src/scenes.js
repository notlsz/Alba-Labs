/* a headline comes up out of the ground word by word, and then its stems take root. The markup is put back when it's done */
function grow(el,gap=70,wait=0){clearTimeout(el.__t);if(el.__src)el.innerHTML=el.__src;el.classList.remove('unborn');if(calm)return;const src=el.__src=el.innerHTML;let i=0;
 (function walk(n){for(const c of[...n.childNodes])if(c.nodeType===3){const f=document.createDocumentFragment();for(const p of c.data.split(/([ \n]+)/)){if(!p)continue;if(/^[ \n]+$/.test(p)){f.append(' ');continue}const s=document.createElement('span');s.className='gw';s.style.animationDelay=i++*gap+wait+'ms';s.textContent=p;f.append(s)}c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})(el);
 el.__t=setTimeout(()=>{el.innerHTML=src;el.__src=null},i*gap+wait+1250)}
if(!calm){const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);grow(e.target)}},{rootMargin:'0px 0px -10% 0px'});for(const h of $$('[data-grow]')){h.classList.add('unborn');io.observe(h)}}

/* day and night don't start at a straight line. Each comes up round, like the sun or the planet's own shadow, and flattens as it fills the screen */
const rounds=$$('[data-round]');
function arc(el,vh){const r=el.getBoundingClientRect(),W=r.width;if(!W)return;const q=clamp((vh-r.top)/vh,0,1),s=.15*Math.min(W,1.5*vh)*(1-ease(clamp(q/.62,0,1)));let c='';if(r.top<vh&&s>.6){const R=(s*s+W*W/4)/(2*s);c=`circle(${R.toFixed(1)}px at 50% ${R.toFixed(1)}px)`}if(el.__c!==c){el.__c=c;el.style.clipPath=c}}

/* the paragraph about the people we build on is read by daylight: it reaches a word, then a name, and the card turns to that person */
const talk=$('.stand .talk'),spoken=[];let readTo=-1,reading='';
function setType(){for(const n of[...talk.childNodes])if(n.nodeType===3){const f=document.createDocumentFragment();for(const p of n.data.split(/( +)/)){if(!p)continue;if(/^ +$/.test(p)){f.append(p);continue}const s=document.createElement('span');s.textContent=p;f.append(s);spoken.push(s)}n.replaceWith(f)}else if(n.nodeType===1){if(n.matches('a'))spoken.push(n);else spoken.push(...n.querySelectorAll('a'),n)}
 talk.classList.add('dawns')}
function read(vh){const r=talk.getBoundingClientRect();if(!r.width||r.top>vh*1.1||r.bottom<-vh*.3)return;const n=Math.round(clamp((vh*.80-r.top)/(r.height+vh*.22),0,1)*spoken.length);if(n===readTo)return;readTo=n;let who='';
 spoken.forEach((w,i)=>{w.classList.toggle('lit',i<n);if(i<n&&w.dataset.src)who=w.dataset.src});if(who&&who!==reading&&innerWidth>960){reading=who;card.setAttribute('aria-live','off');meet(who)}}
if(!calm)setType();
let sq=0;function scenes(){sq=0;if(calm)return;const vh=innerHeight;for(const e of rounds)arc(e,vh);read(vh)}
const scenesSoon=()=>{if(!sq)sq=requestAnimationFrame(scenes)};
addEventListener('scroll',scenesSoon,{passive:true});addEventListener('resize',scenesSoon);

/* a chart draws itself out from the day of diagnosis when you get to it */
if(!calm)for(const b of $$('.bars')){b.classList.add('wait');new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();b.classList.remove('wait')}},{threshold:.35}).observe(b)}

/* the promises: a real neuron stands beside them, and when it fires its light turns them from night to day */
const vowBox=$('#promises');
if(calm)vowBox.classList.add('day');
whenNear(vowBox,{light:vowBox.querySelector('.dawnlight'),at:.5,wait:500,fired(){vowBox.classList.add('dawn');for(const l of vowBox.querySelectorAll('.vowset li')){l.classList.remove('hit');void l.offsetWidth;l.classList.add('hit')}},day(){vowBox.classList.add('day');toneSoon()}},n=>{window.__vow=n});
whenNear($('#cell'),{},n=>{window.__cell=n});

/* one branch, a leaf for every discovery we stand on, oldest first. The gold ones won a Nobel Prize */
const branch=$('#branch');
if(branch){const NS='http://www.w3.org/2000/svg',svg=branch.querySelector('svg'),tag=$('#branch-say'),src=rows0().reverse();let W=0,H=0,L=[],hot=-1,near=null;
 function rows0(){return $$('#lib li').map(r=>({id:r.id,y:r.querySelector('.y').textContent,t:r.querySelector('h3').textContent,by:r.querySelector('.w b').textContent,nobel:r.dataset.k.split(' ').includes('nobel')}))}
 const mk=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e},rnd=(s=>()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)(11);
 function lay(){const w=branch.clientWidth;if(!w||w===W)return;W=w;const lanes=W<940?2:1,per=Math.ceil(src.length/lanes),hh=W<560?84:lanes>1?92:112;H=lanes*hh;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.style.height=H+'px';svg.textContent='';L=[];
  for(let k=0;k<lanes;k++){const part=src.slice(k*per,(k+1)*per),n=part.length,x0=6,x1=W-10,y=x=>k*hh+hh*.52+Math.sin(x/W*5.2+k*1.7)*hh*.075-(x/W-.5)*hh*.08,up=[],dn=[];for(let i=0;i<=60;i++){const x=x0+(x1-x0)*i/60,t=2.6-1.9*i/60;up.push(`${x.toFixed(1)} ${(y(x)-t).toFixed(1)}`);dn.push(`${x.toFixed(1)} ${(y(x)+t).toFixed(1)}`)}
   mk('path',{class:'twig',d:`M${up.join('L')}L${dn.reverse().join('L')}Z`,style:`--k:${k}`},svg);
   part.forEach((r,i)=>{const x=x0+14+(x1-x0-20)*(i+.4)/n,side=i%2?1:-1,a=side<0?26+rnd()*26:154-rnd()*26,z=(W<560?1.04:lanes>1?1.3:1.42)*(.88+.28*rnd()),g=mk('g',{transform:`translate(${x.toFixed(1)} ${y(x).toFixed(1)})`},svg),p=mk('path',{d:LEAF,class:'lf'+(r.nobel?' gold':'')},g);
    p.style.setProperty('--a',a.toFixed(1)+'deg');p.style.setProperty('--z',z.toFixed(3));p.style.setProperty('--d',((k*per+i)*18)+'ms');L.push({r,x,y:y(x),a,z,p})})}
  show(src.findIndex(r=>r.id==='r-kandel'))}
 function show(i){if(i<0||i===hot)return;if(hot>=0&&L[hot])L[hot].p.classList.remove('hot');hot=i;const l=L[i];l.p.classList.add('hot');const r=l.r;tag.innerHTML='';for(const[c,t]of[['b',r.y],['span',r.t+'.'],['i',r.by]]){const e=document.createElement(c);e.textContent=t;tag.append(e)}}
 const find=e=>{const b=svg.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;let k=-1,m=1e9;L.forEach((l,i)=>{const d=Math.abs(l.x-x)+Math.abs(l.y-y)*.35;if(d<m){m=d;k=i}});return[k,x,y]};
 branch.addEventListener('pointermove',e=>{const[k,x,y]=find(e);show(k);if(calm)return;const v=near?clamp((x-near)*1.4,-26,26):0;near=x;for(const l of L){const d=Math.exp(-Math.pow((l.x-x)/70,2)-Math.pow((l.y-y)/90,2));if(d>.02||l.on){l.on=d>.02;l.p.style.setProperty('--b',(v*d).toFixed(1)+'deg')}}});
 branch.addEventListener('pointerleave',()=>{near=null;for(const l of L)if(l.on){l.on=false;l.p.style.setProperty('--b','0deg')}});
 branch.addEventListener('click',e=>{const[k]=find(e);show(k);if(matchMedia('(hover:hover)').matches)location.hash='#'+L[k].r.id});
 new ResizeObserver(lay).observe(branch);lay();if(!calm){branch.classList.add('wait');new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();branch.classList.remove('wait')}},{threshold:.4}).observe(branch)}}

/* the three program pictures are alive too: the same tree, drawn small by the same engine */
const shows=[],P=(o,c)=>{const r={};for(const k in o)r[k]=typeof o[k]==='string'?rgb(o[k]):o[k];r.leafs=c;return r},NEAR={eye:[0,0,1240],at:[0,127,0],shift:[0,0]};
const LIGHTS=[P({sky:'#17492f',soil:'#0d3020',sunC:'#ffbf47',haloC:'#2f7a50',shadeIn:.26,gain:1,deep:.34}),
 P({sky:'#f6fbf1',soil:'#e2efdd',sunC:'#ffd98a',haloC:'#fff0c8',shadeIn:.5,gain:.72,deep:.2},{c0:'#5fb876',c1:'#2f8f52',c2:'#1b6a3c',c3:'#93cf8d',bark:'#6f7d70'}),
 P({sky:'#ffbf47',soil:'#e59a22',sunC:'#fff3cf',haloC:'#ffd47c',shadeIn:.4,gain:.62,deep:.3},{c0:'#3f9a5b',c1:'#1f7a45',c2:'#12522f',c3:'#74bf7d',bark:'#4a4a2c'}),
 P({sky:'#2a6f49',soil:'#174b31',sunC:'#ff9440',haloC:'#3d8c60',shadeIn:.26,gain:1,deep:.34}),
 P({sky:'#0a2418',soil:'#071a12',sunC:'#f4faef',haloC:'#1c4a34',key:.8,shadeIn:.26,gain:1,deep:.34})];
const toward=(c,k,to,dt,v)=>c[k]+=(to-c[k])*(1-Math.exp(-dt*v));
const PLAY={
 ember(c,t,dt){ // five lights on one neuron. The one you point at takes over
  const on=c.inside?Math.min(4,c.x*5|0):t<1.4?-1:Math.floor((t-1.4)/2.4)%5;c.w=c.w||[.2,.2,.2,.2,.2];let sum=0;c.w=c.w.map((v,i)=>{v+=((on<0?.2:i===on?.6:.1)-v)*(1-Math.exp(-dt*4.5));sum+=v;return v});
  let a=0;return c.w.map((v,i)=>{const b=i===4?1:a+v/sum,l=LIGHTS[i],r=[a,b,{key:1,amb:1,...l,...NEAR,soilIn:l.soil,sun:[0,-.432,.43],halo:1,lit:0,gold:.03,sunL:[.9,.7,.3],yaw:-.15+c.turn,pal:l.leafs?(l.pal=l.pal||{...F.colors,...F.hexes(l.leafs)}):null,keep:null,dots:null}];a=b;return r})},
 keel(c,t,dt,h){ // leaves stay only where the light falls
  const X=c.inside?c.x*2-1:.08+.3*Math.sin(.6435-t*.42),Y=c.inside?1-c.y*2:.30+.16*Math.sin(.384+t*.63);if(c.sx===undefined){c.sx=.26;c.sy=.36}toward(c,'sx',X,dt,c.inside?7:3);toward(c,'sy',Y,dt,c.inside?7:3);
  return[[0,1,{...KEEL,...NEAR,sun:[c.sx,c.sy,.215],keep:[1,c.sx,c.sy,.43,.035],yaw:-.15+c.turn,pal:null,dots:null}]]},
 meridian(c,t,dt,h,asp){ // months pass, a sun for each, and the leaves come back
  const q=(t+7.6)%11.5,to=c.inside?c.x*1.04:q<7?q/7:q<10.4?1.04:0;if(c.p===undefined)c.p=1.04;toward(c,'p',to,dt,c.inside?8:q>=10.4?3.5:6);const D=[];
  for(let i=0;i<7;i++){const u=i/6,a=Math.PI*(1-u),k=clamp((c.p-u+.04)*9,0,1),s=k<=0?0:1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);D.push(h*(asp/2+.576*Math.cos(a)),h*(.297+.565*Math.sin(a)),h*(.018+.088*Math.pow(u,1.25))*s)}
  return[[0,1,{...MERI,keep:[2,-.52+1.2*c.p,0,.22,.03],yaw:-.5+c.turn,pal:null,dots:D}]]},
 beam(c,t,dt){ // a shaft of light crosses the night, and leaves are there only while it is
  const to=c.inside?(c.x*2-1)-.06:.16-.42*Math.sin(t*.36);if(c.p===undefined)c.p=.16;toward(c,'p',to,dt,c.inside?6:2.5);const a=c.p-.18,b=c.p+.18;
  return[[0,1,{...NIGHT,eye:[0,0,1180],at:[0,118,0],shift:[.12,0],beam:[a,b,-.16,1],keep:[3,a,b,-.16,.02],yaw:-.15+c.turn,pal:null,dots:null}]]},
 trace(c,t,dt){ // half of it as it was traced, half in leaf. The line between them moves
  const to=c.inside?c.x*2-1:.02+.36*Math.sin(t*.45);if(c.p===undefined)c.p=.02;toward(c,'p',to,dt,c.inside?8:3);
  return[[0,1,{...MOON,eye:[0,0,1290],at:[0,150,0],shift:[0,.0],keep:[2,c.p,0,.02,0],yaw:-.5+c.turn*1.6,pal:null,dots:null}]]},
 synapse(c,t,dt,h,asp,w){c.l=(c.l||0)+dt;const q=c.l%23;F.glass(c.ctx,w,h,w/2-1,pulse(1,q,t),SUNC)}};
const NIGHT={...P({sky:'#0a2418',soil:'#071a12',soilIn:'#071a12',sunC:'#0a2418',haloC:'#0a2418'}),halo:0,sun:[0,-9,.01],lit:1,key:.55,amb:.85,sunL:[.3,.25,.1],shadeIn:1,gain:1,gold:.05,deep:.34};
const MOON={...P({sky:'#0a2418',soil:'#071a12',soilIn:'#071a12',sunC:'#ffbf47',haloC:'#1c5537'}),halo:.7,sun:[0,.08,.36],lit:0,key:.8,amb:.9,sunL:[.9,.7,.3],shadeIn:.11,gain:1,gold:.03,deep:.34},SUNC=rgb('#ffbf47');
const PARTS={bouton:[.44,.40],vesicles:[-.37,.385],cleft:[.36,.0],receptors:[-.17,-.062],spine:[.27,-.24],dendrite:[.03,-.84]};
const KEEL={...P({sky:'#0a2418',soil:'#071a12',sunC:'#f6fbf1',haloC:'#256b48',soilIn:'#e2efdd'}),halo:.9,lit:1,key:.5,amb:.8,sunL:[.2,.2,.1],shadeIn:.26,gain:1,gold:.035,deep:.34};
const MERI={...P({sky:'#2a6f49',soil:'#174b31',soilIn:'#174b31',sunC:'#2a6f49',haloC:'#2a6f49'}),eye:[0,0,1620],at:[0,180,0],shift:[0,-.02],halo:0,sun:[0,-9,.01],lit:0,gold:.1,shadeIn:1,key:1,amb:1,gain:1,sunL:[.9,.7,.3],deep:.34};
let craf=0,beatN=0;
function cards(t){if(!F||calm||scale<1)return;beatN++;for(let i=0;i<shows.length;i++){const c=shows[i];if(!c.seen||!c.el.clientWidth||(c.live&&!c.inside&&(beatN+i)%2))continue; // 30 frames a second is plenty until someone reaches for one
  const d=Math.min(devicePixelRatio||1,2),z=c.kind==='synapse'?1.13:1,w=Math.round(c.el.clientWidth*d*z),h=Math.round(c.el.clientHeight*d*z);if(cv.width<w||cv.height<h){if(act)continue;cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h)}
  if(!c.ctx){const e=document.createElement('canvas');e.setAttribute('aria-hidden','true');c.el.append(e);c.ctx=e.getContext('2d');c.cv=e}if(c.cv.width!==w||c.cv.height!==h){c.cv.width=w;c.cv.height=h}
  const dt=still&&!c.inside?0:c.last?Math.min(.05,(t-c.last)/1000):.016;c.last=t;if(!dt&&c.live)continue;c.t=(c.t||0)+(still?0:dt);toward(c,'turn',.2*Math.sin(c.t*.4)+(c.inside?(c.x-.5)*.5:0),dt,2.5);const T0=F.S.time;F.S.time=5+c.t;const parts=PLAY[c.kind](c,c.t,dt,h,w/h,w);if(parts)F.card(c.ctx,w,h,parts);F.S.time=T0;if(!c.live){c.live=true;c.el.classList.add('live');if(c.kind==='synapse')for(const l of c.el.querySelectorAll('.lab')){const p=PARTS[l.dataset.part];l.style.left=50+p[0]*56.5+'%';l.style.top=50-p[1]*56.5+'%'}}}}
window.__play=(k,w,h,t,keep)=>{const e=document.createElement('canvas'),c={kind:k,inside:false,x:.5,y:.5,turn:0};e.width=cv.width=w;e.height=cv.height=h;c.ctx=e.getContext('2d');F.S.time=5;const q=PLAY[k](c,t,.001,h,w/h,w);if(keep)q[0][2].keep=keep;q&&F.card(c.ctx,w,h,q);return e.toDataURL('image/png')}; // one still, for the version without motion
if(!calm){const see=new IntersectionObserver(es=>{for(const e of es){const c=shows.find(c=>c.el===e.target);c.seen=e.isIntersecting;c.last=0}cast()});
 for(const el of $$('[data-live]')){const c={el,kind:el.dataset.live,seen:false,inside:false,x:.5,y:.5,turn:0},hot=el.closest('a')||el;shows.push(c);see.observe(el);
  const at=e=>{const r=el.getBoundingClientRect();c.x=clamp((e.clientX-r.left)/r.width,0,1);c.y=clamp((e.clientY-r.top)/r.height,0,1)};
  hot.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;at(e);c.inside=true});hot.addEventListener('pointerleave',()=>{c.inside=false})}}
