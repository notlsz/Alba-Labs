{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),css=n=>getComputedStyle(document.documentElement).getPropertyValue(n);
const resolve=n=>{const i=document.createElement('i');i.style.cssText=`position:absolute;color:var(${n})`;document.body.append(i);const m=getComputedStyle(i).color.match(/[\d.]+/g).map(Number);i.remove();return'#'+m.slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')};
const LEAF='M0 0C5.6-1.6 8.4-7 7.2-13.4C6.6-17 3.6-20.6 0-23C-3.6-20.6-6.6-17-7.2-13.4C-8.4-7-5.6-1.6 0 0Z';

/*STAGE*/

/* ---------- the memory network: a Hopfield net that learns your word ---------- */
const W=72,R=20,N=W*R,nc=$('#net'),nx=nc.getContext('2d'),cut=$('#cut'),boost=$('#boost'),msg=$('#msg'),acc=$('#acc');
const lcg=s=>()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
function raster(word){const q=8,c=document.createElement('canvas');c.width=W*q;c.height=R*q;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.textAlign='center';x.textBaseline='alphabetic';
 let z=132;x.font=`600 ${z}px Onest,sans-serif`;const w=x.measureText(word).width;z=Math.min(132,z*(W-5)*q/w);x.font=`600 ${z}px Onest,sans-serif`;const m=x.measureText(word),h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
 const sc=Math.min(1,(R-3)*q/h);x.translate(W*q/2,R*q/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2*sc);x.scale(sc,sc);x.fillText(word,0,0);
 const d=x.getImageData(0,0,W*q,R*q).data,v=new Int8Array(N);let on=0;for(let r=0;r<R;r++)for(let k=0;k<W;k++){let s=0;for(let a=0;a<q;a++)for(let b=0;b<q;b++)s+=d[((r*q+a)*W*q+k*q+b)*4+3];const o=s/(q*q*255)>.46;v[r*W+k]=o?1:-1;on+=o}return on>8?v:null}
let J=null,Je=null,mask=null,target=null,S=null,vis=new Float32Array(N),netOn=false,nraf=0,dirty=true,f=0,g=1;
function learn(word){const pats=[raster(word)];if(!pats[0])return false;for(const w of['Home','Music','Sunday'])if(w.toLowerCase()!==word.toLowerCase())pats.push(raster(w));
 const P=pats.length,C=pats.map((a,i)=>pats.map((b,j)=>{let s=0;for(let k=0;k<N;k++)s+=a[k]*b[k];return s/N+(i===j?.001:0)}));
 const inv=(m=>{const n=m.length,a=m.map((r,i)=>[...r,...r.map((_,j)=>+(i===j))]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;[a[c],a[p]]=[a[p],a[c]];const d=a[c][c];a[c]=a[c].map(v=>v/d);for(let r=0;r<n;r++)if(r!==c){const k=a[r][c];a[r]=a[r].map((v,j)=>v-k*a[c][j])}}return a.map(r=>r.slice(n))})(C);
 const Q=pats.map((_,a)=>{const q=new Float32Array(N);for(let b=0;b<P;b++)for(let k=0;k<N;k++)q[k]+=inv[a][b]*pats[b][k]/N;return q});
 J=J||new Float32Array(N*N);J.fill(0);for(let i=0;i<N;i++){const o=i*N;for(let a=0;a<P;a++){const s=pats[a][i],q=Q[a];for(let j=0;j<N;j++)J[o+j]+=s*q[j]}J[o+i]=0}
 if(!mask){mask=new Uint8Array(N*N);const r=lcg(7);for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const v=r()*256|0;mask[i*N+j]=mask[j*N+i]=v}}
 target=pats[0];S=S||new Float32Array(N);sever();return true}
function sever(){f=cut.value/100;g=boost.getAttribute('aria-pressed')==='true'?Math.min(4,1/(1-f)):1;Je=Je||new Float32Array(N*N);const th=f*256;for(let i=0;i<N*N;i++)Je[i]=mask[i]>=th?J[i]:0;
 $('#cutv').textContent=cut.value+'%';cut.style.setProperty('--at',(cut.value/98*100).toFixed(1)+'%');$('#left').textContent=Math.round(1036080*(1-f)).toLocaleString('en-US')+' connections'+(f?' left':'');dirty=true}
