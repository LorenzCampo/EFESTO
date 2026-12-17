/* EFESTO – Azioni sui rami: aggiungi, elimina, duplica, colore, testo, immagine */
function spot(p){const k=M.nodes.filter(n=>n.p===p.id).length;let a;
 if(!p.p)a=k*2.4;else{const g=BY[p.p];a=Math.atan2(p.y-g.y,p.x-g.x)+Math.ceil(k/2)*.65*(k%2?1:-1)}
 let r=p.p?190:230,x,y;
 for(let i=0;i<14;i++){x=p.x+Math.cos(a)*r;y=p.y+Math.sin(a)*r;if(!M.nodes.some(o=>Math.abs(o.x-x)<(o._w+120)/2+10&&Math.abs(o.y-y)<(o._h+44)/2+10))break;r+=40}
 return[x,y]}
function addChild(){const p=N(sel)||M.nodes.find(n=>!n.p);snap();prep();const[x,y]=spot(p),k=M.nodes.filter(n=>n.p===p.id).length;
 const n={id:uid(),p:p.id,t:"Nuovo ramo",c:p.p?p.c:PAL[(k+1)%PAL.length],s:p.p?p.s:"round",x,y,...(p.f?{f:p.f}:{})};
 M.nodes.push(n);sel=n.id;refresh();ensureVisible(n);setTimeout(()=>edit(n.id),30)}
/* Eliminazione: se il ramo ha discendenti, prima chiede conferma col conteggio */
function del(){const n=N(sel);if(!n||!n.p)return;
 const rm=kidsOf(n.id),tot=rm.size;
 if(tot>1&&!confirm("Eliminare «"+short(n.t.replace(/\s+/g," "),30)+"» e "+(tot-1===1?"il nodo sotto di lui":"i "+(tot-1)+" nodi sotto di lui")+"?\nIn totale verranno eliminati "+tot+" nodi. Potrai annullare con Ctrl+Z."))
  return;
 snap();M.nodes=M.nodes.filter(x=>!rm.has(x.id));sel=n.p;refresh();setSel(sel);
 toast(tot>1?"Ramo eliminato ("+tot+" nodi).":"Ramo eliminato.","Annulla",doUndo)}
/* Clona un sottoalbero con nuovi id, spostato di dx,dy; ritorna la nuova radice del clone */
function cloneSubtree(rootId,newParent,dx,dy){const ids=kidsOf(rootId),map={};
 ids.forEach(id=>map[id]=uid());
 const clones=M.nodes.filter(n=>ids.has(n.id)).map(n=>{
  const c=JSON.parse(ser(n));c.id=map[n.id];
  c.p=n.id===rootId?newParent:map[n.p];c.x+=dx;c.y+=dy;return c});
 M.nodes.push(...clones);return map[rootId]}
function duplicateBranch(){const n=N(sel);if(!n)return;
 if(!n.p){toast("L'idea centrale non si duplica: duplica un suo ramo.");return}
 snap();prep();const id=cloneSubtree(n.id,n.p,44,44);sel=id;refresh();setSel(id,true);ensureVisible(N(id));
 toast("Ramo duplicato.")}
function copyBranch(){const n=N(sel);if(!n)return;
 const ids=kidsOf(n.id);
 clip={root:n.id,nodes:M.nodes.filter(x=>ids.has(x.id)).map(x=>JSON.parse(ser(x)))};
 toast("Ramo copiato ("+ids.size+(ids.size===1?" nodo":" nodi")+"): Ctrl+V per incollarlo sotto il ramo selezionato.")}
function pasteBranch(){if(!clip)return false;const p=N(sel)||M.nodes.find(n=>!n.p);
 /* inserisce temporaneamente i nodi copiati per riusare cloneSubtree */
 snap();
 const staged=clip.nodes.map(n=>({...n,id:uid()}));
 const remap={};clip.nodes.forEach((n,i)=>remap[n.id]=staged[i].id);
 staged.forEach((n,i)=>{n.p=clip.nodes[i].id===clip.root?p.id:remap[clip.nodes[i].p]});
 const root=staged.find(n=>n.p===p.id&&clip.nodes[staged.indexOf(n)].id===clip.root)||staged[0];
 /* sposta il clone vicino al genitore, senza coprirlo */
 prep();const[x,y]=spot(p),dx=x-root.x,dy=y-root.y;
 staged.forEach(n=>{n.x+=dx;n.y+=dy});
 M.nodes.push(...staged);sel=root.id;refresh();setSel(sel,true);ensureVisible(root);
 toast("Ramo incollato sotto «"+short(p.t.replace(/\s+/g," "),22)+"».");return true}
let colorSnapAt=0;
function setColor(c){const n=N(sel);if(!n)return;
 if(Date.now()-colorSnapAt>900)snap(); /* una sola voce di cronologia per una scelta di colore */
 colorSnapAt=Date.now();
 const rm=n.p?kidsOf(n.id):new Set([n.id]);M.nodes.forEach(x=>{if(rm.has(x.id))x.c=c});refresh()}
/* Editor del testo: textarea in testo semplice.
   - incolla sempre come testo semplice, spazi e a capo intatti;
   - Maiusc+Invio inserisce un a capo vero al cursore;
   - la bozza viene salvata mentre si scrive (recuperabile dopo ricarica). */
