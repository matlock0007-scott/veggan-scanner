const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const s=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const gs1=s.slice(s.indexOf('function vvGs1Key(raw)'),s.indexOf('function variants(b)'));
const identity=s.slice(s.indexOf('// Public identity-only lookup'),s.indexOf('// Exact barcode reads from the imported catalogs;'));
assert(gs1.includes('function vvGs1Key')&&identity.includes('function vvPublicImportedIdentity'));
const key='04006381333931',code='4006381333931';
const source='https://world.openfoodfacts.org/product/'+code, url='https://images.openfoodfacts.org/images/products/400/638/133/3931/front_en.2.100.jpg';
const product={code:key,name:'Apple juice',brand:'Fixture',product_type:'food',country:null,source_url:source};
const photo={code:key,identity_name:product.name,identity_brand:product.brand,identity_source_url:source,photo_url:url,photo_source:source,photo_license:'CC BY-SA (Open Food Facts contributors)'};
let pic=photo,failPhoto=false,requests=[];
const context=vm.createContext({clean:s=>String(s??'').trim(),digits:s=>String(s??'').replace(/\D/g,''),request:async u=>{requests.push(u);if(u.includes('/vv_catalog_identity_photo?')){if(failPhoto)throw Error('photo service unavailable');return pic?[pic]:[];}return [product];},document:{createElement:()=>({})}});
const names=s.slice(s.indexOf('const vvSourceNames='),s.indexOf('const vvExternalMemo='));
assert(names.includes('const vvSourceNames='));
vm.runInContext(gs1+'\n'+names+'\n'+identity,context);
(async()=>{
 let result=await context.vvPublicImportedIdentity(code);
 assert(result,'Expected an exact imported identity result');assert.equal(result.image_front_url,url);assert.equal(result._vvSupplementalIdentity,true);
 assert(!('ingredients_text' in result)&&!('vegan_status' in result));
 assert(requests.every(u=>u.includes('code=eq.'+key)));
 for(const bad of [{identity_name:'Orange juice'},{identity_brand:'Different'},{identity_source_url:'https://example.org/'},{photo_source:source.replace('3931','3932')},{photo_url:url.replace('3931','3932')},{photo_url:url.replace('front_en','ingredients_en')},{photo_url:url.replace('images.openfoodfacts.org','example.org')},{photo_license:'unknown'}]){
  pic={...photo,...bad};result=await context.vvPublicImportedIdentity(code);assert(result&&!result.image_front_url);
 }
 pic=null;result=await context.vvPublicImportedIdentity(code);assert(result&&!result.image_front_url);
 pic=photo;failPhoto=true;result=await context.vvPublicImportedIdentity(code);assert(result&&!result.image_front_url);
 failPhoto=false;result=await context.vvPublicImportedIdentity(code);
 const existing={code,product_name:'Apple Juice',brands:'Fixture',_vvType:'food'};
 assert(context.vvIdentityPhotoSameProduct(existing,result));
 assert(!context.vvIdentityPhotoSameProduct({...existing,product_name:'Orange juice'},result));
 assert(!context.vvIdentityPhotoSameProduct({...existing,brands:'Other'},result));
 assert(!context.vvIdentityPhotoSameProduct({...existing,_vvType:'beauty'},result));
 const links=[];const el={append:(...args)=>links.push(...args)};
 context.vvAppendIdentityPhotoCredit(el,result,url,null);
 assert(links.some(x=>x?.href===source));assert(links.some(x=>x?.href==='https://world.openfoodfacts.org/terms-of-use'));
 links.length=0;context.vvAppendIdentityPhotoCredit(el,result,url,'cloud-photo');assert.equal(links.length,0);
 context.vvAppendIdentityPhotoCredit(el,result,'wrong-url',null);assert.equal(links.length,0);
 console.log('PASS: actual app identity-photo lookup, exact provenance, missing/invalid photo fallback, matching, no vegan claims, source attribution');
})().catch(e=>{console.error(e);process.exitCode=1;});
