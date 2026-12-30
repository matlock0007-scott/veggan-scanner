#!/usr/bin/env node
// Verified Vegan — Executable Regression Test Suite (Zero External Dependencies)
// Run: node scripts/vv_test_tara_photo.mjs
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
  return elCache.get(id);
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

const assessments=[
 ["Ingredients: water, oats, salt. Nutrition Facts", {confidence:.95,autoComplete:true},"Vegan"],
 ["Ingredients: water, oats, salt. Nutrition Facts", {confidence:.6,autoComplete:true},"Needs Verification"],
 ["water, oats, salt",{confidence:.98},"Needs Verification"],
 ["water, oats, salt",{reviewed:true},"Vegan"],
 ["water, [unreadable], salt",{reviewed:true},"Needs Verification"],
 ["water, oats, salt...",{reviewed:true},"Needs Verification"],
 ["water, milk, salt",{reviewed:true},"Not Vegan"],
 ["water, oats, salt",{confidence:.99,photoTexts:["chicken broth"]},"Not Vegan"],
 ["water, oats, salt",{reviewed:true,photoTexts:["Contains: milk"]},"Not Vegan"],
 ["water, oats, salt. May contain milk",{reviewed:true},"Vegan"],
 ["water, oats, magnesium stearate",{reviewed:true},"Vegan"],
 ["agua, sal, azúcar",{reviewed:true},"Vegan"],
 ["水、食塩、砂糖",{reviewed:true},"Vegan"],
 ["water, unknown chemical",{reviewed:true},"Needs Verification"],
 ["water, lanolin",{reviewed:true,category:"cosmetics"},"Not Vegan"],
 ["water, snail mucin",{reviewed:true,category:"cosmetics"},"Not Vegan"],
 ["water, oats, salt",{confidence:NaN},"Needs Verification"],
 ["The future of plant protein",{reviewed:true},"Needs Verification"],
 ["water, salt, very tasty",{reviewed:true},"Needs Verification"]
];
for(const [raw,options,want] of assessments){sandbox.raw=raw;sandbox.options=options;const r=run("vvStandaloneAssessment(raw,options)");assert(r.status===want,raw+" => "+want+" (got "+r.status+")")}
sandbox.raw="water, oats, glycerin. May contain milk";const r=run("vvStandaloneAssessment(raw,{reviewed:true})");assert(r.status==="Vegan"&&r.ambiguityWarnings.includes("glycerin")&&r.warnings.includes("milk"),"Warnings remain separate");
sandbox.raw="water, oats. Contains: wheat";assert(run("vvStandaloneAssessment(raw,{reviewed:true})").warnings.includes("wheat"),"Mandatory allergen declaration shown separately");
getEl("vvSILanguage").value="eng";getEl("vvSICategory").value="food";sandbox.testFile={size:100,type:"image/jpeg"};run('vvPhotoCanvas=async ()=>document.createElement("canvas");vvPhotoRecognize=async ()=>({text:"Ingredients: water, oats, salt. Nutrition Facts",confidence:.95})');
await run("vvSIReadFiles([testFile])");assert(getEl("vvSIResult").textContent.startsWith("Vegan"),"One photo automatically reads and screens a bounded label");
await run("vvSIReadFiles([testFile,testFile,testFile,testFile])");assert(run("vvSIShots.length")===4,"Multi-photo upload capped at four");
assert(getEl("vvSIResult").textContent.startsWith("Needs Verification"),"Multiple photos require completeness review");
run("vvSIClearAll()");assert(run("vvSIShots.length")===0&&getEl("vvSIText").value==="","Clear wipes photo and text state");
let resolve;sandbox.deferred=()=>new Promise(r=>{resolve=r});run("vvPhotoRecognize=deferred");
const inflight=run("vvSIReadFiles([testFile])");for(let i=0;i<10&&!resolve;i++)await Promise.resolve();run("vvSIClearAll()");resolve({text:"Ingredients: milk",confidence:.99});await inflight;assert(run("vvSIShots.length")===0,"Stale OCR completion cannot restore cleared photos");
getEl("vvPhotoLanguage").value="eng";run('vvPhotoRecognize=async ()=>({text:"Beyond Meat\\nBeyond Burger",confidence:.93})');await run("vvPhotoReadFile(testFile)");assert(getEl("vvPhotoQuery").value==="Beyond Meat Beyond Burger","Photo product OCR proposes editable query without a vegan verdict");run("vvPhotoClearAll()");assert(getEl("vvPhotoQuery").value==="","Photo search clear resets query");


