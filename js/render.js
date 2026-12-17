/* EFESTO – Misure dei riquadri e disegno della mappa */
function ink(c){const h=c.replace("#","");const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return(r*299+g*587+b*114)/1000>160?"#1c2029":"#ffffff"}
/* Spezza il testo in righe larghe al massimo mw. Le parole più lunghe della
   riga (URL, stringhe senza spazi) vengono spezzate carattere per carattere,
   così nessun nodo può allargarsi a dismisura. Il testo salvato non cambia. */
function wrap(t,font,mw){ctx.font=font;const out=[];
 const fitWord=w=>{ /* pezzi di una parola lunghissima che stanno in mw */
  const pcs=[];let cur="";
  for(const ch of w){if(cur&&ctx.measureText(cur+ch).width>mw){pcs.push(cur);cur=ch}else cur+=ch}
  if(cur)pcs.push(cur);return pcs.length?pcs:[""]};
 (t||" ").split("\n").forEach(par=>{
  const words=par.split(/\s+/).filter(w=>w!=="");
  if(!words.length){out.push("");return}
  let line="";
  const put=w=>{const x=line?line+" "+w:w;
   if(ctx.measureText(x).width<=mw){line=x;return}
   if(line){out.push(line);line=""}
   if(ctx.measureText(w).width<=mw){line=w;return}
   const pcs=fitWord(w);pcs.slice(0,-1).forEach(p=>out.push(p));line=pcs[pcs.length-1]};
  words.forEach(put);out.push(line)});
 return out}
function measure(n){const r=!n.p,fs=n.z||(r?20:15),font=(n.i?"italic ":"")+wt(n)+" "+fs+"px "+fam(n);
 n._fs=fs;n._lh=fs*1.3;
 /* larghezza massima del testo: oltre, si va a capo (anche URL lunghi) */
 const mw=n.rw?Math.max(30,Math.min(n.rw,720)-36):Math.min(300,Math.max(200,fs*13));
 n._l=wrap(n.t,font,mw);ctx.font=font;let tw=0;
 n._l.forEach(l=>tw=Math.max(tw,ctx.measureText(l).width));
 let w=Math.max(r?120:76,Math.min(tw+36,336)),h=n._l.length*n._lh+22;
 if(n.img){w=Math.max(w,130);h+=IMH+8}
 n._w=n.rw?Math.max(Math.min(n.rw,720),50):w;n._h=n.rh?Math.max(n.rh,h):h}
function prep(){BY={};M.nodes.forEach(n=>{BY[n.id]=n;measure(n)})}
function kidsOf(id){const s=new Set([id]);let ch=1;while(ch){ch=0;M.nodes.forEach(x=>{if(x.p&&s.has(x.p)&&!s.has(x.id)){s.add(x.id);ch=1}})}return s}
function descendants(id){return kidsOf(id).size-1}
/* Connettore con alone chiaro sotto: se passa dietro un altro nodo, l'alone
   lo interrompe visivamente e non sembra collegato a quel nodo. */
function edge(n,ws){const p=BY[n.p];if(!p)return"";const m=(n.x-p.x)/2;
 const d=`M${p.x},${p.y} C${p.x+m},${p.y} ${n.x-m},${n.y} ${n.x},${n.y}`,w=p.p?2.5:3.5;
 const halo=ws?`class="edge-halo"`:`stroke="#ffffff" stroke-opacity=".85"`;
 const hit=ws?`<path class="edge-hit" data-id="${n.id}" d="${d}" fill="none" stroke="transparent" stroke-width="18" stroke-linecap="round"><title>Collegamento: doppio clic per scrivere un testo</title></path>`:"";
 return `<path d="${d}" fill="none" ${halo} stroke-width="${w+5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${n.c}" stroke-width="${w}" stroke-linecap="round"/>${hit}`}
