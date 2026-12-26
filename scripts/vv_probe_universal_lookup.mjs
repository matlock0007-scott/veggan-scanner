// Read-only integration probe: public Product Opener endpoints, no database credentials,
// no uploads or cached data writes. Positive controls use the fresh official non-food preview artifact (run 51971483056) and documented beauty example.
import assert from 'node:assert/strict';
let handler;
globalThis.Deno={env:{get:()=>undefined},serve:f=>handler=f};
const realFetch=globalThis.fetch;
globalThis.fetch=async (input,options)=>{const u=new URL(input);const res=await realFetch(input,options);console.log(JSON.stringify({upstream:u.hostname,barcode:u.pathname.split('/').at(-1),http:res.status,redirect_host:res.headers.get('location')?new URL(res.headers.get('location'),u).hostname:null}));return res;};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
let failures=0;
for(const [code,type] of [['4026700381504','product'],['3560070791460','beauty'],['8020245091276','petfood'],['3017620422003','food']]){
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
