#!/usr/bin/env node
// Verified Vegan — Executable Regression Test Suite (Zero External Dependencies)
// Run: node scripts/vv_test_tara_sponsor_ui.mjs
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
const f=getEl("vvSponsorForm"),fields={company:"Example",name:"Test",email:"qa@example.invalid",website:"https://example.invalid",interest:"Monthly prizes",message:"Synthetic"};
f.elements={namedItem:k=>getEl("field:"+k)};f.reportValidity=()=>true;
for(const [k,v] of Object.entries(fields))f.elements.namedItem(k).value=v;
getEl("vvSponsorConsent").checked=true;f.reset=()=>{for(const k of Object.keys(fields))f.elements.namedItem(k).value="";getEl("vvSponsorConsent").checked=false;};
let called=0,fail=true; sandbox.fetch=async (url,opts)=>{called++;if(!url.endsWith("/functions/v1/vv-sponsor-application-v2"))throw Error("wrong endpoint");sandbox.sent=JSON.parse(opts.body);return {ok:!fail,json:async()=>fail?{error:"test failure"}:{ok:true,stored:true}};};
await run("vvSponsorSubmit({preventDefault(){}})");
assert(called===1&&getEl("vvSponsorStatus").textContent.includes("draft is preserved"),"Unconfirmed submission preserves draft");
const first=sandbox.sent.id;
fail=false;await run("vvSponsorSubmit({preventDefault(){}})");
assert(called===2&&sandbox.sent.id===first&&getEl("vvSponsorStatus").textContent.includes("received"),"Retry reuses request ID; confirmed submission clears draft");
assert(localStorageStub.getItem("vv-sponsor-draft-v2")===null,"Successful application clears private session draft");
assert(f.elements.namedItem("email").value==="","Form resets after confirmed application");