/* Etichetta facoltativa sul collegamento (es. "causa", "esempio"):
   piccola pastiglia bianca, solo se il testo c'è. La posizione è il centro
   della parte VISIBILE della linea (dal bordo di un nodo al bordo
   dell'altro, non da centro a centro: con nodi di misure diverse il centro
   geometrico sembrava spostato). Se lì si sovrapporrebbe a un nodo, si
   sposta il minimo indispensabile lungo la linea o di lato. */
function edgeLabelPos(n){const p=BY[n.p];if(!p)return{x:n.x,y:n.y};
 const dx=n.x-p.x,dy=n.y-p.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 const exit=o=>o.s==="ell"
  ?1/Math.hypot(ux/(o._w*.56),uy/(o._h*.58))
  :Math.min((o._w/2)/Math.max(Math.abs(ux),1e-3),(o._h/2)/Math.max(Math.abs(uy),1e-3));
 let ax=p.x+ux*exit(p),ay=p.y+uy*exit(p),bx=n.x-ux*exit(n),by=n.y-uy*exit(n);
 if(Math.hypot(bx-ax,by-ay)<8){ax=p.x;ay=p.y;bx=n.x;by=n.y} /* nodi vicinissimi: centro a centro */
 ctx.font="600 12px "+fam(n);
 const lw=(n.lt?ctx.measureText(n.lt).width:70)+18,lh=22;
 const overlap=(x,y)=>{let s=0;for(const o of M.nodes){
   const ox=Math.min(x+lw/2,o.x+o._w/2+3)-Math.max(x-lw/2,o.x-o._w/2-3),
         oy=Math.min(y+lh/2,o.y+o._h/2+3)-Math.max(y-lh/2,o.y-o._h/2-3);
   if(ox>0&&oy>0)s+=ox*oy}return s};
 let best=null;
 for(const[f,off]of[[.5,0],[.44,0],[.56,0],[.38,0],[.62,0],[.5,20],[.5,-20],[.5,34],[.5,-34],[.44,20],[.56,-20]]){
  const x=ax+(bx-ax)*f-uy*off,y=ay+(by-ay)*f+ux*off;
  const score=overlap(x,y)+Math.abs(f-.5)*3000+Math.abs(off)*8;
  if(!best||score<best.score)best={x,y,score}}
 return best}
function edgeLabel(n,ws){if(!BY[n.p]||!n.lt)return"";
 const pos=edgeLabelPos(n),font="600 12px "+fam(n);
 ctx.font=font;const w=Math.ceil(ctx.measureText(n.lt).width)+18;
 const fill=ws?"var(--solid)":"#ffffff",inkc=ws?"var(--ink)":"#1c2029";
 return `<g class="edge-lab" data-id="${n.id}" transform="translate(${pos.x.toFixed(1)},${pos.y.toFixed(1)})"><rect x="${-w/2}" y="-11" width="${w}" height="22" rx="11" fill="${fill}" stroke="${n.c}" stroke-width="1.6"/><text text-anchor="middle" y="4" fill="${inkc}" font-family="${fam(n)}" font-size="12" font-weight="600">${esc(n.lt)}</text></g>`}
