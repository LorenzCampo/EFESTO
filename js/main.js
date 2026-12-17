/* EFESTO – Eventi (mouse, touch, tastiera, pulsanti) e avvio */
const sv=$("#sv"),dr=$("#dr");
function setDrawer(open){dr.classList.toggle("open",open);
 if(open){dr.removeAttribute("inert");dr.setAttribute("aria-hidden","false")}
 else{dr.setAttribute("inert","");dr.setAttribute("aria-hidden","true")}
 $("#bm").setAttribute("aria-expanded",open?"true":"false");
 if(open)$("#mq").focus();
 else if(dr.contains(document.activeElement))$("#bm").focus()}
const drawerOpen=()=>dr.classList.contains("open");
/* ---- Menu contestuale sul ramo (tasto destro) ---- */
const ctxMenu=$("#ctx");
function closeCtx(){if(ctxMenu.hidden)return;ctxMenu.hidden=true;
 const el=sel&&document.querySelector(`.nd[data-id="${sel}"]`);
 if(el&&ctxMenu.contains(document.activeElement))el.focus()}
function openCtx(x,y){const n=N(sel);if(!n)return;
 const items=[["Modifica testo",()=>edit(sel)],["Aggiungi ramo sotto",addChild]];
 if(n.p)items.push(["Duplica ramo",duplicateBranch],["Copia ramo",copyBranch]);
 if(clip)items.push(["Incolla ramo qui sotto",pasteBranch]);
 if(n.p)items.push(["Testo sul collegamento…",()=>editLink(sel)],["Sposta collegamento…",startLink],["Elimina ramo",del]);
 ctxMenu.innerHTML="";items.forEach(([label,fn])=>{const b=document.createElement("button");
  b.type="button";b.setAttribute("role","menuitem");b.textContent=label;
  if(label.startsWith("Elimina"))b.className="danger";
  b.onclick=()=>{closeCtx();fn()};ctxMenu.appendChild(b)});
 ctxMenu.hidden=false;
 const w=ctxMenu.offsetWidth,h=ctxMenu.offsetHeight;
 ctxMenu.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+"px";
 ctxMenu.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+"px";
 const first=ctxMenu.querySelector("button");if(first)first.focus()}
document.addEventListener("pointerdown",e=>{if(!ctxMenu.hidden&&!(e.target.closest&&e.target.closest("#ctx")))ctxMenu.hidden=true});
sv.addEventListener("contextmenu",e=>{const t=e.target.closest(".nd,.edge-lab,.edge-hit");
 if(t){e.preventDefault();setSel(t.dataset.id);openCtx(e.clientX,e.clientY)}});
/* ---- Puntatore: selezione, trascinamento, pan, ridimensionamento, pinch ---- */
const pointers=new Map();let pinch=null;
sv.addEventListener("pointerdown",e=>{pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===2){const[a,b]=[...pointers.values()];
  pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2};
  drag=null;pan=null;rs=null;return}
 sv.setPointerCapture(e.pointerId);
 const t=e.target.closest(".nd"),ad=e.target.closest(".add"),rz=e.target.closest(".rz"),
  elab=e.target.closest(".edge-lab,.edge-hit");
 if(drawerOpen())setDrawer(false);
 if(linkMode){const id=sel;cancelLink();if(t&&!ad&&!rz)reparent(id,t.dataset.id);return}
 if(elab&&!t){setSel(elab.dataset.id);
  const now=Date.now();
  if(tap&&tap.edge===elab.dataset.id&&now-tap.t<420){tap=null;setTimeout(()=>editLink(elab.dataset.id),60)}
  else tap={edge:elab.dataset.id,t:now};
  return}
 if(ad){setSel(ad.dataset.id);addChild();return}
 if(rz){const n=N(rz.dataset.id);rs={id:n.id,sx:e.clientX,sy:e.clientY,w:n._w,h:n._h,m:0};return}
 if(t){setSel(t.dataset.id);const set=e.shiftKey?new Set([sel]):kidsOf(sel),o={};
  set.forEach(id=>{const n=N(id);o[id]=[n.x,n.y]});
  drag={id:sel,sx:e.clientX,sy:e.clientY,o,m:0,tg:null}}
 else{if(sel)setSel(null);pan={x:e.clientX-view.x,y:e.clientY-view.y};sv.style.cursor="grabbing"}});
