#!/usr/bin/env node
// Verified Vegan — Executable Regression Test Suite (Zero External Dependencies)
// Run: node scripts/vv_test_tara_integration.mjs
// Directly extracts & executes the real functions from index.html inside a Node vm sandbox,
// Synthetic fixtures only. No production requests or credentials.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(htmlPath, "utf8");

// --- Minimal browser stubs for running real index.html script in Node vm ---
function makeStubEl(id = "") {
  return {
    id,
    value: "",
    textContent: "",
    innerHTML: "",
    hidden: false,
    disabled: false,
    dataset: {},
    style: {},
    className: "",
    children: [],
    attributes: {},
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() { return false; }
    },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return this.attributes[k] ?? null; },
    removeAttribute(k) { delete this.attributes[k]; },
    addEventListener() {},
    removeEventListener() {},
    append(...nodes) { this.children.push(...nodes); },
    appendChild(n) { this.children.push(n); return n; },
    replaceChildren(...nodes) { this.children = [...nodes]; },
    after() {},
    before() {},
    remove() {},
    focus() {},
    click() {},
    scrollIntoView() {},
    querySelector(sel) { return getEl(this.id + ':qs:' + sel); },
    querySelectorAll() { return []; },
    closest() { return null; },
    getContext() { return { clearRect(){}, drawImage(){}, fillRect(){}, strokeRect(){}, beginPath(){}, moveTo(){}, lineTo(){}, stroke(){}, fill(){}, save(){}, restore(){}, translate(){}, rotate(){}, scale(){}, getImageData:()=>({data:new Uint8ClampedArray(4)}), putImageData(){} }; },
    toDataURL() { return 'data:image/jpeg;base64,'; },
    getBoundingClientRect() { return { left:0, top:0, right:0, bottom:0, width:0, height:0 }; },
    insertBefore(n) { this.children.push(n); return n; },
    contains() { return false; }
  };
}

const elCache = new Map();
function getEl(id) {
  if (!elCache.has(id)) elCache.set(id, makeStubEl(id));
  const el=elCache.get(id);
  if(id==="vvPartnerForm"&&!el.elements){
    el.elements={namedItem:(k)=>getEl("partner-"+k)};
    el.reset=()=>{for(const [k,v] of elCache)if(k.startsWith("partner-")){v.value="";v.checked=false;}};
  }
  return el;
}

const lsStore = new Map();
const localStorageStub = {
  getItem(k) { return lsStore.has(k) ? lsStore.get(k) : null; },
  setItem(k, v) { lsStore.set(k, String(v)); },
  removeItem(k) { lsStore.delete(k); },
  clear() { lsStore.clear(); }
};

class DummyObserver {
  observe() {}
  disconnect() {}
}

const documentStub = {
  getElementById: (id) => getEl(id),
  createElement: (tag) => makeStubEl(tag),
  createTextNode: (t) => ({ nodeValue: t }),
  createDocumentFragment: () => makeStubEl("frag"),
  createTreeWalker: () => ({ nextNode: () => false, currentNode: null }),
  querySelector: (sel) => getEl('qs:' + sel),
  querySelectorAll: () => [],
  addEventListener: () => {},
  body: makeStubEl("body"),
  documentElement: makeStubEl("html")
};

const sandbox = {
  console,
  document: documentStub,
  localStorage: localStorageStub,
  sessionStorage: localStorageStub,
  MutationObserver: DummyObserver,
  IntersectionObserver: DummyObserver,
  URL,
  URLSearchParams,
  AbortController,
  AbortSignal,
  setTimeout: () => 0,
  clearTimeout: () => {},
  setInterval: () => 0,
  clearInterval: () => {},
  navigator: { language: "en-US", userAgent: "NodeTest", onLine: true },
  location: { href: "https://verifiedvegan.app/", origin: "https://verifiedvegan.app", search: "", hash: "" },
  history: { replaceState() {}, pushState() {} },
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  fetch: async () => ({ ok: false, status: 503, json: async () => ({}) }),
  crypto: { randomUUID: () => "00000000-0000-0000-0000-000000000000" },
  prompt: () => null,
  alert: () => {},
  confirm: () => false,
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => true,
  scrollTo: () => {},
  requestAnimationFrame: () => 0,
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  NodeFilter: { SHOW_TEXT: 4 },
  DOMException: Error,
  Math,
  Date,
  RegExp,
  JSON,
  Array,
  Object,
  String,
  Number,
  Boolean,
  Set,
  Map,
  Promise,
  Error,
  encodeURIComponent,
  decodeURIComponent,
  parseInt,
  parseFloat,
  isNaN,
  isFinite
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
sandbox.self = sandbox;

// Extract all <script> blocks
const scriptMatches = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)];
const jsScripts = [];
const jsonLdScripts = [];
for (const m of scriptMatches) {
  const attrs = m[1] || "";
  const body = m[2] || "";
  if (/type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) {
    jsonLdScripts.push(body);
  } else if (!/\bsrc\s*=/i.test(attrs)) {
    jsScripts.push(body);
  }
}

