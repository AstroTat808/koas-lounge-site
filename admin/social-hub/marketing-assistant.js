"use strict";
(()=>{
const DAY=86400000;
function analyze(now=Date.now()){
 const suggestions=[];
 for(const event of events){
  const start=parseLocal(event.start);
  if(!start||start.getTime()<=now)continue;
  const hours=(start.getTime()-now)/3600000;
  if(hours>14*24)continue;
  const eventDay=hstKey(start),today=hstKey(new Date(now));
  const template=matchTemplate(event.title||"");
  const related=kinds.map(k=>({kind:k,date:addDay(eventDay,-k.before),id:JSON.stringify([event.title,event.start,event.end,event.imageUrl||"",event.description||"",k.id])}));
  const approved=related.filter(k=>approvals[k.id]?.assetId);
  const due=related.filter(k=>k.date<=today&&!approvals[k.id]?.assetId);
  const upcoming=related.filter(k=>k.date>=today&&!approvals[k.id]?.assetId);
  let score=hours<=24?45:hours<=72?30:hours<=168?15:5;
  const reasons=[];
  if(hours<=24)reasons.push("Event starts within 24 hours.");else if(hours<=72)reasons.push("Event starts within three days.");else reasons.push("Event is within the next two weeks.");
  if(!approved.length){score+=25;reasons.push("No approved promotion recorded on this device.");}
  if(due.length){score+=Math.min(30,due.length*15);reasons.push(due.length+" promotional stage(s) due or overdue without local approval.");}
  if(!event.imageUrl&&!template.art){score+=10;reasons.push("No event-specific artwork attached; add a performer photo or original flyer.");}
  if(["band","dj","special"].includes(template.id)){score+=8;reasons.push("Rotating or special-event lineup benefits from event-specific promotion.");}
  if(/\$\s*\d|cover|tickets|admission/i.test(event.description||"")){score+=7;reasons.push("Possible ticket or cover-charge details; verify promotional copy.");}
  if(approved.length===3){score=Math.max(0,score-35);reasons.push("All three promotion stages have local approval records.");}
  const signal=window.koaPerformance?.weekdaySignal(eventDay);
  if(signal&&signal.delta<=-15){score+=10;reasons.push("Most recent imported "+new Intl.DateTimeFormat("en-US",{weekday:"long",timeZone:"UTC"}).format(new Date(signal.lastDate+"T12:00:00Z"))+" ("+signal.lastDate+") had net sales "+Math.abs(signal.delta).toFixed(1)+"% below the median of "+signal.count+" earlier matching weekdays. Consider additional promotion; this is not attribution to an event.");}
  const actionStage=(due.length?due[due.length-1]:upcoming[0])||null;
  suggestions.push({event,hours,score:Math.min(100,score),reasons,stage:actionStage});
 }
 return suggestions.sort((a,b)=>b.score-a.score||a.hours-b.hours);
}
function renderAssistant(){
 const list=$("assistant-list");list.replaceChildren();
 const ranked=analyze();
 if(!ranked.length){list.append(node("p","muted","No upcoming events in the next 14 days. Refresh the calendar to update recommendations."));}
 for(const item of ranked.slice(0,12)){
  const card=node("article","assistant-card");
  const priority=item.score>=70?"High priority":item.score>=40?"Plan soon":"Monitor";
  card.append(node("span","priority "+(item.score>=70?"":item.score>=40?"normal":"low"),priority+" · "+item.score+"/100"),node("h3","",item.event.title||"Event"),node("p","",eventWhen(item.event)));
  for(const reason of item.reasons)card.append(node("p","",reason));
  const button=action(item.stage?"Prepare "+item.stage.kind.label.toLowerCase():"Open event in studio",async()=>{
   if(item.stage&&item.stage.date>=hstKey(new Date()))await openReview({id:item.stage.id,e:item.event,date:item.stage.date,kind:item.stage.kind});
   else{await chooseEvent(item.event);$("format").value=item.stage?.kind.format||"story";render();caption();$("canvas").scrollIntoView({block:"center",behavior:"smooth"});}
  });card.append(button);list.append(card);
 }
 text($("assistant-status"),ranked.length+" upcoming event(s) assessed. Uses the calendar, local approvals and available imported weekday sales signals; no automatic posting, causal attribution or sales predictions.");
}
$("assistant-refresh").onclick=renderAssistant;
window.addEventListener("koas-calendar-updated",renderAssistant);
window.addEventListener("koas-hub-ready",renderAssistant);
$("approve-draft").addEventListener("click",()=>{});
if(!$("hub").hidden)renderAssistant();
window.koaMarketingAssistant={analyze,render:renderAssistant};
})();
