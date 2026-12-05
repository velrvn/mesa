/* mesa. — landing page app */
(function(){
"use strict";
/* ═════ config ═════ */
const DEMO_URL="demo/"; /* folder URL — GitHub Pages serves demo/index.html, no .html in the address bar */
document.querySelectorAll("[data-demo]").forEach(a=>{a.href=DEMO_URL;a.target="_blank";a.rel="noopener";a.title="opens the interactive demo in a new tab";});

const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const seg=(t,a,b)=>b<=a?(t>=b?1:0):clamp((t-a)/(b-a),0,1);
const smooth=t=>t*t*t*(t*(t*6-15)+10);
const ease={out:t=>1-Math.pow(1-t,3),back:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);}};
const RM=matchMedia("(prefers-reduced-motion: reduce)");
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hex(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
function mix(h1,h2,t){const a=hex(h1),b=hex(h2);return"rgb("+Math.round(lerp(a[0],b[0],t))+","+Math.round(lerp(a[1],b[1],t))+","+Math.round(lerp(a[2],b[2],t))+")";}
const money=n=>"Rp "+Math.round(n).toLocaleString("id-ID");
function rotPt(px,py,cx,cy,a){if(!a)return{x:px,y:py};const cs=Math.cos(a),sn=Math.sin(a),dx=px-cx,dy=py-cy;return{x:cx+dx*cs-dy*sn,y:cy+dx*sn+dy*cs};}

/* ═════ film engine ═════ */
const W=1200,H=900,SAFE={x:56,y:44,r:1144,b:846};
const cv=$("#filmCv"),stage=$("#filmStage"),bar=$("#fbar");
let G=cv.getContext("2d"),DPR=1,SCALE=1,visible=true,dirty=true;
/* MOB = narrow stage → zoomed "follow the flow" camera instead of the full desktop screen */
let MOB=false,VW=1200,VH=900;
const FONT='Consolas,"Cascadia Mono","IBM Plex Mono",Menlo,monospace';
const C={surface:"#fbfaf6",paper:"#fffef9",ink:"#201f1b",muted:"#716d63",faint:"#a39e91",
line:"#e4e1d7",line2:"#cfcbc0",blue:"#2f54eb",blueDeep:"#1d39c4",blueTint:"#edf1fe",
green:"#189a6c",greenTint:"#e4f5ee",amber:"#f0a020",amberTint:"#fdf3df",orange:"#f76b15",
red:"#e5484d",redTint:"#fdecec",postit:"#fff8c5",postitLine:"#e6d78a",done:"#dcf2e6",doneLine:"#9fd4b8",bg:"#f2f0ea"};
const K=C.ink,B=C.blueDeep;
function resizeFilm(){
const r=stage.getBoundingClientRect();if(r.width<10)return;
DPR=Math.max(1,Math.min(2,devicePixelRatio||1));
MOB=r.width<640;
VW=MOB?800:1200;VH=MOB?600:900;
cv.width=Math.round(r.width*DPR);cv.height=Math.round(r.width*(VH/VW)*DPR);
SCALE=cv.width/VW;dirty=true;}
if("ResizeObserver" in window)new ResizeObserver(resizeFilm).observe(stage);
else addEventListener("resize",resizeFilm);

function txt(s,x,y,size,align,bold,a,col,sp){
if(a<=0)return;align=align||"left";bold=bold!==false;a=a==null?1:a;col=col||C.ink;sp=sp||0;
const pa=G.globalAlpha;G.globalAlpha=pa*a;G.fillStyle=col;G.font=(bold?"700 ":"400 ")+size+"px "+FONT;G.textAlign=align;G.textBaseline="middle";
if(sp){let w=0;for(const ch of s)w+=G.measureText(ch).width+sp;w-=sp;let xx=align==="center"?x-w/2:align==="right"?x-w:x;G.textAlign="left";for(const ch of s){G.fillText(ch,xx,y);xx+=G.measureText(ch).width+sp;}}
else G.fillText(s,x,y);G.globalAlpha=pa;}
function fitText(s,maxw,size,bold){G.font=(bold?"700 ":"400 ")+size+"px "+FONT;
if(G.measureText(s).width<=maxw)return s;let o=s;
while(o.length>2&&G.measureText(o+"…").width>maxw)o=o.slice(0,-1);return o+"…";}
function segW(segs,size){G.font="700 "+size+"px "+FONT;let w=0;segs.forEach(s=>w+=G.measureText(s[0]).width);return w;}
function drawSegs(segs,x,y,size,a){G.font="700 "+size+"px "+FONT;let xx=x;segs.forEach(s=>{txt(s[0],xx,y,size,"left",true,a,s[1]||K);G.font="700 "+size+"px "+FONT;xx+=G.measureText(s[0]).width;});}
function stamp(label){
G.fillStyle=C.blue;G.fillRect(SAFE.x,SAFE.y,66,27);
txt("mesa.",SAFE.x+33,SAFE.y+14.5,15,"center",true,1,"#fff");
txt("— "+label,SAFE.x+78,SAFE.y+14.5,11,"left",true,.85,C.muted,2.6);}
function caps(beats,t){
if(MOB)return; /* mobile: focus on the flow, no narration boxes */
const cssScale=(cv.width/DPR)/VW;
beats.forEach(b=>{
const a=Math.min(seg(t,b.a,b.a+.3),1-seg(t,b.b-.3,b.b));if(a<=0)return;
let size=clamp(12.5/cssScale,32,54);
const maxW=SAFE.r-SAFE.x;let widest=0;b.lines.forEach(ln=>widest=Math.max(widest,segW(ln,size)));
if(widest>maxW)size=Math.max(22,size*maxW/widest);
const lh=size*1.32,y0=SAFE.b-14-lh*(b.lines.length-1);
b.lines.forEach((ln,i)=>{const lw=segW(ln,size),x=SAFE.x,y=y0+i*lh;
G.globalAlpha=a*.95;G.fillStyle="#fff";rr(x-14,y-size/2-10,lw+28,size+20,9);G.fill();
G.strokeStyle=C.line;G.lineWidth=1;G.globalAlpha=a*.65;G.stroke();G.globalAlpha=1;
drawSegs(ln,x,y,size,a);});});}
function titleCard(s,t){
const aOut=1-smooth(seg(t,.55,1.25)),aIn=smooth(seg(t,s.dur-.85,s.dur-.3));
const alpha=Math.max(aOut,aIn);if(alpha<=0)return;
const drift=aOut>=aIn?-14*(1-aOut):14*(1-aIn);
G.save();G.globalAlpha=alpha;G.translate(0,drift);
const fs=84,name=s.name+".";G.font="700 "+fs+"px "+FONT;
const tw=G.measureText(name).width,bw=tw+fs*.5,bh=fs*1.18,bx=SAFE.x,by=SAFE.b-34-bh;
G.fillStyle=C.blue;G.fillRect(bx,by,bw,bh);
txt(name,bx+fs*.25,by+bh/2+fs*.03,fs,"left",true,1,"#fff");
G.restore();G.globalAlpha=1;}
function veil(s,t){return Math.max(1-smooth(seg(t,.35,1.15)),smooth(seg(t,s.dur-.95,s.dur-.25)));}

function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);G.beginPath();G.moveTo(x+r,y);G.arcTo(x+w,y,x+w,y+h,r);G.arcTo(x+w,y+h,x,y+h,r);G.arcTo(x,y+h,x,y,r);G.arcTo(x,y,x+w,y,r);G.closePath();}
function shadow(a){G.shadowColor="rgba(32,31,27,"+(a||.14)+")";G.shadowBlur=22;G.shadowOffsetY=9;}
function unshadow(){G.shadowColor="transparent";G.shadowBlur=0;G.shadowOffsetY=0;}
function paperBG(){G.fillStyle="#fff";G.fillRect(0,0,W,H);}
function padlock(x,y,s,col){G.save();G.strokeStyle=col;G.lineWidth=1.3;G.strokeRect(x-s*.36,y-s*.06,s*.72,s*.56);G.beginPath();G.arc(x,y-s*.06,s*.26,Math.PI,0);G.stroke();G.restore();}
function icon(n,x,y,s,col){G.save();G.translate(x,y);G.scale(s/16,s/16);G.strokeStyle=col;G.fillStyle=col;G.lineWidth=1.5;G.lineCap="round";G.lineJoin="round";G.beginPath();
switch(n){
case"check":G.moveTo(3,8.5);G.lineTo(6.5,12);G.lineTo(13,4.5);break;
case"user":G.arc(8,5,2.8,0,7);G.moveTo(2.5,14);G.bezierCurveTo(3.1,11,5.3,9.5,8,9.5);G.bezierCurveTo(10.7,9.5,12.9,11,13.5,14);break;
case"grip":G.stroke();G.beginPath();[[-3,-4],[3,-4],[-3,0],[3,0],[-3,4],[3,4]].forEach(p=>{G.moveTo(9+p[0],8+p[1]);G.arc(8+p[0],8+p[1],1.1,0,7);});G.fill();G.restore();return;
}
G.stroke();G.restore();}

function track(keys,t){if(t<=keys[0].t)return keys[0];
for(let i=0;i<keys.length-1;i++){if(t<keys[i+1].t){const u=smooth(seg(t,keys[i].t,keys[i+1].t));
return{x:lerp(keys[i].x,keys[i+1].x,u),y:lerp(keys[i].y,keys[i+1].y,u),z:lerp(keys[i].z||1,keys[i+1].z||1,u)};}}
return keys[keys.length-1];}
let CAM={x:600,y:450,z:1};
function camOpen(f){
/* on mobile, override the scene camera with a tight "follow the flow" track */
const m=MOB?track(MOB_CAM[ST.i],ST.t):f;
CAM=m;G.save();G.translate(VW/2,VH/2);G.scale(m.z||1,m.z||1);G.translate(-m.x,-m.y);}
function camClose(){G.restore();}
function dim(a){if(a<=0)return;G.globalAlpha=a;G.fillStyle="rgba(32,31,27,.45)";
G.fillRect(CAM.x-VW/(2*CAM.z)-80,CAM.y-VH/(2*CAM.z)-80,VW/CAM.z+160,VH/CAM.z+160);G.globalAlpha=1;}

