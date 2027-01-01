import assert from 'node:assert/strict';
let handler,sourceCalls=0,writes=0,fail=false,spoof=false;
const saved=new Map(),root='https://db.test';
globalThis.Deno={env:{get:k=>({SUPABASE_URL:root,SUPABASE_ANON_KEY:'public-test-only',SUPABASE_SERVICE_ROLE_KEY:'service-test-only'})[k]},serve:f=>handler=f};
globalThis.fetch=async(input,init)=>{
 const u=new URL(input),h=init?.headers||{};
 if(u.hostname==='db.test'){
  if(u.pathname.endsWith('/rpc/vv_save_live_identity_v1')){
   writes++;assert.equal(h.Authorization,'Bearer service-test-only');
   const row=JSON.parse(init.body);assert(!('ingredients'in row)&&!('vegan_status'in row));
   if(fail)return new Response(null,{status:500});
   if(saved.has(row.p_code))return Response.json('already_saved');
   saved.set(row.p_code,{code:row.p_code,name:row.p_name,brand:row.p_brand,product_type:row.p_type,source_url:row.p_source_url,label_language:row.p_language});
   return Response.json('saved');
  }
  assert.equal(h.Authorization,'Bearer public-test-only');
  const key=(u.searchParams.get('code')||'').replace('eq.','');
  return Response.json(saved.has(key)?[saved.get(key)]:[]);
 }
 sourceCalls++;
 const raw=/\/(\d+)\.json$/.exec(u.pathname)[1];
 if(spoof)return Response.json({product:{code:'4006381333931',product_type:'food',product_name:'Fixture food',brands:'Fixture brand'}});
 if(u.hostname==='world.openfoodfacts.org'&&raw.endsWith('04'))return new Response(null,{status:302,headers:{Location:'https://world.openproductsfacts.org/api/v3/product/'+raw+'.json'}});
 return Response.json({product:{code:raw,product_type:u.hostname==='world.openproductsfacts.org'?'product':'food',product_name:'Fixture item',brands:'Fixture brand',ingredients_text:'Milk',image_front_url:'https://evil.test/false-photo',vegan_status:'Vegan'}});
};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
const call=async(code,mode='identity')=>{const r=await handler(new Request('https://edge.test/?mode='+mode+'&barcode='+code));return {http:r.status,body:await r.json()};};
let a=await call('4026700381504');assert.equal(a.body.status.persistence,'saved');assert.equal(a.body.products[0]._vvType,'product');assert(!('ingredients_text'in a.body.products[0]));assert(!('image_front_url'in a.body.products[0]));assert(!('vegan_status'in a.body.products[0]));assert.equal(sourceCalls,2);assert.equal(writes,1);
a=await call('04026700381504');assert.equal(a.body.status.persistence,'already_saved');assert.equal(a.body.status.open_food_facts,'saved_identity');assert.equal(sourceCalls,2);assert.equal(writes,1);
a=await call('4026700381505');assert.equal(a.http,400);assert.equal(writes,1);
spoof=true;a=await call('3560070791460');assert.equal(a.body.status.persistence,'no_match');assert.equal(writes,1);
spoof=false;fail=true;a=await call('3560070791460');assert.equal(a.body.status.persistence,'write_unavailable');assert.equal(a.body.products.length,1);assert.equal(writes,2);assert(!saved.has('03560070791460'));
fail=false;a=await call('3560070791460','full');assert.equal(a.body.status.persistence,'saved');assert.equal(writes,3);assert.equal(a.body.products[0].ingredients_text,'Milk');
console.log('PASS: persistence, exact barcode, service-only write, cache reuse, invalid rejection, no false claims, write failure isolation, full lookup persistence');

import fs from 'node:fs';
import vm from 'node:vm';
import {screen as catalogScreen} from '../supabase/functions/vv-live-product-lookup-v1/catalog-screen.mjs';
import {classify,vvUntrustedFoodIssue,vvExternalIngredientConflict} from '../supabase/functions/vv-live-product-lookup-v1/screen-core.mjs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const fn=html.slice(html.indexOf('async function vvExistingSourceLookup(b)'),html.indexOf('// Non-food labels require a separate conservative screen'));
let direct=null,local=null,bulk=[],full=[],persistCalls=0,fullCalls=0,identityReads=0;
const ctx=vm.createContext({
 vvSavedOpenEvidence:async()=>null,vvSavedUsdaEvidence:async()=>null,vvMergeSavedOpenEvidence:(base,cached)=>base||cached,
 vvCacheExternalEvidence:async()=>{persistCalls++;return 'saved';},vvOpenPhotoSource:()=>false,
 vvImportedBarcodeLookup:async()=>({matches:bulk,nutritionRows:[],errors:0}),
 externalLookup:async()=>direct,vvPublicImportedIdentity:async()=>{identityReads++;return local;},
 vvSharedClassify:(raw,name,lang)=>{const r=catalogScreen({name,ingredients:raw,label_language:lang});return {...r,ambiguityWarnings:r.warnings}},
 classify,vvUntrustedFoodIssue,vvExternalIngredientConflict,
 quality:x=>!!x,vvSupplementalIdentityLookup:()=>null,vvNutritionValues:()=>({}),nutritionAmount:x=>x??null,
 vvLiveServerLookup:async()=>{fullCalls++;return full;},vvMergeLiveServer:(base,live)=>base||live[0],
 vvCacheExternalIdentity:async()=>{persistCalls++;return 'saved';},vvAltImage:x=>x||'',
 vvIdentityPhotoSameProduct:()=>true,sameBarcode:(a,b)=>a===b,digits:x=>x
});
vm.runInContext(fn,ctx);
const barcode='4026700381504';
direct={code:barcode,product_name:'Fixture',brands:'Fixture brand',_vvType:'product'};
let found=await ctx.vvExistingSourceLookup(barcode);assert.equal(found.product,direct);assert.equal(persistCalls,1);assert.equal(fullCalls,0);assert.equal(identityReads,1);
local={...direct,_vvIdentitySourceUrl:'https://world.openproductsfacts.org/product/'+barcode};
found=await ctx.vvExistingSourceLookup(barcode);assert.equal(found.product,direct);assert.equal(persistCalls,1);assert.equal(identityReads,2);
direct=null;found=await ctx.vvExistingSourceLookup(barcode);assert.equal(found.product,local);assert.equal(fullCalls,1);assert.equal(persistCalls,1);
local=null;direct={code:barcode,product_name:'Fixture',brands:'Fixture brand',_vvType:'food',ingredients_text:'Water',image_front_url:'fixture-photo'};
found=await ctx.vvExistingSourceLookup(barcode);assert.equal(found.product,direct);assert.equal(persistCalls,2);
direct={...direct,ingredients_text:''};full=[{...direct,ingredients_text:'Water'}];
found=await ctx.vvExistingSourceLookup(barcode);assert.equal(fullCalls,2);assert.equal(persistCalls,2);
console.log('PASS: direct nonfood and food persistence, saved identity reuse, source failure fallback, incomplete label live route');

