/* The memory forest. Real human neurons (Allen Cell Types Database) drawn with plain WebGL2.
   Branches are tubes, synapses are leaves. No libraries. */
function Forest(canvas,data,opt){
'use strict';
const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});
if(!gl)return null;
const small=opt.small;
/* ---------- helpers ---------- */
const bytes=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const v3=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const VW=()=>S.size?S.size[0]:canvas.width,VH=()=>S.size?S.size[1]:canvas.height;
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const hexS=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const LIGHT=norm([-0.55,0.78,0.52]);
/* ---------- decode a neuron ---------- */
function decode(c){
 const pos=new Int16Array(bytes(c.p).buffer),rad=bytes(c.r),len=new Uint16Array(bytes(c.l).buffer),d0=new Uint16Array(bytes(c.d).buffer),ap=bytes(c.a);
 const P=[];let o=0;const S=[];
 for(let s=0;s<c.s;s++){const n=len[s],pts=[];let d=d0[s],L=0;
  for(let i=0;i<n;i++){const k=o+i;const p=[pos[k*3]/32767*data.ext,pos[k*3+1]/32767*data.ext,pos[k*3+2]/32767*data.ext];
   if(i){const q=pts[i-1].p;L+=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])}
   pts.push({p,r:rad[k]/20,d:d+L})}
  o+=n;S.push({pts,len:L,ap:ap[s]})}
 return S}
/* ---------- tubes ---------- */
function tubes(S,k,seed){
 const R=rng(seed),V=[],I=[];let vi=0;
 for(const s of S){const pts=s.pts,n=pts.length,sr=s.rnd=R();let N=null;
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)].p,b=pts[Math.min(n-1,i+1)].p,T=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
   if(!N){N=Math.abs(T[1])<.9?cross(T,[0,1,0]):cross(T,[1,0,0])}
   N=norm(v3(N,T,-dot(N,T)));const B=cross(T,N);pts[i].T=T;pts[i].N=N;pts[i].B=B;
   for(let j=0;j<k;j++){const t=j/k*6.28318,c=Math.cos(t),q=Math.sin(t),nn=[N[0]*c+B[0]*q,N[1]*c+B[1]*q,N[2]*c+B[2]*q],r=pts[i].r;
    V.push(pts[i].p[0]+nn[0]*r,pts[i].p[1]+nn[1]*r,pts[i].p[2]+nn[2]*r,nn[0],nn[1],nn[2],pts[i].d,sr,1,r)}
   if(i)for(let j=0;j<k;j++){const j2=(j+1)%k,p=vi-k;I.push(p+j,vi+j,p+j2,p+j2,vi+j,vi+j2)}
   vi+=k}
  const e=pts[n-1];V.push(e.p[0]+e.T[0]*e.r,e.p[1]+e.T[1]*e.r,e.p[2]+e.T[2]*e.r,e.T[0],e.T[1],e.T[2],e.d,sr,1,e.r);
  for(let j=0;j<k;j++)I.push(vi-k+j,vi,vi-k+(j+1)%k);vi++}
 return{V,I}}
function soma(m,r,seg){ // a soft teardrop where trunk and roots meet
 const base=m.V.length/10;for(let a=0;a<=seg;a++)for(let b=0;b<=seg*2;b++){const t=a/seg*Math.PI,f=b/seg*Math.PI;
  const y=Math.cos(t),x=Math.sin(t)*Math.cos(f),z=Math.sin(t)*Math.sin(f),up=y>0?2.5:1.25,w=y>0?1-.62*y*y:1-.2*y*y;
  const n=norm([x,y*.6,z]);m.V.push(x*r*w,y*r*up,z*r*w,n[0],n[1],n[2],0,.5,2,r*.6)}
 for(let a=0;a<seg;a++)for(let b=0;b<seg*2;b++){const i=base+a*(seg*2+1)+b,j=i+seg*2+1;m.I.push(i,i+1,j,j,i+1,j+1)}}
/* ---------- leaves: one instance is [base xyz, dir xyz, rnd, size, path, secRnd, shade, occ] ---------- */
function leaves(S,count,seed,size,spread){
 const R=rng(seed),L=[];let tot=0;const W=S.map(s=>{const w=s.len*(s.pts[0].r>3.4?.05:1)*(s.ap?1:opt.rootShare);tot+=w;return w});
 S.forEach((s,si)=>{const n=Math.round(count*W[si]/tot);for(let q=0;q<n;q++){
  const u=(q+R())/n,x=u*(s.pts.length-1),i=Math.min(s.pts.length-2,x|0),f=x-i,A=s.pts[i],B=s.pts[i+1];
  const d=A.d+(B.d-A.d)*f;if(d<34)continue;
  const p=[0,1,2].map(k=>A.p[k]+(B.p[k]-A.p[k])*f),r=A.r+(B.r-A.r)*f,a=R()*6.28318;
  let D=[0,1,2].map(k=>A.N[k]*Math.cos(a)+A.B[k]*Math.sin(a));
  D=norm(v3(v3(D,A.T,.55*(R()*.9+.1)),[0,1,0],s.ap?.42:-.05));
  const b=v3(p,D,r*.75+spread*Math.pow(R(),1.7)*Math.min(1,.35+1.1/(r+.4)));
  L.push([b[0],b[1],b[2],D[0],D[1],D[2],R(),size*(.72+.62*R()*R()+.12*R()),d,s.rnd,1,1])}});
 return L}
