import assert from 'node:assert/strict';
let handler,mode,current,calls=0,background=[],saved=[],finished=[];
const barcode=n=>{const s='987654321'+String(n).padStart(2,'0');return s+(10-[...s].reverse().reduce((a,x,i)=>a+Number(x)*(i%2?1:3),0)%10)%10;};
const actual='3560070791460';
const docs=['https://wiki.openfoodfacts.org/API/OpenBeautyFacts','https://github.com/openfoodfacts/openfoodfacts-server/issues/789','https://thebeautyapi.com/resources/the-beauty-api-vs-open-beauty-api-objective-review'];
const correct='https://www.carrefour.fr/p/solution-dentaire-active-anti-plaque-menthe-verte-carrefour-'+actual;
globalThis.Deno={env:{get:k=>({SUPABASE_URL:'https://db.test',SUPABASE_SERVICE_ROLE_KEY:'private',SUPABASE_ANON_KEY:'public',SERPER_API_KEY:'fixture'})[k]},serve:f=>handler=f};
globalThis.EdgeRuntime={waitUntil:p=>background.push(p)};
globalThis.fetch=async(input,init={})=>{
 const u=new URL(input),path=u.pathname;
 if(u.hostname==='db.test'){
  if(!path.includes('/rpc/'))return Response.json(path.endsWith('/products')&&mode==='known'?[{barcode:current,brand:'Carrefour',product_name:'Solution dentaire active anti-plaque'}]:[]);
  const p=JSON.parse(init.body);
  if(path.endsWith('vv_reserve_serper_trial_v1'))return Response.json(mode==='cached'?{status:'already_attempted',urls:docs}:{status:'reserved'});
  if(path.endsWith('vv_finish_serper_trial_v1')){finished.push(p.p_urls);return Response.json(true);}
  if(path.endsWith('vv_save_live_identity_v1'))return Response.json('saved');
  if(path.endsWith('vv_save_live_open_evidence_v1')){saved.push(p.p);return Response.json('saved');}
  assert.fail(path);
 }
 if(u.hostname==='world.openfoodfacts.org'){
  if(u.searchParams.get('product_type')==='food'&&mode==='recover')return Response.json({product:{code:current,product_type:'food',brands:'Fixture',product_name:'Fixture beans',ingredients_text:'Beans, water, salt',lang:'en'}});
  return new Response(null,{status:404});
 }
 assert.equal(u.hostname,'google.serper.dev');calls++;
 const q=JSON.parse(init.body).q;assert(q.includes('"'+current+'"'));assert(q.includes('-site:github.com'));
 const noisy=docs.map(link=>({link,title:'Barcode '+current,snippet:'Carrefour Solution dentaire active anti plaque '+current}));
 if(mode==='known'){
  assert(q.includes('Carrefour Solution dentaire active anti plaque'));
  return Response.json({organic:[...noisy,{link:correct,title:'Solution dentaire active anti plaque Carrefour',snippet:actual},{link:'https://example.test/item/'+current,title:'Carrefour toothpaste',snippet:current},{link:'https://example.test/unrelated',title:'Unrelated',snippet:current}]});
 }
 return Response.json({organic:[...noisy,{link:'https://example.test/unrelated',title:'Unrelated',snippet:current},{link:'https://world.openfoodfacts.org/product/'+current,title:'Fixture beans'}]});
};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
async function lookup(m,c){mode=m;current=c;const r=await handler(new Request('https://edge.test/?barcode='+c));assert.equal(r.status,200);const b=await r.json();await Promise.all(background.splice(0));return b;}
let b=await lookup('known',actual);assert.deepEqual(b.web_candidates.map(x=>x.url),[correct]);assert.deepEqual(finished[0],[correct]);assert.equal(saved.length,0);
b=await lookup('cached',barcode(21));assert.equal(b.status.serper,'already_attempted');assert.deepEqual(b.web_candidates,[]);assert.equal(calls,1);
b=await lookup('recover',barcode(22));assert.equal(b.web_candidates.length,1);assert.equal(saved.length,1);assert.equal(saved[0].code,current.padStart(14,'0'));assert.equal(saved[0].ingredients_text,'Beans, water, salt');assert.equal(saved[0].screen_status,'Vegan');assert.equal(calls,2);
console.log('PASS: real technical false positives rejected; known identity query; variant mismatch rejected; cache deduplication; snippet-only rejection; exact open food evidence recovery');
