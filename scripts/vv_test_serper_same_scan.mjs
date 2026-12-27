import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const before=fs.existsSync(new URL('../index.before-same-scan-serper.html',import.meta.url))?fs.readFileSync(new URL('../index.before-same-scan-serper.html',import.meta.url),'utf8'):null;
const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1));
const code='3560070791460';
const key=x=>String(x).padStart(14,'0');
const product={code,product_name:'Fixture beans',brands:'Fixture',_vvType:'food',ingredients_text:'Beans, water, salt',_vvCachedLabel:true,_vvDurableEvidence:true};
const msg={textContent:''};
let mode='delayed',reads=0,calls=0,active=true,live=[],local=null,direct=null,waitCalls=0,waited;
const ctx=vm.createContext({
 URL,Date,Promise,setTimeout,clearTimeout,vvGs1Key:key,quality:x=>!!x,
 vvSavedOpenEvidence:async()=>{reads++;if(mode==='delayed'&&reads>=3||mode==='instant')return product;if(mode==='conflict')return {...product,_vvCatalogConflict:true,ingredients_text:''};if(mode==='stalled')return new Promise(()=>{});return null;},
 vvSavedUsdaEvidence:async()=>null,
 vvMergeSavedOpenEvidence:(b,c)=>c||b,
 vvImportedBarcodeLookup:async()=>({matches:[],nutritionRows:[],errors:0}),
 externalLookup:async()=>direct,vvPublicImportedIdentity:async()=>local,
 vvSupplementalIdentityLookup:()=>null,vvNutritionValues:()=>({}),nutritionAmount:x=>x??null,
 vvLiveServerLookup:async()=>{calls++;return live;},vvMergeLiveServer:(b,l)=>b||l[0],
 vvCacheExternalIdentity:async()=>null,vvCacheExternalEvidence:async()=>null,
 vvOpenPhotoSource:()=>false,vvAltImage:x=>x||'',vvIdentityPhotoSameProduct:()=>true,
 sameBarcode:(a,b)=>key(a)===key(b),digits:String,lookupSerial:2,vvResultRevision:3,barcode:code,$:()=>msg
});
vm.runInContext(cut('function vvSerperRecoveryPending(data,code)','// Independently retrieve and persist')+cut('async function vvExistingSourceLookup(b)','// Non-food labels require a separate conservative screen'),ctx);
const candidate=url=>({status:{serper:'candidates_unreviewed'},web_candidates:[{url}]});
assert(ctx.vvSerperRecoveryPending(candidate('https://world.openfoodfacts.org/product/'+code),code));
assert(ctx.vvSerperRecoveryPending(candidate('https://fdc.nal.usda.gov/food-details/1234/nutrients'),code));
assert(!ctx.vvSerperRecoveryPending(candidate('https://example.com/product/'+code),code));
assert(!ctx.vvSerperRecoveryPending(candidate('https://world.openfoodfacts.org/product/4006381333931'),code));
assert(ctx.vvSerperRecoveryPending({status:{serper:'background_discovery'}},code));
assert(!ctx.vvSerperRecoveryPending({status:{serper:'no_matching_candidates'}},code));
const actualPoll=ctx.vvWaitSerperEvidence;
assert.equal(await actualPoll(code,()=>active),product);assert.equal(reads,3);
mode='stalled';const began=Date.now();assert.equal(await actualPoll(code,()=>true,30),null);assert(Date.now()-began<500);
mode='instant';active=false;assert.equal(await actualPoll(code,()=>active),null);active=true;
mode='conflict';const conflict=await actualPoll(code,()=>true);assert(conflict._vvCatalogConflict);
ctx.vvWaitSerperEvidence=async(...args)=>{waitCalls++;waited=args[1]();return actualPoll(...args);};
mode='delayed';reads=0;live=[];live.recoveryPending=true;live.recoverySerial=2;
let result=await ctx.vvExistingSourceLookup(code);assert.equal(result.product,product);assert.equal(calls,1);assert.equal(waitCalls,1);assert(waited);assert.match(msg.textContent,/Searching additional/);
// Live returned no products, but the first scan read the newly saved label.
mode='instant';reads=0;live=[];result=await ctx.vvExistingSourceLookup(code);assert.equal(result.product,product);assert.equal(waitCalls,1);
// No trusted candidate and no evidence: do not wait or invent a classification.
mode='none';live=[];result=await ctx.vvExistingSourceLookup(code);assert.equal(result.product,null);assert.equal(waitCalls,1);
// Another scan took over before the response: refuse to start same-scan recovery.
live=[];live.recoveryPending=true;live.recoverySerial=1;result=await ctx.vvExistingSourceLookup(code);assert.equal(waitCalls,1);
if(before){
 const start=before.indexOf('<script>'),current=html.indexOf('<script>');
 assert.equal(before.slice(0,start),html.slice(0,current),'Locked layout must remain unchanged');
}
console.log('PASS: same-scan delayed label, zero initial products, no second search, reviewed source only, bounded timeout, conflict handling, old scan cancellation, cached fast path and no-data fallback');