/* light and shade: march the leaf density toward the key light and around each leaf */
function shade(L,V){
 const C=22,m=new Map(),K=(x,y,z)=>(x+512)*1048576+(y+512)*1024+(z+512);
 for(const l of L){const k=K(Math.floor(l[0]/C),Math.floor(l[1]/C),Math.floor(l[2]/C));m.set(k,(m.get(k)||0)+1)}
 const D=(x,y,z)=>m.get(K(Math.floor(x/C),Math.floor(y/C),Math.floor(z/C)))||0;
 const dirs=[[0,1,0],[.8,.4,.3],[-.8,.4,.3],[.3,.4,-.8],[-.3,-.2,.9],[.9,-.3,-.1],[-.9,-.3,-.1],[0,-1,0]].map(norm);
 const lit=(x,y,z)=>{let s=0;for(let i=1;i<9;i++)s+=D(x+LIGHT[0]*C*i,y+LIGHT[1]*C*i,z+LIGHT[2]*C*i)*(1-i*.07);return Math.exp(-s*(opt.shadow||.085))};
 const occ=(x,y,z)=>{let s=0;for(const d of dirs)for(let i=1;i<4;i++)s+=D(x+d[0]*C*i,y+d[1]*C*i,z+d[2]*C*i);return Math.exp(-s*.017)};
 for(const l of L){l[10]=lit(l[0],l[1],l[2]);l[11]=occ(l[0],l[1],l[2])}
 if(V)for(let i=0;i<V.length;i+=10)V[i+8]=(V[i+8]>1.5?2:0)+.35+.65*lit(V[i],V[i+1],V[i+2])*.5+.325*occ(V[i],V[i+1],V[i+2])}
/* a rounded leaf: an almond outline, softly cupped, with smooth normals */
function bud(rows,cols){
 const V=[],I=[],P=(t,a)=>{const w=.5*Math.pow(Math.sin(Math.PI*Math.pow(t,.82)),.78),x=Math.cos(a)*w,z=Math.sin(a)*w*.42;return[x,t*1.5,z+.26*t*t-.55*x*x]};
 for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){const t=.004+.992*r/rows,a=c/cols*6.28318,p=P(t,a),e=.02,d1=[0,1,2].map(k=>P(Math.min(.999,t+e),a)[k]-P(Math.max(.001,t-e),a)[k]),d2=[0,1,2].map(k=>P(t,a+e)[k]-P(t,a-e)[k]);
  let n=norm(cross(d2,d1));if(!isFinite(n[0])||Math.hypot(...n)<.5)n=[0,t>.5?1:-1,0];if(n[0]*Math.cos(a)+n[2]*Math.sin(a)*.5<-.2)n=n.map(v=>-v);V.push(...p,...n)}
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a=r*(cols+1)+c,b=a+cols+1;I.push(a,b,a+1,a+1,b,b+1)}
 return{V,I}}
