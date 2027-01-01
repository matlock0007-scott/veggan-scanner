import {vvNonFoodResult,vvUntrustedFoodIssue,vvExternalIngredientConflict,quality} from "./screen-core.mjs";
import {screen as screenCatalog} from "./catalog-screen.mjs";
const LIVE_SCREEN_VERSION="66e6385e4e2f2888";
const allowedOrigins=new Set(["https://verifiedvegan.app","https://www.verifiedvegan.app","https://matlock0007-scott.github.io"]);
function corsFor(req:Request):Record<string,string>{
 const origin=req.headers.get("Origin")||"";
 const headers:Record<string,string>={"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"GET, OPTIONS","Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin"};
 if(allowedOrigins.has(origin))headers["Access-Control-Allow-Origin"]=origin;
 return headers;
}
const canonical=(v:unknown)=>{const s=String(v??"").trim();return /^\d{8,14}$/.test(s)?s.padStart(14,"0"):"";};
const cache=new Map<string,{expires:number,body:unknown}>();
const pending=new Map<string,Promise<unknown>>();
const hits:number[]=[];
// Photo enrichment cannot consume regular lookup rate-limit or cache capacity.
const photoHits:number[]=[];
const photoCache=new Map<string,{expires:number,body:unknown}>();
const photoPending=new Map<string,Promise<unknown>>();
const fields="code,product_type,product_name,product_name_en,brands,ingredients_text,ingredients_text_en,ingredients_analysis_tags,labels_tags,sources,lang,lc,image_front_url,image_url,nutriments,serving_size,quantity,product_quantity,product_quantity_unit,serving_quantity,serving_quantity_unit,servings_count,nutrition_data_per,allergens,traces,allergens_tags,traces_tags,last_modified_t";
const get=async(url:string,init:RequestInit={})=>{const res=await fetch(url,{...init,signal:AbortSignal.timeout(4500)});if(res.status===404)return null;if(!res.ok)throw new Error("upstream HTTP "+res.status);return await res.json();};

const supplement:Record<string,string>={"00070552301412":"Steamable Asian Blend Mixed Vegetables, 12 oz","00070552301481":"Asian Stir Fry Vegetables, 16 oz","00070552305106":"Berry Medley, 12 oz","00070552305229":"Berry Medley, 16 oz","00070552305120":"Berry Medley, 32 oz","00070552305267":"Berry Medley, 64 oz","00070552305021":"Blackberries, 16 oz","00070552305090":"Blueberries, 12 oz","00070552305212":"Blueberries, 16 oz","00070552305236":"Frozen Blueberries, 64 oz","00070552305113":"Blueberries, 32 oz","00070552301498":"Broccoli Florets, 12 oz","00070552301368":"Steamable Broccoli Cuts, 12 oz","00070552301320":"Broccoli Spears, 16 oz","00070552301160":"Broccoli Cuts, 16 oz","00070552301122":"Broccoli Florets, 16 oz","00070552301115":"Broccoli Cuts, 32 oz","00070552301474":"Broccoli Stir Fry Vegetables, 16 oz","00070552301511":"Steamable Brussels Sprouts, 12 oz","00070552301146":"Brussels Sprouts, 16 oz","00070552301429":"Steamable California Blend Vegetables, 12 oz","00070552301047":"California Blend Vegetables, 16 oz","00070552301238":"Crinkle Cut Carrots, 16 oz","00070552301610":"Steamable Cauliflower, 12 oz","00070552301290":"Cauliflower, 16 oz","00070552305069":"Dark Sweet Pitted Cherries, 12 oz","00070552301351":"Steamable Super Sweet Corn, 12 oz","00070552301221":"Cut Corn, 16 oz","00070552301337":"Super Sweet White Corn, 16 oz","00070552301214":"Cut Corn, 32 oz","00070552301443":"Corn on the Cob, 4 count","00070552301450":"Short Corn on the Cob, 8 count","00070552301092":"Shelled Edamame, 16 oz","00070552301085":"Whole Edamame, 16 oz","00070552301399":"Steamable Cut Green Beans, 12 oz","00070552301139":"Cut Green Beans, 16 oz","00070552301306":"French Cut Green Beans, 16 oz","00070552301535":"Whole Green Beans, 16 oz","00070552301184":"Cut Green Beans, 32 oz","00070552301016":"Italian Blend Vegetables, 16 oz","00070552301245":"Baby Lima Beans, 16 oz","00070552305144":"Mango Chunks, 32 oz","00070552305076":"Mango Chunks, 16 oz","00070552305168":"Sunshine Blend Mixed Fruit, 32 oz","00070552301375":"Steamable Mixed Vegetables, 12 oz","00070552301252":"Mixed Vegetables, 16 oz","00070552301207":"Mixed Vegetables, 32 oz","00070552301528":"Cut Okra, 16 oz","00070552301467":"Chopped Onions, 12 oz","00070552305038":"Sliced Peaches, 16 oz","00070552305175":"Sliced Peaches, 32 oz","00070552301405":"Steamable Diced Peas & Carrots, 12 oz","00070552301177":"Diced Peas & Carrots, 16 oz","00070552301382":"Steamable Peas, 12 oz","00070552301283":"Peas, 16 oz","00070552301191":"Peas, 32 oz"};
type Identity={brand:string,name:string,source:string};
const cleanIdentity=(x:unknown)=>String(x??"").replace(/[\r\n\t"<>]/g," ").replace(/\s+/g," ").trim().slice(0,180);
const simple=(x:string)=>x.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
function identity(brand:unknown,name:unknown,source:string):Identity|null {
 const b=cleanIdentity(brand),n=cleanIdentity(name);return b.length>=2&&n.length>=3?{brand:b,name:n,source}:null;
}
async function localIdentity(code:string):Promise<Identity[]>{
 const k=canonical(code);if(supplement[k])return [{brand:"WinCo Foods",name:supplement[k],source:"Arizona WIC identity catalog"}];
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY");if(!url||!anon)return [];
 const variants=[...new Set([code,k,...[8,12,13].filter(n=>k.slice(0,14-n).split("").every(c=>c==="0")).map(n=>k.slice(-n))])];
 const configs=[["products","barcode","product_name","brand"],["vv_bulk_off","code","name","brand"],["vv_bulk_usda","code","name","brand"]];
 const rows=await Promise.all(configs.map(async ([table,col,n,b])=>{
  try{const u=new URL(url+"/rest/v1/"+table);u.searchParams.set("select",[col,n,b].join(","));u.searchParams.set(col,"in.("+variants.join(",")+")");u.searchParams.set("limit","8");const res=await fetch(u,{headers:{apikey:anon,Authorization:"Bearer "+anon},signal:AbortSignal.timeout(1400)});if(!res.ok)return [];const data=await res.json();return Array.isArray(data)?data.filter(x=>canonical(x[col])===k).map(x=>identity(x[b],x[n],table)).filter(Boolean):[];}catch{return [];}
 }));
 return rows.flat() as Identity[];
}
function candidateIdentityMatch(text:string,id:Identity):boolean{
 const t=" "+simple(text)+" ";const brand=simple(id.brand).replace(/\b(foods|inc|llc|ltd|company|corp)\b/g,"").trim();
 if(brand.length<2||!t.includes(" "+brand+" "))return false;
 const tokens=simple(id.name).split(" ").filter(x=>x.length>=2&&!["oz","lb","g","ml","ct","count","of","the","and"].includes(x)&&!/^\d+$/.test(x));
 return tokens.length>0&&tokens.every(x=>t.includes(" "+x+" "));
}

// Product Opener v3: one universal barcode query; follow at most one exact,
// allowlisted sister-project redirect, never an arbitrary upstream Location.
const factsProjects:Record<string,{host:string,name:string}>={
 food:{host:"world.openfoodfacts.org",name:"Open Food Facts"},
 beauty:{host:"world.openbeautyfacts.org",name:"Open Beauty Facts"},
 product:{host:"world.openproductsfacts.org",name:"Open Products Facts"},
 petfood:{host:"world.openpetfoodfacts.org",name:"Open Pet Food Facts"}
};
function validGtin(v:unknown):string{
 const s=String(v??"").trim();
 if(!/^(?:\d{8}|\d{12}|\d{13}|\d{14})$/.test(s)||/^0+$/.test(s))return "";
 let sum=0;for(let i=s.length-2,j=0;i>=0;i--,j++)sum+=Number(s[i])*(j%2?1:3);
 return (10-sum%10)%10===Number(s.at(-1))?canonical(s):"";
}
async function universalFacts(code:string,known?:{type:string,raw:string},timeoutMs=4500):Promise<{product:any,status:string,rawFacts?:any}>{
 const key=canonical(code),normalized=code.length<13?code.padStart(13,"0"):code;
 const headers={"User-Agent":"VerifiedVegan/1.0 (verifiedveganhelp@gmail.com)","Accept":"application/json"};
 const signal=AbortSignal.timeout(timeoutMs);
 const request=(host:string,raw:string,type:string)=>fetch("https://"+host+"/api/v3/product/"+raw+".json?product_type="+type+"&fields="+encodeURIComponent(fields),{headers,signal,redirect:"manual"});
 const direct=known&&Object.prototype.hasOwnProperty.call(factsProjects,known.type)&&validGtin(known.raw)===key&&canonical(known.raw)===key?known:null;
 let type=direct?direct.type:"food",res=direct?await request(factsProjects[type].host,direct.raw,type):await request(factsProjects.food.host,normalized,"all");
 if(res.status===302&&direct)return {product:null,status:"unexpected_redirect"};
 if(res.status===302){
  let u:URL;try{u=new URL(res.headers.get("Location")||"");}catch{return {product:null,status:"invalid_redirect"};}
  const entry=Object.entries(factsProjects).find(([,p])=>p.host===u.hostname);
  const m=/^\/api\/v3\/product\/(\d{8,14})(?:\.json)?$/.exec(u.pathname);
  if(u.protocol!=="https:"||u.username||u.password||u.port||!entry||entry[0]==="food"||!m||validGtin(m[1])!==key||!validGtin(code))return {product:null,status:"invalid_redirect"};
  type=entry[0];res=await request(entry[1].host,m[1],type);
 }
 if(res.status===404)return {product:null,status:"no_match"};
 if(!res.ok)return {product:null,status:"unavailable"};
 const data=await res.json(),p=data?.product;
 if(!p||canonical(p.code)!==key||(!p.product_name&&!p.product_name_en))return {product:null,status:"no_match"};
 if(p.product_type&&p.product_type!==type)return {product:null,status:"type_conflict"};
 if(type==="food")return {product:{...p,code,_source:"Open Food Facts (server lookup)",_vvType:"food",_vvPersistenceSourceUrl:validGtin(p.code)===key?"https://"+factsProjects.food.host+"/product/"+String(p.code):""},status:"match",rawFacts:p};
 // For new non-food adapters accept identity only. No ingredient claims,
 // photos, nutrition, certification or externally asserted verification.
 if(!validGtin(code)||validGtin(p.code)!==key)return {product:null,status:"invalid_gtin"};
 if(typeof p.code!=="string"||typeof p.brands!=="string"||typeof (p.product_name_en||p.product_name)!=="string")return {product:null,status:"incomplete_identity"};
 const id=identity(p.brands,p.product_name_en||p.product_name,factsProjects[type].name);
 if(!id||/^(?:unknown|unbranded|not available|n\/?a)$/i.test(id.brand)||/^(?:unknown|product|not available|n\/?a)$/i.test(id.name))return {product:null,status:"incomplete_identity"};
 return {product:{code,product_name:id.name,brands:id.brand,_source:id.source+" (server identity only)",_vvType:type,_vvImported:true,_vvSupplementalIdentity:true,_vvIdentitySourceUrl:"https://"+factsProjects[type].host+"/product/"+String(p.code)},status:"identity_match",rawFacts:p};
}


function factsIdentityRow(p:any,code:string){
 const k=validGtin(code),type=p?._vvType,project=factsProjects[type];
 const source=p?._vvPersistenceSourceUrl||p?._vvIdentitySourceUrl;
 if(!k||!project||typeof source!=="string"||validGtin(p?.code)!==k)return null;
 const prefix="https://"+project.host+"/product/",raw=source.slice(prefix.length);
 if(!source.startsWith(prefix)||validGtin(raw)!==k||canonical(raw)!==k)return null;
 if(typeof p.brands!=="string"||typeof (p.product_name_en||p.product_name)!=="string")return null;
 const id=identity(p.brands,p.product_name_en||p.product_name,project.name);
 if(!id||/^(?:unknown|unbranded|not available|n\/?a|none|undefined)$/i.test(id.brand)||/^(?:unknown|product|not available|n\/?a|none|undefined)$/i.test(id.name))return null;
 return {p_code:k,p_name:id.name,p_brand:id.brand,p_type:type,p_source_url:source,p_language:typeof (p.lang||p.lc)==="string"?(p.lang||p.lc):null};
}
async function saveFactsIdentity(p:any,code:string):Promise<string>{
 const row=factsIdentityRow(p,code);
 if(!row)return "invalid_identity";
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!service)return "write_unconfigured";
 try{
  const res=await fetch(url+"/rest/v1/rpc/vv_save_live_identity_v1",{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify(row),signal:AbortSignal.timeout(1800)});
  if(!res.ok)return "write_unavailable";
  const status=await res.json();
  return typeof status==="string"&&["saved","already_saved","existing_catalog","capacity_hold","invalid_identity","invalid_source","budget_unavailable"].includes(status)?status:"write_unavailable";
 }catch{return "write_unavailable";}
}
async function readSavedFactsIdentity(code:string){
 const k=validGtin(code),url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY");
 if(!k||!url||!anon)return null;
 try{
  const u=new URL(url+"/rest/v1/vv_catalog_identity");u.searchParams.set("select","code,name,brand,product_type,source_url,label_language");u.searchParams.set("code","eq."+k);u.searchParams.set("limit","1");
  const res=await fetch(u,{headers:{apikey:anon,Authorization:"Bearer "+anon},signal:AbortSignal.timeout(1200)});
  if(!res.ok)return null;
  const row=(await res.json())?.[0];
  if(!row||row.code!==k||!factsProjects[row.product_type])return null;
  const p={code,product_name:row.name,brands:row.brand,lang:row.label_language||"",_source:factsProjects[row.product_type].name+" (saved identity only)",_vvType:row.product_type,_vvImported:true,_vvSupplementalIdentity:true,_vvIdentitySourceUrl:row.source_url};
  return factsIdentityRow(p,code)?p:null;
 }catch{return null;}
}
async function lookupIdentityOnly(code:string){
 const existing=await readSavedFactsIdentity(code);
 if(existing)return {products:[existing],status:{open_food_facts:"saved_identity",persistence:"already_saved"},web_candidates:[]};
 try{
  const match=await universalFacts(code);
  if(!match.product)return {products:[],status:{open_food_facts:match.status,persistence:"no_match"},web_candidates:[]};
  const result=await saveFactsIdentity(match.product,code);
  // This mode is only for persistence. Never send claims, labels, or photos.
  const row=factsIdentityRow(match.product,code);
  const product=row?{code,product_name:row.p_name,brands:row.p_brand,lang:row.p_language||"",_source:factsProjects[row.p_type].name+" (server identity only)",_vvType:row.p_type,_vvImported:true,_vvSupplementalIdentity:true,_vvIdentitySourceUrl:row.p_source_url}:null;
  return {products:product?[product]:[],status:{open_food_facts:match.status,persistence:result},web_candidates:[]};
 }catch{return {products:[],status:{open_food_facts:"unavailable",persistence:"write_unavailable"},web_candidates:[]};}
}


function cleanTags(v:unknown):string[]{
 if(!Array.isArray(v))return [];
 return [...new Set(v.filter((x):x is string=>typeof x==="string"&&/^[a-z]{2,3}:[a-z0-9][a-z0-9-]{0,90}$/.test(x)))].sort().slice(0,50);
}
function sourceLabel(p:any){
 const english=typeof p?.ingredients_text_en==="string"&&p.ingredients_text_en.trim();
 const raw=english||((typeof p?.ingredients_text==="string")?p.ingredients_text:"");
 const lang=english?"en":String(p?.lang||p?.lc||"").toLowerCase();
 const text=String(raw||"").replace(/[\r\n\t]+/g," ").replace(/\s+/g," ").trim();
 if(!/^[a-z]{2,3}$/.test(lang)||!text||text.length>3500||!/[\p{L}]/u.test(text)||/[<>\u0000-\u001f\u007f]/.test(text)||/\.{3}|…|[,;]\s*$|\[\s*(?:unreadable|illegible|unknown)\s*\]|\b(?:nutrition facts|serving size|daily value|distributed by|directions for use|keep out of reach|learn more|visit our|see (?:package|label)|not disclosed|not provided|ingredients? (?:not listed|not available|unknown|missing))\b|^(?:unknown|unavailable|none|n\/?a|tbd)$/i.test(text))return null;
 return {text,lang};
}
function exactLicensedPhoto(p:any,k:string,type:string){
 if(type!=="food")return null; // Other projects' image rights are not independently established.
 for(const pic of [p?.image_front_url,p?.image_url]){
  if(typeof pic!=="string")continue;
  const m=/^https:\/\/images\.openfoodfacts\.org\/images\/products\/(\d{8}|\d{3}\/\d{3}\/\d{3}\/\d{1,5})\/front(?:_[a-z]{2,3})?\.[1-9]\d{0,11}\.(?:100|200|400)\.jpg$/.exec(pic);
  if(m&&m[1].replaceAll("/","").replace(/^0+/,"")===k.replace(/^0+/,""))return pic;
 }
 return null;
}
function screenEvidence(label:{text:string,lang:string}|null, type:string,name:string, tags:{allergens_tags:string[],traces_tags:string[],ingredients_analysis_tags:string[]}){
 if(!label)return {status:"Needs Verification",reasons:["No complete ingredient list available."],ambiguityWarnings:[]};
 const ext={_vvType:type,...tags};
 try{
  const screened=type==="food"?screenCatalog({name,ingredients:label.text,product_type:type,label_language:label.lang}):null;
  const r=screened?{...screened,ambiguityWarnings:screened.warnings}:vvNonFoodResult(label.text,ext);
  if(r.status==="Vegan"){
   const issue=vvExternalIngredientConflict(ext)?"External ingredient or allergen evidence conflicts with the ingredient list.":type==="food"?vvUntrustedFoodIssue(name,label.text):"";
   if(issue)return {status:"Needs Verification",reasons:[issue],ambiguityWarnings:r.ambiguityWarnings||[]};
  }
  return r;
 }catch{return {status:"Needs Verification",reasons:["Ingredient screening could not be completed."],ambiguityWarnings:[]};}
}
function openEvidenceRow(p:any,raw:any,code:string){
 const id=factsIdentityRow(p,code);
 if(!id||!raw||typeof raw.code!=="string"||validGtin(raw.code)!==id.p_code||canonical(raw.code)!==id.p_code)return null;
 const label=sourceLabel(raw),pic=exactLicensedPhoto(raw,id.p_code,id.p_type);
 if(!label&&!pic)return null;
 const tags={allergens_tags:cleanTags(raw.allergens_tags),traces_tags:cleanTags(raw.traces_tags),ingredients_analysis_tags:cleanTags(raw.ingredients_analysis_tags)};
 const result=screenEvidence(label,id.p_type,id.p_name,tags);
 const safeList=(v:unknown)=>Array.isArray(v)?v.filter(x=>typeof x==="string"&&x.length<=500&&!/[<>\u0000-\u001f]/.test(x)).slice(0,30):[];
 const time=Number(raw.last_modified_t),modified=Number.isFinite(time)&&time>=946684800&&time*1000<=Date.now()?new Date(time*1000).toISOString():null;
 return {code:id.p_code,name:id.p_name,brand:id.p_brand,product_type:id.p_type,source_url:id.p_source_url,ingredients_text:label?.text||null,label_language:label?.lang||null,photo_url:pic,source_modified_at:modified,allergens_tags:label?tags.allergens_tags:[],traces_tags:label?tags.traces_tags:[],analysis_tags:label?tags.ingredients_analysis_tags:[],screen_status:result.status,screen_reasons:safeList(result.reasons),screen_warnings:safeList(result.ambiguityWarnings),screen_version:LIVE_SCREEN_VERSION};
}
async function archiveSavedPhoto(code:string):Promise<void>{
 const k=validGtin(code),url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!k||!url||!service)return;
 const headers={apikey:service,Authorization:"Bearer "+service};
 const res=await fetch(url+"/rest/v1/vv_live_open_evidence?code=eq."+k+"&conflict=eq.false&select=photo_url,photo_license,product_type",{headers,signal:AbortSignal.timeout(2000)});
 if(!res.ok)return;
 const row=(await res.json())[0];
 const pic=exactLicensedPhoto({image_front_url:row?.photo_url},k,row?.product_type);
 if(!pic||row.photo_license!=="CC BY-SA (Open Food Facts contributors)")return;
 const path="off-archive/"+k+"/"+new URL(pic).pathname.split("/").at(-1);
 const target=url+"/storage/v1/object/product-images/"+path;
 const existing=await fetch(url+"/storage/v1/object/info/product-images/"+path,{headers,signal:AbortSignal.timeout(2000)});
 if(existing.ok)return; if(existing.status!==404&&existing.status!==400)return;
 const image=await fetch(pic,{redirect:"error",signal:AbortSignal.timeout(5000)});
 if(!image.ok||!/^image\/jpeg(?:;|$)/i.test(image.headers.get("content-type")||"")||!image.body)return;
 const reader=image.body.getReader();const chunks:Uint8Array[]=[];let size=0;
 try{while(true){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>512000){await reader.cancel();return;}chunks.push(part.value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let pos=0;for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.length;}
 if(size<4||bytes[0]!==255||bytes[1]!==216||bytes[size-2]!==255||bytes[size-1]!==217)return;
 const uploaded=await fetch(target,{method:"POST",headers:{...headers,"Content-Type":"image/jpeg","x-upsert":"false"},body:bytes,signal:AbortSignal.timeout(5000)});
 if(!uploaded.ok&&uploaded.status!==409)console.warn("OFF photo archive upload failed",k,uploaded.status);
}
function queueSavedPhoto(code:string){
 const runtime=(globalThis as any).EdgeRuntime;
 if(runtime?.waitUntil)runtime.waitUntil(archiveSavedPhoto(code).catch(()=>{}));
}
async function saveOpenEvidence(p:any,raw:any,code:string):Promise<string>{
 const row=openEvidenceRow(p,raw,code);
 if(!row)return "no_evidence";
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!service)return "write_unconfigured";
 try{
  const res=await fetch(url+"/rest/v1/rpc/vv_save_live_open_evidence_v1",{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify({p:row}),signal:AbortSignal.timeout(1900)});
  if(!res.ok)return "write_unavailable";
  const status=await res.json();if(["saved","enriched","already_saved"].includes(status))queueSavedPhoto(code);return typeof status==="string"&&["saved","enriched","already_saved","conflict_held","capacity_hold","invalid_evidence","invalid_source","invalid_label","invalid_photo","invalid_metadata","budget_unavailable","no_evidence"].includes(status)?status:"write_unavailable";
 }catch{return "write_unavailable";}
}
// A barcode-only request independently retrieves the original catalog record.
// No client-provided ingredient, image, or vegan claim is accepted.
async function lookupEnrichment(code:string){
 const [off,usda]=await Promise.all([lookupFactsEnrichment(code),lookupUsdaOnly(code)]);
 return {...off,products:[...off.products,...usda.products],status:{...off.status,...usda.status}};
}
async function lookupFactsEnrichment(code:string){
 try{
  const existing=await readSavedFactsIdentity(code);
  const known=existing&&existing._vvType!=="food"?{type:existing._vvType,raw:existing._vvIdentitySourceUrl.split("/").at(-1)||""}:undefined;
  const match=await universalFacts(code,known,known?6500:5500);
  if(!match.product)return {products:[],status:{open_food_facts:match.status,persistence:"no_match",enrichment:"no_match"},web_candidates:[]};
  const [persistence,enrichment]=await Promise.all([saveFactsIdentity(match.product,code),saveOpenEvidence(match.product,match.rawFacts,code)]);
  const row=factsIdentityRow(match.product,code);
  const product=row?{code,product_name:row.p_name,brands:row.p_brand,lang:row.p_language||"",_source:factsProjects[row.p_type].name+" (server identity only)",_vvType:row.p_type,_vvImported:true,_vvSupplementalIdentity:true,_vvIdentitySourceUrl:row.p_source_url}:null;
  return {products:product?[product]:[],status:{open_food_facts:match.status,persistence,enrichment},web_candidates:[]};
 }catch{return {products:[],status:{open_food_facts:"unavailable",persistence:"write_unavailable",enrichment:"write_unavailable"},web_candidates:[]};}
}


const usdaSource=(id:unknown)=>"https://fdc.nal.usda.gov/food-details/"+String(id)+"/nutrients";
function validUsda(f:any,code:string){
 const key=validGtin(code);
 return !!(key&&typeof f?.gtinUpc==="string"&&validGtin(f.gtinUpc)===key&&canonical(f.gtinUpc)===key&&/^[1-9][0-9]{0,8}$/.test(String(f.fdcId))&&typeof f.description==="string"&&typeof(f.brandName||f.brandOwner)==="string"&&(!f.dataType||f.dataType==="Branded"));
}
async function knownUsdaId(code:string){
 const key=validGtin(code),url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY");
 if(!key||!url||!anon)return null;
 try{
  const variants=[...new Set([code,key,...[8,12,13].filter(n=>key.slice(0,14-n).split("").every(c=>c==="0")).map(n=>key.slice(-n))])];
  const u=new URL(url+"/rest/v1/vv_bulk_usda");u.searchParams.set("select","code,url");u.searchParams.set("code","in.("+variants.join(",")+")");u.searchParams.set("limit","10");
  const res=await fetch(u,{headers:{apikey:anon,Authorization:"Bearer "+anon},signal:AbortSignal.timeout(900)});if(!res.ok)return null;
  const rows=await res.json();if(!Array.isArray(rows)||rows.length>=10)return null;
  const ids=new Set(rows.filter(x=>validGtin(x.code)===key).map(x=>/^https:\/\/fdc\.nal\.usda\.gov\/food-details\/([1-9]\d{0,8})\/nutrients$/.exec(x.url||"")?.[1]).filter(Boolean));
  return ids.size===1?[...ids][0]:null;
 }catch{return null;}
}
async function fetchUsdaExact(code:string,apiKey:string){
 const key=validGtin(code);if(!key)return {status:"invalid_gtin",food:null};
 const id=await knownUsdaId(code);
 if(id)try{
  const f=await get("https://api.nal.usda.gov/fdc/v1/food/"+id+"?api_key="+encodeURIComponent(apiKey));
  if(validUsda(f,code)&&String(f.fdcId)===id)return {status:"match_known_record",food:f};
 }catch{}
 const variants=[...new Set([code,key,...[12,13].filter(n=>key.slice(0,14-n).split("").every(c=>c==="0")).map(n=>key.slice(-n))])];
 const results=await Promise.allSettled(variants.map(query=>get("https://api.nal.usda.gov/fdc/v1/foods/search?api_key="+encodeURIComponent(apiKey),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({query,dataType:["Branded"],pageSize:50})})));
 if(results.every(r=>r.status==="rejected"))return {status:"unavailable",food:null};
 const matches=Array.from(new Map<number,any>(results.flatMap(r=>r.status==="fulfilled"?(r.value?.foods??[]):[]).filter((f:any)=>validUsda(f,code)).map((f:any)=>[f.fdcId,f])).values());
 if(results.some(r=>r.status==="rejected"))return {status:"partial_lookup",food:null};
 if(!matches.length)return {status:"no_match",food:null};
 const normalize=(x:unknown)=>String(x??"").trim().toLowerCase().replace(/\s+/g," ");
 const identities=new Set(matches.map((f:any)=>normalize(f.description)+"|"+normalize(f.brandName||f.brandOwner)));
 const labels=new Set(matches.map((f:any)=>normalize(f.ingredients)).filter(Boolean));
 if(identities.size>1||labels.size>1)return {status:"conflicting_records",food:null};
 return {status:"match",food:matches.find((x:any)=>x.ingredients)||matches[0]};
}
function usdaProduct(f:any,code:string){
 const nutrients:Record<string,number>={},ids:Record<number,string>={1003:"proteins_100g",1004:"fat_100g",1005:"carbohydrates_100g",1008:"energy-kcal_100g",2000:"sugars_100g",1079:"fiber_100g",1093:"sodium_100g"};
 for(const n of f.foodNutrients??[]){const name=ids[n.nutrientId||n.nutrient?.id],value=n.value??n.amount;if(name&&typeof value==="number"&&Number.isFinite(value))nutrients[name]=name==="sodium_100g"?value/1000:value;}
 return {code,product_name:f.description,brands:f.brandName||f.brandOwner,ingredients_text:f.ingredients||"",lang:"en",nutriments:nutrients,serving_size:f.servingSize&&f.servingSizeUnit?f.servingSize+" "+f.servingSizeUnit:"",nutrition_data_per:"100g",_source:"USDA FoodData Central (live API)",_vvType:"food",_vvSourceUrl:usdaSource(f.fdcId)};
}
async function saveUsdaEvidence(f:any,code:string){
 if(!validUsda(f,code))return "invalid_evidence";
 const id=identity(f.brandName||f.brandOwner,f.description,"USDA FoodData Central");if(!id)return "invalid_identity";
 const label=sourceLabel({ingredients_text_en:f.ingredients,lang:"en"});
 const result=screenEvidence(label,"food",id.name,{allergens_tags:[],traces_tags:[],ingredients_analysis_tags:[]});
 const safeList=(v:unknown)=>Array.isArray(v)?v.filter(x=>typeof x==="string"&&x.length<=500&&!/[<>\u0000-\u001f]/.test(x)).slice(0,30):[];
 const time=Date.parse(f.modifiedDate||f.publicationDate||"");
 const row={code:validGtin(code),name:id.name,brand:id.brand,fdc_id:String(f.fdcId),ingredients_text:label?.text||null,source_modified_at:Number.isFinite(time)&&time<=Date.now()?new Date(time).toISOString():null,screen_status:result.status,screen_reasons:safeList(result.reasons),screen_warnings:safeList(result.ambiguityWarnings),screen_version:LIVE_SCREEN_VERSION};
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");if(!url||!service)return "write_unconfigured";
 try{
  const r=await fetch(url+"/rest/v1/rpc/vv_save_live_usda_evidence_v1",{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify({p:row}),signal:AbortSignal.timeout(1900)});
  if(!r.ok)return "write_unavailable";const s=await r.json();return typeof s==="string"&&["saved","enriched","already_saved","conflict_held","capacity_hold","invalid_evidence","invalid_label","invalid_metadata","budget_unavailable"].includes(s)?s:"write_unavailable";
 }catch{return "write_unavailable";}
}
async function lookupUsdaOnly(code:string){
 const apiKey=Deno.env.get("USDA_FDC_API_KEY");if(!apiKey)return {products:[],status:{usda:"api_key_required"},web_candidates:[]};
 try{const result=await fetchUsdaExact(code,apiKey);if(!result.food)return {products:[],status:{usda:result.status},web_candidates:[]};
 const persistence=await saveUsdaEvidence(result.food,code);return {products:[usdaProduct(result.food,code)],status:{usda:result.status,usda_enrichment:persistence},web_candidates:[]};}
 catch{return {products:[],status:{usda:"unavailable",usda_enrichment:"write_unavailable"},web_candidates:[]};}
}