const beta=2/.25;
function sweep(n){const Q=Je,Z=S;for(let k=0;k<n;k++){const i=Math.random()*N|0,o=i*N;let a=0,b=0,c=0,d=0;for(let j=0;j<N;j+=4){a+=Q[o+j]*Z[j];b+=Q[o+j+1]*Z[j+1];c+=Q[o+j+2]*Z[j+2];d+=Q[o+j+3]*Z[j+3]}const h=a+b+c+d;Z[i]=Math.random()<1/(1+Math.exp(-h*g*beta))?1:-1}}
function smudge(p){for(let i=0;i<N;i++)S[i]=Math.random()<p?-target[i]:target[i]}
function kept(){let a=0,b=0;for(let i=0;i<N;i++){const s=S[i]>0,t=target[i]>0;a+=s&&t;b+=s||t}return b?a/b:0}
const ang=(()=>{const r=lcg(5),a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=(r()-.5)*1.5;return a})(),leafPath=new Path2D(LEAF);
function paint(){const w=nc.width/W,h=nc.height/R,z=w/23*1.12;nx.setTransform(1,0,0,1,0,0);nx.clearRect(0,0,nc.width,nc.height);
 nx.fillStyle='#10603a';nx.globalAlpha=.11;for(let i=0;i<N;i++){if(vis[i]>.9)continue;const x=(i%W+.5)*w,y=((i/W|0)+.5)*h,c=Math.cos(ang[i]),s=Math.sin(ang[i]),k=z*.6;nx.setTransform(c*k,s*k,-s*k,c*k,x-s*11.5*k*-1*-1,y+c*11.5*k);nx.fill(leafPath)}
 nx.fillStyle='#14633b';for(let i=0;i<N;i++){const v=vis[i];if(v<.03)continue;const x=(i%W+.5)*w,y=((i/W|0)+.5)*h,a=ang[i]*(.55+.45*v),c=Math.cos(a),s=Math.sin(a),k=z*(.4+.6*v);nx.globalAlpha=Math.min(1,v*1.4);nx.setTransform(c*k,s*k,-s*k,c*k,x-s*11.5*k,y+c*11.5*k);nx.fill(leafPath)}
 nx.globalAlpha=1}
let told='',tick=0,avg=1;
function report(force){const q=kept();avg+=(q-avg)*(force?1:.12);const p=Math.round(avg*100);acc.textContent=(p>98?100:p)+'%';
 const t=avg>.95?(f>0?(g>1?'Still there, held by what’s left.':'Still there.'):'Learned. It lives in every connection now.'):avg>.72?'Holding on.':avg>.45?'Fraying.':f<.6||(g>1&&f<.88)?'The connections can hold it. It needs a reminder.':'Gone.';
 if(t!==told){told=t;msg.textContent=t}}
function netFrame(){nraf=requestAnimationFrame(netFrame);sweep(N*.55|0);let d=0;for(let i=0;i<N;i++){const t=S[i]>0?1:0,v=vis[i];if(v!==t){const n=v+(t-v)*.2;vis[i]=Math.abs(n-t)<.02?t:n;d++}}if(d||dirty){paint();dirty=false}if(++tick%6===0)report()}
function settle(){if((!calm&&!still)||!Je)return;sweep(N*25);for(let i=0;i<N;i++)vis[i]=S[i]>0?1:0;paint();report(true)}
function netRun(){cancelAnimationFrame(nraf);if(netOn&&S&&!calm&&!still&&!document.hidden)nraf=requestAnimationFrame(netFrame)}
const startNet=()=>{if(S)return;(document.fonts?document.fonts.load('600 100px Onest').catch(()=>{}):Promise.resolve()).then(()=>{if(S)return;learn($('#who').value.trim()||'Grandma');smudge(.3);settle();netRun()})};
new IntersectionObserver(e=>{netOn=e[0].isIntersecting;if(netOn)startNet();netRun()},{rootMargin:'200px'}).observe(nc);
document.addEventListener('visibilitychange',netRun);
$('#ask').addEventListener('submit',e=>{e.preventDefault();const w=$('#who').value.trim();if(!w){$('#who').focus();return}
 cut.value=0;boost.setAttribute('aria-pressed','false');if(learn(w)){for(let i=0;i<N;i++)S[i]=Math.random()<.5?1:-1;for(let i=0;i<N;i++)if(Math.random()<.45)S[i]=target[i];avg=.3;told='';nc.setAttribute('aria-label',`A grid of 1,440 neurons spelling ${w}`);settle();netRun()}});