sv.addEventListener("pointermove",e=>{
 if(pointers.has(e.pointerId))pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pinch&&pointers.size>=2){const[a,b]=[...pointers.values()],
   d=Math.hypot(a[0]-b[0],a[1]-b[1]),cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,r=sv.getBoundingClientRect();
  if(pinch.d>0)zoomAt(d/pinch.d,cx-r.left,cy-r.top);
  view.x+=cx-pinch.cx;view.y+=cy-pinch.cy;pinch={d,cx,cy};setView();return}
 if(rs){const n=N(rs.id),dx=e.clientX-rs.sx,dy=e.clientY-rs.sy,f=n.s==="ell"?2.5:2;
  if(!rs.m){if(Math.hypot(dx,dy)<3)return;rs.m=1;snap();$("#tb").style.display="none"}
  n.rw=Math.max(50,Math.min(720,rs.w+f*dx/view.k));n.rh=Math.max(30,rs.h+f*dy/view.k);draw();return}
 if(drag){const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;
  if(!drag.m){if(Math.hypot(dx,dy)<5)return;drag.m=1;snap();$("#tb").style.display="none"}
  for(const id in drag.o){const n=N(id);n.x=drag.o[id][0]+dx/view.k;n.y=drag.o[id][1]+dy/view.k}
  const r=sv.getBoundingClientRect(),wx=(e.clientX-r.left-view.x)/view.k,wy=(e.clientY-r.top-view.y)/view.k,me=N(drag.id);
  const tg=me.p&&M.nodes.find(o=>!(o.id in drag.o)&&Math.abs(wx-o.x)<=o._w/2&&Math.abs(wy-o.y)<=o._h/2);
  drag.tg=tg&&tg.id!==me.p?tg.id:null;TG=drag.tg;draw()}
 else if(pan){view.x=e.clientX-pan.x;view.y=e.clientY-pan.y;setView()}});
let tap=null;
const up=e=>{pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;
 if(rs){if(rs.m)save();rs=null;posTb();return}
 let id=null;
 if(drag&&drag.m){if(drag.tg){for(const k in drag.o){const n=N(k);n.x=drag.o[k][0];n.y=drag.o[k][1]}
   const t=drag.tg,mv=drag.id;TG=null;drag=null;reparent(mv,t);draw()}
  else{TG=null;save()}}
 else if(drag)id=drag.id;
 drag=null;pan=null;sv.style.cursor="grab";posTb();
 if(id){const now=Date.now();
  if(tap&&tap.id===id&&now-tap.t<420){tap=null;setTimeout(()=>edit(id),60)}
  else tap={id,t:now}}};
sv.addEventListener("pointerup",up);sv.addEventListener("pointercancel",up);
sv.addEventListener("wheel",e=>{e.preventDefault();const r=sv.getBoundingClientRect();
 zoomAt(e.deltaY<0?1.1:1/1.1,e.clientX-r.left,e.clientY-r.top)},{passive:false});
