/* mesa. — demo app */
(function(){
"use strict";
/* ═════════ utils ═════════ */
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const seg=(t,a,b)=>b<=a?(t>=b?1:0):clamp((t-a)/(b-a),0,1);
const ease={out:t=>1-Math.pow(1-t,3),back:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);}};
const pad=n=>String(n).padStart(2,"0");
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>"Rp "+Math.round(n).toLocaleString("id-ID");
const moneyK=n=>"Rp "+Math.round(n/1000)+"K";
const nowTime=()=>{const d=new Date();return pad(d.getHours())+":"+pad(d.getMinutes());};
let _uid=100;const uid=p=>(p||"id")+(_uid++);
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function rotPt(px,py,cx,cy,a){if(!a)return{x:px,y:py};const cs=Math.cos(a),sn=Math.sin(a),dx=px-cx,dy=py-cy;return{x:cx+dx*cs-dy*sn,y:cy+dx*sn+dy*cs};}
const clone=o=>JSON.parse(JSON.stringify(o));
const MQ=matchMedia("(max-width:900px)");
const COARSE=matchMedia("(pointer:coarse)");
const touchUI=()=>MQ.matches||COARSE.matches;
const keyHint=(text,keys)=>touchUI()?text:text+" ("+keys+")";
/* ═════════ sound ═════════ */
const SFX={ctx:null,master:null,on:true,
init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=.3;this.master.connect(this.ctx.destination);}catch(e){}},
tone(f,d,type,g,w){if(!this.ctx)return;w=w||0;const t=this.ctx.currentTime+w,o=this.ctx.createOscillator(),v=this.ctx.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(this.master);o.start(t);o.stop(t+d+.02);},
noise(d,f,g,w){if(!this.ctx)return;w=w||0;const t=this.ctx.currentTime+w,n=Math.floor(this.ctx.sampleRate*d),b=this.ctx.createBuffer(1,n,this.ctx.sampleRate),dd=b.getChannelData(0);for(let i=0;i<n;i++)dd[i]=(Math.random()*2-1)*(1-i/n);const s=this.ctx.createBufferSource();s.buffer=b;const fl=this.ctx.createBiquadFilter();fl.type="bandpass";fl.frequency.value=f;fl.Q.value=.9;const v=this.ctx.createGain();v.gain.value=g;s.connect(fl);fl.connect(v);v.connect(this.master);s.start(t);},
tick(){this.noise(.03,2400,.26);this.tone(170,.025,"square",.05);},
pop(){this.tone(660,.09,"triangle",.11);this.noise(.05,2200,.16,.01);},
type(){this.noise(.02,3000,.14);},
ding(){this.tone(1318.5,.5,"sine",.16);this.tone(2637,.25,"sine",.05);},
whoosh(){this.noise(.13,1100,.22);this.tone(220,.07,"triangle",.06,.02);},
thump(){this.noise(.1,700,.28);this.tone(180,.1,"triangle",.11,.02);},
lock(){this.tone(320,.09,"square",.1);this.noise(.06,1600,.2,.03);},
err(){this.tone(110,.13,"square",.12);},
pay(){this.ding();this.tone(1568,.4,"sine",.12,.09);}};
document.addEventListener("pointerdown",()=>{SFX.init();if(SFX.ctx&&SFX.ctx.state==="suspended")SFX.ctx.resume();},{capture:true});
/* ═════════ icons ═════════ */
const IC={
table:"M2 4h12v5H2zM3.5 9v4M12.5 9v4",counter:"M1.5 5h13v6h-13zM1.5 8h13",
plant:"M8 14V8M8 8C8 5 6 3 3 3c0 3 2 5 5 5zM8 8c0-3 2-5 5-5 0 3-2 5-5 5zM5.5 14h5",
door:"M3 14V2h7v12M3 14h10",label:"M2 3h12v7H8l-3 3v-3H2z",
kitchen:"M5 7a2.5 2.5 0 1 1 1.4-4.6A3 3 0 0 1 12 4.5 2.4 2.4 0 0 1 11 7v5H5zM5 9.5h6",
cashier:"M2 6.5h12v7H2zM5 6.5v-3h6v3M5 9.5h2M9 9.5h2",
edit:"M11 2.5L13.5 5 5 13.5H2.5V11z",trash:"M2.5 4h11M5.5 4V2.5h5V4M4 4l.8 9.5h6.4L12 4",
rotate:"M13.4 8a5.4 5.4 0 1 1-1.6-3.8M13.4 1.6v3h-3",lock:"M3 7h10v7H3zM5.5 7V5a2.5 2.5 0 0 1 5 0v2",
unlock:"M3 7h10v7H3zM5.5 7V5a2.5 2.5 0 0 1 4.9-.7",check:"M3 8.5L6.5 12 13 4.5",
copy:"M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3",user:"M8 7.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zM2.5 14c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5",
print:"M4.5 6V2.5h7V6M4.5 12H3V6h10v6h-1.5M4.5 9.5h7v4h-7z",plus:"M8 3v10M3 8h10",
download:"M8 2v8M5 7.2L8 10.2 11 7.2M2.5 13.5h11",
x:"M4 4l8 8M12 4l-8 8",archive:"M8 2v9M5 8.5L8 11.5 11 8.5M2.5 13a5.5 1.6 0 1 0 11 0 5.5 1.6 0 1 0-11 0",
arrowr:"M3 8h10M9 4l4 4-4 4",warn:"M8 2L15 14H1zM8 6.5v3.5M8 12.1v.4",seat:"M4 13V8.5h8V13M4 8.5V4h8v4.5M2.5 13h11",
frame:"M2 5.5V2h3.5M10.5 2H14v3.5M14 10.5V14h-3.5M5.5 14H2v-3.5",
undo:"M6.5 3.5L3 7l3.5 3.5M3 7h6.5a3.5 3.5 0 0 1 0 7H7",
redo:"M9.5 3.5L13 7l-3.5 3.5M13 7H6.5a3.5 3.5 0 0 0 0 7H9",
labels:"M2 3.5h12v9H2zM4.6 6.6h6.8M4.6 9.4h4.2",
wall:"M2 3.5h12v9H2zM2 8h12M6 3.5V8M10 8v4.5",
grid:"M2 2h5v5H2zM9 9h5v5H9zM9 2h5v5H9zM2 9h5v5H2z",
eraser:"M2.5 11.5L8 6l4 4-3.5 3.5H4.5zM8 6l3-3 4 4-3 3",
save:"M3 2.5h8L13.5 5v8.5h-11zM5 2.5v4h5v-4M5 13.5V9h6v4.5"};
function ic(n,cls){if(n==="dots")return '<svg class="ic fill '+(cls||"")+'" viewBox="0 0 16 16"><circle cx="4" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="12" cy="8" r="1.4"/></svg>';
if(n==="grip")return '<svg class="ic fill '+(cls||"")+'" viewBox="0 0 16 16"><circle cx="5.5" cy="4" r="1.2"/><circle cx="10.5" cy="4" r="1.2"/><circle cx="5.5" cy="8" r="1.2"/><circle cx="10.5" cy="8" r="1.2"/><circle cx="5.5" cy="12" r="1.2"/><circle cx="10.5" cy="12" r="1.2"/></svg>';
return '<svg class="ic '+(cls||"")+'" viewBox="0 0 16 16"><path d="'+(IC[n]||IC.label)+'"/></svg>';}
/* ═════════ data ═════════ */
const CATS=["SNACKS","MAINS","BEVERAGES","DESSERT"];
const CATCODE={SNACKS:"S",MAINS:"M",BEVERAGES:"D",DESSERT:"X"};
function mkTable(id,x,y,w,d,seats,tag,extra){
return Object.assign({id,kind:"table",x,y,w,d,ang:0,chairs:pickChairs(w,d,seats),tag,label:"",locked:false,state:"free",customer:null,party:2,check:null},extra||{});}
const DB={areas:[],activeArea:"a1",menu:[],takeaways:[],notes:[],filed:4,nextNote:22,nextTA:2,archive:{paid:[],notes:[]}};
function seed(){
DB.menu=[
{code:"M01",name:"Nasi Goreng",cat:"MAINS",price:45000,route:"KITCHEN",sold:false},
{code:"M02",name:"House Burger",cat:"MAINS",price:65000,route:"KITCHEN",sold:false},
{code:"S01",name:"Garlic Bread",cat:"SNACKS",price:25000,route:"KITCHEN",sold:false},
{code:"S02",name:"Crispy Calamari",cat:"SNACKS",price:30000,route:"KITCHEN",sold:false},
{code:"D01",name:"Lemonade",cat:"BEVERAGES",price:18000,route:"READY",sold:false},
{code:"D02",name:"Iced Tea",cat:"BEVERAGES",price:12000,route:"READY",sold:false},
{code:"D03",name:"Es Kopi Susu",cat:"BEVERAGES",price:22000,route:"READY",sold:false},
{code:"X01",name:"Tiramisu",cat:"DESSERT",price:35000,route:"READY",sold:false}];
const t1=[];for(let y=0;y<10;y++)for(let x=0;x<12;x++)if(!(x>=9&&y>=8))t1.push(x+","+y);
const t2=[];for(let y=0;y<7;y++)for(let x=0;x<8;x++)t2.push(x+","+y);
const andini={items:[
{code:"S01",name:"Garlic Bread",price:25000,qty:1,route:"KITCHEN",state:"served",noteId:null},
{code:"X01",name:"Tiramisu",price:35000,qty:1,route:"READY",state:"served",noteId:null}],status:"open"};
const budi={items:[
{code:"M01",name:"Nasi Goreng",price:45000,qty:2,route:"KITCHEN",state:"cooking",noteId:"n18"},
{code:"S02",name:"Crispy Calamari",price:30000,qty:1,route:"KITCHEN",state:"cooking",noteId:"n18"},
{code:"D01",name:"Lemonade",price:18000,qty:1,route:"READY",state:"served",noteId:null}],status:"open"};
const sari={items:[
{code:"M01",name:"Nasi Goreng",price:45000,qty:1,route:"KITCHEN",state:"served",noteId:null},
{code:"D01",name:"Lemonade",price:18000,qty:2,route:"READY",state:"served",noteId:null}],status:"open"};
DB.areas=[
{id:"a1",name:"MAIN AREA",tiles:new Set(t1),objects:[
mkTable("t1",1,1,2,1,2,"T1"),
mkTable("t2",4,1,2,1,2,"T2",{state:"seated",customer:"Andini",party:2,check:andini}),
mkTable("t3",7,1,2,2,4,"T3"),
mkTable("t4",1,4,2,2,4,"T4",{state:"seated",customer:"Budi",party:3,check:budi}),
mkTable("t5",4,4,1,2,2,"T5",{state:"reserved",party:2}),
mkTable("t6",7,4,2,2,4,"T6"),
{id:"bar",kind:"counter",x:6,y:8,w:3,d:1,label:"BAR"},
{id:"kz",kind:"kitchen",x:9,y:7,w:3,d:1,label:"KITCHEN"},
{id:"cz",kind:"cashier",x:6,y:7,w:3,d:1,label:"CASHIER"},
{id:"dr",kind:"door",x:5,y:9,w:1,d:1,rot:2},
{id:"pl1",kind:"plant",x:0,y:0,w:1,d:1,seed:11},
{id:"pl2",kind:"plant",x:11,y:0,w:1,d:1,seed:22},
{id:"pl3",kind:"plant",x:0,y:9,w:1,d:1,seed:33},
{id:"lb1",kind:"label",x:9,y:0,w:1,d:1,label:"WINDOW ROW"}]},
{id:"a2",name:"PRIVATE ROOM",tiles:new Set(t2),objects:[
mkTable("t7",1,1,2,1,2,"T7"),
mkTable("t8",4,1,2,1,2,"T8"),
mkTable("t9",1,3,2,2,4,"T9",{state:"seated",customer:"Sari",party:2,check:sari}),
mkTable("t10",4,3,2,2,4,"T10",{state:"reserved",customer:"Tono",party:4}),
{id:"pl4",kind:"plant",x:7,y:0,w:1,d:1,seed:44},
{id:"dr2",kind:"door",x:3,y:6,w:1,d:1,rot:2},
{id:"lb2",kind:"label",x:5,y:0,w:1,d:1,label:"QUIET SIDE"}]}];
DB.takeaways=[{id:"ta1",tag:"TA1",customer:"Dewi",status:"open",items:[
{code:"M01",name:"Nasi Goreng",price:45000,qty:1,route:"KITCHEN",state:"cooking",noteId:"n21"},
{code:"D01",name:"Lemonade",price:18000,qty:1,route:"READY",state:"served",noteId:null}]}];
DB.notes=[
{id:"n18",num:18,mode:"T4",ta:false,cust:"Budi",time:"12:37",ref:{type:"table",id:"t4"},lines:[{qty:2,name:"Nasi Goreng",done:true},{qty:1,name:"Crispy Calamari",done:false}]},
{id:"n21",num:21,mode:"TAKEAWAY",ta:true,cust:"Dewi",time:"12:40",ref:{type:"ta",id:"ta1"},lines:[{qty:1,name:"Nasi Goreng",done:false}]}];
DB.archive.notes=[
{num:12,mode:"T1",cust:"Wawan",time:"11:48",items:1},
{num:14,mode:"TAKEAWAY",cust:"Sinta",time:"12:02",items:1},
{num:15,mode:"T6",cust:"Joko",time:"12:15",items:2},
{num:16,mode:"T7",cust:"Mega",time:"12:24",items:1}];
DB.archive.paid=[
{name:"Wawan",ref:"T1 · 2 GUESTS",time:"11:52",items:[["1× Nasi Goreng",45000],["1× Iced Tea",12000]],total:57000,tender:60000,change:3000},
{name:"Sinta",ref:"TA · TAKEAWAY",time:"12:05",items:[["1× House Burger",65000]],total:65000,tender:100000,change:35000}];
}
const area=()=>DB.areas.find(a=>a.id===DB.activeArea)||DB.areas[0];
const allTables=()=>DB.areas.flatMap(a=>a.objects.filter(o=>o.kind==="table").map(o=>({o,a})));
const findTable=id=>{for(const a of DB.areas){const o=a.objects.find(o=>o.id===id);if(o)return{o,a};}return null;};
const findTA=id=>DB.takeaways.find(t=>t.id===id);
const checkTotal=items=>items.reduce((s,i)=>s+i.price*i.qty,0);
const nextTag=()=>{let m=0;allTables().forEach(({o})=>{const n=parseInt(String(o.tag).replace(/\D/g,""))||0;if(n>m)m=n;});return "T"+(m+1);};
const nextCode=cat=>{const p=CATCODE[cat];let m=0;DB.menu.forEach(i=>{if(i.code[0]===p)m=Math.max(m,parseInt(i.code.slice(1))||0);});return p+pad(m+1);};
/* ═════════ ui state ═════════ */
const UI={tab:"area",sel:null,draft:{name:"",party:2},
cash:{q:"",minSeats:0,seatedOnly:false,menuQ:"",cat:"ALL"},
lib:{q:"",cat:"ALL",sold:false,sort:"code"},
area:{selIds:[],multiMode:false,hoverId:null,mode:"normal",placeKind:null,erase:false,floor:false,floorAdd:true,seg:"edit",labels:true,walls:false,is3D:true,query:""}};
const selObjs=()=>{const a=area();return UI.area.selIds.map(id=>a.objects.find(o=>o.id===id)).filter(Boolean);};
const primarySel=()=>{const ids=UI.area.selIds;if(!ids.length)return null;const a=area();return a.objects.find(o=>o.id===ids[ids.length-1])||null;};
function selectSingle(id){UI.area.selIds=[id];}
function toggleSelect(id){const s=UI.area.selIds,i=s.indexOf(id);if(i>=0)s.splice(i,1);else s.push(id);}
function clearSelection(){UI.area.selIds=[];UI.area.multiMode=false;}
/* ═════════ toast / confirm / ctx / modal ═════════ */
function toast(msg,kind,action){
kind=kind||"info";const root=$("#toastRoot");
while(root.children.length>=3)root.firstChild.remove();
const t=document.createElement("div");t.className="toast "+kind;
t.innerHTML=ic(kind==="ok"?"check":kind==="err"?"x":kind==="warn"?"warn":"label")+"<span>"+esc(msg)+"</span>"+(action?"<button>"+esc(action.label)+"</button>":"");
if(action)t.querySelector("button").addEventListener("click",()=>{action.fn();kill();});
root.appendChild(t);
let killed=false;const kill=()=>{if(killed)return;killed=true;t.classList.add("out");setTimeout(()=>t.remove(),260);};
setTimeout(kill,action?5200:2600);}
let modalClose=null;
function openModal(html,opts){
closeModal();opts=opts||{};
const root=$("#modalRoot");root.classList.add("open");
root.innerHTML='<div class="scrim"></div><div class="modal '+(opts.cls||"")+'" role="dialog" aria-modal="true">'+html+"</div>";
const m=root.querySelector(".modal");
root.querySelector(".scrim").addEventListener("click",()=>{if(!opts.locked)closeModal();});
modalClose=()=>{root.classList.remove("open");root.innerHTML="";modalClose=null;if(opts.onClose)opts.onClose();};
const f=m.querySelector("input,button");if(f)setTimeout(()=>f.focus(),60);
return m;}
function closeModal(){if(modalClose)modalClose();}
function confirmBox(title,msg,label,fn,danger){
const m=openModal('<header><span class="mtitle">'+esc(title)+'</span><span class="sp"></span><button class="x" data-m="x">×</button></header><div class="m-body"><p style="font-size:12px;color:var(--muted);margin-bottom:18px">'+esc(msg)+'</p><div class="row"><button class="btn" data-m="x">CANCEL</button><button class="btn '+(danger?"dangerOn":"primary")+'" data-m="ok">'+esc(label)+"</button></div></div>");
m.querySelectorAll('[data-m="x"]').forEach(b=>b.addEventListener("click",closeModal));
m.querySelector('[data-m="ok"]').addEventListener("click",()=>{closeModal();fn();});}
let ctxClose=null;
function openCtx(x,y,title,items){
closeCtx();const root=$("#ctxRoot");
const c=document.createElement("div");c.className="ctx";
let h='<div class="ct">'+esc(title)+"</div>";
items.forEach((it,i)=>{
if(it.sep){h+='<div class="csep"></div>';return;}
if(it.step){h+='<div class="cstep"><span class="k">'+esc(it.label)+'</span><div class="step mini"><button data-ci="'+i+'" data-d="-1">−</button><span class="v" id="ctxStepV">'+it.n+'</span><button data-ci="'+i+'" data-d="1">+</button></div></div>';return;}
h+='<button class="ci'+(it.danger?" danger":"")+'" data-ci="'+i+'">'+ic(it.icon)+"<span>"+esc(it.label)+"</span></button>";});
c.innerHTML=h;root.appendChild(c);
const w=c.offsetWidth,ht=c.offsetHeight;
c.style.left=clamp(x,8,innerWidth-w-8)+"px";
c.style.top=clamp(y,8,innerHeight-ht-8)+"px";
c.querySelectorAll("[data-ci]").forEach(b=>b.addEventListener("click",()=>{
const it=items[+b.dataset.ci];
if(it.step){it.onStep(+b.dataset.d);const v=c.querySelector("#ctxStepV");if(v)v.textContent=it.getN();return;}
closeCtx();it.fn();}));
const off=e=>{if(!c.contains(e.target))closeCtx();};
setTimeout(()=>document.addEventListener("pointerdown",off),0);
ctxClose=()=>{document.removeEventListener("pointerdown",off);c.remove();ctxClose=null;};}
function closeCtx(){if(ctxClose)ctxClose();}
/* ═════════ mobile section overlay ═════════ */
const mnavRoot=$("#mnavRoot");
function syncMnav(){
mnavRoot.querySelectorAll(".mnav-item").forEach(b=>b.classList.toggle("active",b.dataset.tab===UI.tab));
$("#mobileTab").textContent=UI.tab.toUpperCase();
const n=DB.notes.length,mb=$("#mnavKitBadge");mb.textContent=n;mb.classList.toggle("hidden",n===0);}
function openMnav(){mnavRoot.classList.remove("hidden");$("#burgerBtn").setAttribute("aria-expanded","true");syncMnav();SFX.whoosh();}
function closeMnav(){if(mnavRoot.classList.contains("hidden"))return;mnavRoot.classList.add("hidden");$("#burgerBtn").setAttribute("aria-expanded","false");SFX.tick();}
$("#burgerBtn").addEventListener("click",()=>{mnavRoot.classList.contains("hidden")?openMnav():closeMnav();});
mnavRoot.addEventListener("click",e=>{
if(e.target.closest("[data-mnav-x]")||e.target.classList.contains("mnav-scrim")){closeMnav();return;}
const it=e.target.closest(".mnav-item");if(it){setTab(it.dataset.tab);closeMnav();}});
/* ═════════ header / tabs ═════════ */
function setTab(t){
if(UI.tab===t){syncMnav();return;}UI.tab=t;SFX.whoosh();
if(noteDrag&&!noteDrag.flying){if(!noteDrag.pending)noteDrag.el.remove();noteDrag=null;$("#spikeWrap").classList.remove("hot");spikeDropHide();}
document.querySelectorAll(".ntab").forEach(b=>b.classList.toggle("active",b.dataset.tab===t));
document.querySelectorAll(".view").forEach(v=>v.classList.remove("active","enter"));
const v=$("#view-"+t);v.classList.add("active");void v.offsetWidth;v.classList.add("enter");
cancelAreaInteractions();
if(t==="area")requestAnimationFrame(()=>{resizePlan();});
if(t==="cashier"){renderRail();renderMenuGrid();renderCheck();}
if(t==="kitchen"){renderBoards();drawSpike(1);renderToday();}
if(t==="menu")renderLib();
syncMnav();}
$("#nav").addEventListener("click",e=>{const b=e.target.closest(".ntab");if(b)setTab(b.dataset.tab);});
$("#brandBtn").addEventListener("click",()=>setTab("area"));
function kitBadge(){const n=DB.notes.length;const b=$("#kitBadge");b.textContent=n;b.classList.toggle("hidden",n===0);
const mb=$("#mnavKitBadge");mb.textContent=n;mb.classList.toggle("hidden",n===0);}
function tickClock(){$("#clock").textContent=nowTime();const mc=$("#mnavClock");if(mc)mc.textContent=nowTime();}
setInterval(tickClock,10000);
/* ═════════ floor geometry ═════════ */
const TW=36,TH=18,ZH=30,T2=34,MAXW=20,MAXD=14,GAP=.34;
/* collision footprint = the drawn chair size.
   touching backs / touching a table edge is fine — only real overlap is blocked. */
