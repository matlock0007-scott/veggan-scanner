import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {classify,vvNonFoodResult,RULE_VERSION} from '../supabase/functions/vv-live-product-lookup-v1/screen-core.mjs';
const fixtures=[
 ['SUGAR, GLUCOSE SYRUP SOLIDS, COCOA (PROCESSED WITH ALKALI), PARTIALLY HYDROGENATED VEGETABLE OIL (MAY CONTAIN COCONUT, SOYBEAN, SUNFLOWER, PALM AND/OR CANOLA), NONFAT DRY MILK, MODIFIED WHEY, MALTODEXTRIN, SALT, SODIUM CASEINATE, LACTOSE','Not Vegan'],
 ['Water, vegetable oil (may contain coconut, soy), milk, sugar','Not Vegan'],
 ['Water, sugar (may contain milk), salt','Vegan'],
 ['Water, cocoa (cocoa butter, may contain milk), sugar, egg','Not Vegan'],
 ['Water, salt. May contain milk','Vegan'],
 ['Water, oil (may contain coconut (organic), canola), gelatin','Not Vegan'],
 ['Water, oil (may contain coconut, milk, sugar','Needs Verification'],
 ['Water, oil [may contain milk], salt','Vegan'],
 ['Water, oil （may contain milk）, salt, egg','Not Vegan'],
];
for(const [raw,want] of fixtures)assert.equal(classify(raw).status,want,raw);
assert.equal(vvNonFoodResult('Aqua, glycerin (may contain traces of milk), cera alba',{_vvType:'beauty'}).status,'Not Vegan');
assert.equal(vvNonFoodResult('Aqua, glycerin (may contain milk, cera alba',{_vvType:'beauty'}).status,'Needs Verification');
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const i=html.indexOf('function vvAdvisoryIndex(raw)'),j=html.indexOf('// Vegan cross-contact display only.',i);
const ctx=vm.createContext({clean:(x)=>String(x??'').trim()});vm.runInContext(html.slice(i,j),ctx);
assert.equal(ctx.vvBeforeAdvisory('Water, oil (may contain coconut, soy), milk'), 'Water, oil , milk');
assert.equal(ctx.vvPublicAdvisory('Water, oil (may contain coconut, soy), milk'),'may contain coconut, soy');
assert.equal(ctx.vvPublicAdvisory('Water, sugar (may contain milk), salt'),'may contain milk');
assert.equal(ctx.vvPublicAdvisory('Water, salt. May contain milk'),'May contain milk');
console.log('PASS: nested and trailing advisory boundaries, intentional animal ingredients after nested warnings, incomplete panel hold, preserved warnings. Classifier '+RULE_VERSION);
