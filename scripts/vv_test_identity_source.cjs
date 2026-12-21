const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../index.html'),'utf8');
function between(start,end){
  const a=html.indexOf(start), b=html.indexOf(end,a+start.length);
  assert(a>=0&&b>a,'missing app fixture: '+start);
  return html.slice(a,b);
}
const code=[
  between('function vvGs1Key(','function variants('),
  between('const vvSourceNames=','const vvExternalMemo='),
  between('function vvPhotoDisplaySource(','function vvAppendIdentityPhotoCredit('),
  between('function vvImportedIdentitySource(','// Exact barcode reads from the imported catalogs'),
].join('\n');
const notice=between('if(ext?._vvSupplementalIdentity&&!quality(ingredients))',';if(ext&&vvCertIdentity')+';';
const harness=String.raw`
let requests=[],rows=[],message={textContent:''},appended=[];
const clean=x=>String(x??'').trim(),digits=x=>String(x??'').replace(/\D/g,'');
const request=async q=>{requests.push(q);return rows;};
const vvIdentityPhotoEvidence=()=>null, $=()=>message,quality=x=>!!x;
const document={createElement:()=>({})}, el={append:(...args)=>appended.push(args)};
(async()=>{
 const gtin='076840674442',canonical=vvGs1Key(gtin);
 assert(canonical);
 for(const [type,project] of Object.entries({food:'openfoodfacts',beauty:'openbeautyfacts',petfood:'openpetfoodfacts',product:'openproductsfacts'})){
  const base={code:canonical,product_type:type,brand:'Sample',name:'Sample',source_url:'https://world.'+project+'.org/product/'+gtin};
  assert.equal(vvImportedIdentitySource(base,canonical),vvSourceNames[type]);
  for(const bad of ['https://world.'+project+'.org.evil.test/product/'+gtin,'https://world.'+project+'.org/product/'+gtin+'?x=1','https://world.'+project+'.org/product/12345678','http://world.'+project+'.org/product/'+gtin,'https://world.'+project+'.org/product/'+gtin+'/']){
   assert.equal(vvImportedIdentitySource({...base,source_url:bad},canonical),'');
  }
  if(type!=='food')assert.equal(vvImportedIdentitySource({...base,source_url:'https://world.openfoodfacts.org/product/'+gtin},canonical),'');
  rows=[base];requests=[];
  const result=await vvPublicImportedIdentity(gtin);
  assert.equal(result._vvType,type);assert.equal(result._source,vvSourceNames[type]+' (identity only)');assert.equal(result.ingredients_text,undefined);assert.equal(result.vegan_status,undefined);
  if(type!=='food')assert.equal(requests.length,1);
 }
 let ingredients='',cloud=null,ext;
 for(const source of ['Open Food Facts (identity only)','Open Beauty Facts (identity only)','Open Pet Food Facts (identity only)','Open Products Facts (identity only)','Arizona WIC food catalog (identity only)']){
  ext={_vvSupplementalIdentity:true,_source:source}; cloud=null;
  eval(NOTICE);assert.equal(message.textContent,'Exact barcode identified in '+source+'. The complete ingredient label is not available from that source.');
  cloud={};eval(NOTICE);assert.equal(message.textContent,'Saved product preserved; exact barcode also identified in '+source+'. The complete ingredient label is not available from that source.');
 }
 const off='https://images.openfoodfacts.org/images/products/000/768/406/74442/front_en.3.400.jpg',usda={_vvImported:true,_source:'USDA FoodData Central (imported catalog)',_vvPhotoSource:'USDA FoodData Central (imported catalog)'};
 assert.equal(vvPhotoDisplaySource(usda,off),'Open Food Facts contributors');
 assert.equal(vvPhotoDisplaySource(usda,'https://images.openfoodfacts.org.evil.test/images/products/a'),'Source not independently verified');
 assert.equal(vvPhotoDisplaySource(usda,'https://images.openfoodfacts.org/other'),'Source not independently verified');
 assert.equal(vvPhotoDisplaySource(usda,'https://bluaqqfcsjudoiaxkbjn.supabase.co/storage/v1/object/public/product-photos/example.jpg'),'Verified Vegan storage photo');
 assert.equal(vvPhotoDisplaySource(usda,'https://not-verified.test/photo.jpg'),'Source not independently verified');
 assert.equal(vvPhotoDisplaySource({_vvPhotoSource:'User-provided exact package photo'},'data:image/png;base64,a'),'User-provided exact package photo');
 assert.equal(vvPhotoDisplaySource({_vvIdentityPhotoCredit:{photo_url:off},_vvPhotoSource:'Open Food Facts contributors (CC BY-SA)'},off),'Open Food Facts contributors (CC BY-SA)');
 for(const [host,label] of [['openbeautyfacts','Open Beauty Facts'],['openpetfoodfacts','Open Pet Food Facts'],['openproductsfacts','Open Products Facts']])assert.equal(vvPhotoDisplaySource(usda,'https://images.'+host+'.org/images/products/any'),label+' photo reference');
 vvAppendOpenDataLink(el,usda,off);assert.equal(appended.length,1);assert.equal(appended[0][1].href,'./data-sources.html');
 appended=[];vvAppendOpenDataLink(el,usda,'https://unknown.test');assert.equal(appended.length,0);
 vvAppendOpenDataLink(el,{_source:'Open Food Facts (identity only)'},'');assert.equal(appended.length,1);
 console.log('PASS: actual app source, identity-only status, photo origin and disclosure-link regressions');
})()
`;
vm.runInNewContext(code+'\n'+harness,{assert,URL,console,NOTICE:notice})
 .catch(e=>{console.error(e);process.exitCode=1;});
