/* EFESTO – Esportazione: PDF, PNG, SVG, JSON, stampa */
const PG={A4:[210,297],A3:[297,420],Letter:[215.9,279.4]},MG={s:6,n:12,a:20},MM=72/25.4;
const XO=Object.assign({fmt:"pdf",size:"A4",ori:"auto",mar:"n",title:false,poster:false,res:2,bg:"w"},LS.get("ef_xo2")||{});
if(!["pdf","png","svg","json"].includes(XO.fmt))XO.fmt="pdf";
if(!PG[XO.size])XO.size="A4";if(!["auto","l","p"].includes(XO.ori))XO.ori="auto";
if(!MG[XO.mar])XO.mar="n";if(![1,2,3,4].includes(XO.res))XO.res=2;
if(!["w","t"].includes(XO.bg))XO.bg="w";XO.title=!!XO.title;XO.poster=!!XO.poster;
const SCH={pdf:[["size","Foglio",[["A4","A4"],["A3","A3"],["Letter","Letter"]]],["ori","Orientamento",[["auto","Auto"],["l","Orizzontale"],["p","Verticale"]]],["mar","Margini",[["s","Stretti"],["n","Normali"],["a","Ampi"]]],["title","Titolo sul foglio",0]],png:[["res","Risoluzione",[[1,"1×"],[2,"2×"],[3,"3×"],[4,"4×"]]],["bg","Sfondo",[["w","Bianco"],["t","Trasparente"]]]],svg:[["bg","Sfondo",[["w","Bianco"],["t","Trasparente"]]]],json:[]};
function exportSvg(p=30,bg){if(bg===undefined)bg=M.bg||"#ffffff";prep();const q=bounds(),x=q.a-p,y=q.b-p,w=Math.ceil(q.c-q.a+2*p),h=Math.ceil(q.d-q.b+2*p);return{w,h,svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><title>${esc(M.name||"Mappa mentale")}</title>${bg?`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>`:""}${inner(false)}</svg>`}}
const fname=ext=>((M.name||"mappa").replace(/[^\w\- àèéìòùÀÈÉÌÒÙ]+/g,"").trim()||"mappa")+"."+ext;
async function dl(name,data){const b=data instanceof Blob?data:new Blob([data]),a=document.createElement("a");
 a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const FC={};
async function fontCss(k){if(FC[k]!==undefined)return FC[k];let css="";const F=FONTS[k];
 for(const v of F.v){try{const r=await fetch(`fonts/${k}-${v}.woff2`);if(!r.ok)throw 0;const u=new Uint8Array(await r.arrayBuffer());let b="";for(let i=0;i<u.length;i+=8192)b+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
  css+=`@font-face{font-family:'${F.fam}';font-weight:${parseInt(v)};font-style:${v.endsWith("i")?"italic":"normal"};src:url(data:font/woff2;base64,${btoa(b)}) format('woff2')}`}catch(e){}}
 return FC[k]=css}
async function exportSvgF(p,bg){const e=exportSvg(p,bg),used=[...new Set(M.nodes.map(n=>n.f).filter(f=>FONTS[f]&&FONTS[f].fam))];if(!used.length)return e;let css="";for(const k of used)css+=await fontCss(k);if(css)e.svg=e.svg.replace(/(<svg[^>]*>)/,m=>m+`<defs><style>${css}</style></defs>`);return e}
const bgv=()=>XO.bg==="t"?null:"#ffffff";
function raster(svg,w,h,sc,fill){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=Math.round(w*sc);c.height=Math.round(h*sc);const x=c.getContext("2d");if(fill){x.fillStyle=fill;x.fillRect(0,0,c.width,c.height)}x.scale(sc,sc);x.drawImage(im,0,0,w,h);res(c)};im.onerror=rej;im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)})}
async function pngBlob(){const{svg,w,h}=await exportSvgF(30,bgv()),c=await raster(svg,w,h,Math.min(XO.res,8000/Math.max(w,h)));return new Promise(r=>c.toBlob(r,"image/png"))}
function pageGeom(w,h){const[a,b]=PG[XO.size],land=XO.ori==="l"||(XO.ori==="auto"&&w>=h),pw=land?b:a,ph=land?a:b,m=MG[XO.mar],t=XO.title&&M.name?10:0;return{land,pw,ph,m,t,bw:pw-2*m,bh:ph-2*m-t}}
const pe=s=>s.replace(/[^\x20-\xff]/g,"?").replace(/[\\()]/g,"\\$&");
/* PDF con una o più pagine-immagine. pages: [{jpg,iw,ih,x,y,dw,dh}] in punti.
   Il titolo del documento è il nome della mappa; il titolo sul foglio è opzionale. */
function makePdfPages(pages,PW,PH,sheetTitle,docTitle,m){
 const P=[],O=[];let L=0;const put=b=>{if(typeof b==="string"){const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i)&255;b=u}P.push(b);L+=b.length};
 const obj=(n,d,st)=>{O[n]=L;put(`${n} 0 obj\n${d}\n`);if(st){put("stream\n");put(st);put("\nendstream\n")}put("endobj\n")},
  f=v=>v.toFixed(2),z=n=>String(n).padStart(2,"0"),D=new Date();
 const np=pages.length,firstPage=3,per=3; /* oggetti: 1 catalogo, 2 pagine, poi 3 per pagina */
 const kids=pages.map((_,i)=>(firstPage+i*per)+" 0 R").join(" ");
 const fontObj=firstPage+np*per,infoObj=fontObj+1;
 put("%PDF-1.4\n");
 obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
 obj(2,`<< /Type /Pages /Kids [${kids}] /Count ${np} >>`);
 pages.forEach((pg,i)=>{const po=firstPage+i*per,co=po+1,io=po+2;
  const tx=sheetTitle&&i===0?`BT /F1 12 Tf ${f(m)} ${f(PH-m-12)} Td (${pe(sheetTitle)}) Tj ET\n`:"",
   cs=`${tx}q ${f(pg.dw)} 0 0 ${f(pg.dh)} ${f(pg.x)} ${f(pg.y)} cm /Im0 Do Q`;
  obj(po,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(PW)} ${f(PH)}] /Resources << /XObject << /Im0 ${io} 0 R >> /Font << /F1 ${fontObj} 0 R >> >> /Contents ${co} 0 R >>`);
  obj(co,`<< /Length ${cs.length} >>`,cs);
  obj(io,`<< /Type /XObject /Subtype /Image /Width ${pg.iw} /Height ${pg.ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpg.length} >>`,pg.jpg)});
 obj(fontObj,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
 obj(infoObj,`<< /Title (${pe(docTitle||"Mappa mentale")}) /Creator (EFESTO) /Producer (EFESTO) /CreationDate (D:${D.getFullYear()}${z(D.getMonth()+1)}${z(D.getDate())}${z(D.getHours())}${z(D.getMinutes())}${z(D.getSeconds())}) >>`);
 const xr=L,total=infoObj+1;put(`xref\n0 ${total}\n0000000000 65535 f \n`);
 for(let i=1;i<total;i++)put(String(O[i]).padStart(10,"0")+" 00000 n \n");
 put(`trailer\n<< /Size ${total} /Root 1 0 R /Info ${infoObj} 0 R >>\nstartxref\n${xr}\n%%EOF`);
 return new Blob(P,{type:"application/pdf"})}
