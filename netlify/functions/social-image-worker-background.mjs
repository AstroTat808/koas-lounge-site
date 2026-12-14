import { authorize, settings, connection, runJob, json, uuid } from "../lib/social-image-engine.mjs";
export const config={background:true};
export default async function handler(req,context){
 if(req.method!=="POST")return json({error:"Method not allowed."},405);
 try{
  if(!await authorize(req,context))return json({error:"Unauthorized."},401);
  const c=settings();if(!c.enabled)return json({error:"Generation disabled."},409);
  const raw=await req.text();if(raw.length>1000)return json({error:"Invalid request."},400);
  const b=JSON.parse(raw);if(!uuid(b.id))return json({error:"Invalid job."},400);
  await runJob(connection(c),c,b.id);return json({ok:true});
 }catch(e){console.error("Social image worker stopped",e?.name||"Error");return json({error:"Generation worker unavailable."},503);}
}
