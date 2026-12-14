"use strict";
const $ = id => document.getElementById(id);
const zone = "Pacific/Honolulu";
const brand=window.KOAS_BRAND, templates=brand.templates, palettes=brand.palettes, storageKey="koas.social.presets.v1";
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
let overrides={};try{const raw=JSON.parse(localStorage.getItem(storageKey)||"{}");if(raw&&typeof raw==="object"){for(const t of templates){const p=raw[t.id];if(p&&own(palettes,p.palette)&&["minimal","western","cards","rhythm","pool","stage"].includes(p.style)){overrides[t.id]={palette:p.palette,style:p.style,title:String(p.title||t.title).slice(0,140),details:String(p.details||"").slice(0,220)};}}}}catch{}
function addOption(el,value,label){const o=document.createElement("option");o.value=value;o.textContent=label;el.append(o);}
for(const t of templates)addOption($("template"),t.id,t.label);
for(const [id,p] of Object.entries(palettes))addOption($("palette"),id,p.label);
$("template").value="special";$("palette").value="teal";
for(const [key,value] of [["navy","#101725"],["teal","#03fff6"],["aqua","#00cfc8"],["violet","#b788ff"]]){const el=document.createElement("span");el.className="swatch "+key;el.textContent=value;$("swatches").append(el);}
function matchTemplate(title){const composite=templates.find(t=>t.id==="happy");if(composite&&new RegExp(composite.match,"i").test(title))return composite;return templates.find(t=>t.match&&new RegExp(t.match,"i").test(title))||templates[templates.length-1];}
function applyTemplate(id,keepTitle=false){const t=templates.find(t=>t.id===id)||templates[templates.length-1];const p=overrides[t.id]||t;$("template").value=t.id;$("palette").value=p.palette;$("layout").value=p.style;if(!keepTitle){$("title").value=p.title;$("when").value=t.when||"";}$("details").value=(keepTitle?t.details:(p.details||t.details))||"";return t;}
function savePresets(){try{localStorage.setItem(storageKey,JSON.stringify(overrides));text($("preset-status"),"Preset saved on this browser.");}catch{text($("preset-status"),"Browser storage unavailable; changes apply only to this session.");}}