const results = [];
let passed = 0;
let failed = 0;

function record(category, name, ok, expected, actual) {
  const status = ok ? "PASS" : "FAIL";
  if (ok) passed++;
  else failed++;
  results.push({
    id: `T${String(results.length + 1).padStart(4, "0")}`,
    category,
    name,
    status,
    expected: String(expected),
    actual: String(actual)
  });
}

// 1. Parse & Syntax Validation
for (let i = 0; i < jsonLdScripts.length; i++) {
  let ok = false, err = "valid JSON";
  try { JSON.parse(jsonLdScripts[i]); ok = true; } catch (e) { err = e.message; }
  record("syntax", `JSON-LD block #${i + 1} parses cleanly`, ok, "valid JSON", err);
}

const ctx = vm.createContext(sandbox);
for (let i = 0; i < jsScripts.length; i++) {
  let ok = false, detail = "syntax OK";
  try {
    new vm.Script(jsScripts[i], { filename: `inline-script-${i + 1}.js` });
    ok = true;
  } catch (e) {
    detail = e.message;
  }
  record("syntax", `Inline JS block #${i + 1} compiles cleanly`, ok, "syntax OK", detail);
}

// Load real app scripts into vm sandbox (suppressing network restore side-effects)
const execScript0 = jsScripts[0].replace(
  /restore\(\);loadLeaderboard\(\);/,
  "/* skipped live restore in unit test */"
);
let vmLoaded = false;
let vmErr = "";
try {
  vm.runInContext(execScript0, ctx, { filename: "index-main.js" });
  vmLoaded = true;
} catch (e) {
  vmErr = e.stack || e.message;
}
record("bootstrap", "Main index.html script loads in Node VM sandbox", vmLoaded, "loaded", vmLoaded ? "loaded" : vmErr);

if (failed) {console.error(results.filter(r=>r.status==="FAIL"));process.exit(1);}
if (!vmLoaded) {
  console.error("FATAL: Could not load main script:", vmErr);
  process.exit(1);
}

// Helper to run JS expression inside sandbox
const run = (expr) => vm.runInContext(expr, ctx);



const assert=(ok,msg)=>{if(!ok)throw Error(msg);console.log("PASS "+msg);};