function panel(x,y,w,h,title,a,right){a=a==null?1:a;if(a<=0)return;
G.globalAlpha=a;G.fillStyle=C.surface;rr(x,y,w,h,14);G.fill();G.strokeStyle=C.line;G.lineWidth=1;G.stroke();G.globalAlpha=1;
if(title){txt(title,x+17,y+23,10,"left",true,a,C.muted,1.8);
G.strokeStyle=C.line;G.globalAlpha=a;G.beginPath();G.moveTo(x,y+44);G.lineTo(x+w,y+44);G.stroke();G.globalAlpha=1;}
if(right)right(a);}
function btn(x,y,w,h,s,kind,a,fs){a=a==null?1:a;if(a<=0)return;kind=kind||"ghost";fs=fs||11;
const pa=G.globalAlpha;G.globalAlpha=pa*a;
const fill=kind==="primary"?C.blue:kind==="green"?C.green:kind==="ta"?C.orange:kind==="ink"?C.ink:"#fff";
rr(x,y,w,h,10);G.fillStyle=fill;G.fill();
G.strokeStyle=kind==="ghost"?C.line2:kind==="danger"?C.red:fill;G.lineWidth=1;G.stroke();
txt(fitText(s,w-16,fs,true),x+w/2,y+h/2+1,fs,"center",true,1,kind==="ghost"?C.muted:kind==="danger"?C.red:"#fff",.8);G.globalAlpha=pa;}
function tagW(s,fs){fs=fs||9;G.font="700 "+fs+"px "+FONT;return G.measureText(s).width+20;}
function tagRect(x,y,s,kind,a,fs){a=a==null?1:a;if(a<=0)return 0;fs=fs||9;const w=tagW(s,fs);
const bg=kind==="seated"?C.blue:kind==="ta"?C.orange:kind==="paid"||kind==="ready"?C.greenTint:kind==="fire"?C.amberTint:kind==="sold"?C.redTint:"#fff";
const fg=kind==="seated"||kind==="ta"?"#fff":kind==="paid"||kind==="ready"?C.green:kind==="fire"?"#b06a00":kind==="sold"?C.red:C.ink;
G.globalAlpha=a;rr(x,y,w,20,6);G.fillStyle=bg;G.fill();
G.strokeStyle=kind==="free"?C.line2:(kind==="paid"||kind==="ready")?C.green:bg;G.lineWidth=1;G.stroke();G.globalAlpha=1;
txt(s,x+w/2,y+10.5,fs,"center",true,a,fg,1.2);return w;}
function input(x,y,w,h,val,ph,caret,a,fs){a=a==null?1:a;if(a<=0)return;fs=fs||13;
G.globalAlpha=a;G.fillStyle=C.paper;rr(x,y,w,h,10);G.fill();
G.strokeStyle=caret?C.blue:C.line2;G.lineWidth=caret?1.6:1;G.stroke();
if(caret){G.globalAlpha=.12*a;G.strokeStyle=C.blue;G.lineWidth=5;rr(x-2,y-2,w+4,h+4,12);G.stroke();}
G.globalAlpha=1;
txt(fitText(val||ph,w-34,fs,true),x+14,y+h/2+1,fs,"left",true,val?a:.4*a,val?C.ink:C.faint);
if(caret){G.font="700 "+fs+"px "+FONT;const cw=Math.min(G.measureText(val||"").width,w-34);G.globalAlpha=a;G.fillStyle=C.blue;G.fillRect(x+16+cw,y+9,2,h-18);G.globalAlpha=1;}}
function stepper(x,y,w,h,val,hot,a){a=a==null?1:a;if(a<=0)return;
G.globalAlpha=a;G.fillStyle=C.paper;rr(x,y,w,h,10);G.fill();G.strokeStyle=C.line2;G.lineWidth=1;G.stroke();
G.beginPath();G.moveTo(x+36,y);G.lineTo(x+36,y+h);G.moveTo(x+w-36,y);G.lineTo(x+w-36,y+h);G.stroke();G.globalAlpha=1;
txt("−",x+18,y+h/2+1,16,"center",true,a,C.ink);txt(String(val),x+w/2,y+h/2+1,14,"center",true,a,C.ink);
txt("+",x+w-18,y+h/2+1,16,"center",true,a,hot?C.blue:C.ink);
if(hot){G.strokeStyle=C.blue;G.lineWidth=2;G.globalAlpha=.9*a;rr(x+w-34,y+2,32,h-4,8);G.stroke();G.globalAlpha=1;}}
function emptybox(x,y,w,h,s,a){a=a==null?1:a;if(a<=0)return;
G.setLineDash([4,4]);G.strokeStyle=C.line2;G.globalAlpha=a;G.lineWidth=1;rr(x,y,w,h,12);G.stroke();G.setLineDash([]);G.globalAlpha=1;
txt(fitText(s,w-20,11,false),x+w/2,y+h/2,11,"center",false,.6*a,C.faint);}
function label9(s,x,y,a){txt(s,x,y,9,"left",true,.6*(a==null?1:a),C.faint,1.6);}
function modalBox(x,y,w,h,title,a){if(a<=0)return;
G.globalAlpha=a;shadow(.2);G.fillStyle=C.surface;rr(x,y,w,h,16);G.fill();unshadow();G.strokeStyle=C.line;G.lineWidth=1;G.stroke();G.globalAlpha=1;
txt(fitText(title,w-70,13,true),x+22,y+28,13,"left",true,a,C.ink,.8);
txt("×",x+w-22,y+28,18,"right",false,.6*a,C.muted);
G.strokeStyle=C.line;G.globalAlpha=a;G.beginPath();G.moveTo(x,y+48);G.lineTo(x+w,y+48);G.stroke();G.globalAlpha=1;}

