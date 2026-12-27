import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const key=/const vvLookupAnon='([^']+)'/.exec(html)?.[1],pk=/const BASE='https:\/\/bluaqqfcsjudoiaxkbjn[.]supabase[.]co',KEY='(sb_publishable_[A-Za-z0-9_-]+)'/.exec(html)?.[1];
assert(key&&pk);
const base='https://bluaqqfcsjudoiaxkbjn.supabase.co/functions/v1/vv-live-product-lookup-v1',rest='https://bluaqqfcsjudoiaxkbjn.supabase.co/rest/v1/vv_live_open_evidence';
const headers={Origin:'https://verifiedvegan.app',Authorization:'Bearer '+key,apikey:key,Accept:'application/json'};
for(const [code,type,host] of [['3560070791460','beauty','world.openbeautyfacts.org'],['8020245091276','petfood','world.openpetfoodfacts.org'],['4026700381504','product','world.openproductsfacts.org']]){
 const [r,upstream]=await Promise.all([fetch(base+'?mode=enrich&barcode='+code,{headers,signal:AbortSignal.timeout(15000)}),fetch('https://'+host+'/api/v3/product/'+code+'.json?product_type='+type+'&fields=code,product_name,brands,ingredients_text,ingredients_text_en,lang,last_modified_t',{headers:{'User-Agent':'VerifiedVegan/1.0 (verifiedveganhelp@gmail.com)',Accept:'application/json'},signal:AbortSignal.timeout(12000),redirect:'manual'}).then(async r=>({http:r.status,product:r.ok?(await r.json()).product:null})).catch(e=>({http:'unavailable',product:null}))]);
 assert.equal(r.status,200);const data=await r.json();
 const res=await fetch(rest+'?select=code,name,product_type,ingredients_text,label_language,photo_url,screen_status,source_url&code=eq.'+code.padStart(14,'0'),{headers:{apikey:pk},signal:AbortSignal.timeout(15000)});
 assert.equal(res.status,200);const rows=await res.json(),row=rows[0];
 if(row){assert.equal(row.product_type,type);assert.equal(row.code,code.padStart(14,'0'));assert.equal(row.photo_url,null);}
 console.log(JSON.stringify({code,type,edge:data.status,upstream:upstream.http,upstreamLabel:!!(upstream.product?.ingredients_text||upstream.product?.ingredients_text_en),upstreamLanguage:upstream.product?.lang,stored:row?{name:row.name,label:!!row.ingredients_text,screen:row.screen_status,source:row.source_url}:null}));
}
const r=await fetch(base+'?barcode=0074305701160',{headers,signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);const data=await r.json();console.log('Current USDA source availability: '+data.status.usda);
const site=await fetch('https://verifiedvegan.app/index.html?vv_evidence_smoke=20261226',{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});assert.equal(site.status,200);const front=await site.text();assert(front.includes('async function vvSavedOpenEvidence(b)'));assert(front.includes('mode=enrich&barcode='));console.log('Production website serves evidence reuse and enrichment client.');