// Alternative search: recover missing product type from exact barcode and matching brand.
sandbox.hintRows=[{code:"00787692834624",name:"Protein Cookie",brand:"Lenny & Larry's",category:"cookies"}];
sandbox.hintBrand="Lenny and Larry's";
run("barcode='787692834624'");
assert(run("vvAltCatalogTypeHint('oatmeal raisin',barcode,hintBrand,hintRows)")==="cookies","Flavor-only oatmeal raisin label recovers cookie type");
assert(run("vvAltCatalogTypeHint('oatmeal raisin',barcode,'Other Brand',hintRows)")==="","Different brand cannot supply product type");
assert(run("vvAltCatalogTypeHint('oatmeal raisin','4006381333931',hintBrand,hintRows)")==="","Different barcode cannot supply product type");
assert(run("vvAltCatalogTypeHint('oatmeal raisin cookies',barcode,hintBrand,hintRows)")==="","Explicit cookie type is preserved");
for(const [term,name,category,expected] of [["original","Almond Milk","en:plant-based-milks","milk"],["vanilla","Vanilla Ice Cream","ice cream","ice cream"],["raspberry","Raspberry Iced Tea","iced tea","iced tea"]]){
 sandbox.hintTerm=term;sandbox.hintRows=[{code:"00787692834624",name,brand:"Example",category}];
 assert(run("vvAltCatalogTypeHint(hintTerm,barcode,'Example',hintRows)")===expected,"Exact barcode recovers abbreviated "+expected+" label");
}
sandbox.hintRows=[{code:"00787692834624",name:"Protein Cookie",brand:"Example",category:"cookies"},{code:"00787692834624",name:"Instant Oatmeal",brand:"Example",category:"breakfast cereal"}];
assert(run("vvAltCatalogTypeHint('oatmeal raisin',barcode,'Example',hintRows)")==="","Conflicting category evidence is held");
for(const [name,want] of [["Oatmeal Raisin Cookies",true],["Oat Raisin Cookies",true],["Oatmeal Raisin Cookie Dough",false],["Oatmeal Raisin Cookie Kit",false],["Oatmeal Raisin Granola Bar",false],["Chocolate Chip Cookies",false]]){
 sandbox.cookieCandidate={name};assert(run("vvStrictAlternativeMatch(cookieCandidate,'oatmeal raisin cookies','cookies')")===want,"Oatmeal raisin exact product type: "+name);
}
// Simulated source outage: the real alternatives pipeline must still return safe local rows.
sandbox.hintRows=[{code:"00787692834624",name:"Protein Cookie",brand:"Lenny & Larry's",category:"cookies"}];
sandbox.cookieFixture={code:"00019962153846",name:"Oatmeal Raisin Cookies",brand:"Example",category:"cookies",ingredients:"Unbleached wheat flour, oatmeal, sugar, brown sugar, palm oil, raisins, cinnamon, salt, baking soda.",country:"en:united-states",url:"https://fdc.nal.usda.gov/food-details/2428676/nutrients",image:"",product_type:"food",label_language:"en"};
sandbox.cookieRequests=[];
sandbox.cookieRequest=async path=>{
 sandbox.cookieRequests.push(path);
 if(path.includes("select=code,name,brand,category&code=in."))return path.includes("vv_bulk_off")?sandbox.hintRows:[];
 if(path.startsWith("/rest/v1/vv_bulk_usda?"))return [sandbox.cookieFixture];
 if(path.startsWith("/rest/v1/vv_bulk_off?")||path.startsWith("/rest/v1/products?"))return [];
 throw Error("unexpected search request "+path);
};
sandbox.cookieRender=a=>{const el=makeStubEl("cookie-card");el.textContent=a.name;return el;};
run("var prevCookieRequest=request,prevCookieSource=vvGeneralSource,prevCookieRender=vvRenderAlt,prevCookieWatch=vvWatchAlternative;request=cookieRequest;vvGeneralSource=(...args)=>args[0]==='text'||args[0]==='category'?Promise.reject(Object.assign(Error('rate limited'),{status:429})):prevCookieSource(...args);vvRenderAlt=cookieRender;vvWatchAlternative=()=>{};barcode='787692834624';$('brand').value=hintBrand;$('productName').value='Oatmeal Raisin';$('vvAlternativesQuery').value='oatmeal raisin';$('vvAlternativesRegion').value='us'");
await run("vvFindAlternatives()");
assert(getEl("vvAlternativesQuery").value==="oatmeal raisin cookies","Live search recovers type before querying");
assert(getEl("vvAlternativesNote").textContent.includes("1 matching products found"),"Local exact cookie result survives external 429");
assert(getEl("vvAlternativesResults").children.some(el=>el.textContent==="Oatmeal Raisin Cookies"),"Matching vegan cookie renders during source outage");
// A stalled provider must not leave the search spinning or discard completed local batches.
const prevTimeout=sandbox.setTimeout,prevClear=sandbox.clearTimeout;
sandbox.setTimeout=(fn,ms)=>ms===18000?setTimeout(fn,25):0;
sandbox.clearTimeout=id=>{if(id)clearTimeout(id);};
let finishSlow;
sandbox.slowCookieSource=()=>new Promise(resolve=>{finishSlow=resolve;});
run("vvGeneralRecent.clear();localStorage.clear();vvGeneralSource=(...args)=>args[0]==='text'||args[0]==='category'?slowCookieSource():prevCookieSource(...args);$('vvAlternativesQuery').value='oatmeal raisin cookies';$('vvAlternativesRegion').value='us'");
await run("vvFindAlternatives()");
assert(getEl("vvAlternativesNote").textContent.includes("1 matching products found")&&getEl("vvAlternativesNote").textContent.includes("Some sources were unavailable"),"Deadline preserves matching local result and labels partial search");
const completedNote=getEl("vvAlternativesNote").textContent;
finishSlow({rows:[],more:false}); await Promise.resolve(); await Promise.resolve();
assert(getEl("vvAlternativesNote").textContent===completedNote,"Late provider cannot overwrite final search status");
run("vvGeneralRecent.clear();localStorage.clear();$('vvAlternativesRegion').value='world'");
await run("vvFindAlternatives()");
assert(getEl("vvAlternativesNote").textContent.includes("Search incomplete")&&getEl("vvAlternativesResults").children.length===0,"Deadline distinguishes incomplete international search from confirmed absence");
finishSlow({rows:[],more:false});sandbox.setTimeout=prevTimeout;sandbox.clearTimeout=prevClear;
run("request=prevCookieRequest;vvGeneralSource=prevCookieSource;vvRenderAlt=prevCookieRender;vvWatchAlternative=prevCookieWatch;vvGeneralRecent.clear();localStorage.clear();barcode='';");