const TW=36,TH=18,ZH=30,GAP=.34;let V={s:1,px:0,py:0};
function view(w,d,cx,cy,s){V={s:s,px:cx-((w-d)*TW/2)*s,py:cy-((w+d)*TH/2)*s};}
function P(x,y,z){z=z||0;return{x:V.px+(x-y)*TW*V.s,y:V.py+((x+y)*TH-z*ZH)*V.s};}
function fpoly(x,y,w,d,z){return[P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)];}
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
function chairSlots(w,d){const out=[];const us=L=>{const a=[];if(L<1)a.push(L/2);else for(let u=.5;u<L-.24;u+=.5)a.push(u);return a;};
us(w).forEach(u=>{out.push({side:0,t:u/w});out.push({side:2,t:u/w});});
us(d).forEach(u=>{out.push({side:1,t:u/d});out.push({side:3,t:u/d});});return out;}
function slotLocal(w,d,s){if(s.side===0)return{x:s.t*w,y:-GAP};if(s.side===1)return{x:w+GAP,y:s.t*d};if(s.side===2)return{x:s.t*w,y:d+GAP};return{x:-GAP,y:s.t*d};}
function pickChairs(w,d,n){const slots=chairSlots(w,d);n=Math.min(n,slots.length);
const used=new Set(),out=[];
for(let i=0;i<n;i++){let idx=n===1?0:Math.round(i*(slots.length-1)/(n-1));while(used.has(idx))idx=(idx+1)%slots.length;used.add(idx);out.push(slots[idx]);}
return out;}
function chairAt(wx,wy,side,seed,ang){
const s=.16,h=.16;
const R=(px,py)=>ang?rotPt(px,py,wx,wy,ang):{x:px,y:py};
const c4=[[-s,-s],[s,-s],[s,s],[-s,s]].map(p=>R(wx+p[0],wy+p[1]));
const g=c4.map(p=>P(p.x,p.y,0)),t=c4.map(p=>P(p.x,p.y,h));
const faces=[0,1,2,3].map(i=>({i:i,y:(g[i].y+g[(i+1)%4].y)/2,q:[t[i],t[(i+1)%4],g[(i+1)%4],g[i]]}));
faces.sort((a,b)=>b.y-a.y);fillPoly(faces[0].q,C.paper);fillPoly(faces[1].q,C.paper);
const verts=[...new Set([faces[0].i,(faces[0].i+1)%4,faces[1].i,(faces[1].i+1)%4])];
ink(.7,1);verts.forEach(i=>inkLine(t[i],g[i],seed+6+i,.4));
fillPoly(t,C.paper);ink(.85,1);inkPoly(t,seed,.5);
let a,b;
if(side===0){a=[wx-s,wy-s];b=[wx+s,wy-s];}else if(side===1){a=[wx+s,wy-s];b=[wx+s,wy+s];}
else if(side===2){a=[wx-s,wy+s];b=[wx+s,wy+s];}else{a=[wx-s,wy-s];b=[wx-s,wy+s];}
const ra=R(a[0],a[1]),rb=R(b[0],b[1]),bh=h+.26;
const p1=P(ra.x,ra.y,h),p2=P(rb.x,rb.y,h),p3=P(rb.x,rb.y,bh),p4=P(ra.x,ra.y,bh);
fillPoly([p1,p2,p3,p4],C.paper);ink(.9,1.1);inkPoly([p1,p2,p3,p4],seed+8,.4);}
function headDot(wx,wy,a,bob){a=a==null?1:a;if(a<=0)return;const p=P(wx,wy,.62+(bob||0)),r=4.4*Math.sqrt(V.s);
G.globalAlpha=a;G.fillStyle=C.paper;G.beginPath();G.arc(p.x,p.y,r,0,7);G.fill();
ink(.95*a,1);G.beginPath();G.arc(p.x,p.y,r,0,7);G.stroke();
G.beginPath();G.arc(p.x,p.y+r*1.9,r*1.25,Math.PI*1.15,Math.PI*1.85);G.stroke();
G.fillStyle=C.ink;G.globalAlpha=.9*a;G.fillRect(p.x-r*.4,p.y-r*.1,1.2,1.2);G.fillRect(p.x+r*.25,p.y-r*.1,1.2,1.2);G.globalAlpha=1;}
function tagPill(cx,cy,label,st,locked){const fs=10*Math.max(.8,Math.sqrt(V.s));
G.font="700 "+fs+"px "+FONT;const lw=locked?fs+3:0,w=G.measureText(label).width+13+lw,h=fs+8,x=cx-w/2,y=cy-h/2;
const bg=st==="seated"?C.blue:st==="reserved"?C.amber:st==="paid"?C.green:"#fff";
const fg=st==="seated"||st==="paid"?"#fff":C.ink;
rr(x,y,w,h,5);G.fillStyle=bg;G.fill();G.strokeStyle=st==="free"?C.line2:bg;G.lineWidth=1;G.stroke();
if(locked)padlock(x+8,y+h/2,fs*.85,fg);
txt(label,x+lw+(w-lw)/2,y+h/2+.5,fs,"center",true,1,fg);}
function table(o){
const seed=(o.seed||7)*31,x=o.x,y=o.y,w=o.w,d=o.d,h=.42;
const ang=o.ang||0,cx=x+w/2,cy=y+d/2;
const R=(px,py)=>ang?rotPt(px,py,cx,cy,ang):{x:px,y:py};
const cor=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(p=>R(p[0],p[1]));
const top=cor.map(c=>P(c.x,c.y,h)),gnd=cor.map(c=>P(c.x,c.y,0));
const chairs=o.chairs||pickChairs(w,d,o.seats||2);
const tDepth=P(cx,cy,0).y;
const faceOf=lp=>{const dx=lp.x-w/2,dy=lp.y-d/2;return Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);};
const cd=chairs.map((s,i)=>{const lp=slotLocal(w,d,s),wp=R(x+lp.x,y+lp.y);
return{s:s,i:i,wp:wp,face:faceOf(lp),depth:P(wp.x,wp.y,0).y};});
const drawChair=c=>{chairAt(c.wp.x,c.wp.y,c.face,seed+50+c.i*31,ang);
if(o.party&&c.i<o.party)headDot(c.wp.x,c.wp.y,1,o.bob?Math.sin(o.bob+c.i*1.1)*.035:0);};
cd.filter(c=>c.depth<tDepth).sort((a,b)=>a.depth-b.depth).forEach(drawChair);
if(!o.noShadow)hatch(gnd.map(p=>({x:p.x+6*V.s,y:p.y+4*V.s})),6,.12,1,seed);
const sides=[0,1,2,3].map(i=>[top[i],top[(i+1)%4],gnd[(i+1)%4],gnd[i]]);
sides.forEach(q=>fillPoly(q,C.paper));
const front=sides.map((q,i)=>({i:i,y:(q[2].y+q[3].y)/2})).sort((a,b)=>b.y-a.y).slice(0,2);
front.forEach((f,k)=>hatch(sides[f.i],k?6:4.5,k?.28:.5,k?-1:1,seed+11+k));
fillPoly(top,C.paper);
if(o.state==="seated"){fillPoly(top,C.blue,.08);hatch(top,6,.26,-1,seed+40);}
if(o.state==="reserved"){fillPoly(top,C.amber,.14);
const pole=top[0],tip={x:pole.x,y:pole.y-16*V.s};ink(.9,1);inkLine(pole,tip,seed+90,.5);
fillPoly([tip,{x:tip.x+11*V.s,y:tip.y+3.5*V.s},{x:tip.x,y:tip.y+7*V.s}],C.amber,.95);}
ink(.95);if(o.state==="reserved")G.setLineDash([5,4]);
inkPoly(top,seed+13);G.setLineDash([]);
cd.filter(c=>c.depth>=tDepth).sort((a,b)=>a.depth-b.depth).forEach(drawChair);
if(!o.noTag){const c=centroid(top);
tagPill(c.x,c.y,(o.state==="seated"&&o.customer)?o.customer.toUpperCase():(o.tag||"T"),o.state,o.locked);}
if(o.sel&&!o.locked){G.setLineDash([5,4]);ink(.9,1.4);path(gnd);G.stroke();G.setLineDash([]);}
if(o.handles&&!o.locked){G.strokeStyle=C.blue;G.globalAlpha=.55;G.lineWidth=2;path(top);G.stroke();G.globalAlpha=1;
top.forEach(p=>{G.fillStyle=C.blue;G.strokeStyle="#fff";G.lineWidth=2;G.beginPath();G.rect(p.x-5.5,p.y-5.5,11,11);G.fill();G.stroke();});}
return top;}
function counter(x,y,w,d,label,seed){const h=.55,g=fpoly(x,y,w,d,0),top=fpoly(x,y,w,d,h);
const sd=[0,1,2,3].map(i=>[top[i],top[(i+1)%4],g[(i+1)%4],g[i]]);sd.forEach(q=>fillPoly(q,C.paper));
const front=sd.map((q,i)=>({i:i,y:(q[2].y+q[3].y)/2})).sort((a,b)=>b.y-a.y).slice(0,2);
front.forEach((f,k)=>hatch(sd[f.i],k?6:4.5,k?.28:.5,k?-1:1,seed+11+k));
fillPoly(top,C.paper);hatch(top,6,.15,1,seed+40);ink(.95);inkPoly(top,seed+13);
const c=centroid(top);txt(label,c.x,c.y,10*Math.max(.8,Math.sqrt(V.s)),"center",true,.85,C.ink);}
function plant(x,y,seed){const px=x+.15,py=y+.15,pg=fpoly(px,py,.7,.7,0),pt=fpoly(px,py,.7,.7,.26);
fillPoly([pt[1],pt[2],pg[2],pg[1]],C.paper);hatch([pt[1],pt[2],pg[2],pg[1]],4,.5,1,seed);
fillPoly([pt[2],pt[3],pg[3],pg[2]],C.paper);
fillPoly(pt,C.paper);hatch(pt,5,.22,1,seed+5);ink(.95);inkPoly(pt,seed+2,.8);
const r=rng(seed+9),c=P(x+.5,y+.5,.75),rad=.24*TW*V.s;ink(.8,1);
for(let b=0;b<3;b++){G.beginPath();for(let k=0;k<=11;k++){const ang=k/11*Math.PI*2,rr2=rad*(.7+r()*.5);
const xx=c.x+Math.cos(ang)*rr2+(r()-.5)*rad*.4,yy=c.y+Math.sin(ang)*rr2*.8+(r()-.5)*rad*.3;k?G.lineTo(xx,yy):G.moveTo(xx,yy);}
G.closePath();G.globalAlpha=.65;G.stroke();}G.globalAlpha=1;}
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
function gridFloor(w,d){for(let y=0;y<d;y++)for(let x=0;x<w;x++){ink((x%4===0||y%4===0)?.15:.08,1);path(fpoly(x,y,1,1,0));G.stroke();}G.globalAlpha=1;}
function gridEdges(w,d){for(let y=0;y<d;y++)for(let x=0;x<w;x++){ink(.85,1.3);
if(y===0)inkLine(P(x,y),P(x+1,y),x*31+y+1,.5);
if(x===w-1)inkLine(P(x+1,y),P(x+1,y+1),x*31+y+2,.5);
if(y===d-1)inkLine(P(x+1,y+1),P(x,y+1),x*31+y+3,.5);
if(x===0)inkLine(P(x,y+1),P(x,y),x*31+y+4,.5);}G.globalAlpha=1;}

