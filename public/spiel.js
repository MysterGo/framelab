/* Blockfiguren: Aus dem Video wird nur die Bewegung übernommen. Körper, Köpfe und Welt sind genormt und eigene Entwürfe.
   SPIEL.male(ziel, quelle, leute, maske, v, t, laut, ruhig) -> Canvas. leute: [[17 x [x,y,Sicherheit]], ...] in 0..1 */
{
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,f)=>a+(b-a)*f;
window.PALETTEN=[['Farben überspitzt',null],['Konsole bunt',['#14121f','#3a2a4f','#7a2f5c','#c8404a','#f0783c','#ffc04a','#fff2a8','#8fd050','#2f9a58','#1f5f6a','#2a62c0','#45b0ee','#a8e8f2','#ffffff','#a89aa8','#5f5668','#f2b48c','#b87050']],['Blockwelt',['#6aa84a','#4a7f38','#8a6240','#5f4330','#8d8d90','#5c5d63','#35363c','#17181d','#c9b98a','#e6dcb8','#7db4ea','#4a78c8','#b5532f','#d98a3a','#f0e9e0','#e9b08a','#a85a7a','#6d4a9a']],['Handheld grün',['#10241a','#2f5a35','#7ba04a','#d3de8e']],['Neon-Arcade',['#0b0620','#2a0f5a','#7a1fb0','#ff2f9a','#ff7a3c','#ffe14a','#2fe6c8','#2f7bff','#ffffff']]];
const PR=PALETTEN.map(p=>p[1]&&p[1].map(hx)),nah=(p,r,g,b)=>{let m=1e9,z=p[0];for(const q of p){const a=q[0]-r,c=q[1]-g,d=q[2]-b,e=a*a*.9+c*c*1.4+d*d*.7;if(e<m){m=e;z=q}}return z};
const zf=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const mk=()=>{const c=document.createElement('canvas');return[c,c.getContext('2d',{willReadFrequently:true})]};
/* Hält diese Person gerade eine Gitarre? Beide Hände tief und auseinander, keine am Kopf */
window.GITARRE=q=>{const aw=(a,b)=>Math.hypot((q[a][0]-q[b][0])*.5625,q[a][1]-q[b][1]),sy=(q[5][1]+q[6][1])/2,hy=(q[11][1]+q[12][1])/2,ru=Math.abs(hy-sy);return Math.min(aw(9,0),aw(10,0))>ru*.62&&[9,10].every(i=>q[i][1]>sy+ru*.12&&q[i][1]<hy+ru*.35)&&Math.abs(q[9][0]-q[10][0])*.5625>ru*.42?1:0};
window.neuesSpiel=()=>{
const [Z,zx]=mk(),[K,kx]=mk(),[G,gx]=mk(),[A,ax]=mk(),[T,tx]=mk(),[X,xx]=mk();let altSz=-1,spur=[],alt=-9,frisch=0,mver=-1,tKey='';
function welt(q,mk_,v,z,W,H){ // Hintergrund ohne Personen als Blockraster
  const gw=Math.max(8,Math.round(W/z)),gh=Math.max(8,Math.round(H/z)),f=6;K.width=gw*f;K.height=gh*f;kx.drawImage(q,0,0,K.width,K.height);
  if(mk_&&mk_.ok){if(X.width!==mk_.w||X.height!==mk_.h||mver!==mk_.ver){X.width=mk_.w;X.height=mk_.h;const I=xx.createImageData(X.width,X.height),P=mk_.prob;for(let i=0;i<P.length;i++)I.data[i*4+3]=Math.min(255,P[i]*2);xx.putImageData(I,0,0);mver=mk_.ver}
    kx.globalCompositeOperation='destination-out';const r=f*.8;for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])kx.drawImage(X,a,b,K.width,K.height);kx.globalCompositeOperation='source-over'}
  G.width=gw;G.height=gh;gx.imageSmoothingQuality='high';gx.drawImage(K,0,0,gw,gh);const I=gx.getImageData(0,0,gw,gh),d=I.data,N=gw*gh;
  let l=[];for(let i=0;i<N;i++)if(d[i*4+3]<150)l.push(i);
  for(let k=0;k<80&&l.length;k++){const r=[],w=[];for(const i of l){const x=i%gw,y=(i/gw)|0;let s=[0,0,0],c=0;for(const j of[x?i-1:-1,x<gw-1?i+1:-1,y?i-gw:-1,y<gh-1?i+gw:-1])if(j>=0&&d[j*4+3]>=150){s[0]+=d[j*4];s[1]+=d[j*4+1];s[2]+=d[j*4+2];c++}if(c)w.push([i,s[0]/c,s[1]/c,s[2]/c]);else r.push(i)}for(const[i,a,b,c]of w){d[i*4]=a;d[i*4+1]=b;d[i*4+2]=c;d[i*4+3]=255}l=r}
  // Licht ausgleichen, Farben kräftigen, auf Palette setzen
  const m=[1,1,1];let n=1;for(let i=0;i<N;i++){const j=i*4;if(Math.max(d[j],d[j+1],d[j+2])<14)continue;n++;for(let c=0;c<3;c++)m[c]+=d[j+c]}for(let c=0;c<3;c++)m[c]/=n;const mx=Math.max(...m),ne=+v.licht||0,ga=m.map(x=>Math.min(2.8,Math.pow(mx/Math.max(5,x),ne))),L=(m[0]*ga[0]*.3+m[1]*ga[1]*.59+m[2]*ga[2]*.11)/255,e=cl(Math.log(.42)/Math.log(cl(L,.03,.9)),.45,1.1),e2=1+(e-1)*(v.hell??1),sa=+v.spiel1,p=PR[+v.spiel2];
  for(let i=0;i<N;i++){const j=i*4,x=i%gw,y=(i/gw)|0;let c=[0,1,2].map(k=>d[j+k]*ga[k]/255);const g=Math.max(.004,c[0]*.3+c[1]*.59+c[2]*.11),h=Math.pow(g,e2-1);c=c.map(q=>cl(mix(g,q,sa)*h)*255);const no=(zf(x,y)-.5)*26;c=p?nah(p,c[0]+no,c[1]+no,c[2]+no).slice():c.map(q=>Math.round((q+no*.5)/36)*36);const u=1+(zf(x+9,y)-.5)*.10;for(let k=0;k<3;k++)d[j+k]=c[k]*u}
  gx.putImageData(I,0,0);zx.imageSmoothingEnabled=false;zx.drawImage(G,0,0,W,H);
  const zw=W/gw,zh=H/gh;if(zw>=5){const b=Math.max(1,zw*.11);zx.fillStyle='#ffffff2e';for(let y=0;y<gh;y++)zx.fillRect(0,y*zh,W,b);for(let x=0;x<gw;x++)zx.fillRect(x*zw,0,b,H);zx.fillStyle='#0000003a';for(let y=1;y<=gh;y++)zx.fillRect(0,y*zh-b,W,b);for(let x=1;x<=gw;x++)zx.fillRect(x*zw-b,0,b,H)}
}
/* Quader zwischen a und b in Schrägansicht, jede Fläche aus kleinen Farbkacheln */
function quader(a,b,w,tf,farbe,nx,ny,sd){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,u=[dx/l,dy/l],q=[-u[1],u[0]],D=[w*tf*.55,-w*tf*.34],P=(s,t)=>[a[0]+u[0]*l*t+q[0]*w*(s-.5),a[1]+u[1]*l*t+q[1]*w*(s-.5)];
  const E=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>P(s,t)),kc=(c,f)=>`rgb(${c.map(x=>cl(x*f,0,255)|0).join()})`;const mi=[(E[0][0]+E[2][0])/2,(E[0][1]+E[2][1])/2];
  for(let i=0;i<4;i++){const e=E[i],f=E[(i+1)%4],m=[(e[0]+f[0])/2-mi[0],(e[1]+f[1])/2-mi[1]],nn=Math.hypot(...m)||1,o=(m[0]*D[0]+m[1]*D[1])/nn/Math.hypot(...D);if(o<.12)continue;const s=farbe(i===1?.99:i===3?0:.5,i===2?.99:i===0?0:.5,1);kx.fillStyle=kc(s,m[1]<-Math.abs(m[0])*.6?1.22:.66);kx.beginPath();kx.moveTo(...e);kx.lineTo(...f);kx.lineTo(f[0]+D[0],f[1]+D[1]);kx.lineTo(e[0]+D[0],e[1]+D[1]);kx.fill()}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const s=(i+.5)/nx,t=(j+.5)/ny;kx.fillStyle=kc(farbe(s,t,0),.93+.14*zf(i+sd*7,j+sd*13));const e=.02,k=[P(i/nx-e,j/ny-e),P((i+1)/nx+e,j/ny-e),P((i+1)/nx+e,(j+1)/ny+e),P(i/nx-e,(j+1)/ny+e)];kx.beginPath();k.forEach((x,o)=>o?kx.lineTo(...x):kx.moveTo(...x));kx.fill()}
}
function figur(p,nr,anz,v,W,H,laut){
  const k=p.k,m=(a,b)=>[(k[a][0]+k[b][0])/2*W,(k[a][1]+k[b][1])/2*H],pt=i=>[k[i][0]*W,k[i][1]*H],ri=(a,b,f)=>{const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d);return l<1e-3?f:[d[0]/l,d[1]/l]},add=(a,d,l)=>[a[0]+d[0]*l,a[1]+d[1]*l];
  const sch=m(5,6),hue=m(11,12),h=p.h*H*(+v.spiel3||1),U=h/3.55,ko=U*1.12*(+v.spiel4||1),to=U*1.22,be=U*1.12,ar=U*1.12,br=U*.92;
  const lean=ri(hue,sch,[0,-1]),beinL=[ri(pt(11),pt(13),[0,1]),ri(pt(13),pt(15),[0,1])],beinR=[ri(pt(12),pt(14),[0,1]),ri(pt(14),pt(16),[0,1])].map(d=>d);
  for(const B of[beinL,beinR])for(const d of B)if(d[1]<.25&&p.s[13]<.35){d[0]=0;d[1]=1}
  const ab=b=>(b[0][1]+b[1][1])*be/2,fuss=p.f*H,H0=[hue[0],fuss-Math.max(ab(beinL),ab(beinR))],quer=[-lean[1],lean[0]],S0=add(H0,lean,to);
  const re=k[5][0]<k[6][0]?1:-1,sL=add(add(S0,quer,re*-br*.68),lean,-U*.14),sR=add(add(S0,quer,re*br*.68),lean,-U*.14),hL=add(H0,quer,re*-br*.25),hR=add(H0,quer,re*br*.25);
  const eL=add(sL,ri(pt(5),pt(7),[0,1]),ar/2),wL=add(eL,ri(pt(7),pt(9),[0,1]),ar/2),eR=add(sR,ri(pt(6),pt(8),[0,1]),ar/2),wR=add(eR,ri(pt(8),pt(10),[0,1]),ar/2);
  const kl=add(S0,lean,ko*.5),links=anz>1?nr===0:p.git>.5,rechts=anz>1?nr===anz-1:!links,ob=hx(links?v.spielc0:v.spielc1),haar=hx(v.spielc2),hose=hx(v.spielc3),haut=[238,178,138],schuh=[236,236,232],dk=c=>c.map(x=>x*.6);
  const karo=+v.spiel5===3||(+v.spiel5===1&&links)||(+v.spiel5===2&&rechts),stoff=(s,t)=>karo&&((Math.floor(s*6)%3===0)!==(Math.floor(t*8)%3===0))?ob.map(x=>x*.55):karo&&Math.floor(s*6)%3===0?ob.map(x=>x*1.35+20):ob;
  // Schatten
  kx.fillStyle='#0007';kx.beginPath();kx.ellipse(H0[0]+U*.15,fuss+U*.10,U*.95,U*.20,0,0,7);kx.fill();
  const bein=(a,d,s)=>{const kn=add(a,d[0],be/2),fu=add(kn,d[1],be/2),bw=U*.43;quader(a,add(kn,d[0],U*.03),bw,1,()=>hose,3,4,s);quader(kn,fu,bw,1,(q,t)=>t>.7?schuh:hose,3,4,s+1)};
  bein(hR,beinR,1);bein(hL,beinL,3);quader(add(S0,lean,0),H0,br,.62,(s,t)=>t>.93?dk(hose):t<.1&&Math.abs(s-.5)<.2?haut:stoff(s,t),7,9,5+nr);
  const nW=(w)=>Math.hypot(w[0]-kl[0],w[1]-kl[1]),kopfReal=pt(0),mikroL=Math.hypot(pt(9)[0]-kopfReal[0],pt(9)[1]-kopfReal[1])<h*.17,mikroR=Math.hypot(pt(10)[0]-kopfReal[0],pt(10)[1]-kopfReal[1])<h*.17,mik=mikroL||mikroR;
  const yaw=cl(((k[0][0]-(k[3][0]+k[4][0])/2)*W)/(U*.26),-1,1),nick=cl(((k[0][1]-(k[3][1]+k[4][1])/2)*H)/(U*.5),-.6,.6);
  const arm=(s,e,w,sd)=>{const aw=U*.38;quader(s,add(e,[e[0]-s[0],e[1]-s[1]],.04),aw,1,(q,t)=>stoff(q,t*.6),3,4,sd);quader(e,w,aw*.96,1,(q,t)=>karo?(t>.72?haut:stoff(q,t*.6)):haut,3,4,sd+1)};
  const gm=+v.spiel6,git=gm===4||(gm===0&&p.git>.5)||(gm===2&&links)||(gm===3&&rechts);
  const kopf=()=>{const dr=cl((k[0][0]-(k[3][0]+k[4][0])/2)*W/(U*1.6),-.25,.25)+Math.atan2(lean[0],-lean[1])*.8,o=[Math.sin(dr),-Math.cos(dr)],un=add(S0,lean,-U*.02),ob_=add(un,o,ko),ya=yaw*.20;
    const auf=laut>.34?.115:laut>.14?.075:.045,bart=+v.spiel7;
    quader(ob_,un,ko*1.02,.62,(s,t,seite)=>{if(seite)return t<.4?haar:haut;s=1-s;const x=s-ya,y=t-nick*.10;if(y<.20||(y<.36&&(x<.10||x>.90)))return haar;
      for(const c of[.31,.69]){if(Math.abs(x-c)<.10&&y>.43&&y<.56)return Math.abs(x-c-yaw*.05)<.055?[34,30,44]:[250,250,250];if(Math.abs(x-c)<.12&&y>.345&&y<.405)return haar}
      if(Math.abs(x-.5)<.17&&y>.77-auf*.3&&y<.77+auf)return auf>.1?[120,28,40]:[150,70,60];if(bart>0&&y>.66&&y<.72&&Math.abs(x-.5)<.24)return haar;if(bart>1&&y>.72)return haar.map((c,i)=>mix(c,haut[i],.25));if(Math.abs(x-.5)<.07&&y>.55&&y<.65)return haut.map(c=>c*.86);return haut},12,12,9+nr);return un};
  const gitarre=()=>{const gr=p.gr,A0=add(add(S0,lean,-to*.70),[gr[0],gr[1]],-U*.18),hal=add(A0,gr,U*1.75),hz=[196,116,52],q=[-gr[1],gr[0]];
    quader(add(A0,gr,U*.45),hal,U*.13,.8,()=>[92,56,34],2,9,21);quader(hal,add(hal,gr,U*.26),U*.25,.8,()=>[60,38,26],3,3,22);const kr=(c,r,f)=>{kx.fillStyle=f;kx.beginPath();kx.arc(c[0],c[1],r,0,7);kx.fill()};
    for(const[d,f]of[[[U*.10,-U*.06],'#6e3a18'],[[0,0],`rgb(${hz})`]]){kr([A0[0]+d[0],A0[1]+d[1]],U*.50,f);const c=add(A0,gr,U*.46);kr([c[0]+d[0],c[1]+d[1]],U*.37,f)}kr(add(A0,gr,U*.32),U*.14,'#3a2012');quader(add(add(A0,gr,-U*.20),q,-U*.13),add(add(A0,gr,-U*.20),q,U*.13),U*.09,.2,()=>[50,28,18],3,1,23);
    kx.strokeStyle='#f3e6c8';kx.lineWidth=Math.max(1,U*.018);for(const o of[-.05,0,.05]){kx.beginPath();kx.moveTo(...add(add(A0,gr,-U*.20),q,o*U));kx.lineTo(...add(hal,q,o*U*.7));kx.stroke()}};
  const vornL=mikroL||git,vornR=mikroR||git;if(!vornL)arm(sL,eL,wL,11);if(!vornR)arm(sR,eR,wR,13);if(git){gitarre();arm(sL,eL,wL,11);arm(sR,eR,wR,13)}kopf();
  if(mik&&!git){const re_=mikroR,s=re_?sR:sL,mund=add(kl,lean,-ko*.27),ha=[mund[0]+(s[0]>kl[0]?1:-1)*U*.30+yaw*U*.12,mund[1]+U*.20],mi=[(s[0]+ha[0])/2,(s[1]+ha[1])/2],d=Math.hypot(ha[0]-s[0],ha[1]-s[1]),b=Math.sqrt(Math.max(0,ar*ar/4-d*d/4)),aus=s[0]>kl[0]?1:-1,e=[mi[0]+aus*b*.8+aus*U*.1,mi[1]+b*.6+U*.12];
    arm(s,e,ha,re_?13:11);const r=ri(ha,[mund[0]+yaw*U*.1,mund[1]],[0,-1]);quader(add(ha,r,-U*.12),add(ha,r,U*.24),U*.13,.7,()=>[40,40,48],2,4,31);quader(add(ha,r,U*.24),add(ha,r,U*.42),U*.21,.8,()=>[150,152,160],3,3,32)}
}
function verfolgen(leute,t,ruhig){ // Personen über die Zeit glätten
  const dt=t-alt,neu=ruhig||dt<-.001||dt>.5;alt=t;const f=neu?1:1-Math.exp(-Math.max(dt,.001)*17),lg=neu?1:1-Math.exp(-Math.max(dt,.001)*3),frei=[...spur],erg=[];let dazu=0;
  for(const q of leute){const hu=[(q[11][0]+q[12][0])/2,(q[11][1]+q[12][1])/2],sh=[(q[5][0]+q[6][0])/2,(q[5][1]+q[6][1])/2],kopf=Math.min(...[0,1,2,3,4].map(i=>q[i][1])),fu=Math.max(q[15][1],q[16][1]),ru=Math.abs(hu[1]-sh[1]),fs=Math.min(q[15][2],q[16][2]),ho=cl(fs>.3?(fu-kopf)*1.12:ru*3.5,ru*2.9,ru*4.1),fe=fs>.3?fu+ho*.02:hu[1]+ru*1.85;
    const aw=(a,b)=>Math.hypot((q[a][0]-q[b][0])*.5625,q[a][1]-q[b][1]),nahKopf=Math.min(aw(9,0),aw(10,0))<ho*.17,tief=[9,10].every(i=>q[i][1]>sh[1]+ru*.12&&q[i][1]<hu[1]+ru*.35),spann=Math.abs(q[9][0]-q[10][0])*.5625,gr=q.git??(!nahKopf&&tief&&spann>ru*.42?1:0);
    const A=q[9],B=q[10],mi=sh[0],fern=Math.abs(A[0]-mi)>Math.abs(B[0]-mi)?A:B,nah_=fern===A?B:A;let r=[(fern[0]-nah_[0])*.5625,fern[1]-nah_[1]],l=Math.hypot(...r)||1;r=[r[0]/l,r[1]/l];
    const lage=(v,z)=>{if(v[0]*z<0)v=[-v[0],-v[1]];const x=Math.max(.72,Math.abs(v[0]))*z,y=cl(v[1],-.62,.12),n=Math.hypot(x,y);return[x/n,y/n]};let zei=q.gs||0;
    let b=null,m=.16;for(const s of frei){const d=Math.hypot(s.hu[0]-hu[0],s.hu[1]-hu[1])+Math.abs(s.h-ho)*.5;if(d<m){m=d;b=s}}
    zei=zei||(b?Math.sign(b.gr[0]):0)||Math.sign(r[0])||1;r=lage(r,zei);if(!b||neu){dazu++;b={k:q.map(x=>[x[0],x[1]]),s:q.map(x=>x[2]),hu,h:ho,f:fe,git:gr,gr:r}}else{frei.splice(frei.indexOf(b),1);b.k=b.k.map((x,i)=>q[i][2]>.2?[mix(x[0],q[i][0],f),mix(x[1],q[i][1],f)]:[x[0]+(hu[0]-b.hu[0])*f,x[1]+(hu[1]-b.hu[1])*f]);b.s=q.map(x=>x[2]);b.hu=hu;b.h=mix(b.h,ho,lg);b.f=mix(b.f,fe,f*.6);b.git=mix(b.git,gr,lg);b.gr=Math.sign(b.gr[0])===zei?lage([mix(b.gr[0],r[0],f*.35),mix(b.gr[1],r[1],f*.35)],zei):r}
    b.gesehen=t;erg.push(b)}
  if(!neu&&!dazu)for(const s of frei)if(t-s.gesehen<.25)erg.push(s);spur=erg;return erg.sort((a,b)=>a.hu[0]-b.hu[0]);
}
return{verfolgen,male(q,leute,maske,v,t,laut,ruhig,szene=0){if(szene!==altSz){altSz=szene;ruhig=true}
  const W=q.width,H=q.height;Z.width=W;Z.height=H;welt(q,maske,v,(+v.spiel0||16)*W/720,W,H);
  const hs=+(v.spiel9??1);if(hs<1){zx.globalAlpha=1-hs;zx.fillStyle=v.spielc4||'#1b2a4a';zx.fillRect(0,0,W,H);zx.globalAlpha=1}
  const L=wenige(verfolgen(leute||[],t,ruhig),+v.spiel10||0),pz=Math.max(1,(+v.spiel0||16)*.23*W/720),fw=Math.round(W/pz),fh=Math.round(H/pz);K.width=fw;K.height=fh;
  L.map((p,i)=>[p,i]).sort((a,b)=>a[0].f-b[0].f).forEach(([p,i])=>figur(p,i,L.length,v,fw,fh,p.git>.5&&L.some(x=>x.git<=.5)?0:laut));
  const I=kx.getImageData(0,0,fw,fh),d=I.data;for(let i=0;i<d.length;i+=4){const a=d[i+3];d[i+3]=a>185?255:a>45?120:0;if(a>45&&a<=185&&d[i]+d[i+1]+d[i+2]>60)d[i+3]=a>110?255:0}
  const p=PR[+v.spiel2];if(p&&p.length<10)for(let i=0;i<d.length;i+=4)if(d[i+3]){const c=nah(p,d[i],d[i+1],d[i+2]);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}
  kx.putImageData(I,0,0);zx.imageSmoothingEnabled=false;zx.drawImage(K,0,0,W,H);const du=+(v.spiel8||0);if(du>0&&maske&&maske.ok){K.width=W;K.height=H;kx.drawImage(q,0,0);kx.globalCompositeOperation='destination-in';kx.drawImage(X,0,0,W,H);kx.globalCompositeOperation='source-over';zx.globalAlpha=du;zx.drawImage(K,0,0);zx.globalAlpha=1}return Z}};
};
}