// All allergen warnings and filter notices belong inside a single vertical body block,
// never as sibling flex columns beside the product title and photograph.
sandbox.altSafetyBody=makeStubEl("alternative-body");
sandbox.altSafetyRow={name:"Oatmeal Raisin Cookies",ingredients:"Wheat flour, rolled oats, soy lecithin, raisins, sugar, salt."};
sandbox.altSafetyFilters={allergen:["peanut"],diet:[]};
run("vvAltAppendSafety(altSafetyBody,altSafetyRow,altSafetyFilters)");
assert(sandbox.altSafetyBody.children.length===1&&sandbox.altSafetyBody.children[0].className==="vvAlternativeSafety","Alternative warnings stay grouped in the product body");
const safetyChildren=sandbox.altSafetyBody.children[0].children.map(el=>el.textContent);
assert(safetyChildren.some(v=>v.includes("Contains Wheat"))&&safetyChildren.some(v=>v.includes("Contains Soy"))&&safetyChildren.some(v=>v.includes("Contains Gluten")),"Wheat, soy and gluten warnings remain visible");
assert(safetyChildren.some(v=>v.includes("Not a verified free-from claim")),"Allergen filter notice remains grouped with warnings");

const cases=[
 ["orange soda","soft drink","orange soda",true],["orange pop","soft drink","orange soft drink",true],["orange soda","soft drink","orange juice",false],["orange soda","soft drink","orange soda candy",false],["orange soda","soft drink","lemon soda",false],
 ["potato chips","chips","sea salt potato chips",true],["potato chips","chips","corn chips",false],["potato chips","chips","potato chip seasoning",false],
 ["stuffing","stuffing","herb stuffing",true],["stuffing","stuffing","potato chips",false],["stuffing","stuffing","pillow stuffing",false],
 ["milk","milk","oat milk",true],["milk","milk","milk chocolate",false],["milk","milk","milk powder",false],["milk","milk","soy yogurt",false],
 ["cheese","cheese","vegan cheddar cheese",true],["cheese","cheese","cream cheese",false],["cheese","cheese","cheese crackers",false],
 ["cream cheese","cream cheese","vegan cream cheese",true],["cream cheese","cream cheese","cheddar cheese",false],
 ["butter","butter","plant based butter",true],["butter","butter","peanut butter",false],["butter","butter","shea butter",false],["butter","butter","butter popcorn",false],
 ["root beer","soft drink","root beer",true],["root beer","soft drink","beer",false],["root beer","soft drink","root beer candy",false],
 ["chicken nuggets","nuggets","plant based chicken nuggets",true],["chicken nuggets","nuggets","chicken broth",false],["chicken nuggets","nuggets","beef nuggets",false],
 ["chocolate chip cookies","cookies","chocolate chip cookies",true],["chocolate chip cookies","cookies","chocolate cookie dough",false],["chocolate chip cookies","cookies","chocolate ice cream",false],
 ["angel hair pasta","angel hair pasta","angel hair pasta",true],["angel hair pasta","angel hair pasta","spaghetti sauce",false],
 ["black bean burger","burger","black bean burger patties",true],["black bean burger","burger","veggie burger patties",false],
 ["vanilla ice cream","ice cream","vanilla oat ice cream",true],["vanilla ice cream","ice cream","chocolate ice cream",false],
 ["shampoo","shampoo","vegan shampoo",true],["shampoo","shampoo","shampoo bottle",false]
];
for(const [q,t,name,want] of cases){sandbox.q=q;sandbox.t=t;sandbox.row={name,brand:"Example",code:"4006381333931"};const got=run("vvStrictAlternativeMatch(row,q,t)");assert(got===want, q+" -> "+name+" "+(want?"allowed":"blocked")+" actual="+got)}
for(const [q,name,want] of [["orange pop","Orange Soda",true],["orange pop","Orange Juice",false],["stuffing","Stuffing Mix",true],["milk","Milk Chocolate",false],["milk","Oat Milk",true],["cheese","Cream Cheese",false],["cheese","Vegan Cheese",true],["potato chips","Potato Crisps",true],["potato chips","Tortilla Chips",false],["butter","Peanut Butter",false],["butter","Vegan Butter",true]]){sandbox.q=q;sandbox.row={brand:"Test",product_name:name};assert(run("vvPSNameMatch(row,q)")===want,"Typed "+q+" -> "+name+" "+(want?"allowed":"blocked"))}
sandbox.group={exact:[{name:"Orange Soda",code:"4006381333931",brand:"Match",source:"Verified Vegan"}],related:[{name:"Orange Juice",code:"852629004750",brand:"Match",source:"Verified Vegan"},{name:"Lemon Soda",code:"00810057290114",brand:"Other",source:"Verified Vegan"}],other:[],fallback:[]};
const groups=run("vvStrictGroups(group,'orange soda','soft drink','Match')");
assert(groups.sameBrand.length===1&&groups.exact.length===0&&groups.related.length===0,"Same-brand exact only, no unrelated group padding");

