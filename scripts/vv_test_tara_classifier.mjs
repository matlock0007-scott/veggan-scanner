#!/usr/bin/env node
// Verified Vegan — Executable Regression Test Suite (Zero External Dependencies)
// Run: node scripts/vv_test_tara_classifier.mjs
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
const falseVeganFoods = [
  ["Milk chocolate bar", "sugar, cocoa butter, milk, chocolate liquor, soy lecithin"],
  ["Whey protein bar", "peanuts, whey protein isolate, chicory root fiber, salt"],
  ["Cheese crackers", "wheat flour, soybean oil, cheddar cheese, salt, yeast"],
  ["Honey roasted almonds", "almonds, sugar, honey, salt, canola oil"],
  ["Gelatin gummies", "corn syrup, sugar, gelatin, citric acid, natural flavor"],
  ["Carmine yogurt", "water, coconut milk, cane sugar, carmine, pectin"],
  ["Cochineal candy", "sugar, corn syrup, cochineal extract, citric acid"],
  ["Shellac jelly beans", "sugar, corn syrup, modified food starch, confectioner's glaze, shellac"],
  ["Lard refried beans", "pinto beans, water, lard, salt, onion powder"],
  ["Beef tallow fries", "potatoes, beef tallow, dextrose, salt"],
  ["Anchovy Worcestershire sauce", "distilled white vinegar, molasses, sugar, water, salt, onions, anchovies, garlic"],
  ["Fish sauce", "anchovy extract, salt, sugar, water"],
  ["Egg noodles", "durum wheat flour, eggs, niacin, iron"],
  ["Albumen meringue", "sugar, egg albumen, cream of tartar"],
  ["Casein creamer", "corn syrup solids, vegetable oil, sodium caseinate, salt"],
  ["Lactose snack", "corn meal, vegetable oil, lactose, salt"],
  ["Buttermilk biscuits", "enriched flour, soybean oil, buttermilk, baking powder, salt"],
  ["Butter popcorn", "popcorn, palm oil, butter, salt"],
  ["Ghee flatbread", "wheat flour, water, ghee, salt"],
  ["Isinglass cider", "apple juice, yeast, isinglass, sulfites"],
  ["Beef gelatin soup", "water, carrots, celery, beef gelatin, salt"],
  ["Chicken broth", "chicken stock, salt, yeast extract, carrot juice"],
  ["Beef broth", "beef stock, salt, onion powder, garlic powder"],
  ["Bone broth", "water, chicken bone broth, sea salt, vinegar"],
  ["Pork gelatin marshmallows", "corn syrup, sugar, pork gelatin, cornstarch"],
  ["Beeswax lip balm", "shea butter, coconut oil, beeswax, peppermint oil"],
  ["Lanolin lotion", "water, lanolin, glycerin, cetyl alcohol"],
  ["Carmine E120 soda", "carbonated water, sugar, citric acid, E120"],
  ["E441 gummy", "sugar, glucose syrup, E441, citric acid"],
  ["E901 apple glaze", "apples, E901, water"],
  ["E904 candy coating", "sugar, cocoa, E904"],
  ["Milk allergen declaration", "water, oats, salt. Contains: milk."],
  ["Egg allergen declaration", "wheat flour, water, salt. Contains: egg."],
  ["Fish allergen declaration", "soy sauce, sugar, vinegar. Contains: fish."],
  ["Crustacean allergen declaration", "rice, salt, seasoning. Contains: shrimp."],
  ["Spanish milk label", "agua, leche, azúcar, sal"],
  ["French milk label", "eau, lait, sucre, sel"],
  ["German milk label", "wasser, milch, zucker, salz"],
  ["Italian egg label", "farina, uova, sale"],
  ["Portuguese honey label", "água, mel de abelha, açúcar"],
  ["Dried milk powder", "sugar, vegetable oil, milk powder, cocoa"],
  ["Liquid whole eggs", "whole eggs, citric acid"],
  ["Pepsin digestive", "water, sugar, pepsin, salt"],
  ["Katsuobushi broth", "water, katsuobushi, soy sauce, salt"],
  ["Pancetta pasta", "pasta, tomato sauce, pancetta, salt"],
  ["Prosciutto flatbread", "wheat flour, water, prosciutto, olive oil"],
  ["Chorizo beans", "black beans, chorizo, onion, salt"],
  ["Surimi salad", "surimi, mayonnaise, celery, salt"],
  ["Milk fat chocolate", "sugar, cocoa butter, milk fat, vanilla"],
  ["Creamed spinach", "spinach, heavy cream, butter, salt"]
];
const foreignAnimalTerms = [
  "lait", "milch", "molke", "leche", "latte", "leite", "fromage", "beurre",
  "oeufs", "œufs", "eiklar", "eigelb", "huevo", "uova", "ovos", "miel",
  "honig", "schmalz", "saindoux", "gelatine", "gelatina", "anchois", "anchoas",
  "acciughe", "sardellen", "fisch", "garnelen"
];
const maskedAnimalCases = [
  ["vegan cheese with real milk", "vegan cheese, water, milk, salt"],
  ["vegan cheese with casein", "vegan cheese, coconut oil, casein, salt"],
  ["vegan butter with whey", "vegan butter, palm oil, whey, salt"],
  ["vegan butter with buttermilk", "vegan butter, buttermilk, salt"],
  ["plant-based chicken with egg", "plant-based chicken, egg white, wheat flour"],
  ["plant-based beef with beef stock", "plant-based beef, beef stock, salt"],
  ["plant-based yogurt with honey", "plant-based yogurt, honey, pectin"],
  ["dairy-free creamer with sodium caseinate", "dairy-free creamer, sodium caseinate, corn syrup"],
  ["non-dairy cheese with milk fat", "non-dairy cheese, milk fat, salt"],
  ["oat milk with lactose", "oat milk, sugar, lactose, salt"],
  ["almond milk with whey protein", "almond milk, whey protein, vanilla"],
  ["vegetable glycerin with gelatin", "water, vegetable glycerin, gelatin"],
  ["lichen vitamin D3 with beeswax", "lichen-derived vitamin D3, beeswax, olive oil"],
  ["olive squalane with lanolin", "water, olive squalane, lanolin"],
  ["plant-based fatty acids with tallow", "water, plant-based fatty acids, sodium tallowate"]
];
const misleadingQualifiers = [
  "vegan milk chocolate",
  "plant-based chicken fat",
  "plant-based beef tallow",
  "vegan honey",
  "vegan beeswax",
  "vegan lanolin",
  "vegan carmine",
  "vegan gelatin",
  "plant-based gelatin",
  "vegan collagen",
  "vegan whey",
  "vegan casein",
  "vegan lactose",
  "vegan fish oil",
  "vegan lait",
  "vegan leche",
  "vegan milch",
  "plant-based fromage",
  "vegan huevo",
  "vegan miel",
  "vegan honig",
  "plant-based gelatine",
  "vegan butter, buttermilk",
  "vegan cheese (contains milk)",
  "plant-based yogurt, honey",
  "vitamin D3 (from sheep wool)"
];

