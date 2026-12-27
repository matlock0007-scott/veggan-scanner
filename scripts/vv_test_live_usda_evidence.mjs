import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
const code='0855694004410',key=code.padStart(14,'0'),code2='074305701160',key2=code2.padStart(14,'0');let handler,detailBad=false,writes=0;
globalThis.Deno={env:{get:k=>({SUPABASE_URL:'https://db.test',SUPABASE_ANON_KEY:'test-public',SUPABASE_SERVICE_ROLE_KEY:'test-service',USDA_FDC_API_KEY:'test-api'})[k]},serve:f=>handler=f};
const food={fdcId:2652241,gtinUpc:code,description:'HEARTS OF PALM PASTA, ANGEL HAIR',brandOwner:'PALMINI',dataType:'Branded',ingredients:'SLICED HEARTS OF PALM, WATER, NATURAL SEA SALT, CITRIC ACID.',publicationDate:'2025-01-01'};
let saved;
globalThis.fetch=async(url,init)=>{
 const u=new URL(url);
 if(u.hostname==='db.test'){
  if(u.pathname.endsWith('/vv_bulk_usda')){assert.equal(init.headers.Authorization,'Bearer test-public');return Response.json([{code:key,url:'https://fdc.nal.usda.gov/food-details/2652241/nutrients'}]);}
  assert(u.pathname.endsWith('/rpc/vv_save_live_usda_evidence_v1'));assert.equal(init.headers.Authorization,'Bearer test-service');writes++;saved=JSON.parse(init.body).p;return Response.json('saved');
 }
 assert.equal(u.hostname,'api.nal.usda.gov');
 if(u.pathname.endsWith('/food/2652241'))return Response.json(detailBad?{...food,gtinUpc:'4006381333931'}:food);
 assert(u.pathname.endsWith('/foods/search'));return Response.json({foods:detailBad?[{...food,gtinUpc:'4006381333931'}]:[]});
};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
async function call(c){const r=await handler(new Request('https://edge.test/?mode=usda&barcode='+c));return {http:r.status,body:await r.json()};}
let a=await call(code);assert.equal(a.body.status.usda,'match_known_record');assert.equal(a.body.status.usda_enrichment,'saved');assert.equal(saved.code,key);assert.equal(saved.fdc_id,'2652241');assert.equal(saved.screen_status,'Vegan');assert(!('photo_url'in saved));assert.equal(writes,1);
a=await call(code2);assert.equal(a.body.status.usda,'no_match');assert.equal(writes,1);
a=await call('0855694004411');assert.equal(a.http,400);assert.equal(writes,1);
detailBad=true;a=await call('855694004410');assert.equal(a.body.status.usda_enrichment,'saved'); // canonical cache: already resolved exact same barcode
assert.equal(writes,1);
console.log('PASS: USDA exact FDC detail, trusted barcode, derived screen, no photo claim, unrelated barcode rejection and canonical memo');
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'),start=html.indexOf('async function vvSavedUsdaEvidence(b)'),end=html.indexOf('function vvMergeSavedOpenEvidence(base,cached,b)');
const row={code:key,name:food.description,brand:food.brandOwner,fdc_id:2652241,source_url:'https://fdc.nal.usda.gov/food-details/2652241/nutrients',source_license:'CC0 1.0 (USDA FoodData Central)',ingredients_text:food.ingredients,label_observed_at:new Date().toISOString(),screen_status:'Vegan',screen_version:'f71e5d295921527b',conflict:false};let current={...row};
const ctx=vm.createContext({Date,digits:x=>String(x),vvGs1Key:x=>x.padStart(14,'0'),clean:x=>String(x??'').trim(),vvGenericIdentity:x=>!x,request:async()=>[current]});vm.runInContext(html.slice(start,end),ctx);
let cached=await ctx.vvSavedUsdaEvidence(code);assert.equal(cached.ingredients_text,row.ingredients_text);assert.equal(cached._vvSourceUrl,row.source_url);
current={...row,conflict:true};cached=await ctx.vvSavedUsdaEvidence(code);assert(cached._vvCatalogConflict);assert(!('ingredients_text'in cached));
current={...row,label_observed_at:'2020-01-01T00:00:00Z'};cached=await ctx.vvSavedUsdaEvidence(code);assert(!('ingredients_text'in cached));
current={...row,source_url:'https://evil.test/food-details/2652241/nutrients'};assert.equal(await ctx.vvSavedUsdaEvidence(code),null);
console.log('PASS: USDA public cache, freshness, source attribution and conflict isolation');
