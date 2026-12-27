import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
let handler,key='fixture-key',mode='review',current='',calls=0,claims=0,saves=0,finish=[],factsCalls=0;
const clock=Date.now;let tick=clock();Date.now=()=>tick;
const env={SUPABASE_URL:'https://db.test',SUPABASE_SERVICE_ROLE_KEY:'private-fixture',SUPABASE_ANON_KEY:'public-fixture'};
globalThis.Deno={env:{get:n=>n==='SERPER_API_KEY'?key:env[n]},serve:f=>handler=f};
const barcode=n=>{const base='987654321'+String(n).padStart(2,'0');return base+(10-[...base].reverse().reduce((a,x,i)=>a+Number(x)*(i%2?1:3),0)%10)%10;};
const ids=[{name:'Fixture lemon drink',brand:'Fixture Brand',product_type:'food'}];
const urlFor=b=>'https://images.openfoodfacts.org/images/products/'+b.slice(0,3)+'/'+b.slice(3,6)+'/'+b.slice(6,9)+'/'+b.slice(9)+'/front_en.1.400.jpg';
const other=barcode(98);
globalThis.fetch=async(input,init={})=>{
 const u=new URL(input);
 if(u.hostname==='db.test'){
  assert.equal(init.headers.Authorization,'Bearer private-fixture');
  const p=JSON.parse(init.body);const endpoint=u.pathname.split('/').at(-1);
  if(endpoint==='vv_serper_photo_context_v1'){
   if(mode==='existing')return Response.json({status:'photo_exists'});
   if(mode==='unknown')return Response.json({status:'identity_required'});
   if(mode==='conflict')return Response.json({status:'identity_conflict'});
   if(mode==='db_fail')return new Response(null,{status:503});
   if(mode==='variant_conflict')return Response.json({status:'eligible',identities:[...ids,{...ids[0],name:'Fixture orange drink'}]});
   return Response.json({status:'eligible',identities:ids});
  }
  if(endpoint==='vv_reserve_serper_photo_v1'){
   claims++;
   if(mode==='cap')return Response.json({status:'trial_limit'});
   if(mode==='duplicate')return Response.json({status:'already_attempted'});
   if(mode==='held')return Response.json({status:'provider_hold'});
   if(mode==='reservation_failure')return new Response(null,{status:503});
   return Response.json({status:'reserved',identities:ids});
  }
  if(endpoint==='vv_finish_serper_photo_v1'){finish.push(p);assert.equal(p.p_urls.length,p.p_image_urls.length);return Response.json(true);}
  if(endpoint==='vv_save_live_open_evidence_v1'){
   saves++;assert.equal(p.p.code,current.padStart(14,'0'));assert.equal(p.p.photo_url,urlFor(current));
   assert.equal(p.p.ingredients_text,null);assert.equal(p.p.screen_status,'Needs Verification');assert(!('vegan_status' in p.p));
   return Response.json('enriched');
  }
  assert.fail('Unexpected DB request '+endpoint);
 }
 if(u.hostname==='world.openfoodfacts.org'){
  factsCalls++;assert.equal(init.redirect,'manual');assert(u.pathname.includes('/api/v3/product/'));
  const source={code:current,product_type:'food',brands:ids[0].brand,product_name:ids[0].name,ingredients_text:'Milk',lang:'en'};
  if(mode==='free')return Response.json({product:{...source,selected_images:{front:{display:{en:urlFor(current)}}}}});
  if(mode==='recover'&&factsCalls>1)return Response.json({product:{...source,image_front_url:urlFor(current)}});
  if(mode==='wrong_barcode'&&factsCalls>1)return Response.json({product:{...source,code:other,image_front_url:urlFor(current)}});
  if(mode==='wrong_variant'&&factsCalls>1)return Response.json({product:{...source,product_name:'Fixture orange drink',image_front_url:urlFor(current)}});
  if(mode==='unselected'&&factsCalls>1)return Response.json({product:{...source,image_front_url:urlFor(current).replace('.1.400','.2.400')}});
  return Response.json({product:source});
 }
 assert.equal(u.hostname,'google.serper.dev');assert.equal(u.pathname,'/images');assert.equal(init.headers['X-API-KEY'],'fixture-key');assert.equal(init.redirect,'error');calls++;
 const q=JSON.parse(init.body).q;assert(q.includes('"'+current+'"'));assert(q.includes(ids[0].name));assert(!q.includes('fixture-key'));
 if(mode==='rate')return new Response(null,{status:429});
 if(mode==='auth')return new Response(null,{status:401});
 if(mode==='none')return Response.json({images:[{link:'https://site.test/item/'+other,imageUrl:'https://site.test/photo.jpg',title:other}]});
 if(['recover','wrong_barcode','wrong_variant','unselected'].includes(mode))return Response.json({images:[{link:'https://world.openfoodfacts.org/product/'+current+'/fixture',imageUrl:urlFor(current),title:current}]});
 return Response.json({images:[
  {link:'https://retailer.test/product/'+current,imageUrl:'https://retailer.test/photo.jpg',title:'Fixture Brand Fixture lemon drink '+current},
  {link:'https://other.test/product/'+other,imageUrl:'https://other.test/photo.jpg',title:other},
  {link:'http://bad.test/'+current,imageUrl:'https://bad.test/a.jpg',title:current},
  {link:'https://retailer.test/product/'+current,imageUrl:'https://retailer.test/photo.jpg',title:current}]});
};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
const run=async(n,m)=>{mode=m;current=barcode(n);factsCalls=0;tick+=61000;const r=await handler(new Request('https://edge.test/?mode=photo&barcode='+current));assert.equal(r.status,200);const data=await r.json();assert.deepEqual(data.products,[]);assert.deepEqual(data.web_candidates,[]);return data.status.photo;};
assert.equal(await run(1,'existing'),'photo_exists');assert.equal(calls,0);assert.equal(claims,0);
assert.equal(await run(2,'unknown'),'identity_required');assert.equal(calls,0);
assert.equal(await run(3,'conflict'),'identity_conflict');assert.equal(await run(4,'variant_conflict'),'identity_conflict');
assert.equal(await run(5,'db_fail'),'budget_unavailable');
assert.equal(await run(6,'free'),'photo_saved');assert.equal(saves,1);assert.equal(calls,0);assert.equal(claims,0);
assert.equal(await run(7,'cap'),'trial_limit');assert.equal(await run(8,'duplicate'),'already_attempted');assert.equal(await run(9,'held'),'provider_hold');assert.equal(await run(10,'reservation_failure'),'budget_unavailable');assert.equal(calls,0);
assert.equal(await run(11,'review'),'candidates_unreviewed');assert.equal(saves,1);assert.equal(finish.at(-1).p_urls.length,1);assert.equal(finish.at(-1).p_image_urls[0],'https://retailer.test/photo.jpg');
assert.equal(await run(12,'recover'),'photo_saved');assert.equal(saves,2);
assert.equal(await run(13,'wrong_barcode'),'candidates_unreviewed');assert.equal(saves,2);
assert.equal(await run(14,'wrong_variant'),'candidates_unreviewed');assert.equal(saves,2);
assert.equal(await run(15,'unselected'),'candidates_unreviewed');assert.equal(saves,2);
assert.equal(await run(16,'none'),'no_matching_candidates');
assert.equal(await run(17,'rate'),'rate_limited');assert.equal(await run(18,'auth'),'credential_rejected');
key='';assert.equal(await run(19,'review'),'api_key_required');
const r=await handler(new Request('https://edge.test/?mode=photo&barcode=999999999999'));assert.equal(r.status,400);
Date.now=clock;
console.log('PASS: 20 photo routes: free selected photo, already present, exact identity, shared budget, duplicate, credential hold, private review pointers, exact licensed recovery, wrong barcode/variant/stale-image rejection, no label writes, no-key gate.');
// Actual client function with a controlled result and asynchronous response.
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const start=html.indexOf('const vvSerperPhotoPending='),end=html.indexOf('async function vvSavedUsdaEvidence',start);
assert(start>0&&end>start);
const fakeCode=barcode(21),product={code:fakeCode,product_name:'Fixture lemon drink',brands:'Fixture Brand',_vvType:'food',image_front_url:urlFor(fakeCode)};
let applied=[],network=0;
const fields={productName:{value:'Fixture lemon drink'},brand:{value:'Fixture Brand'},source:{append:()=>{}}};
const c=vm.createContext({Set,AbortController,setTimeout,clearTimeout,URL,BASE:'https://db.test',vvLookupAnon:'public',photoUrl:'',selectedPhoto:null,vvScannedCategoryRecord:null,vvResultRevision:1,vvPictureRequest:1,lookupSerial:1,barcode:fakeCode,$:id=>fields[id],vvGs1Key:s=>s.padStart(14,'0'),clean:s=>String(s??'').trim(),vvGenericIdentity:s=>!s,sameBarcode:(a,b)=>a===b,vvSavedOpenEvidence:async()=>product,vvIdentityPhotoSameProduct:(a,b)=>a.product_name===b.product_name&&a.brands===b.brands,vvAltImage:s=>s,vvOpenPhotoSource:()=>true,setPicture:s=>applied.push(s),vvAppendIdentityPhotoCredit:()=>{},fetch:async()=>{network++;return Response.json({status:{photo:'photo_saved'}});}});
vm.runInContext(html.slice(start,end),c);
await c.vvRecoverMissingSerperPhoto(fakeCode,1);assert.deepEqual(applied,[product.image_front_url]);
c.photoUrl='https://existing.test/p.jpg';await c.vvRecoverMissingSerperPhoto(fakeCode,1);assert.equal(network,1);
c.photoUrl='';c.selectedPhoto={};await c.vvRecoverMissingSerperPhoto(fakeCode,1);assert.equal(network,1);
c.selectedPhoto=null;c.fetch=async()=>{c.lookupSerial=2;return Response.json({status:{photo:'photo_saved'}});};await c.vvRecoverMissingSerperPhoto(fakeCode,1);assert.equal(applied.length,1);
console.log('PASS: result integration only displays compatible saved photo, protects existing/user photo and stale scans.');
