/* Personen erkennen: Umriss mit RobustVideoMatting (PeterL1n, GPL-3.0), Haltung mit YOLO11n-pose (Ultralytics, AGPL-3.0), über onnxruntime-web (MIT). Läuft als Worker, damit die Oberfläche flüssig bleibt.
   Aufruf: erkennung3.js          Grafikchip, sonst Prozessor mit mehreren Kernen
           erkennung3.js?cpu      Prozessor mit mehreren Kernen
           erkennung3.js?cpu&eins Prozessor mit einem Kern
           ...&ok                 Grafikchip wurde auf diesem Gerät schon geprüft */
const Q=self.location.search,LAGER='framelab-ki-1';let GPU=!!self.navigator.gpu&&!Q.includes('cpu'),KERNE=1;
let s=null,hs=null,r=null,alt=null,wx=0,hx=0,art='',zeitAlt=-9,geladen=0,geprueft=true,hGeprueft=true;
// Gedächtnis des Modells: vier Stufen, auf dem Grafikchip bleiben sie gleich dort liegen
const leer=(w,h)=>[[16,2],[20,4],[40,8],[64,16]].map(([k,t])=>new ort.Tensor('float32',new Float32Array(k*(h/t)*(w/t)),[1,k,h/t,w/t])),frei=l=>{if(l)for(const t of l)try{t.dispose()}catch{}};
async function hol(n){ // mit Fortschritt, damit langsames Netz nicht wie ein Absturz aussieht
  let lager=null;try{lager=await caches.open(LAGER);const a=await lager.match(n);if(a){const u=new Uint8Array(await a.arrayBuffer());geladen+=u.length;postMessage({lade:geladen});return u}}catch{}
  const q=await fetch(n);if(!q.ok)throw Error(n+' '+q.status);const L=q.body.getReader(),T=[];let g=0,zu=0;for(;;){const{done,value}=await L.read();if(done)break;T.push(value);g+=value.length;geladen+=value.length;zu+=value.length;if(zu>4e5){zu=0;postMessage({lade:geladen})}}
  const u=new Uint8Array(g);let o=0;for(const t of T){u.set(t,o);o+=t.length}try{await lager?.put(n,new Response(u,{headers:{'Content-Type':'application/octet-stream'}}))}catch{}return u;
}
async function laden(){
  // Erst fragen, ob es den Grafikchip wirklich gibt, dann laden
  if(GPU)try{GPU=!!await self.navigator.gpu.requestAdapter()}catch{GPU=false}
  geprueft=hGeprueft=!GPU||Q.includes('ok');if(!GPU&&!Q.includes('eins')&&self.crossOriginIsolated)KERNE=Math.max(1,Math.min(3,(+(Q.match(/kerne=(\d+)/)||[])[1]||self.navigator.hardwareConcurrency||2)-1));
  importScripts(GPU?'ort.webgpu.min.js':'ort.wasm.min.js');postMessage({umfang:GPU?55.3:40.8});
  ort.env.wasm.numThreads=KERNE;ort.env.wasm.wasmPaths=new URL('./',self.location.href).href;ort.env.logLevel='error';
  const[w,b,h]=await Promise.all([GPU?laufzeit():hol('ort-wasm-simd-threaded.wasm'),hol('umriss2.bin'),hol('haltung.bin')]);ort.env.wasm.wasmBinary=w.buffer;postMessage({lade:geladen});
  art=GPU?'webgpu':'wasm';const wahl={executionProviders:[art],graphOptimizationLevel:'all'};
  // 'basic': Beim Zusammenfassen von Conv und HardSigmoid liefert der Grafikchip sonst ungültige Werte
  s=await ort.InferenceSession.create(b,GPU?{...wahl,graphOptimizationLevel:'basic',preferredOutputLocation:{pha:'cpu',r1o:'gpu-buffer',r2o:'gpu-buffer',r3o:'gpu-buffer',r4o:'gpu-buffer'}}:wahl);postMessage({lade:geladen});hs=await ort.InferenceSession.create(h,wahl);postMessage({lade:geladen});
  await rechne(new Uint8ClampedArray(144*256*4).fill(90),144,256,0,true,1);frei(r);r=null;alt=null;postMessage({bereit:art,kerne:KERNE});
}
/* Die Laufzeit liegt in zwei Teilen, weil der Webspace höchstens 25 MiB je Datei erlaubt */
async function laufzeit(){const[a,b]=await Promise.all([hol('ort-teil1.bin'),hol('ort-teil2.bin')]),u=new Uint8Array(a.length+b.length);u.set(a);u.set(b,a.length);return u}
async function rechne(d,w,h,t,neu,laeufe){
  const n=w*h,x=new Float32Array(n*3);for(let i=0,j=0;i<n;i++,j+=4){x[i]=d[j]/255;x[i+n]=d[j+1]/255;x[i+2*n]=d[j+2]/255}
  // Neuer Verlauf bei Sprung, anderer Größe oder hartem Schnitt im Video
  let diff=0,k=0;if(alt&&w===wx&&h===hx){for(let i=0;i<n;i+=37){diff+=Math.abs(x[i]-alt[i]);k++}diff/=k}
  const frisch=neu||!r||w!==wx||h!==hx||t<zeitAlt-.001||t-zeitAlt>.7||diff>.13;if(frisch){frei(r);r=leer(w,h)}alt=x;wx=w;hx=h;zeitAlt=t;
  const src=new ort.Tensor('float32',x,[1,3,h,w]);let o;
  for(let i=0;i<(laeufe||(frisch?3:1));i++){const v=r;o=await s.run({src,r1i:v[0],r2i:v[1],r3i:v[2],r4i:v[3]});r=[o.r1o,o.r2o,o.r3o,o.r4o];frei(v)}
  const a=o.pha.data,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=a[i]*255;return u;
}
/* Einmal gegenrechnen: liefert der Grafikchip dasselbe wie der Prozessor? Sonst Prozessor nehmen. */
async function pruefen(d,w,h){
  geprueft=true;const G=s,u=await rechne(d,w,h,0,true,1),C=await ort.InferenceSession.create(await hol('umriss2.bin'),{executionProviders:['wasm']});frei(r);r=null;s=C;const c=await rechne(d,w,h,0,true,1);s=G;frei(r);r=null;C.release&&C.release();
  let q=0;for(let i=0;i<u.length;i+=5)q+=Math.abs(u[i]-c[i]);q/=u.length/5*255;postMessage(q<.04?{gpuOk:true}:{gpuFalsch:q});if(q>=.04)throw Error('Grafikchip weicht ab');
}
/* Haltung mehrerer Personen. Das Bild darf jede Größe haben, deren Seiten durch 32 teilbar sind. Ausgabe je Person 17 Punkte in Bildpunkten. */
async function haltung(d,w,h){
  const n=w*h,x=new Float32Array(n*3);for(let i=0,j=0;i<n;i++,j+=4){x[i]=d[j]/255;x[i+n]=d[j+1]/255;x[i+2*n]=d[j+2]/255}
  const lauf=async S=>(await S.run({images:new ort.Tensor('float32',x,[1,3,h,w])}))[S.outputNames[0]],o=await lauf(hs);
  if(!hGeprueft){hGeprueft=true;const C=await ort.InferenceSession.create(await hol('haltung.bin'),{executionProviders:['wasm']}),c=(await lauf(C)).data;C.release&&C.release();let q=0;const N=o.dims[2];for(let i=0;i<N;i++)q=Math.max(q,Math.abs(c[4*N+i]-o.data[4*N+i]));if(!(q<.15)){postMessage({gpuFalsch:q});throw Error('Grafikchip weicht ab')}}
  const a=o.data,N=o.dims[2],k=[];for(let i=0;i<N;i++)if(a[4*N+i]>.35)k.push(i);k.sort((p,q)=>a[4*N+q]-a[4*N+p]);const g=[];
  for(const i of k){const[X,Y,W,H]=[0,1,2,3].map(c=>a[c*N+i]);if(g.every(j=>Math.abs(X-a[j])>.35*a[2*N+j]||Math.abs(Y-a[N+j])>.5*a[3*N+j]))g.push(i);if(g.length>3)break}
  return g.map(i=>Array.from({length:17},(_,p)=>[a[(5+p*3)*N+i],a[(6+p*3)*N+i],a[(7+p*3)*N+i]]));
}
/* Ein einzelner Ausschnitt, ohne das Gedächtnis des laufenden Videos anzufassen */
async function einzeln(d,w,h,laeufe){const R=r,A=alt,X=wx,Y=hx,Z=zeitAlt;r=null;try{return await rechne(d,w,h,0,true,laeufe)}finally{frei(r);r=R;alt=A;wx=X;hx=Y;zeitAlt=Z}}
let kette=laden().catch(e=>{postMessage({fehler:String(e).slice(0,400)});throw e});
onmessage=e=>{const m=e.data;kette=kette.then(async()=>{try{const t1=performance.now();if(m.pose){const l=await haltung(m.d,m.w,m.h);return postMessage({id:m.id,leute:l,art,ms:performance.now()-t1})}if(!geprueft)await pruefen(m.d,m.w,m.h);const t2=performance.now(),u=m.einzeln?await einzeln(m.d,m.w,m.h,m.laeufe):await rechne(m.d,m.w,m.h,m.t,m.neu);postMessage({id:m.id,u,w:m.w,h:m.h,art,ms:performance.now()-t2},[u.buffer])}catch(x){postMessage({id:m.id,fehler:String(x).slice(0,400)})}})};