const dateFmt = new Intl.DateTimeFormat("en-US",{weekday:"long",month:"long",day:"numeric",timeZone:zone});
const timeFmt = new Intl.DateTimeFormat("en-US",{hour:"numeric",minute:"2-digit",timeZone:zone});
const dayFmt = new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:zone});
const canvas=$("canvas"), ctx=canvas.getContext("2d");
let events=[], selected=null, art=null, logo=null, drawVersion=0, busy=false, uploadVersion=0, artworkName="", layerOffsets={}, layerRects={}, activeDrag=null;
const controls=["mode","format","title","when","details","palette","layout"];
const sizeMap={story:[1080,1920],feed:[1080,1350],square:[1080,1080]};
function parseLocal(value){if(typeof value!=="string"||!value.trim())return null;const iso=value.trim().replace(/(\.\d{3})\d+/,"$1");const d=new Date(/(?:Z|[+-]\d\d:\d\d)$/i.test(iso)?iso:iso+"-10:00");return Number.isNaN(d.getTime())?null:d;}
function eventWhen(e){const s=parseLocal(e.start),end=parseLocal(e.end);if(!s)return "";let result=dateFmt.format(s)+" · "+timeFmt.format(s);if(end)result+=" – "+(dayFmt.format(s)===dayFmt.format(end)?"":dateFmt.format(end)+" · ")+timeFmt.format(end);return result+" HST";}
function text(el,value){el.textContent=value;}
function loadImage(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error("Unable to load image"));i.src=src;});}
function fileImage(file){if(!file||!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>20*1024*1024)throw new Error("Choose a JPEG, PNG or WebP under 20 MB.");return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(Error("Unable to read artwork"));reader.onload=()=>loadImage(reader.result).then(resolve,reject);reader.readAsDataURL(file);});}
function safeImageUrl(url){try{const p=new URL(url,location.origin);return p.origin===location.origin&&p.protocol==="https:"?p.href:null;}catch{return null;}}
function displayEvents(){const q=$("search").value.toLowerCase().trim();$("events").replaceChildren();const visible=events.filter(e=>String(e.title).toLowerCase().includes(q));if(!visible.length){const p=document.createElement("p");p.className="muted";p.textContent="No matching upcoming events."; $("events").append(p);return;}for(const e of visible){const b=document.createElement("button");b.className="event"+(e===selected?" selected":"");b.type="button";const t=document.createElement("time"),name=document.createElement("b"),loc=document.createElement("small");text(t,eventWhen(e));text(name,e.title||"Untitled event");text(loc,e.location||"Koa's Lounge");b.append(t,name,loc);b.onclick=()=>chooseEvent(e);$("events").append(b);}}
async function refresh(){if(busy)return;busy=true;$("refresh").disabled=true;text($("calendar-state"),"Syncing…");try{const r=await fetch("/.netlify/functions/office365-events",{cache:"no-store",headers:{Accept:"application/json"},credentials:"same-origin"});if(!r.ok)throw Error("Calendar service unavailable ("+r.status+")");const data=await r.json();if(!Array.isArray(data.events))throw Error("Calendar response did not contain events");events=data.events.filter(e=>e&&parseLocal(e.start)&&((parseLocal(e.end)||parseLocal(e.start)).getTime()>Date.now())).sort((a,b)=>parseLocal(a.start)-parseLocal(b.start));text($("event-count"),String(events.length));text($("calendar-state"),"Live calendar connected");displayEvents();window.dispatchEvent(new Event("koas-calendar-updated"));}catch(e){text($("calendar-state"),"Calendar unavailable");text($("event-count"),"—");events=[];window.dispatchEvent(new Event("koas-calendar-updated"));$("events").replaceChildren();const p=document.createElement("p");p.textContent=e.message;p.className="muted";$("events").append(p);}finally{busy=false;$("refresh").disabled=false;}}
async function chooseEvent(e){uploadVersion++;layerOffsets={};setLayer($("move-layer").value);selected=e;$("mode").value="event";$("title").value=String(e.title||"").trim().slice(0,140);$("when").value=eventWhen(e).slice(0,100);$("details").value="";applyTemplate(matchTemplate(e.title||"").id,true);$("art").value="";art=null;displayEvents();render();caption();const template=templates.find(t=>t.id===$("template").value);await loadTemplateArtwork(e.imageUrl||template?.art||"",e.imageUrl?template?.art:"");}
async function loadTemplateArtwork(src,fallback=""){const v=++uploadVersion;art=null;artworkName="";render();for(const candidate of [src,fallback]){if(!candidate)continue;const url=safeImageUrl(candidate);if(!url)continue;try{const img=await loadImage(url);if(v!==uploadVersion)return;art=img;artworkName=candidate;render();return;}catch{}}}
function fitImage(img,x,y,w,h){if(!img)return;const iw=img.naturalWidth,ih=img.naturalHeight;if(!iw||!ih)return;const scale=Math.min(w/iw,h/ih);const dw=iw*scale,dh=ih*scale;ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);}
function lines(str,maxWidth){const out=[];for(const para of String(str).split(/\n/)){let line="";for(const word of para.split(/\s+/).filter(Boolean)){if(ctx.measureText(word).width>maxWidth){if(line){out.push(line);line="";}let part="";for(const ch of word){if(part&&ctx.measureText(part+ch).width>maxWidth){out.push(part);part=ch;}else part+=ch;}line=part;continue;}const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>maxWidth){out.push(line);line=word;}else line=next;}if(line)out.push(line);}return out;}
function fitText(str,opts){const {x,y,w,h,size,min,weight="700",family=brand.headlineFont,color="#f5f2ee",lineHeight=1.12}=opts;if(!str.trim())return 0;let n=size,ls;for(;n>=min;n-=2){ctx.font=weight+" "+n+"px "+family;ls=lines(str,w);if(ls.length*n*lineHeight<=h)break;}if(n<min){n=min;ctx.font=weight+" "+n+"px "+family;ls=lines(str,w);}const step=n*lineHeight;if(ls.length*step>h)throw Error("Text is too long for this layout. Shorten the headline or details.");ctx.textAlign="center";ctx.textBaseline="top";ctx.fillStyle=color;ls.forEach((l,i)=>ctx.fillText(l,x,y+i*step));return ls.length*step;}
function drawMotif(style,w,h,accent,top,safeH){ctx.save();ctx.globalAlpha=.16;ctx.strokeStyle=accent;ctx.lineWidth=3;const cx=w/2,cy=top+safeH/2;function line(x,y,x2,y2){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();}function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();}if(style==="western"){ctx.strokeRect(76,top+4,w-152,safeH-8);for(const x of [110,w-110]){for(const y of [top+38,top+safeH-38]){line(x-14,y,x+14,y);line(x,y-14,x,y+14);}}}else if(style==="cards"){for(let i=0;i<4;i++){ctx.save();ctx.translate(i%2? w-85:85,top+85+Math.floor(i/2)*(safeH-170));ctx.rotate(i%2?.25:-.25);ctx.strokeRect(-40,-62,80,124);ctx.strokeRect(-30,-51,60,102);ctx.restore();}}else if(style==="rhythm"){for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,cy+90*i-180);ctx.bezierCurveTo(w*.35,cy-160+90*i,w*.65,cy+160+90*i,w,cy-60+90*i);ctx.stroke();}}else if(style==="pool"){for(let i=0;i<3;i++){circle(90+32*i,top+80+44*i,29);circle(w-90-32*i,top+safeH-80-44*i,29);}}else if(style==="stage"){for(let i=0;i<4;i++){line(0,top+24+i*20,cx,cy+safeH*.2);line(w,top+24+i*20,cx,cy+safeH*.2);}}ctx.restore();}
function layerBox(id,x,y,w,h){
 const p=layerOffsets[id]||{x:0,y:0,scale:1}, s=p.scale||1, sw=w*s, sh=h*s;
 const bx=Math.max(0,Math.min(canvas.width-sw,x+(w-sw)/2+p.x*canvas.width)),by=Math.max(0,Math.min(canvas.height-sh,y+(h-sh)/2+p.y*canvas.height));
 const box={x:bx,y:by,w:Math.min(canvas.width,sw),h:Math.min(canvas.height,sh)};layerRects[id]=box;return box;
}
function layerText(id,str,x,y,w,h,opts){const b=layerBox(id,x,y,w,h);const scale=layerOffsets[id]?.scale||1;return fitText(str,{...opts,x:b.x+b.w/2,y:b.y,w:b.w,h:b.h,size:Math.round(opts.size*scale),min:Math.max(18,Math.round(opts.min*scale))});}
function layerImage(id,img,x,y,w,h){const b=layerBox(id,x,y,w,h);fitImage(img,b.x,b.y,b.w,b.h);}
function eventIllustration(style,x,y,w,h,accent,secondary){
 const b=layerBox("art",x,y,w,h);if(b.h<35)return;
 ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2);const s=Math.min(b.w/320,b.h/220);ctx.scale(s,s);ctx.lineWidth=4;ctx.strokeStyle=accent;ctx.fillStyle=secondary;ctx.lineCap="round";ctx.lineJoin="round";
 function circle(a,b,r,fill=false){ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);if(fill)ctx.fill();else ctx.stroke();}
 function line(a,b,c,d){ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();}
 ctx.globalAlpha=.22;circle(0,0,105);circle(0,0,90);ctx.globalAlpha=.9;
 if(style==="western"){ctx.beginPath();ctx.moveTo(-95,-70);ctx.lineTo(-35,-70);ctx.lineTo(-35,10);ctx.quadraticCurveTo(-10,38,65,38);ctx.quadraticCurveTo(102,38,103,66);ctx.lineTo(103,78);ctx.lineTo(-95,78);ctx.closePath();ctx.stroke();line(-96,55,99,55);line(-72,-47,-50,-47);for(let i=0;i<3;i++)line(-71+i*9,-36,-50+i*4,-21);}
 else if(style==="pool"){circle(-48,2,60,true);circle(45,18,55);ctx.fillStyle="#f5f2ee";circle(-48,2,24,true);ctx.fillStyle="#102020";ctx.font="700 27px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("8",-48,2);line(-111,80,105,-85);}
 else if(style==="cards"){ctx.save();ctx.rotate(-.17);ctx.strokeRect(-90,-76,100,145);ctx.restore();ctx.save();ctx.rotate(.15);ctx.strokeRect(-8,-76,100,145);ctx.fillStyle=accent;ctx.font="700 74px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("?",43,-3);ctx.restore();}
 else if(style==="stage"){ctx.beginPath();ctx.roundRect(-26,-78,52,111,26);ctx.stroke();for(let j=0;j<3;j++)line(-15,-56+j*15,15,-56+j*15);ctx.beginPath();ctx.arc(0,0,44,0,Math.PI);ctx.stroke();line(0,44,0,77);line(-35,77,35,77);}
 else if(style==="rhythm"){circle(0,0,75);circle(0,0,50);circle(0,0,25);for(let i=0;i<4;i++){const a=i*Math.PI/2+.35;line(Math.cos(a)*35,Math.sin(a)*35,Math.cos(a)*67,Math.sin(a)*67);}circle(0,0,7,true);}
 else {ctx.beginPath();ctx.moveTo(0,-85);ctx.lineTo(22,-22);ctx.lineTo(85,0);ctx.lineTo(22,22);ctx.lineTo(0,85);ctx.lineTo(-22,22);ctx.lineTo(-85,0);ctx.lineTo(-22,-22);ctx.closePath();ctx.stroke();circle(0,0,37);}
 ctx.restore();
}
function render(){
 drawVersion++;layerRects={};const [w,h]=sizeMap[$("format").value]||sizeMap.story;canvas.width=w;canvas.height=h;const story=h===1920,artwork=$("mode").value==="artwork",pal=palettes[$("palette").value]||palettes.teal,t=templates.find(t=>t.id===$("template").value)||templates[templates.length-1],accent=pal.accent,secondary=pal.secondary,title=$("title").value.trim(),when=$("when").value.trim(),detail=$("details").value.trim();const top=story?235:55,bottom=story?330:55,safeH=h-top-bottom;
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,pal.base);g.addColorStop(.55,pal.mid);g.addColorStop(1,pal.end);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);drawMotif($("layout").value,w,h,secondary,top,safeH);
 ctx.strokeStyle=accent;ctx.globalAlpha=.55;ctx.lineWidth=2;ctx.strokeRect(54,top-22,w-108,safeH+44);ctx.globalAlpha=1;
 try{
 if(artwork){if(!art)throw Error("Upload or select an original feed graphic.");layerImage("art",art,70,top+5,w-140,safeH-112);if(logo)layerImage("logo",logo,w/2-110,top+safeH-90,220,82);}
 else{
 if(!logo)throw Error("Original logo could not be loaded. Try refreshing.");
 const logoH=story?145:96,tagH=story?42:30;layerImage("logo",logo,w/2-205,top+4,410,logoH);
 let y=top+logoH+12;
 fitText(t.tag||"MEET ME AT KOA’S",{x:w/2,y,w:w-160,h:tagH,size:story?30:24,min:18,weight:"800",family:brand.bodyFont,color:accent});y+=tagH+9;
 const titleH=story?205:155;const titleUsed=layerText("title",title||"Tonight at Koa’s",82,y,w-164,titleH,{size:story?108:82,min:30,color:"#f5f2ee"});y+=titleUsed+16;
 if(when){const n=layerText("when",when,90,y,w-180,story?105:85,{size:story?43:35,min:22,weight:"700",family:brand.bodyFont,color:accent});y+=n+16;}
 const footerH=story?120:104,endY=top+safeH-footerH;const detailsH=detail?(story?148:90):0;const visualH=endY-y-detailsH-25;
 if(visualH<40)throw Error("Not enough room. Shorten the headline or select Story format.");
 if(art)layerImage("art",art,88,y,w-176,visualH);else eventIllustration($("layout").value,88,y,w-176,visualH,accent,secondary);
 if(detail)layerText("details",detail,95,endY-detailsH-6,w-190,detailsH,{size:story?41:31,min:20,weight:"600",family:brand.bodyFont});
 ctx.strokeStyle=secondary;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(150,endY+6);ctx.lineTo(w-150,endY+6);ctx.stroke();
 fitText(brand.address+" · "+brand.age,{x:w/2,y:endY+17,w:w-160,h:45,size:32,min:23,weight:"600",family:brand.bodyFont,color:accent});
 fitText(brand.handle,{x:w/2,y:endY+62,w:w-160,h:39,size:28,min:20,weight:"600",family:brand.bodyFont});
 }
 $("download").disabled=false;text($("render-status"),w+" × "+h+" JPEG · ready to export"+(art?" · original artwork":" · illustrated layout"));
 }catch(e){$("download").disabled=true;text($("render-status"),e.message);}
}
function pointOnCanvas(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
function setLayer(id){$("move-layer").value=id;$("layer-scale").value=Math.round((layerOffsets[id]?.scale||1)*100);}
function moveLayer(id,dx,dy){const p=layerOffsets[id]||{x:0,y:0,scale:1};layerOffsets[id]={...p,x:Math.max(-.45,Math.min(.45,p.x+dx)),y:Math.max(-.45,Math.min(.45,p.y+dy))};render();}
canvas.addEventListener("pointerdown",e=>{if($("download").disabled)return;const p=pointOnCanvas(e),ids=["logo","details","when","title","art"];const id=ids.find(k=>{const b=layerRects[k];return b&&p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;});if(!id)return;e.preventDefault();setLayer(id);activeDrag={id,x:p.x,y:p.y,pointer:e.pointerId};canvas.setPointerCapture?.(e.pointerId);});
canvas.addEventListener("pointermove",e=>{if(!activeDrag||activeDrag.pointer!==e.pointerId)return;const p=pointOnCanvas(e);moveLayer(activeDrag.id,(p.x-activeDrag.x)/canvas.width,(p.y-activeDrag.y)/canvas.height);activeDrag.x=p.x;activeDrag.y=p.y;});
for(const name of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(name,()=>{activeDrag=null;});
$("move-layer").onchange=()=>setLayer($("move-layer").value);
$("layer-scale").oninput=()=>{const id=$("move-layer").value,p=layerOffsets[id]||{x:0,y:0};layerOffsets[id]={...p,scale:Number($("layer-scale").value)/100};render();};
for(const b of document.querySelectorAll("[data-nudge]"))b.onclick=()=>{const [x,y]=b.dataset.nudge.split(",").map(Number);moveLayer($("move-layer").value,x*.012,y*.012);};
$("reset-layout").onclick=()=>{layerOffsets={};setLayer($("move-layer").value);render();};
function caption(){const t=$("title").value.trim(),when=$("when").value.trim(),detail=$("details").value.trim();$("caption").value=[t,when,detail,"Join us at Koa’s Lounge in Pāhoa.","15-2929 Pāhoa Village Road · 21+ · @koaslounge"].filter(Boolean).join("\n\n");}
$("template").onchange=()=>{selected=null;layerOffsets={};setLayer($("move-layer").value);const t=applyTemplate($("template").value);$("mode").value="event";$("art").value="";displayEvents();caption();loadTemplateArtwork(t.art||"");};
$("save-template").onclick=()=>{const id=$("template").value;if(!templates.some(t=>t.id===id))return;overrides[id]={title:$("title").value,palette:$("palette").value,style:$("layout").value,details:$("details").value};savePresets();};
$("reset-template").onclick=()=>{delete overrides[$("template").value];savePresets();layerOffsets={};setLayer($("move-layer").value);const t=applyTemplate($("template").value,!!selected);caption();loadTemplateArtwork(selected?.imageUrl||t.art||"",t.art||"");text($("preset-status"),"Built-in preset restored.");};
for(const id of controls){$(id).addEventListener("input",()=>{render();if(["title","when","details"].includes(id))caption();});}
$("art").addEventListener("change",async()=>{const f=$("art").files[0];if(!f)return;const v=++uploadVersion;try{const img=await fileImage(f);if(v===uploadVersion){art=img;artworkName=f.name;render();}}catch(e){if(v===uploadVersion){text($("render-status"),e.message);$("art").value="";}}});$("clear-art").onclick=()=>{uploadVersion++;art=null;artworkName="";$("art").value="";render();};
$("download").onclick=()=>{if($("download").disabled)return;const formatAtExport=$("format").value,titleAtExport=$("title").value;canvas.toBlob(b=>{if(!b){text($("render-status"),"Export failed. Try a different image.");return;}const url=URL.createObjectURL(b),a=document.createElement("a");a.href=url;a.download="koas-"+(titleAtExport.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,50)||"social")+("-"+formatAtExport)+".jpg";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},"image/jpeg",.93);};
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("caption").value);text($("copy-status"),"Caption copied.");}catch{$("caption").focus();$("caption").select();text($("copy-status"),"Select Copy to copy the highlighted caption.");}};
$("search").oninput=displayEvents;$("refresh").onclick=refresh;
(async()=>{try{const r=await fetch("/.netlify/functions/payroll-admin?op=me&t="+Date.now(),{cache:"no-store",credentials:"same-origin"});if(!r.ok)throw Error("Sign in through your existing Admin account to open the studio.");const session=await r.json();if(session?.authenticated!==true||session.error)throw Error("Administrator session could not be verified.");$("gate").hidden=true;$("hub").hidden=false;try{logo=await loadImage(brand.logo);}catch{}applyTemplate("special");render();caption();await refresh();window.dispatchEvent(new Event("koas-hub-ready"));}catch(e){text($("gate-msg"),e.message||"Unable to verify administrator session.");}})();