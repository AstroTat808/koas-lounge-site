import { authorize, settings, connection, usageStatus, reserveJob, json, uuid, month, MODEL } from "../lib/social-image-engine.mjs";
export default async function handler(req,context){
 if(!["GET","POST"].includes(req.method))return json({error:"Method not allowed."},405);
 try{
  if(!await authorize(req,context))return json({error:"Administrator session required on the production domain."},401);
  const c=settings();
  if(req.method==="GET"){
   if(!c.db)return json({enabled:false,ledgerConnected:false,model:MODEL,month:month(),limitCents:c.limit,reserveCents:c.reserve,reservedCents:null,estimatedCents:null,requests:null,completed:null,jobs:[],message:"Dedicated database not configured. Generation is disabled."});
   const s=await usageStatus(connection(c),c);return json({...s,message:c.enabled?"Ready for explicit generation requests.":!c.key?"OpenAI API key is not configured. Generation is disabled.":"Generation disabled until explicitly enabled within the spending allowance."});
  }
  if(!c.enabled)return json({error:"Generation disabled; configure database, API key and spending limits first."},409);
  const raw=await req.text();if(raw.length>12000)return json({error:"Prompt too long."},413);
  let b;try{b=JSON.parse(raw);}catch{return json({error:"Invalid request."},400);}
  const prompt=String(b.prompt||"").trim(),title=String(b.title||"Artwork").trim().slice(0,80),size=b.size;
  if(!uuid(b.id)||!prompt||prompt.length>2500||!["1024x1536","1024x1024","1536x1024"].includes(size))return json({error:"Invalid generation request."},400);
  const job=await reserveJob(connection(c),c,{id:b.id,prompt,title,size});
  if(!job)return json({error:"Monthly reservation limit reached. No API request was sent."},409);
  return json({job},201);
 }catch(e){console.error("Social image API unavailable",e?.name||"Error");return json({error:"Image ledger unavailable. No new generation can be authorized."},503);}
}