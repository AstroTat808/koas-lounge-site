import { neon } from "@neondatabase/serverless";
import { getStore } from "@netlify/blobs";
import payrollAdmin from "../functions/payroll-admin.mjs";
export const ORIGIN="https://koaslounge.com";
export const MODEL="gpt-image-2.6-flare";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow, noarchive"};
const env=k=>globalThis.Netlify?.env?.get(k)??process.env[k];
const int=(v,lo,hi,def)=>/^\d+$/.test(String(v??""))&&Number(v)>=lo&&Number(v)<=hi?Number(v):def;
export const uuid=v=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const month=()=>new Date().toISOString().slice(0,7);
export const json=(body,status=200)=>Response.json(body,{status,headers});
export function settings(){
 const rawLimit=env("SOCIAL_IMAGE_MONTHLY_LIMIT_CENTS");
 const limit=rawLimit==null?1000:int(rawLimit,0,100000,0);
 const reserve=int(env("SOCIAL_IMAGE_RESERVE_CENTS"),100,100000,100);
 const key=env("SOCIAL_OPENAI_API_KEY"),db=env("SOCIAL_DATABASE_URL");
 return {limit,reserve,key,db,enabled:env("SOCIAL_IMAGE_ENABLED")==="true"&&!!key&&!!db&&limit>=reserve};
}
export async function authorize(req,context){
 if(new URL(req.url).origin!==ORIGIN||(context?.deploy?.context&&context.deploy.context!=="production"))return false;
 if(req.method!=="GET"&&req.headers.get("origin")!==ORIGIN)return false;
 const cookie=req.headers.get("cookie");if(!cookie)return false;
 const r=await payrollAdmin(new Request(ORIGIN+"/.netlify/functions/payroll-admin?op=me",{headers:{cookie}}));
 if(!r.ok)return false;return (await r.json()).authenticated===true;
}
export function connection(c){return neon(c.db);}
export async function usageStatus(sql,c){
 const m=month();
 const rows=await sql`SELECT reserved_cents FROM social_image_months WHERE month_key=${m}`;
 const jobs=await sql`SELECT id,title,size,status,reserved_cents,estimated_cents,asset_id,error_message,created_at,updated_at FROM social_image_jobs WHERE month_key=${m} ORDER BY created_at DESC LIMIT 100`;
 const total=await sql`SELECT count(*)::int AS requests, count(*) FILTER (WHERE status='succeeded')::int AS completed, coalesce(sum(estimated_cents),0)::bigint AS estimated_cents FROM social_image_jobs WHERE month_key=${m}`;
 return {month:m,ledgerConnected:true,enabled:c.enabled,model:MODEL,limitCents:c.limit,reserveCents:c.reserve,reservedCents:Number(rows[0]?.reserved_cents||0),estimatedCents:Number(total[0]?.estimated_cents||0),requests:Number(total[0]?.requests||0),completed:Number(total[0]?.completed||0),jobs};
}
export function estimate(usage){
 if(!usage||!Number.isInteger(usage.input_tokens)||!Number.isInteger(usage.output_tokens)||usage.input_tokens<0||usage.output_tokens<0)return null;
 const d=usage.input_tokens_details;
 const input=d&&Number.isInteger(d.text_tokens)&&Number.isInteger(d.image_tokens)&&d.text_tokens>=0&&d.image_tokens>=0&&d.text_tokens+d.image_tokens===usage.input_tokens?d.text_tokens*5+d.image_tokens*8:usage.input_tokens*8;
 return Math.ceil((input+usage.output_tokens*30)/10000);
}
export async function reserveJob(sql,c,job){
 const m=month();
 const exists=await sql`SELECT id,status FROM social_image_jobs WHERE id=${job.id}::uuid`;
 if(exists.length)return {...exists[0],existing:true};
 try{
  const rows=await sql`WITH reservation AS (
   INSERT INTO social_image_months(month_key,reserved_cents) SELECT ${m},${c.reserve}::bigint WHERE ${c.reserve}::bigint<=${c.limit}::bigint
   ON CONFLICT (month_key) DO UPDATE SET reserved_cents=social_image_months.reserved_cents+excluded.reserved_cents
   WHERE social_image_months.reserved_cents+excluded.reserved_cents<=${c.limit}::bigint RETURNING month_key
  ) INSERT INTO social_image_jobs(id,month_key,prompt,title,size,reserved_cents)
   SELECT ${job.id}::uuid,month_key,${job.prompt},${job.title},${job.size},${c.reserve}::bigint FROM reservation RETURNING id,status`;
  return rows[0]||null;
 }catch(e){if(e?.code==="23505"){const r=await sql`SELECT id,status FROM social_image_jobs WHERE id=${job.id}::uuid`;if(r[0])return {...r[0],existing:true};}throw e;}
}
export async function runJob(sql,c,id){
 // A duplicate worker invocation cannot claim or bill a job twice.
 const m=month();
 const rows=await sql`UPDATE social_image_jobs SET status='running',updated_at=now() WHERE id=${id}::uuid AND status='queued' AND month_key=${m} AND EXISTS(SELECT 1 FROM social_image_months WHERE month_key=${m} AND reserved_cents<=${c.limit}::bigint) RETURNING *`;
 const job=rows[0];if(!job)return;
 let requestId=null;
 try{
  const prompt="Create original professional artwork for Koa's Lounge, Pahoa, Hawaii. Make a distinctive event illustration or photographic-style composition. No words, typography, numbers, logos, artist likenesses, or watermarks; actual event details and original brand assets are applied separately. Do not portray the artwork as a real photograph of the venue or performers. Creative direction: "+job.prompt;
  const res=await fetch("https://api.openai.com/v1/images/generations",{method:"POST",headers:{Authorization:"Bearer "+c.key,"Content-Type":"application/json","X-Client-Request-Id":id},body:JSON.stringify({model:MODEL,prompt,n:1,size:job.size,quality:"medium",complexity:"medium",output_format:"jpeg",output_compression:85}),signal:AbortSignal.timeout(240000)});
  requestId=res.headers.get("x-request-id");
  if(!res.ok){
   const known=res.status>=400&&res.status<500&&![408,409,429].includes(res.status);
   await sql`UPDATE social_image_jobs SET status=${known?"failed":"review"},request_id=${requestId},error_message=${"Provider response "+res.status+". Reservation retained; no automatic retry."},updated_at=now() WHERE id=${id}::uuid`;
   return;
  }
  const data=await res.json(),u=data.usage??null,estimated=estimate(u);
  // Account for any estimate exceeding the reservation before further generation.
  await sql`WITH changed AS (UPDATE social_image_jobs SET estimated_cents=${estimated},usage=${JSON.stringify(u)}::jsonb,request_id=${requestId},updated_at=now() WHERE id=${id}::uuid RETURNING month_key,reserved_cents)
  UPDATE social_image_months m SET reserved_cents=m.reserved_cents+greatest(0,coalesce(${estimated}::bigint,0)-changed.reserved_cents) FROM changed WHERE m.month_key=changed.month_key`;
  const encoded=data.data?.[0]?.b64_json;
  if(typeof encoded!=="string"||encoded.length>5600000)throw Error("Image response missing or exceeds library size.");
  const bytes=Buffer.from(encoded,"base64");
  if(bytes.length<4||bytes.length>4*1024*1024||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)throw Error("Invalid JPEG response.");
  const store=getStore({name:"koas-social-media-v1",consistency:"strong"});
  await store.set("image/"+id,new Blob([bytes],{type:"image/jpeg"}),{metadata:{name:("Generated · "+job.title).slice(0,100),category:"other",type:"image/jpeg",size:bytes.length,createdAt:new Date().toISOString()},onlyIfNew:true});
  await sql`UPDATE social_image_jobs SET status='succeeded',asset_id=${id}::uuid,updated_at=now() WHERE id=${id}::uuid`;
 }catch(e){
  console.error("Social image job requires review",id,e?.name||"Error");
  await sql`UPDATE social_image_jobs SET status='review',request_id=coalesce(${requestId},request_id),error_message='Generation or saving interrupted. Reservation retained; inspect provider usage before retrying.',updated_at=now() WHERE id=${id}::uuid AND status='running'`;
 }
}