// Search discovery is deliberately separate from trusted ingredient evidence.
// A database reservation is required before every provider call, including errors.
type WebCandidate={url:string,title:string,evidence:string,match_type:string};
async function serperRPC(name:string,params:Record<string,unknown>,timeout=900){
 const base=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!base||!service)return null;
 try{
  const res=await fetch(base+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify(params),signal:AbortSignal.timeout(timeout)});
  return res.ok?await res.json():null;
 }catch{return null;}
}
function serperURL(value:unknown):URL|null{
 if(typeof value!=="string"||value.length>2000)return null;
 try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password||u.port||!u.hostname.includes(".")||/^(?:\d+\.|\[)|\.(?:local|internal|localhost)$/i.test(u.hostname))return null;u.hash="";return u;}catch{return null;}
}
function serperCandidate(u:URL):WebCandidate{
 return {url:u.href,title:u.hostname,evidence:"",match_type:"exact_barcode_unreviewed"};
}
// Serper hits are discovery pointers, not product records. An exact barcode in
// a tutorial, API example or generic article is not an exact product match.
function serperNoiseURL(u:URL):boolean{
 const h=u.hostname.toLowerCase().replace(/^www\./,"");
 return h==="github.com"||h==="gitlab.com"||h==="stackoverflow.com"||h==="medium.com"||h.startsWith("wiki.")||h.startsWith("docs.")||h==="google.com"||h.endsWith(".google.com")||
 /(?:^|\/)(?:docs?|documentation|developer(?:s)?|api-reference|issues?|pulls?|tutorials?|resources|articles?|blog|comparison|compare|forum|news)(?:\/|$)/i.test(u.pathname);
}
const serperWords=(x:unknown)=>String(x??"").normalize("NFKD").replace(/\p{M}/gu,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const serperHasGTIN=(x:string,k:string)=>(x.match(/\b\d{8,14}\b/g)||[]).some(n=>validGtin(n)===k);
function serperIdentityMatch(text:string,id:Identity){
 const t=" "+serperWords(text).toLowerCase()+" ",b=serperWords(id.brand).toLowerCase().split(" ").filter(x=>x.length>1&&!["inc","llc","ltd","company","corp"].includes(x));
 const n=serperWords(id.name).toLowerCase().split(" ").filter(x=>x.length>1&&!["of","the","and","de","du","des","la","le","les","et"].includes(x));
 return b.length>0&&n.length>0&&b.every(x=>t.includes(" "+x+" "))&&n.every(x=>t.includes(" "+x+" "));
}
function serperProductPath(u:URL,k:string){
 const path=decodeSerperPath(u);
 return Object.values(factsProjects).some(p=>p.host===u.hostname)&&/^\/product\//.test(path)&&serperHasGTIN(path,k);
}
function serperFdcPath(u:URL){return u.hostname==="fdc.nal.usda.gov"&&/^\/food-details\/[1-9]\d{0,8}(?:\/nutrients)?\/?$/.test(u.pathname);}
function decodeSerperPath(u:URL){try{return decodeURIComponent(u.pathname);}catch{return u.pathname;}}
function serperProductCandidate(u:URL,k:string,known:Identity[],title="",snippet="",cached=false){
 if(serperNoiseURL(u))return false;
 const path=decodeSerperPath(u),headline=title.slice(0,500)+" "+path;
 const exactPage=serperHasGTIN(path,k),exactHeadline=serperHasGTIN(headline,k);
 const official=serperProductPath(u,k),fdc=serperFdcPath(u);
 if(official)return true; // Trusted adapter independently checks exact identity.
 // Old cached pointers have no title or snippet retained; do not resurrect generic docs.
 if(cached)return exactPage||fdc||known.some(id=>serperIdentityMatch(path,id));
 if(!exactHeadline&&!serperHasGTIN(snippet.slice(0,4000),k))return false;
 if(fdc)return true; // FDC detail response must independently bind this GTIN.
 if(known.length)return known.some(id=>serperIdentityMatch(headline,id));
 // No known identity: require the GTIN in the product URL or title, not just a snippet.
 return exactHeadline;
}
function serperQuery(code:string,_k:string,_known:Identity[],_purpose:"text"|"photo"){
 // Provider support confirmed that only the original GTIN in quotes should be sent.
 // Keep identity and exact-barcode validation in the response filter, not the query.
 return '"' + code.trim() + '"';
}

async function serperDiscovery(code:string,key:string,deadline:number,known:Identity[]=[]):Promise<{status:string,candidates:WebCandidate[]}>{
 const k=validGtin(code);if(!k)return {status:"invalid_gtin",candidates:[]};
 if(deadline-Date.now()<1800)return {status:"time_budget_exceeded",candidates:[]};
 const claim=await serperRPC("vv_reserve_serper_trial_v1",{p_code:k});
 if(!claim)return {status:"budget_unavailable",candidates:[]};
 if(claim.status==="already_attempted"){
  const urls=(Array.isArray(claim.urls)?claim.urls:[]).map(serperURL).filter((u:URL|null)=>!!u&&serperProductCandidate(u,k,known,"","",true)) as URL[];
  return {status:urls.length?"cached_candidates_unreviewed":"already_attempted",candidates:urls.slice(0,5).map(serperCandidate)};
 }
 if(claim.status!=="reserved")return {status:["trial_limit","provider_hold","not_needed","invalid_gtin"].includes(claim.status)?claim.status:"budget_unavailable",candidates:[]};
 let outcome="unavailable";let candidates:WebCandidate[]=[];
 try{
  const remaining=deadline-Date.now()-550;
  if(remaining>=500){
   const q=serperQuery(code,k,known,"text");
   const res=await fetch("https://google.serper.dev/search",{method:"POST",headers:{"X-API-KEY":key,"Content-Type":"application/json"},body:JSON.stringify({q}),redirect:"error",signal:AbortSignal.timeout(Math.min(3500,remaining))});
   if(!res.ok){outcome=[401,403].includes(res.status)?"credential_rejected":[402,429].includes(res.status)?"rate_limited":"unavailable";}
   else{
    const data=await res.json();const seen=new Set<string>();
    for(const item of Array.isArray(data?.organic)?data.organic.slice(0,10):[]){
     const u=serperURL(item?.link);if(!u||seen.has(u.href))continue;
     if(!serperProductCandidate(u,k,known,String(item.title??""),String(item.snippet??"")))continue;
     seen.add(u.href);candidates.push(serperCandidate(u));if(candidates.length>=5)break;
    }
    outcome=candidates.length?"candidates_unreviewed":"no_matching_candidates";
   }
  }
 }catch{}
 // Store only URLs, not snippets, scraped labels, photos, or vegan claims.
 await serperRPC("vv_finish_serper_trial_v1",{p_code:k,p_outcome:outcome,p_urls:candidates.map(x=>x.url)},Math.max(250,Math.min(900,deadline-Date.now())));
 return {status:outcome,candidates};
}


type TextDiscovery={status:string,candidates:WebCandidate[]};
async function tavilyDiscovery(code:string,key:string,deadline:number,known:Identity[]=[]):Promise<TextDiscovery>{
 const k=validGtin(code);if(!k)return {status:"invalid_gtin",candidates:[]};
 if(deadline-Date.now()<1800)return {status:"time_budget_exceeded",candidates:[]};
 // Fail closed: every request spends a reservation, even if it times out or is rejected.
 const claim=await serperRPC("vv_reserve_tavily_monthly_v1",{p_code:k},900);
 if(!claim)return {status:"budget_unavailable",candidates:[]};
 if(claim.status!=="reserved")return {status:["monthly_limit","already_attempted","invalid_gtin"].includes(claim.status)?claim.status:"budget_unavailable",candidates:[]};
 const remaining=deadline-Date.now();
 if(remaining<500)return {status:"unavailable",candidates:[]};
 try{
  const query='"'+code.trim()+'"';
  const res=await fetch("https://api.tavily.com/search",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({query,search_depth:"basic",max_results:5,include_answer:false,include_raw_content:false,include_images:false,auto_parameters:false}),redirect:"error",signal:AbortSignal.timeout(Math.min(3500,remaining))});
  if(!res.ok)return {status:[401,403].includes(res.status)?"credential_rejected":[402,429,432].includes(res.status)?"rate_limited":"unavailable",candidates:[]};
  const data=await res.json();const candidates:WebCandidate[]=[];const seen=new Set<string>();
  for(const item of Array.isArray(data?.results)?data.results.slice(0,5):[]){
   const u=serperURL(item?.url);if(!u||seen.has(u.href))continue;
   if(!serperProductCandidate(u,k,known,String(item.title??""),String(item.content??"")))continue;
   seen.add(u.href);candidates.push(serperCandidate(u));
  }
  return {status:candidates.length?"candidates_unreviewed":"no_matching_candidates",candidates};
 }catch{return {status:"unavailable",candidates:[]};}
}
async function guardedTextDiscovery(code:string,serperKey:string|undefined,tavilyKey:string|undefined,deadline:number,known:Identity[],prior?:TextDiscovery){
 const serper=prior??(serperKey?await serperDiscovery(code,serperKey,deadline,known):{status:"api_key_required",candidates:[]});
 if(serper.candidates.length||["not_needed","invalid_gtin","time_budget_exceeded"].includes(serper.status)||!tavilyKey)
  return {serper,tavily:"not_attempted",status:serper.status,candidates:serper.candidates};
 const tavily=await tavilyDiscovery(code,tavilyKey,deadline,known);
 return {serper,tavily:tavily.status,status:tavily.status,candidates:tavily.candidates};
}