/* Scala (mm per unità mappa) e dimensione stimata del testo più piccolo */
function pdfScale(w,h){const g=pageGeom(w,h);
 if(!XO.poster)return{g,s:Math.min(g.bw/w,g.bh/h,.2646*1.8),cols:1,rows:1};
 let s=.2646; /* 1 unità = 1pt: testo da 15 -> circa 11pt, ben leggibile */
 let cols=Math.max(1,Math.ceil(w*s/g.bw)),rows=Math.max(1,Math.ceil(h*s/g.bh));
 while(cols*rows>12&&s>.05){s*=.85;cols=Math.max(1,Math.ceil(w*s/g.bw));rows=Math.max(1,Math.ceil(h*s/g.bh))}
 return{g,s,cols,rows}}
function minTextPt(s){prep();const fs=Math.min(...M.nodes.map(n=>n._fs));return fs*s*MM}
async function pdfBlob(){const{svg,w,h}=await exportSvgF(14,"#ffffff"),{g,s,cols,rows}=pdfScale(w,h);
 const sc=Math.min(4,6000/Math.max(w,h),Math.max(1.5,s*MM/72*300));
 const cv=await raster(svg,w,h,sc,"#fff");
 const tileW=g.bw/s,tileH=g.bh/s,pages=[];
 for(let rI=0;rI<rows;rI++)for(let cI=0;cI<cols;cI++){
  const sx=cI*tileW,sy=rI*tileH,sw=Math.min(tileW,w-sx),sh=Math.min(tileH,h-sy);
  if(sw<=0||sh<=0)continue;
  const tc=document.createElement("canvas");
  tc.width=Math.max(1,Math.round(sw*sc));tc.height=Math.max(1,Math.round(sh*sc));
  const tx=tc.getContext("2d");tx.fillStyle="#fff";tx.fillRect(0,0,tc.width,tc.height);
  tx.drawImage(cv,sx*sc,sy*sc,sw*sc,sh*sc,0,0,tc.width,tc.height);
  const jb=await new Promise(r=>tc.toBlob(r,"image/jpeg",.93));
  const dw=sw*s*MM,dh=sh*s*MM;
  pages.push({jpg:new Uint8Array(await jb.arrayBuffer()),iw:tc.width,ih:tc.height,
   x:cols===1&&rows===1?(g.pw*MM-dw)/2:g.m*MM,
   y:cols===1&&rows===1?g.m*MM+(g.bh*MM-dh)/2:g.ph*MM-g.m*MM-(g.t?g.t*MM:0)-dh,dw,dh})}
 return makePdfPages(pages,g.pw*MM,g.ph*MM,XO.title?M.name||"":"",M.name||"Mappa mentale",g.m*MM)}