for(const [raw,want] of [
 ["Sunny Pits Rescue (www.sunnypits.org)","https://www.sunnypits.org/"],
 ["Donate now — https://verifiedvegan.app/donate?ref=help","https://verifiedvegan.app/donate?ref=help"],
 ["http://verifiedvegan.app",""],["javascript: https://verifiedvegan.app",""],["https://test.invalid",""],
 ["https://verifiedvegan.app https://sunnypits.org",""],["not a URL",""],["https://evil@verifiedvegan.app",""]
]){sandbox.raw=raw;assert(run("vvPartnerExtractUrl(raw)")===want,"URL extraction "+raw);}
run("user=null;vvRestoring=false;vvPartnerOwner=null;vvPartnerInitialDraft=true;vvPartnerAccount();$('vvPartnerForm').elements.namedItem('name').value='anonymous draft';vvPartnerDraftSave();user={id:'a'};vvPartnerAccount()");
assert(run("$('vvPartnerForm').elements.namedItem('name').value")==="anonymous draft","Sanctuary draft survives sign-in");
run("vvPartnerInitialDraft=true;vvPartnerOwner=null;user=null;vvRestoring=true;vvPartnerAccount()");
assert(run("vvPartnerDraftRead().owner")==="a","Saved account draft survives pending auth restore");
run("user={id:'a'};vvPartnerAccount();vvRestoring=false");
assert(run("$('vvPartnerForm').elements.namedItem('name').value")==="anonymous draft","Same account draft restored");
run("user={id:'b'};vvPartnerAccount()");
assert(run("$('vvPartnerForm').elements.namedItem('name').value")==="","No sanctuary draft leakage across accounts");
run("user=null;barcode='036000291452';$('correctionForm').style.display='block';$('correctionExplanation').value='A draft';vvCorrectionDraft.mark();vvCorrectionDraft.detached();barcode='4006381333931';$('correctionExplanation').value='B draft';vvCorrectionDraft.mark();vvCorrectionDraft.detached()");
run("barcode='00036000291452';$('correctionExplanation').value='';vvCorrectionDraft.restoreDraft()");
assert(run("$('correctionExplanation').value")==="A draft","UPC and canonical GTIN-14 restore A only");
run("vvCorrectionDraft.detached();barcode='4006381333931';vvCorrectionDraft.restoreDraft()");
assert(run("$('correctionExplanation').value")==="B draft","Independent barcode B");
run("vvCorrectionDraft.clearIfUnchanged(barcode,vvCorrectionDraft.scope(),vvCorrectionDraft.snapshot());vvCorrectionDraft.detached();$('correctionExplanation').value='';vvCorrectionDraft.restoreDraft()");
assert(run("$('correctionExplanation').value")==="","Clear only confirmed B");
run("vvCorrectionDraft.detached();barcode='036000291452';vvCorrectionDraft.restoreDraft()");
assert(run("$('correctionExplanation').value")==="A draft","A remains");
run("vvCorrectionDraft.accountChanging();user={id:'c'};$('correctionForm').style.display='block';vvCorrectionDraft.restoreDraft()");
assert(run("$('correctionExplanation').value")==="","No correction draft leakage across accounts");
assert(!run("vvCorrectionDraft.canonKey('123456789013')"),"Reject invalid check digit");

