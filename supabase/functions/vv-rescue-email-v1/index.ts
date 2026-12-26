// Verified Vegan rescue email worker. Private Vault credential, service-only RPCs,
// stable provider idempotency, no arbitrary user-defined email bodies or recipients.
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
const sunny=name=>String(name||"").toLowerCase().replace(/[^a-z0-9]/g,"").includes("sunnypits");
const safeName=name=>String(name||"").replace(/[\r\n\x00-\x1f\x7f]/g," ").trim().slice(0,160);
function makeMessage(row){
 const name=safeName(row.organization_name)||"your organization";
 if(row.kind==="welcome")return {subject:"Welcome to Verified Vegan — your organization is approved",text:"Hello,\n\nThank you for the work you do for animals. "+name+" has been approved for our Verified Vegan sanctuary and rescue directory. Participation is 100% free, forever. Verified Vegan takes no fees or commissions; donations go directly to your organization through your own donation link.\n\nIf you need to update your listing, please reply to this email.\n\nFor the animals,\nScott and Verified Vegan\nhttps://verifiedvegan.app\nrescues@verifiedvegan.app"};
 return {subject:"Verified Vegan — sanctuary or rescue application received",text:"Hello,\n\nWe received your Verified Vegan directory application for "+name+". It remains private while we review the details and verify the organization and donation link. Participation is 100% free, forever, and donations go directly to approved organizations with no commission from Verified Vegan.\n\nWe may contact you if more information is needed. Thank you for helping animals.\n\nFor the animals,\nScott and Verified Vegan\nhttps://verifiedvegan.app\nrescues@verifiedvegan.app"};
}
function createHandler(env,fetcher=fetch){
 const url=env("SUPABASE_URL"),service=env("SUPABASE_SERVICE_ROLE_KEY");
 const provider=env("RESCUE_RESEND_API_KEY")||env("RESEND_API_KEY")||env("SPONSORSHIP_RESEND_API_KEY");
 const rpc=async(name,body={})=>{
  const r=await fetcher(url+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error("Database RPC failed");
  const text=await r.text();return text?JSON.parse(text):null;
 };
 return async req=>{
  if(req.method!=="POST")return reply(405,{error:"Method not allowed"});
  const token=req.headers.get("x-vv-rescue-worker")||"";
  if(!/^[0-9]{10}:[0-9a-f]{32}:[0-9a-f]{64}$/.test(token))return reply(401,{error:"Unauthorized"});
  if(!url||!service)return reply(503,{error:"Worker not configured"});
  try{if(await rpc("vv_rescue_validate_worker",{p_token:token})!==true)return reply(401,{error:"Unauthorized"});}
  catch{return reply(503,{error:"Authorization unavailable"});}
  if(!provider){try{await rpc("vv_rescue_defer_config");}catch{}return reply(503,{error:"Email provider not configured",queued:true});}
  let processed=0,sent=0,retry=0,failed=0;
  for(let i=0;i<4;i++){
   let row;try{row=await rpc("vv_rescue_claim_email");}catch{return reply(503,{error:"Outbox unavailable",processed});}
   if(row===null)break;
   if(!row||typeof row.id!=="string"||typeof row.claim_id!=="string"||!["confirmation","welcome"].includes(row.kind))return reply(503,{error:"Invalid claim",processed});
   const finish=async(status,id=null,error=null)=>{const ok=await rpc("vv_rescue_finish_email",{p_id:row.id,p_claim:row.claim_id,p_status:status,p_provider_id:id,p_error_code:error});if(ok!==true)throw Error("Claim lost");};
   try{
    if(row.kind==="welcome"&&sunny(row.organization_name)){await finish("suppressed",null,"previously_sent");processed++;continue;}
    const recipient=String(row.recipient||"");
    if(recipient.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)||/[\r\n]/.test(recipient)){await finish("failed",null,"invalid_recipient");failed++;processed++;continue;}
    const msg=makeMessage(row);
    let response;
    try{response=await fetcher("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+provider,"Content-Type":"application/json","Idempotency-Key":"vv-rescue/"+row.id},body:JSON.stringify({from:"Verified Vegan <rescues@verifiedvegan.app>",to:[recipient],reply_to:"rescues@verifiedvegan.app",...msg}),signal:AbortSignal.timeout(12000)});}
    catch{await finish("retry",null,"provider_network_uncertain");retry++;processed++;continue;}
    if(!response.ok){const transient=response.status===429||response.status===409||response.status>=500;await finish(transient?"retry":"failed",null,"provider_http_"+response.status);transient?retry++:failed++;processed++;continue;}
    let data;try{data=await response.json();}catch{}
    if(typeof data?.id!=="string"||!data.id){await finish("retry",null,"provider_response_uncertain");retry++;processed++;continue;}
    await finish("sent",data.id);sent++;processed++;
   }catch{return reply(503,{error:"Delivery state not confirmed; recovery is idempotent",processed});}
  }
  return reply(200,{processed,sent,retry,failed});
 };
}
export {createHandler,makeMessage,sunny};

Deno.serve(createHandler(k=>Deno.env.get(k)));