// Only existing allowlisted, structured open data adapters can turn a search
// pointer into durable product evidence. Never fetch arbitrary search URLs.
async function recoverSerperOpenEvidence(code:string,candidates:WebCandidate[],known:Identity[],products:any[],statuses:Record<string,string>){
 const k=validGtin(code);if(!k||statuses.usda==="conflicting_records"||statuses.persistence==="source_conflict"||statuses.enrichment==="source_conflict")return;
 const matches=(name:unknown,brand:unknown)=>!known.length||known.every(id=>serperIdentityMatch(String(brand??"")+" "+String(name??""),id));
 for(const candidate of candidates){
  const u=serperURL(candidate.url);if(!u)continue;
  try{
   const project=Object.entries(factsProjects).find(([,project])=>project.host===u.hostname);
   const gtin=/^\/product\/(\d{8,14})(?:\/[^/]+)?\/?$/.exec(u.pathname)?.[1];
   if(project&&gtin&&validGtin(gtin)===k&&products.every(p=>p._vvType===project[0])&&!products.some(p=>p._vvPersistenceSourceUrl||p._vvIdentitySourceUrl)){
    const result=await universalFacts(code,{type:project[0],raw:gtin},4500);
    const p=result.product;
    if(p&&matches(p.product_name,p.brands)){
     await Promise.all([saveFactsIdentity(p,code),saveOpenEvidence(p,result.rawFacts,code)]);return;
    }
   }
   const fdc=u.hostname==="fdc.nal.usda.gov"?/^\/food-details\/([1-9]\d{0,8})(?:\/nutrients)?\/?$/.exec(u.pathname)?.[1]:null;
   const apiKey=Deno.env.get("USDA_FDC_API_KEY");
   if(fdc&&apiKey&&products.every(p=>p._vvType==="food")&&!products.some(p=>p._vvSourceUrl===usdaSource(fdc))){
    const f=await get("https://api.nal.usda.gov/fdc/v1/food/"+fdc+"?api_key="+encodeURIComponent(apiKey));
    if(validUsda(f,code)&&String(f.fdcId)===fdc&&matches(f.description,f.brandName||f.brandOwner)){
     await saveUsdaEvidence(f,code);return;
    }
   }
  }catch{}
 }
}
function queueSerperRecovery(code:string,candidates:WebCandidate[],known:Identity[],products:any[],statuses:Record<string,string>){
 const runtime=(globalThis as any).EdgeRuntime;
 if(runtime?.waitUntil&&candidates.length)runtime.waitUntil(recoverSerperOpenEvidence(code,candidates,known,products,statuses).catch(()=>{}));
}
// Photo search is a separate optional, barcode-only result enrichment route.
// It never changes ingredients or classification, and never fetches a search-provided URL.
const photoFields="code,product_type,product_name,product_name_en,brands,image_front_url,image_url,selected_images,last_modified_t";
const photoStatus=(photo:string)=>({products:[],status:{photo},web_candidates:[]});
function photoIdentities(v:unknown):{name:string,brand:string,product_type:string}[]{
 if(!Array.isArray(v)||!v.length||v.length>20)return [];
 return v.every(x=>typeof x?.name==="string"&&typeof x?.brand==="string"&&typeof x?.product_type==="string"&&x.name.trim()&&x.brand.trim())?v:[];
}
const photoNorm=(v:unknown)=>String(v??"").trim().toLowerCase();
function photoIdentityCompatible(ids:ReturnType<typeof photoIdentities>,p:any){
 const name=photoNorm(p?.product_name_en||p?.product_name),brand=photoNorm(p?.brands);
 return !!(ids.length&&name&&brand&&ids.every(x=>photoNorm(x.name)===name&&photoNorm(x.brand)===brand&&["food","unknown",""].includes(x.product_type)));
}
function consistentPhotoIdentity(ids:ReturnType<typeof photoIdentities>){
 const types=new Set(ids.map(x=>x.product_type).filter(x=>x&&x!=="unknown"));
 return ids.length>0&&types.size<=1&&ids.every(x=>photoNorm(x.name)===photoNorm(ids[0].name)&&photoNorm(x.brand)===photoNorm(ids[0].brand));
}
function selectedLicensedPhoto(raw:any,k:string,wanted?:string):string|null{
 const front=raw?.selected_images?.front;
 const images=[raw?.image_front_url,raw?.image_url,...Object.values(front?.display||{}),...Object.values(front?.small||{}),...Object.values(front?.thumb||{})];
 for(const url of images){const licensed=exactLicensedPhoto({image_front_url:url},k,"food");if(licensed&&(!wanted||licensed===wanted))return licensed;}
 return null;
}
async function getTrustedPhoto(raw:string,code:string,ids:ReturnType<typeof photoIdentities>,wanted?:string):Promise<{status:string,product?:any,photo?:string}>{
 const k=validGtin(code);if(!k||validGtin(raw)!==k)return {status:"invalid_gtin"};
 try{
  const res=await fetch("https://world.openfoodfacts.org/api/v3/product/"+raw+".json?product_type=food&fields="+encodeURIComponent(photoFields),{headers:{"User-Agent":"VerifiedVegan/1.0 (verifiedveganhelp@gmail.com)","Accept":"application/json"},redirect:"manual",signal:AbortSignal.timeout(3500)});
  if(!res.ok)return {status:"source_unavailable"};
  const p=(await res.json())?.product;
  if(!p||typeof p.code!=="string"||validGtin(p.code)!==k||p.product_type&&p.product_type!=="food")return {status:"source_no_match"};
  if(!photoIdentityCompatible(ids,p))return {status:"identity_conflict"};
  const pic=selectedLicensedPhoto(p,k,wanted);
  // A Serper pointer never establishes a license or product identity. Only the
  // current selected front photo from the original open-data record can be saved.
  if(!pic||wanted&&pic!==wanted)return {status:"source_no_photo"};
  return {status:"verified_photo",product:{...p,code,_vvType:"food",_vvPersistenceSourceUrl:"https://world.openfoodfacts.org/product/"+p.code},photo:pic};
 }catch{return {status:"source_unavailable"};}
}
async function saveTrustedPhoto(code:string,found:{status:string,product?:any,photo?:string}){
 if(found.status!=="verified_photo"||!found.product||!found.photo)return found.status;
 const p=found.product;
 // Deliberately omit label data: photo-only recovery must not re-screen or
 // replace the existing ingredient record or change a saved vegan result.
 const u=p._vvPersistenceSourceUrl,raw=u.slice("https://world.openfoodfacts.org/product/".length);
 const result=await saveOpenEvidence(p,{code:raw,image_front_url:found.photo,last_modified_t:p.last_modified_t},code);
 return result==="saved"||result==="enriched"?"photo_saved":result==="already_saved"?"photo_already_saved":"photo_write_held";
}
function photoSourceRaw(u:URL,k:string):string{
 if(u.hostname!=="world.openfoodfacts.org")return "";
 const raw=/^\/product\/(\d{8,14})(?:\/[^/]+)?\/?$/.exec(u.pathname)?.[1]||"";
 return validGtin(raw)===k?raw:"";
}
async function lookupSerperPhoto(code:string){
 const k=validGtin(code),key=Deno.env.get("SERPER_API_KEY")?.trim();if(!k)return photoStatus("invalid_gtin");if(!key)return photoStatus("api_key_required");
 const context=await serperRPC("vv_serper_photo_context_v1",{p_code:k},1800);
 if(!context)return photoStatus("budget_unavailable");
 if(context.status!=="eligible")return photoStatus(["photo_exists","identity_required","identity_conflict","invalid_gtin"].includes(context.status)?context.status:"budget_unavailable");
 const ids=photoIdentities(context.identities);if(!consistentPhotoIdentity(ids))return photoStatus("identity_conflict");
 // Check the free source first, including additional language-specific selected front images.
 const mayBeFood=ids.every(x=>["food","unknown",""].includes(x.product_type));
 if(mayBeFood){
  const free=await getTrustedPhoto(code,code,ids);
  if(free.status==="verified_photo")return photoStatus(await saveTrustedPhoto(code,free));
  if(free.status==="identity_conflict")return photoStatus("identity_conflict");
 }
 const claim=await serperRPC("vv_reserve_serper_photo_v1",{p_code:k},1800);
 if(!claim)return photoStatus("budget_unavailable");
 if(claim.status!=="reserved")return photoStatus(["photo_exists","identity_required","identity_conflict","invalid_gtin","already_attempted","trial_limit","provider_hold"].includes(claim.status)?claim.status:"budget_unavailable");
 const current=photoIdentities(claim.identities);
 let outcome="unavailable";const urls:string[]=[],images:string[]=[];
 try{
  // Identity disagreement discovered at reservation must not spend a credit.
  if(!consistentPhotoIdentity(current)||!current.every(x=>photoNorm(x.name)===photoNorm(ids[0].name)&&photoNorm(x.brand)===photoNorm(ids[0].brand)))return photoStatus("identity_conflict");
  const photoId:Identity={brand:current[0].brand,name:/^winco foods$/i.test(current[0].brand)&&supplement[k]?supplement[k]:current[0].name,source:"exact catalog identity"};
  const q=serperQuery(code,k,[photoId],"photo");
  const res=await fetch("https://google.serper.dev/images",{method:"POST",headers:{"X-API-KEY":key,"Content-Type":"application/json"},body:JSON.stringify({q}),redirect:"error",signal:AbortSignal.timeout(4500)});
  if(!res.ok){outcome=[401,403].includes(res.status)?"credential_rejected":[402,429].includes(res.status)?"rate_limited":"unavailable";}
  else{
   const data=await res.json();const seen=new Set<string>();const trusted:{raw:string,photo:string}[]=[];
   for(const item of Array.isArray(data?.images)?data.images.slice(0,10):[]){
    const link=serperURL(item?.link),img=serperURL(item?.imageUrl);
    if(!link||!img||seen.has(img.href)||serperNoiseURL(link))continue;
    const evidence=String(item.title??"").slice(0,500)+" "+link.pathname+" "+img.pathname.replaceAll("/","");
    const directPhoto=exactLicensedPhoto({image_front_url:img.href},k,"food"),raw=photoSourceRaw(link,k);
    if(!raw&&!directPhoto&&(!serperHasGTIN(evidence,k)||!serperIdentityMatch(String(item.title??"")+" "+decodeSerperPath(link),photoId)))continue;
    // Keep pointers for review; never copy search titles/snippets, thumbnails, or image bytes.
    seen.add(img.href);urls.push(link.href);images.push(img.href);
    if(raw&&directPhoto&&mayBeFood)trusted.push({raw,photo:directPhoto});
    if(urls.length>=5)break;
   }
   outcome=urls.length?"candidates_unreviewed":"no_matching_candidates";
   // At most one exact allowlisted recovery request after the image search.
   if(trusted.length){
    const first=trusted[0],found=await getTrustedPhoto(first.raw,code,current,first.photo);
    if(found.status==="verified_photo")outcome=await saveTrustedPhoto(code,found);
   }
  }
 }catch{}
 finally{await serperRPC("vv_finish_serper_photo_v1",{p_code:k,p_outcome:outcome,p_urls:urls,p_image_urls:images},1800);}
 return photoStatus(outcome);
}

