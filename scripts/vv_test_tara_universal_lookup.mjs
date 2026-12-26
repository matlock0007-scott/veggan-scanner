// Tests the real backend and app fallback functions using synthetic data only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
let handler,mode,trace=[];
globalThis.Deno={env:{get:()=>undefined},serve:f=>handler=f};
const types={beauty:'world.openbeautyfacts.org',product:'world.openproductsfacts.org',petfood:'world.openpetfoodfacts.org'};
const gtin=n=>{const s='123456789'+String(n).padStart(2,'0');const sum=[...s].reverse().reduce((v,x,i)=>v+Number(x)*(i%2?1:3),0);return s+((10-sum%10)%10);};
globalThis.fetch=async(input,init)=>{
 const u=new URL(input);trace.push(u);assert.equal(init.redirect,'manual');
 const raw=/\/(\d+)\.json$/.exec(u.pathname)[1],code=raw.slice(-12);
 if(mode.kind==='missing')return new Response(null,{status:404});
 if(mode.kind==='food')return Response.json({product:{code,product_type:'food',brands:'Fixture Foods',product_name:'Apple juice',ingredients_text:'Apples'}}); 
 if(u.hostname==='world.openfoodfacts.org'){
  assert.equal(u.searchParams.get('product_type'),'all');
  const loc=mode.location||'https://'+types[mode.type]+'/api/v3/product/'+raw+'.json?product_type=all';
  return new Response(null,{status:302,headers:{Location:loc}});
 }
 assert.equal(u.hostname,types[mode.type]);assert.equal(u.searchParams.get('product_type'),mode.type);
 if(mode.kind==='second_redirect')return new Response(null,{status:302,headers:{Location:'https://evil.example/'}});
 return Response.json({product:{code,product_type:mode.type,brands:'Fixture',product_name:'Test product '+mode.type,ingredients_text:'Gelatin',labels_tags:['vegan'],image_front_url:'https://bad.example/x',nutriments:{protein:9},vegan_status:'Vegan',...(mode.patch||{})}});
};
await import('../supabase/functions/vv-live-product-lookup-v1/index.ts');
const fixtures=[
 {kind:'food',expected:'match'},
 ...Object.keys(types).map(type=>({kind:'identity',type,expected:'identity_match'})),
 {kind:'identity',type:'beauty',location:'https://evil.example/api/v3/product/123456789012.json',expected:'invalid_redirect'},
 {kind:'identity',type:'beauty',location:'https://world.openbeautyfacts.org/api/v3/product/4006381333931.json',expected:'invalid_redirect'},
 {kind:'identity',type:'beauty',patch:{code:'4006381333931'},expected:'no_match'},
 {kind:'identity',type:'beauty',patch:{product_type:'food'},expected:'type_conflict'},
 {kind:'identity',type:'beauty',patch:{brands:{}},expected:'incomplete_identity'},
 {kind:'second_redirect',type:'beauty',expected:'unavailable'},
 {kind:'missing',expected:'no_match'}
];
const accepted=[];
for(let i=0;i<fixtures.length;i++){
 mode=fixtures[i];trace=[];const code=gtin(i);
 const r=await handler(new Request('https://test.invalid/?barcode='+code));
 assert.equal(r.status,200);const j=await r.json();
 assert.equal(j.status.open_food_facts,mode.expected,JSON.stringify(mode));
 if(mode.expected==='match'){assert.equal(j.products[0].ingredients_text,'Apples');accepted.push(j.products[0]);}
 else if(mode.expected==='identity_match'){
  const p=j.products[0];assert.equal(p._vvType,mode.type);assert.equal(p._vvSupplementalIdentity,true);assert.equal(p._vvIdentitySourceUrl,'https://'+types[mode.type]+'/product/'+code);
  for(const k of ['ingredients_text','labels_tags','image_front_url','nutriments','vegan_status'])assert(!(k in p));accepted.push(p);
 }else assert.deepEqual(j.products,[]);
 assert(trace.length<=2);assert(!trace.some(u=>u.hostname==='evil.example'));
}
console.log(fixtures.length+' backend cases passed');
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const chunk=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert(i>=0&&j>i);return html.slice(i,j);};
const ctx=vm.createContext({digits:s=>String(s??'').replace(/\D/g,''),clean:s=>String(s??'').trim(),vvGenericIdentity:v=>!v||/^(?:unknown|product)$/i.test(String(v)),vvSupplementalIdentityLookup:()=>null,quality:v=>!!v,vvImportedCatalogIssues:()=>[],vvImportedIdentityMatch:()=>true,vvAltImage:()=>'',nutritionAmount:x=>x});
vm.runInContext(chunk('function vvGs1Key(raw)','function variants(b)')+chunk('function vvImportedIdentitySource(row,canonical)','async function vvPublicImportedIdentity(b)')+chunk('function vvTrustedServerProduct(p,code)','async function vvLiveServerLookup(b)')+chunk('function vvMergeLiveServer(base,live,b)','// NIH Office of Dietary Supplements'),ctx);
const safe=accepted.slice(1);
let clientCases=0;
for(const p of safe){
 const result=ctx.vvTrustedServerProduct({...p,ingredients_text:'Milk',image_front_url:'x',vegan_status:'Vegan'},p.code);
 assert.equal(result._vvType,p._vvType);assert(!('ingredients_text'in result)&&!('image_front_url'in result)&&!('vegan_status'in result));clientCases++;
 assert.equal(ctx.vvTrustedServerProduct({...p,_vvIdentitySourceUrl:'https://evil.example/product/'+p.code},p.code),null);clientCases++;
 assert.equal(ctx.vvTrustedServerProduct({...p,_vvIdentitySourceUrl:p._vvIdentitySourceUrl.replace(p.code,'4006381333931')},p.code),null);clientCases++;
 assert.equal(ctx.vvTrustedServerProduct({...p,_vvType:'food',_vvSupplementalIdentity:true},gtin(10)),null);clientCases++;
 assert.equal(ctx.vvTrustedServerProduct(p,gtin(10)),null);clientCases++;
 assert.equal(ctx.vvTrustedServerProduct({...p,_vvSupplementalIdentity:false},p.code),null);clientCases++;
 assert.equal(ctx.vvTrustedServerProduct({...p,brands:{}},p.code),null);clientCases++;
 assert.equal(ctx.vvMergeLiveServer(null,[result],result.code)._vvType,p._vvType);clientCases++;
 const food={...accepted[0],code:p.code};const merged=ctx.vvMergeLiveServer(food,[result],p.code);
 assert.equal(merged._vvType,'food');assert.equal(merged._vvCatalogConflict,true);assert.equal(merged.ingredients_text,'Apples');clientCases++;
}
const food=accepted[0];assert.equal(ctx.vvTrustedServerProduct(food,food.code),food);clientCases++;
console.log(clientCases+' client fallback cases passed');