function doPrint(){const{svg,w,h}=exportSvg(14,"#ffffff"),g=pageGeom(w,h),pa=$("#pa"),s=Math.min(g.bw/w,(g.bh-1)/h,.2646*1.8),ot=document.title;
 /* margini a zero: il browser non può scrivere titolo, indirizzo, data e numero di pagina; i margini veri sono il padding del foglio */
 pa.style.cssText=`width:${g.pw}mm;height:${g.ph-1}mm;padding:${g.m}mm`;
 pa.innerHTML=(XO.title&&M.name?`<h1>${esc(M.name)}</h1>`:"")+`<div class="pm">${svg.replace(/width="\d+" height="\d+"/,`width="${(w*s).toFixed(1)}mm" height="${(h*s).toFixed(1)}mm"`)}</div>`;
 let st=$("#pgs");if(!st){st=document.createElement("style");st.id="pgs";document.head.appendChild(st)}
 st.textContent=`@page{size:${XO.size==="Letter"?"letter":XO.size} ${g.land?"landscape":"portrait"};margin:0}`;
 document.title=M.name||"Mappa mentale";
 document.documentElement.classList.add("printing");document.body.classList.add("printing");
 try{window.print()}catch(e){toast("Stampa non disponibile qui: scarica il PDF e stampa da lì.")}
 setTimeout(()=>{document.documentElement.classList.remove("printing");document.body.classList.remove("printing");pa.innerHTML="";pa.style.cssText="";document.title=ot},500)}
/* foglio di esportazione */
function renderSheet(){const f=XO.fmt;
 $("#fm").innerHTML=[["pdf","PDF"],["png","PNG"],["svg","SVG"],["json","JSON"]].map(([k,t])=>`<button data-f="${k}" class="${f===k?"on":""}">${t}</button>`).join("");
 $("#op").innerHTML=(SCH[f]||[]).map(([k,l,o])=>`<div class="rw"><span>${l}</span>`+(o?`<div class="seg">${o.map(([v,t])=>`<button data-k="${k}" data-v="${v}" class="${String(XO[k])===String(v)?"on":""}">${t}</button>`).join("")}</div>`:`<button class="tg${XO[k]?" on":""}" data-k="${k}" data-t="1" aria-label="${l}"><i></i></button>`)+"</div>").join("")||'<div class="rw"><span class="mut">File riapribile in EFESTO con «Importa mappa».</span></div>';
 $("#xp").style.display=f==="pdf"||f==="png"?"":"none";$("#xsh").style.display=navigator.share&&navigator.canShare?"":"none";$("#xcp").style.display=f==="png"&&navigator.clipboard&&window.ClipboardItem?"":"none";preview()}
