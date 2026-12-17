/* EFESTO – Stato, utilità e costanti */
const $=s=>document.querySelector(s),IMH=84;
const PAL=["#0a84ff","#ff9f0a","#30d158","#ff375f","#ffd60a","#bf5af2","#64d2ff","#8e8e93"];
const PALN={"#0a84ff":"blu","#ff9f0a":"arancio","#30d158":"verde","#ff375f":"rosa","#ffd60a":"giallo","#bf5af2":"viola","#64d2ff":"azzurro","#8e8e93":"grigio"};
const SHI={pill:'<svg viewBox="0 0 24 24"><rect x="2.5" y="7" width="19" height="10" rx="5"/></svg>',round:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3.5"/></svg>',rect:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx=".8"/></svg>',ell:'<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9.5" ry="6.5"/></svg>'};
const SHP=["pill","round","rect","ell"],GL={pill:"⬭",round:"▢",rect:"◻",ell:"◯"};
const FONTS={sys:{n:"Standard",s:"system-ui,sans-serif"},serif:{n:"Serif (Georgia)",s:"Georgia,'Times New Roman',serif"},mono:{n:"Monospazio",s:"ui-monospace,Menlo,Consolas,monospace"},
 verdana:{n:"Verdana (leggibile)",s:"Verdana,Geneva,sans-serif"},comic:{n:"Comic (DSA)",s:"'Comic Sans MS','Comic Neue','Chalkboard SE',cursive"},
 lexend:{n:"Lexend (DSA)",s:"Lexend,system-ui,sans-serif",fam:"Lexend",v:["400","700"]},
 atk:{n:"Atkinson Hyperlegible (DSA)",s:"'Atkinson Hyperlegible',system-ui,sans-serif",fam:"Atkinson Hyperlegible",v:["400","700","400i","700i"]},
 odys:{n:"OpenDyslexic (DSA)",s:"OpenDyslexic,'Comic Sans MS',sans-serif",fam:"OpenDyslexic",v:["400","700"]}};
const SIZES=[12,14,15,16,18,20,24,28,32,40,48,64];
const fam=n=>(FONTS[n.f]||FONTS.sys).s;
const isBold=n=>n.b===true||(n.b===undefined&&!n.p);
const wt=n=>n.b===true?800:n.b===false?400:(n.p?600:700);
const loadFonts=()=>Promise.all(M.nodes.filter(n=>FONTS[n.f]&&FONTS[n.f].fam).flatMap(n=>["400","700"].map(w=>document.fonts.load(w+" 16px "+FONTS[n.f].s)))).catch(()=>{});
const ctx=document.createElement("canvas").getContext("2d");
let M,sel=null,BY={},view={x:0,y:0,k:1},undo=[],redo=[],drag=null,pan=null,rs=null,linkMode=false,TG=null,clip=null,editing=null;
const uid=()=>Math.random().toString(36).slice(2,9);
const N=id=>M?M.nodes.find(n=>n.id===id):null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ser=o=>JSON.stringify(o,(k,v)=>k[0]==="_"?undefined:v);
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
/* Messaggio temporaneo, con eventuale pulsante di azione (es. Annulla) */
let tt;function toast(m,act,fn){const t=$("#ts");t.textContent="";const sp=document.createElement("span");sp.textContent=m;t.appendChild(sp);
 if(act&&fn){const b=document.createElement("button");b.type="button";b.className="ts-act";b.textContent=act;b.onclick=()=>{t.classList.remove("on");fn()};t.appendChild(b)}
 t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),act?8000:2600)}
const mk=()=>({id:uid(),name:"",bg:null,nodes:[{id:uid(),p:null,t:"Idea centrale",c:PAL[0],s:"pill",x:0,y:0}]});
const short=(t,n=24)=>{t=String(t||"");return t.length>n?t.slice(0,n)+"…":t};
/* ---- Validazione e pulizia di una mappa (import JSON e localStorage) ----
   Rigenera tutti gli id e rimappa i genitori: così un file importato non può
   iniettare id/colore/immagine arbitrari nel DOM o nell'SVG esportato.
   Errori strutturali = eccezione con messaggio in italiano; i campi singoli
   non validi vengono sostituiti con valori sicuri. */