/* ---- Tastiera ---- */
function focusNode(id){setSel(id,true);ensureVisible(N(id))}
document.addEventListener("keydown",e=>{
 const inField=e.target.closest&&e.target.closest("input,textarea,select");
 if(e.key==="Escape"){
  if(!ctxMenu.hidden){closeCtx();return}
  const dlg=document.querySelector("dialog[open]");if(dlg){dlg.close();return}
  if($("#xs").classList.contains("open")){closeSheet();return}
  if(drawerOpen()){setDrawer(false);$("#bm").focus();return}
  if(inField)return; /* l'editor gestisce il suo Esc */
  if(cancelLink())return;
  if(sel){setSel(null);sv.focus&&sv.focus()}return}
 if(inField)return;
 const mod=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
 if(mod&&key==="z"){e.preventDefault();e.shiftKey?doRedo():doUndo();return}
 if(mod&&key==="y"){e.preventDefault();doRedo();return}
 if(mod&&key==="s"){e.preventDefault();clearTimeout(sto);if(persist())toast("Mappa salvata in questo browser.");return}
 if(mod&&key==="d"){if(N(sel)){e.preventDefault();duplicateBranch()}return}
 if(mod&&key==="c"){if(N(sel)&&!String(getSelection())){e.preventDefault();copyBranch()}return}
 if(mod&&key==="v"){if(clip){e.preventDefault();pasteBranch()}return}
 const onControl=e.target.closest&&e.target.closest("button,a,[role='menuitem']");
 if(mod&&"biu".includes(key)&&key.length===1&&N(sel)){e.preventDefault();$("#t-"+key).click();return}
 if(onControl)return; /* Tab/Invio/Spazio sui pulsanti restano quelli del browser */
 const n=N(sel);
 if(e.key.startsWith("Arrow")){e.preventDefault();
  if(!n){const root=M.nodes.find(x=>!x.p);if(root)focusNode(root.id);return}
  let target=null;
  if(e.key==="ArrowLeft")target=n.p?N(n.p):null;
  else if(e.key==="ArrowRight")target=M.nodes.find(x=>x.p===n.id)||null;
  else{const sib=M.nodes.filter(x=>x.p===n.p),i=sib.indexOf(n);
   target=sib[i+(e.key==="ArrowDown"?1:-1)]||null}
  if(target)focusNode(target.id);return}
 if(!n)return;
 if(e.key==="Tab"){e.preventDefault();addChild()}
 else if(e.key==="Enter"){e.preventDefault();
  if(n.p){sel=n.p;addChild()}else addChild()}
 else if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault();del()}
 else if(e.key==="F2"||e.key===" "){e.preventDefault();edit(sel)}});
window.addEventListener("beforeunload",e=>{
 if(editing&&editing.dirty()){e.preventDefault();e.returnValue=""}});
/* ---- Pulsanti e barra di formattazione ---- */
$("#ac").onclick=addChild;$("#t-ed").onclick=()=>edit(sel);$("#t-del").onclick=del;
$("#t-dup").onclick=duplicateBranch;
$("#t-sh").onclick=()=>{const n=N(sel);if(n){snap();n.s=SHP[(SHP.indexOf(n.s||"round")+1)%4];refresh()}};
$("#t-lk").onclick=startLink;$("#t-elt").onclick=()=>editLink(sel);
$("#t-au").onclick=()=>{const n=N(sel);if(n){snap();delete n.rw;delete n.rh;refresh()}};
$("#t-im").onclick=pickImg;
$("#t-rm").onclick=()=>{const n=N(sel);if(n){snap();delete n.img;refresh()}};
$("#cc").oninput=e=>setColor(e.target.value);
$("#t-font").innerHTML=Object.keys(FONTS).map(k=>`<option value="${k}">${FONTS[k].n}</option>`).join("");
$("#t-size").innerHTML=SIZES.map(z=>`<option value="${z}">${z}</option>`).join("");
const fmt=(k,v)=>{const n=N(sel);if(!n)return;snap();n[k]=v;refresh();
 if(k==="f")loadFonts().then(()=>{draw();panel()})};
$("#t-font").onchange=e=>fmt("f",e.target.value);
$("#t-size").onchange=e=>fmt("z",+e.target.value);
$("#t-b").onclick=()=>fmt("b",!isBold(N(sel)));
$("#t-i").onclick=()=>fmt("i",!N(sel).i);
$("#t-u").onclick=()=>fmt("u",!N(sel).u);
$("#t-al").onclick=()=>fmt("a","l");$("#t-ac").onclick=()=>fmt("a","c");$("#t-ar").onclick=()=>fmt("a","r");
$("#sws").innerHTML=PAL.map(c=>`<button class="sw" data-c="${c}" style="background:${c}" title="Colore ${PALN[c]}" aria-label="Colore ${PALN[c]}" aria-pressed="false"></button>`).join("");
$("#sws").onclick=e=>{const b=e.target.closest(".sw");if(b)setColor(b.dataset.c)};
$("#un").onclick=doUndo;$("#re").onclick=doRedo;
/* ---- Nome mappa: limite visibile, nomi duplicati distinti ---- */
$("#nm").oninput=e=>{M.name=e.target.value.slice(0,100);nameCount();save()};
$("#nm").onchange=e=>{const v=uniqueName(e.target.value,M.id);
 if(v!==(M.name||"")){M.name=v;e.target.value=v;nameCount();
  if(v)toast("Nome già usato da un'altra mappa: rinominata «"+short(v,30)+"».")}
 persist()};