cut.addEventListener('input',()=>{if(!J)return;sever();settle()});
boost.addEventListener('click',()=>{boost.setAttribute('aria-pressed',boost.getAttribute('aria-pressed')==='true'?'false':'true');if(J){sever();settle()}});
$('#remind').addEventListener('click',()=>{if(!J)return;smudge(.3);dirty=true;settle()});
window.__net={learn,set(c,b){cut.value=c;boost.setAttribute('aria-pressed',String(!!b));sever()},smudge,sweep,kept};

/*SCENES*/

/* the network in the journal's pictures: noise that settles into the word, as the real one does on its page */
function thumbs(){const v=raster('Grandma');if(!v)return;const r=lcg(3),end=v.map(q=>r()<.02?-q:q),from=v.map(()=>r()<.5?1:-1),when=Float32Array.from(v,()=>r()*.8);
 for(const t of $$('.thumbnet')){const c=t.getContext('2d'),w=t.width/(W+6),x0=(t.width-W*w)/2,y0=(t.height-R*w)/2;let k=calm?1:0,h=0,l=0;
  const paint=()=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,t.width,t.height);for(let i=0;i<N;i++){const q=ease(clamp((k-when[i])*5,0,1)),on=((from[i]>0?1:0)*(1-q)+(end[i]>0?1:0)*q),z=w/23*(.68+.44*on),a=ang[i],co=Math.cos(a),s=Math.sin(a);c.globalAlpha=.18+.82*on;c.fillStyle=on>.5?'#f2ab3a':'#a5d8b2';c.setTransform(co*z,s*z,-s*z,co*z,x0+(i%W+.5)*w-s*11.5*z,y0+((i/W|0)+.5)*w+co*11.5*z);c.fill(leafPath)}c.setTransform(1,0,0,1,0,0)},
   go=n=>{const d=l?Math.min(.05,(n-l)/1000):.016;l=n;k=Math.min(1,k+d/1.7);paint();h=k<1?requestAnimationFrame(go):0},play=()=>{if(h)return;k=0;l=0;h=requestAnimationFrame(go)};paint();
  if(calm)continue;new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();play()}},{threshold:.55}).observe(t);(t.closest('a')||t).addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&k>=1)play()})}}
(document.fonts?document.fonts.load('600 100px Onest').catch(()=>{}):Promise.resolve()).then(thumbs);

/* ---------- the people we build on ---------- */
const card=$('#who-card'),names=$$('.talk a[data-src]');
function meet(id,open){const r=$('#r-'+id);names.forEach(b=>b.dataset.src===id?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 card.innerHTML='';const add=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;card.append(e);return e};
 add('div','yr',r.querySelector('.y').textContent);add('h3','',r.querySelector('h3').textContent);add('p','',r.querySelector('p').textContent);add('p','by',r.querySelector('.w b').textContent+'. '+r.querySelector('.w span').textContent+'.');
 const a=add('a','more','Open the source');a.href=r.querySelector('h3 a').href;a.target='_blank';a.rel='noopener';
 const x=add('button','x');x.type='button';x.setAttribute('aria-label','Close');x.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';x.onclick=()=>{card.classList.remove('open');names.find(b=>b.dataset.src===id).focus()};
 card.classList.toggle('open',!!open)}
names.forEach(b=>b.addEventListener('click',e=>{e.preventDefault();card.setAttribute('aria-live','polite');meet(b.dataset.src,true)}));meet(calm?'kandel':'cajal');

