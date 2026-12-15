"use strict";
(()=>{
const looks=[
 {id:"classic",name:"Classic",caption:"Clean branded event flyer",palette:null,layout:null,accent:"#69f6ed",bg:"#101725",sample:"This week at Koa’s"},
 {id:"editorial",name:"Island editorial",caption:"Oversized headline · restrained framing",palette:"teal",layout:"minimal",accent:"#03fff6",bg:"#101725",sample:"Meet me at Koa’s"},
 {id:"feature",name:"Live music feature",caption:"Artwork first · artist-focused",palette:"gold",layout:"stage",accent:"#e5c88d",bg:"#251b17",sample:"Live at Koa’s"},
 {id:"night",name:"After dark",caption:"High-contrast typography · club energy",palette:"violet",layout:"rhythm",accent:"#d2b7ff",bg:"#181529",sample:"After dark"},
 {id:"heritage",name:"Rust & Roses",caption:"Western-inspired borders · warm tones",palette:"rose",layout:"western",accent:"#f6c7a7",bg:"#28201d",sample:"Line dancing"}
];
function drawPoster(o){
 const {w,h,top,safeH,t,accent,secondary,title,when,detail}=o,look=$("poster-look").value;
 if(look==="classic")return false;
 const wide=w>h,story=h===1920, margin=w*.075, inner=w-2*margin, bottom=top+safeH, footer=story?112:95;
 const y0=top+10, end=bottom-footer-12, room=end-y0;
 const label=(str,x,y,ww,hh,size,color=accent)=>fitText(str,{x,y,w:ww,h:hh,size,min:18,family:brand.bodyFont,weight:"700",color});
 const textLayer=(id,str,x,y,ww,hh,size,color="#f5f2ee")=>{if(str)layerText(id,str,x,y,ww,hh,{size,min:19,color,weight:id==="title"?"800":"600",family:id==="title"?(look==="night"?"Arial, sans-serif":brand.headlineFont):brand.bodyFont});};
 const image=(x,y,ww,hh)=>{if(art)layerImage("art",art,x,y,ww,hh);else eventIllustration($("layout").value,x,y,ww,hh,accent,secondary);};
 const logoDraw=(x,y,ww,hh)=>layerImage("logo",logo,x,y,ww,hh);
 const rule=(x1,y,x2)=>{ctx.strokeStyle=secondary;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke();};
 if(look==="night"){ctx.save();ctx.globalAlpha=.20;ctx.strokeStyle=secondary;ctx.lineWidth=6;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(margin+i*30,y0+room*.13);ctx.lineTo(w-margin-i*30,end-room*.14);ctx.stroke();}ctx.restore();}
 if(look==="heritage"){ctx.save();ctx.strokeStyle=accent;ctx.globalAlpha=.65;ctx.lineWidth=2;ctx.strokeRect(margin-16,y0-6,inner+32,room+footer+12);ctx.strokeRect(margin-4,y0+6,inner+8,room+footer-12);ctx.restore();}
 if(wide){
  const gap=inner*.045,lw=inner*.46,rw=inner-lw-gap,left=margin,right=margin+lw+gap;
  const flip=look==="feature",tx=flip?margin+rw+gap:left,ax=flip?left:right;
  logoDraw(tx+lw*.30,y0,lw*.40,room*.12);
  label(t.tag||"LIVE AT KOA’S",tx+lw/2,y0+room*.14,lw,room*.06,26);
  textLayer("title",title||"Tonight at Koa’s",tx,y0+room*.23,lw,room*.25,110);
  textLayer("when",when,tx,y0+room*.50,lw,room*.14,40,accent);
  textLayer("details",detail,tx,y0+room*.67,lw,room*.26,35);
  image(ax,y0+room*.04,rw,room*.89);
 }else if(look==="feature"){
  logoDraw(w/2-inner*.19,y0,inner*.38,room*.11);
  label(t.tag||"LIVE AT KOA’S",w/2,y0+room*.12,inner,room*.06,story?30:24);
  image(margin,y0+room*.20,inner,room*.36);
  rule(margin,y0+room*.58,w-margin);
  textLayer("title",title||"Tonight at Koa’s",margin,y0+room*.60,inner,room*.17,story?100:76);
  textLayer("when",when,margin,y0+room*.78,inner,room*.09,story?39:32,accent);
  textLayer("details",detail,margin,y0+room*.88,inner,room*.12,story?34:26);
 }else{
  const night=look==="night",heritage=look==="heritage";
  logoDraw(w/2-inner*.20,y0,inner*.40,room*.11);
  label(t.tag||"MEET ME AT KOA’S",w/2,y0+room*.13,inner,room*.06,story?30:24);
  textLayer("title",title||"Tonight at Koa’s",margin,y0+room*.21,inner,room*.21,story?(night?122:110):(night?94:82));
  textLayer("when",when,margin,y0+room*.43,inner,room*.10,story?43:32,accent);
  if(heritage)rule(margin+inner*.16,y0+room*.54,w-margin-inner*.16);
  image(margin+(night?0:inner*.035),y0+room*.55,inner*(night?1:.93),room*.28);
  textLayer("details",detail,margin,y0+room*.85,inner,room*.15,story?36:28);
 }
 rule(margin,bottom-footer,w-margin);
 label(brand.address+" · "+brand.age,w/2,bottom-footer+14,inner,42,32);
 label(brand.handle,w/2,bottom-footer+56,inner,38,26,"#f5f2ee");
 return true;
}
function renderCollections(){
 const host=$("poster-collections");host.replaceChildren();
 for(const p of looks){const b=document.createElement("button");b.type="button";b.className="collection-card";b.dataset.look=p.id;const thumb=document.createElement("div");thumb.className="collection-art look-"+p.id;const mark=document.createElement("span");mark.className="collection-mark";mark.textContent="KOA’S LOUNGE";const head=document.createElement("strong");head.textContent=p.sample;const deco=document.createElement("span");deco.className="collection-decoration";deco.setAttribute("aria-hidden","true");const tail=document.createElement("small");tail.textContent="PĀHOA · HAWAIʻI";thumb.append(mark,head,deco,tail);const name=document.createElement("strong");name.textContent=p.name;const desc=document.createElement("small");desc.textContent=p.caption;b.append(thumb,name,desc);b.onclick=()=>chooseLook(p.id);host.append(b);}
 updateSelection();
}
function updateSelection(){for(const b of $("poster-collections").querySelectorAll("button")){const active=b.dataset.look===$("poster-look").value;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));}}
function chooseLook(id){const p=looks.find(x=>x.id===id);if(!p)return;$("poster-look").value=id;if(p.palette)$("palette").value=p.palette;if(p.layout)$("layout").value=p.layout;window.koaEditor?.resetPositions();layerOffsets={};render();window.koaEditor?.mark();updateSelection();text($("collection-note"),p.name+" selected. Event content is unchanged.");}
const shell=$("studio-shell"),tabs=$("studio-tabs"),topbar=$("studio-topbar");
let open=false,focusBefore=null;
function tab(id){shell.dataset.tab=id;for(const b of tabs.querySelectorAll("[data-studio-tab]")){const active=b.dataset.studioTab===id;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));}}
function studio(opening){if(open===opening)return;open=opening;if(open){focusBefore=document.activeElement;shell.classList.add("studio-full");document.body.classList.add("studio-active");topbar.hidden=false;tabs.hidden=false;tab("preview");shell.setAttribute("aria-label","Full-screen design studio");$("studio-close").focus();}else{shell.classList.remove("studio-full");document.body.classList.remove("studio-active");topbar.hidden=true;tabs.hidden=true;focusBefore?.focus();}render();sync();}
function sync(){const dims=sizeMap[$("format").value]||sizeMap.story;text($("studio-size"),dims.join(" × ")+" · "+$("poster-look").selectedOptions[0]?.textContent);$("studio-export").disabled=$("download").disabled;$("studio-undo").disabled=$("undo-design").disabled;$("studio-redo").disabled=$("redo-design").disabled;updateSelection();}
$("studio-open").onclick=()=>studio(true);$("studio-close").onclick=()=>studio(false);$("studio-export").onclick=()=>$("download").click();$("studio-undo").onclick=()=>{$("undo-design").click();sync()};$("studio-redo").onclick=()=>{$("redo-design").click();sync()};
for(const b of tabs.querySelectorAll("[data-studio-tab]"))b.onclick=()=>tab(b.dataset.studioTab);
$("poster-look").onchange=()=>chooseLook($("poster-look").value);
document.addEventListener("keydown",e=>{if(!open)return;if(e.key==="Escape"){e.preventDefault();studio(false);return;}const el=e.target;if(el?.matches?.("input,textarea,select,[contenteditable=true]"))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();$(e.shiftKey?"redo-design":"undo-design").click();sync();}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="y"){e.preventDefault();$("redo-design").click();sync();}else if(e.key.startsWith("Arrow")){const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},d=dirs[e.key];if(d){e.preventDefault();const scale=e.shiftKey?.015:.004;moveLayer($("move-layer").value,d[0]*scale,d[1]*scale);window.koaEditor?.mark();sync();}}});
document.addEventListener("click",()=>{if(open)queueMicrotask(sync);});window.addEventListener("koas-hub-ready",sync);
window.koaStudio={drawPoster,sync,chooseLook};
renderCollections();sync();
})();
