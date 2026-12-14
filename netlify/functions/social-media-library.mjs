import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";
import payrollAdmin from "./payroll-admin.mjs";

const origin = "https://koaslounge.com";
const maxBytes = 4 * 1024 * 1024;
const categories = new Set(["performer", "logo", "flyer", "other"]);
const keyPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const headers = {"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow, noarchive","Referrer-Policy":"no-referrer"};
function json(body,status=200){return Response.json(body,{status,headers});}
function imageType(b){
 if(b.length>=4&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)return "image/jpeg";
 if(b.length>=8&&b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return "image/png";
 if(b.length>=12&&b.toString("ascii",0,4)==="RIFF"&&b.toString("ascii",8,12)==="WEBP")return "image/webp";
 return "";
}
async function isAdmin(req){
 const cookie=req.headers.get("cookie");if(!cookie)return false;
 const session=await payrollAdmin(new Request(origin+"/.netlify/functions/payroll-admin?op=me",{headers:{cookie}}));
 if(!session.ok)return false;const data=await session.json();return data.authenticated===true;
}
function metaFields(key, m){return {id:key,name:String(m?.name||"Artwork").slice(0,100),category:categories.has(m?.category)?m.category:"other",type:m?.type,size:Number(m?.size)||0,createdAt:m?.createdAt||""};}
export default async function handler(req, context){
 const url=new URL(req.url);
 // Never access the shared production store from deploy previews or alternate hosts.
 if(url.origin!==origin || (context?.deploy?.context && context.deploy.context!=="production"))return json({error:"Media library is available on the production domain only."},403);
 if(!["GET","POST","DELETE"].includes(req.method))return json({error:"Method not allowed."},405);
 if(req.method!=="GET"&&req.headers.get("origin")!==origin)return json({error:"Origin check failed."},403);
 try{
  if(!await isAdmin(req))return json({error:"Sign in to Koa’s Admin again."},401);
  const store=getStore({name:"koas-social-media-v1",consistency:"strong"});
  const id=url.searchParams.get("id"),op=url.searchParams.get("op")||"list";
  if(req.method==="GET"&&op==="list"){
   const result=await store.list({prefix:"image/"});
   const keys=result.blobs.map(x=>x.key).filter(k=>keyPattern.test(k.slice(6)));
   const assets=[];for(let i=0;i<keys.length;i+=12){const part=await Promise.all(keys.slice(i,i+12).map(async k=>{const m=await store.getMetadata(k);return m?metaFields(k.slice(6),m.metadata):null;}));assets.push(...part.filter(Boolean));}
   assets.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));return json({assets});
  }
  if(req.method==="GET"&&op==="image"){
   if(!id||!keyPattern.test(id))return json({error:"Invalid asset."},400);
   const result=await store.getWithMetadata("image/"+id,{type:"arrayBuffer"});
   if(!result||!result.data)return json({error:"Image not found."},404);
   const type=imageType(Buffer.from(result.data));if(!type)return json({error:"Unsupported image."},415);
   return new Response(result.data,{headers:{...headers,"Content-Type":type,"Content-Security-Policy":"default-src 'none'; sandbox","Content-Disposition":"inline"}});
  }
  if(req.method==="POST"&&op==="upload"){
   const name=String(url.searchParams.get("name")||"").trim().slice(0,100),category=url.searchParams.get("category");
   if(!name||!categories.has(category))return json({error:"Choose an asset name and category."},400);
   const declared=Number(req.headers.get("content-length"));if(declared>maxBytes)return json({error:"Images must be 4 MB or less."},413);
   const buffer=Buffer.from(await req.arrayBuffer());if(!buffer.length||buffer.length>maxBytes)return json({error:"Images must be 4 MB or less."},413);
   const type=imageType(buffer);if(!type||type!==req.headers.get("content-type")?.split(";")[0])return json({error:"Use a valid JPEG, PNG or WebP image."},415);
   const id=randomUUID(),metadata={name,category,type,size:buffer.length,createdAt:new Date().toISOString()};
   await store.set("image/"+id,new Blob([buffer],{type}),{metadata,onlyIfNew:true});
   return json({asset:metaFields(id,metadata)},201);
  }
  if(req.method==="DELETE"&&op==="delete"){
   if(!id||!keyPattern.test(id))return json({error:"Invalid asset."},400);
   await store.delete("image/"+id);return json({ok:true});
  }
  return json({error:"Unknown media operation."},400);
 }catch(e){console.error("Social Hub media operation failed",e?.name||"Error");return json({error:"Media storage is temporarily unavailable."},503);}
}