async function lookup(code:string){
 const started=Date.now();
 const k=canonical(code); const usdaKey=Deno.env.get("USDA_FDC_API_KEY");const status:Record<string,string>={};const products:any[]=[];let factsRaw:any=null;
 const off=async()=>{try{const result=await universalFacts(code);status.open_food_facts=result.status;factsRaw=result.rawFacts;if(result.product)products.push(result.product);}catch{status.open_food_facts="unavailable";}};
 const usda=async()=>{if(!usdaKey){status.usda="api_key_required";return;}try{const r=await fetchUsdaExact(code,usdaKey);status.usda=r.status;if(r.food){products.push(usdaProduct(r.food,code));status.usda_enrichment=await saveUsdaEvidence(r.food,code);}}catch{status.usda="unavailable";}};
 const local=localIdentity(code);
 await Promise.all([off(),usda()]);
 const facts=products.find(p=>p._vvPersistenceSourceUrl||p._vvIdentitySourceUrl);
 if(facts){const conflict=products.some(p=>p!==facts&&p._vvType!==facts._vvType)||status.usda==="conflicting_records";if(conflict){status.persistence="source_conflict";status.enrichment="source_conflict";}else{[status.persistence,status.enrichment]=await Promise.all([saveFactsIdentity(facts,code),saveOpenEvidence(facts,factsRaw,code)]);}}
 const localIds=await local;
 const known=[...localIds,...products.map(p=>identity(p.brands,p.product_name_en||p.product_name,p._source)).filter(Boolean)] as Identity[];
 const primaryId=known[0]||null;
 const web_candidates:{url:string,title:string,evidence:string,match_type:string}[]=[];

 const key=Deno.env.get("TAVILY_API_KEY")?.trim();
 const serperKey=Deno.env.get("SERPER_API_KEY")?.trim();
 if(products.some(p=>sourceLabel(p)!==null&&quality(p.ingredients_text_en||p.ingredients_text))){
  status.web_search="not_needed";status.serper="not_needed";status.tavily="not_needed";
 }
 else if(serperKey||key){
  const liveIds=products.map(p=>identity(p.brands,p.product_name_en||p.product_name,p._source)).filter(Boolean) as Identity[];
  const webIds=[...liveIds,...localIds];
  if(!webIds.length){
   const saved=await readSavedFactsIdentity(code);
   const savedId=saved?identity(saved.brands,saved.product_name,saved._source):null;
   if(savedId){webIds.push(savedId);known.push(savedId);}
  }
  const result=await guardedTextDiscovery(code,serperKey,key,started+5900,webIds);
  status.serper=result.serper.status;status.tavily=result.tavily;status.web_search=result.status;web_candidates.push(...result.candidates);
  const runtime=(globalThis as any).EdgeRuntime;
  if(result.status==="time_budget_exceeded"&&runtime?.waitUntil){
   status.web_search="background_discovery";
   runtime.waitUntil((async()=>{
    // Reuse a completed Serper outcome: a slow fallback never spends another Serper credit.
    const prior=result.serper.status==="time_budget_exceeded"?undefined:result.serper;
    const later=await guardedTextDiscovery(code,serperKey,key,Date.now()+8000,webIds,prior);
    await recoverSerperOpenEvidence(code,later.candidates,known,products,status);
    cache.delete("full:"+k);
   })().catch(()=>{}));
  }else queueSerperRecovery(code,result.candidates,known,products,status);
 }
 else{status.web_search="api_key_required";status.serper="api_key_required";status.tavily="api_key_required";}
 web_candidates.sort((a,b)=>["exact_barcode_unreviewed","name_brand_unreviewed","related_unreviewed"].indexOf(a.match_type)-["exact_barcode_unreviewed","name_brand_unreviewed","related_unreviewed"].indexOf(b.match_type));
 return {products,status,web_candidates,web_search_identity:primaryId};
}
Deno.serve(async req=>{const cors=corsFor(req);const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});if(req.method!=="GET")return reply({error:"Method not allowed"},405);const params=new URL(req.url).searchParams;const code=params.get("barcode")??"";const k=canonical(code),identityMode=params.get("mode")==="identity",enrichMode=params.get("mode")==="enrich",usdaMode=params.get("mode")==="usda",photoMode=params.get("mode")==="photo";if(!k||((identityMode||enrichMode||usdaMode||photoMode)&&!validGtin(code)))return reply({error:"Invalid barcode"},400);const cacheKey=(identityMode?"identity:":enrichMode?"enrich:":usdaMode?"usda:":photoMode?"photo:":"full:")+k;if(validGtin(code))queueSavedPhoto(code);const now=Date.now(),activeCache=photoMode?photoCache:cache,activePending=photoMode?photoPending:pending,activeHits=photoMode?photoHits:hits;const old=activeCache.get(cacheKey);if(!identityMode&&old&&old.expires>now)return reply(old.body);if(activePending.has(cacheKey))return reply(await activePending.get(cacheKey));while(activeHits.length&&activeHits[0]<now-60000)activeHits.shift();if(activeHits.length>=(photoMode?6:12))return reply({error:"Lookup rate limit"},429);activeHits.push(now);const task=identityMode?lookupIdentityOnly(code):enrichMode?lookupEnrichment(code):usdaMode?lookupUsdaOnly(code):photoMode?lookupSerperPhoto(code):lookup(code);activePending.set(cacheKey,task);try{const body=await task;if(!identityMode){if(activeCache.size>=(photoMode?200:500))activeCache.delete(activeCache.keys().next().value!);activeCache.set(cacheKey,{expires:now+300000,body});}return reply(body);}finally{activePending.delete(cacheKey);}});
// Exported for offline mocked provider-budget regression tests. No HTTP route is added.
export {tavilyDiscovery,guardedTextDiscovery};

