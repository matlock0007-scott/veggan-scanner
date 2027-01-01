import assert from 'node:assert/strict';
import {test} from 'node:test';
import {screen} from '../supabase/functions/vv-live-product-lookup-v1/catalog-screen.mjs';

// Real production failure regression: USDA records were incorrectly Vegan with gelatin listed.
test('explicit gelatin ingredient must be Not Vegan',()=>{
 const result=screen({name:'Candy',ingredients:'SUGAR, CORN SYRUP, GELATIN, NATURAL FLAVORS, CARNAUBA WAX.'});
 assert.equal(result.status,'Not Vegan',JSON.stringify(result));
});
test('gelatin-free declaration must not be treated as animal ingredient',()=>{
 const result=screen({name:'Candy',ingredients:'SUGAR, CORN SYRUP, CARNAUBA WAX. GLUTEN-FREE, GELATIN-FREE.'});
 assert.notEqual(result.status,'Not Vegan',JSON.stringify(result));
});
test('cross-contact milk does not make plant milk Not Vegan',()=>{
 const result=screen({name:'Oat milk',ingredients:'OATS, WATER. MAY CONTAIN MILK.'});
 assert.notEqual(result.status,'Not Vegan',JSON.stringify(result));
});
test('declared milk is Not Vegan',()=>{
 const result=screen({name:'Drink',ingredients:'WATER, SUGAR. CONTAINS: MILK.'});
 assert.equal(result.status,'Not Vegan',JSON.stringify(result));
});

test('USDA 2 percent ingredient declaration with gelatin must be Not Vegan',()=>{
 const result=screen({name:'Candy',ingredients:'SUGAR, CORN SYRUP, DEXTROSE, MAY CONTAIN 2% OR LESS OF: ARTIFICIAL FLAVOR, GELATIN, GLYCERINE, VEGETABLE GUMS (GUM TRAGACANTH), YELLOW #5 LAKE.'});
 assert.equal(result.status,'Not Vegan',JSON.stringify(result));
});
