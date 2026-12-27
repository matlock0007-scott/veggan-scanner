// Read-only smoke check of the deployed anonymous product lookup route.
// Use only the public anon credential already shipped in the app; never print it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const key=/const vvLookupAnon='([^']+)'/.exec(html)?.[1];
assert(key);
const base='https://bluaqqfcsjudoiaxkbjn.supabase.co/functions/v1/vv-live-product-lookup-v1';
const origin='https://verifiedvegan.app';
const pre=await fetch(base,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'authorization,apikey'}});
assert.equal(pre.status,204);assert.equal(pre.headers.get('access-control-allow-origin'),origin);
for(const [code,type] of [['3560070791460','beauty'],['3017620422003','food']]){
 const r=await fetch(base+'?barcode='+code,{headers:{Origin:origin,Authorization:'Bearer '+key,apikey:key,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);assert.equal(r.headers.get('access-control-allow-origin'),origin);
 const data=await r.json(),p=data.products.find(p=>p._vvType===type);
 console.log(JSON.stringify({code,type,http:r.status,source_status:data.status.open_food_facts,matched:!!p,name:p?.product_name,brand:p?.brands,source:p?._vvIdentitySourceUrl||p?._source}));
 assert(p);assert.equal(String(p.code).padStart(14,'0'),code.padStart(14,'0'));
 if(type==='beauty'){assert(p._vvSupplementalIdentity);assert(!('ingredients_text'in p)&&!('image_front_url'in p)&&!('vegan_status'in p));}
}
console.log('Production anonymous edge lookup and CORS passed for food and beauty.');

const pk=/const BASE='https:\/\/bluaqqfcsjudoiaxkbjn[.]supabase[.]co',KEY='(sb_publishable_[A-Za-z0-9_-]+)'/.exec(html)?.[1];
assert(pk,'public key');
const rest='https://bluaqqfcsjudoiaxkbjn.supabase.co/rest/v1/vv_catalog_identity';
const cols='code,name,brand,product_type,label_language,source_url,source_date,country';
let cursor='';
for(let i=0;i<2;i++){
 const u=new URL(rest);
 u.searchParams.set('select',cols);u.searchParams.set('order','code.asc');u.searchParams.set('limit','3');
 if(cursor)u.searchParams.set('code','gt.'+cursor);
 const res=await fetch(u,{headers:{apikey:pk,Accept:'application/json'},signal:AbortSignal.timeout(15000),redirect:'error'});
 assert.equal(res.status,200);
 const rows=await res.json();assert.equal(rows.length,3);assert(rows.every(r=>r.code>cursor&&r.source_url.startsWith('https://world.openfoodfacts.org/product/')));
 cursor=rows.at(-1).code;
 console.log('Public ODbL export page '+(i+1)+' validated, cursor '+cursor);
}
