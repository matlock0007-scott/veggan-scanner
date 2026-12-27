import assert from 'node:assert/strict';
let handler;let key='fixture-key',mode='candidates',calls=0,claims=0,finished=0,background=[];
const attempts=new Map();
const env={SUPABASE_URL:'https://fixture-db.test',SUPABASE_SERVICE_ROLE_KEY:'private-fixture',SUPABASE_ANON_KEY:'public-fixture'};
globalThis.Deno={env:{get:n=>n==='SERPER_API_KEY'?key:env[n]},serve:f=>handler=f};
globalThis.EdgeRuntime={waitUntil:p=>background.push(p)};
const barcode=n=>{const base='987654321'+String(n).padStart(2,'0');return base+(10-[...base].reverse().reduce((a,x,i)=>a+Number(x)*(i%2?1:3),0)%10)%10;};
let current;
globalThis.fetch=async(input,init={})=>{
 const u=new URL(input);
 if(u.hostname==='fixture-db.test'){
  if(!u.pathname.includes('/rpc/'))return Response.json([]);
  assert.equal(init.headers.Authorization,'Bearer private-fixture');
  const p=JSON.parse(init.body);
  if(u.pathname.endsWith('vv_reserve_serper_trial_v1')){
   claims++;
   if(mode==='budget')return Response.json({status:'trial_limit'});
   if(mode==='hold')return Response.json({status:'provider_hold'});
   if(mode==='no-db')return new Response(null,{status:503});
   if(attempts.has(p.p_code))return Response.json({status:'already_attempted',urls:attempts.get(p.p_code)});
   attempts.set(p.p_code,[]);return Response.json({status:'reserved'});
  }
  if(u.pathname.endsWith('vv_finish_serper_trial_v1')){finished++;attempts.set(p.p_code,p.p_urls);assert(!('snippet' in p));return Response.json(true);}
  if(u.pathname.endsWith('vv_save_live_identity_v1'))return Response.json('saved');
  if(u.pathname.endsWith('vv_save_live_open_evidence_v1')){assert.equal(p.p.ingredients_text,'Water, sodium cocoate');assert.equal(p.p.code,current.padStart(14,'0'));return Response.json('saved');}
  assert.fail('Unexpected RPC '+u.pathname);
 }
 if(u.hostname==='world.openfoodfacts.org'){
  if(mode==='complete')return Response.json({product:{code:current,product_type:'food',brands:'Fixture',product_name:'Fixture food',ingredients_text:'Water, salt',lang:'en'}});
  return new Response(null,{status:404});
 }
 if(u.hostname==='world.openbeautyfacts.org')return Response.json({product:{code:current,product_type:'beauty',brands:'Fixture',product_name:'Fixture soap',ingredients_text:'Water, sodium cocoate',lang:'en'}});
 assert.equal(u.hostname,'google.serper.dev');calls++;assert.equal(init.headers['X-API-KEY'],'fixture-key');assert.equal(init.redirect,'error');
 const q=JSON.parse(init.body).q;assert.equal(q,'"'+current+'"');assert.deepEqual(JSON.parse(init.body),{q});
 if(mode==='rate')return new Response(null,{status:429});
 if(mode==='none')return Response.json({organic:[{link:'https://unrelated.test/product/4006381333931',snippet:'vegan'}]});
 if(mode==='recover')return Response.json({organic:[{link:'https://world.openbeautyfacts.org/product/'+current, title:'Fixture soap'}]});
 return Response.json({organic:[{link:'https://example.test/item',title:current+' Vegan',snippet:'Milk ingredients'},{link:'https://unrelated.test/no',snippet:'vegan'},{link:'http://bad.test/'+current,title:current},{link:'https://example.test/item#duplicate',title:current}]});
};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
const lookup=async(n,m)=>{mode=m;current=barcode(n);const r=await handler(new Request('https://edge.test/?barcode='+current));assert.equal(r.status,200);const b=await r.json();await Promise.all(background.splice(0));return b;};
let b=await lookup(1,'candidates');assert.equal(b.status.serper,'candidates_unreviewed');assert.equal(b.web_candidates.length,1);assert.deepEqual(b.products,[]);assert.equal(b.web_candidates[0].evidence,'');assert.equal(calls,1);assert.equal(claims,1);assert.equal(finished,1);
b=await lookup(1,'candidates');assert.equal(calls,1);
b=await lookup(2,'budget');assert.equal(b.status.serper,'trial_limit');assert.equal(calls,1);
b=await lookup(3,'no-db');assert.equal(b.status.serper,'budget_unavailable');assert.equal(calls,1);
b=await lookup(4,'hold');assert.equal(b.status.serper,'provider_hold');assert.equal(calls,1);
b=await lookup(5,'none');assert.equal(b.status.serper,'no_matching_candidates');assert.equal(calls,2);
b=await lookup(6,'rate');assert.equal(b.status.serper,'rate_limited');assert.equal(calls,3);
b=await lookup(7,'complete');assert.equal(b.status.serper,'not_needed');assert.equal(calls,3);
key='';b=await lookup(8,'none');assert.equal(b.status.serper,'api_key_required');assert.equal(calls,3);
key='fixture-key';current=barcode(9);attempts.set(current.padStart(14,'0'),['https://example.test/product/'+current]);b=await lookup(9,'none');assert.equal(b.status.serper,'cached_candidates_unreviewed');assert.equal(calls,3);
b=await lookup(10,'recover');assert.equal(b.status.serper,'candidates_unreviewed');assert.equal(calls,4);assert.deepEqual(b.products,[]);
console.log('PASS: trial reservation, exact candidate selection, safe caching and deduplication, no unverified product, budget/credential fail-closed, existing labels, API key guard, trusted-source recovery');
