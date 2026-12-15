"use strict";
(()=>{
const key="koas.social.performance.v1",maxRows=2000;
let data={sales:{},social:{}};
try{const saved=JSON.parse(localStorage.getItem(key)||"null");if(saved&&saved.sales&&saved.social)data=saved;}catch{}
const money=v=>v==null?"—":new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(v);
const fmt=v=>v==null?"—":Number(v).toLocaleString("en-US");
const percent=v=>v==null?"—":(v>0?"+":"")+v.toFixed(1)+"%";
const today=()=>hstKey(new Date());
function parseCsv(raw){
 if(typeof raw!=="string"||raw.length>2*1024*1024)throw Error("Use a CSV under 2 MB.");
 raw=raw.replace(/^\uFEFF/,"");const rows=[];let row=[],field="",quoted=false,closed=false;
 const push=()=>{row.push(field);field="";closed=false;};
 const end=()=>{push();if(row.some(v=>v.trim()))rows.push(row);row=[];if(rows.length>maxRows+1)throw Error("Maximum 2,000 rows per import.");};
 for(let i=0;i<raw.length;i++){const c=raw[i];if(quoted){if(c==='"'){if(raw[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
 if(c==='"'&&!field&&!closed){quoted=true;continue;}
 if(c===","){push();continue;}
 if(c==="\n"||c==="\r"){if(c==="\r"&&raw[i+1]==="\n")i++;end();continue;}
 if(closed){if(c===" "||c==="\t")continue;throw Error("Unexpected characters after a quoted CSV cell.");}
 if(c==='"')throw Error("Invalid CSV quotation.");field+=c;
 }
 if(quoted)throw Error("Unclosed quoted CSV cell.");
 if(field||row.length||closed)end();
 if(rows.length<2)throw Error("CSV needs a header and at least one data row.");
 return rows;
}
const norm=s=>s.trim().toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");
function dateValue(v){const s=String(v||"").trim();let d=s;if(/^\d{8}$/.test(s))d=s.slice(0,4)+"-"+s.slice(4,6)+"-"+s.slice(6);else if(/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)){const [m,day,y]=s.split("/");d=y+"-"+m.padStart(2,"0")+"-"+day.padStart(2,"0");}if(!/^\d{4}-\d{2}-\d{2}$/.test(d))throw Error("Use YYYY-MM-DD business dates.");const test=new Date(d+"T12:00:00Z");if(!Number.isFinite(test.getTime())||test.toISOString().slice(0,10)!==d)throw Error("Invalid calendar date: "+s);if(d>=today())throw Error("Import completed dates only; today and future dates are excluded.");return d;}
function num(v,{optional=false,integer=false,negative=false}={}){let s=String(v??"").trim();if(!s||s==="—"||/^n\/a$/i.test(s)){if(optional)return null;throw Error("Required numeric field is missing.");}if(/^\(.+\)$/.test(s))s="-"+s.slice(1,-1);s=s.replace(/^\$/,"").replace(/^-\$/,"-");if(!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s))throw Error("Invalid numeric field: "+v);const n=Number(s.replace(/,/g,""));if(!Number.isFinite(n)||Math.abs(n)>1e9||(!negative&&n<0)||(integer&&!Number.isInteger(n)))throw Error("Invalid numeric field: "+v);return n;}
function normalize(raw,kind){
 const [header,...rows]=parseCsv(raw);const keys=header.map(norm);if(new Set(keys).size!==keys.length)throw Error("Duplicate column headers.");
 const index=(names,required=true)=>{const i=keys.findIndex(k=>names.includes(k));if(i<0&&required)throw Error("Missing column: "+names[0]);return i;};
 const d=index(["business_date","date","business_day"]),seen=new Set(),out={};
 const sales=kind==="sales";
 const net=sales?index(["net_sales","net_sales_usd"]):-1,checks=sales?index(["checks","check_count","total_checks"],false):-1;
 const platform=!sales?index(["platform","network"]):-1,reach=!sales?index(["reach","account_reach"],false):-1,interactions=!sales?index(["interactions","content_interactions"],false):-1,count=!sales?index(["content_count","total_content","content"],false):-1;
 if(!sales&&reach<0&&interactions<0&&count<0)throw Error("Include at least one social metric: reach, interactions, content_count.");
 for(let i=0;i<rows.length;i++){const r=rows[i];try{if(r.length!==header.length)throw Error("Column count does not match header.");const date=dateValue(r[d]);let id=date,record;
 if(sales){record={date,netSales:Math.round(num(r[net],{negative:true})*100)/100,checks:num(r[checks],{optional:true,integer:true})};}
 else{const p=String(r[platform]).trim().toLowerCase();if(!["instagram","facebook"].includes(p))throw Error("Platform must be instagram or facebook.");id=date+"|"+p;record={date,platform:p,reach:num(r[reach],{optional:true,integer:true}),interactions:num(r[interactions],{optional:true,integer:true}),content:num(r[count],{optional:true,integer:true})};if([record.reach,record.interactions,record.content].every(v=>v==null))throw Error("At least one social metric is required.");}
 if(seen.has(id))throw Error("Duplicate date/platform; aggregate totals before importing.");seen.add(id);out[id]=record;
 }catch(e){throw Error("CSV row "+(i+2)+": "+e.message);}}
 return out;
}
function save(next){localStorage.setItem(key,JSON.stringify(next));data=next;}
function weekday(d){return new Date(d+"T12:00:00Z").getUTCDay();}
function median(a){if(!a.length)return null;const s=[...a].sort((x,y)=>x-y),i=Math.floor(s.length/2);return s.length%2?s[i]:(s[i-1]+s[i])/2;}
function baseline(date,sales=data.sales){const prior=Object.values(sales).filter(x=>x.date<date&&weekday(x.date)===weekday(date)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);return {count:prior.length,value:prior.length>=2?median(prior.map(x=>x.netSales)):null};}
function compare(date,sales=data.sales){const row=sales[date],b=baseline(date,sales);return {count:b.count,value:b.value,change:row&&b.value>0?100*(row.netSales-b.value)/b.value:null};}
function summarize(store=data){const dates=[...new Set([...Object.keys(store.sales),...Object.values(store.social).map(x=>x.date)])].sort().reverse();return dates.map(date=>{const sale=store.sales[date],ig=store.social[date+"|instagram"],fb=store.social[date+"|facebook"],both=ig?.content!=null&&fb?.content!=null;const content=both?ig.content+fb.content:ig?.content??fb?.content??null;return {date,sale,ig,fb,content,contentComplete:both,base:compare(date,store.sales)};});}
function pearson(pairs){if(pairs.length<7)return null;const n=pairs.length,meanX=pairs.reduce((s,p)=>s+p[0],0)/n,meanY=pairs.reduce((s,p)=>s+p[1],0)/n;let cov=0,x2=0,y2=0;for(const [x,y] of pairs){cov+=(x-meanX)*(y-meanY);x2+=(x-meanX)**2;y2+=(y-meanY)**2;}return x2&&y2?cov/Math.sqrt(x2*y2):null;}
function weekdaySignal(date){const rows=Object.values(data.sales).filter(x=>x.date<date&&weekday(x.date)===weekday(date)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);if(rows.length<3)return null;const last=rows[0],previous=median(rows.slice(1).map(x=>x.netSales));if(!(previous>0))return null;const delta=100*(last.netSales-previous)/previous;return {delta,lastDate:last.date,count:rows.length-1};}
function render(){
 const rows=summarize(),sales=rows.filter(x=>x.sale),matched=rows.filter(x=>x.sale&&(x.ig||x.fb)),host=$("performance-summary");host.replaceChildren();
 for(const [name,v] of [["Imported business days",sales.length],["Net sales (imported days)",sales.length?money(sales.reduce((s,r)=>s+r.sale.netSales,0)):"—"],["Days with social & sales",matched.length],["Weekday comparisons",sales.filter(r=>r.base.change!=null).length]]){const c=node("div","perf-kpi");c.append(node("small","muted",name),node("strong","",String(v)));host.append(c);}
 const insights=$("performance-insights");insights.replaceChildren();
 for(const p of ["ig","fb"]){const pairs=matched.filter(x=>x[p]?.reach!=null&&x.base.change!=null).map(x=>[x[p].reach,x.base.change]);const r=pearson(pairs);insights.append(node("p","muted",(p==="ig"?"Instagram":"Facebook")+": "+(r==null?"Insufficient varied, matched observations to estimate association ("+pairs.length+"; need at least 7).":"Reach vs weekday-adjusted sales association r = "+r.toFixed(2)+" across "+pairs.length+" matched dates. Not causal attribution.")));}
 insights.append(node("p","muted","Baseline: median of up to four earlier imported occurrences of the same weekday (minimum two). Missing metrics remain unknown; cross-platform reach is not summed. Check counts are not unique visitors."));
 const tbody=$("performance-rows");tbody.replaceChildren();for(const r of rows.slice(0,90)){const tr=node("tr");for(const v of [r.date,money(r.sale?.netSales),fmt(r.sale?.checks),fmt(r.ig?.reach),fmt(r.fb?.reach),r.content==null?"—":fmt(r.content)+(r.contentComplete?"":" (partial)"),percent(r.base.change)])tr.append(node("td","",String(v)));tbody.append(tr);}
 text($("performance-status"),rows.length?rows.length+" imported date(s) · stored on this browser only · no live sync.":"No imported data yet. Upload completed business-day totals and social activity.");
}
async function doImport(kind,id){const f=$(id).files[0];if(!f){text($("performance-status"),"Choose a CSV file.");return;}try{if(f.size>2*1024*1024)throw Error("File exceeds 2 MB.");const batch=normalize(await f.text(),kind);const next={...data,[kind]:{...data[kind],...batch}};save(next);$(id).value="";render();window.koaMarketingAssistant?.render();text($("performance-status"),Object.keys(batch).length+" aggregate rows imported. Matching dates replaced, not added twice. Stored on this device.");}catch(e){text($("performance-status"),e.message+" Existing data was not changed.");}}
function download(name,content){const u=URL.createObjectURL(new Blob([content],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
$("toast-import").onclick=()=>doImport("sales","toast-csv");$("social-import").onclick=()=>doImport("social","social-csv");
$("toast-template").onclick=()=>download("koas-toast-daily-format.csv","business_date,net_sales,checks\r\n");
$("social-template").onclick=()=>download("koas-social-daily-format.csv","date,platform,reach,interactions,content_count\r\n");
$("performance-refresh").onclick=()=>{render();window.koaMarketingAssistant?.render();};
$("performance-clear").onclick=()=>{if(!confirm("Clear imported sales and social data from this browser?"))return;try{save({sales:{},social:{}});render();window.koaMarketingAssistant?.render();}catch(e){text($("performance-status"),e.message);}};
window.koaPerformance={normalize,summarize,baseline,compare,pearson,weekdaySignal,render};
window.addEventListener("koas-hub-ready",render);if(!$("hub").hidden)render();
})();