for(const [url,code,want] of [
 ["https://images.openfoodfacts.org/images/products/400/638/133/3931/front_en.7.400.jpg","4006381333931",true],
 ["https://images.openfoodfacts.org/images/products/400/638/133/3931/front_en.7.400.jpg","036000291452",false],
 ["https://images.openfoodfacts.org/images/products/96385074/front.7.200.jpg","96385074",true],
 ["https://images.openfoodfacts.org/images/products/96385074/ingredients.7.200.jpg","96385074",false],
 ["https://images.openbeautyfacts.org/images/products/400/638/133/3931/front_en.7.400.jpg","4006381333931",true],
 ["https://images.openfoodfacts.org/images/products/96385074/front.7.200.jpg?spoof=1","96385074",false],
 ["https://user:secret@other.test/photo.jpg","96385074",false],
 ["http://other.test/photo.jpg","96385074",false],
 ["https://other.test/photo.jpg","96385074",true]
]){sandbox.url=url;sandbox.code=code;assert(Boolean(run("vvAltImage(url,code)"))===want,"Photo identity and source check "+url+" / "+code);}

for(const [raw,type,want,warning] of [
 ["aqua, cera alba","beauty","Not Vegan",false],["aqua, keratin","beauty","Not Vegan",false],
 ["aqua, collagen","beauty","Not Vegan",false],["water, CI 75170","beauty","Not Vegan",false],["water, hydrolyzed silk","beauty","Not Vegan",false],
 ["aqua, sodium laureth sulfate, cocamidopropyl betaine, glycerin, sodium chloride, citric acid","beauty","Vegan",true],
 ["aqua, olive-derived squalane","beauty","Vegan",false],["aqua, squalane","beauty","Vegan",true],
 ["water, mystery extract","beauty","Needs Verification",false],["water, cream","beauty","Needs Verification",false],
 ["sodium cocoate, water, sea salt","product","Vegan",false],["sodium tallowate, water","product","Not Vegan",false],
 ["pea protein, rice, flaxseed, carrots, taurine","petfood","Vegan",true],["rice, poultry by-products, peas","petfood","Not Vegan",false],
 ["pea protein, rice, bone meal","petfood","Not Vegan",false],["water, salt, ...","product","Needs Verification",false]
]){sandbox.raw=raw;sandbox.type=type;const r=run("vvNonFoodResult(raw,{_vvType:type})");assert(r.status===want, type+" "+raw+" -> "+r.status);assert(Boolean(r.ambiguityWarnings?.length)===warning,"Source warnings "+raw);}
for(const [raw,category,want] of [["water, lanolin","cosmetics","Not Vegan"],["aqua, sodium chloride, glycerin","cosmetics","Vegan"],["water, mystery extract","cosmetics","Needs Verification"],["rice, bone meal","petfood","Not Vegan"],["sodium cocoate, water, sea salt","household","Vegan"]]){sandbox.raw=raw;sandbox.cat=category;assert(run("vvStandaloneAssessment(raw,{category:cat,reviewed:true}).status")===want,"Standalone category parity "+raw);}