const CHAIR=.32;
let V={s:1,px:0,py:0},FLAT=false;
function view(w,d,cx,cy,s){V=FLAT?{s,px:cx-w*T2*s/2,py:cy-d*T2*s/2}:{s,px:cx-((w-d)*TW/2)*s,py:cy-((w+d)*TH/2)*s};}
function P(x,y,z){z=z||0;return FLAT?{x:V.px+x*T2*V.s,y:V.py+y*T2*V.s}:{x:V.px+(x-y)*TW*V.s,y:V.py+((x+y)*TH-z*ZH)*V.s};}
function invP(sx,sy,z){z=z||0;
if(FLAT)return{x:(sx-V.px)/(T2*V.s),y:(sy-V.py)/(T2*V.s)};
const a=(sx-V.px)/(TW*V.s),b=(sy-V.py)/(TH*V.s)+z*ZH/TH;return{x:(a+b)/2,y:(b-a)/2};}
function fpoly(x,y,w,d,z){return[P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)];}
function chairSlots(w,d){const out=[];const us=L=>{const a=[];if(L<1)a.push(L/2);else for(let u=.5;u<L-.24;u+=.5)a.push(u);return a;};
us(w).forEach(u=>{out.push({side:0,t:u/w});out.push({side:2,t:u/w});});
us(d).forEach(u=>{out.push({side:1,t:u/d});out.push({side:3,t:u/d});});return out;}
function slotLocal(w,d,s){if(s.side===0)return{x:s.t*w,y:-GAP};if(s.side===1)return{x:w+GAP,y:s.t*d};if(s.side===2)return{x:s.t*w,y:d+GAP};return{x:-GAP,y:s.t*d};}
function distributeSlots(ordered,n){
n=Math.min(n,ordered.length);
const out=[],used=new Set();
for(let i=0;i<n;i++){
let idx=n===1?0:Math.round(i*ordered.length/n);
while(used.has(idx))idx=(idx+1)%ordered.length;
used.add(idx);out.push(ordered[idx]);}
return out;}
function pickChairs(w,d,n){
const us=L=>{const a=[];if(L<1)a.push(L/2);else for(let u=.5;u<L-.24;u+=.5)a.push(u);return a;};
const ordered=[];
us(w).forEach(u=>ordered.push({side:0,t:u/w}));
us(d).forEach(u=>ordered.push({side:1,t:u/d}));
us(w).slice().reverse().forEach(u=>ordered.push({side:2,t:u/w}));
us(d).slice().reverse().forEach(u=>ordered.push({side:3,t:u/d}));
return distributeSlots(ordered,n);}
function rectOf(o){const cx=o.x+o.w/2,cy=o.y+o.d/2,a=o.ang||0;
const ex=(Math.abs(Math.cos(a))*o.w+Math.abs(Math.sin(a))*o.d)/2,ey=(Math.abs(Math.sin(a))*o.w+Math.abs(Math.cos(a))*o.d)/2;
return{x:cx-ex,y:cy-ey,w:ex*2,h:ey*2};}
function slotChairRect(o,s){
const cx=o.x+o.w/2,cy=o.y+o.d/2,lp=slotLocal(o.w,o.d,s);
const p=rotPt(o.x+lp.x,o.y+lp.y,cx,cy,o.ang||0),h=CHAIR/2;
return{x:p.x-h,y:p.y-h,w:CHAIR,h:CHAIR};}
function chairRectsOf(o){
if(o.kind!=="table"||!o.chairs)return[];
return o.chairs.map(s=>slotChairRect(o,s));}
function worldRects(o){return[rectOf(o),...chairRectsOf(o)];}
function overlap(r1,r2){const e=.02;return r1.x<r2.x+r2.w-e&&r1.x+r1.w>r2.x+e&&r1.y<r2.y+r2.h-e&&r1.y+r1.h>r2.y+e;}
function tilesFree(a,rect){
const x0=Math.floor(rect.x+1e-6),x1=Math.ceil(rect.x+rect.w-1e-6)-1,y0=Math.floor(rect.y+1e-6),y1=Math.ceil(rect.y+rect.h-1e-6)-1;
if(x0<0||y0<0||x1>=MAXW||y1>=MAXD)return false;
for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(!a.tiles.has(x+","+y))return false;
return true;}
/* a chair slot needs floor under it AND no overlap with neighbours.
   flush table-to-table sides and off-floor sides have no slot. */
function slotFree(a,o,s){
const r=slotChairRect(o,s);
if(!tilesFree(a,r))return false;
for(const t of a.objects){if(t.id===o.id||t.kind==="label")continue;
if(worldRects(t).some(r2=>overlap(r,r2)))return false;}
return true;}
function freeChairSlots(o){const a=area();return chairSlots(o.w,o.d).filter(s=>slotFree(a,o,s));}
function pickChairsFor(o,n){
const slots=freeChairSlots(o);
if(!slots.length)return pickChairs(o.w,o.d,n);
return distributeSlots(slots,n);}
function chairSlotsCount(o){return freeChairSlots(o).length;}
/* body AND every chair must sit on floor tiles; nothing may overlap.
   labels are floor annotations: anywhere inside the grid, no collisions. */