/* ---------- programs ---------- */
const COMMON=`#version 300 es
precision highp float;
uniform mat4 uVP;uniform vec4 uTree;uniform float uTime,uSway,uPulse,uFront;uniform vec3 uEye;
vec3 place(vec3 p){float c=cos(uTree.w),s=sin(uTree.w);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(uTree.z);s=sin(uTree.z);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);} // turn, then lean
float gust(vec3 b){float g=(.5+.5*sin(b.x*.0125+b.y*.007-uTime*1.3))*(.5+.5*sin(b.z*.011-b.x*.0045+uTime*.43+1.3));return g*g;}
vec3 sway(vec3 p,float ph){float h=max(0.,p.y+40.)/520.;float a=uSway*h*h*3.4;p.x+=uSway*h*h*7.*gust(p);p.x+=a*(sin(uTime*.62+ph)+.45*sin(uTime*1.31+p.y*.006+ph));p.z+=a*.8*cos(uTime*.53+ph*1.7);return p;}
float sq(float x){return x*x;}
float cu(float x){return x*x*x;}
float beat(float path,float r){float sp=.17+.12*r,ph=fract(uTime*sp*.5+r*7.13);float on=step(.62,fract(r*13.7+floor(uTime*sp*.5+r*7.13)*.381));float x=(1.-ph)*720.;return on*uPulse*exp(-sq((path-x)/26.));}
`;
const SKY=`
uniform vec3 uSky,uSoil,uSunC,uHalo,uSoilIn;uniform vec4 uSun;uniform vec3 uHor; // sun: x, y, radius, halo. horizon: y, edge width, how much the disc is daylight
uniform vec4 uBeam;uniform vec3 uRay;uniform vec2 uView; // a shaft of light: left edge, right edge, slant, on
float ray(vec2 f){vec2 n=f/uView*2.-1.;float u=n.x-uBeam.z*n.y,e=2./uView.x;return uBeam.w*smoothstep(uBeam.x-e,uBeam.x+e,u)*(1.-smoothstep(uBeam.y-e,uBeam.y+e,u))*smoothstep(-1.,1.,f.y-uHor.x);}
float disc(float d,float r,float w){return 1.-smoothstep(r-w,r+w,d);}
vec3 back(vec2 f){float d=distance(f,uSun.xy),e=uHor.y,i=disc(d,uSun.z,e);vec3 c=uSky;
 c=mix(c,uHalo,uSun.w*.34*disc(d,uSun.z*1.9,e));c=mix(c,uHalo,uSun.w*.5*disc(d,uSun.z*1.42,e));c=mix(c,uSunC,i);
 return mix(mix(mix(uSoil,mix(uHalo*.82,uSoilIn,smoothstep(.30,.72,uHor.z)),disc(d,uSun.z-3.*step(uHor.z,0.),e)*smoothstep(0.,.30,uHor.z)),c,smoothstep(-e,e,f.y-uHor.x)),uRay,ray(f));}
`;
const FOG=SKY+`
uniform vec4 uFog;uniform float uGain,uDeep,uIn,uVeil;uniform vec2 uCut;uniform vec3 uLs,uSunL;
float inside(){return max(disc(distance(gl_FragCoord.xy,uSun.xy),uSun.z,1.+uSun.z*.03),ray(gl_FragCoord.xy));}
// against the sun things go dark; inside the daylight circle they take on daylight colors
vec3 finish(vec3 c,float dep,float y){float i=inside(),day=i*uHor.z;c*=uGain*mix(1.,uIn,i*(1.-uHor.z)*step(uHor.x,gl_FragCoord.y))*mix(1.,.86,day);
 c=c/(1.+max(c-.72,0.)*.55);c=pow(max(c,0.),vec3(1./2.2));vec3 b=back(gl_FragCoord.xy);
 c=mix(c,b,uDeep*(1.-smoothstep(-14.,2.,y))*(1.-step(uHor.x+2.,gl_FragCoord.y))); // below ground
 float f=clamp((dep-uFog.x)/(uFog.y-uFog.x),0.,1.);f=1.-pow(max(1.-f,0.),1.6);float m=1.-smoothstep(uFog.z,uFog.w,y);m=max(m,1.-smoothstep(uCut.x,uCut.y,gl_FragCoord.y));return mix(c,b,1.-(1.-f)*(1.-m)*(1.-uVeil));}
`;
const vsS=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,1.,1.);}`;
const fsS=`#version 300 es
precision highp float;out vec4 o;`+SKY+`
uniform vec3 uDots[7];uniform float uDotN;
void main(){vec3 c=back(gl_FragCoord.xy);if(uDotN>.5)for(int i=0;i<7;i++)c=mix(c,vec3(1.,.749,.278),disc(distance(gl_FragCoord.xy,uDots[i].xy),uDots[i].z,.8)*smoothstep(-.8,.8,gl_FragCoord.y-uHor.x)*step(.5,uDots[i].z));o=vec4(c,1.);}`;
const vsB=COMMON+`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aD;
uniform vec3 uOff;uniform float uScale;out vec3 vN,vW;out float vB,vO,vY,vG;
void main(){float g=clamp((uFront-aD.x)/70.,0.,1.);g=g*g*(3.-2.*g);vG=step(1.5,aD.z);vec3 p=sway(aP-aN*aD.w*(1.-g),uOff.x*.01);p=place(p)*uScale;vY=p.y;p+=uOff;vW=p;vN=place(aN);vB=beat(aD.x,aD.y);vO=aD.z-2.*vG;gl_Position=uVP*vec4(p,1.);}`;
const fsB=`#version 300 es
precision highp float;in vec3 vN,vW;in float vB,vO,vY,vG;out vec4 o;uniform vec3 uEye,uL,uBark,uGold,uAmb,uKey;`+FOG+`
void main(){vec3 n=normalize(vN),v=normalize(uEye-vW);float d=max(0.,(dot(n,uL)+.32)/1.32);float k=clamp(1.-dot(n,v),0.,1.),fr=k*k*k;
vec3 bk=mix(uBark*mix(1.,.42,inside()*uHor.z),uGold*1.05,vG);vec3 c=bk*(uAmb*(.62+.38*n.y)*mix(.5,1.,vO)+d*d*uKey*mix(.3,1.,vO));c+=vec3(.55,.8,.62)*fr*.16*vO;c+=uSunL*k*k*max(0.,dot(n,uLs)+.45)*.5*vO;c=mix(c,uGold*1.55,clamp(vB,0.,1.)*.92);
o=vec4(finish(c,distance(uEye,vW),vY),1.);}`;
const vsL=COMMON+`
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=3)in vec4 iA;layout(location=4)in vec4 iB;layout(location=5)in vec4 iC;layout(location=6)in vec2 iS;
uniform vec3 uOff;uniform float uScale,uAspect;uniform vec4 uPtr,uWind,uSpark,uKeep;uniform float uKeepBy;out vec3 vN,vW;out float vB,vR,vS,vO,vY,vH,vT;
mat3 rot(vec3 a,float t){float c=cos(t),s=sin(t),k=1.-c;return mat3(c+a.x*a.x*k,a.x*a.y*k+a.z*s,a.x*a.z*k-a.y*s,a.y*a.x*k-a.z*s,c+a.y*a.y*k,a.y*a.z*k+a.x*s,a.z*a.x*k+a.y*s,a.z*a.y*k-a.x*s,c+a.z*a.z*k);}
void main(){vec3 base=iA.xyz,dir=vec3(iA.w,iB.xy);float rnd=iB.z,size=iB.w;
vec3 q=abs(dir.y)<.95?normalize(cross(dir,vec3(0.,1.,0.))):vec3(1.,0.,0.);vec3 r=cross(q,dir);float tw=rnd*6.283;vec3 q2=q*cos(tw)+r*sin(tw);r=cross(q2,dir);
mat3 M=mat3(q2,dir,r);float s=size;vec3 off=vec3(0.);float age=uTime-iS.y;
float air=1.;
bool back1=iS.x>2.5&&age<.3;if(back1||(iS.x>.5&&iS.x<1.5)){if(back1){s*=1.-smoothstep(0.,.3,age);age=30.;}if(base.y<14.)s*=1.-smoothstep(0.,.9,age); // a root's leaf fades in the soil
 else{float r1=fract(rnd*31.),r2=fract(rnd*17.),r3=fract(rnd*7.),pile=1.+30.*r2*r2*exp(-dot(base.xz,base.xz)/30000.),h=base.y-pile,du=1.1+h/235.+1.1*r1,a=clamp(age/du,0.,1.);
 float f=a*(.38+.62*a),sw=sin(a*(4.+5.*r1)*(1.+h/300.)+rnd*20.),e=smoothstep(0.,.18,a)*(1.-smoothstep(.86,1.,a));
 off=vec3((r3-.36)*72.*a+sw*(16.+h*.07)*e,-f*h,(r2-.5)*60.*a+cos(a*6.+rnd*11.)*14.*e);
 vec3 ax=normalize(vec3(r3-.5,.25,r1-.5));M=rot(vec3(0.,0.,1.),sw*.9*e)*rot(ax,a*(3.+5.*r2)+rnd*6.)*M;air=1.-smoothstep(.8,1.,a);}}
else if(iS.x>1.5&&iS.x<2.5){s=0.;}
else if(iS.x>2.5){float a=clamp((age-.3)/.95,0.,1.);float e=1.+2.2*cu(a-1.)+1.2*sq(a-1.);s*=max(0.,e);}
float gr=clamp((uFront-iC.x-40.-90.*rnd)/110.,0.,1.);s*=gr<1.?max(0.,1.+2.4*cu(gr-1.)+1.4*sq(gr-1.)):1.;float back=iS.x>2.5&&!back1?smoothstep(.3,.6,age)*exp(-max(0.,age-1.1)*.55):0.;
float gu=gust(base)*uSway*air;
float wob=uSway*air*.16*sin(uTime*(1.2+rnd)+rnd*40.)+gu*(.62+.4*sin(uTime*(8.+3.*rnd)+rnd*40.));M=rot(q2,wob)*M;off+=vec3(1.,.14,.25)*gu*5.;
vec3 ctr=place(sway(base,uOff.x*.01)+off)*uScale+uOff;vec4 cp=uVP*vec4(ctr,1.);vec2 nd=cp.xy/max(cp.w,1.);vec2 dd=(nd-uPtr.xy)*vec2(uAspect,1.);float hov=uPtr.z*exp(-dot(dd,dd)*26.);vec2 ds=(nd-uSpark.xy)*vec2(uAspect,1.);hov=max(hov,uSpark.z*exp(-dot(ds,ds)*uSpark.w));
s*=1.+.55*hov;if(uKeepBy>.5){float kb=nd.x-uKeep.z*nd.y+(fract(rnd*41.)-.5)*.05,k=uKeepBy>2.5?smoothstep(uKeep.x-.03,uKeep.x+.05,kb)*(1.-smoothstep(uKeep.y-.05,uKeep.y+.03,kb))*smoothstep(-.62,-.5,nd.y):uKeepBy<1.5?1.-smoothstep(uKeep.z-.05,uKeep.z+.03,length((nd-uKeep.xy)*vec2(uAspect,1.))+.05*fract(rnd*41.)):1.-smoothstep(uKeep.x-.10,uKeep.x+.03,nd.x+(fract(rnd*41.)-.5)*uKeep.z);s*=max(k,step(fract(rnd*83.),uKeep.w));}float br=air*exp(-dot(dd,dd)*11.);off+=vec3(uWind.xy*br*(.55+.8*rnd),0.);M=rot(vec3(0.,0.,1.),-uWind.x*br*.022*(.6+.8*fract(rnd*9.)))*M;
vec3 p=place(sway(base,uOff.x*.01)+off+M*(aP*s))*uScale;vY=p.y;p+=uOff;vW=p;vN=place(M*aN);vB=max(beat(iC.x,iC.y),back*.95);vR=rnd;vS=iC.z;vO=iC.w;vH=hov;vT=aP.y;gl_Position=uVP*vec4(p,1.);}`;
const fsL=`#version 300 es
precision highp float;in vec3 vN,vW;in float vB,vR,vS,vO,vY,vH,vT;out vec4 o;uniform vec3 uEye,uL,uGold,uAmb,uKey,uC0,uC1,uC2,uC3,uD0,uD1,uD2,uD3;uniform float uGoldShare;`+FOG+`
void main(){vec3 n=normalize(vN),v=normalize(uEye-vW);if(dot(n,v)<0.)n=-n;float nl=dot(n,uL);float d=max(0.,(nl+.42)/1.42);float r=fract(vR*97.13);
vec3 a=r<.34?uC0:r<.62?uC1:r<.86?uC2:uC3;a=mix(a,r<.34?uD0:r<.62?uD1:r<.86?uD2:uD3,inside()*uHor.z);float g=step(1.-uGoldShare,fract(vR*53.7));a=mix(a,uGold,max(g,clamp(vB*1.2+vH*1.1,0.,1.)));
float sh=mix(.30,1.,vS);vec3 c=a*(uAmb*(.7+.3*n.y)*mix(.4,1.,vO)+d*sh*uKey);
c+=a*a*uKey*max(0.,-nl)*.55*vS; // light through the leaf
vec3 h=normalize(uL+v);c+=vec3(1.,.98,.9)*pow(max(0.,dot(n,h)),26.)*.16*sh;float k=clamp(1.-dot(n,v),0.,1.);c+=vec3(.6,.9,.7)*k*k*k*.13*vO;float fw=max(0.,dot(-v,uLs));fw*=fw*fw;fw*=fw;c+=mix(a,vec3(.35,.8,.2),.35)*uSunL*fw*.5*(.3+.7*vS)*(1.-g);c+=uSunL*k*k*max(0.,dot(n,uLs)+.3)*.35*vO;
c*=mix(.72,1.04,smoothstep(0.,1.1,vT));c+=uGold*(vB*.55+vH*.35);
o=vec4(finish(c,distance(uEye,vW),vY),1.);}`;
// the lens: at noon the sun opens like a microscope on one leaf, a synapse at work. Drawn as distances, so it is sharp at any size
const fsZ=`#version 300 es
precision highp float;out vec4 o;
uniform vec4 uSun,uLens;uniform vec3 uSunC; // uLens: how open, strength of the synapse, seconds into the signal, seconds in all
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cone(vec2 p,vec2 a,vec2 b,float r,float s){vec2 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*min(r.x,r.y)*mix(1.,k,.35);}
float h1(float n){return fract(sin(n*91.17)*4375.85);}
float hump(float x,float a,float b,float c){return smoothstep(a,b,x)*(1.-smoothstep(b,c,x));}
const vec2 V[20]=vec2[20](vec2(0.310,0.447),vec2(0.016,0.377),vec2(0.213,0.282),vec2(0.221,0.390),vec2(0.311,0.342),vec2(-0.162,0.529),vec2(-0.322,0.387),vec2(0.105,0.542),vec2(0.097,0.291),vec2(-0.090,0.360),vec2(-0.030,0.553),vec2(-0.191,0.409),vec2(0.035,0.474),vec2(0.210,0.506),vec2(-0.272,0.480),vec2(-0.082,0.459),vec2(-0.023,0.278),vec2(0.126,0.411),vec2(-0.259,0.302),vec2(-0.151,0.280));
void main(){vec2 p=(gl_FragCoord.xy-uSun.xy)/uSun.z;float r=length(p),px=1.2/uSun.z,op=uLens.x;if(r>op+px)discard;
 float T=uLens.z,g=uLens.y,W=uLens.w;
 vec3 ink=vec3(.063,.212,.141),leaf=vec3(.106,.353,.227),glow=vec3(1.,.957,.80),c=uSunC;
 float w=.012*sin(p.y*3.+W*.7);vec2 q=p+vec2(w,.008*sin(p.x*4.-W*.6));
 // the receiving side: a spine standing on its dendrite. It swells as it is strengthened
 float sw=g*(1.+.07*hump(T,.66,.84,1.3)),top=-.075;
 vec2 hq=q-vec2(.02,top-.155*sw);float head=smax(ell(hq,vec2(.335,.20)*sw),q.y-top,.10);
 float neck=cone(q,vec2(.02,top-.22*sw),vec2(.05,-.80),.066+.03*(sw-.7),.105);
 float den=abs(q.y+.93+.05*sin(q.x*2.2+.6))-.17;float post=smin(smin(head,neck,.14),den,.30);
 // the sending side: an axon comes in from the upper left and ends in a terminal full of vesicles
 vec2 a0=vec2(-1.05,.80),a1=vec2(-.62,.60),a2=vec2(-.25,.47);float ax=smin(cone(q,a0,a1,.085,.08),cone(q,a1,a2,.08,.11),.06);
 float bulb=ell(q-vec2(.0,.36),vec2(.47,.33));float pre=smin(ax,bulb,.16);pre=smax(pre,.075-q.y,.11);
 float s0=clamp(dot(q-a0,normalize(a2-a0)),0.,2.); // distance travelled along the axon
 // vesicles: most wait, three at a time meet the edge, open, and flatten into it
 float ves=1e3,bite=1e3,dots=1e3;
 bool near=q.y<.70&&q.y>.12&&abs(q.x)<.50; // only look for small things where they can be
 if(near)for(int i=0;i<20;i++){float f=float(i);vec2 v=V[i]+.011*vec2(sin(W*(1.1+h1(f))+f*3.),cos(W*(1.3+h1(f+2.))+f));ves=min(ves,length(q-v)-.037-.007*h1(f+5.));}
 bool gap=p.y<.14&&p.y>top-.04;if((near&&q.y<.40)||gap||(q.y<.40&&q.y>0.))for(int i=0;i<3;i++){float f=float(i),x=(f-1.)*.205+.012*sin(f*4.),t0=.33+.055*f,d=smoothstep(.10,t0,T),fu=smoothstep(t0,t0+.07,T),fl=smoothstep(t0+.09,t0+.36,T);
  float y=mix(.30,.139,d)-.020*smoothstep(t0-.03,t0,T)-.085*fl,rr=.043*(1.-.25*fl);ves=min(ves,mix(length(q-vec2(x,y))-rr,1e3,step(.5,fu)));
  if(fu>0.&&fl<1.)bite=min(bite,min(length(q-vec2(x,y))-rr*step(.5,fu),cap(q,vec2(x,y),vec2(x,.03),.030*fu)));
  if(gap)for(int j=0;j<8;j++){float n=f*8.+float(j),go=t0+.05+.13*h1(n),u=clamp((T-go)/(.32+.26*h1(n+3.)),0.,1.);if(T<go||u>=1.)continue;float k=h1(n+1.)-.5;vec2 e=vec2(x+k*.40*sqrt(u)+.016*sin(T*21.+n*2.),mix(.105,top+.014,u*(.75+.25*u)));dots=min(dots,length(p-e)-.0150);}}
 pre=smax(pre,-bite,.035);
 // receptors along the top of the spine: more of them as it grows
 float rec=1e3;int nr=int(3.+7.*clamp((g-.72)/.5,0.,1.)+.5);if(abs(q.y-top)<.07)for(int i=0;i<10;i++){if(i>=nr)break;float x=.02+(float(i)-float(nr-1)*.5)*min(.062,.44*sw/float(nr));rec=min(rec,cap(q,vec2(x,top-.02),vec2(x,top+.020),.0130));}
 #define FILL(d) (1.-smoothstep(-px,px,d))
 #define BAND(x,a) (1.-smoothstep(a-px*1.6,a+px*1.6,abs(x)))
 // the signal is light: a clean band of it runs down the axon, crosses as chemistry, and runs on into the dendrite
 float dn=mix(top-q.y,top+.58+length(q-vec2(.05,-.58)),smoothstep(-.52,-.70,q.y)),wp=BAND(dn-(T-.60)*1.75,.085*smoothstep(.55,.68,T))*step(.55,T);
 float wa=BAND(s0-T*4.4,.12)*step(s0,1.32+.0*T);
 c=mix(c,mix(leaf,glow,wp),FILL(post));c=mix(c,mix(leaf*.72,glow,wp),FILL(rec));
 c=mix(c,mix(ink,glow,wa),FILL(pre));c=mix(c,mix(uSunC,glow,.42),FILL(ves)*FILL(pre+.016));c=mix(c,ink,FILL(dots));
 float edge=1.-smoothstep(op-px,op+px,r);o=vec4(c*edge,edge);}