function postit(x,y,w,h,rot,doneT,o){
o=o||{};const alpha=o.alpha==null?1:o.alpha;if(alpha<=0)return;
G.save();G.translate(x+w/2,y+h/2);G.rotate(rot);const k=o.scale==null?1:o.scale;G.scale(k,k);G.globalAlpha=alpha;
const fs=13,lh=34;
G.fillStyle="rgba(32,31,27,.13)";rr(-w/2+5,-h/2+9,w,h,3);G.fill();
G.fillStyle=mix(C.postit,C.done,doneT);rr(-w/2,-h/2,w,h,3);G.fill();
G.strokeStyle=mix(C.postitLine,C.doneLine,doneT);G.lineWidth=1;G.stroke();
G.fillStyle=doneT>.5?"rgba(24,154,108,.25)":"rgba(240,160,32,.32)";
G.save();G.rotate(-.035);rr(-37,-h/2-9,74,17,2);G.fill();G.restore();
txt(o.head||"#20",-w/2+14,-h/2+24,15,"left",true,1,C.ink);
if(o.mode){const ta=o.mode==="TAKEAWAY";G.font="700 9px "+FONT;const mw=G.measureText(o.mode).width+16;
G.fillStyle=ta?C.orange:C.blueTint;rr(-w/2+62,-h/2+14,mw,18,6);G.fill();G.strokeStyle=ta?C.orange:C.blue;G.lineWidth=1;G.stroke();
txt(o.mode,-w/2+62+mw/2,-h/2+23.5,9,"center",true,1,ta?"#fff":C.blueDeep);}
txt(o.time||"12:40",w/2-14,-h/2+24,11,"right",true,.75,C.muted);
if(o.cust){icon("user",-w/2+14,-h/2+40,12,C.muted);
txt(fitText(o.cust,w-110,12,true),-w/2+30,-h/2+46,12,"left",true,.9,C.ink);}
if(o.prog)txt(o.prog,-w/2+14,-h/2+62,9,"left",true,.85,C.green,1);
(o.lines||[]).forEach((l,i)=>{const ly=-h/2+86+i*lh;
if(!l.done&&o.hover===i){G.fillStyle="rgba(24,154,108,.14)";rr(-w/2+8,ly-15,w-16,30,8);G.fill();G.strokeStyle=C.green;G.lineWidth=1.2;G.stroke();}
const q=l.qty+"×";txt(q,-w/2+16,ly,fs,"left",true,l.done?.55:1,C.ink);
G.font="700 "+fs+"px "+FONT;const qw=G.measureText(q).width,nx=-w/2+16+qw+10;
const nameMax=(w/2-46)-nx;
txt(fitText(l.name,nameMax,fs,true),nx,ly,fs,"left",true,l.done?.55:1,C.ink);
const gox=w/2-24;G.strokeStyle=l.done?C.green:C.line2;G.lineWidth=1.5;G.beginPath();G.arc(gox,ly,10,0,7);
if(l.done){G.fillStyle=C.greenTint;G.fill();}G.stroke();
if(l.done){icon("check",gox-6,ly-6,12,C.green);
const p=l.strike==null?1:l.strike;G.font="700 "+fs+"px "+FONT;
const nw=Math.min(G.measureText(l.name).width,nameMax);
G.strokeStyle=C.green;G.globalAlpha=.9*alpha;G.lineWidth=2;G.beginPath();G.moveTo(nx-2,ly);G.lineTo(nx-2+(nw+4)*p,ly);G.stroke();G.globalAlpha=alpha;}});
const fy=h/2-26;
if(doneT>.99){icon("grip",-w/2+16,fy-7,13,C.green);txt("DRAG NOTE",-w/2+34,fy,9,"left",true,1,C.green,1.2);
if(o.fileBtn)btn(w/2-104,fy-15,90,30,"TO SPIKE","green",alpha,10);}
else if(o.finishBtn)btn(w/2-112,fy-15,98,30,"FINISH ALL","primary",alpha,10);
G.restore();G.globalAlpha=1;}
function spike(x,y,sy,papers,o){
o=o||{};G.save();G.translate(x,y);G.scale(1+(1-sy)*.5,sy);
if(o.glow){G.strokeStyle=C.green;G.setLineDash([7,5]);G.lineWidth=2;G.globalAlpha=.8;G.beginPath();G.ellipse(0,-70,105,115,0,0,7);G.stroke();G.setLineDash([]);G.globalAlpha=1;}
const bg=G.createRadialGradient(0,-8,4,0,-4,70);bg.addColorStop(0,"#e9e5db");bg.addColorStop(1,"#b9b4a6");
G.fillStyle=bg;G.beginPath();G.ellipse(0,-6,60,14,0,0,7);G.fill();G.strokeStyle=C.line2;G.lineWidth=1;G.stroke();
const rg=G.createLinearGradient(-3,0,3,0);rg.addColorStop(0,"#8d877a");rg.addColorStop(.45,"#f4f1e6");rg.addColorStop(1,"#b9b4a6");
G.fillStyle=rg;rr(-3,-128,6,120,3);G.fill();
G.beginPath();G.arc(0,-130,5,0,7);G.fillStyle="#f4f1e6";G.fill();G.strokeStyle="#8d877a";G.stroke();
for(let i=0;i<papers;i++){const r=rng(i*37+5)();G.save();G.translate(0,-22-i*8);G.rotate((r-.5)*.16);
if(o.newTop&&i===papers-1){const p=o.newP==null?1:o.newP;G.translate(0,-70*(1-ease.out(p)));G.globalAlpha=p;}
G.fillStyle=C.paper;rr(-47,-8,94,15,2);G.fill();G.strokeStyle=C.line2;G.lineWidth=1;G.stroke();
G.strokeStyle=C.line;G.beginPath();G.moveTo(-38,-1);G.lineTo(38,-1);G.stroke();G.restore();G.globalAlpha=1;}
G.restore();G.globalAlpha=1;}
function receipt(x,y,w,h,p,a,o){if(p<=0||a<=0)return;o=o||{};
G.save();G.globalAlpha=a;G.beginPath();G.rect(x-8,y-8,w+16,(h+16)*ease.out(p));G.clip();
shadow(.12);G.fillStyle=C.paper;
G.beginPath();G.moveTo(x,y);G.lineTo(x+w,y);G.lineTo(x+w,y+h-14);
for(let i=0;i<10;i++){G.lineTo(x+w-(i+.5)*w/10,y+h-6);G.lineTo(x+w-(i+1)*w/10,y+h-14);}
G.closePath();G.fill();unshadow();G.strokeStyle=C.line2;G.lineWidth=1;G.stroke();
const cx=x+w/2;
G.fillStyle=C.blue;G.fillRect(cx-44,y+16,88,28);txt("mesa.",cx,y+31,15,"center",true,1,"#fff");
txt(o.sub||"T3 · 2 GUESTS · JOHN",cx,y+58,9,"center",true,.7,C.muted,1.2);
txt("PAID 12:41",cx,y+74,9,"center",false,.6,C.muted,1);
G.setLineDash([2,3]);G.strokeStyle=C.line2;G.beginPath();G.moveTo(x+16,y+90);G.lineTo(x+w-16,y+90);G.stroke();G.setLineDash([]);
const ln=(s,v,yy,b)=>{txt(fitText(s,w-100,11,b!==false),x+16,yy,11,"left",b!==false,1,C.ink);txt(v,x+w-16,yy,11,"right",b!==false,1,C.ink);};
(o.lines||[["2× Nasi Goreng","Rp 90.000"],["1× Lemonade","Rp 18.000"]]).forEach((l,i)=>ln(l[0],l[1],y+112+i*24));
G.strokeStyle=C.ink;G.lineWidth=2;G.beginPath();G.moveTo(x+16,y+156);G.lineTo(x+w-16,y+156);G.stroke();
txt("TOTAL",x+16,y+178,14,"left",true,1,C.ink);txt(o.total||"Rp 108.000",x+w-16,y+178,14,"right",true,1,C.ink);
ln("CASH",o.cash||"Rp 200.000",y+206,false);
ln("CHANGE",o.change||"Rp 92.000",y+228,false);
G.fillStyle=C.ink;let bx=x+20;const r=rng(42);
while(bx<x+w-20){const bw=1+Math.floor(r()*3);G.fillRect(bx,y+h-64,bw,22);bx+=bw+2+Math.floor(r()*3);}
txt("THANK YOU. COME HUNGRY AGAIN.",cx,y+h-26,8,"center",true,.6,C.muted,1.4);
G.restore();G.globalAlpha=1;}

function cursor(x,y,mode,alpha,sc){if(alpha<=0)return;sc=sc||1;
G.save();G.translate(x,y);G.scale(sc,sc);G.globalAlpha=alpha;
G.fillStyle="rgba(32,31,27,.15)";G.beginPath();G.ellipse(3,21,10,4,0,0,7);G.fill();
if(mode==="grab"){G.fillStyle="#fff";G.strokeStyle=C.ink;G.lineWidth=1.9;rr(-9,-7,19,17,6);G.fill();G.stroke();
G.beginPath();for(let i=0;i<3;i++){G.moveTo(-4.5+i*5.5,-7);G.lineTo(-4.5+i*5.5,-13);}G.stroke();
G.beginPath();G.moveTo(10,-2);G.lineTo(15,3);G.stroke();}
else{G.fillStyle="#fff";G.strokeStyle=C.ink;G.lineWidth=1.9;
G.beginPath();G.moveTo(0,0);G.lineTo(0,19);G.lineTo(5.2,14.8);G.lineTo(8.6,21.8);G.lineTo(11.3,20.4);G.lineTo(7.9,13.7);G.lineTo(14.2,13);G.closePath();G.fill();G.stroke();}
G.restore();G.globalAlpha=1;}
function rings(list,t,s){s=s||1;list.forEach(e=>{const age=t-e.t;if(age<0||age>.45)return;const p=age/.45;
G.strokeStyle=e.col||C.ink;G.globalAlpha=(1-p)*.75;G.lineWidth=2.2*s;G.beginPath();G.arc(e.x,e.y,(7+p*28)*s,0,7);G.stroke();G.globalAlpha=1;});}
function poof(x,y,p,col,s){if(p<=0||p>=1)return;s=s||1;const e=ease.out(p),c=col||C.green;
G.strokeStyle=c;G.globalAlpha=(1-p)*.6;G.lineWidth=2.2*s;
G.beginPath();G.ellipse(x,y,(12+e*48)*s,(12+e*48)*.5*s,0,0,7);G.stroke();G.fillStyle=c;
for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.4,d=(14+e*46)*s;
G.globalAlpha=(1-p)*.8;G.beginPath();G.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.5,(2.6*(1-p)+.6)*s,0,7);G.fill();}G.globalAlpha=1;}
function flyCard(t,a0,a1,sx,sy,ex,ey,label,price){
const p=smooth(seg(t,a0,a1));if(p<=0||p>=1)return;
const cx=lerp(sx,ex,p),cy=lerp(sy,ey,p)-Math.sin(p*Math.PI)*60;
G.save();G.translate(cx,cy);const sc=1-p*.35;G.scale(sc,sc);G.globalAlpha=1-p*.25;
shadow(.14);G.fillStyle=C.blueTint;rr(-76,-22,152,44,10);G.fill();unshadow();
G.strokeStyle=C.blue;G.lineWidth=1.5;G.stroke();
txt(fitText(label,86,12,true),-62,0,12,"left",true,1,C.blueDeep);
txt(money(price),62,0,11,"right",true,1,C.blueDeep);
G.restore();G.globalAlpha=1;}
function flyNote(t,a0,a1,sx,sy,ex,ey,head,mode,cust,line){
const p=smooth(seg(t,a0,a1));if(p<=0||p>=1)return;
const cx=lerp(sx,ex,p),cy=lerp(sy,ey,p)-Math.sin(p*Math.PI)*80;
postit(cx-90,cy-65,180,130,-.04+p*.08,0,{scale:.9,alpha:1-p*.85,head:head,mode:mode,cust:cust,lines:[line]});}

function checkLine(x,y,w,name,qty,amt,status,flash,a,col){
a=a==null?1:a;if(a<=0)return;
const pa=G.globalAlpha;G.globalAlpha=pa*a;
const amtS=money(amt);
G.font="700 12px "+FONT;const amtW=G.measureText(amtS).width;
const amtRight=x+w-24,amtLeft=amtRight-amtW;
const stepW=98,stepRight=amtLeft-18,stepLeft=stepRight-stepW;
const mx=stepLeft+14,qx=stepLeft+49,px=stepRight-14;
const textMax=Math.max(40,stepLeft-16-x);
if(flash){G.fillStyle=C.blueTint;rr(x-8,y-16,w+16,60,8);G.fill();}
txt(fitText(name,textMax,13,true),x,y,13,"left",true,1,C.ink);
txt(fitText(status||"",textMax,9,true),x,y+18,9,"left",true,.9,col||C.faint,.6);
G.fillStyle=C.paper;G.strokeStyle=C.line2;G.lineWidth=1;
rr(mx-14,y-14,28,28,8);G.fill();G.stroke();rr(px-14,y-14,28,28,8);G.fill();G.stroke();
txt("−",mx,y+1,14,"center",true,1,C.ink);
txt(String(qty),qx,y+1,13,"center",true,1,flash?C.blue:C.ink);
if(flash){G.strokeStyle=C.blue;G.lineWidth=2;rr(qx-17,y-14,34,28,8);G.stroke();}
txt("+",px,y+1,14,"center",true,1,C.ink);
txt(amtS,amtRight,y+1,12,"right",true,1,C.ink);
txt("×",x+w-6,y+1,15,"center",false,.5,C.faint);
G.strokeStyle=C.line2;G.setLineDash([2,3]);G.lineWidth=1;G.beginPath();G.moveTo(x,y+32);G.lineTo(x+w,y+32);G.stroke();G.setLineDash([]);
G.globalAlpha=pa;}
function totalRow(x,y,w,amt,a){a=a==null?1:a;if(a<=0)return;
G.strokeStyle=C.ink;G.globalAlpha=a;G.lineWidth=2;G.beginPath();G.moveTo(x,y);G.lineTo(x+w,y);G.stroke();G.globalAlpha=1;
txt("TOTAL",x,y+24,12,"left",true,.75*a,C.muted,1);
txt(money(amt),x+w,y+24,18,"right",true,a,C.ink);}
function menuCard(x,y,w,h,code,cat,name,price,tag,flash,a,disabled){a=a==null?1:a;if(a<=0)return;
const aa=a*(disabled?.45:1);
G.globalAlpha=aa;G.fillStyle=flash?C.blueTint:C.paper;rr(x,y,w,h,12);G.fill();
G.strokeStyle=flash?C.blue:C.line2;G.lineWidth=flash?1.6:1;G.stroke();G.globalAlpha=1;
const tw=tagW(tag,7.5);
txt(fitText(code+" · "+cat,w-28-tw-10,8.5,true),x+13,y+18,8.5,"left",true,.65*aa,C.faint,1);
tagRect(x+w-12-tw,y+12,tag,tag==="READY"?"ready":"fire",aa,7.5);
txt(fitText(name,w-26,13,true),x+13,y+h-42,13,"left",true,aa,C.ink);
txt(money(price),x+13,y+h-17,13,"left",true,aa,C.blueDeep);}