function objFits(a,o,ignore){
const ign=Array.isArray(ignore)?ignore:(ignore?[ignore]:[]);
const rs=worldRects(o);
if(o.kind==="label"){const r=rs[0];
return r.x>=-1e-6&&r.y>=-1e-6&&r.x+r.w<=MAXW+1e-6&&r.y+r.h<=MAXD+1e-6;}
if(!rs.every(r=>tilesFree(a,r)))return false;
for(const t of a.objects){if(ign.includes(t.id)||t.kind==="label")continue;
const tr=worldRects(t);
if(rs.some(r=>tr.some(r2=>overlap(r,r2))))return false;}
return true;}
function objectOnCell(a,cx,cy){const cell={x:cx,y:cy,w:1,h:1};
return a.objects.some(o=>o.kind!=="label"&&overlap(cell,rectOf(o)));}
function tileConnected(a,cx,cy){
return !a.tiles.size||a.tiles.has((cx-1)+","+cy)||a.tiles.has((cx+1)+","+cy)||a.tiles.has(cx+","+(cy-1))||a.tiles.has(cx+","+(cy+1));}
function resizable(o){return o.kind==="table"||o.kind==="counter"||o.kind==="kitchen"||o.kind==="cashier";}
function rotatable(o){return o.kind==="table"||o.kind==="door"||o.kind==="counter"||o.kind==="kitchen"||o.kind==="cashier";}
/* ═════════ history ═════════ */
let hist=[],redoStack=[];
function snapAreas(){return{active:DB.activeArea,areas:DB.areas.map(a=>({id:a.id,name:a.name,tiles:[...a.tiles],objects:clone(a.objects)}))};}
function pushHistory(snap){hist.push(snap||snapAreas());if(hist.length>60)hist.shift();redoStack.length=0;syncHistoryBtns();}
function syncHistoryBtns(){$("#undoBtn").disabled=!hist.length;$("#redoBtn").disabled=!redoStack.length;}
function applySnap(s){
const live=new Map();
DB.areas.forEach(a=>a.objects.forEach(o=>{if(o.kind==="table")live.set(o.id,{o,aId:a.id});}));
DB.areas=s.areas.map(a=>({id:a.id,name:a.name,tiles:new Set(a.tiles),objects:clone(a.objects)}));
DB.areas.forEach(a=>a.objects.forEach(o=>{if(o.kind==="table"){const lv=live.get(o.id);
if(lv){o.state=lv.o.state;o.customer=lv.o.customer;o.party=lv.o.party;o.check=lv.o.check;o.history=lv.o.history;}}}));
live.forEach((lv,id)=>{if(lv.o.state==="seated"&&!findTable(id)){const a=DB.areas.find(x=>x.id===lv.aId)||DB.areas[0];if(a)a.objects.push(clone(lv.o));}});
DB.activeArea=DB.areas.some(a=>a.id===s.active)?s.active:DB.areas[0].id;
UI.area.selIds=UI.area.selIds.filter(id=>area().objects.some(o=>o.id===id));
if(!UI.area.selIds.length)UI.area.multiMode=false;
cancelAreaInteractions();
renderAreaTabs();renderSide();floorSizeText();renderRail();renderCheck();kitBadge();}
function undo(){
if(drag||press)return;
if(!hist.length){toast("Nothing to undo","info");SFX.err();return;}
redoStack.push(snapAreas());if(redoStack.length>60)redoStack.shift();
applySnap(hist.pop());syncHistoryBtns();SFX.tick();}
function redo(){
if(drag||press)return;
if(!redoStack.length){toast("Nothing to redo","info");SFX.err();return;}
hist.push(snapAreas());if(hist.length>60)hist.shift();
applySnap(redoStack.pop());syncHistoryBtns();SFX.tick();}
$("#undoBtn").addEventListener("click",undo);
$("#redoBtn").addEventListener("click",redo);
/* ═════════ clipboard ═════════ */
let CLIP=[];
function stripForCopy(o){const c=clone(o);delete c._born;delete c._angT;
if(c.kind==="table"){c.state="free";c.customer=null;c.check=null;c.locked=false;c.party=2;delete c.history;}
else c.locked=false;
return c;}
function copySelection(silent){
const objs=selObjs();
if(!objs.length){if(!silent){toast("Select something first","info");SFX.err();}return false;}
CLIP=objs.map(stripForCopy);
if(!silent){toast(objs.length+" copied"+(touchUI()?"":" · Ctrl+V to paste"),"ok");SFX.tick();}
return true;}
/* find any clear spot: near the original first, then scan the whole floor */
function findPlacement(a,src){
const near=[[1,1],[1,0],[0,1],[2,2],[-1,1],[2,0],[0,2],[3,3],[-2,-2],[0,-2],[-2,0]];
for(const[dx,dy]of near){
const cs=src.map(o=>{const c=clone(o);c.x=o.x+dx;c.y=o.y+dy;return c;});
if(cs.every(c=>objFits(a,c,[])))return{dx,dy};}
let x0=1e9,y0=1e9;
src.forEach(o=>{const r=rectOf(o);x0=Math.min(x0,r.x);y0=Math.min(y0,r.y);});
for(let y=0;y<MAXD;y+=.5)for(let x=0;x<MAXW;x+=.5){
const dx=x-x0,dy=y-y0;
if(!dx&&!dy)continue;
const cs=src.map(o=>{const c=clone(o);c.x=o.x+dx;c.y=o.y+dy;return c;});
if(cs.every(c=>objFits(a,c,[])))return{dx,dy};}
return null;}
function placeGroup(src){
const here=area();
const order=[here,...DB.areas.filter(x=>x!==here)];
for(const a of order){
const spot=findPlacement(a,src);
if(!spot)continue;
pushHistory();const ids=[];
src.forEach(o=>{const c=clone(o);c.x=o.x+spot.dx;c.y=o.y+spot.dy;
c.id=uid(c.kind);c._born=performance.now();
if(c.kind==="table")c.tag=nextTag();
a.objects.push(c);ids.push(c.id);});
if(a!==here){DB.activeArea=a.id;cancelAreaInteractions();
UI.area.floor=false;UI.area.erase=false;UI.area.mode="normal";UI.area.placeKind=null;
fitView();floorSizeText();
toast("No room here — pasted in "+a.name,"info");}
UI.area.selIds=ids;UI.area.multiMode=ids.length>1;
SFX.pop();renderSide();renderAreaTabs();renderRail();syncModeUI();
return ids;}
toast("No clear space on any floor","err");SFX.err();return null;}
function pasteClipboard(){
if(!CLIP.length){toast("Clipboard is empty","info");SFX.err();return;}
const ids=placeGroup(CLIP);if(ids)toast(ids.length+" pasted","ok");}
function duplicateSelection(){
const objs=selObjs();if(!objs.length)return;
const ids=placeGroup(objs.map(stripForCopy));if(ids)toast("Duplicated","ok");}
function cutSelection(){
if(copySelection(true)){const n=CLIP.length;deleteSelection(true);toast(n+" cut"+(touchUI()?"":" · Ctrl+V to paste"),"info");}}
/* ═════════ plan canvas ═════════ */
const cv=$("#plan"),wrapEl=$("#canvasWrap");
const DPR=Math.max(1,Math.min(2,devicePixelRatio||1));
let G=cv.getContext("2d"),CW=800,CH=600,baseS=1;
const FONT='Consolas,"Cascadia Mono","IBM Plex Mono",Menlo,monospace';
const C={surface:"#fbfaf6",paper:"#fffef9",ink:"#201f1b",muted:"#716d63",faint:"#a39e91",line:"#e4e1d7",line2:"#cfcbc0",
blue:"#2f54eb",blueDeep:"#1d39c4",blueTint:"#edf1fe",green:"#189a6c",greenTint:"#e4f5ee",amber:"#f0a020",amberTint:"#fdf3df",
orange:"#f76b15",red:"#e5484d",redTint:"#fdecec"};
function resizePlan(){
const r=wrapEl.getBoundingClientRect();
if(r.width<10||r.height<10)return;
const nw=Math.round(r.width),nh=Math.round(r.height);
if(nw===CW&&nh===CH&&cv.width===nw*DPR)return;
const oldW=CW,oldH=CH;CW=nw;CH=nh;cv.width=CW*DPR;cv.height=CH*DPR;
V.px+=(CW-oldW)/2;V.py+=(CH-oldH)/2;}
new ResizeObserver(()=>{resizePlan();}).observe(wrapEl);
function fitView(){
resizePlan();const a=area();
FLAT=!UI.area.is3D;
let x0=0,y0=0,x1=10,y1=8;
if(a.tiles.size){x0=1e9;y0=1e9;x1=-1e9;y1=-1e9;
a.tiles.forEach(k=>{const[x,y]=k.split(",").map(Number);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);});}
view(1,1,0,0,1);
const wallZ=(FLAT||!UI.area.walls)?0:.85;
const pts=[P(x0,y0,0),P(x1,y0,0),P(x1,y1,0),P(x0,y1,0),P(x0,y0,wallZ),P(x1,y0,wallZ)];
let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;pts.forEach(p=>{bx0=Math.min(bx0,p.x);by0=Math.min(by0,p.y);bx1=Math.max(bx1,p.x);by1=Math.max(by1,p.y);});
const mob=MQ.matches;
const pd=mob?20:52;
let s=clamp(Math.min((CW-pd*2)/(bx1-bx0),(CH-pd*2)/(by1-by0)),.25,mob?6:3.4);
if(mob){s=Math.min(s*1.32,6);if(FLAT)s*=.85;}
V={s,px:CW/2-(bx0+bx1)/2*s,py:CH/2-(by0+by1)/2*s};baseS=s;
zoomLabel();}
function zoomLabel(){$("#zoomPct").textContent=Math.round(V.s/baseS*100)+"%";}
function zoomAt(f,mx,my){const ns=clamp(V.s*f,baseS*.4,baseS*(MQ.matches?4.6:2.6));const k=ns/V.s;V.px=mx-(mx-V.px)*k;V.py=my-(my-V.py)*k;V.s=ns;zoomLabel();}
$("#zoomIn").addEventListener("click",()=>{zoomAt(1.15,CW/2,CH/2);SFX.tick();});
$("#zoomOut").addEventListener("click",()=>{zoomAt(1/1.15,CW/2,CH/2);SFX.tick();});
$("#fitBtn").addEventListener("click",()=>{fitView();SFX.tick();});
function syncWallBtn(){
const b=$("#wallsBtn"),on=UI.area.is3D;
b.disabled=!on;
b.classList.toggle("on",UI.area.walls&&on);
b.setAttribute("aria-pressed",String(UI.area.walls&&on));
b.setAttribute("aria-disabled",String(!on));
b.title=on?"Toggle perimeter walls":"Walls are only visible in 3D";}
function syncDimBtns(){$("#dimFloat").querySelector("span").textContent=UI.area.is3D?"3D":"2D";syncWallBtn();}
function toggleDim(){UI.area.is3D=!UI.area.is3D;syncDimBtns();fitView();SFX.whoosh();}
$("#dimFloat").addEventListener("click",toggleDim);
$("#labelsBtn").addEventListener("click",()=>{UI.area.labels=!UI.area.labels;
$("#labelsBtn").classList.toggle("on",UI.area.labels);$("#labelsBtn").setAttribute("aria-pressed",String(UI.area.labels));SFX.tick();});
$("#wallsBtn").addEventListener("click",()=>{if(!UI.area.is3D)return;UI.area.walls=!UI.area.walls;syncWallBtn();fitView();SFX.tick();});
const areaTools=$("#areaTools"),toolsSlot=$("#toolsSlot"),areaTop=$("#areaTop");
function placeTools(){
if(MQ.matches){if(areaTools.parentElement!==toolsSlot)toolsSlot.appendChild(areaTools);}
else{if(areaTools.parentElement!==areaTop)areaTop.appendChild(areaTools);}}
/* ── ink drawing ── */
function ink(a,w){G.strokeStyle=C.ink;G.globalAlpha=a;G.lineWidth=w||1.15;G.lineCap="round";G.lineJoin="round";}
function path(pts){G.beginPath();G.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)G.lineTo(pts[i].x,pts[i].y);G.closePath();}
function inkLine(a,b,seed,amp){amp=amp==null?1:amp;const r=rng(seed),base=G.globalAlpha,j=()=>(r()-.5)*2*amp;
for(let p=0;p<2;p++){G.globalAlpha=base*(p?.3:.92);const mx=(a.x+b.x)/2+j(),my=(a.y+b.y)/2+j();
G.beginPath();G.moveTo(a.x+j()*.5,a.y+j()*.5);G.quadraticCurveTo(mx,my,b.x+j()*.5,b.y+j()*.5);G.stroke();}G.globalAlpha=base;}
function inkPoly(pts,seed,amp){for(let i=0;i<pts.length;i++)inkLine(pts[i],pts[(i+1)%pts.length],seed+i*17,amp);}
function fillPoly(pts,col,a){path(pts);G.globalAlpha=a==null?1:a;G.fillStyle=col;G.fill();G.globalAlpha=1;}
function hatch(pts,gap,a,dir,seed){G.save();path(pts);G.clip();
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);});
ink(a,.75);const span=(x1-x0)+(y1-y0),r=rng(seed);
for(let d=-span;d<span;d+=gap){const j=(r()-.5);G.beginPath();
if(dir>0){G.moveTo(x0+d,y0);G.lineTo(x0+d+(y1-y0)+j,y1);}else{G.moveTo(x1-d,y0);G.lineTo(x1-d-(y1-y0)+j,y1);}G.stroke();}
G.restore();G.globalAlpha=1;}
function centroid(pts){let x=0,y=0;pts.forEach(p=>{x+=p.x;y+=p.y;});return{x:x/pts.length,y:y/pts.length};}
function txt(s,x,y,size,align,bold,a,col){if(a<=0)return;G.globalAlpha=a==null?1:a;G.fillStyle=col||C.ink;
G.font=(bold!==false?"700 ":"400 ")+size+"px "+FONT;G.textAlign=align||"left";G.textBaseline="middle";G.fillText(s,x,y);G.globalAlpha=1;}
function padlock(x,y,s,col){G.save();G.strokeStyle=col;G.lineWidth=1.3;G.strokeRect(x-s*.36,y-s*.06,s*.72,s*.56);G.beginPath();G.arc(x,y-s*.06,s*.26,Math.PI,0);G.stroke();G.restore();}
function chairAt(wx,wy,side,seed,active,ang){
const s=CHAIR/2,h=FLAT?0:.16;
const R=(px,py)=>ang?rotPt(px,py,wx,wy,ang):{x:px,y:py};
const c4=[[-s,-s],[s,-s],[s,s],[-s,s]].map(p=>R(wx+p[0],wy+p[1]));
const g=c4.map(p=>P(p.x,p.y,0)),t=c4.map(p=>P(p.x,p.y,h));
if(!FLAT){const faces=[0,1,2,3].map(i=>({i,y:(g[i].y+g[(i+1)%4].y)/2,q:[t[i],t[(i+1)%4],g[(i+1)%4],g[i]]}));
faces.sort((a,b)=>b.y-a.y);fillPoly(faces[0].q,C.paper);fillPoly(faces[1].q,C.paper);
const verts=[...new Set([faces[0].i,(faces[0].i+1)%4,faces[1].i,(faces[1].i+1)%4])];
ink(.7,1);verts.forEach(i=>inkLine(t[i],g[i],seed+6+i,.4));}
fillPoly(t,C.paper);ink(.85,1);inkPoly(t,seed,.5);
let a,b;
if(side===0){a=[wx-s,wy-s];b=[wx+s,wy-s];}else if(side===1){a=[wx+s,wy-s];b=[wx+s,wy+s];}
else if(side===2){a=[wx-s,wy+s];b=[wx+s,wy+s];}else{a=[wx-s,wy-s];b=[wx-s,wy+s];}
const ra=R(a[0],a[1]),rb=R(b[0],b[1]),bh=h+(FLAT?0:.26);
const p1=P(ra.x,ra.y,h),p2=P(rb.x,rb.y,h),p3=P(rb.x,rb.y,bh),p4=P(ra.x,ra.y,bh);
if(!FLAT){fillPoly([p1,p2,p3,p4],C.paper);ink(.9,1.1);inkPoly([p1,p2,p3,p4],seed+8,.4);}
else{ink(.9,1.5);inkLine(p1,p2,seed+8,.4);}
if(active){const cp=P(wx,wy,FLAT?0:.2);G.fillStyle=C.blue;G.beginPath();G.arc(cp.x,cp.y,5,0,7);G.fill();
G.strokeStyle=C.blue;G.lineWidth=1.4;G.beginPath();G.arc(cp.x,cp.y,8.5,0,7);G.stroke();G.globalAlpha=1;}}
function headDot(wx,wy){const p=P(wx,wy,FLAT?0:.62),r=4.4*Math.sqrt(V.s);
G.fillStyle=C.paper;G.beginPath();G.arc(p.x,p.y,r,0,7);G.fill();
ink(.95,1);G.beginPath();G.arc(p.x,p.y,r,0,7);G.stroke();
G.beginPath();G.arc(p.x,p.y+r*1.9,r*1.25,Math.PI*1.15,Math.PI*1.85);G.stroke();
G.fillStyle=C.ink;G.globalAlpha=.9;G.fillRect(p.x-r*.4,p.y-r*.1,1.2,1.2);G.fillRect(p.x+r*.25,p.y-r*.1,1.2,1.2);G.globalAlpha=1;}
function tagPill(cx,cy,label,st,locked){const fs=10*Math.max(.8,Math.sqrt(V.s));
G.font="700 "+fs+"px "+FONT;const lw=locked?fs+3:0,w=G.measureText(label).width+13+lw,h=fs+8,x=cx-w/2,y=cy-h/2;
const bg=st==="seated"?C.blue:st==="reserved"?C.amber:st==="paid"?C.green:"#fff";
const fg=st==="seated"||st==="paid"?"#fff":C.ink;
G.save();G.shadowColor="rgba(32,31,27,.22)";G.shadowBlur=6;G.shadowOffsetY=2;
G.beginPath();G.rect(x,y,w,h);G.fillStyle=bg;G.fill();G.restore();
G.beginPath();G.rect(x,y,w,h);G.strokeStyle=st==="free"?C.line2:bg;G.lineWidth=1;G.stroke();
if(locked)padlock(x+8,y+h/2,fs*.85,fg);
txt(label,x+lw+(w-lw)/2,y+h/2+.5,fs,"center",true,1,fg);}
function table(o){
const seed=(o.seed||7)*31,x=o.x,y=o.y,w=o.w,d=o.d,h=FLAT?0:.42;
const ang=o.ang||0,cx=x+w/2,cy=y+d/2;
const R=(px,py)=>ang?rotPt(px,py,cx,cy,ang):{x:px,y:py};
const cor=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(p=>R(p[0],p[1]));
const top=cor.map(c=>P(c.x,c.y,h)),gnd=cor.map(c=>P(c.x,c.y,0));
const chairs=o.chairs||pickChairs(w,d,o.seats||2);
const tDepth=P(cx,cy,0).y;
/* backrest always uses the slot's own side — chairs face the table, never a neighbour */
const cd=chairs.map((s,i)=>{const lp=slotLocal(w,d,s),wp=R(x+lp.x,y+lp.y);
return{s,i,wp,face:s.side,depth:P(wp.x,wp.y,0).y};});
const drawChair=c=>{const live=o.liveChair===c.i;
chairAt(c.wp.x,c.wp.y,c.face,seed+50+c.i*31,live,ang);
if(o.dots&&!o.locked&&!live){const cp=P(c.wp.x,c.wp.y,FLAT?0:.2);G.fillStyle=C.ink;G.globalAlpha=.5;G.beginPath();G.arc(cp.x,cp.y,3.2,0,7);G.fill();G.globalAlpha=1;}
if(o.party&&c.i<o.party)headDot(c.wp.x,c.wp.y);};
cd.filter(c=>c.depth<tDepth).sort((a,b)=>a.depth-b.depth).forEach(drawChair);
if(!FLAT&&!o.noShadow)hatch(gnd.map(p=>({x:p.x+6*V.s,y:p.y+4*V.s})),6,.12,1,seed);
if(!FLAT){const sides=[0,1,2,3].map(i=>[top[i],top[(i+1)%4],gnd[(i+1)%4],gnd[i]]);
sides.forEach(q=>fillPoly(q,C.paper));
const front=sides.map((q,i)=>({i,y:(q[2].y+q[3].y)/2})).sort((a,b)=>b.y-a.y).slice(0,2);
front.forEach((f,k)=>hatch(sides[f.i],k?6:4.5,k?.28:.5,k?-1:1,seed+11+k));}
fillPoly(top,C.paper);
const paid=o.check&&o.check.status==="paid";
if(o.state==="seated"){fillPoly(top,paid?C.green:C.blue,.08);hatch(top,6,.26,-1,seed+40);}
if(o.state==="reserved"){fillPoly(top,C.amber,.14);
if(!FLAT){const pole=top[0],tip={x:pole.x,y:pole.y-16*V.s};ink(.9,1);inkLine(pole,tip,seed+90,.5);
fillPoly([tip,{x:tip.x+11*V.s,y:tip.y+3.5*V.s},{x:tip.x,y:tip.y+7*V.s}],C.amber,.95);}}
ink(.95);if(o.state==="reserved")G.setLineDash([5,4]);
inkPoly(top,seed+13);G.setLineDash([]);
cd.filter(c=>c.depth>=tDepth).sort((a,b)=>a.depth-b.depth).forEach(drawChair);
if(o.sel&&!o.locked){G.setLineDash([5,4]);ink(.9,1.4);path(gnd);G.stroke();G.setLineDash([]);}
if(o.handles&&!o.locked){G.strokeStyle=C.blue;G.globalAlpha=.55;G.lineWidth=2;path(top);G.stroke();G.globalAlpha=1;
top.forEach(p=>{G.fillStyle=C.blue;G.strokeStyle="#fff";G.lineWidth=2;G.beginPath();G.rect(p.x-5.5,p.y-5.5,11,11);G.fill();G.stroke();});}
if(o.hover&&!o.sel){G.strokeStyle=C.blue;G.globalAlpha=.6;G.lineWidth=1.6;path(top);G.stroke();G.globalAlpha=1;}
if(o.invalid){fillPoly(top,C.red,.16);G.strokeStyle=C.red;G.setLineDash([5,4]);G.lineWidth=1.6;path(top);G.stroke();G.setLineDash([]);G.globalAlpha=1;}
if(o.eraseHover){fillPoly(top,C.red,.2);G.strokeStyle=C.red;G.setLineDash([5,4]);G.lineWidth=1.8;path(top);G.stroke();G.setLineDash([]);G.globalAlpha=1;
const gc=centroid(gnd);G.setLineDash([4,4]);G.strokeStyle=C.red;G.globalAlpha=.55;G.lineWidth=1.2;path(gnd);G.stroke();G.setLineDash([]);G.globalAlpha=1;}
const c=centroid(top);
if(!o.noTag&&UI.area.labels)tagPill(c.x,c.y,(o.state==="seated"&&o.customer)?o.customer.toUpperCase():(o.tag||"T"),paid?"paid":o.state,o.locked);
if(o.label&&UI.area.labels){
const off=Math.min(16*Math.sqrt(V.s),Math.max(9,(w+d)*TH*V.s*.22));
txt(o.label,c.x,c.y+off,8*Math.max(.8,Math.sqrt(V.s)),"center",false,.75,C.muted);}
return top;}
function counter(x,y,w,d,label,seed){const h=FLAT?0:.55,g=fpoly(x,y,w,d,0),top=fpoly(x,y,w,d,h);
if(!FLAT){const sd=[0,1,2,3].map(i=>[top[i],top[(i+1)%4],g[(i+1)%4],g[i]]);sd.forEach(q=>fillPoly(q,C.paper));
const front=sd.map((q,i)=>({i,y:(q[2].y+q[3].y)/2})).sort((a,b)=>b.y-a.y).slice(0,2);
front.forEach((f,k)=>hatch(sd[f.i],k?6:4.5,k?.28:.5,k?-1:1,seed+11+k));}
fillPoly(top,C.paper);hatch(top,6,.15,1,seed+40);ink(.95);inkPoly(top,seed+13);
if(UI.area.labels){const c=centroid(top);txt(label,c.x,c.y,10*Math.max(.8,Math.sqrt(V.s)),"center",true,.85,C.ink);}}
function plant(x,y,seed){const px=x+.15,py=y+.15,pg=fpoly(px,py,.7,.7,0),pt=fpoly(px,py,.7,.7,FLAT?0:.26);
if(!FLAT){fillPoly([pt[1],pt[2],pg[2],pg[1]],C.paper);hatch([pt[1],pt[2],pg[2],pg[1]],4,.5,1,seed);
fillPoly([pt[2],pt[3],pg[3],pg[2]],C.paper);}
fillPoly(pt,C.paper);hatch(pt,5,.22,1,seed+5);ink(.95);inkPoly(pt,seed+2,.8);
const r=rng(seed+9),c=P(x+.5,y+.5,FLAT?0:.75),rad=(FLAT?.3:.24)*TW*V.s;ink(.8,1);
for(let b=0;b<3;b++){G.beginPath();for(let k=0;k<=11;k++){const ang=k/11*Math.PI*2,rr2=rad*(.7+r()*.5);
const xx=c.x+Math.cos(ang)*rr2+(r()-.5)*rad*.4,yy=c.y+Math.sin(ang)*rr2*(FLAT?1:.8)+(r()-.5)*rad*.3;k?G.lineTo(xx,yy):G.moveTo(xx,yy);}
G.closePath();G.globalAlpha=.65;G.stroke();}G.globalAlpha=1;}
function zone(x,y,w,d,label,col,bg){const q=fpoly(x,y,w,d,FLAT?0:.05);fillPoly(q,bg,.85);hatch(q,7,.1,1,55);
G.setLineDash([6,4]);G.strokeStyle=col;G.globalAlpha=.85;G.lineWidth=1.4;path(q);G.stroke();G.setLineDash([]);G.globalAlpha=1;
if(UI.area.labels){const c=centroid(q);txt(label,c.x,c.y-3,10,"center",true,.85,col);txt("NO TABLES",c.x,c.y+9,7,"center",false,.5,col);}}
function door(x,y,rot){const c=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
const hinge=c[rot%4],leaf=c[(rot+1)%4],target=c[(rot+3)%4];
ink(.95,1.6);inkLine(P(hinge[0],hinge[1]),P(leaf[0],leaf[1]),77,.4);
ink(.8,1.3);inkLine(P(hinge[0],hinge[1]),P(target[0],target[1]),78,.4);
G.setLineDash([3,3]);ink(.6,1.1);G.beginPath();
for(let i=0;i<=14;i++){const ang=i/14*Math.PI/2;
const px=hinge[0]+(leaf[0]-hinge[0])*Math.cos(ang)+(target[0]-hinge[0])*Math.sin(ang);
const py=hinge[1]+(leaf[1]-hinge[1])*Math.cos(ang)+(target[1]-hinge[1])*Math.sin(ang);
const p=P(px,py);i?G.lineTo(p.x,p.y):G.moveTo(p.x,p.y);}
G.stroke();G.setLineDash([]);G.globalAlpha=1;}
function labelObj(x,y,s){if(!UI.area.labels)return;const c=P(x+.5,y+.5);
txt(s,c.x,c.y,10*Math.max(.8,Math.sqrt(V.s)),"center",false,.75,C.ink);
ink(.4,1);const w2=s.length*3.4*V.s;G.beginPath();G.moveTo(c.x-w2,c.y+8*V.s);G.lineTo(c.x+w2,c.y+8*V.s);G.stroke();G.globalAlpha=1;}
function gridFloor(a,aFn){for(let y=0;y<MAXD;y++)for(let x=0;x<MAXW;x++){const al=aFn?aFn(x,y):1;if(al<=0)continue;
ink(((x%4===0||y%4===0)?.15:.08)*al,1);path(fpoly(x,y,1,1,0));G.stroke();}G.globalAlpha=1;}
function gridEdges(a,aFn){for(let y=0;y<MAXD;y++)for(let x=0;x<MAXW;x++){const al=aFn?aFn(x,y):1;if(al<=0)continue;
const has=(xx,yy)=>a.tiles.has(xx+","+yy);
const nb={n:y>0&&has(x,y-1),e:x<MAXW-1&&has(x+1,y),s:y<MAXD-1&&has(x,y+1),w:x>0&&has(x-1,y)};
ink(.85*al,1.3);
if(!nb.n)inkLine(P(x,y),P(x+1,y),x*31+y+1,.5);if(!nb.e)inkLine(P(x+1,y),P(x+1,y+1),x*31+y+2,.5);
if(!nb.s)inkLine(P(x+1,y+1),P(x,y+1),x*31+y+3,.5);if(!nb.w)inkLine(P(x,y+1),P(x,y),x*31+y+4,.5);
if(!FLAT&&UI.area.walls){const wh=.85;
if(!nb.n){const q=[P(x,y,0),P(x+1,y,0),P(x+1,y,wh),P(x,y,wh)];fillPoly(q,C.paper);ink(.8*al);inkPoly(q,x*31+y+6,.5);}
if(!nb.w){const q=[P(x,y,0),P(x,y+1,0),P(x,y+1,wh),P(x,y,wh)];fillPoly(q,C.paper);ink(.8*al);inkPoly(q,x*31+y+8,.5);}}}
G.globalAlpha=1;}
function poof(x,y,p,col){if(p<=0||p>=1)return;const e=ease.out(p),c=col||C.green;
G.strokeStyle=c;G.globalAlpha=(1-p)*.6;G.lineWidth=2.2;
G.beginPath();G.ellipse(x,y,12+e*48,(12+e*48)*.5,0,0,7);G.stroke();G.fillStyle=c;
for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.4,d=14+e*46;
G.globalAlpha=(1-p)*.8;G.beginPath();G.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.5,2.6*(1-p)+.6,0,7);G.fill();}G.globalAlpha=1;}
function holdRing(x,y,p){if(p<=0||p>=1)return;G.strokeStyle=C.blue;G.lineWidth=3;G.globalAlpha=.85;
G.beginPath();G.arc(x,y,18,-Math.PI/2,-Math.PI/2+p*Math.PI*2);G.stroke();
G.globalAlpha=.16;G.fillStyle=C.blue;G.beginPath();G.arc(x,y,18,0,7);G.fill();G.globalAlpha=1;}
function drawHandles(q){G.strokeStyle=C.blue;G.globalAlpha=.55;G.lineWidth=2;path(q);G.stroke();G.globalAlpha=1;
q.forEach(p=>{G.fillStyle=C.blue;G.strokeStyle="#fff";G.lineWidth=2;G.beginPath();G.rect(p.x-5.5,p.y-5.5,11,11);G.fill();G.stroke();});}
function drawObj(o,opts){
opts=opts||{};const born=o._born?ease.back(clamp((performance.now()-o._born)/380,0,1)):1;
if(born<=0)return;
const r=rectOf(o),c=P(r.x+r.w/2,r.y+r.h/2,.2);
G.save();if(born<1){G.translate(c.x,c.y);G.scale(born,born);G.translate(-c.x,-c.y);}
if(o.kind==="table")table(Object.assign({},o,{sel:opts.sel,handles:opts.handles,dots:opts.dots,liveChair:opts.live,hover:opts.hover,invalid:opts.invalid,eraseHover:opts.eraseHover,party:o.state==="seated"?o.party:0,seed:parseInt(o.id.replace(/\D/g,""))||7}));
else if(o.kind==="plant")plant(o.x,o.y,o.seed||11);
else if(o.kind==="counter")counter(o.x,o.y,o.w,o.d,o.label||"COUNTER",77);
else if(o.kind==="kitchen")zone(o.x,o.y,o.w,o.d,"KITCHEN",C.orange,C.amberTint);
else if(o.kind==="cashier")zone(o.x,o.y,o.w,o.d,"CASHIER",C.green,C.greenTint);
else if(o.kind==="door")door(o.x,o.y,o.rot||2);
else if(o.kind==="label")labelObj(o.x,o.y,o.label||"LABEL");
if(o.kind!=="table"&&o.locked){const lc=centroid(fpoly(r.x,r.y,r.w,r.h,FLAT?0:.2));padlock(lc.x,lc.y-16,12,C.muted);}
if(o.kind!=="table"&&(opts.hover||opts.sel||opts.eraseHover)){
const q=fpoly(r.x,r.y,r.w,r.h,0);G.setLineDash([5,4]);G.strokeStyle=opts.eraseHover?C.red:C.blue;G.globalAlpha=.85;G.lineWidth=1.6;path(q);G.stroke();G.setLineDash([]);
if(opts.eraseHover)fillPoly(q,C.red,.1);G.globalAlpha=1;}
if(o.kind!=="table"&&opts.handles&&!o.locked)drawHandles(fpoly(r.x,r.y,r.w,r.h,0));
G.restore();}
/* ── multi-select highlight + drag pin ── */
function groupBounds(){
const objs=selObjs();if(objs.length<2)return null;
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
objs.forEach(o=>{const r=rectOf(o);fpoly(r.x,r.y,r.w,r.h,0).forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y);});});
const pad=10;return{x:x0-pad,y:y0-pad,w:x1-x0+pad*2,h:y1-y0+pad*2};}
function groupPinPos(){const b=groupBounds();if(!b)return null;return{x:b.x+b.w/2,y:b.y-16};}
function drawPin(x,y,active){
G.save();
G.strokeStyle=C.blue;G.lineWidth=1.4;G.globalAlpha=.7;
G.beginPath();G.moveTo(x,y+13);G.lineTo(x,y+24);G.stroke();
G.globalAlpha=1;G.fillStyle=active?C.blue:C.paper;
G.beginPath();G.arc(x,y,13,0,7);G.fill();
G.strokeStyle=C.blue;G.lineWidth=2;G.stroke();
const c=active?"#fff":C.blue;G.strokeStyle=c;G.lineWidth=1.6;G.lineCap="round";
G.beginPath();
G.moveTo(x-6,y);G.lineTo(x+6,y);G.moveTo(x,y-6);G.lineTo(x,y+6);
G.moveTo(x-6,y);G.lineTo(x-3,y-3);G.moveTo(x-6,y);G.lineTo(x-3,y+3);
G.moveTo(x+6,y);G.lineTo(x+3,y-3);G.moveTo(x+6,y);G.lineTo(x+3,y+3);
G.moveTo(x,y-6);G.lineTo(x-3,y-3);G.moveTo(x,y-6);G.lineTo(x+3,y-3);
G.moveTo(x,y+6);G.lineTo(x-3,y+3);G.moveTo(x,y+6);G.lineTo(x+3,y+3);
G.stroke();G.restore();}
function drawSelectionOverlay(){
const objs=selObjs();if(objs.length<2)return;
objs.forEach(o=>{
const r=rectOf(o);
const q=o.kind==="table"?tableTopPoly(o):fpoly(r.x,r.y,r.w,r.h,0);
fillPoly(q,C.blue,.10);
G.strokeStyle=C.blue;G.lineWidth=1.8;G.globalAlpha=.9;path(q);G.stroke();G.globalAlpha=1;});
const b=groupBounds();if(!b)return;
G.setLineDash([6,5]);G.strokeStyle=C.blue;G.lineWidth=1.3;G.globalAlpha=.65;
G.strokeRect(b.x,b.y,b.w,b.h);G.setLineDash([]);G.globalAlpha=1;
const t=7;G.strokeStyle=C.blue;G.lineWidth=2;G.globalAlpha=.9;
[[b.x,b.y,1,1],[b.x+b.w,b.y,-1,1],[b.x+b.w,b.y+b.h,-1,-1],[b.x,b.y+b.h,1,-1]].forEach(([cx,cy,sx,sy])=>{
G.beginPath();G.moveTo(cx+sx*t,cy);G.lineTo(cx,cy);G.lineTo(cx,cy+sy*t);G.stroke();});
G.globalAlpha=1;
const pp=groupPinPos();
drawPin(pp.x,pp.y,drag&&drag.type==="move");}
/* ── plan effects & interaction state ── */
const FX={poofs:[],tileAnim:new Map()};
let drag=null,press=null,ghost=null,hoverCell=null,painting=false,paintPushed=false,lastPtrType="mouse",pinch=null;
const ptrs=new Map();
function addPoof(wx,wy,col){const p=P(wx,wy,.2);FX.poofs.push({x:p.x,y:p.y,t:performance.now(),col});}
function cancelAreaInteractions(){drag=null;press=null;painting=false;ghost=null;pinch=null;ptrs.clear();}
/* ── pinch zoom (touch) ── */
function pinchPair(){const v=[...ptrs.values()];return[v[0],v[1]];}
function rebasePinch(){const[p1,p2]=pinchPair();const mid={x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2};
pinch={d0:Math.hypot(p1.x-p2.x,p1.y-p2.y)||1,s0:V.s,ax:(mid.x-V.px)/V.s,ay:(mid.y-V.py)/V.s};}
function startPinch(){
if(press){clearTimeout(press.timer);press=null;}
if(drag){const d=drag;
if(d.type==="move")d.objs.forEach(({o,ox,oy})=>{o.x=ox;o.y=oy;});
else if(d.type==="resize")Object.assign(d.obj,d.orig);
else if(d.type==="chair")d.obj.chairs=d.orig;
drag=null;}
painting=false;
rebasePinch();cv.style.cursor="grabbing";}
function setMode(mode,kind){
UI.area.mode=mode;UI.area.placeKind=kind||null;
if(mode!=="normal"){clearSelection();}
if(mode==="place"){UI.area.erase=false;UI.area.floor=false;}
if(mode==="normal")ghost=null;
syncModeUI();}
/* transient coaching hint */
let hintTimer=null,hintFade=null,hintKey=null,hintDone=false;
function showHint(html,key){
const el=$("#modeHint");
if(key!==hintKey){hintKey=key;hintDone=false;}
if(hintDone){el.classList.add("hidden");return;}
el.innerHTML=html;el.classList.remove("hidden","fade");
clearTimeout(hintTimer);clearTimeout(hintFade);
hintTimer=setTimeout(()=>{
hintDone=true;el.classList.add("fade");
hintFade=setTimeout(()=>{el.classList.add("hidden");el.classList.remove("fade");},320);},2000);}
function hideHint(){
clearTimeout(hintTimer);clearTimeout(hintFade);
hintKey=null;hintDone=false;
const el=$("#modeHint");el.classList.add("hidden");el.classList.remove("fade");}
function syncModeUI(){
const A=UI.area,t=touchUI();
$("#floorBar").classList.toggle("hidden",!A.floor);
$("#eraseBar").classList.toggle("hidden",!A.erase);
if(A.mode==="place"){
const k=esc(A.placeKind.toUpperCase());
showHint((t?"TAP":"CLICK")+" A CLEAR SPOT TO PLACE <b>"+k+"</b>","place:"+A.placeKind);}
else if(A.erase){
showHint((t?"TAP":"CLICK")+" AN OBJECT TO <b>DELETE</b>","erase");}
else if(A.multiMode&&A.selIds.length>1){
showHint("DRAG THE <b>PIN</b> TO MOVE","multi");}
else hideHint();
$("#floorSeg").querySelectorAll("button").forEach(b=>{const on=(b.dataset.fa==="add")===A.floorAdd;b.classList.toggle("on",on);b.classList.toggle("red",b.dataset.fa==="remove"&&on);});
renderSide();}
function floorSizeText(){const a=area();let x1=0,y1=0;a.tiles.forEach(k=>{const[x,y]=k.split(",").map(Number);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);});
$("#floorSize").textContent=x1+"×"+y1;}
$("#floorSeg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;UI.area.floorAdd=b.dataset.fa==="add";SFX.tick();syncModeUI();});
$("#floorClose").addEventListener("click",()=>{UI.area.floor=false;SFX.tick();syncModeUI();});
$("#eraseClose").addEventListener("click",()=>{UI.area.erase=false;SFX.tick();syncModeUI();});
/* ── search helpers ── */
function tableMatches(o,q){q=q.toLowerCase();return((o.tag||"")+" "+(o.customer||"")+" "+(o.label||"")).toLowerCase().includes(q);}
function areaHasMatch(a,q){q=q.toLowerCase();
if(a.name.toLowerCase().includes(q))return true;
return a.objects.some(o=>o.kind==="table"&&tableMatches(o,q));}
function centerOnTable(o){
if(V.s<baseS*.85){V.s=baseS;zoomLabel();}
const r=rectOf(o),cx=r.x+r.w/2,cy=r.y+r.h/2;
if(FLAT){V.px=CW/2-cx*T2*V.s;V.py=CH/2-cy*T2*V.s;}
else{V.px=CW/2-(cx-cy)*TW*V.s;V.py=CH/2-(cx+cy)*TH*V.s;}}
const areaSearch=$("#areaSearch"),searchClear=$("#areaSearchClear");
let areaMatches=[],matchIdx=0;
function syncSearchClear(){searchClear.classList.toggle("hidden",!areaSearch.value);}
function hideMatchNav(){$("#matchNav").classList.add("hidden");areaMatches=[];matchIdx=0;}
function updateMatchNav(){
$("#matchCount").textContent=(matchIdx+1)+"/"+areaMatches.length;
$("#matchQuery").textContent="\u201C"+(UI.area.query||"").trim().toUpperCase()+"\u201D";}
function gotoMatch(i){
areaMatches=areaMatches.filter(m=>DB.areas.includes(m.a)&&m.a.objects.includes(m.o));
if(!areaMatches.length){hideMatchNav();return;}
matchIdx=((i%areaMatches.length)+areaMatches.length)%areaMatches.length;
const m=areaMatches[matchIdx];
UI.area.floor=false;UI.area.erase=false;setMode("normal");
if(DB.activeArea!==m.a.id){DB.activeArea=m.a.id;cancelAreaInteractions();fitView();}
selectSingle(m.o.id);UI.area.multiMode=false;UI.area.seg="edit";
renderAreaTabs();renderSide();centerOnTable(m.o);
if(areaMatches.length>1){$("#matchNav").classList.remove("hidden");updateMatchNav();}
else $("#matchNav").classList.add("hidden");
SFX.tick();}
function runAreaSearch(){
const q=(UI.area.query||"").trim().toLowerCase();
if(!q){hideMatchNav();return;}
areaMatches=[];
DB.areas.forEach(a=>a.objects.forEach(o=>{if(o.kind==="table"&&tableMatches(o,q))areaMatches.push({a,o});}));
if(areaMatches.length){gotoMatch(0);return;}
$("#matchNav").classList.add("hidden");
const ah=DB.areas.find(a=>a.name.toLowerCase().includes(q));
if(ah){DB.activeArea=ah.id;clearSelection();renderAreaTabs();renderSide();fitView();SFX.tick();return;}
toast("Nothing matches \""+UI.area.query+"\"","info");SFX.err();}
function clearAreaSearch(){areaSearch.value="";UI.area.query="";syncSearchClear();hideMatchNav();renderAreaTabs();SFX.tick();}
areaSearch.addEventListener("input",e=>{UI.area.query=e.target.value;syncSearchClear();hideMatchNav();renderAreaTabs();});
areaSearch.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();areaSearch.blur();runAreaSearch();}});
$("#areaSearchForm").addEventListener("submit",e=>{e.preventDefault();areaSearch.blur();runAreaSearch();});
searchClear.addEventListener("pointerdown",e=>e.preventDefault());
searchClear.addEventListener("click",clearAreaSearch);
$("#matchPrev").addEventListener("click",()=>gotoMatch(matchIdx-1));
$("#matchNext").addEventListener("click",()=>gotoMatch(matchIdx+1));
$("#matchClose").addEventListener("click",clearAreaSearch);
/* ── hit testing ── */
function ptInPoly(px,py,pts){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){
if((pts[i].y>py)!==(pts[j].y>py)&&px<(pts[j].x-pts[i].x)*(py-pts[i].y)/(pts[j].y-pts[i].y)+pts[i].x)inside=!inside;}return inside;}
function tableTopPoly(o){const cx=o.x+o.w/2,cy=o.y+o.d/2;
return[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.d],[o.x,o.y+o.d]].map(p=>{const r=rotPt(p[0],p[1],cx,cy,o.ang||0);return P(r.x,r.y,FLAT?0:.42);});}
function chairWorld(o,i){const s=o.chairs[i],lp=slotLocal(o.w,o.d,s);
return rotPt(o.x+lp.x,o.y+lp.y,o.x+o.w/2,o.y+o.d/2,o.ang||0);}
function hitTest(mx,my){
const a=area(),A=UI.area;
if(A.mode==="normal"&&!A.floor&&!A.erase){
const pp=groupPinPos();
if(pp&&Math.hypot(pp.x-mx,pp.y-my)<20)return{type:"pin"};}
const sel=A.selIds.length===1?a.objects.find(o=>o.id===A.selIds[0]):null;
if(sel&&!sel.locked&&A.mode==="normal"&&!A.floor&&!A.erase){
if(resizable(sel)&&(sel.kind!=="table"||A.seg==="edit")){
const poly=sel.kind==="table"?tableTopPoly(sel):fpoly(sel.x,sel.y,sel.w,sel.d,0);
for(let i=0;i<4;i++)if(Math.hypot(poly[i].x-mx,poly[i].y-my)<12)return{type:"handle",obj:sel,i};}
if(sel.kind==="table"&&A.seg==="edit"){
for(let i=0;i<sel.chairs.length;i++){const wp=chairWorld(sel,i),p=P(wp.x,wp.y,FLAT?0:.2);
if(Math.hypot(p.x-mx,p.y-my)<12)return{type:"chair",obj:sel,i};}}}
const solids=a.objects.filter(o=>o.kind==="table"||o.kind==="plant"||o.kind==="counter")
.sort((o1,o2)=>{const r1=rectOf(o1),r2=rectOf(o2);return(r2.x+r2.y)-(r1.x+r1.y);});
for(const o of solids){
if(o.kind==="table"){const r=rectOf(o);if(ptInPoly(mx,my,tableTopPoly(o))||ptInPoly(mx,my,fpoly(r.x,r.y,r.w,r.h,0)))return{type:"obj",obj:o};}
else{const r=rectOf(o);if(ptInPoly(mx,my,fpoly(r.x-.1,r.y-.1,r.w+.2,r.h+.2,0)))return{type:"obj",obj:o};}}
const floors=a.objects.filter(o=>o.kind==="kitchen"||o.kind==="cashier"||o.kind==="door"||o.kind==="label");
for(const o of floors){const r=rectOf(o);if(ptInPoly(mx,my,fpoly(r.x,r.y,r.w,r.h,0)))return{type:"obj",obj:o};}
return null;}
/* ── pointer handlers ── */
function evPos(e){const r=cv.getBoundingClientRect();return{mx:e.clientX-r.left,my:e.clientY-r.top};}
function holdFire(){
if(!press||press.moved)return;
const o=press.obj;press.consumed=true;press.timer=null;
UI.area.multiMode=true;
if(!UI.area.selIds.includes(o.id))selectSingle(o.id);
renderSide();hideHint();SFX.tick();
try{if(navigator.vibrate)navigator.vibrate(24);}catch(err){}
openObjCtx(o,press.px,press.py);}
function startGroupDrag(mx,my){
const moving=selObjs().filter(o=>!o.locked);
if(!moving.length){toast("All selected objects are locked","warn");SFX.err();return false;}
const w=invP(mx,my,0),ref=moving[0];
drag={type:"move",objs:moving.map(o=>({o,ox:o.x,oy:o.y})),px0:ref.x,py0:ref.y,
dx:ref.x-w.x,dy:ref.y-w.y,valid:true,delta:0,hist:snapAreas()};
cv.style.cursor="grabbing";SFX.whoosh();return true;}
cv.addEventListener("pointerdown",e=>{
if(e.button===2)return;
lastPtrType=e.pointerType||"mouse";
const isTouch=lastPtrType==="touch"||lastPtrType==="pen";
const{mx,my}=evPos(e);cv.setPointerCapture(e.pointerId);
ptrs.set(e.pointerId,{x:mx,y:my});
if(ptrs.size>=2){if(ptrs.size===2)startPinch();return;}
const A=UI.area,a=area();
if(A.floor){painting=true;paintPushed=false;paintAt(mx,my);return;}
if(A.mode==="place"){tryPlace(mx,my);return;}
const hit=hitTest(mx,my);
if(A.erase){
if(hit&&hit.obj){const o=hit.obj;
if(o.kind==="table"&&o.state==="seated"){toast(o.tag+" has an open check — cancel it first","err");SFX.err();return;}
deleteObject(o);}
return;}
if(hit&&hit.type==="pin"){startGroupDrag(mx,my);return;}
if(hit&&hit.type==="handle"){const o=hit.obj;
const cx=o.x+o.w/2,cy=o.y+o.d/2;
const corners=[[o.x,o.y],[o.x+o.w,o.y],[o.x+o.w,o.y+o.d],[o.x,o.y+o.d]];
const ai=(hit.i+2)%4,al=corners[ai],aw=rotPt(al[0],al[1],cx,cy,o.ang||0);
drag={type:"resize",obj:o,corner:hit.i,ax:al[0],ay:al[1],aw,dirX:Math.sign(corners[hit.i][0]-al[0])||1,dirY:Math.sign(corners[hit.i][1]-al[1])||1,
maxW:o.kind==="table"?4:8,hist:snapAreas(),
orig:{x:o.x,y:o.y,w:o.w,d:o.d,chairs:o.chairs?clone(o.chairs):null}};SFX.tick();return;}
if(hit&&hit.type==="chair"){drag={type:"chair",obj:hit.obj,idx:hit.i,hist:snapAreas(),orig:clone(hit.obj.chairs)};SFX.tick();return;}
if(hit&&hit.type==="obj"){
const o=hit.obj;
const inSel=A.selIds.includes(o.id);
const mod=e.ctrlKey||e.metaKey||e.shiftKey;
if(mod){toggleSelect(o.id);A.multiMode=true;}
else if(isTouch&&A.multiMode){
if(ctxClose)closeCtx();
if(!inSel){toggleSelect(o.id);if(A.selIds.length>1){hintKey=null;hintDone=false;}}}
else{selectSingle(o.id);A.multiMode=false;}
renderSide();syncModeUI();SFX.tick();
if(UI.area.selIds.includes(o.id)){
const w=invP(mx,my,0);
press={obj:o,sx:e.clientX,sy:e.clientY,wx:w.x,wy:w.y,ox:o.x,oy:o.y,moved:false,consumed:false,warned:false,t0:performance.now(),
timer:isTouch?setTimeout(holdFire,480):null,px:e.clientX,py:e.clientY};}
else{drag={type:"pan",px0:V.px,py0:V.py,mx0:mx,my0:my,moved:false,clearOk:false};}
return;}
drag={type:"pan",px0:V.px,py0:V.py,mx0:mx,my0:my,moved:false,clearOk:!(e.ctrlKey||e.metaKey)};
});
cv.addEventListener("pointermove",e=>{
const{mx,my}=evPos(e);const A=UI.area,a=area();
if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:mx,y:my});
if(pinch&&ptrs.size>=2){
const[p1,p2]=pinchPair();
const mid={x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2},d=Math.hypot(p1.x-p2.x,p1.y-p2.y)||1;
const ns=clamp(pinch.s0*d/pinch.d0,baseS*.4,baseS*(MQ.matches?4.6:2.6));
V.s=ns;V.px=mid.x-pinch.ax*ns;V.py=mid.y-pinch.ay*ns;zoomLabel();return;}
if(A.floor){const w=invP(mx,my,0);hoverCell={x:Math.floor(w.x),y:Math.floor(w.y)};if(painting)paintAt(mx,my);return;}
if(A.mode==="place"){const w=invP(mx,my,0);ghost={x:Math.floor(w.x),y:Math.floor(w.y)};return;}
if(drag){
if(drag.type==="pan"){V.px=drag.px0+(mx-drag.mx0);V.py=drag.py0+(my-drag.my0);if(Math.hypot(mx-drag.mx0,my-drag.my0)>4)drag.moved=true;cv.style.cursor="grabbing";return;}
const w=invP(mx,my,drag.type==="chair"?.2:0);
if(drag.type==="move"){
const baseX=Math.round((w.x+drag.dx)*2)/2,baseY=Math.round((w.y+drag.dy)*2)/2;
const ddx=baseX-drag.px0,ddy=baseY-drag.py0;
drag.delta=ddx||ddy;
const ids=drag.objs.map(g=>g.o.id);
drag.objs.forEach(({o,ox,oy})=>{o.x=ox+ddx;o.y=oy+ddy;});
drag.valid=drag.objs.every(({o})=>objFits(a,o,ids));
return;}
if(drag.type==="resize"){const o=drag.obj;
const rel=rotPt(w.x,w.y,drag.aw.x,drag.aw.y,-(o.ang||0));
const dx=rel.x-drag.aw.x,dy=rel.y-drag.aw.y;
const nw=clamp(Math.round(Math.abs(dx)*2)/2,1,drag.maxW),nd=clamp(Math.round(Math.abs(dy)*2)/2,1,drag.maxW);
o.w=nw;o.d=nd;
o.x=drag.dirX>0?drag.ax:drag.ax-nw;o.y=drag.dirY>0?drag.ay:drag.ay-nd;
const nc={x:o.x+nw/2,y:o.y+nd/2};
const na=rotPt(drag.ax,drag.ay,nc.x,nc.y,o.ang||0);
o.x+=drag.aw.x-na.x;o.y+=drag.aw.y-na.y;
if(o.kind==="table")o.chairs=pickChairsFor(o,drag.orig.chairs.length);
return;}
if(drag.type==="chair"){const o=drag.obj;
const cx=o.x+o.w/2,cy=o.y+o.d/2,lp=rotPt(w.x,w.y,cx,cy,-(o.ang||0));
const lx=lp.x-o.x,ly=lp.y-o.y;
/* only sides with floor space and clearance are valid targets */
const slots=freeChairSlots(o);
let best=null,bd=1e9;slots.forEach(s=>{const p=slotLocal(o.w,o.d,s);const d2=(p.x-lx)**2+(p.y-ly)**2;if(d2<bd){bd=d2;best=s;}});
if(best){const cur=o.chairs[drag.idx];
if(best.side!==cur.side||Math.abs(best.t-cur.t)>.01){
const other=o.chairs.findIndex((c,i)=>i!==drag.idx&&c.side===best.side&&Math.abs(c.t-best.t)<.01);
if(other>=0)o.chairs[other]=cur;
o.chairs[drag.idx]=best;SFX.type();}}
return;}}
if(press){
if(Math.hypot(e.clientX-press.sx,e.clientY-press.sy)>5){
press.moved=true;clearTimeout(press.timer);
const o=press.obj;
const inSel=UI.area.selIds.includes(o.id);
const group=inSel?selObjs():[o];
const moving=group.filter(g=>!g.locked);
if(!moving.length){if(!press.warned){toast("Locked — unlock to move it","warn");SFX.err();press.warned=true;}return;}
const w=invP(mx,my,0);
drag={type:"move",objs:moving.map(m=>({o:m,ox:m.x,oy:m.y})),px0:press.ox,py0:press.oy,
dx:press.ox-press.wx,dy:press.oy-press.wy,valid:true,delta:0,hist:snapAreas()};
press=null;if(ctxClose)closeCtx();cv.style.cursor="grabbing";SFX.whoosh();}
return;}
const hit=hitTest(mx,my);
A.hoverId=hit&&hit.obj?hit.obj.id:null;
cv.style.cursor=A.erase?(hit?"pointer":"default"):hit?(hit.type==="handle"?"nwse-resize":"grab"):"grab";
});
function endPointer(e){
if(e)ptrs.delete(e.pointerId);
if(pinch){
if(ptrs.size>=2){rebasePinch();return;}
pinch=null;
if(ptrs.size===1){const p=[...ptrs.values()][0];
drag={type:"pan",px0:V.px,py0:V.py,mx0:p.x,my0:p.y,moved:true,clearOk:false};}
else cv.style.cursor="grab";
return;}
if(painting){painting=false;return;}
if(press){clearTimeout(press.timer);press=null;}
if(!drag)return;
const d=drag;drag=null;cv.style.cursor="grab";
const a=area();
if(d.type==="pan"){if(!d.moved&&d.clearOk){clearSelection();renderSide();syncModeUI();}return;}
if(d.type==="move"){
if(!d.delta){renderSide();return;}
if(!d.valid){d.objs.forEach(({o,ox,oy})=>{o.x=ox;o.y=oy;});toast("That spot is taken, off the floor, or a chair has no room","err");SFX.err();}
else{pushHistory(d.hist);SFX.tick();}
renderSide();return;}
if(d.type==="resize"){const o=d.obj;
o.x=Math.round(o.x*2)/2;o.y=Math.round(o.y*2)/2;
const changed=o.x!==d.orig.x||o.y!==d.orig.y||o.w!==d.orig.w||o.d!==d.orig.d;
if(!objFits(a,o,o.id)){Object.assign(o,d.orig);toast("No room to resize there","err");SFX.err();}
else{if(o.kind==="table"&&o.party>o.chairs.length)o.party=o.chairs.length;if(changed)pushHistory(d.hist);SFX.tick();}
renderSide();return;}
if(d.type==="chair"){
if(JSON.stringify(d.obj.chairs)!==JSON.stringify(d.orig))pushHistory(d.hist);
SFX.tick();renderSide();return;}}
cv.addEventListener("pointerup",endPointer);
cv.addEventListener("pointercancel",endPointer);
cv.addEventListener("wheel",e=>{e.preventDefault();const{mx,my}=evPos(e);zoomAt(Math.exp(-e.deltaY*.0012),mx,my);},{passive:false});
["gesturestart","gesturechange","gestureend"].forEach(ev=>cv.addEventListener(ev,e=>e.preventDefault()));
cv.addEventListener("dblclick",e=>{if(pinch)return;const{mx,my}=evPos(e);const hit=hitTest(mx,my);
if(hit&&hit.obj&&hit.obj.kind==="table"){UI.sel={type:"table",id:hit.obj.id};resetDraft();setTab("cashier");}});
cv.addEventListener("contextmenu",e=>{e.preventDefault();
if(lastPtrType==="touch"||lastPtrType==="pen")return;
const A=UI.area;
if(A.mode==="place"){setMode("normal");return;}
if(A.erase||A.floor)return;
if(press&&press.consumed){press=null;return;}
const{mx,my}=evPos(e);const hit=hitTest(mx,my);
if(hit&&hit.obj){if(!A.selIds.includes(hit.obj.id)){selectSingle(hit.obj.id);A.multiMode=false;}renderSide();openObjCtx(hit.obj,e.clientX,e.clientY);}});
/* ── chairs stepper ── */
function stepChairs(o,d){
if(o.locked){toast("Unlock to edit","warn");SFX.err();return;}
const max=chairSlotsCount(o);
if(max<1){toast("No free side for a chair — blocked or off the floor","warn");SFX.err();return;}
const n=clamp(o.chairs.length+d,1,max);
if(n===o.chairs.length)return;
pushHistory();o.chairs=pickChairsFor(o,n);
if(o.party>n)o.party=n;
SFX.tick();renderSide();renderRail();}
/* ── object context menu ── */
function openObjCtx(o,x,y){
if(o.kind!=="table"){
const items=[{icon:o.locked?"unlock":"lock",label:o.locked?"UNLOCK":"LOCK IN PLACE",fn:()=>toggleLock(o)}];
if(rotatable(o))items.push({icon:"rotate",label:o.kind==="door"?"ROTATE":"ROTATE 90°",fn:()=>{
if(o.locked){toast("Unlock to rotate","warn");SFX.err();return;}
if(o.kind==="door"){pushHistory();o.rot=((o.rot||0)+1)%4;SFX.whoosh();renderSide();}
else rotateRectObj(o);}});
items.push({icon:"copy",label:"DUPLICATE",fn:()=>copyObject(o)},
{sep:true},{icon:"trash",label:"DELETE",danger:true,fn:()=>deleteObject(o)});
openCtx(x,y,(o.label||o.kind).toUpperCase(),items);return;}
openCtx(x,y,o.tag+" · TABLE",[
{icon:o.locked?"unlock":"lock",label:o.locked?"UNLOCK":"LOCK IN PLACE",fn:()=>toggleLock(o)},
{icon:"edit",label:"RENAME LABEL",fn:()=>{UI.area.seg="edit";renderSide();setTimeout(()=>{const i=$("#labelInput");if(i)i.focus();},60);}},
{icon:"rotate",label:"ROTATE",fn:()=>rotateObj(o)},
{icon:"copy",label:"DUPLICATE",fn:()=>copyObject(o)},
{step:true,label:"CHAIRS",n:o.chairs.length,getN:()=>o.chairs.length,onStep:d=>stepChairs(o,d)},
{sep:true},
{icon:"trash",label:"DELETE",danger:true,fn:()=>deleteObject(o)}]);}
/* ── area actions ── */
function paintAt(mx,my){
const a=area(),w=invP(mx,my,0),cx=Math.floor(w.x),cy=Math.floor(w.y);
if(cx<0||cy<0||cx>=MAXW||cy>=MAXD)return;
const k=cx+","+cy;
if(UI.area.floorAdd){
if(!a.tiles.has(k)){
/* no floating tiles — new tiles must grow from the existing floor */
if(!tileConnected(a,cx,cy)){
if(!paintAt.warnConn||performance.now()-paintAt.warnConn>1200){toast("New tiles must touch the existing floor","warn");SFX.err();paintAt.warnConn=performance.now();}
return;}
if(!paintPushed){pushHistory();paintPushed=true;}
a.tiles.add(k);FX.tileAnim.set(k,performance.now());SFX.type();floorSizeText();}}
else if(a.tiles.has(k)){
if(objectOnCell(a,cx,cy)){if(!paintAt.warn||performance.now()-paintAt.warn>1200){toast("An object sits on that tile","warn");SFX.err();paintAt.warn=performance.now();}return;}
if(!paintPushed){pushHistory();paintPushed=true;}
a.tiles.delete(k);SFX.type();floorSizeText();}}
function ghostObj(){const k=UI.area.placeKind;
const base={id:"ghost",kind:k,x:ghost.x,y:ghost.y,w:1,d:1,ang:0,label:k==="counter"?"COUNTER":k==="label"?"LABEL":"",rot:2,seed:11};
if(k==="table")Object.assign(base,{chairs:pickChairsFor(base,1),tag:nextTag(),state:"free",locked:false,party:0});
return base;}
function tryPlace(mx,my){
const a=area(),w=invP(mx,my,0);ghost={x:Math.floor(w.x),y:Math.floor(w.y)};
const o=ghostObj();
if(!objFits(a,o,null)){toast(o.kind==="label"?"Keep labels inside the grid":"Needs clear floor tiles — chairs included","err");SFX.err();return;}
pushHistory();
o.id=uid(o.kind);o._born=performance.now();
a.objects.push(o);SFX.pop();
setMode("normal");selectSingle(o.id);UI.area.seg="edit";renderSide();renderAreaTabs();
if(o.kind==="table")toast(o.tag+" placed — drag it, resize it, make it yours","ok");}
function deleteObject(o){
const a=area(),idx=a.objects.indexOf(o);
if(o.kind==="table"&&o.state==="seated"){toast(o.tag+" has an open check — cancel it first","err");SFX.err();return;}
if(o.locked){toast("Unlock it before deleting","warn");SFX.err();return;}
pushHistory();
a.objects.splice(idx,1);
const r=rectOf(o);addPoof(r.x+r.w/2,r.y+r.h/2,C.red);
UI.area.selIds=UI.area.selIds.filter(id=>id!==o.id);
if(!UI.area.selIds.length)UI.area.multiMode=false;
SFX.thump();renderSide();renderAreaTabs();renderRail();
toast((o.tag||o.label||o.kind)+" deleted","info",{label:"UNDO",fn:undo});}
function deleteSelection(silent){
const objs=selObjs();if(!objs.length)return;
const del=objs.filter(o=>!o.locked&&!(o.kind==="table"&&o.state==="seated"));
const blocked=objs.length-del.length;
if(!del.length){toast("Selection is locked or seated","warn");SFX.err();return;}
pushHistory();
const a=area();
del.forEach(o=>{const i=a.objects.indexOf(o);if(i>=0)a.objects.splice(i,1);const r=rectOf(o);addPoof(r.x+r.w/2,r.y+r.h/2,C.red);});
clearSelection();SFX.thump();renderSide();renderAreaTabs();renderRail();syncModeUI();
if(!silent)toast(del.length+(del.length>1?" objects":" object")+" deleted"+(blocked?" · "+blocked+" skipped":""),"info",{label:"UNDO",fn:undo});}
function copyObject(o){
const ids=placeGroup([stripForCopy(o)]);
if(ids){UI.area.multiMode=false;renderSide();}}
function rotateObj(o,noHist){
if(o.locked){if(!noHist){toast("Unlock to rotate","warn");SFX.err();}return false;}
const a=area(),snap=snapAreas();
o._angT=(o._angT==null?o.ang||0:o._angT)+Math.PI/2;
const target=o._angT;
const test=Object.assign({},o,{ang:target});
if(!objFits(a,test,o.id)){o._angT=o.ang||0;if(!noHist){toast("No room to rotate here","err");SFX.err();}return false;}
if(!noHist){pushHistory(snap);SFX.whoosh();renderSide();}
return true;}
/* counter / kitchen / cashier rotate by swapping w×d around their centre */
function rotateRectObj(o,noHist){
if(o.locked){if(!noHist){toast("Unlock to rotate","warn");SFX.err();}return false;}
const a=area(),cx=o.x+o.w/2,cy=o.y+o.d/2,nw=o.d,nd=o.w;
const test=Object.assign({},o,{w:nw,d:nd,x:cx-nw/2,y:cy-nd/2});
if(!objFits(a,test,o.id)){if(!noHist){toast("No room to rotate here","err");SFX.err();}return false;}
if(!noHist)pushHistory();
o.w=nw;o.d=nd;o.x=test.x;o.y=test.y;o._born=performance.now();
if(!noHist){SFX.whoosh();renderSide();}
return true;}
function rotateSelection(){
const objs=selObjs().filter(o=>!o.locked&&rotatable(o));
if(!objs.length){toast("Select a table, door, counter, kitchen or cashier to rotate","info");SFX.err();return;}
const turn=o=>{
if(o.kind==="door"){o.rot=((o.rot||0)+1)%4;return true;}
if(o.kind==="table")return rotateObj(o,true);
return rotateRectObj(o,true);};
if(objs.length===1){const o=objs[0];
if(o.kind==="door"){pushHistory();o.rot=((o.rot||0)+1)%4;SFX.whoosh();renderSide();}
else if(o.kind==="table")rotateObj(o);
else rotateRectObj(o);
return;}
pushHistory();let ok=0;
objs.forEach(o=>{if(turn(o))ok++;});
SFX.whoosh();renderSide();
if(ok<objs.length)toast((objs.length-ok)+" had no room to rotate","warn");}
function toggleLock(o){pushHistory();o.locked=!o.locked;SFX.lock();renderSide();
toast((o.tag||o.label||o.kind)+(o.locked?" locked in place":" unlocked"),o.locked?"ok":"info");}
function lockSelection(){
const objs=selObjs();if(!objs.length)return;
pushHistory();
const target=!objs.every(o=>o.locked);
objs.forEach(o=>{o.locked=target;});
SFX.lock();renderSide();
toast(objs.length+(target?" locked in place":" unlocked"),target?"ok":"info");}
function selectAllObjects(){
const a=area();
if(!a.objects.length){toast("Nothing on this floor yet","info");return;}
UI.area.selIds=a.objects.map(o=>o.id);UI.area.multiMode=true;
renderSide();syncModeUI();SFX.tick();}
function addArea(){
pushHistory();
const tiles=new Set();
for(let y=0;y<8;y++)for(let x=0;x<8;x++)tiles.add(x+","+y);
const a={id:uid("a"),name:"AREA "+(DB.areas.length+1),tiles,objects:[]};
DB.areas.push(a);DB.activeArea=a.id;clearSelection();
UI.area.floor=false;UI.area.erase=false;setMode("normal");
fitView();floorSizeText();renderAreaTabs();syncModeUI();
toast(a.name+" ready — 8×8 floor","ok");SFX.pop();}
function deleteArea(target){
const a=target||area();
if(DB.areas.length<=1){toast("Keep at least one area","warn");SFX.err();return;}
if(a.objects.some(o=>o.kind==="table"&&o.state==="seated")){toast("Area has open checks — settle them first","err");SFX.err();return;}
confirmBox("DELETE AREA — "+a.name+"?","The floor and all its free objects will be removed.","DELETE AREA",()=>{
pushHistory();
const idx=DB.areas.indexOf(a);
DB.areas.splice(idx,1);
if(DB.activeArea===a.id)DB.activeArea=DB.areas[0].id;
clearSelection();hideMatchNav();
fitView();renderAreaTabs();renderSide();floorSizeText();renderRail();SFX.thump();
toast(a.name+" deleted","info",{label:"UNDO",fn:undo});},true);}
function exportPNG(){
cv.toBlob(b=>{if(!b){toast("Export failed — try again","err");SFX.err();return;}
const a=document.createElement("a");
a.href=URL.createObjectURL(b);a.download="mesa-"+area().name.toLowerCase().replace(/\s+/g,"-")+".png";a.click();
setTimeout(()=>URL.revokeObjectURL(a.href),3000);toast("Floor plan downloaded","ok");});SFX.tick();}
/* ── area tabs & sidebar ── */
function renderAreaTabs(){
const t=$("#areaTabs");
const q=(UI.area.query||"").trim().toLowerCase();
t.innerHTML=DB.areas.map(a=>{
const hit=q&&areaHasMatch(a,q);
return '<button class="atab'+(a.id===DB.activeArea?" active":"")+(hit?" hit":"")+'" data-aid="'+a.id+'">'+esc(a.name)+"</button>";}).join("");
const act=t.querySelector(".atab.active");
if(act){const ar=act.getBoundingClientRect(),tr=t.getBoundingClientRect();
if(ar.left<tr.left)t.scrollLeft-=tr.left-ar.left+8;
else if(ar.right>tr.right)t.scrollLeft+=ar.right-tr.right+8;}}
$("#addAreaBtn").addEventListener("click",addArea);
const tabsEl=$("#areaTabs");
let tabPress=null,tabPtr="mouse";
function openAreaCtx(a,x,y){
openCtx(x,y,a.name,[
{icon:"edit",label:"RENAME AREA",fn:()=>{
DB.activeArea=a.id;clearSelection();cancelAreaInteractions();
UI.area.floor=false;UI.area.erase=false;setMode("normal");
fitView();floorSizeText();renderAreaTabs();
setTimeout(()=>{const i=$("#areaName");if(i){i.focus();i.select();}},80);}},
{sep:true},
{icon:"trash",label:"DELETE AREA",danger:true,fn:()=>deleteArea(a)}]);}
tabsEl.addEventListener("contextmenu",e=>{
const b=e.target.closest(".atab");if(!b)return;
e.preventDefault();
if(tabPtr==="touch"||tabPtr==="pen")return;
const a=DB.areas.find(x=>x.id===b.dataset.aid);if(!a)return;
openAreaCtx(a,e.clientX,e.clientY);});
tabsEl.addEventListener("pointerdown",e=>{
tabPtr=e.pointerType||"mouse";
const b=e.target.closest(".atab");if(!b)return;
if(tabPtr!=="touch"&&tabPtr!=="pen")return;
const a=DB.areas.find(x=>x.id===b.dataset.aid);if(!a)return;
tabPress={a,sx:e.clientX,sy:e.clientY,fired:false,
timer:setTimeout(()=>{if(tabPress&&!tabPress.fired){tabPress.fired=true;openAreaCtx(a,e.clientX,e.clientY);SFX.tick();
try{if(navigator.vibrate)navigator.vibrate(24);}catch(err){}}},480)};});
tabsEl.addEventListener("pointermove",e=>{
if(tabPress&&!tabPress.fired&&Math.hypot(e.clientX-tabPress.sx,e.clientY-tabPress.sy)>8){clearTimeout(tabPress.timer);tabPress=null;}});
["pointerup","pointercancel","pointerleave"].forEach(ev=>tabsEl.addEventListener(ev,()=>{
if(tabPress){clearTimeout(tabPress.timer);if(!tabPress.fired)tabPress=null;}}));
tabsEl.addEventListener("click",e=>{
if(tabPress&&tabPress.fired){tabPress=null;return;}
const b=e.target.closest(".atab");if(!b)return;
if(DB.activeArea===b.dataset.aid)return;
DB.activeArea=b.dataset.aid;clearSelection();UI.area.hoverId=null;cancelAreaInteractions();
UI.area.floor=false;UI.area.erase=false;setMode("normal");
fitView();floorSizeText();renderAreaTabs();SFX.whoosh();});
const ADD_ITEMS=[["table","TABLE"],["counter","COUNTER"],["kitchen","KITCHEN"],["cashier","CASHIER"],["plant","PLANT"],["door","DOOR"],["label","LABEL"]];
function deselectAll(){
if(!UI.area.selIds.length)return;
clearSelection();renderSide();syncModeUI();SFX.tick();}
function syncSelBar(){
const objs=selObjs(),bar=$("#selBar"),sc=$("#sideClear");
if(sc){
sc.classList.toggle("hidden",objs.length===0);
sc.title=keyHint("Clear selection","Esc");
sc.setAttribute("aria-label",objs.length>1?"Clear selection ("+objs.length+" objects)":"Clear selection");}
if(objs.length<2){bar.classList.add("hidden");return;}
bar.classList.remove("hidden");
$("#selCount").textContent=objs.length;
const allLocked=objs.every(o=>o.locked);
$("#selLock").innerHTML=ic(allLocked?"unlock":"lock");
$("#selLock").title=allLocked?"Unlock all selected":"Lock all selected";
$("#selLock").setAttribute("aria-label",allLocked?"Unlock all selected":"Lock all selected");
$("#selDel").title=keyHint("Delete selection","Ctrl+X");
$("#selClear").title=keyHint("Clear selection","Esc");}
$("#sideClear").addEventListener("click",deselectAll);
$("#selLock").addEventListener("click",lockSelection);
$("#selCopy").addEventListener("click",duplicateSelection);
$("#selDel").addEventListener("click",()=>deleteSelection(false));
$("#selClear").addEventListener("click",deselectAll);
function ibtn(act,icon,title,cls,disabled){
return '<button class="ibtn'+(cls?" "+cls:"")+'" data-act="'+act+'" title="'+esc(title)+'" aria-label="'+esc(title)+'"'+(disabled?" disabled":"")+">"+ic(icon)+"</button>";}
function renderSide(){renderSideInner();syncSelBar();}
function renderSideInner(){
const A=UI.area,a=area(),side=$("#areaSide"),title=$("#sideTitle"),t=touchUI();
const objs=selObjs();
if(objs.length>1){
title.textContent="SELECTION";
const lockedN=objs.filter(o=>o.locked).length,allLocked=lockedN===objs.length;
let h='<div class="sidehead"><span class="tag">'+objs.length+' OBJECTS</span><span class="sp"></span><span class="pill'+(allLocked?" paid":"")+'">'+(lockedN?lockedN+" LOCKED":"UNLOCKED")+"</span></div>";
h+=objs.map(o=>'<div class="selrow">'+ic(o.kind==="table"?"table":o.kind)+'<span class="nm">'+esc(o.tag||o.label||o.kind.toUpperCase())+"</span>"+(o.locked?ic("lock","lk"):"")+'<button class="rx" data-unsel="'+o.id+'" aria-label="Remove from selection">×</button></div>').join("");
h+='<div class="lab">ACTIONS</div><div class="iconrow">'+
ibtn("lockall",allLocked?"unlock":"lock",allLocked?"Unlock all":"Lock all",allLocked?"on":"")+
ibtn("rotsel","rotate",keyHint("Rotate selection","R"))+
ibtn("dupsel","copy","Duplicate selection")+
ibtn("delsel","trash",keyHint("Delete selection","Ctrl+X"),"danger")+
ibtn("clearsel","x",keyHint("Clear selection","Esc"))+"</div>"+
'<div class="sidehint">drag the pin above the selection to move everything together</div>';
side.innerHTML=h;return;}
const o=objs[0]||null;
if(!o){
title.textContent="ADD & AREA";
side.innerHTML='<div class="addgrid">'+ADD_ITEMS.map(it=>
'<button class="additem'+(A.mode==="place"&&A.placeKind===it[0]?" on":"")+'" data-kind="'+it[0]+'" title="Place '+it[1].toLowerCase()+'">'+ic(it[0])+"<span>"+it[1]+"</span></button>").join("")+"</div>"+
'<div class="lab">FLOOR</div><div class="mini2">'+
'<button class="btn sm '+(A.floor?"on":"primary")+'" data-act="floor">'+ic("grid")+(A.floor?"EDITING":"EDIT FLOOR")+"</button>"+
'<button class="btn sm '+(A.erase?"dangerOn":"danger")+'" data-act="erase">'+ic("eraser")+(A.erase?"DELETING":"DELETE")+"</button></div>"+
'<div class="divider"></div>'+
'<div class="lab">AREA NAME</div><div class="inline"><input class="input" id="areaName" value="'+esc(a.name)+'" aria-label="Area name">'+
ibtn("png","download","Download PNG")+ibtn("delarea","trash","Delete area","danger")+"</div>"+
'<div class="sidehint">'+(t?"drag to move · pinch to zoom · hold an object for options & multi-select · new floor tiles must touch the floor"
:"drag to move · right-click for options · double-click opens a check · new floor tiles must touch the floor")+'<span class="kbd"> · ? SHORTCUTS</span></div>';
const ni=side.querySelector("#areaName");
ni.addEventListener("input",()=>{a.name=ni.value.toUpperCase()||"AREA";renderAreaTabs();});
return;}
if(o.kind!=="table"){
title.textContent=(o.label||o.kind).toUpperCase();
const r=rectOf(o),canSize=resizable(o),canRot=rotatable(o);
side.innerHTML='<div class="sidehead"><span class="tag" style="font-size:16px">'+esc(o.label||o.kind.toUpperCase())+"</span>"+(o.locked?ic("lock"):"")+'<span class="sp"></span><span class="pill'+(o.locked?" paid":"")+'">'+(o.locked?"LOCKED":"UNLOCKED")+"</span></div>"+
'<div class="kv"><span class="k">POSITION</span><span class="v">'+r.x.toFixed(1)+", "+r.y.toFixed(1)+"</span></div>"+
(canSize?'<div class="kv"><span class="k">SIZE</span><span class="v">'+o.w.toFixed(1)+" × "+o.d.toFixed(1)+"</span></div>":"")+
(o.kind==="label"||o.kind==="counter"?'<div class="lab">TEXT</div><div class="inline"><input class="input" id="objLabel" value="'+esc(o.label||"")+'" aria-label="Object text">'+ibtn("savelabel","save","Save text")+"</div>":"")+
'<div class="lab">ACTIONS</div><div class="iconrow">'+
(canRot?ibtn("rotobj","rotate",keyHint("Rotate","R"),"",o.locked):"")+
ibtn("lock",o.locked?"unlock":"lock",o.locked?"Unlock":"Lock in place",o.locked?"on":"")+
ibtn("copy","copy","Duplicate")+
ibtn("del","trash",keyHint("Delete","Ctrl+X"),"danger",o.locked)+
ibtn("clearsel","x",keyHint("Clear selection","Esc"))+"</div>"+
'<div class="sidehint">'+(o.kind==="label"?"labels live on the floor — place them anywhere inside the grid · ":"")+(canSize?"drag corners to resize · ":"")+(canRot?"R rotates · ":"")+"drag it on the plan to move · lock keeps it in place</div>";
const li=side.querySelector("#objLabel");
if(li)li.addEventListener("input",()=>{o.label=li.value.toUpperCase();});
return;}
title.textContent="TABLE";
const paid=o.check&&o.check.status==="paid";
const st=paid?"PAID":o.state.toUpperCase();
const stCls=paid?"paid":o.state;
const r=rectOf(o);
let h='<div class="sidehead"><span class="tag">'+esc(o.tag)+"</span>"+(o.locked?ic("lock"):"")+'<span class="sp"></span><span class="pill '+stCls+'">'+st+"</span></div>"+
'<div class="seg" id="sideSeg"><button data-seg="service" class="'+(A.seg==="service"?"on":"")+'">SERVICE</button><button data-seg="edit" class="'+(A.seg==="edit"?"on":"")+'">EDIT</button></div>';
if(A.seg==="edit"){
const maxSeats=chairSlotsCount(o);
h+='<div style="height:8px"></div>'+
'<div class="kv"><span class="k">SIZE</span><span class="v">'+r.w.toFixed(1)+" × "+r.h.toFixed(1)+"</span></div>"+
'<div class="kv"><span class="k">POSITION</span><span class="v">'+r.x.toFixed(1)+", "+r.y.toFixed(1)+"</span></div>"+
'<div class="lab">CHAIRS · MAX '+maxSeats+'</div><div class="step" data-step="chairs"><button data-d="-1" '+(o.locked?"disabled":"")+' aria-label="Fewer chairs">−</button><span class="v">'+o.chairs.length+'</span><button data-d="1" '+(o.locked||o.chairs.length>=maxSeats?"disabled":"")+' aria-label="More chairs">+</button></div>'+
'<div class="lab">LABEL</div><div class="inline"><input class="input" id="labelInput" placeholder="e.g. WINDOW" value="'+esc(o.label||"")+'" aria-label="Table label">'+ibtn("savelabel","save","Save label")+"</div>"+
'<div class="lab">ACTIONS</div><div class="iconrow">'+
ibtn("rotate","rotate",keyHint("Rotate","R"),"",o.locked)+
ibtn("copy","copy","Duplicate")+
ibtn("lock",o.locked?"unlock":"lock",o.locked?"Unlock":"Lock in place",o.locked?"on":"")+
ibtn("del","trash",keyHint("Delete "+o.tag,"Ctrl+X"),"danger",o.locked)+
ibtn("clearsel","x",keyHint("Clear selection","Esc"))+"</div>"+
'<div class="sidehint">drag corners to resize · drag chair dots to reseat · chairs need floor space — touching is fine, overlapping is not</div>';
}else{
const total=o.check?checkTotal(o.check.items):0;
h+='<div style="height:8px"></div>'+
'<div class="kv"><span class="k">AREA</span><span class="v">'+esc(a.name)+"</span></div>"+
'<div class="kv"><span class="k">CUSTOMER</span><span class="v">'+esc(o.customer||"—")+"</span></div>"+
'<div class="kv"><span class="k">PARTY</span><span class="v">'+(o.state==="free"?"—":o.party+" GUESTS")+"</span></div>"+
'<div class="kv"><span class="k">CHECK</span><span class="v">'+(o.check?money(total):"—")+"</span></div>"+
'<div style="height:10px"></div><button class="btn primary sm block" data-act="opencash">OPEN IN CASHIER '+ic("arrowr")+"</button>";
const acts=[];
if(o.state==="free")acts.push('<button class="btn sm wide" data-act="reserve">'+ic("seat")+'MARK RESERVED</button>');
if(o.state==="reserved")acts.push('<button class="btn sm wide" data-act="clearres">'+ic("x")+'CLEAR RESERVATION</button>');
if(o.state==="seated"&&!paid)acts.push('<button class="btn sm danger wide" data-act="cancelseat">'+ic("warn")+'CANCEL SEAT</button>');
if(paid){acts.push('<button class="btn sm wide" data-act="newround">'+ic("plus")+'NEW ROUND</button>');
acts.push('<button class="btn sm green wide" data-act="resettable">'+ic("rotate")+'RESET TABLE</button>');}
if(acts.length)h+='<div style="height:6px"></div><div class="mini2">'+acts.join("")+"</div>";}
side.innerHTML=h;
const li=side.querySelector("#labelInput");
if(li)li.addEventListener("keydown",e=>{if(e.key==="Enter"){pushHistory();o.label=li.value.trim().toUpperCase();SFX.tick();li.blur();renderSide();}});}
$("#areaSide").addEventListener("click",e=>{
const A=UI.area,o=primarySel();
const un=e.target.closest("[data-unsel]");
if(un){toggleSelect(un.dataset.unsel);if(!A.selIds.length)A.multiMode=false;SFX.tick();renderSide();syncModeUI();return;}
const add=e.target.closest(".additem");
if(add){const k=add.dataset.kind;
if(A.mode==="place"&&A.placeKind===k)setMode("normal");
else{A.erase=false;A.floor=false;setMode("place",k);}
SFX.tick();return;}
const sg=e.target.closest("#sideSeg button");
if(sg){A.seg=sg.dataset.seg;SFX.tick();renderSide();return;}
const st=e.target.closest('[data-step="chairs"] button');
if(st&&o){stepChairs(o,+st.dataset.d);return;}
const b=e.target.closest("[data-act]");if(!b)return;
const act=b.dataset.act;
if(act==="floor"){A.floor=!A.floor;A.erase=false;clearSelection();setMode("normal");floorSizeText();syncModeUI();SFX.tick();return;}
if(act==="erase"){A.erase=!A.erase;A.floor=false;clearSelection();setMode("normal");syncModeUI();SFX.tick();return;}
if(act==="png"){exportPNG();return;}
if(act==="delarea"){deleteArea();return;}
if(act==="lockall"){lockSelection();return;}
if(act==="rotsel"){rotateSelection();return;}
if(act==="dupsel"){duplicateSelection();return;}
if(act==="delsel"){deleteSelection(false);return;}
if(act==="clearsel"){deselectAll();return;}
if(!o)return;
if(act==="savelabel"){const i=$("#labelInput")||$("#objLabel");if(i){pushHistory();o.label=i.value.trim().toUpperCase();}SFX.tick();renderSide();toast("Label saved","ok");return;}
if(act==="rotobj"){
if(o.locked){toast("Unlock to rotate","warn");SFX.err();return;}
if(o.kind==="door"){pushHistory();o.rot=((o.rot||0)+1)%4;SFX.whoosh();renderSide();}
else rotateRectObj(o);
return;}
if(act==="copy"){copyObject(o);return;}
if(act==="del"){deleteObject(o);return;}
if(act==="rotate"){rotateObj(o);return;}
if(act==="lock"){toggleLock(o);return;}
if(act==="opencash"){UI.sel={type:"table",id:o.id};resetDraft();setTab("cashier");return;}
if(act==="reserve"){pushHistory();o.state="reserved";SFX.tick();renderSide();renderRail();renderAreaTabs();return;}
if(act==="clearres"){pushHistory();o.state="free";o.customer=null;SFX.tick();renderSide();renderRail();return;}
if(act==="cancelseat"){cancelSeat(o);return;}
if(act==="newround"){startNewRound({kind:"table",obj:o});return;}
if(act==="resettable"){resetTable(o);return;}});
/* ── plan frame ── */
let lastFrame=performance.now();
function frame(now){
const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
if(UI.tab==="area"){resizePlan();drawPlan(now,dt);}
requestAnimationFrame(frame);}
function drawPlan(now,dt){
G.setTransform(DPR,0,0,DPR,0,0);
G.fillStyle="#fff";G.fillRect(0,0,CW,CH);
FLAT=!UI.area.is3D;
const a=area(),A=UI.area;
for(const o of a.objects){if(o._angT!=null){const diff=o._angT-(o.ang||0);
if(Math.abs(diff)<.002){o.ang=o._angT;delete o._angT;}else o.ang=(o.ang||0)+diff*Math.min(1,dt*11);}}
const tileA=(x,y)=>{const k=x+","+y;if(!a.tiles.has(k))return 0;
const t0=FX.tileAnim.get(k);if(t0==null)return 1;const p=(now-t0)/250;if(p>=1){FX.tileAnim.delete(k);return 1;}return ease.out(p);};
gridFloor(a,tileA);gridEdges(a,tileA);
if(A.floor&&hoverCell){const k=hoverCell.x+","+hoverCell.y;
if(hoverCell.x>=0&&hoverCell.y>=0&&hoverCell.x<MAXW&&hoverCell.y<MAXD){
const q=fpoly(hoverCell.x,hoverCell.y,1,1,0);
const exists=a.tiles.has(k);
const conn=tileConnected(a,hoverCell.x,hoverCell.y);
if(A.floorAdd){
fillPoly(q,conn?C.blue:C.red,exists?.06:(conn?.18:.12));}
else fillPoly(q,C.red,.14);}}
const single=A.selIds.length===1;
const floors=a.objects.filter(o=>o.kind==="kitchen"||o.kind==="cashier"||o.kind==="door"||o.kind==="label");
floors.forEach(o=>{const sel=A.selIds.includes(o.id);
drawObj(o,{hover:A.hoverId===o.id&&A.mode==="normal"&&!sel,sel,eraseHover:A.erase&&A.hoverId===o.id,
handles:sel&&single&&resizable(o)&&!o.locked&&A.mode==="normal"&&!A.floor&&!A.erase});});
const solids=a.objects.filter(o=>o.kind==="table"||o.kind==="plant"||o.kind==="counter")
.sort((o1,o2)=>{const r1=rectOf(o1),r2=rectOf(o2);return(r1.x+r1.y+(r1.w+r1.h)/2)-(r2.x+r2.y+(r2.w+r2.h)/2);});
solids.forEach(o=>{
const sel=A.selIds.includes(o.id);
const opts={sel,hover:A.hoverId===o.id&&A.mode==="normal"&&!sel,eraseHover:A.erase&&A.hoverId===o.id,
handles:sel&&single&&resizable(o)&&!o.locked&&(o.kind!=="table"||A.seg==="edit")&&!A.floor&&A.mode==="normal"&&!A.erase,
dots:sel&&single&&o.kind==="table"&&A.seg==="edit"&&!A.floor&&A.mode==="normal"&&!A.erase,
live:drag&&drag.type==="chair"&&drag.obj===o?drag.idx:-1,
invalid:drag&&drag.type==="move"&&drag.valid===false&&drag.objs.some(g=>g.o===o)};
if(drag&&drag.type==="move"){const g=drag.objs.find(g=>g.o===o);
if(g){const q=fpoly(g.ox,g.oy,o.w,o.d,0);G.setLineDash([4,4]);ink(.35,1.2);path(q);G.stroke();G.setLineDash([]);}}
drawObj(o,opts);});
if(drag&&drag.type==="resize"){
const o=drag.obj,r=rectOf(o),c=P(r.x+r.w/2,r.y+r.h/2,.62);
const s=o.w.toFixed(1)+" × "+o.d.toFixed(1);
G.font="700 11px "+FONT;const tw=G.measureText(s).width+14;
G.fillStyle=C.paper;G.fillRect(c.x-tw/2,c.y-46,tw,20);ink(.9,1);G.strokeRect(c.x-tw/2,c.y-46,tw,20);G.globalAlpha=1;
txt(s,c.x,c.y-36,11,"center",true,1,C.blueDeep);}
if(A.query){
const q=A.query.toLowerCase();
solids.forEach(o=>{if(o.kind==="table"&&tableMatches(o,q)){
const r=rectOf(o),qq=fpoly(r.x-.15,r.y-.15,r.w+.3,r.h+.3,0);
fillPoly(qq,C.green,.14);
G.strokeStyle=C.green;G.lineWidth=2.5;path(qq);G.stroke();G.globalAlpha=1;}});}
drawSelectionOverlay();
if(A.mode==="place"&&ghost){
const o=ghostObj(),valid=objFits(a,o,null);
G.globalAlpha=.55;drawObj(o,{});G.globalAlpha=1;
const r=rectOf(o),q=fpoly(r.x,r.y,r.w,r.h,0);
fillPoly(q,valid?C.blue:C.red,.12);
G.setLineDash([5,4]);G.strokeStyle=valid?C.blue:C.red;G.lineWidth=1.6;path(q);G.stroke();G.setLineDash([]);G.globalAlpha=1;}
FX.poofs=FX.poofs.filter(p=>now-p.t<600);
FX.poofs.forEach(p=>poof(p.x,p.y,(now-p.t)/600,p.col));
if(press&&press.timer&&!press.moved&&!press.consumed){
const r=cv.getBoundingClientRect();
holdRing(press.px-r.left,press.py-r.top,clamp((now-press.t0)/480,0,1));}}
/* ═════════ shortcuts modal ═════════ */
function openShortcuts(){
SFX.tick();
const SC=[
["SECTIONS",[["1 – 4","Jump to Area · Cashier · Kitchen · Menu"],["N","New takeaway (Cashier)"],["F","Fit floor to view (Area)"],["Esc","Close · cancel · clear selection"]]],
["SELECT",[["Click","Select an object"],["Ctrl + Click","Add or remove from selection"],["Ctrl + A","Select every object on the floor"],["Hold","On touch: hold an object for options, then tap others to multi-select"],["Pin","Drag the pin above a multi-selection to move it all"],["×","Sidebar header or empty floor clears the selection"]]],
["EDIT",[["Ctrl + C","Copy selection to clipboard"],["Ctrl + V","Paste clipboard onto the floor"],["Ctrl + X","Cut selection (copy + delete)"],["R","Rotate selection (tables, doors, counters, zones)"],["Del","Delete selection"],["Ctrl + Z","Undo"],["Ctrl + Shift + Z","Redo (or Ctrl + Y)"],["Right-click","Object options · area tab options"],["Double-click","Open a table's check in Cashier"]]],
["CANVAS",[["Drag empty floor","Pan the view"],["Scroll","Zoom at the pointer"],["Pinch","Zoom with two fingers on touch"],["Floor paint","New tiles must touch the existing floor"],["?","Open this list"]]],
["KITCHEN",[["Tap note","Bring a stacked note to the front"],["Drag note","Move it freely on the board"],["Tap line","Mark one line finished"]]]];
const m=openModal('<header><span class="mtitle">KEYBOARD SHORTCUTS</span><span class="sp"></span><button class="x" data-m="x">×</button></header><div class="m-body">'+
SC.map(([sec,rows])=>'<div class="scsec">'+sec+"</div>"+rows.map(([k,d])=>
'<div class="scrow"><span class="d">'+esc(d)+'</span><span class="ks">'+k.split(" + ").map(x=>"<kbd class=\"key\">"+esc(x)+"</kbd>").join("")+"</span></div>").join("")).join("")+
"</div>",{cls:"sc"});
m.querySelector('[data-m="x"]').addEventListener("click",closeModal);}
$("#helpBtn").addEventListener("click",openShortcuts);
/* ═════════ cashier ═════════ */
function resetDraft(){
UI.draft={name:"",party:2};
if(UI.sel&&UI.sel.type==="table"){const f=findTable(UI.sel.id);
if(f){UI.draft.name=f.o.customer||"";UI.draft.party=f.o.state==="free"?Math.min(2,f.o.chairs.length):f.o.party;}else UI.sel=null;}
if(UI.sel&&UI.sel.type==="ta"){const t=findTA(UI.sel.id);if(!t)UI.sel=null;}}
function currentOrder(){
if(!UI.sel)return null;
if(UI.sel.type==="table"){const f=findTable(UI.sel.id);
if(f&&f.o.state==="seated"&&f.o.check)return{kind:"table",obj:f.o,items:f.o.check.items,status:f.o.check.status};return null;}
if(UI.sel.type==="ta"){const t=findTA(UI.sel.id);if(t)return{kind:"ta",obj:t,items:t.items,status:t.status};}
return null;}
function syncCashierMobile(){$("#view-cashier").classList.toggle("has-sel",!!UI.sel);}
function cashTop(){if(MQ.matches)$("#view-cashier").scrollTop=0;}
function renderSeatChips(){
$("#seatChips").innerHTML=[["ANY",0],["2+",2],["4+",4],["6+",6]].map(c=>
'<button class="chip'+(UI.cash.minSeats===c[1]?" on":"")+'" data-seats="'+c[1]+'">'+c[0]+"</button>").join("");
$("#showChips").innerHTML='<button class="chip'+(!UI.cash.seatedOnly?" on":"")+'" data-show="all">ALL TABLES</button><button class="chip'+(UI.cash.seatedOnly?" on":"")+'" data-show="seated">SEATED</button>';}
$("#seatChips").addEventListener("click",e=>{const b=e.target.closest("[data-seats]");if(!b)return;UI.cash.minSeats=+b.dataset.seats;SFX.tick();renderSeatChips();renderRail();});
$("#showChips").addEventListener("click",e=>{const b=e.target.closest("[data-show]");if(!b)return;UI.cash.seatedOnly=b.dataset.show==="seated";SFX.tick();renderSeatChips();renderRail();});
$("#ordSearch").addEventListener("input",e=>{UI.cash.q=e.target.value;renderRail();});
$("#menuSearch").addEventListener("input",e=>{UI.cash.menuQ=e.target.value;renderMenuGrid();});
$("#newTaBtn").addEventListener("click",()=>{UI.sel={type:"newta"};UI.draft={name:"",party:2};SFX.tick();renderRail();renderMenuGrid();renderCheck();cashTop();setTimeout(()=>{const i=$("#custName");if(i)i.focus();},50);});
function drawGlyph(c,o){
const g=c.getContext("2d");const keepG=G,keepV=V,keepF=FLAT;G=g;
c.width=104;c.height=76;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,52,38);
FLAT=false;
const z=Math.min(44/((o.w+o.d)*TW),30/((o.w+o.d)*TH+14));
view(o.w,o.d,26,20,z);
table({x:0,y:0,w:o.w,d:o.d,chairs:o.chairs,seats:o.chairs?o.chairs.length:2,state:o.state,party:o.state==="seated"?o.party:0,tag:o.tag,seed:3,noTag:true,noShadow:true,check:o.check});
G=keepG;V=keepV;FLAT=keepF;}
function renderRail(){
renderSeatChips();
const q=UI.cash.q.trim().toUpperCase();
const tas=DB.takeaways.filter(t=>!q||t.customer.toUpperCase().includes(q)||t.tag.includes(q));
$("#taCount").textContent=DB.takeaways.length;
$("#taCount").className="count"+(DB.takeaways.length?" orange":"");
$("#taRail").innerHTML=tas.length?tas.map(t=>{
const sel=UI.sel&&UI.sel.type==="ta"&&UI.sel.id===t.id;
const paid=t.status==="paid";
return '<button class="railcard'+(sel?" sel ta":"")+'" data-ta="'+t.id+'"><span class="tabox">TA</span><span class="info"><span class="nm">'+esc(t.customer)+'</span><span class="sub">'+t.tag+" · "+t.items.reduce((s,i)=>s+i.qty,0)+" ITEMS · "+moneyK(checkTotal(t.items))+(t.history&&t.history.length?" · "+t.history.length+" PAID":"")+'</span></span><span class="pill '+(paid?"paid":"ta")+'">'+(paid?"PAID":"TAKEAWAY")+"</span></button>";}).join("")
:'<div class="emptybox">NO TAKEAWAY YET.</div>';
const tables=allTables();
const seatedN=tables.filter(({o})=>o.state==="seated").length;
$("#diCount").textContent=seatedN;
const list=tables.filter(({o})=>{
if(UI.cash.minSeats&&o.chairs.length<UI.cash.minSeats)return false;
if(UI.cash.seatedOnly&&o.state!=="seated")return false;
if(q){const nm=(o.customer||o.tag).toUpperCase();if(!nm.includes(q)&&!o.tag.includes(q))return false;}
return true;});
$("#diRail").innerHTML=list.length?list.map(({o})=>{
const sel=UI.sel&&UI.sel.type==="table"&&UI.sel.id===o.id;
const paid=o.check&&o.check.status==="paid";
const nm=o.state==="free"?o.tag:(o.customer||o.tag);
const pill=paid?"PAID":o.state.toUpperCase();
const sub=o.tag+" · "+o.chairs.length+" SEATS"+(o.check?" · "+moneyK(checkTotal(o.check.items)):"")+(o.history&&o.history.length?" · "+o.history.length+" PAID":"");
return '<button class="railcard'+(sel?" sel":"")+'" data-table="'+o.id+'"><canvas class="glyph" data-glyph="'+o.id+'"></canvas><span class="info"><span class="nm">'+esc(nm)+'</span><span class="sub">'+esc(sub)+'</span></span><span class="pill '+(paid?"paid":o.state)+'">'+pill+"</span></button>";}).join("")
:'<div class="emptybox">NO TABLES MATCH.</div>';
$("#diRail").querySelectorAll("[data-glyph]").forEach(c=>{const f=findTable(c.dataset.glyph);if(f)drawGlyph(c,f.o);});
const ord=currentOrder();
$("#addingTo").textContent=ord?(ord.status==="paid"?"CHECK PAID":"ADDING TO "+ord.obj.customer.toUpperCase()):"SELECT AN ORDER";}
$("#taRail").addEventListener("click",e=>{const b=e.target.closest("[data-ta]");if(!b)return;
UI.sel={type:"ta",id:b.dataset.ta};resetDraft();SFX.tick();renderRail();renderMenuGrid();renderCheck();cashTop();});
$("#diRail").addEventListener("click",e=>{const b=e.target.closest("[data-table]");if(!b)return;
UI.sel={type:"table",id:b.dataset.table};resetDraft();SFX.tick();renderRail();renderMenuGrid();renderCheck();cashTop();});
function renderCatChips(){
$("#catChips").innerHTML=["ALL",...CATS].map(c=>
'<button class="chip'+(UI.cash.cat===c?" on":"")+'" data-cat="'+c+'">'+c+"</button>").join("");}
$("#catChips").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(!b)return;UI.cash.cat=b.dataset.cat;SFX.tick();renderCatChips();renderMenuGrid();});
function renderMenuGrid(){
renderCatChips();
const ord=currentOrder(),canAdd=ord&&ord.status==="open";
const q=UI.cash.menuQ.trim().toUpperCase();
const items=DB.menu.filter(m=>(UI.cash.cat==="ALL"||m.cat===UI.cash.cat)&&(!q||m.name.toUpperCase().includes(q)||m.code.includes(q)));
$("#menuGrid").innerHTML=items.length?items.map(m=>{
const off=!canAdd||m.sold;
const tag=m.sold?"SOLD OUT":m.route;
return '<button class="mcard'+(off?" off":"")+'" data-code="'+m.code+'"><span class="code">'+m.code+" · "+m.cat+'</span><span class="pill '+(m.sold?"sold":m.route==="READY"?"ready":"fire")+'">'+tag+'</span><div class="nm">'+esc(m.name)+'</div><div class="pr">'+money(m.price)+"</div></button>";}).join("")
:'<div class="emptybox" style="grid-column:1/-1">NOTHING MATCHES.</div>';}
$("#menuGrid").addEventListener("click",e=>{
const b=e.target.closest("[data-code]");if(!b)return;
const m=DB.menu.find(x=>x.code===b.dataset.code);if(!m)return;
const ord=currentOrder();
if(!ord){toast("Select a table or takeaway first","info");SFX.err();return;}
if(ord.status==="paid"){toast("Check is already paid — start a new round","warn");SFX.err();return;}
if(m.sold){toast(m.name+" is sold out","warn");SFX.err();return;}
addItem(ord,m,b);});
function addItem(ord,m,cardEl){
let it=ord.items.find(i=>i.code===m.code&&i.state==="new")||(m.route==="READY"?ord.items.find(i=>i.code===m.code&&i.state==="served"&&!i.noteId):null);
if(it)it.qty++;
else ord.items.push({code:m.code,name:m.name,price:m.price,qty:1,route:m.route,state:m.route==="READY"?"served":"new",noteId:null});
SFX.tick();
flyCard(cardEl,m);
renderRail();renderCheck(m.code);}
function flyCard(cardEl,m){
const from=cardEl.getBoundingClientRect(),to=$("#checkBody").getBoundingClientRect();
const f=document.createElement("div");f.className="fly";
f.innerHTML="<span>"+esc(m.name)+"</span><span>"+money(m.price)+"</span>";
f.style.left=(from.left+from.width/2-80)+"px";f.style.top=(from.top+from.height/2-20)+"px";
document.body.appendChild(f);
requestAnimationFrame(()=>{requestAnimationFrame(()=>{
const dx=to.left+to.width/2-(from.left+from.width/2),dy=to.top+70-(from.top+from.height/2);
f.style.transform="translate("+dx+"px,"+dy+"px) scale(.55)";f.style.opacity=".25";});});
setTimeout(()=>{f.remove();SFX.pop();},500);}
function itemStatus(i){
if(i.state==="new")return[i.qty+" NOT SENT",""];
if(i.state==="cooking")return[i.qty+" COOKING","cook"];
if(i.route==="READY")return["READY SERVE · AT TABLE","ok"];
return[i.qty+" AT TABLE","ok"];}
/* cashier owns quantities — the kitchen board mirrors every edit */
function adjustNote(item,delta){
if(!item.noteId||!delta)return null;
const n=DB.notes.find(x=>x.id===item.noteId);
if(!n){item.noteId=null;return null;}
let line=n.lines.find(l=>l.name===item.name);
if(!line){
if(delta>0){n.lines.push({qty:delta,name:item.name,done:false});return{note:n,added:true};}
return null;}
line.qty+=delta;
if(delta>0)line.done=false;
if(line.qty<=0){
n.lines.splice(n.lines.indexOf(line),1);
item.noteId=null;
if(!n.lines.length){DB.notes.splice(DB.notes.indexOf(n),1);kitBadge();return{note:n,removed:true};}
return{note:n,lineRemoved:true};}
return{note:n};}
function afterCheckEdit(){
kitBadge();renderRail();renderCheck();
if(UI.tab==="kitchen"){renderBoards();renderToday();}}
const CASHBACK='<button class="btn sm cashback" data-act="unsel">← ALL TABLES</button>';
function renderCheck(flashCode){
syncCashierMobile();
const body=$("#checkBody");
if(!UI.sel){body.innerHTML='<div class="emptybox" style="margin-top:20px">SELECT A TABLE, OR SEARCH A GUEST.</div>';return;}
if(UI.sel.type==="newta"){
body.innerHTML=CASHBACK+'<div class="checkhead"><span class="tag" style="color:var(--orange);font-size:20px">NEW TAKEAWAY</span><span class="sp"></span><span class="pill ta">TAKEAWAY</span></div>'+
'<div class="lab">CUSTOMER NAME</div><input class="input" id="custName" placeholder="e.g. Dewi" value="'+esc(UI.draft.name)+'">'+
'<div class="stack"><button class="btn ta block" id="startTa" '+(UI.draft.name.trim()?"":"disabled")+'>START TAKEAWAY</button><button class="btn block" data-act="cancelta">CANCEL</button></div>';
bindDraft(body);return;}
if(UI.sel.type==="table"){
const f=findTable(UI.sel.id);
if(!f){UI.sel=null;renderCheck();return;}
const o=f.o;
if(o.state==="free"||o.state==="reserved"){
const res=o.state==="reserved";
body.innerHTML=CASHBACK+'<div class="checkhead"><span class="tag">'+esc(o.tag)+'</span><span class="sp"></span><span class="pill '+o.state+'">'+o.state.toUpperCase()+"</span></div>"+
'<div class="lab">CUSTOMER NAME</div><input class="input" id="custName" placeholder="e.g. Andini" value="'+esc(UI.draft.name)+'">'+
'<div class="lab">PARTY SIZE</div><div class="step" data-step="party"><button data-d="-1">−</button><span class="v">'+UI.draft.party+'</span><button data-d="1">+</button></div>'+
'<div class="stack"><button class="btn primary block" id="seatBtn" '+(UI.draft.name.trim()?"":"disabled")+">SEAT PARTY OF "+UI.draft.party+"</button>"+
(res?'<button class="btn block" data-act="clearres">CLEAR RESERVATION</button>':'<button class="btn block" data-act="reserve">MARK RESERVED</button>')+"</div>";
bindDraft(body,o);return;}
renderOpenCheck(body,{kind:"table",obj:o},flashCode);return;}
if(UI.sel.type==="ta"){
const t=findTA(UI.sel.id);
if(!t){UI.sel=null;renderCheck();return;}
renderOpenCheck(body,{kind:"ta",obj:t},flashCode);}}
function renderOpenCheck(body,ord,flashCode){
const check=ord.kind==="table"?ord.obj.check:ord.obj;
const tag=ord.obj.tag,cust=ord.obj.customer,isTa=ord.kind==="ta";
const paid=check.status==="paid";
const total=checkTotal(check.items);
const hist=ord.obj.history||[];
const newUnits=check.items.filter(i=>i.state==="new"&&i.route==="KITCHEN").reduce((s,i)=>s+i.qty,0);
const cooking=check.items.some(i=>i.state==="cooking");
const noteIds=[...new Set(check.items.filter(i=>i.noteId).map(i=>i.noteId))].filter(id=>DB.notes.some(n=>n.id===id));
let h=CASHBACK+'<div class="checkhead"><span class="tag"'+(isTa?' style="color:var(--orange)"':"")+">"+esc(tag)+'</span><span class="cust'+(isTa?" ta":"")+'">'+esc(cust.toUpperCase())+'</span><span class="sp"></span><span class="pill '+(paid?"paid":isTa?"ta":"seated")+'">'+(paid?"PAID":isTa?"TAKEAWAY":"SEATED")+"</span></div>";
h+='<div class="lab">CUSTOMER NAME</div><input class="input" id="custEdit" value="'+esc(cust)+'" '+(paid?"disabled":"")+' aria-label="Customer name">';
if(!check.items.length)h+='<div class="emptybox" style="margin-top:14px">BLANK CHECK. TAP THE MENU.</div>';
else{
h+='<div style="margin-top:8px">';
check.items.forEach(i=>{
const[st,cls]=itemStatus(i);
const editable=!paid;
h+='<div class="checkline'+(flashCode===i.code?" flash":"")+'"><div><div class="nm">'+esc(i.name)+'</div><div class="st '+cls+'">'+st+"</div></div>";
if(editable)h+='<div class="step mini" data-qty="'+i.code+'"><button data-d="-1" aria-label="Decrease quantity">−</button><span class="v">'+i.qty+'</span><button data-d="1" aria-label="Increase quantity">+</button></div>';
else h+='<span class="qty">'+i.qty+"×</span>";
h+='<span class="amt">'+money(i.price*i.qty)+"</span>";
h+=editable?'<button class="x" data-rm="'+i.code+'" aria-label="Remove item">×</button>':"<span></span>";
h+="</div>";});
h+="</div>"+'<div class="totalrow"><span class="k">TOTAL</span><span class="v">'+money(total)+"</span></div>";}
if(hist.length)h+='<div style="height:10px"></div><button class="btn block" data-act="prevorders">'+ic("archive")+'PREVIOUS ORDERS · '+hist.length+"</button>";
if(paid){
h+='<div class="checkhint" style="color:var(--green)">BANKED '+money(total)+" · CHANGE "+money(check.change||0)+"</div>";
noteIds.forEach(nid=>{const n=DB.notes.find(x=>x.id===nid);if(n)h+='<button class="notelink" data-act="gotokit">• #'+n.num+" STILL ON THE BOARD "+ic("arrowr")+"</button>";});
h+='<div class="stack"><button class="btn primary block" data-act="newround">'+ic("plus")+'BACK TO ADDING · NEW ROUND</button><button class="btn green block" data-act="paidview">PAID ✓ · VIEW RECEIPT</button><button class="btn block" data-act="'+(isTa?"closeta":"resettable")+'">'+(isTa?"CLOSE TAKEAWAY":"RESET TABLE")+"</button></div>";
body.innerHTML=h;return;}
noteIds.forEach(nid=>{const n=DB.notes.find(x=>x.id===nid);if(n)h+='<button class="notelink" data-act="gotokit">• #'+n.num+" ON THE BOARD "+ic("arrowr")+"</button>";});
h+='<div class="stack">';
if(newUnits>0)h+='<button class="btn '+(isTa?"ta":"primary")+' block" data-act="send">SEND TO '+(isTa?"TAKEAWAY":"KITCHEN")+" ("+newUnits+")</button>";
else h+='<button class="btn '+(cooking||check.items.some(i=>i.noteId)?"green":"")+' block" disabled>'+(check.items.some(i=>i.noteId)||cooking?"SENT ✓":"NOTHING TO SEND")+"</button>";
h+='<button class="btn primary block" data-act="pay" '+(check.items.length?"":"disabled")+">TAKE PAYMENT · "+money(total)+"</button></div>";
if(!check.items.length)h+='<div class="checkhint">ADD ITEMS FROM THE MENU</div>';
else if(newUnits>0)h+='<div class="checkhint">PAY ANYTIME — UNSENT ITEMS GO TO THE BOARD ON PAYMENT</div>';
else if(cooking)h+='<div class="checkhint">PAY ANYTIME — KITCHEN KEEPS COOKING AFTER PAYMENT</div>';
h+='<div style="height:10px"></div><button class="btn danger block" data-act="'+(isTa?"voidta":"cancelseat")+'">'+(isTa?"VOID TAKEAWAY":"CANCEL SEAT")+"</button>";
body.innerHTML=h;}
function bindDraft(body,o){
const ni=body.querySelector("#custName");
if(ni)ni.addEventListener("input",()=>{
UI.draft.name=ni.value;
const sb=body.querySelector("#seatBtn")||body.querySelector("#startTa");
if(sb)sb.disabled=!ni.value.trim();});
const st=body.querySelector('[data-step="party"]');
if(st)st.addEventListener("click",e=>{
const b=e.target.closest("button");if(!b||!o)return;
UI.draft.party=clamp(UI.draft.party+ +b.dataset.d,1,o.chairs.length);SFX.tick();renderCheck();});}
$("#checkBody").addEventListener("input",e=>{
if(e.target.id!=="custEdit")return;
const ord=currentOrder();if(!ord||ord.status==="paid")return;
const v=e.target.value;ord.obj.customer=v;
if(v.trim())DB.notes.forEach(n=>{if(n.ref.type===ord.kind&&n.ref.id===ord.obj.id)n.cust=v;});
const ch=$("#checkBody .checkhead .cust");if(ch)ch.textContent=(v||"").toUpperCase();
renderRail();renderAreaTabs();});
$("#checkBody").addEventListener("focusout",e=>{
if(e.target.id!=="custEdit")return;
const ord=currentOrder();if(!ord||ord.status==="paid")return;
if(!ord.obj.customer||!ord.obj.customer.trim()){
ord.obj.customer="GUEST";e.target.value="GUEST";
DB.notes.forEach(n=>{if(n.ref.type===ord.kind&&n.ref.id===ord.obj.id)n.cust="GUEST";});
const ch=$("#checkBody .checkhead .cust");if(ch)ch.textContent="GUEST";
renderRail();renderAreaTabs();}});
$("#checkBody").addEventListener("click",e=>{
const q=e.target.closest("[data-qty] button");
if(q){
const code=q.closest("[data-qty]").dataset.qty,ord=currentOrder();
if(!ord||ord.status==="paid")return;
const it=ord.items.find(i=>i.code===code);if(!it)return;
const d=+q.dataset.d;
it.qty+=d;
const res=adjustNote(it,d);
if(it.qty<=0)ord.items.splice(ord.items.indexOf(it),1);
SFX.tick();
if(res&&res.removed)toast("Board note cleared — nothing left to cook","info");
else if(res&&res.lineRemoved)toast(it.name+" taken off #"+res.note.num,"info");
afterCheckEdit();return;}
const rm=e.target.closest("[data-rm]");
if(rm){
const ord=currentOrder();if(!ord||ord.status==="paid")return;
const idx=ord.items.findIndex(i=>i.code===rm.dataset.rm);
if(idx>=0){
const it=ord.items[idx];
const res=adjustNote(it,-it.qty);
ord.items.splice(idx,1);
SFX.tick();
if(res&&res.removed)toast("Board note cleared — nothing left to cook","info");
else if(res&&(res.lineRemoved||res.note))toast(it.name+" removed from the board","info");
afterCheckEdit();}
return;}
const b=e.target.closest("[data-act]");if(!b)return;
const act=b.dataset.act,ord=currentOrder();
if(act==="unsel"){UI.sel=null;SFX.tick();renderRail();renderMenuGrid();renderCheck();cashTop();return;}
if(act==="cancelta"){UI.sel=null;renderRail();renderMenuGrid();renderCheck();SFX.tick();cashTop();return;}
if(act==="gotokit"){setTab("kitchen");return;}
if(act==="newround"&&ord){startNewRound(ord);return;}
if(act==="prevorders"&&ord){openPrevOrders(ord);return;}
if(act==="reserve"&&UI.sel.type==="table"){const f=findTable(UI.sel.id);
f.o.state="reserved";f.o.customer=UI.draft.name.trim()||null;f.o.party=UI.draft.party;
SFX.tick();renderRail();renderCheck();renderAreaTabs();return;}
if(act==="clearres"&&UI.sel.type==="table"){const f=findTable(UI.sel.id);
f.o.state="free";f.o.customer=null;resetDraft();SFX.tick();renderRail();renderCheck();return;}
if(act==="send"&&ord){sendOrder(ord);return;}
if(act==="pay"&&ord){openPayment(ord);return;}
if(act==="cancelseat"&&ord){cancelSeat(ord.obj);return;}
if(act==="voidta"&&ord){voidTA(ord.obj);return;}
if(act==="paidview"&&ord){openPayment(ord);return;}
if(act==="resettable"&&ord){resetTable(ord.obj);return;}
if(act==="closeta"&&ord){closeTA(ord.obj);return;}});
$("#checkBody").addEventListener("click",e=>{
if(e.target.closest("#seatBtn")){
const f=findTable(UI.sel.id);if(!f||!UI.draft.name.trim())return;
const o=f.o;o.state="seated";o.customer=UI.draft.name.trim();o.party=UI.draft.party;
o.check={items:[],status:"open"};
SFX.pop();toast(o.customer+" seated at "+o.tag,"ok");
renderRail();renderMenuGrid();renderCheck();renderAreaTabs();cashTop();return;}
if(e.target.closest("#startTa")){
if(!UI.draft.name.trim())return;
const t={id:uid("ta"),tag:"TA"+DB.nextTA++,customer:UI.draft.name.trim(),status:"open",items:[]};
DB.takeaways.push(t);UI.sel={type:"ta",id:t.id};
SFX.pop();toast(t.tag+" started for "+t.customer,"ok");
renderRail();renderMenuGrid();renderCheck();cashTop();}});
function sendCore(ord){
const news=ord.items.filter(i=>i.state==="new"&&i.route==="KITCHEN");
if(!news.length)return null;
let note=DB.notes.find(n=>n.ref.type===ord.kind&&n.ref.id===ord.obj.id&&!n.lines.every(l=>l.done));
let created=false;
if(!note){
note={id:uid("n"),num:DB.nextNote++,mode:ord.kind==="ta"?"TAKEAWAY":ord.obj.tag,ta:ord.kind==="ta",
cust:ord.obj.customer,time:nowTime(),ref:{type:ord.kind,id:ord.obj.id},lines:[]};
DB.notes.push(note);created=true;}
const grouped={};news.forEach(i=>{grouped[i.name]=(grouped[i.name]||0)+i.qty;});
Object.keys(grouped).forEach(name=>{
const line=note.lines.find(l=>l.name===name&&!l.done);
if(line)line.qty+=grouped[name];
else note.lines.push({qty:grouped[name],name,done:false});});
news.forEach(i=>{i.state="cooking";i.noteId=note.id;});
return{note,created};}
function sendOrder(ord){
const r=sendCore(ord);if(!r)return;
SFX.whoosh();kitBadge();
toast(r.created?"#"+r.note.num+" sent to the "+(r.note.ta?"takeaway":"dine-in")+" board":"#"+r.note.num+" updated — stacked on the same note","ok");
renderRail();renderCheck();
if(UI.tab==="kitchen")renderBoards();}
function removeNotesFor(type,id){
DB.notes=DB.notes.filter(n=>!(n.ref.type===type&&n.ref.id===id));kitBadge();}
function cancelSeat(o){
if(!o.check)return;
const total=checkTotal(o.check.items);
confirmBox("CANCEL SEAT — "+o.tag+"?",o.customer+"'s check ("+money(total)+") will be voided and its board notes removed.","VOID CHECK",()=>{
const snap={state:o.state,customer:o.customer,party:o.party,check:clone(o.check),history:o.history?clone(o.history):null,notes:clone(DB.notes.filter(n=>n.ref.type==="table"&&n.ref.id===o.id))};
removeNotesFor("table",o.id);
o.state="free";o.customer=null;o.check=null;o.party=2;delete o.history;resetDraft();
SFX.thump();renderRail();renderMenuGrid();renderCheck();renderAreaTabs();
toast(o.tag+" cleared","info",{label:"UNDO",fn:()=>{
o.state=snap.state;o.customer=snap.customer;o.party=snap.party;o.check=snap.check;
if(snap.history)o.history=snap.history;
DB.notes.push(...snap.notes);kitBadge();resetDraft();SFX.pop();renderRail();renderMenuGrid();renderCheck();}});},true);}
function voidTA(t){
confirmBox("VOID TAKEAWAY — "+t.tag+"?",t.customer+"'s order will be voided and its board notes removed.","VOID ORDER",()=>{
const snap={ta:clone(t),notes:clone(DB.notes.filter(n=>n.ref.type==="ta"&&n.ref.id===t.id)),idx:DB.takeaways.indexOf(t)};
removeNotesFor("ta",t.id);
DB.takeaways.splice(DB.takeaways.indexOf(t),1);UI.sel=null;
SFX.thump();renderRail();renderMenuGrid();renderCheck();cashTop();
toast(t.tag+" voided","info",{label:"UNDO",fn:()=>{
DB.takeaways.splice(Math.min(snap.idx,DB.takeaways.length),0,snap.ta);
DB.notes.push(...snap.notes);kitBadge();UI.sel={type:"ta",id:snap.ta.id};SFX.pop();renderRail();renderMenuGrid();renderCheck();}});},true);}
/* ═════════ payment ═════════ */
function receiptHTML(r){
const r2=rng(Math.round(r.total)||42);let bars="";
for(let i=0;i<44;i++){const w=1+Math.floor(r2()*3),g=2+Math.floor(r2()*3);bars+='<i style="width:'+w+"px;margin-right:"+g+'px"></i>';}
return '<div class="receipt"><span class="rb">mesa.</span><div class="rs">'+esc(r.ref)+" · "+esc(r.name.toUpperCase())+'</div><div class="rt">PAID '+esc(r.time)+'</div><div class="rule"></div>'+
r.items.map(l=>'<div class="rl"><span>'+esc(l[0])+"</span><span>"+money(l[1])+"</span></div>").join("")+
'<div class="rule solid"></div><div class="rl total"><span>TOTAL</span><span>'+money(r.total)+'</span></div><div class="rl faint"><span>CASH</span><span>'+money(r.tender)+'</span></div><div class="rl faint"><span>CHANGE</span><span>'+money(r.change)+'</span></div><div class="barcode">'+bars+'</div><div class="thanks">THANK YOU. COME HUNGRY AGAIN.</div></div>';}
function ordEntry(ord){
const check=ord.kind==="table"?ord.obj.check:ord.obj;
const total=checkTotal(check.items);
return{name:ord.obj.customer,ref:ord.kind==="table"?ord.obj.tag+" · "+ord.obj.party+" GUESTS":ord.obj.tag+" · TAKEAWAY",
time:check.paidAt||nowTime(),items:check.items.map(i=>[i.qty+"× "+i.name,i.price*i.qty]),total,tender:check.tender||total,change:check.change||0};}
function openPayment(ord){
const check=ord.kind==="table"?ord.obj.check:ord.obj;
let tender=check.status==="paid"?check.tender:checkTotal(check.items);
let printed=!!check.printed;
const total=checkTotal(check.items);
const m=openModal("",{cls:"pay",onClose:()=>{renderRail();renderCheck();}});
function renderPM(){
const paid=check.status==="paid";
m.classList.toggle("paid",paid);
if(!paid){
const short=tender<total,change=tender-total;
const willSend=check.items.some(i=>i.state==="new"&&i.route==="KITCHEN");
m.innerHTML='<header><span class="mtitle">TAKE PAYMENT — '+esc(ord.obj.customer.toUpperCase())+'</span><span class="sp"></span><button class="x" data-p="x">×</button></header><div class="m-body">'+
'<div class="duelab">AMOUNT DUE · '+esc(ord.kind==="table"?ord.obj.tag+" · "+ord.obj.party+" GUESTS":ord.obj.tag+" · TAKEAWAY")+'</div><div class="duebig">'+money(total)+"</div>"+
'<div class="lab">CASH TENDERED</div><input class="input big" id="tenderIn" inputmode="numeric" value="'+money(tender)+'">'+
'<div class="quickchips">'+[["EXACT",total],["Rp 50K",50000],["Rp 100K",100000],["Rp 200K",200000]].map(q=>
'<button class="btn sm'+(tender===q[1]?" ink":"")+'" data-t="'+q[1]+'">'+q[0]+"</button>").join("")+"</div>"+
'<div class="changebox '+(short?"short":change>0?"ok":"")+'">'+(short?"SHORT "+money(total-tender):"CHANGE "+money(change))+"</div>"+
(willSend?'<div class="checkhint">UNSENT ITEMS GO TO THE BOARD WHEN YOU CONFIRM — KITCHEN KEEPS COOKING.</div>':"")+
'<div class="row" style="margin-top:18px"><button class="btn" data-p="x" style="flex:.5 1 90px">CANCEL</button><button class="btn primary" id="confirmPay" '+(short?"disabled":"")+">CONFIRM PAYMENT</button></div></div>";
const ti=m.querySelector("#tenderIn");
ti.addEventListener("input",()=>{
tender=parseInt(ti.value.replace(/\D/g,""))||0;ti.value=money(tender);
const sh=tender<total,ch=tender-total;
const box=m.querySelector(".changebox");
box.className="changebox "+(sh?"short":ch>0?"ok":"");
box.textContent=sh?"SHORT "+money(total-tender):"CHANGE "+money(ch);
m.querySelector("#confirmPay").disabled=sh;
m.querySelectorAll("[data-t]").forEach(b=>b.classList.toggle("ink",+b.dataset.t===tender));});
ti.addEventListener("keydown",e=>{if(e.key==="Enter"&&tender>=total)doConfirm();});
ti.select();
m.querySelectorAll("[data-t]").forEach(b=>b.addEventListener("click",()=>{tender=+b.dataset.t;SFX.tick();renderPM();}));
m.querySelectorAll('[data-p="x"]').forEach(b=>b.addEventListener("click",closeModal));
m.querySelector("#confirmPay").addEventListener("click",doConfirm);
}else{
const entry=ordEntry(ord);
const stillCooking=check.items.some(i=>i.state==="cooking"||i.state==="new");
m.innerHTML='<header><span class="mtitle">PAID — '+esc(ord.obj.customer.toUpperCase())+'</span><span class="sp"></span><button class="x" data-p="x">×</button></header><div class="m-body"><div class="paygrid"><div>'+
'<span class="paidpill">'+ic("check")+'PAID</span><div class="paidtotal">'+money(entry.total)+'</div><div class="paidsub">CASH '+money(entry.tender)+" · CHANGE "+money(entry.change)+"</div>"+
'<div class="checklist"><div class="ck">'+ic("check")+'CHECK CLOSED</div><div class="ck">'+ic("check")+money(entry.total)+" BANKED</div>"+
(printed?'<div class="ck">'+ic("check")+"RECEIPT PRINTED</div>":"")+"</div>"+
'<div class="row"><button class="btn primary" id="printBtn">'+(printed?"REPRINT RECEIPT":"PRINT RECEIPT")+'</button><button class="btn" id="newRoundBtn">'+ic("plus")+'BACK TO ADDING</button><button class="btn green" id="resetBtn">'+(ord.kind==="ta"?"CLOSE TAKEAWAY":"RESET TABLE")+"</button></div>"+
'<div class="checkhint" style="text-align:left;margin-top:14px">'+(stillCooking?"KITCHEN KEEPS COOKING — FOOD STILL GOES OUT.":"THE NAME STAYS IN THE ARCHIVE.")+"</div></div>"+
'<div class="receiptslot">'+(printed?'<div class="r-print printed" id="rPrint">'+receiptHTML(entry)+"</div>":'<div class="emptybox" style="margin:auto 0">RECEIPT APPEARS HERE</div>')+"</div></div></div>";
m.querySelectorAll('[data-p="x"]').forEach(b=>b.addEventListener("click",closeModal));
m.querySelector("#printBtn").addEventListener("click",()=>{
check.printed=true;SFX.whoosh();
if(!printed){printed=true;renderPM();
const rp=m.querySelector("#rPrint");rp.classList.remove("printed");void rp.offsetWidth;
requestAnimationFrame(()=>rp.classList.add("printed"));}
else{const rp=m.querySelector("#rPrint");rp.classList.remove("printed");void rp.offsetWidth;requestAnimationFrame(()=>rp.classList.add("printed"));}});
m.querySelector("#newRoundBtn").addEventListener("click",()=>{closeModal();startNewRound(ord);});
m.querySelector("#resetBtn").addEventListener("click",()=>{
closeModal();
if(ord.kind==="ta")closeTA(ord.obj);else resetTable(ord.obj);});
}}
function doConfirm(){
if(tender<total)return;
const sent=sendCore(ord);
check.status="paid";check.tender=tender;check.change=tender-total;check.paidAt=nowTime();
DB.archive.paid.unshift(ordEntry(ord));
SFX.pay();renderPM();renderRail();kitBadge();
if(sent){toast("#"+sent.note.num+" sent to the board — kitchen keeps cooking","ok");
if(UI.tab==="kitchen")renderBoards();}}
renderPM();}
function startNewRound(ord){
const check=ord.kind==="table"?ord.obj.check:ord.obj;
if(!check||check.status!=="paid")return;
const h=ord.obj.history=ord.obj.history||[];
h.unshift(ordEntry(ord));
if(ord.kind==="table"){ord.obj.check={items:[],status:"open"};}
else{ord.obj.items=[];ord.obj.status="open";delete ord.obj.tender;delete ord.obj.change;delete ord.obj.paidAt;delete ord.obj.printed;}
SFX.pop();toast("New round started — previous check saved","ok");
renderRail();renderMenuGrid();renderCheck();renderAreaTabs();renderSide();}
function resetTable(o){
o.state="free";o.customer=null;o.check=null;o.party=2;delete o.history;
const r=rectOf(o);addPoof(r.x+r.w/2,r.y+r.h/2,C.green);
if(UI.sel&&UI.sel.id===o.id){if(MQ.matches)UI.sel=null;else resetDraft();}
SFX.pop();toast(o.tag+" reset — ready for the next guests","ok");
renderRail();renderMenuGrid();renderCheck();renderAreaTabs();renderSide();cashTop();}
function closeTA(t){
DB.takeaways.splice(DB.takeaways.indexOf(t),1);
if(UI.sel&&UI.sel.id===t.id)UI.sel=null;
SFX.pop();toast(t.tag+" closed — "+t.customer+" is on their way","ok");
renderRail();renderMenuGrid();renderCheck();cashTop();}
/* ═════════ kitchen ═════════ */
const spikeCv=$("#spikeCv"),SG=spikeCv.getContext("2d");
function drawSpike(sy){
SG.setTransform(2,0,0,2,0,0);SG.clearRect(0,0,210,220);
const keep=G;G=SG;
G.save();G.translate(105,196);G.scale(1+(1-sy)*.5,sy);
const bg=G.createRadialGradient(0,-8,4,0,-4,70);bg.addColorStop(0,"#e9e5db");bg.addColorStop(1,"#b9b4a6");
G.fillStyle=bg;G.beginPath();G.ellipse(0,-6,60,14,0,0,7);G.fill();G.strokeStyle=C.line2;G.lineWidth=1;G.stroke();
const rg=G.createLinearGradient(-3,0,3,0);rg.addColorStop(0,"#8d877a");rg.addColorStop(.45,"#f4f1e6");rg.addColorStop(1,"#b9b4a6");
G.fillStyle=rg;G.fillRect(-3,-128,6,120);
G.beginPath();G.arc(0,-130,5,0,7);G.fillStyle="#f4f1e6";G.fill();G.strokeStyle="#8d877a";G.stroke();
const papers=Math.min(DB.filed,12);
for(let i=0;i<papers;i++){const r=rng(i*37+5)();G.save();G.translate(0,-22-i*8);G.rotate((r-.5)*.16);
G.fillStyle=C.paper;G.fillRect(-47,-8,94,15);G.strokeStyle=C.line2;G.lineWidth=1;G.strokeRect(-47,-8,94,15);
G.strokeStyle=C.line;G.beginPath();G.moveTo(-38,-1);G.lineTo(38,-1);G.stroke();G.restore();}
G.restore();G=keep;
$("#spikeCount").textContent=DB.filed+" FILED TODAY";}
let spikeAnim=null;
function spikeBounce(){
if(spikeAnim)cancelAnimationFrame(spikeAnim);
const t0=performance.now();
const step=now=>{const p=clamp((now-t0)/420,0,1);
drawSpike(1-.22*Math.sin(p*Math.PI)*(1-p));
if(p<1)spikeAnim=requestAnimationFrame(step);else spikeAnim=null;};
spikeAnim=requestAnimationFrame(step);}
function spikeDropShow(receiving){
const sd=$("#spikeDrop");
$("#spikeDropCount").textContent=DB.filed+" FILED TODAY";
sd.classList.remove("hidden");
sd.classList.toggle("hot",!!receiving);}
function spikeDropHide(){const sd=$("#spikeDrop");sd.classList.add("hidden");sd.classList.remove("hot");}
function spikeTarget(){
if(MQ.matches){const r=$("#spikeDrop").getBoundingClientRect();
if(r.width>0)return{cx:r.left+r.width/2,cy:r.top+r.height/2};
return{cx:innerWidth/2,cy:innerHeight-80};}
const r=spikeCv.getBoundingClientRect();return{cx:r.left+r.width/2,cy:r.top+r.height*.45};}
function noteHTML(n){
const doneUnits=n.lines.filter(l=>l.done).reduce((s,l)=>s+l.qty,0);
const totalUnits=n.lines.reduce((s,l)=>s+l.qty,0);
const allDone=doneUnits===totalUnits;
const rot=((rng(n.num*13)()-.5)*2.4).toFixed(2);
return '<div class="postit'+(allDone?" done":"")+'" data-note="'+n.id+'" style="--rot:'+rot+"deg;left:"+(n._x==null?14:n._x)+"px;top:"+(n._y==null?14:n._y)+"px;width:"+(n._w||300)+"px;z-index:"+(n.z||1)+'">'+
'<div class="phead"><span class="num">#'+n.num+'</span><span class="mode'+(n.ta?" ta":"")+'">'+esc(n.mode)+'</span><span class="time">'+esc(n.time)+"</span></div>"+
'<div class="cust">'+ic("user")+"<span>"+esc(n.cust)+"</span></div>"+
'<div class="prog">'+(doneUnits>0?doneUnits+"/"+totalUnits+" FINISHED":"")+"</div>"+
n.lines.map((l,i)=>'<div class="cline'+(l.done?" done":"")+'" data-line="'+i+'"><span class="q">'+l.qty+'×</span><span class="n">'+esc(l.name)+'<span class="strike"></span></span><span class="tick">'+ic("check")+"</span></div>").join("")+
'<div class="pfoot">'+(allDone?'<span class="drag">'+ic("grip")+'DRAG NOTE</span><span class="sp"></span><button class="btn green sm" data-spike="'+n.id+'">TO SPIKE</button>':'<span class="sp"></span><button class="btn primary sm" data-finish="'+n.id+'">FINISH ALL</button>')+"</div></div>";}
let noteDrag=null,zTop=10;
function sweepLiftedNotes(){document.querySelectorAll("body > .postit").forEach(el=>el.remove());}
function renderBoards(){
if(noteDrag)return;
sweepLiftedNotes();
[["di",false],["ta",true]].forEach(([kind,ta])=>{
const notes=DB.notes.filter(n=>n.ta===ta);
const canvas=$(kind==="di"?"#diCanvas":"#taCanvas");
canvas.innerHTML=notes.length?notes.map(noteHTML).join(""):'<div class="emptybox boardempty">'+(ta?"NO TAKEAWAY NOTES.":"NO OPEN NOTES. ENJOY THE CALM.")+"</div>";
$(kind==="di"?"#diNoteCount":"#taNoteCount").textContent=notes.length;});
layoutBoards(false);renderToday();kitBadge();}
function layoutBoards(animate){layoutBoard("di",animate);layoutBoard("ta",animate);}
function layoutBoard(kind,animate){
const areaEl=$(kind==="di"?"#diBoard":"#taBoard"),canvas=$(kind==="di"?"#diCanvas":"#taCanvas");
const W=areaEl.clientWidth;if(W<40)return;
const notes=DB.notes.filter(n=>kind==="ta"?n.ta:!n.ta);
const els=[...canvas.querySelectorAll(".postit")];
const pd=14,gap=14;
let colW=Math.min(320,(W-pd*2-gap)/2),cols=2;
if(colW<205){cols=1;colW=Math.min(320,W-pd*2);}
let col=0,rowY=pd,rowH=0,maxB=0;
els.forEach((el,i)=>{
const n=notes[i];if(!n)return;
el.style.width=colW+"px";n._w=colW;
const h=el.offsetHeight;
let x,y;
if(n.free){x=clamp(n.fx,0,Math.max(0,W-colW));y=Math.max(0,n.fy);n.fx=x;n.fy=y;}
else{x=pd+col*(colW+gap);y=rowY;rowH=Math.max(rowH,h);col++;if(col>=cols){col=0;rowY+=rowH+gap;rowH=0;}}
n._x=x;n._y=y;
if(!animate)el.style.transition="none";
el.style.left=x+"px";el.style.top=y+"px";
maxB=Math.max(maxB,y+h);});
const minH=MQ.matches?380:areaEl.clientHeight;
canvas.style.height=Math.max(minH,maxB+pd)+"px";
if(!animate)requestAnimationFrame(()=>els.forEach(el=>{el.style.transition="";}));}
const boardRO=new ResizeObserver(()=>{if(!noteDrag)layoutBoards(false);});
boardRO.observe($("#diBoard"));boardRO.observe($("#taBoard"));
function renderToday(){
$("#tdBoards").textContent=DB.notes.length;
$("#tdReady").textContent=DB.notes.filter(n=>n.lines.every(l=>l.done)).length;}
function updateNoteEl(n){
const el=document.querySelector('[data-note="'+n.id+'"]');if(!el){renderBoards();return;}
const doneUnits=n.lines.filter(l=>l.done).reduce((s,l)=>s+l.qty,0);
const totalUnits=n.lines.reduce((s,l)=>s+l.qty,0);
const allDone=doneUnits===totalUnits;
el.classList.toggle("done",allDone);
el.querySelector(".prog").textContent=doneUnits>0?doneUnits+"/"+totalUnits+" FINISHED":"";
el.querySelectorAll(".cline").forEach((cl,i)=>cl.classList.toggle("done",n.lines[i]&&n.lines[i].done));
el.querySelector(".pfoot").innerHTML=allDone?
'<span class="drag">'+ic("grip")+'DRAG NOTE</span><span class="sp"></span><button class="btn green sm" data-spike="'+n.id+'">TO SPIKE</button>':
'<span class="sp"></span><button class="btn primary sm" data-finish="'+n.id+'">FINISH ALL</button>';
renderToday();layoutBoards(false);}
function fileNote(n){
const idx=DB.notes.indexOf(n);if(idx<0)return;
DB.notes.splice(idx,1);
DB.filed++;
DB.archive.notes.unshift({num:n.num,mode:n.mode,cust:n.cust,time:n.time,items:n.lines.reduce((s,l)=>s+l.qty,0)});
if(n.ref.type==="table"){const f=findTable(n.ref.id);
if(f&&f.o.check)f.o.check.items.forEach(i=>{if(i.noteId===n.id)i.state="served";});}
else{const t=findTA(n.ref.id);if(t)t.items.forEach(i=>{if(i.noteId===n.id)i.state="served";});}
SFX.thump();spikeBounce();spikeDropHide();
const plus=document.createElement("span");plus.className="plus1";plus.textContent="+1";
$("#spikeWrap").appendChild(plus);plus.addEventListener("animationend",()=>plus.remove());
noteDrag=null;sweepLiftedNotes();renderBoards();renderRail();renderCheck();
toast("#"+n.num+" filed — "+n.cust+" is served","ok");}
function liftNote(el){
const r=el.getBoundingClientRect();
document.body.appendChild(el);
el.classList.add("dragging");
el.style.position="fixed";el.style.left=r.left+"px";el.style.top=r.top+"px";el.style.width=r.width+"px";
el.style.margin="0";el.style.transition="none";el.style.transform="rotate(0deg)";
return r;}
function flyToSpike(el,n){
const r=liftNote(el);
el.style.zIndex="620";
noteDrag={flying:true};
if(MQ.matches)spikeDropShow(true);
const t=spikeTarget();
const dx=t.cx-(r.left+r.width/2),dy=t.cy-(r.top+r.height/2);
requestAnimationFrame(()=>{requestAnimationFrame(()=>{
el.style.transition="transform .38s cubic-bezier(.5,0,.8,.4), opacity .38s";
el.style.transform="translate("+dx+"px,"+dy+"px) scale(.18) rotate(14deg)";el.style.opacity=".1";});});
setTimeout(()=>{el.remove();spikeDropHide();fileNote(n);},400);}
function boardHandler(e){
const fin=e.target.closest("[data-finish]");
if(fin){const n=DB.notes.find(x=>x.id===fin.dataset.finish);if(!n)return;
n.lines.forEach(l=>l.done=true);SFX.pop();updateNoteEl(n);return;}
const sp=e.target.closest("[data-spike]");
if(sp){const n=DB.notes.find(x=>x.id===sp.dataset.spike);if(!n)return;
const el=document.querySelector('[data-note="'+n.id+'"]');if(el)flyToSpike(el,n);return;}
const cl=e.target.closest(".cline");
if(cl){const noteEl=cl.closest("[data-note]");const n=DB.notes.find(x=>x.id===noteEl.dataset.note);if(!n)return;
const l=n.lines[+cl.dataset.line];if(!l)return;l.done=!l.done;
SFX.tick();
const all=n.lines.every(x=>x.done);
updateNoteEl(n);
if(all&&l.done)SFX.pop();
return;}}
$("#diBoard").addEventListener("click",boardHandler);
$("#taBoard").addEventListener("click",boardHandler);
/* taps stay taps: a plain tap raises the note to the front,
   only real movement lifts it into a drag */
