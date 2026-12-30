import assert from 'node:assert/strict';
let mode='provider_hold',budget='reserved',calls=[], serperCandidate=false;
globalThis.Deno={env:{get:k=>({SUPABASE_URL:'https://db.test',SUPABASE_SERVICE_ROLE_KEY:'test-service'})[k]},serve:()=>{}};
const code='3017620422003',k=code.padStart(14,'0');
const candidate='https://world.openfoodfacts.org/product/'+code;
globalThis.fetch=async(url,init)=>{
 const u=new URL(url),body=JSON.parse(init.body);calls.push({host:u.hostname,path:u.pathname,body});
 if(u.hostname==='db.test'){
  assert.equal(init.headers.Authorization,'Bearer test-service');
  if(u.pathname.endsWith('vv_reserve_serper_trial_v1'))return Response.json({status:mode});
  if(u.pathname.endsWith('vv_finish_serper_trial_v1'))return Response.json({});
  if(u.pathname.endsWith('vv_reserve_tavily_monthly_v1')){
   assert.equal(body.p_code,k);
   return budget===null?new Response(null,{status:503}):Response.json({status:budget,used:1000});
  }
 }
 if(u.hostname==='google.serper.dev')return Response.json({organic:serperCandidate?[{link:candidate,title:code}]:[]});
 if(u.hostname==='api.tavily.com'){
  assert.equal(init.headers.Authorization,'Bearer tavily-key');
  assert.equal(body.query,'"'+code+'"');
  assert.equal(body.search_depth,'basic');assert.equal(body.auto_parameters,false);assert.equal(body.include_answer,false);assert.equal(body.include_raw_content,false);assert.equal(body.include_images,false);assert.equal(init.redirect,'error');
  return Response.json({results:[{url:candidate,title:'Fixture '+code,content:'untrusted ingredients'}, {url:'https://github.com/tutorial/'+code,title:code},{url:'https://example.com/product/4006381333931',title:'Unrelated product'}]});
 }
 throw Error('Unexpected request '+url);
};
const {guardedTextDiscovery,tavilyDiscovery}=await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
const run=()=>guardedTextDiscovery(code,'serper-key','tavily-key',Date.now()+7000,[]);
const count=host=>calls.filter(x=>x.host===host).length;
let r=await run();assert.equal(r.serper.status,'provider_hold');assert.equal(r.tavily,'candidates_unreviewed');assert.equal(r.candidates.length,1);assert.equal(r.candidates[0].url,candidate);assert.equal(r.candidates[0].evidence,'');assert.equal(count('api.tavily.com'),1);assert.equal(count('google.serper.dev'),0);
for (const v of ['monthly_limit','already_attempted',null]){calls=[];budget=v;r=await run();assert.equal(r.tavily,v??'budget_unavailable');assert.equal(count('api.tavily.com'),0);}
calls=[];budget='reserved';mode='reserved';serperCandidate=true;r=await run();assert.equal(r.tavily,'not_attempted');assert.equal(count('api.tavily.com'),0);assert.equal(count('google.serper.dev'),1);
calls=[];serperCandidate=false;r=await run();assert.equal(r.serper.status,'no_matching_candidates');assert.equal(r.tavily,'candidates_unreviewed');assert.equal(count('api.tavily.com'),1);
calls=[];mode='not_needed';r=await run();assert.equal(r.tavily,'not_attempted');assert.equal(count('api.tavily.com'),0);
calls=[];r=await guardedTextDiscovery(code,undefined,'tavily-key',Date.now()+7000,[]);assert.equal(r.tavily,'candidates_unreviewed');assert.equal(count('google.serper.dev'),0);assert.equal(count('api.tavily.com'),1);
calls=[];r=await tavilyDiscovery(code,'tavily-key',Date.now()+1,[]);assert.equal(r.status,'time_budget_exceeded');assert.equal(calls.length,0);
calls=[];r=await tavilyDiscovery('000','tavily-key',Date.now()+7000,[]);assert.equal(r.status,'invalid_gtin');assert.equal(calls.length,0);
console.log('PASS: fail-closed Tavily reservations, free basic parameters, Serper priority and fallback, cap, duplicate and timeout guards, untrusted result filtering');