/* ═════ scenes ═════ */
const SCENES=[];
const curA=(t,dur)=>seg(t,.9,1.4)*(1-seg(t,dur-1.2,dur-.7));

const AREA_CAM=[{t:0,x:600,y:470,z:1},{t:3.6,x:600,y:470,z:1},{t:4.2,x:600,y:436,z:1.7},{t:8.2,x:600,y:436,z:1.7},{t:8.9,x:600,y:470,z:1},{t:11,x:600,y:470,z:1}];
const AREA_DECO=[
{t:8.9,kind:"plant",x:0,y:0,seed:11},
{t:9.15,kind:"plant",x:9,y:0,seed:22},
{t:9.4,kind:"table",x:6,y:1,w:2,d:1,tag:"T2",seed:2,seated:true},
{t:9.65,kind:"counter",x:6,y:5,w:3,d:1,label:"BAR",seed:77},
{t:9.9,kind:"door",x:4,y:6}];
function areaGeom(t){
const grow=smooth(seg(t,3.9,5.5));
const w=lerp(2,3,grow),d=lerp(1,2,grow);
const rot=smooth(seg(t,6.1,7.3)),ang=rot*Math.PI/2;
const cx0=3+w/2,cy0=2+d/2;
const mv=smooth(seg(t,7.7,8.7));
const cx=lerp(cx0,3,mv),cy=lerp(cy0,3.5,mv);
return{w,d,ang,cx,cy,x:cx-w/2,y:cy-d/2,grow,rot,mv};}
function popDeco(p,t){
const born=ease.back(seg(t,p.t,p.t+.4));if(born<=0)return;
const w=p.w||1,d=p.d||1,c=P(p.x+w/2,p.y+d/2,.2);
G.save();if(born<1){G.translate(c.x,c.y);G.scale(born,born);G.translate(-c.x,-c.y);}
if(p.kind==="table")table({x:p.x,y:p.y,w:w,d:d,chairs:pickChairs(w,d,2),state:p.seated?"seated":"free",party:p.seated?2:0,customer:p.seated?"JOHN":null,tag:p.tag,seed:p.seed});
else if(p.kind==="plant")plant(p.x,p.y,p.seed);
else if(p.kind==="counter")counter(p.x,p.y,w,d,p.label,p.seed);
else door(p.x,p.y,2);
G.restore();}
SCENES.push({name:"AREA",dur:11,draw(t){
paperBG();
const f=track(AREA_CAM,t);
camOpen(f);
view(10,7,600,470,1.12);
gridFloor(10,7);gridEdges(10,7);
const gm=areaGeom(t);
if(gm.mv>0&&gm.mv<1){const q=fpoly(2,2,2,3,0);G.setLineDash([5,4]);G.strokeStyle=C.green;G.globalAlpha=.9;G.lineWidth=1.8;path(q);G.stroke();G.setLineDash([]);G.globalAlpha=1;}
const born=ease.back(seg(t,2.0,2.5));
if(born>0){
const c=P(gm.cx,gm.cy,.2);
G.save();if(born<1){G.translate(c.x,c.y);G.scale(born,born);G.translate(-c.x,-c.y);}
table({x:gm.x,y:gm.y,w:gm.w,d:gm.d,ang:gm.ang,chairs:pickChairs(gm.w,gm.d,gm.grow>.95?4:2),state:"free",tag:"T1",seed:1,
sel:t>2.5&&t<8.8,handles:t>3.7&&t<5.7});
G.restore();
if(gm.grow>0&&gm.grow<1){const cc=P(gm.cx,gm.cy,.42);
const s=gm.w.toFixed(1)+" × "+gm.d.toFixed(1);
G.font="700 11px "+FONT;const tw=G.measureText(s).width+14;
G.fillStyle=C.paper;rr(cc.x-tw/2,cc.y-48,tw,20,5);G.fill();ink(.9,1);G.stroke();G.globalAlpha=1;
txt(s,cc.x,cc.y-38,11,"center",true,1,C.blueDeep);}
if(gm.rot>0&&gm.rot<1){
const c=P(gm.cx,gm.cy,.62),R=58*V.s,a0=-Math.PI*.8,a1=a0+gm.rot*Math.PI/2;
G.strokeStyle=C.blue;G.globalAlpha=.4;G.lineWidth=2;G.setLineDash([4,4]);
G.beginPath();G.arc(c.x,c.y,R,a0,a1);G.stroke();G.setLineDash([]);
G.globalAlpha=.9;G.fillStyle=C.blue;
G.beginPath();G.arc(c.x+Math.cos(a1)*R,c.y+Math.sin(a1)*R,3.6,0,7);G.fill();
txt(Math.round(gm.rot*90)+"°",c.x,c.y-R-12,10,"center",true,.75,C.blue);G.globalAlpha=1;}}
AREA_DECO.forEach(p=>popDeco(p,t));
const drop=P(4,2.5,.2),corner0=P(5,3,.42),corner1=P(6,4,.42),ctr=P(gm.cx,gm.cy,.42);
const rl=[{t:2.0,x:drop.x,y:drop.y,col:C.blue},{t:3.9,x:corner0.x,y:corner0.y,col:C.blue},
{t:6.1,x:ctr.x,y:ctr.y,col:C.blue},{t:7.7,x:ctr.x,y:ctr.y,col:C.blue}];
AREA_DECO.forEach(p=>{const w=p.w||1,d=p.d||1;const c=P(p.x+w/2,p.y+d/2,.2);rl.push({t:p.t,x:c.x,y:c.y,col:C.blue});});
rings(rl,t,1/CAM.z);
poof(drop.x,drop.y,seg(t,2.0,2.6),C.blue,1/CAM.z);
let k=track([{t:0,x:1120,y:820},{t:2.0,x:drop.x,y:drop.y},{t:3.9,x:corner0.x,y:corner0.y},
{t:5.5,x:corner1.x,y:corner1.y},{t:6.1,x:ctr.x,y:ctr.y},{t:7.7,x:ctr.x,y:ctr.y},{t:8.7,x:ctr.x,y:ctr.y}],t),mode="arrow";
if(t>3.9&&t<5.5){mode="grab";k={x:lerp(corner0.x,corner1.x,smooth(seg(t,3.9,5.5))),y:lerp(corner0.y,corner1.y,smooth(seg(t,3.9,5.5)))};}
else if(t>7.7&&t<8.7){mode="grab";k={x:ctr.x,y:ctr.y};}
else if(t>=8.7){const p=AREA_DECO.filter(d=>t>=d.t).pop();
if(p){const w=p.w||1,d=p.d||1;k=P(p.x+w/2,p.y+d/2,.2);}else k={x:ctr.x,y:ctr.y};}
cursor(k.x,k.y,mode,curA(t,11),1.05/CAM.z);
camClose();
caps([
{a:1.2,b:3.7,lines:[["drop ",K],["a table.",B]]},
{a:3.7,b:6.0,lines:[["pull a corner — ",K],["resize it.",B]]},
{a:6.0,b:8.7,lines:[["rotate it. ",K],["move it.",B]]},
{a:8.7,b:10.4,lines:[["then ",K],["furnish the room.",B]]}],t);
}});