for(const [q,type] of [["shampoo","beauty"],["coconut milk shampoo","beauty"],["dog treats","petfood"],["cat food","petfood"],["laundry detergent","product"],["Beyond Meat Burger",""],["cream cheese",""]]){sandbox.q=q;assert(run("vvPSSearchCategory(q)")===type,"Category route "+q);}
for(const [q,n,want] of [["coconut milk shampoo","Coconut Milk Shampoo",true],["shampoo","Shampoo Dispenser",false],["dog food","Dog Food Bowl",false],["body butter","Shea Body Butter",true],["milk","Coconut Milk Shampoo",false]]){sandbox.q=q;sandbox.row={product_name:n,brand:"Fixture"};assert(run("vvPSNameMatch(row,q)")===want,"Category name gate "+q+" / "+n);}
sandbox.p={code:"4006381333931",product_type:"beauty",product_name:"Coconut Shampoo",brands:"Fixture",ingredients_text_en:"Aqua, sodium chloride, vegetable glycerin"};
assert(run("vvPSEvidence(vvPSCategoryRow(p,'beauty'))")==="Category ingredient evidence","Category search uses exact ingredient evidence");
assert(run("vvPSCategoryRow({...p,ingredients_text_en:'aqua, lanolin'},'beauty')")===null,"No animal cosmetic listing");
assert(run("vvPSCategoryRow({...p,ingredients_text_en:'aqua, mystery'},'beauty')")===null,"No unrecognized ingredient listing");
assert(run("vvPSCategoryRow({...p,ingredients_text_en:''},'beauty')")===null,"Identity only cannot be Vegan");
assert(run("vvPSCategoryRow({...p,product_type:'food'},'beauty')")===null,"Cross-category mismatch blocked");
// Exercise the complete typed non-food search with a synthetic upstream and database.
const good={code:"4006381333931",product_type:"beauty",product_name:"Coconut Shampoo",brands:"Fixture",ingredients_text_en:"aqua, sodium chloride, vegetable glycerin"};
let visited=[];
sandbox.fetch=async(url)=>{visited.push(url);return {ok:true,status:200,json:async()=>({products:[good,{...good,code:"036000291452",product_name:"Coconut Shampoo",ingredients_text_en:"aqua, lanolin"},{...good,code:"96385074",ingredients_text_en:""}]})};};
sandbox.apiCall=async p=>{if(p.startsWith('/rest/v1/products?'))return [];throw Error("Unexpected database route");};
run('request=apiCall;$("#unused");$("vvPSQuery").value="coconut shampoo"');await run('vvPSSearch()');
assert(visited.length===1&&visited[0].startsWith("https://world.openbeautyfacts.org/cgi/search.pl?"),"Non-food query calls only the relevant public category provider");
assert(getEl("vvPSResults").children.length===1,"Complete category search shows only screened exact product");
sandbox.apiCall=async p=>p.includes("barcode=in.")?[{barcode:"4006381333931",vegan_status:"Not Vegan",ingredients:"aqua, lanolin"}]:[];
run("request=apiCall");await run("vvPSSearch()");
assert(getEl("vvPSResults").children.length===0,"Known primary animal evidence excludes a remote category match");
run("vvGeneralRecent.clear()");
sandbox.apiCall=async p=>[];run("request=apiCall");
sandbox.fetch=async()=>({ok:true,status:200,json:async()=>({products:[good,{...good,ingredients_text_en:"aqua, lanolin"}]})});
await run('vvPSSearch()');
assert(getEl("vvPSResults").children.length===0,"Conflicting same-barcode remote records are held");
// One-tap photo submission is bound to the barcode and account at picker open.
run("user=null;isAdmin=false;barcode='4006381333931';vvQuickPhotoReset()");
sandbox.mockOriginal={size:100,type:"image/jpeg"};
let uploadCount=0,submitted=[],failPhoto=true;
sandbox.quickCompress=async f=>({type:"image/jpeg",size:80});
sandbox.quickUpload=async(f,code)=>{uploadCount++;return "https://fixture.invalid/"+code+".jpg";};
sandbox.apiCall=async(p,o)=>{submitted.push({p,body:o.body});if(failPhoto)throw Error("network interrupted");return "11111111-1111-4111-8111-111111111111";};
run("vvQuickPhotoCompress=quickCompress;uploadPhoto=quickUpload;request=apiCall;vvQuickPhotoPending={task:vvProductTask(),account:vvAuthEpoch,original:mockOriginal,file:null,url:null,busy:false}");
await run("vvQuickPhotoSend(vvQuickPhotoPending)");
assert(uploadCount===1&&submitted.length===1&&getEl("vvQuickPhotoRetry").hidden===false,"Unconfirmed rapid photo submission exposes retry");
assert(submitted[0].body.p_barcode==="4006381333931","Rapid photo submission uses captured barcode");
failPhoto=false;await run("vvQuickPhotoSend(vvQuickPhotoPending)");
assert(uploadCount===1&&submitted.length===2&&getEl("vvQuickPhotoFeedback").textContent.includes("submitted"),"Rapid photo retry reuses exact uploaded object and confirms UUID");
run("barcode='4006381333931';vvQuickPhotoOpen(true);barcode='036000291452';$('vvQuickPhotoFile').onchange({target:{files:[mockOriginal],value:''}})");
assert(submitted.length===2&&uploadCount===1,"Stale picker cannot submit to another barcode");
run("barcode='4006381333931';vvQuickPhotoPending={task:vvProductTask(),account:vvAuthEpoch,original:mockOriginal,file:null,url:null,busy:false};vvAuthEpoch++");
await run("vvQuickPhotoSend(vvQuickPhotoPending)");assert(uploadCount===1,"Account switch invalidates pending photo");
run("vvPSShowFallback('coconut shampoo')");
assert(!getEl("vvPSFallback").hidden&&getEl("vvPSFallback").children.length===1&&getEl("vvPSFallback").children[0].textContent.includes("Scan Ingredient Label"),"No-result fallback offers only ingredient scan, not unverified search cards or links");
run("vvPSShowFallback('coconut shampoo',false)");
assert(getEl("vvPSFallback").hidden&&getEl("vvPSFallback").children.length===0,"Suppressed fallback remains empty and hidden");
run("vvPSStatus('Searching…')");
assert(getEl("vvPSFallback").hidden,"New search clears prior fallback");
run("lang='ja'");assert(run("vvPhotoOCRLanguage('auto')")==="jpn","Automatic OCR language follows selected app language");
assert(run("vvPhotoOCRLanguage('fra')")==="fra","Explicit label language overrides app locale");
run("lang='en'");