// Real selection functions: confidence is not a substitute for a bounded label.
sandbox.readings=[
 {text:"NUTRITION FACTS\nCalories 450\nSodium 200 mg",confidence:.99,family:"original"},
 {text:"ABC BRAND\nIngredients: organic apple cider vinegar, water.\nNutrition Facts\nCalories 0\nSodium 0 mg",confidence:.91,family:"second"},
 {text:"Ingredients: organic apple cider vinegar, water.\nNutrition Facts\nCalories 0",confidence:.92,family:"contrast"}
];
let pick=run("vvPhotoPickIngredient(readings)");
assert(pick.bounded&&!pick.needsReview&&pick.text.includes("organic apple cider vinegar")&&!pick.text.includes("Calories"),"Select readable complete ingredients over high-confidence nutrition text");
sandbox.readings=[{text:"Ingredients: water, oats, salt. Nutrition Facts",confidence:.95,family:"original"},{text:"Ingredients: water, whey, salt. Nutrition Facts",confidence:.96,family:"second"}];
pick=run("vvPhotoPickIngredient(readings)");assert(pick.needsReview,"Disagreement about an animal ingredient holds the result");
sandbox.raw=pick.text;assert(run('vvStandaloneAssessment(raw,{confidence:.96,conflicting:true,autoComplete:true})').status==="Needs Verification","Disagreeing OCR cannot assign a vegan or not-vegan verdict");
sandbox.raw="Ingredients: water, oats, salt.\nNutrition Facts\nCalories 10\nContains: milk";
assert(run("vvPhotoIngredientDraft(raw)").text.includes("Contains: milk"),"Preserve mandatory dairy declaration appearing below nutrition heading");
sandbox.raw="Ingredients: water, oats, salt. May contain milk.\nNutrition Facts\nCalories 10";
assert(run("vvPhotoIngredientDraft(raw)").text.includes("May contain milk"),"Preserve advisory without treating it as an ingredient");
sandbox.readings=[{text:"### | _ JJJJ RXRTZZW",confidence:.99,family:"original"}];
assert(!run("vvPhotoPickIngredient(readings)").text,"Garbled OCR never fills ingredient draft");
sandbox.readings=[{text:"KAIZEN\nPROTEIN PASTA\nLUMACHE\nNET WT. 8 OZ (227 G)\n20g protein",confidence:.94,family:"original"},{text:"KAIZEN\nPROTEIN PASTA\nLUMACHE\n20g protein",confidence:.93,family:"second"}];
pick=run("vvPhotoPickPackage(readings)");assert(pick.confirmed&&pick.query==="KAIZEN PROTEIN PASTA LUMACHE","Ignore weights and nutrition claims without discarding the exact pasta shape");
sandbox.readings.push({text:"KAIZEN\nPROTEIN PASTA\nCAVATAPPI",confidence:.95,family:"contrast"});
assert(run("vvPhotoPickPackage(readings)").needsReview,"Different pasta shapes never trigger an automatic lookup");
run('vvPhotoRecognize=async()=>({text:"KAIZEN\\nPROTEIN PASTA\\nLUMACHE",confidence:.95,confirmed:true});vvPSSearch=async()=>{$("vvPhotoStatus").textContent="mock exact catalog lookup";}');
await run("vvPhotoReadFile(testFile)");assert(getEl("vvPSQuery").value==="KAIZEN PROTEIN PASTA LUMACHE"&&getEl("vvPhotoStatus").textContent==="mock exact catalog lookup","Two matching package readings automatically route to the existing catalog search");
run("vvPhotoClearAll()");

