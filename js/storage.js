/* EFESTO – Salvataggio nel browser, annulla/ripeti, elenco mappe, bozze */
let sto;
function save(){clearTimeout(sto);sto=setTimeout(persist,250)}
function getIndex(){const ix=LS.get("ef_idx");if(!Array.isArray(ix))return[];
 return ix.filter(x=>x&&typeof x.id==="string"&&SAFEID.test(x.id))
  .map(x=>({id:x.id,name:typeof x.name==="string"?x.name.slice(0,100):"Senza titolo",
   t:typeof x.t==="number"&&isFinite(x.t)?x.t:0,n:typeof x.n==="number"&&isFinite(x.n)?x.n:null}))}
function persist(){if(!M)return false;
 if(!LS.set("ef_"+M.id,JSON.parse(ser(M)))){toast("Impossibile salvare: spazio pieno. Scarica la mappa in JSON.");return false}
 const ix=getIndex(),i=ix.findIndex(x=>x.id===M.id),
  it={id:M.id,name:M.name||"Senza titolo",t:Date.now(),n:M.nodes.length};
 i<0?ix.push(it):ix[i]=it;LS.set("ef_idx",ix);LS.set("ef_last",M.id);
 renderList();return true}
/* Nome univoco tra le mappe: aggiunge (2), (3)… se serve */
function uniqueName(name,excludeId){const base=(name||"").trim()||"Senza titolo";
 const taken=new Set(getIndex().filter(x=>x.id!==excludeId).map(x=>(x.name||"").trim().toLowerCase()));
 if(!taken.has(base.toLowerCase()))return base==="Senza titolo"?"":base;
 for(let i=2;;i++){const c=base+" ("+i+")";if(!taken.has(c.toLowerCase()))return c.slice(0,100)}}
/* ---- Cronologia annulla/ripeti, persistente per mappa ---- */
const HIST_CAP=400000; /* caratteri circa, per non riempire lo spazio del browser */
function histBtns(){const u=$("#un"),r=$("#re");if(u)u.disabled=!undo.length;if(r)r.disabled=!redo.length}
function persistHist(){if(!M)return;
 const trim=a=>{let tot=a.reduce((s,x)=>s+x.length,0);while(a.length&&tot>HIST_CAP){tot-=a[0].length;a.shift()}};
 trim(undo);trim(redo);
 if(!LS.set("ef_hist_"+M.id,{u:undo,r:redo})){ /* quota piena: dimezza e riprova una volta */
  undo=undo.slice(Math.ceil(undo.length/2));redo=[];
  if(!LS.set("ef_hist_"+M.id,{u:undo,r:redo}))LS.del("ef_hist_"+M.id)}
 histBtns()}
function loadHist(){undo=[];redo=[];const h=LS.get("ef_hist_"+M.id);
 if(h&&Array.isArray(h.u))undo=h.u.filter(x=>typeof x==="string").slice(-60);
 if(h&&Array.isArray(h.r))redo=h.r.filter(x=>typeof x==="string").slice(-60);
 histBtns()}
function snap(){undo.push(ser(M.nodes));if(undo.length>60)undo.shift();redo=[];persistHist()}
function applyHist(s){try{const nodes=JSON.parse(s);
  const m=validateMap({id:M.id,name:M.name,bg:M.bg,nodes},true);M.nodes=m.nodes;
  if(!N(sel))sel=null;refresh()}catch(e){toast("Cronologia non più valida.")}}
function doUndo(){const s=undo.pop();if(!s){histBtns();return}redo.push(ser(M.nodes));persistHist();applyHist(s)}
function doRedo(){const s=redo.pop();if(!s){histBtns();return}undo.push(ser(M.nodes));persistHist();applyHist(s)}
function refresh(){draw();panel();save()}
/* ---- Bozza dell'editor (modifica non confermata) ---- */
function saveDraft(node,text){LS.set("ef_draft",{map:M.id,node,text,t:Date.now()})}
function clearDraft(){LS.del("ef_draft")}
function checkDraft(){const d=LS.get("ef_draft");
 if(!d||d.map!==M.id||typeof d.text!=="string")return;
 const n=N(d.node);if(!n||n.t===d.text){clearDraft();return}
 toast("Hai una modifica non confermata su «"+short(n.t,18)+"».","Ripristina",()=>{setSel(n.id);edit(n.id,d.text)})}