// Cold scan latency: a reliable label must not wait for optional enrichment.
sandbox.fastPackage={barcode:'028400003001',brand:"Lay's",product_name:'Barbecue Flavored Potato Chips',ingredients:'Potatoes, vegetable oil, sugar, natural flavors, salt.',vegan_status:'Vegan',vegan_reason:'Current exact package ingredient panel supplied for review: no animal ingredients declared.'};
assert(run("vvFastSavedPackage(fastPackage,'028400003001')"),"Complete exact package evidence may render immediately");
assert(!run("vvFastSavedPackage({...fastPackage,vegan_reason:'External exact-barcode ingredient screening'},'028400003001')"),"Unreviewed imported status cannot bypass the full review");
assert(!run("vvFastSavedPackage({...fastPackage,ingredients:'Potatoes, milk powder'},'028400003001')"),"Animal conflict cannot use the fast Vegan path");
assert(!run("vvFastSavedPackage(fastPackage,'4006381333931')"),"A different barcode cannot use the fast path");
let cloudCalls=[];
sandbox.fastCloudRequest=async path=>{cloudCalls.push(path);return [sandbox.fastPackage];};
run("request=fastCloudRequest");
const cloudFast=await run("cloudLookup('028400003001')");
assert(cloudCalls.length===1&&cloudCalls[0].includes('barcode=in.')&&cloudFast?.barcode==='028400003001',"Cold cloud lookup combines exact aliases in one request");
sandbox.fastExternal={code:'028400003001',product_name:'Barbecue Flavored Potato Chips',brands:"Lay's",ingredients_text:'Potatoes, vegetable oil, sugar, natural flavors, salt.',lang:'en',_vvType:'food',_source:'Fixture'};
let releaseLive;
sandbox.holdLive=()=>new Promise(resolve=>{releaseLive=resolve;});
run("vvImportedBarcodeLookup=async()=>({matches:[],nutritionRows:[],errors:0});externalLookup=async()=>fastExternal;vvSavedOpenEvidence=async()=>null;vvSavedUsdaEvidence=async()=>null;vvPublicImportedIdentity=async()=>null;vvLiveServerLookup=holdLive;");
const early=await Promise.race([run("vvExistingSourceLookup('028400003001')"),new Promise((_,reject)=>setTimeout(()=>reject(Error('Reliable label blocked on optional metadata')),300))]);
assert(early.product?.ingredients_text===sandbox.fastExternal.ingredients_text&&!!early.enrichment&&!!releaseLive,"Cold lookup returns the reliable label before optional live metadata finishes");
releaseLive([]);await early.enrichment;
sandbox.fastExternal={...sandbox.fastExternal,ingredients_text:''};
let missingFinished=false;
const missingPending=run("vvExistingSourceLookup('028400003001')").then(value=>{missingFinished=true;return value;});
await new Promise(resolve=>setImmediate(resolve));
assert(!missingFinished,"Missing ingredients still wait for relevant live evidence");
releaseLive([]);const missing=await missingPending;
assert(!missing.product?.ingredients_text,"Identity-only data never becomes a confirmed ingredient result");