// Photo-only packaging clutter cleanup: never truncate real ingredient names.
const labelCases=[
 ["BRAGG\nIngredients: organic apple cider vinegar, water.\nNUTRITION FACTS\nCalories 0\nDistributed by Bragg\nNET WT 16 FL OZ","Ingredients: organic apple cider vinegar, water.",true],
 ["Ingredients: water, oats, salt.\nKeep Refrigerated\nPlease recycle this jar\nNET WT 12 OZ","Ingredients: water, oats, salt.",false],
 ["Ingredients: water, salt.\nBottled by Example LLC\nwww.example.test","Ingredients: water, salt.",false],
 ["Ingredients: water, salt.\nNutrition Facts\nCalories 5\nContains: milk\nMay contain eggs\nDistributed by Example","Ingredients: water, salt.\nContains: milk\nMay contain eggs",true],
 ["Ingredients: water, salt, coconut milk, cocoa butter.\nNutrition Facts\nCalories 10","Ingredients: water, salt, coconut milk, cocoa butter.",true],
 ["Ingredients: water, salt,\nNutrition Facts\nCalories 10","Ingredients: water, salt,",false],
 ["Ingredients: water, salt.\nNutrition Facts\nmilk, whey","Ingredients: water, salt.",false],
 ["Ingredients: water, salt, contains less than 2% of citric acid.\nNutrition Facts","Ingredients: water, salt, contains less than 2% of citric acid.",true],
 ["Ingredients: water, salt (processed in a facility), citric acid.\nNutrition Facts","Ingredients: water, salt (processed in a facility), citric acid.",true],
 ["Ingredients: water, salt.\nNutrition Facts\nCalories 5\nContains: less than 2% sodium","Ingredients: water, salt.",true],
];
for(const [raw,want,bounded] of labelCases){sandbox.raw=raw;const draft=run("vvPhotoIngredientDraft(raw)");assert(draft.text===want&&draft.bounded===bounded,"Clutter cleanup preserves panel: "+raw.split("\n").slice(0,2).join(" / ")+" (got "+JSON.stringify(draft)+")");}
sandbox.raw="Ingredients: water, oats, salt.\nNutrition Facts\nCalories 0\nContains: milk";
let candidate=run("vvOcrCandidate({text:raw,confidence:97},true,{family:'original',variant:0})");
assert(candidate.draft.includes("Contains: milk")&&!candidate.draft.includes("Calories"),"Barcode correction photo keeps mandatory dairy after nutrition heading");
sandbox.raw="Ingredients: water, oats, salt.\nKeep Refrigerated\nPlease recycle this jar";
candidate=run("vvOcrCandidate({text:raw,confidence:97},true,{family:'original',variant:0})");
assert(!candidate.safe&&!candidate.draft.includes("Refrigerated")&&!candidate.draft.includes("jar"),"Barcode correction photo removes storage/recycling copy but requires review");
sandbox.readings=[{text:"Ingredients: water, oats, salt.\nNutrition Facts",confidence:.95,family:"original"},{text:"Ingredients: water, oats, salt.\nKeep Refrigerated",confidence:.95,family:"second"}];
assert(run("vvPhotoPickIngredient(readings)").needsReview,"An unbounded reading cannot corroborate automatic verification");
sandbox.readings=[{text:"Ingredients: water, oats, salt.\nNutrition Facts\nCalories 5",confidence:.95,family:"original"},{text:"Ingredients: water, oats, salt.\nNutrition Facts\nCalories 5",confidence:.95,family:"second"}];
sandbox.cleanPick=run("vvPhotoPickIngredient(readings)");
assert(sandbox.cleanPick.bounded&&!sandbox.cleanPick.needsReview&&!sandbox.cleanPick.text.includes("Nutrition Facts"),"Two complete matching readings retain hidden boundary evidence without displaying nutrition headings");
run('vvSIClearAll();vvPhotoRecognize=async()=>cleanPick');
await run("vvSIReadFiles([testFile])");
assert(getEl("vvSIText").value==="Ingredients: water, oats, salt."&&getEl("vvSIResult").textContent.startsWith("Vegan"),"Clean single-photo result still screens automatically against verified boundary metadata");
run("vvSIClearAll()");