`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
const PB=prog(vsB,fsB),PL=prog(vsL,fsL),PS=prog(vsS,fsS);let PZ=null;const bare=gl.createVertexArray();
const buf=(t,d,u)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u||gl.STATIC_DRAW);return b};
function meshVAO(m){const a=gl.createVertexArray();gl.bindVertexArray(a);buf(gl.ARRAY_BUFFER,new Float32Array(m.V));[[0,3,0],[1,3,12],[2,4,24]].forEach(([l,c,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,40,o)});
 const big=m.V.length/10>65535;buf(gl.ELEMENT_ARRAY_BUFFER,big?new Uint32Array(m.I):new Uint16Array(m.I));return{a,n:m.I.length,t:big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}}
function leafVAO(b,L,dyn){const a=gl.createVertexArray();gl.bindVertexArray(a);buf(gl.ARRAY_BUFFER,new Float32Array(b.V));[[0,0],[1,12]].forEach(([l,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,o)});
 buf(gl.ARRAY_BUFFER,new Float32Array(L.flat()));[[3,0],[4,16],[5,32]].forEach(([l,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,48,o);gl.vertexAttribDivisor(l,1)});
 const st=new Float32Array(L.length*2),sb=buf(gl.ARRAY_BUFFER,st,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.enableVertexAttribArray(6);gl.vertexAttribPointer(6,2,gl.FLOAT,false,8,0);gl.vertexAttribDivisor(6,1);
 buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(b.I));gl.bindVertexArray(null);return{a,n:b.I.length,c:L.length,st,sb}}
/* ---------- build ---------- */
const cells=data.cells.map(decode);
const hero={S:cells[0]};{const m=tubes(hero.S,small?6:9,11);soma(m,11.5,small?10:16);hero.L=leaves(hero.S,opt.leaves,7,opt.leafSize||6.2,opt.spread||13);shade(hero.L,m.V);hero.mesh=meshVAO(m);
 // which leaves go first: clustered, so whole twigs thin out together
 const R=rng(99);const ord=hero.L.map((l,i)=>[.34*R()+.66*((l[9]*7.7)%1),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);hero.ord=ord;hero.leaf=leafVAO(small?bud(4,6):bud(5,7),hero.L,true)}
const far=cells.slice(1).map((S,i)=>{const m=tubes(S,5,20+i);soma(m,13,8);const L=leaves(S,opt.farLeaves,40+i,11,20);shade(L,m.V);return{mesh:meshVAO(m),leaf:leafVAO(bud(3,4),L,false)}});
gl.bindVertexArray(null);
let small3=null;const mini=()=>small3||(small3=(()=>{const m=tubes(hero.S,5,11);soma(m,11.5,9);const L=leaves(hero.S,4200,7,8.8,13);shade(L,m.V);const o={mesh:meshVAO(m),leaf:leafVAO(bud(3,5),L,false)};gl.bindVertexArray(null);return o})()); // the same tree for small pictures
const close=[];const fine=c=>close[c]||(close[c]=(()=>{const S=cells[c],m=tubes(S,small?6:8,19+c);soma(m,11.5,small?10:14);const L=leaves(S,small?3400:5200,39+c,small?8.6:7.6,14);shade(L,m.V);const o={mesh:meshVAO(m),leaf:leafVAO(bud(4,6),L,false)};gl.bindVertexArray(null);return o})()); // a neuron near enough to need its detail
/* ---------- state ---------- */
const S={time:0,loss:0,lossDone:0,yaw:opt.yaw||0,pulse:1,sway:1,front:9999,ptr:[0,0,0,0],wind:[0,0,0,0],spark:[0,0,0,1],duo:null,lens:null,mini:false,size:null,pal:null,keep:null,dots:null,beam:[0,0,0,0],ray:[1,.886,.627],eye:[0,150,1500],at:[0,120,0],fov:30,shift:[0,0],sky:[.09,.29,.19],soil:[.05,.19,.13],sunC:[1,.75,.28],haloC:[.19,.5,.33],shadeIn:.11,sun:[0,0,.3],halo:1,sunL:[1.5,1.05,.42],deep:.34,cut:-1,lit:0,soilIn:[.886,.937,.867],amb:1,key:1,gain:1,far:99,fog:[1300,3600,-330,-120],gold:.035};
const colors=Object.fromEntries(Object.entries(opt.colors).map(([k,h])=>[k,hex(h)]));
const N=hero.L.length,rank=new Uint32Array(N),down=new Uint8Array(N);hero.ord.forEach((j,i)=>rank[j]=i);
function setLoss(x,now,light){ // leaves really fall and grow, in real time. x: share lost. light: how far daylight has reached, in microns from the cell body
 light=light||0;const k=Math.round(x*N);if(k===S.k0&&light===S.l0)return;const st=hero.leaf.st,cs=Math.cos(S.yaw),sn=Math.sin(S.yaw);S.l0=light;let ch=0,n=0;const span=Math.min(1.1,Math.abs(k-S.k0||0)/N*3);
 for(let i=0;i<N;i++){const r=rank[i];let w=r<k;if(w&&light>0){const l=hero.L[i],a=cs*l[0]+sn*l[2];w=a*a+l[1]*l[1]>light*light}n+=w;if(w==down[i])continue;
  down[i]=w;ch=1;st[i*2]=w?1:3;st[i*2+1]=S.instant?now-99:now+(w?((r*.618)%1)*span:((r*.618)%1)*.45)}
 S.k0=k;S.lossDone=n;if(ch){gl.bindBuffer(gl.ARRAY_BUFFER,hero.leaf.sb);gl.bufferSubData(gl.ARRAY_BUFFER,0,st)}}
function look(eye,at,fov,asp){const z=norm([eye[0]-at[0],eye[1]-at[1],eye[2]-at[2]]),x=norm(cross([0,1,0],z)),y=cross(z,x),f=1/Math.tan(fov*Math.PI/360),n=20,F=S.zfar||9000;
 const fh=norm([-z[0],0,-z[2]]),hz=f*dot(fh,y)/Math.max(.05,-dot(fh,z))-S.shift[1];S.hor=hz;const dx=(S.sun[0]+S.shift[0])*asp/f,dy=(S.sun[1]+S.shift[1])/f;S.ls=norm([0,1,2].map(i=>dx*x[i]+dy*y[i]-z[i]));
 const v=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1],p=[f/asp,0,0,0,0,f,0,0,S.shift[0],S.shift[1],(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0],m=new Float32Array(16);
 for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=p[k*4+r]*v[c*4+k];m[c*4+r]=s}return m}
function common(P,VP){const u=P.u;gl.useProgram(P.p);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform1f(u.uTime,S.time);gl.uniform1f(u.uSway,S.sway);gl.uniform1f(u.uFront,S.front);gl.uniform3fv(u.uEye,S.eye);gl.uniform3fv(u.uL,LIGHT);sky(u);gl.uniform1f(u.uDeep,S.deep);gl.uniform1f(u.uIn,S.shadeIn);gl.uniform2f(u.uCut,(S.cut-.1)*VH(),(S.cut+.06)*VH());gl.uniform3fv(u.uLs,S.ls);gl.uniform3fv(u.uSunL,S.sunL);gl.uniform4fv(u.uFog,S.fog);gl.uniform1f(u.uGain,S.gain);gl.uniform3fv(u.uGold,colors.gold);gl.uniform3fv(u.uAmb,colors.amb.map(v=>v*S.amb));gl.uniform3fv(u.uKey,opt.key.map(v=>v*S.key))}
function sky(u){const w=VW(),h=VH();gl.uniform3fv(u.uSky,S.sky);gl.uniform3fv(u.uSoil,S.soil);gl.uniform3fv(u.uSunC,S.sunC);gl.uniform3fv(u.uHalo,S.haloC);gl.uniform4f(u.uSun,(S.sun[0]*.5+.5)*w,(S.sun[1]*.5+.5)*h,S.sun[2]*h,S.halo);gl.uniform3fv(u.uSoilIn,S.soilIn);gl.uniform4fv(u.uBeam,S.beam);gl.uniform3fv(u.uRay,S.ray);gl.uniform2f(u.uView,w,h);gl.uniform3f(u.uHor,(S.hor*.5+.5)*h,.8,S.lit)}
function draw(){scene();const Z=S.lens;if(!Z||Z[0]<=0)return; // through the lens
 const w=VW(),h=VH(),x=(S.sun[0]*.5+.5)*w,y=(S.sun[1]*.5+.5)*h,r=S.sun[2]*h,q=r*Z[0]+2;PZ=PZ||prog(vsS,fsZ);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.SCISSOR_TEST);gl.scissor(Math.max(0,x-q|0),Math.max(0,y-q|0),Math.ceil(2*q),Math.ceil(2*q));
 gl.useProgram(PZ.p);gl.uniform4f(PZ.u.uSun,x,y,r,0);gl.uniform4fv(PZ.u.uLens,Z);gl.uniform3fv(PZ.u.uSunC,S.sunC);gl.bindVertexArray(bare);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}
function scene(){
 const w=VW(),h=VH(),asp=w/h,col=S.pal||colors,H=S.mini?mini():hero;const VP=look(S.eye,S.at,S.fov,asp);gl.viewport(0,0,w,h);gl.clearColor(S.sky[0],S.sky[1],S.sky[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(PS.p);sky(PS.u);gl.uniform1f(PS.u.uDotN,S.dots?7:0);if(S.dots)gl.uniform3fv(PS.u['uDots[0]'],S.dots);gl.bindVertexArray(bare);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
 common(PB,VP);gl.uniform3fv(PB.u.uBark,col.bark);
 const tree=(P,o,sc,yaw,pul,veil,lean)=>{gl.uniform1f(P.u.uVeil,veil||0);gl.uniform3fv(P.u.uOff,o);gl.uniform1f(P.u.uScale,sc);gl.uniform4f(P.u.uTree,0,0,lean||0,yaw);gl.uniform1f(P.u.uPulse,pul)};
 gl.enable(gl.CULL_FACE);
 if(S.duo)for(const[c,x,z,sc,t,lean]of S.duo){const f=fine(c);tree(PB,[x,0,z],sc,t,S.pulse,0,lean);gl.bindVertexArray(f.mesh.a);gl.drawElements(gl.TRIANGLES,f.mesh.n,f.mesh.t,0)}
 else{tree(PB,[0,0,0],1,S.yaw,S.pulse);gl.bindVertexArray(H.mesh.a);gl.drawElements(gl.TRIANGLES,H.mesh.n,H.mesh.t,0);
 if(!S.mini)for(const[c,x,z,sc,t,ve]of opt.woods.slice(0,S.far)){const f=far[c];tree(PB,[x,0,z],sc,t+S.yaw*.25,0,ve);gl.bindVertexArray(f.mesh.a);gl.drawElements(gl.TRIANGLES,f.mesh.n,f.mesh.t,0)}}
 gl.disable(gl.CULL_FACE);
 common(PL,VP);const u=PL.u;for(const k of['0','1','2','3']){gl.uniform3fv(u['uC'+k],col['c'+k]);gl.uniform3fv(u['uD'+k],col['d'+k])}gl.uniform1f(u.uAspect,asp);
 gl.uniform1f(u.uGoldShare,S.gold);gl.uniform4fv(u.uPtr,S.ptr);gl.uniform4fv(u.uWind,S.wind);gl.uniform4fv(u.uSpark,S.spark);gl.uniform1f(u.uKeepBy,S.keep?S.keep[0]:0);if(S.keep)gl.uniform4fv(u.uKeep,S.keep.slice(1));
 if(S.duo){for(const[c,x,z,sc,t,lean]of S.duo){const f=fine(c);tree(PL,[x,0,z],sc,t,S.pulse,0,lean);gl.bindVertexArray(f.leaf.a);gl.drawElementsInstanced(gl.TRIANGLES,f.leaf.n,gl.UNSIGNED_SHORT,0,f.leaf.c)}gl.bindVertexArray(null);return}
 tree(PL,[0,0,0],1,S.yaw,S.pulse);gl.bindVertexArray(H.leaf.a);gl.drawElementsInstanced(gl.TRIANGLES,H.leaf.n,gl.UNSIGNED_SHORT,0,H.leaf.c);if(S.mini){gl.bindVertexArray(null);return}
 gl.uniform4f(u.uPtr,0,0,0,0);gl.uniform4f(u.uWind,0,0,0,0);gl.uniform4f(u.uSpark,0,0,0,1);gl.uniform1f(u.uGoldShare,.02);
 for(const[c,x,z,sc,t,ve]of opt.woods.slice(0,S.far)){const f=far[c];tree(PL,[x,0,z],sc,t+S.yaw*.25,0,ve);gl.bindVertexArray(f.leaf.a);gl.drawElementsInstanced(gl.TRIANGLES,f.leaf.n,gl.UNSIGNED_SHORT,0,f.leaf.c)}
 gl.bindVertexArray(null)}
/* a small picture, drawn in the corner of the same canvas and copied out before the main scene covers it. parts: [from, to, settings] across its width */
/* the synapse on its own, for the Science page */
function glass(ctx,w,h,r,Z,c){PZ=PZ||prog(vsS,fsZ);gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(PZ.p);gl.uniform4f(PZ.u.uSun,w/2,h/2,r,0);gl.uniform4fv(PZ.u.uLens,Z);gl.uniform3fv(PZ.u.uSunC,c);gl.bindVertexArray(bare);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindVertexArray(null);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);ctx.clearRect(0,0,w,h);ctx.drawImage(canvas,0,canvas.height-h,w,h,0,0,w,h)}
function card(ctx,w,h,parts){const old={...S};for(const[a,b,o]of parts){Object.assign(S,old,{mini:true,size:[w,h],duo:null,lens:null,front:9999,far:0,spark:[0,0,0,1],ptr:[0,0,0,0],wind:[0,0,0,0],cut:-1,fog:[9000,12000,-9000,-8000]},o);gl.enable(gl.SCISSOR_TEST);gl.scissor(Math.round(a*w),0,Math.round(b*w)-Math.round(a*w),h);scene();gl.disable(gl.SCISSOR_TEST)}Object.assign(S,old);ctx.drawImage(canvas,0,canvas.height-h,w,h,0,0,w,h)}
return{S,draw,card,glass,setLoss,gl,fine,hexes:k=>Object.fromEntries(Object.entries(k).map(([a,v])=>[a,hex(v)])),colors,leafCount:hero.L.length}}
