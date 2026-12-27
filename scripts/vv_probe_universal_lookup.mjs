import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const key=/const vvLookupAnon='([^']+)'/.exec(html)?.[1],pk=/const BASE='https:\/\/bluaqqfcsjudoiaxkbjn[.]supabase[.]co',KEY='(sb_publishable_[A-Za-z0-9_-]+)'/.exec(html)?.[1];assert(key&&pk);
const base='https://bluaqqfcsjudoiaxkbjn.supabase.co/functions/v1/vv-live-product-lookup-v1',rest='https://bluaqqfcsjudoiaxkbjn.supabase.co/rest/v1/vv_live_usda_evidence';
const headers={Origin:'https://verifiedvegan.app',Authorization:'Bearer '+key,apikey:key,Accept:'application/json'};
let saved=0;const statuses=new Set();
for(const code of ['00855694004410','00057864000127','00011150152136']){
 const r=await fetch(base+'?mode=usda&barcode='+code,{headers,signal:AbortSignal.timeout(17000)});assert.equal(r.status,200);const data=await r.json();
 const res=await fetch(rest+'?select=code,name,brand,fdc_id,source_url,source_license,ingredients_text,screen_status,screen_version&code=eq.'+code,{headers:{apikey:pk,Accept:'application/json'},signal:AbortSignal.timeout(15000)});assert.equal(res.status,200);const rows=await res.json(),row=rows[0];
 if(['saved','enriched','already_saved'].includes(data.status.usda_enrichment)){assert(row);assert.equal(row.code,code);assert(row.ingredients_text);assert(row.source_license.includes('CC0'));assert.equal(row.source_url,'https://fdc.nal.usda.gov/food-details/'+row.fdc_id+'/nutrients');assert.equal(row.screen_version,'f71e5d295921527b');saved++;statuses.add(row.screen_status);}
 console.log(JSON.stringify({code,edge:data.status,stored:row?{name:row.name,brand:row.brand,source:row.source_url,label:!!row.ingredients_text,screen:row.screen_status}:null}));
}
assert(saved>=1,'No actual USDA labels saved');console.log('Live USDA verified source records: '+saved+'; derived statuses '+[...statuses].join(', '));
const site=await fetch('https://verifiedvegan.app/index.html?vv_usda_evidence_smoke=20261226',{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});assert.equal(site.status,200);const front=await site.text();console.log('Current website USDA client served='+front.includes('async function vvSavedUsdaEvidence(b)'));
