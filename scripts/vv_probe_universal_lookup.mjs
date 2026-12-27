import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const key=/const vvLookupAnon='([^']+)'/.exec(html)?.[1],pk=/const BASE='https:\/\/bluaqqfcsjudoiaxkbjn[.]supabase[.]co',KEY='(sb_publishable_[A-Za-z0-9_-]+)'/.exec(html)?.[1];
assert(key&&pk);
const base='https://bluaqqfcsjudoiaxkbjn.supabase.co/functions/v1/vv-live-product-lookup-v1',rest='https://bluaqqfcsjudoiaxkbjn.supabase.co/rest/v1/vv_live_open_evidence';
const headers={Origin:'https://verifiedvegan.app',Authorization:'Bearer '+key,apikey:key,Accept:'application/json'};
const results=[];
for(const [code,type] of [['3017620422003','food'],['0074305701160','food'],['0855694004410','food'],['3560070791460','beauty'],['8020245091276','petfood'],['4026700381504','product']]){
 const r=await fetch(base+'?mode=enrich&barcode='+code,{headers,signal:AbortSignal.timeout(15000)});
 assert.equal(r.status,200);const d=await r.json();
 const p=await fetch(rest+'?select=code,name,brand,product_type,source_url,ingredients_text,label_language,label_observed_at,photo_url,photo_license,screen_status,screen_version,conflict&code=eq.'+code.padStart(14,'0'),{headers:{apikey:pk,Accept:'application/json'},signal:AbortSignal.timeout(15000)});
 assert.equal(p.status,200);const rows=await p.json();const item=rows[0];
 if(['saved','enriched','already_saved'].includes(d.status.enrichment)){assert.equal(rows.length,1);assert.equal(item.product_type,type);assert.equal(item.code,code.padStart(14,'0'));assert.equal(item.screen_version,'f71e5d295921527b');assert(item.ingredients_text||item.photo_url);if(item.photo_url){assert.equal(type,'food');assert(item.photo_license.includes('CC BY-SA'));}results.push(item);}
 console.log(JSON.stringify({code,type,status:d.status,stored:item?{name:item.name,brand:item.brand,label:!!item.ingredients_text,photo:!!item.photo_url,screen:item.screen_status,source:item.source_url}:null}));
}
assert(results.some(r=>r.ingredients_text&&r.photo_url),'expected real label plus photo');
assert(results.some(r=>r.screen_status==='Not Vegan'),'expected actual non-vegan screening');
assert(results.some(r=>r.screen_status==='Vegan'),'expected actual vegan ingredient screening');
for(const item of results.filter(x=>x.photo_url).slice(0,2)){try{const res=await fetch(item.photo_url,{method:'HEAD',signal:AbortSignal.timeout(10000),redirect:'error'});console.log('Photo source HTTP '+res.status+' for '+item.code);}catch(e){console.log('Photo source HEAD unavailable for '+item.code);}}
const exp=await fetch(rest+'?select=code,name,source_url,screen_version&order=code.asc&limit=2',{headers:{apikey:pk,Accept:'application/json'},signal:AbortSignal.timeout(15000)});assert.equal(exp.status,200);const first=await exp.json();assert(first.length>0);
const next=await fetch(rest+'?select=code,name,source_url,screen_version&order=code.asc&limit=2&code=gt.'+first.at(-1).code,{headers:{apikey:pk,Accept:'application/json'},signal:AbortSignal.timeout(15000)});assert.equal(next.status,200);assert((await next.json()).every(x=>x.code>first.at(-1).code));
console.log('LIVE evidence persistence, source-specific screening and public export pagination verified for '+results.length+' products.');
