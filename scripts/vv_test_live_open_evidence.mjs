import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {vvNonFoodResult} from '../supabase/functions/vv-live-product-lookup-v1/screen-core.mjs';
for(const [label,want] of [['Aqua, synthetic beeswax','Vegan'],['Aqua, synthetic beeswax, beeswax','Not Vegan'],['Aqua, plant-based keratin','Vegan'],['Aqua, plant-based keratin, lanolin','Not Vegan']])assert.equal(vvNonFoodResult(label,{_vvType:'beauty'}).status,want,label);
const classifierRoot=new URL('../supabase/functions/vv-live-product-lookup-v1/',import.meta.url);
const RULE_VERSION=createHash('sha256').update(fs.readFileSync(new URL('screen-core.mjs',classifierRoot))).update(fs.readFileSync(new URL('catalog-screen.mjs',classifierRoot))).digest('hex').slice(0,16);
const gtin=n=>{const prefix='301762042'+String(n).padStart(3,'0');const sum=[...prefix].reverse().reduce((v,x,i)=>v+Number(x)*(i%2?1:3),0);return prefix+((10-sum%10)%10);};
const projects={food:'world.openfoodfacts.org',beauty:'world.openbeautyfacts.org',product:'world.openproductsfacts.org',petfood:'world.openpetfoodfacts.org'};
const fixtures=[
 {type:'food',label:'Water, salt',screen:'Vegan',photo:true,traces:['en:milk']},
 {type:'food',label:'Milk, sugar',screen:'Not Vegan',photo:true},
 {type:'food',label:'Water, salt',screen:'Needs Verification',allergens:['en:milk']},
 {type:'food',label:'Ingredients not available',screen:'Needs Verification',photo:true},
 {type:'beauty',label:'Aqua, cera alba',screen:'Not Vegan',wrongPhoto:true},
 {type:'petfood',label:'Rice, bone meal',screen:'Not Vegan'},
 {type:'product',label:'Water, sodium cocoate',screen:'Vegan'},
 {type:'food',label:'Water, salt',screen:'Vegan',wrongPhoto:true},
 {type:'food',label:'Water, salt',spoof:true},
 {type:'food',label:'Ingredients not available',noEvidence:true}
];
const fake=new Map(fixtures.map((x,i)=>[gtin(i),x]));const rows=new Map();let handler;
globalThis.Deno={env:{get:k=>({SUPABASE_URL:'https://db.test',SUPABASE_SERVICE_ROLE_KEY:'private-test',SUPABASE_ANON_KEY:'public-test'})[k]},serve:f=>handler=f};
globalThis.fetch=async(url,init)=>{
 const u=new URL(url);
 if(u.hostname==='db.test'){
  if(u.pathname.endsWith('/vv_catalog_identity')){assert.equal(init.headers.Authorization,'Bearer public-test');const key=u.searchParams.get('code')?.slice(3);const raw=String(key||'').slice(-13),f=fake.get(raw);return Response.json(f?.type==='beauty'?[{code:key,name:'Fixture item',brand:'Fixture brand',product_type:f.type,source_url:'https://'+projects[f.type]+'/product/'+raw}]:[]);}
  assert.equal(init.headers.Authorization,'Bearer private-test');
  if(u.pathname.endsWith('vv_save_live_identity_v1'))return Response.json('existing_catalog');
  assert(u.pathname.endsWith('vv_save_live_open_evidence_v1'));
  const p=JSON.parse(init.body).p;assert.equal(p.screen_version,RULE_VERSION);assert(!('vegan_status'in p));rows.set(p.code,p);return Response.json('saved');
 }
 const raw=/\/(\d+)\.json$/.exec(u.pathname)[1],f=fake.get(raw.slice(-13));assert(f);
 if(u.hostname==='world.openfoodfacts.org'&&f.type!=='food')return new Response(null,{status:302,headers:{Location:'https://'+projects[f.type]+'/api/v3/product/'+raw+'.json'}});
 assert.equal(u.hostname,projects[f.type]);
 const pic='https://images.openfoodfacts.org/images/products/'+raw.slice(0,3)+'/'+raw.slice(3,6)+'/'+raw.slice(6,9)+'/'+raw.slice(9)+'/front_en.1.400.jpg';
 return Response.json({product:{code:f.spoof?'4006381333931':raw,product_type:f.type,brands:'Fixture brand',product_name:'Fixture item',ingredients_text_en:f.label,lang:'en',allergens_tags:f.allergens||[],traces_tags:f.traces||[],image_front_url:f.photo?pic:f.wrongPhoto?'https://images.openfoodfacts.org/images/products/400/638/133/3931/front_en.1.400.jpg':'',vegan_status:'Vegan',last_modified_t:1700000000}});
};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
for(const [code,f] of fake){
 const response=await handler(new Request('https://edge.test/?mode=enrich&barcode='+code));
 assert.equal(response.status,200);const data=await response.json(),r=rows.get(code.padStart(14,'0'));
 if(f.spoof||f.noEvidence){assert(!r);assert(['no_match','no_evidence'].includes(data.status.enrichment));continue;}
 assert.equal(data.status.enrichment,'saved');assert(r);assert.equal(r.product_type,f.type);assert.equal(r.screen_status,f.screen);
 assert.equal(!!r.photo_url,!!f.photo);assert.equal(r.ingredients_text,f.label==='Ingredients not available'?null:f.label);
 assert.deepEqual(r.traces_tags,f.traces||[]);assert.equal(r.source_modified_at,'2023-11-14T22:13:20.000Z');assert(!('ingredients_text'in data.products[0]));
}
console.log('PASS: exact-source enrichment fixtures, screening, no upstream claims, photo identity/licensing, cross-contact, missing evidence, wrong barcode');
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const cut=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)+1));
const code='3017620422003',key=code.padStart(14,'0');
const row={code:key,name:'Fixture item',brand:'Fixture brand',product_type:'food',source_url:'https://world.openfoodfacts.org/product/'+code,ingredients_text:'Water, salt',label_language:'en',label_observed_at:new Date().toISOString(),traces_tags:['en:milk'],allergens_tags:[],analysis_tags:[],photo_url:'https://images.openfoodfacts.org/images/products/301/762/042/2003/front_en.1.400.jpg',photo_license:'CC BY-SA (Open Food Facts contributors)',screen_status:'Vegan',screen_version:RULE_VERSION,conflict:false};
let current={...row};
const ctx=vm.createContext({URL,Date,Map,Set,clean:x=>String(x??'').trim(),digits:x=>String(x??'').replace(/\D/g,''),sameBarcode:(a,b)=>String(a).padStart(14,'0')===String(b).padStart(14,'0'),vvGenericIdentity:x=>!x,quality:x=>!!x,vvImportedIdentityRelation:(a,b)=>a.brands===b.brands&&a.product_name===b.product_name?'match':'name-conflict',request:async()=>[current]});
vm.runInContext(cut('function vvGs1Key(raw)','function variants(b)')+cut('function vvOpenPhotoSource(url,code)','function vvPhotoCredit(container,url,code)')+cut('function vvIdentityPhotoSameProduct(current,identity)','function vvScanSourceText')+cut('function vvImportedIdentitySource(row,canonical)','async function vvPublicImportedIdentity(b)')+cut('async function vvSavedOpenEvidence(b)','function vvCachedEvidenceResult(raw,ext)'),ctx);
let cached=await ctx.vvSavedOpenEvidence(code);assert.equal(cached.ingredients_text,'Water, salt');assert.equal(cached.image_front_url,row.photo_url);assert.equal(cached._vvCachedLabel,true);assert.equal(cached.traces_tags[0],'en:milk');
assert.equal(ctx.vvMergeSavedOpenEvidence(null,cached,code),cached);
const base={code,product_name:row.name,brands:row.brand,_vvType:'food'};
assert.equal(ctx.vvMergeSavedOpenEvidence(base,cached,code).ingredients_text,row.ingredients_text);
assert.equal(ctx.vvMergeSavedOpenEvidence({...base,ingredients_text:'Milk'},cached,code)._vvCatalogConflict,true);
assert.equal(ctx.vvMergeSavedOpenEvidence({...base,_vvType:'beauty'},cached,code)._vvCatalogConflict,true);
current={...row,conflict:true};cached=await ctx.vvSavedOpenEvidence(code);assert(cached._vvCatalogConflict);assert(!('ingredients_text'in cached));assert(!('image_url'in cached));
current={...row,label_observed_at:'2020-01-01T00:00:00Z'};cached=await ctx.vvSavedOpenEvidence(code);assert(!('ingredients_text'in cached));assert.equal(cached.image_front_url,row.photo_url);
current={...row,source_url:'https://evil.test/product/'+code};assert.equal(await ctx.vvSavedOpenEvidence(code),null);
console.log('PASS: cached evidence read, freshness, fallback, matching, label changes, category conflict, stale labels, source rejection');