function nodeSvg(n,ws){const w=n._w,h=n._h,f=n.c,t=ink(f),st=' stroke="rgba(0,0,0,.12)" stroke-width="1"';
 let s;if(n.s==="ell")s=`<ellipse class="sh" rx="${w*.56}" ry="${h*.58}" fill="${f}"${st}/>`;
 else{const r=n.s==="pill"?h/2:n.s==="rect"?3:12;s=`<rect class="sh" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${r}" fill="${f}"${st}/>`}
 const ch=n._l.length*n._lh+(n.img?IMH+8:0);let y0=-ch/2;
 if(n.img){s+=`<image href="${n.img}" x="${-w/2+10}" y="${y0-1}" width="${w-20}" height="${IMH}" preserveAspectRatio="xMidYMid meet"/>`;y0+=IMH+8}
 const al=n.a||"c",pd=n.s==="ell"?w*.17:18,tx=al==="l"?-w/2+pd:al==="r"?w/2-pd:0,an=al==="l"?"start":al==="r"?"end":"middle";
 s+=`<text text-anchor="${an}" fill="${t}" font-family="${fam(n)}" font-size="${n._fs}" font-weight="${wt(n)}" font-style="${n.i?"italic":"normal"}" text-decoration="${n.u?"underline":"none"}">`+n._l.map((l,i)=>`<tspan x="${tx}" y="${y0+n._lh*(i+.78)}">${esc(l)}</tspan>`).join("")+"</text>";
 let ex="";if(ws){let ux=1,uy=0;const p=BY[n.p];if(p){const dx=n.x-p.x,dy=n.y-p.y,d=Math.hypot(dx,dy)||1;ux=dx/d;uy=dy/d}
  const t0=Math.min((w/2)/Math.max(Math.abs(ux),1e-3),(h/2)/Math.max(Math.abs(uy),1e-3))*(n.s==="ell"?1.1:1),el=n.s==="ell";
  ex=`<g class="add" data-id="${n.id}" transform="translate(${ux*(t0+10)},${uy*(t0+10)})"><circle r="11"/><path d="M-5 0H5M0-5V5"/></g><g class="rz" data-id="${n.id}" transform="translate(${el?w*.4:w/2},${el?h*.41:h/2})"><rect x="-6" y="-6" width="12" height="12" rx="3"/></g>`}
 const root=M.nodes.find(x=>!x.p);
 const a11y=ws?` tabindex="${n.id===sel||(!sel&&root&&n.id===root.id)?0:-1}" role="button" aria-label="${n.p?"Ramo":"Idea centrale"}: ${esc(short(n.t.replace(/\s+/g," "),60))}"`:"";
 return `<g class="nd${ws&&n.id===sel?" sel":""}${ws&&n.id===TG?" tg":""}" data-id="${n.id}" transform="translate(${n.x},${n.y})"${a11y}>${s}${ex}</g>`}
function inner(ws){return M.nodes.map(n=>n.p?edge(n,ws):"").join("")+M.nodes.map(n=>nodeSvg(n,ws)).join("")+M.nodes.map(n=>n.p?edgeLabel(n,ws):"").join("")}
function draw(){prep();$("#vp").innerHTML=inner(true);posTb();lab()}
function setView(){$("#vp").setAttribute("transform",`translate(${view.x} ${view.y}) scale(${view.k})`);
 const c=$("#cv");c.style.backgroundSize=`${24*view.k}px ${24*view.k}px`;c.style.backgroundPosition=`${view.x}px ${view.y}px`;
 const zp=$("#zp");if(zp)zp.textContent=Math.round(view.k*100)+"%";posTb()}
function bounds(){let a=1e9,b=1e9,c=-1e9,d=-1e9;M.nodes.forEach(n=>{a=Math.min(a,n.x-n._w*.58);c=Math.max(c,n.x+n._w*.58);b=Math.min(b,n.y-n._h*.6);d=Math.max(d,n.y+n._h*.6)});return{a,b,c,d}}
/* Adatta la mappa all'area libera (sotto la barra in alto, sopra i pulsanti),
   centrata davvero e con un margine intorno. */
function fit(){prep();const r=$("#sv").getBoundingClientRect(),q=bounds(),w=Math.max(1,q.c-q.a),h=Math.max(1,q.d-q.b);
 const top=84,bottom=96,side=44,aw=Math.max(80,r.width-side*2),ah=Math.max(80,r.height-top-bottom);
 let k=Math.min(1.2,aw/w,ah/h);k=Math.max(.1,k);view.k=k;
 view.x=r.width/2-k*(q.a+w/2);
 view.y=top+(r.height-top-bottom)/2-k*(q.b+h/2);
 setView()}
let zoomWarn=0;
function zoomAt(f,px,py){const want=view.k*f,k=Math.min(4,Math.max(.1,want)),r=k/view.k;
 if(k!==want&&Date.now()-zoomWarn>1500){zoomWarn=Date.now();
  toast(k>=4?"Zoom massimo raggiunto (400%).":"Zoom minimo raggiunto (10%).")}
 view.x=px-(px-view.x)*r;view.y=py-(py-view.y)*r;view.k=k;setView()}