const HEX=/^#[0-9a-fA-F]{6}$/,SAFEID=/^[A-Za-z0-9_-]{1,64}$/;
const IMGOK=/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/;
const num=(v,d,lo,hi)=>typeof v==="number"&&isFinite(v)?Math.max(lo,Math.min(hi,v)):d;
function validateMap(raw,keepIds=false){
 if(!raw||typeof raw!=="object"||Array.isArray(raw))throw new Error("il file non contiene una mappa");
 if(!Array.isArray(raw.nodes)||!raw.nodes.length)throw new Error("la mappa non ha nodi");
 if(raw.nodes.length>2000)throw new Error("la mappa ha troppi nodi (massimo 2000)");
 const idmap=new Map();
 for(const n of raw.nodes){
  if(!n||typeof n!=="object"||Array.isArray(n))throw new Error("un nodo non è valido");
  if(typeof n.id!=="string"||!n.id)throw new Error("un nodo non ha un identificativo");
  if(idmap.has(n.id))throw new Error("identificativi dei nodi duplicati");
  idmap.set(n.id,keepIds&&SAFEID.test(n.id)?n.id:uid());
  if(typeof n.t!=="string")throw new Error("un nodo non ha testo");
  if(n.t.length>10000)throw new Error("il testo di un nodo è troppo lungo");
  if(n.p!==null&&n.p!==undefined&&typeof n.p!=="string")throw new Error("collegamento di un nodo non valido");
 }
 let roots=0;
 const nodes=raw.nodes.map((n,i)=>{
  const p=(n.p===null||n.p===undefined)?null:idmap.get(n.p);
  if(n.p&&!p)throw new Error("un nodo è collegato a un ramo inesistente");
  if(p===idmap.get(n.id))throw new Error("un nodo è collegato a se stesso");
  if(!p)roots++;
  const o={id:idmap.get(n.id),p,t:n.t,c:HEX.test(n.c||"")?n.c.toLowerCase():PAL[0],
   s:SHP.includes(n.s)?n.s:"round",x:num(n.x,(i%10)*160-720,-1e6,1e6),y:num(n.y,Math.floor(i/10)*120-360,-1e6,1e6)};
  if(FONTS[n.f])o.f=n.f;
  if(typeof n.z==="number"&&isFinite(n.z))o.z=Math.max(8,Math.min(96,n.z));
  if(typeof n.b==="boolean")o.b=n.b;
  if(n.i===true)o.i=true;
  if(n.u===true)o.u=true;
  if(["l","c","r"].includes(n.a))o.a=n.a;
  if(typeof n.rw==="number"&&isFinite(n.rw))o.rw=Math.max(50,Math.min(1600,n.rw));
  if(typeof n.rh==="number"&&isFinite(n.rh))o.rh=Math.max(30,Math.min(1600,n.rh));
  if(typeof n.img==="string"&&n.img.length<=3000000&&IMGOK.test(n.img))o.img=n.img;
  if(typeof n.lt==="string"&&n.lt.trim())o.lt=n.lt.trim().slice(0,40); /* testo sul collegamento */
  return o});
 if(roots!==1)throw new Error("la mappa deve avere esattamente un'idea centrale");
 /* niente cicli: ogni nodo deve risalire alla radice */
 const byId={};nodes.forEach(n=>byId[n.id]=n);
 for(const n of nodes){let c=n,g=0;while(c.p){c=byId[c.p];if(++g>nodes.length)throw new Error("la mappa contiene un collegamento circolare")}}
 return{id:typeof raw.id==="string"&&SAFEID.test(raw.id)?raw.id:uid(),
  name:typeof raw.name==="string"?raw.name.slice(0,100):"",
  bg:HEX.test(raw.bg||"")?raw.bg.toLowerCase():null,nodes};
}