/* ---------- research library ---------- */
const rows=$$('#lib li'),chips=$$('.chips button'),places=$$('.from button'),find=$('#find'),count=$('#count');let kind='all',place='';
const text=rows.map(r=>(r.textContent+' '+r.dataset.k).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'"));
function filter(){const q=find.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/’/g,"'").split(/\s+/).filter(Boolean);let n=0;
 rows.forEach((r,i)=>{const ok=(kind==='all'||r.dataset.k.split(' ').includes(kind))&&(!place||r.dataset.p.split(' ').includes(place))&&q.every(w=>text[i].includes(w));r.hidden=!ok;n+=ok});
 chips.forEach(c=>c.setAttribute('aria-pressed',c.dataset.k===kind));places.forEach(c=>c.setAttribute('aria-pressed',c.dataset.p===place));
 count.textContent=n===rows.length?`Showing all ${n}`:n?`Showing ${n} of ${rows.length}${place?' from '+places.find(b=>b.dataset.p===place).textContent.replace(/^the /,'the '):''}`:'Nothing matches. Try another name or idea.'}
chips.forEach(c=>c.addEventListener('click',()=>{kind=c.dataset.k;place='';filter()}));
places.forEach(c=>c.addEventListener('click',()=>{place=place===c.dataset.p?'':c.dataset.p;kind='all';find.value='';filter();if(place){const y=$('.tools').getBoundingClientRect().top+scrollY-72;scrollTo({top:y,behavior:calm?'instant':'smooth'})}}));
find.addEventListener('input',filter);
const clearLib=()=>{kind='all';place='';find.value='';filter()};

/* ---------- science page: chart and synapse labels ---------- */
const marks=[['Amyloid-β42',18],['Aβ42 to Aβ40 ratio',14],['Phosphorylated tau 181',11],['Total tau',10],['Neurofilament light',9],['Hippocampal volume',8],['Thinking and memory',6]];
$('#bars').innerHTML=marks.map(([n,y],i)=>`<li class="${i===marks.length-1?'last':''}"><span>${n}</span><div class="track"><div class="bar" style="width:${(y/18*84).toFixed(1)}%"></div><span class="v">${y} years</span></div></li>`).join('');
const LABELS={{LABELS}};
for(const[k,t,side]of[['bouton','Nerve terminal','r'],['vesicles','Vesicles','l'],['cleft','Synaptic cleft','r'],['receptors','Receptors','l'],['spine','Dendritic spine','r'],['dendrite','Dendrite','r']]){const p=LABELS[k],d=document.createElement('div');d.className='lab '+side;d.style.left=(p[0]*100).toFixed(2)+'%';d.style.top=(p[1]*100).toFixed(2)+'%';d.dataset.part=k;const s=document.createElement('span');s.textContent=t;d.append(s);$('#synfig').append(d)}

/* the big name at the end: its sun comes up, unless the living neurons take the A's place */
if(!calm){giant.classList.add('wait');new IntersectionObserver(e=>{const i=e[0].isIntersecting;giant.classList.toggle('up',i);giant.classList.toggle('wait',!i)},{threshold:.35}).observe(giant)}

/* ---------- header: reads the section beneath it ---------- */
const bar=$('#top-bar'),darks=$$('[data-dark]');let hq=0,lastY=0,away=false;
function tone(){hq=0;const open=sheet.classList.contains('open'),y=scrollY,hit=darks.find(d=>{const r=d.getBoundingClientRect();return r.height&&r.top<=38&&r.bottom>38}),sunlit=hit===vowBox&&vowBox.classList.contains('day'),under=sunlit?null:hit,w=under===hero||under===tale;
 if(open||y<140||y<lastY-3)away=false;else if(y>lastY+3)away=true;lastY=y;bar.classList.toggle('away',away); // out of the way while you read down, back as soon as you turn up
 bar.classList.toggle('solid',y>24&&!open);bar.classList.toggle('on',open||(!!under&&!(under===tale&&lit)));bar.classList.toggle('sky',w&&!open);bar.classList.toggle('fill',open);
 const c=w||open?'transparent':sunlit?'var(--gold)':floor(under);if(c!==barNow){barNow=c;bar.style.setProperty('--bar',c)}}
let barNow='';
function floor(d){let e=d;if(!e){const v=views.find(x=>!x.hidden);e=[...v.children,end].find(x=>{const r=x.getBoundingClientRect();return r.height&&r.top<=38&&r.bottom>38})}
 for(;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor;if(c!=='rgba(0, 0, 0, 0)')return c}return'var(--bg)'} // the menu wears the color of whatever is under it
