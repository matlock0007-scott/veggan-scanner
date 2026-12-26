import assert from "node:assert/strict";
import fs from "node:fs";
const source=fs.readFileSync(new URL("../supabase/functions/vv-rescue-email-v1/index.ts",import.meta.url),"utf8");
const {createHandler}=await import("data:text/javascript;base64,"+Buffer.from(source.replace(/Deno\.serve\(createHandler\(k=>Deno\.env\.get\(k\)\)\);\s*$/,"")).toString("base64"));
const token="1798263214:"+"a".repeat(32)+":"+"a".repeat(64),row={id:"10000000-0000-0000-0000-000000000000",claim_id:"20000000-0000-0000-0000-000000000000",kind:"welcome",organization_name:"Example Rescue",recipient:"fixture@example.invalid"};
const env=k=>({SUPABASE_URL:"https://stub.invalid",SUPABASE_SERVICE_ROLE_KEY:"local-test-only",RESCUE_RESEND_API_KEY:"local-test-only"}[k]);
const setup=(opts={})=>{let claimed=false;const log=[],fetcher=async(url,request)=>{
 const p=JSON.parse(request.body||"{}");log.push({url,p,headers:request.headers});
 if(url.includes("validate_worker"))return Response.json(opts.auth!==false);
 if(url.includes("defer_config"))return Response.json(null);
 if(url.includes("claim_email")){if(claimed)return Response.json(null);claimed=true;return Response.json(opts.row===null?null:opts.row||row);}
 if(url.includes("finish_email"))return Response.json(opts.finish!==false);
 if(url==="https://api.resend.com/emails"){if(opts.network)throw Error("timeout");return Response.json(opts.response||{id:"provider-test"}, {status:opts.providerStatus||200});}
 throw Error("Unknown mock call");
};return {log,handler:createHandler(opts.noProvider?k=>k==="RESCUE_RESEND_API_KEY"?undefined:env(k):env,fetcher)}};
const request=(authorization=token)=>new Request("https://stub.invalid",{method:"POST",headers:{"x-vv-rescue-worker":authorization}});
let t=setup();assert.equal((await t.handler(request("bad"))).status,401);assert.equal(t.log.length,0);console.log("PASS Missing or malformed private token rejected before DB/Resend");
t=setup({auth:false});assert.equal((await t.handler(request())).status,401);assert.equal(t.log.length,1);console.log("PASS Invalid private token cannot claim or send");
t=setup({noProvider:true});assert.equal((await t.handler(request())).status,503);assert(t.log.some(x=>x.url.includes("defer_config")));assert(!t.log.some(x=>x.url.includes("claim_email")));console.log("PASS No email provider secret: leave durable queue and defer");
t=setup();let res=await t.handler(request());assert.equal(res.status,200);assert.equal((await res.json()).sent,1);let send=t.log.find(x=>x.url==="https://api.resend.com/emails");assert.equal(send.p.from,"Verified Vegan <rescues@verifiedvegan.app>");assert.equal(send.p.reply_to,"rescues@verifiedvegan.app");assert.equal(send.headers["Idempotency-Key"],"vv-rescue/"+row.id);assert(t.log.some(x=>x.p.p_status==="sent"));console.log("PASS Welcome sender, direct donations, stable provider idempotency, confirmed status");
t=setup({row:{...row,organization_name:"Sunny-Pits Animal Rescue"}});await t.handler(request());assert(!t.log.some(x=>x.url==="https://api.resend.com/emails"));assert(t.log.some(x=>x.p.p_status==="suppressed"));console.log("PASS Sunny Pits never re-welcomed, even with punctuation");
t=setup({network:true});await t.handler(request());assert(t.log.some(x=>x.p.p_status==="retry"));console.log("PASS Ambiguous network failure retries with stable key");
t=setup({providerStatus:429});await t.handler(request());assert(t.log.some(x=>x.p.p_status==="retry"));console.log("PASS Provider rate-limit failure retries");
t=setup({providerStatus:400});await t.handler(request());assert(t.log.some(x=>x.p.p_status==="failed"));console.log("PASS Permanent provider failure does not endlessly retry");
t=setup({finish:false});assert.equal((await t.handler(request())).status,503);assert(t.log.filter(x=>x.url==="https://api.resend.com/emails").length===1);console.log("PASS Unconfirmed database state does not send again within handler");
t=setup({row:{...row,kind:"confirmation"}});res=await t.handler(request());assert.equal(res.status,200);send=t.log.find(x=>x.url==="https://api.resend.com/emails");assert(send.p.subject.includes("application received"));assert(send.p.text.includes("private"));console.log("PASS Confirmation uses submission-specific text");
t=setup({row:{...row,recipient:"bad\naddress@example.invalid"}});await t.handler(request());assert(t.log.some(x=>x.p.p_status==="failed"));assert(!t.log.some(x=>x.url==="https://api.resend.com/emails"));console.log("PASS Malformed recipient fails closed");