/* Sposta la vista il minimo necessario perché il nodo (maniglia + compresa)
   stia dentro lo schermo con un margine. */
function ensureVisible(n){if(!n)return;prep();const r=$("#sv").getBoundingClientRect();
 const mSide=64,mTop=104,mBot=112,hw=(n._w/2+26)*view.k,hh=(n._h/2+26)*view.k;
 let sx=view.x+n.x*view.k,sy=view.y+n.y*view.k,dx=0,dy=0;
 if(sx-hw<mSide)dx=mSide-(sx-hw);else if(sx+hw>r.width-mSide)dx=(r.width-mSide)-(sx+hw);
 if(sy-hh<mTop)dy=mTop-(sy-hh);else if(sy+hh>r.height-mBot)dy=(r.height-mBot)-(sy+hh);
 if(dx||dy){view.x+=dx;view.y+=dy;setView()}}
function setSel(id,focus=false){sel=id;
 document.querySelectorAll(".nd").forEach(g=>{g.classList.toggle("sel",g.dataset.id===id);
  g.setAttribute("tabindex",g.dataset.id===id?"0":"-1")});
 panel();posTb();lab();
 if(focus&&id){const el=document.querySelector(`.nd[data-id="${id}"]`);if(el)el.focus()}}
function lab(){const n=N(sel);
 if(linkMode){$("#lb").textContent="Tocca il ramo a cui collegarlo (Esc per annullare)";return}
 $("#lb").textContent=!n?"Seleziona un ramo, o premi + per aggiungerne uno all'idea centrale"
  :n.p?"Aggiungi un ramo sotto «"+short(n.t.replace(/\s+/g," "),22)+"»"
  :"Aggiungi un ramo all'idea centrale"}
function panel(){const n=N(sel);if(!n)return;
 document.querySelectorAll(".sw").forEach(b=>{b.classList.toggle("on",n.c===b.dataset.c);
  b.setAttribute("aria-pressed",n.c===b.dataset.c?"true":"false")});
 $("#cc").value=n.c;$("#t-sh").innerHTML=SHI[n.s||"round"];$("#t-del").disabled=!n.p;
 $("#t-rm").style.display=n.img?"":"none";$("#t-au").style.display=n.rw||n.rh?"":"none";
 $("#t-lk").disabled=!n.p;$("#t-elt").disabled=!n.p;$("#t-font").value=FONTS[n.f]?n.f:"sys";
 $("#t-size").value=String(SIZES.includes(n._fs)?n._fs:15);
 $("#t-b").classList.toggle("on",isBold(n));$("#t-i").classList.toggle("on",!!n.i);$("#t-u").classList.toggle("on",!!n.u);
 [["l","#t-al"],["c","#t-ac"],["r","#t-ar"]].forEach(([k,id])=>$(id).classList.toggle("on",(n.a||"c")===k))}
/* Toolbar: nascosta durante spostamento collegamento/modifica/trascinamento,
   sempre dentro lo schermo, sopra o sotto il nodo dove c'è più spazio. */
function posTb(){const tb=$("#tb"),n=N(sel);
 const el=n&&!linkMode&&!editing&&!drag&&!pan&&!(rs&&rs.m)&&document.querySelector(`.nd[data-id="${n.id}"]`);
 if(!el){tb.style.display="none";return}
 tb.style.display="flex";const r=el.getBoundingClientRect(),cv=$("#cv").getBoundingClientRect();
 const w=tb.offsetWidth,h=tb.offsetHeight;
 let x=r.left-cv.left+r.width/2-w/2;
 const above=r.top-cv.top-h-12,below=r.bottom-cv.top+12;
 let y=above>=72?above:below;
 if(y+h>cv.height-8)y=Math.max(72,cv.height-h-8);
 x=Math.max(8,Math.min(Math.max(8,cv.width-w-8),x));
 tb.style.left=x+"px";tb.style.top=y+"px"}