const clearVeganCases = [
  ["food", "Oats, water, sunflower oil, sea salt"],
  ["food", "Organic rolled oats, water, sea salt"],
  ["food", "Potatoes, sunflower oil, sea salt"],
  ["food", "Water, almonds, cane sugar, sea salt"],
  ["food", "Soybeans, water, calcium sulfate"],
  ["food", "Chickpeas, tahini, lemon juice, olive oil, garlic, sea salt"],
  ["food", "Tomatoes, basil, olive oil, garlic, sea salt"],
  ["food", "Carbonated water, natural orange flavor, citric acid, stevia leaf extract"],
  ["food", "Pea protein, expeller-pressed canola oil, water, beet juice extract, salt"],
  ["food", "Corn flour, water, lime"],
  ["food", "White rice, black beans, onion, garlic, cumin, sea salt"],
  ["food", "Wheat flour, water, yeast, salt, olive oil"],
  ["food", "Peanuts, sea salt"],
  ["food", "Cashews, water, nutritional yeast, lemon juice, garlic powder, sea salt"],
  ["food", "Coconut milk, cane sugar, vanilla extract, sea salt"],
  ["food", "Cocoa butter, cane sugar, cocoa mass, sunflower lecithin"],
  ["food", "Water, sugar, vegetable glycerin, citric acid"],
  ["food", "Water, oats, vitamin D3 (from lichen), sea salt"],
  ["food", "Water, oats, plant-based vitamin D3, sea salt"],
  ["food", "Wheat flour, water, microbial enzymes, salt"],
  ["food", "Enriched flour, water, plant-derived mono- and diglycerides, salt"],
  ["food", "Water, vegetable oil, vegan lactic acid, salt"],
  ["food", "Water, soy protein, vegan butter, sea salt"],
  ["food", "Oat milk, water, sea salt, vanilla extract"],
  ["food", "Almond milk, cocoa powder, cane sugar, sea salt"],
  ["food", "Coconut yogurt, live active cultures, mango puree, pectin"],
  ["food", "Vegan cheese, water, coconut oil, potato starch, sea salt"],
  ["food", "May contain milk notice on vegan oats", "Oats, water, sea salt. May contain traces of milk."],
  ["food", "Shared facility warning on vegan rice", "Brown rice, sea salt. Processed in a facility that also processes wheat and soy."],
  ["supplement", "Ascorbic acid, lichen-derived vitamin D3, cellulose capsule"],
  ["supplement", "Organic spirulina powder, vegetable glycerin, water"],
  ["supplement", "Vitamin D3 (from lichen), olive oil, plant-based capsule"],
  ["supplement", "Zinc picolinate, plant-based magnesium stearate, brown rice flour"],
  ["cosmetic", "Water, olive squalane, aloe barbadensis leaf juice, tocopherol"],
  ["cosmetic", "Water, vegetable glycerin, shea butter, jojoba oil"],
  ["cosmetic", "Water, plant-derived hyaluronic acid, green tea extract"],
  ["cosmetic", "Water, olive-derived squalene, rosehip oil"],
  ["household", "Water, plant-based fatty acids, potassium hydroxide, lemon oil"],
  ["household", "Water, vegetable glycerin, sodium coco-sulfate, lavender oil"],
  ["pet", "Peas, brown rice, sweet potato, canola oil, plant-based chicken flavor"],
  ["pet", "Oats, flaxseed, pumpkin, synthetic taurine, kelp"]
];
const catNotVegan = [
  ["supplement", "Fish oil, gelatin, glycerin, water"],
  ["supplement", "Krill oil, bovine gelatin, sorbitol"],
  ["supplement", "Collagen peptides, vitamin C, hyaluronic acid"],
  ["supplement", "Chitosan, magnesium stearate, cellulose"],
  ["supplement", "Cod liver oil, beeswax, softgel"],
  ["supplement", "Propolis extract, honey, water"],
  ["supplement", "Royal jelly, bee pollen, rice flour"],
  ["supplement", "Shark cartilage, silica, cellulose"],
  ["supplement", "Glucosamine, chondroitin sulfate, cellulose"],
  ["supplement", "Carmine colored vitamin, sugar, pectin"],
  ["supplement", "Shellac coated tablet, ascorbic acid"],
  ["supplement", "Lanolin-derived vitamin D3, olive oil"],
  ["cosmetic", "Water, cera alba, jojoba oil"],
  ["cosmetic", "Water, lanolin, mineral oil"],
  ["cosmetic", "Mica, carmine, iron oxides"],
  ["cosmetic", "CI 75470, castor oil, candelilla wax"],
  ["cosmetic", "Guanine, CI 75170, water, glycerin"],
  ["cosmetic", "Sodium tallowate, water, fragrance"],
  ["cosmetic", "Water, hydrolyzed keratin, aloe vera"],
  ["cosmetic", "Water, collagen, vitamin E"],
  ["cosmetic", "Water, silk protein, jojoba oil"],
  ["cosmetic", "Water, snail mucin, niacinamide"],
  ["cosmetic", "Emu oil, lavender oil, vitamin E"],
  ["cosmetic", "Mink oil, shea butter, beeswax"],
  ["household", "Sodium tallowate, sodium cocoate, water, salt"],
  ["household", "Beeswax, carnauba wax, orange oil"],
  ["household", "Water, lanolin, surfactant"],
  ["household", "Lard soap bar, lye, water"],
  ["household", "Water, ox gall extract, surfactant"],
  ["household", "Bone char filtered polish, water"],
  ["pet", "Chicken meal, brown rice, peas, chicken fat"],
  ["pet", "Poultry by-product meal, corn, soybean meal"],
  ["pet", "Beef meal, barley, oats, animal fat"],
  ["pet", "Salmon, fish meal, sweet potato, peas"],
  ["pet", "Bone meal, rice flour, animal digest"],
  ["pet", "Pork liver, peas, tapioca starch"],
  ["pet", "Whey protein, oats, peanut butter"],
  ["pet", "Casein, brown rice, dried egg product"],
  ["pet", "Lamb meal, millet, flaxseed"],
  ["pet", "Turkey meal, chickpeas, duck fat"]
];
let failures=0;
const check=(raw,want)=>{sandbox.raw=raw;const got=run("classify(raw)");const pass=want==="notV"?got.status!=="Vegan":got.status===want;if(!pass){console.log("FAIL",raw,want,got);failures++}return got;};
for (const [n,label] of falseVeganFoods)check(label,"notV");
for (const term of foreignAnimalTerms)check("water, salt, "+term,"notV");
for (const [n,label] of maskedAnimalCases)check(label,"notV");
for (const [n,label] of misleadingQualifiers)if(typeof label==="string")check(label,"notV");
for (const label of ["water, oats, soy lecithin","cream of coconut, sugar","cocoa butter, sugar, milk-free","egg-free, wheat flour, olive oil","vegan butter, palm oil, salt","water, iron, magnesium stearate","vitamin D3 (from lichen), sunflower oil","water, oats, salt. May contain milk.","水、食塩、砂糖","agua, sal, azúcar"])check(label,"Vegan");
for(const label of ["water, [unreadable], salt","water, oats, salt...","natural","The future of plant protein","water, oats, salt,","water, milk powder","water, oats. Contains: fish.","water, vegan honey","water, plant-based chicken fat","water, vitamin D3 (from sheep wool)"])check(label,"notV");
for(const [label,has] of [["water, sugar, vitamin D3",true],["water, soy lecithin",false],["water, vitamin D3 (from lichen)",false],["water, mono- and diglycerides",true],["iron, vegetable magnesium stearate",false]]){const r=check(label,"Vegan");if(Boolean(r.ambiguityWarnings?.length)!==has){console.log("FAIL warning",label,r);failures++;}}
// Natural flavor(s) is an unspecified source, not a declared animal ingredient.
for (const label of [
  "Potatoes, vegetable oil (canola, corn, soybean, and/or sunflower oil), sugar, and less than 2% of salt, dextrose, corn maltodextrin, molasses, torula yeast, onion powder, spices, tomato powder, paprika, natural flavors, corn starch, carob powder, paprika extract (color), yeast extract, and garlic powder.",
  "Water, sugar, natural flavor",
  "Water, sugar, natural flavours"
]) {
  const r=check(label,"Vegan");
  if(!r.ambiguityWarnings?.some(w=>/^natural flavou?rs?$/i.test(w))) {console.log("FAIL natural flavor warning",label,r);failures++;}
}
for (const label of ["Water, sugar, plant-derived natural flavors","Water, sugar, natural flavor (plant-based)"]) {
  const r=check(label,"Vegan");
  if(r.ambiguityWarnings?.some(w=>/^natural flavou?rs?$/i.test(w))) {console.log("FAIL qualified natural flavor warning",label,r);failures++;}
}
for (const label of ["Water, sugar, natural flavors, milk powder","Water, sugar, natural flavors (animal-derived)"]) check(label,"Not Vegan");
for (const [cat,a,b] of clearVeganCases)check(b||a,"Vegan");
for (const [cat,a] of catNotVegan)if(!a.startsWith("Glucosamine, chondroitin"))check(a,"notV");
const amb=check("Glucosamine, chondroitin sulfate, cellulose","Vegan");if(amb.ambiguityWarnings?.length!==2)throw Error("Missing source ambiguity");
console.log("Classification failures:",failures);if(failures)process.exit(1);