const toneSoon=()=>{if(!hq)hq=requestAnimationFrame(tone)};
addEventListener('scroll',toneSoon,{passive:true});addEventListener('resize',toneSoon);

/* ---------- pages ---------- */
const views=$$('[data-view]'),links=$$('#nav a,#sheet a'),sheet=$('#sheet'),menu=$('#menu');let first=true;for(const v of views)v.id=v.id||v.dataset.view;
function shut(){sheet.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu');document.body.style.overflow='';toneSoon()}
function route(){let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
 let v=views.find(x=>x.dataset.view===h),a=null;if(!v){a=h&&document.getElementById(h);v=(a&&a.closest('[data-view]'))||views[0];if(a&&a.closest('footer'))a=null}
 if(a&&a.matches('#lib li')&&a.hidden)clearLib();
 for(const x of views)x.hidden=x!==v;document.title=v.dataset.title;const name=v.dataset.view,group=v.dataset.group||name;
 for(const l of links){const t=l.getAttribute('href').slice(1);if(t===group||(t==='top'&&group==='home'))l.setAttribute('aria-current','page');else l.removeAttribute('aria-current')}
 end.classList.toggle('quiet',!['home','science','platform','programs','charter','story'].includes(name));
 shut();card.classList.remove('open');scenesSoon();netRun();
 if(a&&a.id!=='top')a.scrollIntoView({behavior:'instant',block:'start'});else if(!first||h==='top')scrollTo({top:0,behavior:'instant'});
 if(!first&&!a){const t=v.querySelector('h1');if(t){t.focus({preventScroll:true});grow(t)}}
 first=false;tone()}
menu.addEventListener('click',()=>{const o=sheet.classList.toggle('open');menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Open menu');document.body.style.overflow=o?'hidden':'';tone();if(o)sheet.querySelector('a').focus()});
sheet.addEventListener('click',e=>{if(e.target.closest('a'))shut()});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(sheet.classList.contains('open')){shut();menu.focus()}card.classList.remove('open')});
/* between pages: the new one rises */
const rim=document.createElement('i');rim.className='rim';rim.setAttribute('aria-hidden','true');document.body.append(rim);
addEventListener('hashchange',()=>{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}const a=h&&document.getElementById(h),to=views.find(x=>x.dataset.view===h)||(a&&a.closest('[data-view]'))||views[0];
 if(calm||document.hidden||!to.hidden||!document.startViewTransition)return route();
 const vt=document.startViewTransition(()=>{route();rim.style.visibility='visible'});
 vt.ready.then(()=>{const o={duration:780,easing:'cubic-bezier(.45,0,.35,1)',fill:'both'};document.documentElement.animate({clipPath:['circle(0px at 50% 100%)','circle(150vmax at 50% 100%)']},{...o,pseudoElement:'::view-transition-new(root)'});rim.animate({transform:['scale(0)','scale(1)']},{...o,fill:'none'})}).catch(()=>{});
 vt.finished.finally(()=>{rim.style.visibility='hidden'})});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')===location.hash){e.preventDefault();route()}});

/* ---------- application form: checked here, sent nowhere ---------- */
const form=$('#form'),ok=$('#ok');
form.addEventListener('submit',e=>{e.preventDefault();ok.classList.remove('show');if(!form.checkValidity()){form.reportValidity();return}
 ok.textContent=`Thanks, ${$('#fname').value.trim().split(' ')[0]}. This form isn’t connected to an inbox yet, so nothing was sent.`;ok.classList.add('show');form.reset()});
/* pause everything that moves by itself, and start it again */
for(const b of $$('[data-hush]')){if(calm){b.hidden=true;continue}b.addEventListener('click',()=>{still=!still;document.documentElement.classList.toggle('still',still);const w=still?'Play motion':'Pause motion';for(const x of $$('[data-hush]'))if('words'in x.dataset)x.textContent=w;else{x.setAttribute('aria-label',w);x.title=w}if(F)F.S.instant=still;if(still)front=1;if(act)act.drawn=false;netRun();if(still)settle()})}
route();
}