const CASH_CAM=[{t:0,x:600,y:450,z:1},{t:2.2,x:600,y:450,z:1},{t:2.7,x:892,y:330,z:1.75},{t:4.6,x:892,y:330,z:1.75},
{t:5.1,x:250,y:320,z:1.7},{t:7.2,x:250,y:320,z:1.7},{t:7.7,x:700,y:430,z:1.3},{t:9.8,x:700,y:430,z:1.3},{t:10.4,x:600,y:450,z:1},{t:11,x:600,y:450,z:1}];
const CASH_MENU=[
{code:"M01",cat:"MAINS",name:"Nasi Goreng",price:45000,tag:"KITCHEN"},
{code:"M02",cat:"MAINS",name:"House Burger",price:65000,tag:"KITCHEN"},
{code:"D01",cat:"BEVERAGES",name:"Lemonade",price:18000,tag:"READY"},
{code:"X01",cat:"DESSERT",name:"Tiramisu",price:35000,tag:"READY"}];
SCENES.push({name:"CASHIER",dur:11,draw(t){
paperBG();
const f=track(CASH_CAM,t);
camOpen(f);
const seated=t>4.3,sent=t>8.3;
panel(36,100,560,680,"MENU",1,a=>{if(seated)txt("ADDING TO JOHN",580,122,9,"right",false,.6*a,C.faint);});
CASH_MENU.forEach((m,i)=>{const col=i%2,row=Math.floor(i/2),x=56+col*272,y=190+row*140;
const flash=(i===0&&((t>5.2&&t<5.5)||(t>6.0&&t<6.3)))||(i===2&&t>6.9&&t<7.2);
menuCard(x,y,252,120,m.code,m.cat,m.name,m.price,m.tag,flash,1,!seated);});
panel(620,100,544,680,"CHECK");
const CX=640,CW=504;
txt("T3",CX,176,22,"left",true,1,C.ink);
if(seated)txt("JOHN",CX+58,176,13,"left",true,1,C.blueDeep);
const st=seated?"SEATED":"FREE",pw=tagW(st);tagRect(1144-pw,164,st,seated?"seated":"free");
if(!seated){
label9("PARTY SIZE",CX,224);stepper(CX,236,150,40,t>2.6?3:2,t>2.4&&t<2.9);
label9("CUSTOMER NAME",CX,304);
const nm="JOHN".slice(0,Math.floor(seg(t,3.0,4.0)*4));
input(CX,316,CW,44,nm,"e.g. John",t>2.9&&t<4.1&&Math.floor(t*3)%2===0,1,14);
btn(CX,380,CW,48,"SEAT PARTY OF "+(t>2.6?3:2),"primary",nm.length>=4?1:.4,12);
}else{
const n1=t>6.0?2:t>5.2?1:0,n2=t>6.9?1:0;let ly=226;
if(n1){checkLine(CX,ly,CW,"Nasi Goreng",n1,45000*n1,sent?n1+" COOKING":n1+" NOT SENT",(t>5.2&&t<5.5)||(t>6.0&&t<6.3),1,sent?C.blueDeep:C.faint);ly+=64;}
if(n2){checkLine(CX,ly,CW,"Lemonade",1,18000,"READY SERVE · AT TABLE",t>6.9&&t<7.2,1,C.green);ly+=64;}
if(!n1)emptybox(CX,226,CW,80,"BLANK CHECK. TAP THE MENU.");
if(n1){totalRow(CX,ly+8,CW,45000*n1+18000*n2);
btn(CX,486,CW,48,sent?"SENT":"SEND TO KITCHEN ("+n1+")",sent?"green":"primary",1,12);}
}
flyCard(t,5.2,5.8,182,250,892,238,"Nasi Goreng",45000);
flyCard(t,6.0,6.6,182,250,892,238,"Nasi Goreng",45000);
flyCard(t,6.9,7.5,182,390,892,302,"Lemonade",18000);
flyNote(t,8.4,9.6,892,510,150,110,"#22","T3","JOHN",{qty:2,name:"Nasi Goreng",done:false});
rings([{t:2.6,x:772,y:256,col:C.blue},{t:4.3,x:892,y:404,col:C.blue},
{t:5.2,x:182,y:250},{t:6.0,x:182,y:250},{t:6.9,x:182,y:390,col:C.green},
{t:8.3,x:892,y:510,col:C.blue}],t,1/CAM.z);
const k=track([{t:0,x:1120,y:820},{t:2.6,x:772,y:256},{t:3.1,x:892,y:338},{t:4.3,x:892,y:404},
{t:5.2,x:182,y:250},{t:6.0,x:182,y:250},{t:6.9,x:182,y:390},{t:8.3,x:892,y:510},{t:9.8,x:892,y:510}],t);
cursor(k.x,k.y,"arrow",curA(t,11),1.05/CAM.z);
camClose();
caps([
{a:1.2,b:2.8,lines:[["name ",K],["the party.",B]]},
{a:2.8,b:4.8,lines:[["seat them.",B]]},
{a:4.8,b:7.4,lines:[["tap ",K],["the menu.",B]]},
{a:7.4,b:10.2,lines:[["send it ",K],["to the kitchen.",B]]}],t);
}});

const KIT_CAM=[{t:0,x:600,y:450,z:1},{t:2.2,x:600,y:450,z:1},{t:2.6,x:400,y:300,z:1.7},{t:4.2,x:400,y:300,z:1.7},
{t:4.7,x:700,y:340,z:1.35},{t:8.2,x:700,y:340,z:1.35},{t:8.8,x:600,y:450,z:1},{t:10,x:600,y:450,z:1}];
SCENES.push({name:"KITCHEN",dur:10,draw(t){
paperBG();
const f=track(KIT_CAM,t);
camOpen(f);
const filed=(t>6.0?1:0)+(t>8.0?1:0);
panel(36,100,720,680,"KITCHEN BOARD",1,a=>{
const n=2-filed;G.fillStyle=n?C.blue:C.bg;rr(700,116,26,20,6);G.fill();txt(String(n),713,126.5,9,"center",true,a,n?"#fff":C.muted);});
panel(776,100,388,430,"SERVED SPIKE");
panel(776,546,388,234,"TODAY");
txt("ON THE BOARDS",792,596,9,"left",true,.6,C.faint,1.4);
txt(String(2-filed),1148,596,18,"right",true,1,C.ink);
G.strokeStyle=C.line;G.setLineDash([2,3]);G.lineWidth=1;G.beginPath();G.moveTo(792,612);G.lineTo(1148,612);G.stroke();G.setLineDash([]);
txt("FILED TODAY",792,646,9,"left",true,.6,C.faint,1.4);
txt(String(4+filed),1148,646,18,"right",true,1,C.green);
G.strokeStyle=C.line;G.setLineDash([2,3]);G.beginPath();G.moveTo(792,662);G.lineTo(1148,662);G.stroke();G.setLineDash([]);
const a1=ease.out(seg(t,.9,1.5)),a2=ease.out(seg(t,1.2,1.8));
const d1=smooth(seg(t,4.5,6.0)),drop1=seg(t,6.0,6.4);
const x1=lerp(66,820,d1),y1=lerp(180,225,d1)-Math.sin(d1*Math.PI)*70;
const d2=smooth(seg(t,6.8,8.0)),drop2=seg(t,8.0,8.4);
const x2=lerp(396,820,d2),y2=lerp(180,225,d2)-Math.sin(d2*Math.PI)*70;
if(drop1<1)postit(x1,y1+(1-a1)*10,300,210,-.016+d1*.08,smooth(seg(t,2.7,3.3)),{
alpha:a1*(1-drop1),scale:lerp(1,.5,drop1),head:"#22",mode:"T3",cust:"John",time:"12:37",
lines:[{qty:2,name:"Nasi Goreng",done:t>2.7,strike:ease.out(seg(t,2.7,3.2))}],
prog:t>2.7?"2/2 FINISHED":null,hover:t<2.7?0:-1,finishBtn:t<=2.7,fileBtn:t>3.3});
if(drop2<1)postit(x2,y2+(1-a2)*10,300,210,.016+d2*.08,smooth(seg(t,3.7,4.3)),{
alpha:a2*(1-drop2),scale:lerp(1,.5,drop2),head:"#21",mode:"TAKEAWAY",cust:"Emma",time:"12:35",
lines:[{qty:1,name:"House Burger",done:t>3.7,strike:ease.out(seg(t,3.7,4.2))}],
prog:t>3.7?"1/1 FINISHED":null,hover:t<3.7?0:-1,finishBtn:t<=3.7,fileBtn:t>4.3});
if(filed===2)emptybox(66,180,640,120,"ALL CLEAR.");
const ft=t>8.0?8.0:t>6.0?6.0:-1;
const sq=ft>0?1-.22*Math.sin(seg(t,ft,ft+.7)*Math.PI)*(1-seg(t,ft,ft+.7)):1;
spike(970,400,sq,4+filed,{glow:(d1>0&&drop1===0)||(d2>0&&drop2===0),
newTop:filed>0,newP:ft>0?seg(t,ft,ft+.6):1});
txt((4+filed)+" FILED TODAY",970,470,10,"center",true,1,C.muted,1.2);
[[6.0,7.2],[8.0,9.2]].forEach(w=>{if(t>w[0]&&t<w[1]){const p=seg(t,w[0],w[1]);
txt("+1",1054,250-p*40,20,"center",true,1-p,C.green);}});
rings([{t:2.7,x:342,y:285,col:C.green},{t:3.7,x:672,y:285,col:C.green},
{t:6.0,x:970,y:330,col:C.green},{t:8.0,x:970,y:330,col:C.green}],t,1/CAM.z);
let k,mode="arrow";
if(t>4.5&&t<6.0){k={x:x1+150,y:y1+105};mode="grab";}
else if(t>6.8&&t<8.0){k={x:x2+150,y:y2+105};mode="grab";}
else k=track([{t:0,x:1120,y:820},{t:1.6,x:342,y:285},{t:2.7,x:342,y:285},{t:3.7,x:672,y:285},
{t:4.5,x:216,y:285},{t:6.4,x:546,y:285},{t:6.8,x:546,y:285},{t:8.2,x:970,y:330},{t:9.4,x:970,y:330}],t);
cursor(k.x,k.y,mode,curA(t,10),1.05/CAM.z);
camClose();
caps([
{a:1.0,b:2.5,lines:[["orders land ",K],["as notes.",B]]},
{a:2.5,b:4.3,lines:[["tick ",K],["each line.",B]]},
{a:4.3,b:8.2,lines:[["drag them ",K],["to the spike.",B]]},
{a:8.2,b:9.6,lines:[["done ",K],["means done.",B]]}],t);
}});