function preview(){const f=XO.fmt,tr=XO.bg==="t"&&(f==="png"||f==="svg"),e=exportSvg(f==="pdf"?14:30,tr?null:"#ffffff"),{w,h}=e;
 $("#pv").className="pv"+(tr?" chk":"");$("#pv").innerHTML=e.svg.replace(/width="\d+" height="\d+"/,'width="100%" height="100%"');
 let t,warn="";
 if(f==="pdf"){const{g,s,cols,rows}=pdfScale(w,h),pt=minTextPt(s);
  t=`${XO.size} ${g.land?"orizzontale":"verticale"} · ${cols*rows} ${cols*rows===1?"pagina":"pagine"} · testo più piccolo ≈ ${pt.toFixed(1).replace(".",",")} pt`;
  if(pt<7)warn="⚠ Il testo sarà molto piccolo e difficile da leggere: prova il foglio A3 oppure attiva «Poster su più pagine».";
  else if(XO.poster&&cols*rows>1)warn="La stampa diretta resta su una pagina: per il poster scarica il PDF e stampalo da lì."}
 else if(f==="png"){const sc=Math.min(XO.res,8000/Math.max(w,h));t=`${Math.round(w*sc)} × ${Math.round(h*sc)} px`}
 else if(f==="svg")t=`Vettoriale · ${w} × ${h}`;
 else t=`${M.nodes.length} nodi · file .json`;
 $("#pi").innerHTML=esc(t)+(warn?`<span class="warn">${esc(warn)}</span>`:"")}
function openSheet(){$("#dr").classList.remove("open");renderSheet();$("#xs").classList.add("open")}
function closeSheet(){$("#xs").classList.remove("open")}
async function doExport(){const b=$("#xd"),f=XO.fmt;b.disabled=true;b.textContent="Preparazione…";
 try{if(f==="pdf")await dl(fname("pdf"),await pdfBlob());else if(f==="png")await dl(fname("png"),await pngBlob());else if(f==="svg")await dl(fname("svg"),(await exportSvgF(30,bgv())).svg);else await dl(fname("json"),ser(M));toast("Esportazione completata")}catch(e){toast("Esportazione non riuscita.")}
 b.disabled=false;b.textContent="Scarica"}
async function fileFor(){const f=XO.fmt;if(f==="pdf")return new File([await pdfBlob()],fname("pdf"),{type:"application/pdf"});if(f==="png")return new File([await pngBlob()],fname("png"),{type:"image/png"});if(f==="svg")return new File([(await exportSvgF(30,bgv())).svg],fname("svg"),{type:"image/svg+xml"});return new File([ser(M)],fname("json"),{type:"application/json"})}
async function shareFile(){const b=$("#xsh");b.disabled=true;try{const f=await fileFor();if(!navigator.canShare||!navigator.canShare({files:[f]}))throw new Error("no");await navigator.share({files:[f],title:M.name||"Mappa EFESTO"})}catch(e){if(e&&e.name!=="AbortError")toast("Condivisione non disponibile su questo dispositivo: scarica il file.")}b.disabled=false}
async function copyPng(){try{await navigator.clipboard.write([new ClipboardItem({"image/png":pngBlob()})]);toast("Immagine copiata")}catch(e){toast("Copia non riuscita.")}}
$("#ex").onclick=openSheet;$("#xsh").onclick=shareFile;$("#xd").onclick=doExport;$("#xcp").onclick=copyPng;$("#xp").onclick=()=>{closeSheet();doPrint()};
$("#xs").addEventListener("click",e=>{if(e.target.id==="xs"||e.target.closest("#xc")){closeSheet();return}
 const f=e.target.closest("[data-f]");if(f){XO.fmt=f.dataset.f}
 const k=e.target.closest("[data-k]");if(k){const key=k.dataset.k,v=k.dataset.v;XO[key]=k.dataset.t?!XO[key]:(v!==""&&!isNaN(v)?+v:v)}
 if(f||k){LS.set("ef_xo2",XO);renderSheet()}});