function notePointerDown(e){
if(e.target.closest("button,.cline"))return;
const el=e.target.closest(".postit");if(!el||noteDrag)return;
const n=DB.notes.find(x=>x.id===el.dataset.note);if(!n)return;
const boardEl=el.closest(".board-area");
noteDrag={pending:true,el,n,boardEl,sx:e.clientX,sy:e.clientY,pid:e.pointerId,moved:false,
thresh:(e.pointerType==="touch"||e.pointerType==="pen")?10:4};}
$("#diBoard").addEventListener("pointerdown",notePointerDown);
$("#taBoard").addEventListener("pointerdown",notePointerDown);
document.addEventListener("pointermove",e=>{
if(!noteDrag||noteDrag.flying||e.pointerId!==noteDrag.pid)return;
const d=noteDrag,dx=e.clientX-d.sx,dy=e.clientY-d.sy;
if(d.pending){
if(Math.hypot(dx,dy)<d.thresh)return;
d.pending=false;d.moved=true;
d.r=liftNote(d.el);
d.fromX=d.n._x||14;d.fromY=d.n._y||14;d.over=false;
d.el.style.zIndex="620";
try{d.el.setPointerCapture(d.pid);}catch(err){}
if(MQ.matches&&d.n.lines.every(l=>l.done))spikeDropShow();
SFX.whoosh();}
const mob=MQ.matches;
const sr=mob?$("#spikeDrop").getBoundingClientRect():$("#spikeWrap").getBoundingClientRect();
d.over=sr.width>0&&e.clientX>sr.left&&e.clientX<sr.right&&e.clientY>sr.top&&e.clientY<sr.bottom;
if(mob)$("#spikeDrop").classList.toggle("hot",d.over);
else $("#spikeWrap").classList.toggle("hot",d.over);
let tx=dx,ty=dy,sc=1.03,rot=0,op=1;
if(d.n.lines.every(l=>l.done)){
const t=spikeTarget();
const cx=d.r.left+d.r.width/2+dx,cy=d.r.top+d.r.height/2+dy;
const dist=Math.hypot(t.cx-cx,t.cy-cy),R=220;
if(dist<R){const p=1-dist/R,e2=p*p;
tx=dx+(t.cx-cx)*e2*.62;ty=dy+(t.cy-cy)*e2*.62;
sc=1.03-.78*e2;rot=e2*14;op=1-.45*e2;}}
d.el.style.transform="translate("+tx+"px,"+ty+"px) scale("+sc+") rotate("+rot+"deg)";
d.el.style.opacity=String(d.over?Math.min(op,.75):op);});
document.addEventListener("pointerup",e=>{
if(!noteDrag||noteDrag.flying||e.pointerId!==noteDrag.pid)return;
const d=noteDrag;
if(d.pending){
/* tap-to-front: select the tapped (possibly behind) note and raise it */
d.n.z=++zTop;
d.el.style.zIndex=String(d.n.z);
d.el.classList.remove("tap");void d.el.offsetWidth;d.el.classList.add("tap");
d.el.addEventListener("animationend",()=>d.el.classList.remove("tap"),{once:true});
SFX.tick();
noteDrag=null;return;}
$("#spikeWrap").classList.remove("hot");
const allDone=d.n.lines.every(l=>l.done);
if(d.over&&allDone){
const t=spikeTarget();
const dx=t.cx-(d.r.left+d.r.width/2),dy=t.cy-(d.r.top+d.r.height/2);
d.flying=true;
d.el.style.transition="transform .32s cubic-bezier(.6,0,.9,.4), opacity .32s";
d.el.style.transform="translate("+dx+"px,"+dy+"px) scale(.14) rotate(20deg)";d.el.style.opacity=".08";
setTimeout(()=>{d.el.remove();spikeDropHide();fileNote(d.n);},330);
return;}
spikeDropHide();
if(d.over&&!allDone){toast("Finish every line before filing","warn");SFX.err();}
const br=d.boardEl.getBoundingClientRect();
const dropLeft=d.r.left+(e.clientX-d.sx),dropTop=d.r.top+(e.clientY-d.sy);
const cx=dropLeft+d.r.width/2,cy=dropTop+d.r.height/2;
const inside=cx>br.left&&cx<br.right&&cy>br.top&&cy<br.bottom;
let tx=d.fromX,ty=d.fromY;
if(d.moved&&inside){
tx=clamp(dropLeft-br.left+d.boardEl.scrollLeft,0,Math.max(0,d.boardEl.clientWidth-d.r.width));
ty=Math.max(0,dropTop-br.top+d.boardEl.scrollTop);
d.n.free=true;d.n.fx=tx;d.n.fy=ty;d.n.z=++zTop;}
const targetX=br.left+tx-d.boardEl.scrollLeft,targetY=br.top+ty-d.boardEl.scrollTop;
d.el.style.transition="transform .28s cubic-bezier(.2,.7,.3,1), opacity .28s";
d.el.style.transform="translate("+(targetX-d.r.left)+"px,"+(targetY-d.r.top)+"px) scale(1)";
d.el.style.opacity="1";
setTimeout(()=>{d.el.remove();noteDrag=null;renderBoards();},290);});
document.addEventListener("pointercancel",e=>{
if(noteDrag&&!noteDrag.flying&&e.pointerId===noteDrag.pid){
if(noteDrag.pending){noteDrag=null;return;}
noteDrag.el.remove();noteDrag=null;$("#spikeWrap").classList.remove("hot");spikeDropHide();renderBoards();}});
$("#view-kitchen").addEventListener("click",e=>{
const t=e.target.closest("[data-tidy]");if(!t)return;
const ta=t.dataset.tidy==="ta";
DB.notes.filter(n=>n.ta===ta).forEach((n,i)=>{delete n.free;n.z=i+1;});
SFX.tick();layoutBoards(true);});
/* ── archive ── */
function openReceipt(p){
SFX.whoosh();
const m2=openModal('<header><span class="mtitle">RECEIPT — '+esc(p.name.toUpperCase())+'</span><span class="sp"></span><button class="x" data-m="x">×</button></header><div class="m-body" style="display:flex;flex-direction:column;align-items:center;gap:16px"><div class="r-print printed" id="rPrint2">'+receiptHTML(p)+'</div><button class="btn primary" id="reprint2">'+ic("print")+'REPLAY PRINT</button></div>');
m2.querySelector('[data-m="x"]').addEventListener("click",closeModal);
m2.querySelector("#reprint2").addEventListener("click",()=>{SFX.whoosh();
const rp=m2.querySelector("#rPrint2");rp.classList.remove("printed");void rp.offsetWidth;requestAnimationFrame(()=>rp.classList.add("printed"));});}
function openArchive(){
SFX.tick();
const paid=DB.archive.paid,notes=DB.archive.notes;
const m=openModal('<header><span class="mtitle">ORDER ARCHIVE</span><span class="sp"></span><button class="x" data-m="x">×</button></header><div class="m-body">'+
'<div class="archsec">PAID CHECKS</div>'+
(paid.length?paid.map((p,i)=>'<div class="archrow"><div><div class="an">'+esc(p.name)+'</div><div class="as">'+esc(p.ref)+" · "+esc(p.time)+'</div></div><span class="sp"></span><span class="at">'+money(p.total)+'</span><button class="btn sm" data-rc="'+i+'">'+ic("print")+"RECEIPT</button></div>").join(""):'<div class="emptybox">NO PAID CHECKS YET.</div>')+
'<div class="archsec">FILED NOTES</div>'+
(notes.length?notes.map(n=>'<div class="archrow"><div><div class="an">#'+n.num+" · "+esc(n.cust)+'</div><div class="as">'+esc(n.mode)+" · "+n.items+" ITEMS</div></div>"+'<span class="sp"></span><span class="as">'+esc(n.time)+"</span></div>").join(""):'<div class="emptybox">NOTHING FILED YET.</div>')+
"</div>");
m.querySelector('[data-m="x"]').addEventListener("click",closeModal);
m.querySelectorAll("[data-rc]").forEach(b=>b.addEventListener("click",()=>openReceipt(paid[+b.dataset.rc])));}
function openPrevOrders(ord){
SFX.tick();
const hist=ord.obj.history||[];
const m=openModal('<header><span class="mtitle">PREVIOUS ORDERS — '+esc((ord.obj.customer||"").toUpperCase())+'</span><span class="sp"></span><button class="x" data-m="x">×</button></header><div class="m-body">'+
(hist.length?hist.map((p,i)=>'<div class="archrow"><div><div class="an">'+esc(p.ref)+'</div><div class="as">PAID '+esc(p.time)+" · "+p.items.length+' LINES</div></div><span class="sp"></span><span class="at">'+money(p.total)+'</span><button class="btn sm" data-prc="'+i+'">'+ic("print")+"RECEIPT</button></div>").join(""):'<div class="emptybox">NO PREVIOUS ORDERS.</div>')+
'<div class="checkhint" style="margin-top:12px">PAID ROUNDS ARE FROZEN — NEW ITEMS START A FRESH CHECK.</div></div>');
m.querySelector('[data-m="x"]').addEventListener("click",closeModal);
m.querySelectorAll("[data-prc]").forEach(b=>b.addEventListener("click",()=>openReceipt(hist[+b.dataset.prc])));}
$("#archiveBtn").addEventListener("click",openArchive);
$("#cashArchiveBtn").addEventListener("click",openArchive);
/* ═════════ menu library ═════════ */
function renderLibChips(){
$("#libChips").innerHTML=["ALL",...CATS].map(c=>
'<button class="chip'+(!UI.lib.sold&&UI.lib.cat===c?" on":"")+'" data-lc="'+c+'">'+c+"</button>").join("")+
'<button class="chip'+(UI.lib.sold?" on red":"")+'" data-lc="__sold">SOLD OUT</button>';}
$("#libChips").addEventListener("click",e=>{const b=e.target.closest("[data-lc]");if(!b)return;
if(b.dataset.lc==="__sold"){UI.lib.sold=!UI.lib.sold;}
else{UI.lib.sold=false;UI.lib.cat=b.dataset.lc;}
SFX.tick();renderLib();});
$("#libSearch").addEventListener("input",e=>{UI.lib.q=e.target.value;renderLib();});
$("#libSort").addEventListener("change",e=>{UI.lib.sort=e.target.value;SFX.tick();renderLib();});
function renderLib(flashCode){
renderLibChips();
$("#libCount").textContent=DB.menu.length+" ITEMS";
const q=UI.lib.q.trim().toUpperCase();
const items=DB.menu.filter(m=>{
if(UI.lib.sold&&!m.sold)return false;
if(!UI.lib.sold&&UI.lib.cat!=="ALL"&&m.cat!==UI.lib.cat)return false;
if(q&&!m.name.toUpperCase().includes(q)&&!m.code.includes(q))return false;
return true;});
const s=UI.lib.sort;
items.sort((a,b)=>s==="name"?a.name.localeCompare(b.name):s==="priceAsc"?a.price-b.price:s==="priceDesc"?b.price-a.price:a.code.localeCompare(b.code));
$("#libRows").innerHTML=items.length?items.map(m=>
'<div class="librow'+(m.sold?" sold":"")+(flashCode===m.code?" flash":"")+'"><span class="code">'+m.code+'</span><span class="nm">'+esc(m.name)+'</span><span class="cat">'+m.cat+'</span><span><span class="pill '+(m.sold?"sold":m.route==="READY"?"ready":"fire")+'">'+(m.sold?"SOLD OUT":m.route)+'</span></span><span class="pr">'+money(m.price)+'</span><button class="dots" data-dots="'+m.code+'" aria-label="Item options">'+ic("dots")+"</button></div>").join("")
:'<div class="emptybox" style="margin-top:12px">NOTHING MATCHES.</div>';}
$("#libRows").addEventListener("click",e=>{
const b=e.target.closest("[data-dots]");if(!b)return;
const m=DB.menu.find(x=>x.code===b.dataset.dots);if(!m)return;
const r=b.getBoundingClientRect();SFX.tick();
openCtx(r.left-190,r.bottom+6,m.code+" · "+m.name.toUpperCase(),[
{icon:"edit",label:"EDIT ITEM",fn:()=>openItemModal(m)},
{icon:"check",label:m.sold?"SET AVAILABLE":"SET SOLD OUT",fn:()=>{
m.sold=!m.sold;SFX.lock();renderLib();renderMenuGrid();
toast(m.name+(m.sold?" marked sold out":" back on the menu"),m.sold?"warn":"ok");}},
{sep:true},
{icon:"trash",label:"DELETE",danger:true,fn:()=>{
confirmBox("DELETE "+m.name.toUpperCase()+"?","Open checks keep their lines. The item leaves the menu.","DELETE ITEM",()=>{
const idx=DB.menu.indexOf(m),snap=clone(m);
DB.menu.splice(idx,1);SFX.thump();renderLib();renderMenuGrid();
toast(m.name+" deleted","info",{label:"UNDO",fn:()=>{DB.menu.splice(Math.min(idx,DB.menu.length),0,snap);SFX.pop();renderLib();renderMenuGrid();}});},true);}}]);});
function openItemModal(item){
const isNew=!item;
const d=item?clone(item):{name:"",price:0,cat:"MAINS",route:"KITCHEN"};
const m=openModal('<header><span class="mtitle">'+(isNew?"NEW MENU ITEM":"EDIT ITEM — "+item.code)+'</span><span class="sp"></span><button class="x" data-m="x">×</button></header><div class="m-body">'+
'<div class="lab">ITEM NAME</div><input class="input" id="itName" placeholder="e.g. Grilled Salmon" value="'+esc(d.name)+'">'+
'<div class="row" style="margin-top:14px"><div><div class="lab">PRICE (Rp)</div><input class="input" id="itPrice" inputmode="numeric" placeholder="0" value="'+(d.price||"")+'"></div>'+
'<div><div class="lab">SEND TO</div><div class="chips" id="itRoute"><button class="chip'+(d.route==="KITCHEN"?" on":"")+'" data-r="KITCHEN">KITCHEN</button><button class="chip'+(d.route==="READY"?" on":"")+'" data-r="READY">READY</button></div></div></div>'+
'<div class="lab">CATEGORY</div><div class="chips" id="itCat">'+CATS.map(c=>'<button class="chip'+(d.cat===c?" on":"")+'" data-c="'+c+'">'+c+"</button>").join("")+"</div>"+
'<div class="checkhint" style="text-align:left;margin-top:12px">KITCHEN = COOK FIRST · READY = SERVE INSTANTLY</div>'+
'<div style="height:14px"></div><button class="btn primary block" id="itSave">'+(isNew?"ADD ITEM":"SAVE CHANGES")+"</button></div>");
m.querySelector('[data-m="x"]').addEventListener("click",closeModal);
const ni=m.querySelector("#itName"),pi=m.querySelector("#itPrice"),save=m.querySelector("#itSave");
function sync(){save.disabled=!ni.value.trim()||!(parseInt(pi.value.replace(/\D/g,""))>0);}
ni.addEventListener("input",sync);
pi.addEventListener("input",()=>{const v=parseInt(pi.value.replace(/\D/g,""))||0;pi.value=v?String(v):"";sync();});
m.querySelector("#itRoute").addEventListener("click",e=>{const b=e.target.closest("[data-r]");if(!b)return;
d.route=b.dataset.r;SFX.tick();m.querySelectorAll("#itRoute .chip").forEach(c=>c.classList.toggle("on",c.dataset.r===d.route));});
m.querySelector("#itCat").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;
d.cat=b.dataset.c;SFX.tick();m.querySelectorAll("#itCat .chip").forEach(c=>c.classList.toggle("on",c.dataset.c===d.cat));});
save.addEventListener("click",()=>{
const name=ni.value.trim(),price=parseInt(pi.value.replace(/\D/g,""));
if(!name||!price)return;
if(isNew){const code=nextCode(d.cat);
DB.menu.push({code,name,cat:d.cat,price,route:d.route,sold:false});
SFX.ding();closeModal();renderLib(code);renderMenuGrid();
toast(name+" added as "+code,"ok");}
else{item.name=name;item.price=price;item.cat=d.cat;item.route=d.route;
SFX.ding();closeModal();renderLib(item.code);renderMenuGrid();
toast(item.code+" updated","ok");}});
sync();setTimeout(()=>ni.focus(),60);}
$("#addMenuBtn").addEventListener("click",()=>{SFX.tick();openItemModal(null);});
/* ═════════ keyboard ═════════ */
document.addEventListener("keydown",e=>{
const typing=["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName);
if(e.key==="Escape"){
if(!mnavRoot.classList.contains("hidden")){closeMnav();return;}
if(noteDrag&&!noteDrag.flying){if(!noteDrag.pending)noteDrag.el.remove();noteDrag=null;$("#spikeWrap").classList.remove("hot");spikeDropHide();renderBoards();return;}
if(ctxClose){closeCtx();return;}
if(modalClose){closeModal();return;}
if(typing){e.target.blur();return;}
const A=UI.area;
if(A.mode==="place"){setMode("normal");return;}
if(A.erase){A.erase=false;syncModeUI();return;}
if(A.floor){A.floor=false;syncModeUI();return;}
if(A.multiMode||A.selIds.length){deselectAll();return;}
if(!$("#matchNav").classList.contains("hidden")){hideMatchNav();return;}
return;}
if(typing)return;
if(modalClose||ctxClose)return;
const mod=e.ctrlKey||e.metaKey;
const k=e.key.toLowerCase();
if(mod&&k==="z"&&UI.tab==="area"){e.preventDefault();e.shiftKey?redo():undo();return;}
if(mod&&k==="y"&&UI.tab==="area"){e.preventDefault();redo();return;}
if(mod&&k==="a"&&UI.tab==="area"){e.preventDefault();selectAllObjects();return;}
if(mod&&k==="c"&&UI.tab==="area"){e.preventDefault();copySelection(false);return;}
if(mod&&k==="v"&&UI.tab==="area"){e.preventDefault();pasteClipboard();return;}
if(mod&&k==="x"&&UI.tab==="area"){e.preventDefault();cutSelection();return;}
if(mod)return;
if((e.key==="ArrowLeft"||e.key==="ArrowRight")&&UI.tab==="area"&&!$("#matchNav").classList.contains("hidden")){
gotoMatch(matchIdx+(e.key==="ArrowRight"?1:-1));return;}
if(e.key>="1"&&e.key<="4"){setTab(["area","cashier","kitchen","menu"][+e.key-1]);return;}
if(k==="r"&&UI.tab==="area"){rotateSelection();return;}
if((e.key==="Delete"||e.key==="Backspace")&&UI.tab==="area"){e.preventDefault();deleteSelection(false);return;}
if(e.key==="?"){openShortcuts();return;}
if(k==="n"&&UI.tab==="cashier"){$("#newTaBtn").click();return;}
if(k==="f"&&UI.tab==="area"){fitView();SFX.tick();return;}});
/* ═════════ init ═════════ */
seed();
tickClock();kitBadge();
$("#fitBtn").innerHTML=ic("frame");
$("#labelsBtn").innerHTML=ic("labels");
$("#wallsBtn").innerHTML=ic("wall");
$("#undoBtn").innerHTML=ic("undo");
$("#redoBtn").innerHTML=ic("redo");
$("#selLock").innerHTML=ic("lock");
$("#selCopy").innerHTML=ic("copy");
$("#selDel").innerHTML=ic("trash");
$("#selClear").innerHTML=ic("x");
syncHistoryBtns();
syncDimBtns();
placeTools();
renderAreaTabs();renderSide();floorSizeText();syncModeUI();
renderRail();renderMenuGrid();renderCheck();
renderBoards();drawSpike(1);
renderLib();
syncMnav();
["#ordSearch","#menuSearch","#libSearch"].forEach(s=>{const el=$(s);if(el)el.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();el.blur();}});});
const onMQ=()=>{closeMnav();spikeDropHide();placeTools();syncCashierMobile();hideHint();syncModeUI();
if(UI.tab==="area")requestAnimationFrame(()=>{fitView();});
if(UI.tab==="kitchen")requestAnimationFrame(()=>{layoutBoards(false);});};
if(MQ.addEventListener)MQ.addEventListener("change",onMQ);else if(MQ.addListener)MQ.addListener(onMQ);
if(COARSE.addEventListener)COARSE.addEventListener("change",()=>{renderSide();syncModeUI();});
requestAnimationFrame(()=>{fitView();requestAnimationFrame(frame);});
window.addEventListener("load",()=>{setTimeout(()=>{const s=$("#splash");if(s){s.classList.add("hide");setTimeout(()=>s.remove(),750);}},2300);});
$("#splash").addEventListener("click",()=>{const s=$("#splash");s.classList.add("hide");setTimeout(()=>s.remove(),750);});
setTimeout(()=>{const s=$("#splash");if(s&&!s.classList.contains("hide")){s.classList.add("hide");setTimeout(()=>s.remove(),750);}},5200);
})();