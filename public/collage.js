/* Schnipsel-Collage: alles stammt aus demselben Videobild. Jede Person ist ein eigener ausgerissener Schnipsel, dazu Felder von anderen Stellen des Bildes.
   male(quelle, maske{prob,lab,comps,w,h,ver}, v, t, runde, takte, paletteCanvas) -> Canvas */
{
const mk=r=>{const c=document.createElement('canvas');return[c,c.getContext('2d',{willReadFrequently:!!r})]},cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const zf=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+7.3)*43758.5453;return s-Math.floor(s)};
window.COLLAGEFARBEN=[['Eigene Farben'],['Orange und Petrol','#e8dcc2','#f07a2c','#2fb5b0'],['Schwarz, Weiß, Rot','#ece8e0','#c8281e','#1c1a1c'],['Nachtblau und Gold','#12182e','#e2a83a','#3c5aa8'],['Senf und Bordeaux','#efe0b8','#d8a21e','#7a1f36'],['Blasse Pastelle','#f4ece4','#f0a8a0','#9cc4c0'],['Neon auf Schwarz','#0c0a14','#ff2f8a','#28e0c0'],['Graue Zeitung','#d8d4ca','#8e8a82','#4a4844']];
window.neueCollage=()=>{
/* Ringspeicher: frühere Bilder für Zeitversatz und ruckelnde Rissbilder */
const RING=[],RN_=40;let ri=0,letzte=-9,[HA,ha]=mk(),haKey='',[PE,pe]=mk(),peKey='';
function merken(q,t){if(t<letzte-.001||t>letzte+.6){RING.length=0;ri=0}if(RING.length&&t-letzte<.058)return;letzte=t;let e=RING.length<RN_?(RING.push({c:mk()}),RING.at(-1)):RING[ri++%RN_];const w=Math.min(600,q.width),h=Math.round(w*q.height/q.width);e.c[0].width=w;e.c[0].height=h;e.c[1].drawImage(q,0,0,w,h);e.t=t}
const damals=(t,q)=>{let b=null,d=1e9;for(const e of RING){const x=Math.abs(e.t-t);if(x<d){d=x;b=e}}return b?b.c[0]:q};
const [Z,z]=mk(),[F,f]=mk(),[P,p]=mk(),[R,r]=mk(1),[A,a]=mk(1);let papier=null,rau=null;
function vorbereiten(W,H){if(papier&&papier.width===W&&papier.height===H)return;const[k,x]=mk();k.width=W>>1;k.height=H>>1;const I=x.createImageData(k.width,k.height);for(let i=0;i<I.data.length;i+=4){const n=118+Math.random()*20+(Math.random()<.004?-34:0);I.data[i]=I.data[i+1]=I.data[i+2]=n;I.data[i+3]=255}x.putImageData(I,0,0);const[c,y]=mk();c.width=W;c.height=H;y.drawImage(k,0,0,W,H);papier=c}
/* gerissene Kante: Rechteck, dessen Seiten in kleinen Zacken verlaufen */
function riss(x,w,h,am,s,E){const n=E/46,pt=[],k=(a,b,c,d,o)=>{const l=Math.hypot(c-a,d-b),m=Math.max(3,Math.round(l/n));for(let i=0;i<m;i++){const q=i/m,g=(zf(i*.21|0,s+o)-.5)*1.5+(zf(i,s+o+3)-.5)*.9;pt.push([a+(c-a)*q+(d-b)/l*g*am,b+(d-b)*q-(c-a)/l*g*am])}};
  k(-w/2,-h/2,w/2,-h/2,1);k(w/2,-h/2,w/2,h/2,2);k(w/2,h/2,-w/2,h/2,3);k(-w/2,h/2,-w/2,-h/2,4);x.beginPath();pt.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath()}
function toenen(x,w,h,art,c1,c2,kraft=0){if(!art)return;x.save();x.globalCompositeOperation='saturation';x.fillStyle='#808080';x.fillRect(-w,-h,2*w,2*h);if(art===1){x.globalCompositeOperation='overlay';x.fillStyle='#8c8c8c';x.fillRect(-w,-h,2*w,2*h)}else{x.globalCompositeOperation='screen';x.fillStyle=art===2?'#4a3558':'#3a4a58';x.fillRect(-w,-h,2*w,2*h);x.globalCompositeOperation='multiply';x.fillStyle=art===2?c1:c2;x.fillRect(-w,-h,2*w,2*h);if(kraft>0){x.globalAlpha=kraft*.85;x.globalCompositeOperation='color';x.fillRect(-w,-h,2*w,2*h);x.globalAlpha=kraft*.5;x.globalCompositeOperation='soft-light';x.fillRect(-w,-h,2*w,2*h)}}x.restore()}
/* wie toenen, danach wieder auf die Form von P zugeschnitten */
function toenenA(x,w,h,art,c,kraft){toenen(x,w,h,art,c,c,kraft);x.save();x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(P,0,0);x.restore()}
function band(x,w,h,s){x.save();x.globalAlpha=.72;x.fillStyle=zf(s)>.5?'#e9dcae':'#d9cfa0';x.beginPath();const n=5;x.moveTo(-w/2,-h/2);x.lineTo(w/2,-h/2);for(let i=1;i<=n;i++)x.lineTo(w/2+(i%2?h*.10:0),-h/2+h*i/n);x.lineTo(-w/2,h/2);for(let i=n-1;i>=0;i--)x.lineTo(-w/2-(i%2?h*.10:0),-h/2+h*i/n);x.fill();x.globalAlpha=.25;x.fillStyle='#fff';x.fillRect(-w/2,-h*.3,w,h*.14);x.restore()}
function person(q,m,i,W,H,rand,s){ // Schnipsel einer Person: Bild in Maske, darunter weißer Papierrand
  const w=m.w,h=m.h,N=w*h,id=(i+1)*32;A.width=w;A.height=h;const I=a.createImageData(w,h),d=I.data;for(let k=0;k<N;k++){const L=m.lab[k];if(L&&L!==id)continue;if(!L){let nah=0;const x=k%w;if(m.prob[k]>18){for(const o of[-5,5,-5*w,5*w]){const j=k+o;if(j>=0&&j<N&&m.lab[j]===id&&Math.abs(j%w-x)<6){nah=1;break}}}if(!nah)continue}d[k*4+3]=cl((m.prob[k]-52)*1.7,0,255)}a.putImageData(I,0,0);
  R.width=w;R.height=h;const e=rand*w;for(let k=0;k<20;k++){const g=k*.62832,l=k<10?e:e*.55;r.drawImage(A,Math.cos(g)*l,Math.sin(g)*l)}r.drawImage(A,0,0);const J=r.getImageData(0,0,w,h),b=J.data;
  for(let k=0;k<N;k++){const al=b[k*4+3];if(!al)continue;const x=k%w,y=(k/w)|0,n=zf(x>>2,(y>>2)+s*9)*.62+zf(x>>1,(y>>1)+s*5)*.38;const u=cl((al/255-.18-n*.62)*6+.5)*255,c=246-zf(x,y)*12;b[k*4]=c;b[k*4+1]=c-3;b[k*4+2]=c-9;b[k*4+3]=Math.max(u,d[k*4+3])}r.putImageData(J,0,0);
  P.width=W;P.height=H;p.drawImage(q,0,0,W,H);p.globalCompositeOperation='destination-in';p.imageSmoothingQuality='high';p.drawImage(A,0,0,W,H);p.globalCompositeOperation='source-over';
}
return{male(q,m,v,t,wurf,tick){
  const W=q.width,H=q.height,E=Math.min(W,H),k=i=>+v['collage'+i];Z.width=W;Z.height=H;vorbereiten(W,H);
  const fl=k(9)>=.98?0:2*Math.pow(12.5,k(9)||0),halt=k(9)<=.02,vs=k(10)||0,zv=k(11)||0,zo=k(12)||1,uhr=o=>fl?(Math.floor(t*fl+o)-o)/fl:t;if(fl||zv)merken(q,t);else RING.length=0;if(halt&&haKey!==wurf+'|'+W||Math.abs(t-(HA.t??-9))>4){haKey=wurf+'|'+W;HA.width=W;HA.height=H;ha.drawImage(q,0,0);HA.t=t}
  const n=Math.round(k(0)),gr=k(1),pg=k(2),un=k(3),rand=k(4),grund=k(5),farb=k(6),fs_=COLLAGEFARBEN[+v.collage8||0],c0=fs_[1]||v.collagec0,c1=fs_[2]||v.collagec1,c2=fs_[3]||v.collagec2,FA=fs_[1]?[c1,c2]:[c1,c2,v.collagec3||c1,v.collagec4||c2],misch=+v.collage13||0,kraft=k(14)||0,pfarb=k(15)||0,j=(s,g)=>(zf(tick*1.7+s,s*3.1)-.5)*g*un;
  z.fillStyle=c0;z.fillRect(0,0,W,H);
  if(grund===1||grund===2){z.save();z.translate(W/2,H/2);const g=1.25;z.drawImage(q,-W/2*g,-H/2*g,W*g,H*g);toenen(z,W,H,grund===1?1:2,c1,c2);z.restore();z.globalAlpha=.30;z.fillStyle=c0;z.fillRect(0,0,W,H);z.globalAlpha=1}
  const wer=m?m.comps.map((c,i)=>({c,i})).filter(o=>o.c.area>m.main.area*.10):[],S=wurf*31+5;
  const gx=W>H?4:2,gy=W>H?2:4,zel=[];for(let i=0;i<gx*gy;i++)zel.push([i%gx,(i/gx)|0,zf(i,S)]);zel.sort((x,y)=>x[2]-y[2]);
  // farbige Papierstücke
  for(let i=0;i<3;i++){const[cx,cy]=zel[(i*3+1)%zel.length];z.save();z.translate((cx+.5+(zf(i,S+1)-.5)*.8)*W/gx,(cy+.5+(zf(i,S+2)-.5)*.8)*H/gy);z.rotate((zf(i,S+3)-.5)*1.1*un+j(i,.03));const w=E*(.34+.3*zf(i,S+4))*gr,h=E*(.24+.3*zf(i,S+5))*gr;z.save();z.translate(E*.008,E*.012);riss(z,w,h,E*.012,i+S,E);z.fillStyle='#0005';z.fill();z.restore();riss(z,w,h,E*.012,i+S,E);z.fillStyle=FA[(i+(FA.length>2?wurf:0))%FA.length]||c1;z.fill();z.restore()}
  // Felder aus anderen Stellen des Bildes, live
  for(let i=0;i<n;i++){const[cx,cy]=zel[i%zel.length],runde=(i/zel.length)|0,w=E*(.36+.34*zf(i,S+6))*gr*(runde?.62:1),h=w*(.62+.85*zf(i,S+7));let sx,sy,sw;
    if(i%3===0&&wer.length){const c=wer[((i/3)|0)%wer.length].c,bw=(c.maxX-c.minX)*W,bh=(c.maxY-c.minY)*H,teil=zf(i,S+8);sw=Math.max(E*.12,Math.min(bw*.75,bh*.34));sx=(c.minX+c.maxX)/2*W-sw/2+(zf(i,S+9)-.5)*bw*.3;sy=c.minY*H+bh*(teil<.45?-.02:teil<.8?.25:.55)}
    else{sw=w*(.45+.55*zf(i,S+10));sx=zf(i,S+11)*(W-sw);sy=zf(i,S+12)*(H-sw*h/w)}
    {const mx_=sx+sw/2,my_=sy+sw*h/w/2;sw/=zo;const wi=zf(i,S+31)*6.283;sx=mx_-sw/2+Math.cos(wi)*vs*W*.55;sy=my_-sw*h/w/2+Math.sin(wi)*vs*H*.42;const sp=(x,m)=>{if(m<=0)return 0;x=((x%(2*m))+2*m)%(2*m);return x>m?2*m-x:x};sx=sp(sx,W-sw);sy=sp(sy,H-sw*h/w)}
    let sh=sw*h/w;if(sh>H){sh=H;sw=sh*w/h}sx=cl(sx,0,W-sw);sy=cl(sy,0,Math.max(0,H-sh));
    z.save();z.translate(cl((cx+.5+(zf(i,S+13)-.5)*.95)*W/gx,w*.18,W-w*.18),cl((cy+.5+(zf(i,S+14)-.5)*.95)*H/gy,h*.18,H-h*.18));z.rotate((zf(i,S+15)-.5)*.75*un+j(i+9,.035));const rb=E*.055*rand;
    z.save();z.translate(E*.010,E*.014);riss(z,w+rb*2,h+rb*2,E*.012,i*7+S,E);z.fillStyle='#0006';z.fill();z.restore();riss(z,w+rb*2,h+rb*2,E*.012,i*7+S,E);z.fillStyle='#f6f3ea';z.fill();
    z.save();riss(z,w,h,E*.006,i*7+S+2,E);z.clip();const bi=halt?HA:fl||zv?damals(uhr(zf(i,S+33))-zv*zf(i,S+32),q):q,bk=bi.width/W;z.drawImage(bi,sx*bk,sy*bk,sw*bk,sh*bk,-w/2-2,-h/2-2,w+4,h+4);const x=zf(i,S+16);if(x<farb||farb>=1){const y=zf(i,S+17),fw=FA[Math.floor((misch===1?y:(y-.45)/.55)*FA.length*.999)]||c1;toenen(z,w,h,misch===2||misch===0&&y<.45?1:2,fw,fw,kraft)}z.restore();
    if(zf(i,S+18)<.55){z.translate((zf(i,S+19)-.5)*w*.6,-h/2-rb*.4);z.rotate((zf(i,S+20)-.5)*.7);band(z,E*.17,E*.052,i+S)}z.restore()}
  // Personen als eigene Schnipsel, hintere zuerst
  const pk=fl?[Math.floor(t*fl),wurf,W,H,wer.length,JSON.stringify(v)].join():'';if(pk&&pk===peKey)z.drawImage(PE,0,0);else{const Zz=z;if(pk){PE.width=W;PE.height=H;peKey=pk}else peKey='';const z_=pk?pe:Zz;((z)=>wer.sort((x,y)=>x.c.maxY-y.c.maxY).forEach((o,nr)=>{person(q,m,o.i,W,H,.030*rand,o.i+1);if(pfarb>0){const fw=FA[(o.i+1)%FA.length];F.width=W;F.height=H;f.drawImage(P,0,0);f.globalCompositeOperation='source-atop';f.translate(W/2,H/2);toenenA(f,W,H,misch===2?1:2,fw,kraft);f.setTransform(1,0,0,1,0,0);f.globalCompositeOperation='source-over';p.globalCompositeOperation='source-atop';p.globalAlpha=pfarb;p.drawImage(F,0,0);p.globalAlpha=1;p.globalCompositeOperation='source-over'}const c=o.c,mx=(c.minX+c.maxX)/2*W,my=(c.minY+c.maxY)/2*H,bw=(c.maxX-c.minX)*W,bh=(c.maxY-c.minY)*H,g=Math.min(pg,H*1.02/bh),dx=(zf(o.i,S+21)-.5)*E*.22*un,dy=(zf(o.i,S+22)-.5)*E*.18*un;
    const vx=c.minX>.02&&c.maxX<.98?cl(mx+dx,bw*g*.42,W-bw*g*.42):mx+(c.minX<=.02?-1:1)*bw*(g-1)*.0,vy=cl(my+dy,Math.min(H*.5,bh*g*.44),Math.max(H*.5,H-bh*g*.40));
    z.save();z.translate(vx+j(nr+40,E*.012),vy+j(nr+50,E*.012));z.rotate((zf(o.i,S+23)-.5)*.26*un+j(nr+30,.030));z.scale(g,g);z.translate(-mx,-my);z.imageSmoothingQuality='high';
    F.width=W;F.height=H;f.drawImage(R,0,0,W,H);f.globalCompositeOperation='source-in';f.fillStyle='#000';f.fillRect(0,0,W,H);f.globalCompositeOperation='source-over';z.globalAlpha=.42;z.drawImage(F,E*.012,E*.018);z.globalAlpha=1;z.drawImage(R,0,0,W,H);z.drawImage(P,0,0);z.restore()}))(z_);if(pk)Zz.drawImage(PE,0,0)}
  z.globalCompositeOperation='overlay';z.globalAlpha=.55;z.drawImage(papier,0,0);z.globalAlpha=1;z.globalCompositeOperation='source-over';return Z}};
};
}
