/* Personen freistellen mit RobustVideoMatting (PeterL1n, GPL-3.0) über onnxruntime-web (MIT). Läuft als Worker, damit die Oberfläche flüssig bleibt. */
importScripts('ort.webgpu.min.js');
let s=null,r=null,alt=null,wx=0,hx=0,art='',zeitAlt=-9;
const leer=()=>[0,1,2,3].map(()=>new ort.Tensor('float32',new Float32Array(1),[1,1,1,1]));
async function laden(){
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('./',self.location.href).href;ort.env.logLevel='error';
  /* Die Laufzeit liegt in zwei Teilen, weil der Webspace höchstens 25 MiB je Datei erlaubt */
  const hol=async n=>{const q=await fetch(n);if(!q.ok)throw Error(n+' '+q.status);return new Uint8Array(await q.arrayBuffer())},[t1,t2]=await Promise.all([hol('ort-teil1.bin'),hol('ort-teil2.bin')]),ganz=new Uint8Array(t1.length+t2.length);ganz.set(t1);ganz.set(t2,t1.length);ort.env.wasm.wasmBinary=ganz.buffer;
  const b=await(await fetch('person.bin')).arrayBuffer();
  const probe=async ep=>{const x=await ort.InferenceSession.create(b.slice(0),{executionProviders:[ep],graphOptimizationLevel:'all'});s=x;art=ep;r=leer();await rechne(new Uint8ClampedArray(144*256*4).fill(90),144,256,0,true);return x};
  if(self.navigator.gpu&&!self.location.search.includes('cpu')){try{await probe('webgpu')}catch(e){s=null;console.warn('Grafikkarte nicht nutzbar: '+String(e).slice(0,300))}}
  if(!s)await probe('wasm');
  r=null;alt=null;postMessage({bereit:art});
}
async function rechne(d,w,h,t,neu){
  const n=w*h,x=new Float32Array(n*3);for(let i=0,j=0;i<n;i++,j+=4){x[i]=d[j]/255;x[i+n]=d[j+1]/255;x[i+2*n]=d[j+2]/255}
  // Neuer Verlauf bei Sprung, anderer Größe oder hartem Schnitt im Video
  let diff=0,k=0;if(alt&&w===wx&&h===hx){for(let i=0;i<n;i+=37){diff+=Math.abs(x[i]-alt[i]);k++}diff/=k}
  const frisch=neu||!r||w!==wx||h!==hx||t<zeitAlt-.001||t-zeitAlt>.7||diff>.13;if(frisch)r=leer();alt=x;wx=w;hx=h;zeitAlt=t;
  const src=new ort.Tensor('float32',x,[1,3,h,w]),dr=new ort.Tensor('float32',new Float32Array([1]),[1]);let o;
  for(let i=0;i<(frisch?3:1);i++){o=await s.run({src,r1i:r[0],r2i:r[1],r3i:r[2],r4i:r[3],downsample_ratio:dr});r=[o.r1o,o.r2o,o.r3o,o.r4o]}
  const a=o.pha.data,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=a[i]*255;return u;
}
/* Einmal gegenrechnen: liefert die Grafikkarte dasselbe wie der Prozessor? Sonst Prozessor nehmen. */
let geprueft=false;
async function pruefen(d,w,h){geprueft=true;if(art!=='webgpu')return;const G=s,u=await rechne(d,w,h,0,true);await rechnerCpu();const c=await rechne(d,w,h,0,true);let q=0;for(let i=0;i<u.length;i+=5)q+=Math.abs(u[i]-c[i]);q/=u.length/5*255;const C=s;if(q<.04){s=G;art='webgpu';C.release&&C.release()}else console.warn('Grafikkarte weicht ab: '+q.toFixed(3));r=null}
async function rechnerCpu(){s=await ort.InferenceSession.create(await(await fetch('person.bin')).arrayBuffer(),{executionProviders:['wasm']});art='wasm'}
/* Haltung mehrerer Personen mit YOLO11n-pose (Ultralytics, AGPL-3.0). Eingabe 640 x 640, Ausgabe je Person 17 Punkte. */
let hs=null;
async function haltung(d){
  if(!hs)hs=await ort.InferenceSession.create(await(await fetch('pose.bin')).arrayBuffer(),{executionProviders:[art==='webgpu'?'webgpu':'wasm']});
  const n=409600,x=new Float32Array(n*3);for(let i=0,j=0;i<n;i++,j+=4){x[i]=d[j]/255;x[i+n]=d[j+1]/255;x[i+2*n]=d[j+2]/255}
  const o=(await hs.run({images:new ort.Tensor('float32',x,[1,3,640,640])}))[hs.outputNames[0]],a=o.data,N=o.dims[2],k=[];for(let i=0;i<N;i++)if(a[4*N+i]>.35)k.push(i);k.sort((p,q)=>a[4*N+q]-a[4*N+p]);const g=[];
  for(const i of k){const[X,Y,W,H]=[0,1,2,3].map(c=>a[c*N+i]);if(g.every(j=>Math.abs(X-a[j])>.35*a[2*N+j]||Math.abs(Y-a[N+j])>.5*a[3*N+j]))g.push(i);if(g.length>3)break}
  return g.map(i=>Array.from({length:17},(_,p)=>[a[(5+p*3)*N+i],a[(6+p*3)*N+i],a[(7+p*3)*N+i]]));
}
/* Ein einzelner Ausschnitt, ohne das Gedächtnis des laufenden Videos anzufassen */
async function einzeln(d,w,h){const R=r,A=alt,X=wx,Y=hx,Z=zeitAlt;r=null;try{return await rechne(d,w,h,0,true)}finally{r=R;alt=A;wx=X;hx=Y;zeitAlt=Z}}
let kette=laden().catch(e=>postMessage({fehler:String(e).slice(0,400)}));
onmessage=e=>{const m=e.data;kette=kette.then(async()=>{try{if(m.pose){const t2=performance.now(),l=await haltung(m.d);return postMessage({id:m.id,leute:l,art,ms:performance.now()-t2})}if(!geprueft)await pruefen(m.d,m.w,m.h);const t1=performance.now();const u=m.einzeln?await einzeln(m.d,m.w,m.h):await rechne(m.d,m.w,m.h,m.t,m.neu);postMessage({id:m.id,u,w:m.w,h:m.h,art,ms:performance.now()-t1},[u.buffer])}catch(x){postMessage({id:m.id,fehler:String(x).slice(0,400)})}})};
