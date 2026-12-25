/* A human neuron, simulated. Cable theory on the traced shape of cell 539542640 (Allen Cell Types Database),
   solved with Hines' method: one sweep in from the tips, one sweep back out. Units: ms, mV, nS, pF.
   Synapses, axial resistivity and channel densities: Eyal et al. 2018 and 2016. */
function Neuron(d,o){
 const n=d.par.length+3,ax=n-3; // plus a 60 um axon in three pieces, where the spike starts
 o=Object.assign({Ra:203,Rm:15000,Cm:.9,F:1.9,El:-72.4,ampa:.88,nmda:1.31,gam:.077,mg:1,nn:.28,naA:4.9,kA:1.9,naS:.33,kS:.3,ENa:50,EK:-85,ms:0,hs:0,dt:.05},o||{});
 const par=new Int16Array(n),C=new Float64Array(n),gl=new Float64Array(n),ga=new Float64Array(n),V=new Float64Array(n).fill(o.El),D=new Float64Array(n),B=new Float64Array(n);
 const a1=new Float64Array(n),a2=new Float64Array(n),n1=new Float64Array(n),n2=new Float64Array(n); // synaptic conductances, rising and falling parts
 const area=Array.from(d.area),half=Array.from(d.half);for(let i=0;i<n;i++)par[i]=i<ax?d.par[i]:i===ax?0:i-1;
 for(let j=0;j<3;j++){area.push(Math.PI*1*20);half.push(10/(Math.PI*.25))}
 const S=.01*o.Ra; // ohm cm to Mohm um: 1 ohm cm = 1e4 ohm um = .01 Mohm um
 for(let i=0;i<n;i++){const F=i<ax&&d.dist[i]>60?o.F:1;C[i]=area[i]*1e-8*o.Cm*F*1e6;gl[i]=area[i]*1e-8/o.Rm*F*1e9;if(i){const p=par[i];ga[i]=1e3/(S*(half[i]+(p?half[p]:0)))}} // pF, nS, nS
 const gna=new Float64Array(n),gk=new Float64Array(n),act=[0,ax,ax+1,ax+2];for(const i of act){gna[i]=(i?o.naA:o.naS)*area[i]*1e-8*1e9;gk[i]=(i?o.kA:o.kS)*area[i]*1e-8*1e9}
 const m=new Float64Array(n),h=new Float64Array(n),k=new Float64Array(n);
 const q=Math.pow(2.3,1.3),lin=(x,s)=>Math.abs(x)<1e-6?s:x/(1-Math.exp(-x/s));
 function gates(i,dt){const v=V[i],x=v+38-o.ms,y=v+66-o.hs,am=.182*lin(x,6),bm=.124*lin(-x,6),ah=.015*lin(-y,6),bh=.015*lin(y,6),ki=1/(1+Math.exp((v-18.7)/-9.7)),kt=4/(1+Math.exp((v+46.56)/-44.14));
  const mi=am/(am+bm),hi=ah/(ah+bh);if(dt===0){m[i]=mi;h[i]=hi;k[i]=ki;return}
  m[i]+=(mi-m[i])*(1-Math.exp(-dt*(am+bm)*q));h[i]+=(hi-h[i])*(1-Math.exp(-dt*(ah+bh)*q));k[i]+=(ki-k[i])*(1-Math.exp(-dt/kt))}
 const peak=(r,f)=>{const t=r*f/(f-r)*Math.log(f/r);return 1/(Math.exp(-t/f)-Math.exp(-t/r))},pa=peak(.3,1.8),pn=peak(8.02,34.99);
 let t=0,ea1,ea2,en1,en2,dt=o.dt;function step0(x){dt=x;ea1=Math.exp(-dt/.3);ea2=Math.exp(-dt/1.8);en1=Math.exp(-dt/8.02);en2=Math.exp(-dt/34.99)}step0(o.dt);
 function rest(){V.fill(o.El);for(const x of[a1,a2,n1,n2])x.fill(0);for(const i of act)gates(i,0);t=0}
 rest();
 return{n,V,par,C,ga,gl,o,ax,act,get t(){return t},rest,setStep:step0,hush(){for(const x of[a1,a2,n1,n2])x.fill(0)},
  fire(i,w=1){a1[i]+=pa*o.ampa*w;a2[i]+=pa*o.ampa*w;n1[i]+=pn*o.nmda*w;n2[i]+=pn*o.nmda*w}, // one synapse at compartment i
  step(I){ // I: current into the cell body, pA
   for(let i=0;i<n;i++){const g=C[i]/dt;D[i]=g+gl[i];B[i]=g*V[i]+gl[i]*o.El}
   for(let i=0;i<ax;i++){const x=a2[i]+n2[i];if(x>1e-9){a1[i]*=ea1;a2[i]*=ea2;n1[i]*=en1;n2[i]*=en2;D[i]+=a2[i]-a1[i]+(n2[i]-n1[i])/(1+Math.exp(-o.gam*V[i])*o.mg*o.nn)}} // both reverse at 0 mV
   for(const i of act){gates(i,dt);const x=gna[i]*m[i]*m[i]*m[i]*h[i],y=gk[i]*k[i];D[i]+=x+y;B[i]+=x*o.ENa+y*o.EK}
   if(I)B[0]+=I;
   for(let i=1;i<n;i++){D[i]+=ga[i];D[par[i]]+=ga[i]}
   for(let i=n-1;i>0;i--){const p=par[i],f=ga[i]/D[i];D[p]-=f*ga[i];B[p]+=f*B[i]}
   V[0]=B[0]/D[0];for(let i=1;i<n;i++)V[i]=(B[i]+ga[i]*V[par[i]])/D[i];t+=dt}}}
if(typeof module!=='undefined')module.exports=Neuron;