function edit(id,initial){const n=N(id);if(!n)return;prep();
 const el=document.querySelector(`.nd[data-id="${id}"]`);if(!el)return;
 if(editing)editing.finish(true);
 $("#tb").style.display="none";
 const r=el.getBoundingClientRect(),cv=$("#cv").getBoundingClientRect(),t=document.createElement("textarea");
 t.value=initial!==undefined?initial:n.t;t.className="ed";
 t.setAttribute("aria-label","Testo del ramo. Invio conferma, Maiusc+Invio va a capo, Esc annulla.");
 const w=Math.min(Math.max(r.width+20,190),360,Math.max(160,cv.width-16));
 const grow=()=>{t.style.height="auto";t.style.height=Math.min(Math.max(t.scrollHeight,48),cv.height*.45)+"px"};
 Object.assign(t.style,{width:w+"px",
  left:Math.max(8,Math.min(cv.width-w-8,r.left-cv.left+r.width/2-w/2))+"px",
  top:Math.max(72,Math.min(cv.height-80,r.top-cv.top))+"px",
  fontSize:Math.max(13,Math.min(28,n._fs*view.k))+"px",fontFamily:fam(n),fontWeight:wt(n),
  fontStyle:n.i?"italic":"normal",textDecoration:n.u?"underline":"none",
  textAlign:{l:"left",r:"right"}[n.a]||"center"});
 $("#cv").appendChild(t);grow();t.focus();t.select();
 let done=false;const t0=Date.now();
 const finish=ok=>{if(done)return;done=true;editing=null;
  const v=t.value.trim(); /* solo gli spazi ai bordi: quelli interni restano intatti */
  clearDraft();t.remove();
  if(ok&&v&&v!==n.t){snap();n.t=v}
  refresh();setSel(n.id)};
 editing={id,finish,dirty:()=>t.value!==n.t};
 t.addEventListener("input",()=>{grow();saveDraft(id,t.value)});
 t.addEventListener("paste",e=>{e.preventDefault();
  const txt=(e.clipboardData||window.clipboardData).getData("text/plain");
  t.setRangeText(txt,t.selectionStart,t.selectionEnd,"end");
  t.dispatchEvent(new Event("input",{bubbles:true}))});
 t.onblur=()=>{if(Date.now()-t0<350){t.focus();return}finish(true)};
 t.onkeydown=e=>{e.stopPropagation();
  if(e.key==="Enter"&&e.shiftKey){e.preventDefault();
   t.setRangeText("\n",t.selectionStart,t.selectionEnd,"end");
   t.dispatchEvent(new Event("input",{bubbles:true}))}
  else if(e.key==="Enter"){e.preventDefault();finish(true)}
  else if(e.key==="Escape"){e.preventDefault();finish(false)}}}
/* Editor del testo sul collegamento: una o due parole (causa, esempio…).
   Vuoto = nessuna etichetta, la mappa resta pulita. */
function editLink(id){const n=N(id);if(!n||!n.p)return;prep();
 const p=BY[n.p];if(!p)return;
 if(editing)editing.finish(true);
 $("#tb").style.display="none";
 const cv=$("#cv").getBoundingClientRect(),t=document.createElement("input");
 t.type="text";t.maxLength=40;t.value=n.lt||"";t.className="ed";
 t.placeholder="causa, esempio…";
 t.setAttribute("aria-label","Testo sul collegamento. Invio conferma, Esc annulla, vuoto per toglierlo.");
 const pos=edgeLabelPos(n),mx=view.x+pos.x*view.k,my=view.y+pos.y*view.k,w=190;
 Object.assign(t.style,{width:w+"px",height:"42px",textAlign:"center",fontSize:"14px",fontWeight:"600",
  left:Math.max(8,Math.min(cv.width-w-8,mx-w/2))+"px",
  top:Math.max(72,Math.min(cv.height-56,my-21))+"px"});
 $("#cv").appendChild(t);t.focus();t.select();
 let done=false;const t0=Date.now();
 const finish=ok=>{if(done)return;done=true;editing=null;
  const v=t.value.trim().slice(0,40);t.remove();
  if(ok&&v!==(n.lt||"")){snap();if(v)n.lt=v;else delete n.lt}
  refresh();setSel(n.id)};
 editing={id,finish,dirty:()=>t.value.trim()!==(n.lt||"")};
 t.onblur=()=>{if(Date.now()-t0<350){t.focus();return}finish(true)};
 t.onkeydown=e=>{e.stopPropagation();
  if(e.key==="Enter"){e.preventDefault();finish(true)}
  else if(e.key==="Escape"){e.preventDefault();finish(false)}}}
function pickImg(){const i=$("#fi");i.value="";i.onchange=()=>{const f=i.files[0];if(!f)return;
 if(!/^image\/(png|jpeg|gif|webp)$/.test(f.type)){toast("Formato immagine non supportato: usa PNG, JPEG, GIF o WebP.");return}
 const r=new FileReader();r.onload=()=>{const im=new Image();
  im.onload=()=>{const m=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement("canvas");
   c.width=Math.max(1,Math.round(im.width*m));c.height=Math.max(1,Math.round(im.height*m));
   c.getContext("2d").drawImage(im,0,0,c.width,c.height);
   snap();N(sel).img=c.toDataURL(f.type==="image/png"?"image/png":"image/jpeg",.85);refresh()};
  im.onerror=()=>toast("Immagine non valida.");im.src=r.result};
 r.readAsDataURL(f)};i.click()}
function reparent(id,pid){const n=N(id),t=N(pid);if(!n||!n.p||!t||id===pid)return false;
 if(kidsOf(id).has(pid)){toast("Non puoi collegarlo a un suo sotto-ramo.");return false}
 if(n.p===pid){toast("È già collegato a questo ramo.");return false}
 snap();n.p=pid;refresh();toast("Collegamento spostato su «"+short(t.t.replace(/\s+/g," "),24)+"»");return true}
function startLink(){const n=N(sel);if(!n||!n.p)return;linkMode=true;lab();posTb();
 toast("Tocca il ramo a cui collegarlo. Esc per annullare.")}
function cancelLink(){if(!linkMode)return false;linkMode=false;lab();posTb();return true}
