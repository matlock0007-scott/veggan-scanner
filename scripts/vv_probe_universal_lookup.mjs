import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const key=/const vvLookupAnon='([^']+)'/.exec(html)?.[1],pk=/const BASE='https:\/\/bluaqqfcsjudoiaxkbjn[.]supabase[.]co',KEY='(sb_publishable_[A-Za-z0-9_-]+)'/.exec(html)?.[1];assert(key&&pk);
const base='https://bluaqqfcsjudoiaxkbjn.supabase.co/functions/v1/vv-live-product-lookup-v1',rest='https://bluaqqfcsjudoiaxkbjn.supabase.co/rest/v1/';
const headers={Origin:'https://verifiedvegan.app',Authorization:'Bearer '+key,apikey:key,Accept:'application/json'};
for(const [code,mode,table,expected] of [['00011150152136','usda','vv_live_usda_evidence','Not Vegan'],['00057864000127','usda','vv_live_usda_evidence','Vegan'],['00074305701160','enrich','vv_live_open_evidence','Vegan']]){
 const r=await fetch(base+'?mode='+mode+'&barcode='+code,{headers,signal:AbortSignal.timeout(17000)});assert.equal(r.status,200);const d=await r.json();const status=mode==='usda'?d.status.usda_enrichment:d.status.enrichment;assert.equal(status,'already_saved');
 const response=await fetch(rest+table+'?select=code,name,screen_status,screen_version,source_url&code=eq.'+code,{headers:{apikey:pk},signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);const row=(await response.json())[0];assert(row);assert.equal(row.screen_status,expected);assert.equal(row.screen_version,'1a75ad32b65a5e83');console.log(JSON.stringify({code,repeat:status,screen:row.screen_status,version:row.screen_version}));
}
let verified=false;for(let i=0;i<3;i++){const site=await fetch('https://verifiedvegan.app/index.html?vv_final_evidence_smoke=20261226-'+i,{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(20000)});assert.equal(site.status,200);const front=await site.text();if(front.includes('function vvNestedAdvisoryParts(raw)')&&front.includes('async function vvSavedUsdaEvidence(b)')&&front.includes('async function vvSavedOpenEvidence(b)')){verified=true;break;}await new Promise(r=>setTimeout(r,4000));}
assert(verified,'New classifier and source caches not yet served by production website');
console.log('Production website serves corrected nested advisory classifier and both persistent source caches.');
