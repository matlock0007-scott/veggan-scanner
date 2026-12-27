import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const key=/const vvLookupAnon='([^']+)'/.exec(html)?.[1];
const pk=/const BASE='https:\/\/bluaqqfcsjudoiaxkbjn[.]supabase[.]co',KEY='(sb_publishable_[A-Za-z0-9_-]+)'/.exec(html)?.[1];
assert(key&&pk);
const base='https://bluaqqfcsjudoiaxkbjn.supabase.co/functions/v1/vv-live-product-lookup-v1';
const rest='https://bluaqqfcsjudoiaxkbjn.supabase.co/rest/v1/vv_catalog_identity';
const origin='https://verifiedvegan.app',headers={Origin:origin,Authorization:'Bearer '+key,apikey:key,Accept:'application/json'};
async function call(code,mode){const r=await fetch(base+'?barcode='+code+'&mode='+mode,{headers,signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);assert.equal(r.headers.get('access-control-allow-origin'),origin);return r.json();}
for(const [code,type] of [['4026700381504','product'],['3560070791460','beauty'],['8020245091276','petfood']]){
 const first=await call(code,'identity');
 console.log(JSON.stringify({code,type,first:first.status}));
 assert(['saved','already_saved'].includes(first.status.persistence));
 const item=first.products[0];assert.equal(item._vvType,type);assert.equal(item.code.padStart(14,'0'),code.padStart(14,'0'));
 for(const k of ['ingredients_text','vegan_status','image_front_url'])assert(!(k in item));
 const r=await fetch(rest+'?select=code,name,brand,product_type,source_url,source_date&code=eq.'+code.padStart(14,'0'),{headers:{apikey:pk,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);const rows=await r.json();assert.equal(rows.length,1);assert.equal(rows[0].product_type,type);assert.equal(rows[0].name,item.product_name);assert.equal(rows[0].brand,item.brands);assert(rows[0].source_date);
 const second=await call(code.padStart(14,'0'),'identity');
 assert.equal(second.status.open_food_facts,'saved_identity');assert.equal(second.status.persistence,'already_saved');assert.equal(second.products[0].product_name,item.product_name);
 console.log(JSON.stringify({code,type,name:item.product_name,brand:item.brands,first:first.status.persistence,readback:rows[0],repeat:second.status}));
}
const food=await call('3017620422003','identity');assert(['saved','already_saved','existing_catalog'].includes(food.status.persistence));assert.equal(food.products[0]._vvType,'food');console.log('Food lookup '+JSON.stringify(food.status));
console.log('Live permanent identity saves and public reads verified.');
