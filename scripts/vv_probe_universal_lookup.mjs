// Read-only integration probe: public Product Opener endpoints, no database credentials,
// no uploads or cached data writes. Positive controls are provider-documented samples.
import assert from 'node:assert/strict';
let handler;
globalThis.Deno={env:{get:()=>undefined},serve:f=>handler=f};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
let failures=0;
for(const [code,type] of [['3760044183738','product'],['3560070791460','beauty'],['3017620422003','food']]){
 try{
  const r=await handler(new Request('https://test.invalid/?barcode='+code));
  const body=await r.json();
  const match=body.products.find(p=>p._vvType===type);
  console.log(JSON.stringify({code,expected:type,http:r.status,source_status:body.status.open_food_facts,matched:!!match,identity:match?{brand:match.brands,name:match.product_name||match.product_name_en,source:match._vvIdentitySourceUrl||match._source}:null}));
  assert.equal(r.status,200);
  assert(match,'Expected typed exact identity not recovered');
  assert.equal(String(match.code).padStart(14,'0'),code.padStart(14,'0'));
  if(type!=='food'){assert(match._vvSupplementalIdentity);for(const key of ['ingredients_text','ingredients_text_en','image_front_url','labels_tags','vegan_status'])assert(!(key in match));}
 }catch(e){failures++;console.error(code+': '+e.message);}
}
if(failures)process.exitCode=1;