const PAY_CAM=[{t:0,x:300,y:430,z:1.6},{t:1.8,x:300,y:430,z:1.6},{t:2.4,x:730,y:430,z:1.45},{t:6.4,x:730,y:430,z:1.45},
{t:6.9,x:930,y:430,z:1.85},{t:8.6,x:930,y:430,z:1.85},{t:9.3,x:600,y:450,z:1},{t:11,x:600,y:450,z:1}];
SCENES.push({name:"PAYMENT",dur:11,draw(t){
paperBG();
const f=track(PAY_CAM,t);
camOpen(f);
const paid=t>5.8,reset=t>9.2;
panel(36,100,520,680,"CHECK");
const CX=56,CW=480;
txt("T3",CX,176,22,"left",true,1,C.ink);
if(!reset)txt("JOHN",CX+58,176,13,"left",true,1,C.blueDeep);
const st=reset?"FREE":paid?"PAID":"SEATED",pw=tagW(st);
tagRect(536-pw,164,st,reset?"free":paid?"paid":"seated");
if(!reset){
checkLine(CX,226,CW,"Nasi Goreng",2,90000,"2 AT TABLE",false,1,C.green);
checkLine(CX,290,CW,"Lemonade",1,18000,"READY SERVE · AT TABLE",false,1,C.green);
totalRow(CX,366,CW,108000);
btn(CX,486,CW,48,paid?"PAID":"TAKE PAYMENT · "+money(108000),paid?"green":"primary",1,12);
}else{emptybox(CX,226,CW,100,"READY FOR THE NEXT.");poof(296,300,seg(t,9.2,9.9),C.green,1);}
const quick={};const qw=(620-24)/4;
[["EXACT","exact"],["Rp 50K","50"],["Rp 100K","100"],["Rp 200K","200"]].forEach((q,i)=>{
const qx=420+i*(qw+8);quick[q[1]]={x:qx,w:qw,cx:qx+qw/2};});
const mA=Math.min(seg(t,2.0,2.4),1-seg(t,9.0,9.4));
if(mA>0){dim(.45*mA);
const sc=ease.back(seg(t,2.0,2.4));
G.save();G.translate(730,430);G.scale(sc,sc);G.translate(-730,-430);
if(!paid){
modalBox(400,170,660,520,"TAKE PAYMENT — JOHN",mA);
txt("AMOUNT DUE · T3 · 3 GUESTS",730,262,9,"center",true,.6*mA,C.faint,2.4);
txt(money(108000),730,300,30,"center",true,mA,C.ink);
label9("CASH TENDERED",420,344,mA);
const tender=t<3.4?money(108000):t<4.8?money(100000):money(200000);
input(420,356,620,46,tender,"",false,mA,18);
Object.keys(quick).forEach(k=>{const c=quick[k];
const lbl=k==="exact"?"EXACT":k==="50"?"Rp 50K":k==="100"?"Rp 100K":"Rp 200K";
const on=(k==="100"&&t>3.4&&t<4.8)||(k==="200"&&t>4.8);
btn(c.x,416,c.w,34,lbl,on?"ink":"ghost",mA,10);});
const short=t>3.4&&t<4.8;
G.setLineDash([4,4]);G.strokeStyle=short?C.red:t>4.8?C.green:C.line2;G.lineWidth=1.4;G.globalAlpha=mA;
rr(420,466,620,44,11);G.stroke();G.setLineDash([]);G.globalAlpha=1;
txt(short?"SHORT "+money(8000):t>4.8?"CHANGE "+money(92000):"CHANGE Rp 0",730,489,14,"center",true,mA,short?C.red:t>4.8?C.green:C.ink);
btn(420,560,140,44,"CANCEL","ghost",mA,11);
btn(576,560,464,44,"CONFIRM PAYMENT","primary",mA*(t>4.8?1:.35),12);
}else{
modalBox(400,170,660,520,"PAID — JOHN",mA);
tagRect(420,240,"PAID","paid",mA,10);
txt(money(108000),420,300,28,"left",true,mA,C.ink);
txt("CASH "+money(200000)+" · CHANGE "+money(92000),420,332,11,"left",true,.75*mA,C.muted);
btn(420,470,180,44,"PRINT RECEIPT","primary",mA,10);
btn(612,470,160,44,"RESET TABLE","green",mA,11);
txt("NO DATABASE — A REFRESH RESETS IT ALL.",420,546,9,"left",false,.55*mA,C.faint,1);
G.strokeStyle=C.line;G.setLineDash([3,4]);G.globalAlpha=mA;G.beginPath();G.moveTo(780,240);G.lineTo(780,640);G.stroke();G.setLineDash([]);G.globalAlpha=1;
if(t>6.9)receipt(800,240,236,380,seg(t,6.9,8.3),mA);
else emptybox(800,300,236,180,"RECEIPT HERE",mA);}
G.restore();}
rings([{t:2.0,x:296,y:510,col:C.blue},{t:3.4,x:quick["100"].cx,y:433,col:C.red},
{t:4.8,x:quick["200"].cx,y:433},{t:5.8,x:808,y:582,col:C.green},
{t:6.8,x:510,y:492,col:C.blue},{t:9.0,x:692,y:492,col:C.green}],t,1/CAM.z);
const k=track([{t:0,x:1120,y:820},{t:2.0,x:296,y:510},{t:3.4,x:quick["100"].cx,y:433},
{t:4.8,x:quick["200"].cx,y:433},{t:5.8,x:808,y:582},{t:6.8,x:510,y:492},
{t:9.0,x:692,y:492},{t:9.8,x:692,y:492}],t);
cursor(k.x,k.y,"arrow",curA(t,11),1.05/CAM.z);
camClose();
caps([
{a:1.0,b:2.2,lines:[["take ",K],["the payment.",B]]},
{a:2.2,b:4.6,lines:[["count ",K],["the change.",B]]},
{a:4.6,b:6.6,lines:[["confirm — ",K],["banked.",B]]},
{a:6.6,b:8.8,lines:[["print ",K],["the receipt.",B]]},
{a:8.8,b:10.6,lines:[["reset for ",K],["the next guests.",B]]}],t);
}});

/* ═════ mobile "follow the flow" camera tracks ═════
   tight zooms on the action: table → order → kitchen note → payment */
const MOB_CAM=[
/* AREA */
[{t:0,x:560,y:400,z:1.45},{t:2.0,x:560,y:400,z:1.45},{t:3.9,x:575,y:410,z:1.75},
{t:5.5,x:590,y:420,z:1.75},{t:6.1,x:560,y:400,z:1.75},{t:7.7,x:540,y:410,z:1.65},
{t:8.7,x:520,y:415,z:1.55},{t:9.2,x:600,y:460,z:1.0},{t:11,x:600,y:460,z:1.0}],
/* CASHIER — stay on the check where the order builds */
[{t:0,x:892,y:360,z:1.3},{t:2.2,x:892,y:360,z:1.3},{t:2.7,x:892,y:340,z:1.55},
{t:4.6,x:892,y:340,z:1.55},{t:5.1,x:892,y:350,z:1.45},{t:7.2,x:892,y:360,z:1.45},
{t:7.7,x:892,y:430,z:1.45},{t:9.8,x:892,y:430,z:1.45},{t:10.4,x:760,y:430,z:1.0},{t:11,x:760,y:430,z:1.0}],
/* KITCHEN — tick the note, then follow it to the spike */
[{t:0,x:400,y:300,z:1.15},{t:2.2,x:400,y:300,z:1.15},{t:2.6,x:216,y:285,z:1.85},
{t:3.5,x:216,y:285,z:1.85},{t:3.7,x:546,y:285,z:1.85},{t:4.3,x:546,y:285,z:1.85},
{t:4.7,x:430,y:300,z:1.35},{t:6.0,x:880,y:330,z:1.35},{t:6.4,x:970,y:360,z:1.45},
{t:6.8,x:546,y:285,z:1.7},{t:8.0,x:880,y:330,z:1.35},{t:8.4,x:970,y:360,z:1.45},{t:10,x:970,y:360,z:1.45}],
/* PAYMENT — the modal, then the receipt */
[{t:0,x:300,y:400,z:1.45},{t:1.8,x:300,y:400,z:1.45},{t:2.4,x:730,y:430,z:1.1},
{t:6.4,x:730,y:430,z:1.1},{t:6.9,x:740,y:430,z:1.2},{t:8.6,x:740,y:430,z:1.2},
{t:9.3,x:300,y:400,z:1.3},{t:11,x:300,y:400,z:1.3}]
];

/* ═════ film player — always running ═════ */
const ST={i:0,t:0,last:0};
const tabs=[...document.querySelectorAll("#fswitch button")];
function syncTabs(){tabs.forEach((b,i)=>{b.classList.toggle("on",i===ST.i);b.setAttribute("aria-selected",i===ST.i);});}
tabs.forEach(b=>b.addEventListener("click",()=>{
ST.i=+b.dataset.s;ST.t=RM.matches?SCENES[ST.i].dur*.62:0;dirty=true;syncTabs();}));
if("IntersectionObserver" in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;},{threshold:.05}).observe(stage);
function drawFrame(){
const s=SCENES[ST.i];
G.setTransform(SCALE,0,0,SCALE,0,0);
s.draw(ST.t);
G.setTransform(SCALE,0,0,SCALE,0,0);
const v=veil(s,ST.t);
if(v>0){G.globalAlpha=v;G.fillStyle="#fff";G.fillRect(0,0,VW,VH);G.globalAlpha=1;}
if(!MOB){stamp(s.name);titleCard(s,ST.t);}
bar.style.width=(ST.t/s.dur*100)+"%";}
function loop(ts){
requestAnimationFrame(loop);
const dt=Math.min(.05,(ts-ST.last)/1000||0);ST.last=ts;
if(!visible)return;
if(RM.matches){if(dirty){ST.t=SCENES[ST.i].dur*.62;drawFrame();dirty=false;}return;}
ST.t+=dt;
if(ST.t>=SCENES[ST.i].dur){ST.i=(ST.i+1)%SCENES.length;ST.t=0;syncTabs();}
drawFrame();}
resizeFilm();
if(RM.matches)ST.t=SCENES[0].dur*.62;
syncTabs();
requestAnimationFrame(loop);

/* ═════ static floor sketch (preloader) ═════ */
function drawMiniFloor(cy){
view(9,6,300,cy,1.0);
gridFloor(9,6);gridEdges(9,6);
door(4,5,2);
const objs=[
{kind:"plant",x:0,y:0,w:1,d:1,seed:11},
{kind:"plant",x:8,y:0,w:1,d:1,seed:22},
{kind:"plant",x:0,y:5,w:1,d:1,seed:33},
{kind:"table",x:1,y:1,w:2,d:1,n:2,tag:"T1",seed:1,state:"free"},
{kind:"table",x:4,y:1,w:2,d:1,n:2,tag:"T2",seed:2,state:"seated",cust:"JOHN",party:2},
{kind:"table",x:7,y:1,w:1,d:2,n:2,tag:"T3",seed:3,state:"free"},
{kind:"table",x:1,y:3.5,w:2,d:2,n:4,tag:"T4",seed:4,state:"reserved"},
{kind:"table",x:4,y:3.5,w:2,d:2,n:4,tag:"T5",seed:5,state:"free"},
{kind:"counter",x:7,y:4.5,w:2,d:1,label:"BAR"}];
objs.sort((a,b)=>(a.x+a.y+(a.w+a.d)/2)-(b.x+b.y+(b.w+b.d)/2)).forEach(o=>{
if(o.kind==="plant")plant(o.x,o.y,o.seed);
else if(o.kind==="counter")counter(o.x,o.y,o.w,o.d,o.label,77);
else table({x:o.x,y:o.y,w:o.w,d:o.d,chairs:pickChairs(o.w,o.d,o.n),state:o.state,party:o.party||0,customer:o.cust,tag:o.tag,seed:o.seed});});}