/* Zoom verso il ramo selezionato, se c'è; altrimenti verso il centro */
function zoomBtn(f){const r=sv.getBoundingClientRect(),n=N(sel);
 if(n)zoomAt(f,view.x+n.x*view.k,view.y+n.y*view.k);
 else zoomAt(f,r.width/2,r.height/2)}
$("#zi").onclick=()=>zoomBtn(1.25);$("#zo").onclick=()=>zoomBtn(.8);
$("#fit").onclick=fit;
window.addEventListener("resize",()=>{setView();posTb()});
/* ---- Elenco mappe ---- */
$("#bm").onclick=()=>setDrawer(!drawerOpen());
$("#mq").oninput=renderList;
$("#imp").onclick=()=>{setDrawer(false);$("#fj").click()};
$("#nw").onclick=()=>{persist();openMap(mk());persist();setDrawer(false)};
$("#ml").onclick=e=>{
 const dup=e.target.closest("[data-dup]");
 if(dup){e.stopPropagation();duplicateMap(dup.dataset.dup);return}
 const x=e.target.closest("[data-x]");
 if(x){e.stopPropagation();
  const entry=getIndex().find(i=>i.id===x.dataset.x),name=entry?entry.name:"questa mappa";
  if(confirm("Eliminare la mappa «"+name+"»?\nPotrai annullare subito dopo con il pulsante Annulla."))
   deleteMap(x.dataset.x);
  return}
 const r=e.target.closest(".mi");
 if(r)openFromList(r.dataset.id)};
$("#ml").addEventListener("keydown",e=>{
 if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("mi")){
  e.preventDefault();openFromList(e.target.dataset.id)}});
function openFromList(id){persist();const m=LS.get("ef_"+id);
 if(!m){toast("Mappa non trovata in questo browser.");renderList();return}
 try{openMap(m);setDrawer(false)}
 catch(err){toast("Mappa danneggiata e non apribile: "+err.message)}}
/* ---- Import JSON con validazione: file sbagliato = mappa corrente intatta ---- */
$("#fj").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;
 if(f.size>5000000){toast("File troppo grande (massimo 5 MB).");return}
 const r=new FileReader();
 r.onload=()=>{let m;
  try{m=validateMap(JSON.parse(r.result))}
  catch(err){toast("Importazione non riuscita: "+(err instanceof SyntaxError?"il file non è un JSON valido":err.message)+". La mappa aperta non è stata toccata.");return}
  m.id=uid();m.name=uniqueName(m.name||"Mappa importata",null);
  persist();openMap(m);persist();toast("Mappa importata: «"+short(m.name||"Senza titolo",30)+"».")};
 r.onerror=()=>toast("Impossibile leggere il file.");
 r.readAsText(f)};
/* ---- Aiuto e crediti ---- */
$("#help").onclick=()=>$("#dlg-help").showModal();
$("#cred").onclick=()=>{setDrawer(false);$("#dlg-cred").showModal()};
document.querySelectorAll("dialog").forEach(d=>{
 d.querySelector(".dlg-x").onclick=()=>d.close();
 d.addEventListener("click",e=>{if(e.target===d)d.close()})});
/* ---- Indietro/Avanti del browser tra le mappe (#map=<id>) ---- */
window.addEventListener("popstate",()=>{
 const m=location.hash.match(/^#map=([A-Za-z0-9_-]+)$/);
 if(!m)return;
 if(M&&m[1]===M.id)return;
 persist();const raw=LS.get("ef_"+m[1]);
 if(!raw){toast("Quella mappa non è più in questo browser.");return}
 try{openMap(raw,false)}catch(err){toast("Mappa non apribile: "+err.message)}});
/* ---- Avvio: mappa dall'indirizzo, altrimenti l'ultima aperta ---- */
(function(){const fromHash=(location.hash.match(/^#map=([A-Za-z0-9_-]+)$/)||[])[1];
 const candidates=[fromHash,LS.get("ef_last")].filter(Boolean);
 for(const id of candidates){const raw=LS.get("ef_"+id);
  if(raw){try{openMap(raw,false);
   try{history.replaceState({map:M.id},"","#map="+M.id)}catch(e){}
   return}catch(err){/* prova la successiva */}}}
 openMap(mk(),false);persist();
 try{history.replaceState({map:M.id},"","#map="+M.id)}catch(e){}})();
