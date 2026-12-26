const allowed = new Set(["https://verifiedvegan.app","https://www.verifiedvegan.app","https://matlock0007-scott.github.io"]);
Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const cors = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Vary": "Origin", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
  if (allowed.has(origin)) cors["Access-Control-Allow-Origin"] = origin;
  const respond = (status, data) => new Response(JSON.stringify(data), {status, headers:cors});
  if (!allowed.has(origin)) return respond(403,{error:"Origin not allowed."});
  if (req.method === "OPTIONS") return new Response(null,{status:204,headers:cors});
  if (req.method !== "POST") return respond(405,{error:"POST required."});
  if (!(req.headers.get("content-type")||"").toLowerCase().startsWith("application/json")) return respond(415,{error:"JSON required."});
  let input;
  try {
    const reader = req.body?.getReader();
    if (!reader) return respond(400,{error:"Missing form."});
    const decoder = new TextDecoder();
    let size=0, body="";
    while (true) {
      const {done,value}=await reader.read();
      if (done) break;
      size+=value.byteLength;
      if (size>16000) {await reader.cancel();return respond(413,{error:"Form too large."});}
      body+=decoder.decode(value,{stream:true});
    }
    body+=decoder.decode();
    input=JSON.parse(body);
    if (!input || typeof input!=="object" || Array.isArray(input)) throw new Error();
  } catch {return respond(400,{error:"Invalid form."});}
  const str=(key,max,required=false)=>{
    const val=input[key];
    if (val===undefined || val===null) {if(required) throw new Error(key);return "";}
    if(typeof val!=="string") throw new Error(key);
    const t=val.trim();
    if(t.length>max || (required&&!t)) throw new Error(key);
    return t;
  };
  let company,name,email,website,interest,message,id;
  try {
    if(input.consent!==true) return respond(400,{error:"Consent required."});
    if(str("fax",100)) return respond(400,{error:"Invalid form."});
    company=str("company",150,true);name=str("name",120,true);
    email=str("email",254,true).toLowerCase();
    if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || /[\r\n,;]/.test(email)) throw new Error("email");
    website=str("website",300);interest=str("interest",150,true);message=str("message",2500,true);
    if(website){const u=new URL(website);if(!["https:","http:"].includes(u.protocol)||u.username||u.password) throw new Error("website");}
    id=str("id",36,true);
    if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id)) throw new Error("id");
  } catch {return respond(400,{error:"Please check all required fields, email and website."});}
  const key=Deno.env.get("SPONSORSHIP_RESEND_API_KEY")?.trim();
  let service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!service){try{service=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default;}catch{}}
  const url=Deno.env.get("SUPABASE_URL");
  if(!service||!url)return respond(503,{error:"Sponsorship service temporarily unavailable."});
  const dbHeaders={"apikey":service,...(service.startsWith("sb_secret_")?{}:{"Authorization":"Bearer "+service}),"Content-Type":"application/json"};
  const update=async(status,providerId=null)=>{
    try{
      const r=await fetch(url+"/rest/v1/vv_sponsor_applications?id=eq."+id,{method:"PATCH",headers:{...dbHeaders,Prefer:"return=minimal"},body:JSON.stringify({notification_status:status,notification_provider_id:providerId}),signal:AbortSignal.timeout(6000)});
      if(!r.ok) console.error("Sponsorship notification status update failed",r.status);
    }catch{console.error("Sponsorship notification status not recorded");}
  };
  try {
    // Existing persistent rate limit protects both inbox submissions and provider calls, with secret-keyed email hashing.
    const hmac=await crypto.subtle.importKey("raw",new TextEncoder().encode(key||service),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
    const signed=await crypto.subtle.sign("HMAC",hmac,new TextEncoder().encode(email));
    const hash=Array.from(new Uint8Array(signed),b=>b.toString(16).padStart(2,"0")).join("");
    const limit=await fetch(url+"/rest/v1/rpc/vv_sponsor_reserve_send",{method:"POST",headers:dbHeaders,body:JSON.stringify({p_email_hash:hash}),signal:AbortSignal.timeout(8000)});
    if(!limit.ok)return respond(503,{error:"Please try again later."});
    if(await limit.json()!==true)return respond(429,{error:"Too many requests. Please try again later or email us directly."});
    // Claim once by stable request ID. Never send a second notification for a duplicate or uncertain attempt.
    const inserted=await fetch(url+"/rest/v1/vv_sponsor_applications?on_conflict=id&select=id",{method:"POST",headers:{...dbHeaders,Prefer:"resolution=ignore-duplicates,return=representation"},body:JSON.stringify({id,business_name:company,contact_name:name,contact_email:email,website,interest,details:message,consent:true}),signal:AbortSignal.timeout(8000)});
    if(inserted.status===409)return respond(200,{ok:true,stored:true});
    if(!inserted.ok){console.error("Sponsorship inbox status",inserted.status);return respond(503,{error:"Could not save your application. Please try again."});}
    const records=await inserted.json().catch(()=>null);
    if(!Array.isArray(records))return respond(503,{error:"Could not confirm your application. Please try again."});
    if(!records.length)return respond(200,{ok:true,stored:true});
    if(!key){await update("failed");return respond(200,{ok:true,stored:true});}
    const body=["Verified Vegan sponsorship inquiry","", "Business / brand: "+company,"Contact: "+name,"Email: "+email,"Website: "+(website||"Not supplied"),"Sponsorship interest: "+interest,"Message:",message].join("\n");
    try{
      const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"vv-sponsor-application/"+id},body:JSON.stringify({from:"Verified Vegan <sponsors@verifiedvegan.app>",to:["sponsors@verifiedvegan.app"],reply_to:email,subject:"Verified Vegan sponsorship inquiry",text:body}),signal:AbortSignal.timeout(10000)});
      const result=await sent.json().catch(()=>({}));
      const confirmed=sent.ok&&typeof result.id==="string";
      await update(confirmed?"sent":sent.status>=500?"unconfirmed":"failed",confirmed?result.id:null);
      return respond(200,{ok:true,stored:true});
    }catch{await update("unconfirmed");return respond(200,{ok:true,stored:true});}
  }catch{console.error("Sponsorship request failed");return respond(503,{error:"Could not confirm your application. Your draft can be retried."});}
});