/* ---- Apertura mappa e cronologia del browser (#map=<id>) ---- */
function openMap(m,push=true){M=validateMap(m,true);sel=null;linkMode=false;TG=null;
 $("#nm").value=M.name||"";nameCount();loadHist();draw();fit();
 LS.set("ef_last",M.id);renderList();lab();
 if(push&&location.hash!=="#map="+M.id){try{history.pushState({map:M.id},"","#map="+M.id)}catch(e){}}
 loadFonts().then(()=>draw());checkDraft()}
function fmtDate(t){if(!t)return"";const d=new Date(t),oggi=new Date();
 const same=d.toDateString()===oggi.toDateString();
 return same?"oggi "+d.toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})
  :d.toLocaleDateString("it-IT",{day:"numeric",month:"short",year:d.getFullYear()!==oggi.getFullYear()?"numeric":undefined})}
function renderList(){const q=($("#mq")&&$("#mq").value||"").trim().toLowerCase();
 let ix=getIndex().slice().sort((a,b)=>b.t-a.t);
 if(q)ix=ix.filter(x=>x.name.toLowerCase().includes(q));
 $("#ml").innerHTML=ix.length?ix.map(x=>{
  const meta=[fmtDate(x.t),x.n!=null?x.n+(x.n===1?" nodo":" nodi"):null].filter(Boolean).join(" · ");
  return `<div class="mi ${M&&x.id===M.id?"cur":""}" data-id="${x.id}" role="button" tabindex="0" title="${esc(x.name)}" aria-label="Apri la mappa ${esc(x.name)}"><span class="mi-t"><span class="mi-n">${esc(x.name)}</span>${meta?`<small>${esc(meta)}</small>`:""}</span><button data-dup="${x.id}" title="Duplica mappa" aria-label="Duplica la mappa ${esc(x.name)}">Duplica</button><button class="mi-del" data-x="${x.id}" title="Elimina mappa" aria-label="Elimina la mappa ${esc(x.name)}">Elimina</button></div>`}).join("")
  :`<p class="mut" style="padding:4px 12px">${q?"Nessuna mappa con questo nome.":"Nessuna mappa salvata."}</p>`}
function duplicateMap(id){const raw=LS.get("ef_"+id);if(!raw){toast("Mappa non trovata.");return}
 try{const m=validateMap(raw);m.id=uid();
  m.name=uniqueName((m.name||"Senza titolo")+" copia",null);
  persist();openMap(m);persist();toast("Mappa duplicata: «"+short(m.name||"Senza titolo",26)+"»")}
 catch(e){toast("Impossibile duplicare: "+e.message)}}
/* Eliminazione mappa con possibilità di annullare (snapshot in ef_trash) */
function deleteMap(id){const ix=getIndex(),entry=ix.find(x=>x.id===id),raw=LS.get("ef_"+id);
 LS.set("ef_trash",{entry:entry||null,map:raw||null,hist:LS.get("ef_hist_"+id)});
 LS.set("ef_idx",ix.filter(i=>i.id!==id));LS.del("ef_"+id);LS.del("ef_hist_"+id);
 if(M&&id===M.id){const rest=getIndex().sort((a,b)=>b.t-a.t);
  let opened=false;
  for(const c of rest){const m=LS.get("ef_"+c.id);if(m){try{openMap(m);opened=true;break}catch(e){}}}
  if(!opened){openMap(mk());persist()}}
 else renderList();
 toast("Mappa eliminata.","Annulla",()=>{const tr=LS.get("ef_trash");if(!tr||!tr.map)return;
  try{const m=validateMap(tr.map,true);LS.set("ef_"+m.id,JSON.parse(ser(m)));
   const ix2=getIndex();if(!ix2.some(x=>x.id===m.id))ix2.push(tr.entry||{id:m.id,name:m.name||"Senza titolo",t:Date.now(),n:m.nodes.length});
   LS.set("ef_idx",ix2);if(tr.hist)LS.set("ef_hist_"+m.id,tr.hist);LS.del("ef_trash");persist();openMap(m);persist();toast("Mappa ripristinata.")}
  catch(e){toast("Impossibile ripristinare la mappa.")}})}
function nameCount(){const e=$("#nmc"),v=$("#nm").value;if(e)e.textContent=v.length+"/100"}