/* ═════ hero — looping layout choreography ═════ */
const heroCv=$("#heroFloor"),heroSec=$("#hero");
let heroW=0,heroH=0,heroDPR=1,heroVisible=true,heroLast=0;
const HT=14;
const bornT=i=>4.0+(i-2)*.55;
function sizeHero(){const r=heroSec.getBoundingClientRect();if(r.width<10||r.height<10)return;
heroDPR=Math.max(1,Math.min(2,devicePixelRatio||1));heroW=r.width;heroH=r.height;
heroCv.width=Math.round(heroW*heroDPR);heroCv.height=Math.round(heroH*heroDPR);}
function drawHeroFrame(time){
if(heroW<10)return;
const t=((time%HT)+HT)%HT;
const ctx=heroCv.getContext("2d");
const keepG=G,keepV=V;G=ctx;
G.setTransform(heroDPR,0,0,heroDPR,0,0);G.clearRect(0,0,heroW,heroH);
const gw=12,gd=8,mob=heroW<800;
const drift=Math.sin(time*.45)*5,breathe=1+Math.sin(time*.3)*.012;
const s=clamp(Math.min(heroW*(mob?.98:.86)/((gw+gd)*TW),heroH*(mob?.34:.42)/((gw+gd)*TH)),.4,1.5)*breathe;
view(gw,gd,heroW/2,heroH*(mob?.56:.64)+drift,s);
gridFloor(gw,gd);gridEdges(gw,gd);
door(5,7,2);
[[0,0,11],[11,0,22],[0,7,33],[11,7,44]].forEach(p=>{
const c=P(p[0]+.5,p[1]+.5,.3);
G.save();G.translate(c.x,c.y);G.rotate(Math.sin(time*.9+p[2])*.03);G.translate(-c.x,-c.y);
plant(p[0],p[1],p[2]);G.restore();});
const objs=[
{kind:"table",x:1,y:1,w:2,d:1,n:2,tag:"T1",seed:1,state:"free"},
{kind:"table",x:4,y:1,w:2,d:1,n:2,tag:"T2",seed:2,state:"seated",cust:"JOHN",party:2,bob:time*2+2},
{kind:"table",x:9,y:1,w:2,d:2,n:4,tag:"T3",seed:3,state:"reserved"},
{kind:"table",x:1,y:4,w:2,d:2,n:4,tag:"T4",seed:4,state:"seated",cust:"EMMA",party:3,bob:time*2+4},
{kind:"table",x:9,y:4,w:2,d:2,n:4,tag:"T6",seed:6,state:"free"},
{kind:"counter",x:6,y:6,w:3,d:1,label:"BAR"}];
objs.sort((a,b)=>(a.x+a.y+(a.w+a.d)/2)-(b.x+b.y+(b.w+b.d)/2)).forEach(o=>{
if(o.kind==="counter")counter(o.x,o.y,o.w,o.d,o.label,77);
else table({x:o.x,y:o.y,w:o.w,d:o.d,chairs:pickChairs(o.w,o.d,o.n),state:o.state,party:o.party||0,customer:o.cust,tag:o.tag,seed:o.seed,bob:o.bob||0});});
const u1=smooth(seg(t,1.8,3.6)),u2=smooth(seg(t,12.2,13.3));
const w=2+u1-u2,d=1+u1-u2;
const m1=smooth(seg(t,6.8,8.2)),m2=smooth(seg(t,8.6,10.0)),m3=smooth(seg(t,10.6,12.0));
const x=4+1.5*m1-2*m2+.5*m3,y=3+.5*m1-.9*m2+.4*m3;
const cx=x+w/2,cy=y+d/2;
const selOn=t>1.2&&t<13.4,handles=(t>1.6&&t<3.8)||(t>12.1&&t<13.4);
const corner=P(x+w,y+d,0),ctr=P(cx,cy,.42);
const slots=chairSlots(w,d).slice(0,6);
const tDepth=P(cx,cy,0).y;
const faceOf=lp=>{const dx=lp.x-w/2,dy=lp.y-d/2;return Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);};
const cds=slots.map((sl,i)=>{const lp=slotLocal(w,d,sl);const wp={x:x+lp.x,y:y+lp.y};
let sc=1;
if(i>=2){sc=ease.back(seg(t,bornT(i),bornT(i)+.4));
const die=12.3+(i-2)*.22;sc*=1-smooth(seg(t,die,die+.25));}
return{i,wp,face:faceOf(lp),depth:P(wp.x,wp.y,0).y,sc};});
const chairP=i=>P(cds[i].wp.x,cds[i].wp.y,.2);
const drawC=c=>{if(c.sc<=.01)return;const p=P(c.wp.x,c.wp.y,0);
G.save();if(c.sc!==1){G.translate(p.x,p.y);G.scale(c.sc,c.sc);G.translate(-p.x,-p.y);}
chairAt(c.wp.x,c.wp.y,c.face,500+c.i*31,0);G.restore();};
cds.filter(c=>c.depth<tDepth).sort((a,b)=>a.depth-b.depth).forEach(drawC);
table({x,y,w,d,chairs:[],state:"free",tag:"T5",seed:5,sel:selOn,handles});
cds.filter(c=>c.depth>=tDepth).sort((a,b)=>a.depth-b.depth).forEach(drawC);
if((u1>0&&u1<1)||(u2>0&&u2<1)){
const lbl=w.toFixed(1)+" × "+d.toFixed(1);
G.font="700 11px "+FONT;const tw=G.measureText(lbl).width+14;
G.fillStyle=C.paper;rr(ctr.x-tw/2,ctr.y-48,tw,20,5);G.fill();ink(.9,1);G.stroke();G.globalAlpha=1;
txt(lbl,ctr.x,ctr.y-38,11,"center",true,1,C.blueDeep);}
const rl=[{t:1.2,x:ctr.x,y:ctr.y,col:C.blue},{t:1.8,x:corner.x,y:corner.y,col:C.blue},
{t:6.8,x:ctr.x,y:ctr.y,col:C.ink},{t:8.6,x:ctr.x,y:ctr.y,col:C.ink},
{t:10.6,x:ctr.x,y:ctr.y,col:C.ink},{t:12.2,x:corner.x,y:corner.y,col:C.blue}];
for(let i=2;i<6;i++){const p=chairP(i);rl.push({t:bornT(i),x:p.x,y:p.y,col:C.blue});}
rings(rl,t,1);
const off={x:heroW-70,y:heroH-70};
let k,mode="arrow";
if(t<1.2){const u=smooth(seg(t,0,1.2));k={x:lerp(off.x,ctr.x,u),y:lerp(off.y,ctr.y,u)};}
else if(t<1.8){const c0=P(6,4,0);const u=smooth(seg(t,1.2,1.8));k={x:lerp(ctr.x,c0.x,u),y:lerp(ctr.y,c0.y,u)};}
else if(t<3.8){mode="grab";k=corner;}
else if(t<6.4){
let i=2;while(i<5&&t>=bornT(i+1)-.35)i++;
const b=bornT(i),prev=i===2?corner:chairP(i-1),tgt=chairP(i);
const u=smooth(seg(t,b-.35,b));
k={x:lerp(prev.x,tgt.x,u),y:lerp(prev.y,tgt.y,u)};}
else if(t<6.8){const u=smooth(seg(t,6.4,6.8)),from=chairP(5);k={x:lerp(from.x,ctr.x,u),y:lerp(from.y,ctr.y,u)};}
else if(t<12.0){mode="grab";k={x:ctr.x,y:ctr.y+8};}
else if(t<12.2){const u=smooth(seg(t,12.0,12.2));k={x:lerp(ctr.x,corner.x,u),y:lerp(ctr.y+8,corner.y,u)};}
else if(t<13.4){mode="grab";k=corner;}
else{const u=smooth(seg(t,13.4,13.95));k={x:lerp(corner.x,off.x,u),y:lerp(corner.y,off.y,u)};}
cursor(k.x,k.y,mode,seg(t,0,.5)*(1-seg(t,13.5,13.95))*.9,1);
G=keepG;V=keepV;}
function heroLoop(ts){
requestAnimationFrame(heroLoop);
if(RM.matches||!heroVisible||document.hidden)return;
if(ts-heroLast<33)return;heroLast=ts;
drawHeroFrame(ts/1000);}
if("ResizeObserver" in window)new ResizeObserver(()=>{sizeHero();drawHeroFrame(RM.matches?0:performance.now()/1000);}).observe(heroSec);
else addEventListener("resize",()=>{sizeHero();drawHeroFrame(0);});
if("IntersectionObserver" in window)new IntersectionObserver(es=>{heroVisible=es[0].isIntersecting;},{threshold:0}).observe(heroSec);
sizeHero();drawHeroFrame(0);
requestAnimationFrame(heroLoop);

/* ═════ preloader ═════ */
const preCv=$("#preCv"),preCtx=preCv.getContext("2d");
(function(){
const keepG=G,keepV=V;G=preCtx;
G.setTransform(1040/600,0,0,1040/600,0,(650-450*(1040/600))/2);
G.fillStyle="#fff";G.fillRect(-100,-100,800,600);
drawMiniFloor(225);
G=keepG;V=keepV;})();
const preloader=$("#preloader"),percentEl=$("#percent");
let progress=0;
const preloadInterval=setInterval(()=>{
progress+=Math.random()*12+3;
if(progress>=100){progress=100;clearInterval(preloadInterval);
setTimeout(()=>{preloader.classList.add("done");triggerReveals();
setTimeout(()=>preloader.remove(),1100);},400);}
percentEl.textContent=Math.floor(progress)+"%";},120);

/* ═════ reveals / nav / hero parallax ═════ */
function triggerReveals(){
const reveals=document.querySelectorAll(".reveal");
if(!("IntersectionObserver" in window)){reveals.forEach(el=>el.classList.add("in"));return;}
const io=new IntersectionObserver(entries=>{
entries.forEach((entry,idx)=>{
if(entry.isIntersecting){setTimeout(()=>entry.target.classList.add("in"),idx*60);io.unobserve(entry.target);}});
},{threshold:.15});
reveals.forEach(el=>io.observe(el));}
const nav=$("#nav"),heroTitle=$("#heroTitle"),heroBottom=$("#heroBottom");
let scrollTick=false;
function onScroll(){
if(scrollTick)return;scrollTick=true;
requestAnimationFrame(()=>{scrollTick=false;
nav.classList.toggle("scrolled",scrollY>40);
if(RM.matches)return;
const y=scrollY,vh=innerHeight;
if(y<vh*1.2){
heroTitle.style.transform="translate(-50%,calc(-50% + "+(y*.18)+"px))";
heroCv.style.transform="translateY("+(y*.1)+"px)";
const op=clamp(1-y/(vh*.75),0,1);
heroCv.style.opacity=String(.5*op);heroBottom.style.opacity=op;}});}
addEventListener("scroll",onScroll,{passive:true});
onScroll();
})();